'use strict'
// Two visits to an idea, a contrasting gesture and two invitations.
// Fresh input and browser. Keep every reply, including deliberate rests.
const {mkdtempSync, readFileSync, writeFileSync, rmSync} = require('node:fs')
const {join} = require('node:path')
const {tmpdir} = require('node:os')
const assert = require('node:assert/strict')
const {capture, pitches, ms} = require('./proof.cjs')
const {fixtures} = require('./fixtures.cjs')
const {destination} = require('./takes.cjs')

const lead = 4.95, gap = 8 * 60 / 92
async function follow(page, data, snapshot) {
  data.rounds = []
  for (let j = 1; j < 4; j++) {
    await page.waitForFunction(s => stage.ex.client.ctx.currentTime - take.start > s, 9.8 + gap*j)
    data.next = await snapshot()
    data.rounds.push(data.next)
  }
  if (process.env.SHOTS)
    await page.screenshot({path: join(process.env.SHOTS,'last-reply.jpg'),quality:95})
  for (const request of ['more','returning']) {
    await page.locator('[data-k=band-first]').click()
    await page.waitForFunction(() => !stage.ex.turn.call.length)
    await page.waitForFunction(() => {
      const ex = stage.ex
      return ex.turn.call.length && !ex.active && ex.client.ctx.currentTime - ex.turn.call.at(-1).t > 1.6
    })
    data[request] = await page.evaluate(() => stage.ex.turn.call)
    data[request + 'Hint'] = await page.evaluate(() => stage.ex.status)
    data[request + 'Source'] = await page.locator('[data-part=source] .q').first().textContent({timeout:2500}).catch(() => null)
  }
}

async function main() {
  const out = destination(process.env.TAKES_DIR)
  const dir = mkdtempSync(join(tmpdir(), 'interval-ideas-'))
  try {
    const [up, down] = fixtures(process.env.NAM_INPUTS, dir, {lead, tail: 36})
    const file = join(dir, 'development.wav'), wav = readFileSync(up.file)
    const at = 44 + lead * 96000
    for (const [i, clip] of [down, up, down].entries())
      readFileSync(clip.file).copy(wav, at + 2 * Math.round((i+1) * gap * 48000), at, at + 96000)
    writeFileSync(file, wav)
    const d = await capture(file, lead, out, gap, follow)
    let received = 0, said = 0
    const rounds = [d, ...d.rounds].map(r => {
      const calls = r.log.slice(received)
      const reply = r.tell.slice(said).filter(m => m.k === 'reply').flatMap(m => m.notes)
      received = r.log.length
      said = r.tell.length
      return { input: pitches(r.turn.you), choice: calls.map(l => l.chose), reply: pitches(reply),
        gapMs: reply.length ? ms(reply[0].f + r.off + 128 - r.audio.at(-1).last) : null }
    })
    const shape = a => a.map(n => [n.m, Math.round(n.at * 1000)])
    const {late, tardy} = d.next.meters.at(-1)
    console.log(JSON.stringify({rounds, next: shape(d.more), hint: d.moreHint,
      recalled: shape(d.returning), reason: d.returningHint, late, tardy: tardy.map(a => a.slice(0,3))}))
    assert.deepEqual(d.errors, [])
    assert.ok(d.next.playing && d.next.listening && d.next.shared)
    assert.deepEqual(d.next.problems, [])
    assert.equal(d.next.maxRaised, 1)
    assert.ok(rounds.every(r => r.choice.length === 1 && (r.gapMs > 0 || r.choice[0] === 'silence')))
    assert.ok(!tardy.some(([, ch]) => ch === 'lead'))
    assert.match(d.returningHint, /earlier rhythm/)
    assert.equal(d.moreSource, 'You')
    assert.equal(d.returningSource, 'Earlier')
    assert.ok(d.returning[1].at > d.more[1].at, 'the wider opening returns')
    assert.ok(d.returning.length <= d.next.turn.you.length)
    assert.ok(d.returning.some(n => n.m % 12 === 11))
    assert.equal(Math.sign(d.returning[1].m - d.returning[0].m), 1)
    assert.equal(Math.sign(d.returning.at(-1).m - d.returning.at(-2).m), -1)
  } finally { rmSync(dir, {recursive: true, force: true}) }
}
main().catch(e => { console.error(e); process.exitCode = 1 })
