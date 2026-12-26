'use strict'
// Same real DI clips, one unbroken Dorian band, isolated instrument meter.
// MUSICIAN=piano|ep|sax. Optional TAKES_DIR outside Git as in proof.cjs.
const assert = require('node:assert/strict')
const { mkdtempSync, readFileSync, writeFileSync, rmSync } = require('node:fs')
const { tmpdir } = require('node:os')
const { join } = require('node:path')
const { capture, pitches, uniqueRuns, ms } = require('./proof.cjs')
const { fixtures } = require('./fixtures.cjs')
const { destination } = require('./takes.cjs')

const gap = 8 * 60 / 92, lead = 4.95
async function follow(page, d, snapshot) {
  await page.waitForFunction(end => stage.ex.client.ctx.currentTime - take.start > end, 9.8 + gap)
  d.next = await snapshot()
}
async function main() {
  const who = process.env.MUSICIAN
  assert.ok(['piano','ep','sax'].includes(who))
  const out = destination(process.env.TAKES_DIR)
  const dir = mkdtempSync(join(tmpdir(), 'interval-players-'))
  try {
    const [up, down] = fixtures(process.env.NAM_INPUTS, dir, {lead, tail: 20})
    // Negative control swaps only the microphone, keeping the original
    // expected phrases, timing, decisions and assertions.
    const [a,b] = process.env.SHUFFLE === '1' ? [down,up] : [up,down]
    const file = join(dir, 'conversation.wav'), wave = readFileSync(a.file)
    const at = 44 + 2 * Math.round(lead * 48000)
    readFileSync(b.file).copy(wave, at + 2 * Math.round(gap * 48000), at)
    writeFileSync(file, wave)
    const d = await capture(file, lead, out, gap, follow, who)
    const { midi } = await import('./reasons.js')
    const { register, part } = await import('./musicians/part.js')
    const { writer } = await import('./musicians/answer.js')
    const { Fluent } = await import('../../../src/ensemble/fluent/fluent.mjs')
    const model = new Fluent(readFileSync(join(__dirname, '../../../src/ensemble/fluent/fluent.bin')))
    const client = { segs: [] }
    const conditions = { instrument: who, style: 'funk', key: 'D dorian', model, target: 11,
      scale: new Set([2,4,5,7,9,11,0]) }
    const bench = w => part(client,who,{ play: n => n.t },'funk',w)
    const reference = bench(), musician = bench(writer(conditions))
    const second = { ...d.next }
    for (const k of ['audio','log','meters','tell']) second[k] = second[k].slice(d[k].length)
    const turns = [d, second].map(x => {
      const attacks = x.tell.filter(e => e.k === 'reply').flatMap(e => e.notes)
      const notes = x.turn.reply
      const end = x.audio.at(-1).last
      const start = x.audio.find(w => w.entrance)?.entrance
      const time = n => n.f + x.off + 128
      return { heard: pitches(x.turn.you), melody: x.log.map(l => l.said), answer: x.decision?.said, notes: pitches(notes),
        text: x.turn.text, peak: Math.max(...x.audio.map(w => w.peak || 0)),
        guitar: Math.max(...x.meters.map(m => m.lead)), delay: ms(start - end),
        scheduled: notes.length && ms(time(notes[0]) - end),
        lateMs: notes.map((n,i) => ms(n.f - attacks[i].f)) }
    })
    const meter = second.meters.at(-1)
    console.log(JSON.stringify({who, turns, late: meter.late, tardy: meter.tardy.map(e => e.slice(0,3))}))
    assert.deepEqual(d.errors, [])
    for (const [i,x] of [d,second].entries()) {
      const t = turns[i]
      assert.ok(x.playing && x.listening && x.shared && x.maxRaised === 1)
      assert.deepEqual(x.problems, [])
      assert.deepEqual(uniqueRuns(t.heard), [up,down][i].midi)
      assert.equal(x.log.length, 1)
      assert.ok(t.peak > .005 && t.peak < .95 && t.guitar < 1e-6)
      assert.ok(t.delay > 0 && t.scheduled > 0 && Math.abs(t.delay - t.scheduled) < 90)
      assert.ok(x.turn.reply.every(n => n.ch === who))
      // Check both contracts. Feed the untouched session packets back
      // through the original player, then replay the independent musician
      // from the same packets and weights in Node, outside the browser.
      assert.ok(x.decision.learned)
      assert.equal(x.decision.basis, x.log[0].said)
      assert.deepEqual(x.decision.heard, x.log[0].heard)
      client.segs = [x.segment]
      client.off = x.off
      const replay = player => pitches(x.tell.filter(e => e.k === 'reply').flatMap(e => player.reply(e,x.log[0])))
      const original = replay(reference)
      assert.deepEqual(original, register(x.log[0].said.split(' ').map(midi), who))
      assert.equal(t.notes.length, original.length)
      assert.deepEqual(t.notes, register(x.decision.said.split(' ').map(midi), who))
      assert.deepEqual(t.notes, replay(musician))
      assert.notDeepEqual(t.notes, original)
      assert.ok(t.heard.includes(t.notes[0]))
      assert.ok(t.notes.every(m => conditions.scale.has(m % 12)))
      assert.ok([2,5,9,11].includes(t.notes.at(-1) % 12))
      assert.ok(t.lateMs.every(ms => ms === 0))
      for (const m of t.notes) musician.heard(m)
      assert.ok(t.text && x.caption === t.text)
      assert.equal(x.rings, 2 * x.turn.kept.length)
      assert.ok(x.audio.slice(-6).every(w => w.rms > .001 && w.peak < .001), 'room after the reply')
    }
    assert.notDeepEqual(turns[0].notes, turns[1].notes)
    assert.deepEqual(pitches(second.turn.call), turns[0].notes)
    assert.ok(!meter.tardy.some(([,ch]) => ch === 'lead'))
  } finally { rmSync(dir, {recursive:true, force:true}) }
}
main().catch(e => { console.error(e); process.exitCode = 1 })
