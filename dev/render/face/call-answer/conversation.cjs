'use strict'
// Two different dry phrases, one microphone, one unbroken Dorian band.
// Keep the guitar silent after the second reply, then ask for another call.
const {mkdtempSync, readFileSync, writeFileSync, rmSync} = require('node:fs')
const {tmpdir} = require('node:os')
const {join} = require('node:path')
const assert = require('node:assert/strict')
const {capture, summarize, uniqueRuns, pitches} = require('./proof.cjs')
const {fixtures} = require('./fixtures.cjs')
const {destination} = require('./takes.cjs')

async function main() {
  const out = destination(process.env.TAKES_DIR)
  const dir = mkdtempSync(join(tmpdir(), 'interval-pair-'))
  try {
    const lead = 4.95, delay = 12 * 60 / 92
    const [up, down] = fixtures(process.env.NAM_INPUTS, dir, {lead, tail: 20})
    const file = join(dir, 'conversation.wav')
    const wav = readFileSync(up.file)
    // The copy happens in the fake input, before launching Chrome.
    // Only padding is replaced. The output never gets spliced.
    const offset = 44 + 2 * Math.round(lead * 48000)
    readFileSync(down.file).copy(wav, offset + 2 * Math.round(delay * 48000), offset)
    writeFileSync(file, wav)
    const d = await capture(file, lead, out, delay)
    const second = {...d.next}
    for (const k of ['tell', 'log', 'meters', 'heard', 'audio']) second[k] = second[k].slice(d[k].length)
    const trades = [d, second].map(data => {
      const s = summarize(data)
      return {heard: s.heard, accepted: pitches(data.turn.you), reply: s.reply, text: s.text, kept: s.kept, late: s.late,
        tardy: s.tardy, gapMs: s.micEndToFirstNoteMs, finalSecondRms: s.finalSecondRms}
    })
    const more = pitches(d.more)
    console.log(JSON.stringify({browser: d.browser, trades, more}))
    assert.deepEqual(d.errors, [])
    assert.deepEqual(d.turn.call, [])
    assert.deepEqual(pitches(second.turn.call), trades[0].reply, 'The last answer becomes the next call')
    assert.ok(d.next.audio.at(-1).last - d.audio.at(-1).last > 6 * 48000)
    for (const [i, data] of [d, second].entries()) {
      const result = trades[i]
      assert.ok(data.playing && data.listening && data.shared)
      assert.equal(data.latency, data.output + data.device)
      assert.deepEqual(data.problems, [])
      assert.equal(data.log.length, 1)
      assert.equal(data.maxRaised, 1)
      assert.ok(result.gapMs > 0 && result.finalSecondRms > .001)
      assert.ok(!result.tardy.some(([,ch]) => ch === 'lead'))
      assert.ok(data.meters.some(m => m.lead > .001))
      assert.ok(data.meters.slice(-5).every(m => m.lead < .001), 'the band leaves space')
      assert.ok(result.text && data.caption === result.text)
      assert.deepEqual(pitches(data.turn.reply), result.reply)
      assert.deepEqual(uniqueRuns(pitches(data.turn.you)), [up, down][i].midi)
      assert.equal(data.rings, 2 * result.kept.length)
      for (const {you, reply} of result.kept) assert.equal(data.turn.you[you].m, result.reply[reply])
    }
    assert.notDeepEqual(trades[0].reply, trades[1].reply)
    const line = uniqueRuns(more)
    assert.ok(line.length === 3 && line[0] > line[1] && line[1] > line[2], 'Keep the fall')
    assert.ok(line.some(m => m % 12 === 11), 'Keep the Dorian B')
  } finally {
    rmSync(dir, {recursive: true, force: true})
  }
}
main().catch(e => { console.error(e); process.exitCode = 1 })
