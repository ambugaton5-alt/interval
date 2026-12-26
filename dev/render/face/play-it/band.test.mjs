// Run without a speaker or browser. Inspect the chart, its performed order,
// and the note messages actually posted to the audio side of Transport.
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import engines from '../tools/engines.cjs'
import { Song } from '../../../src/ensemble/song.mjs'
import { Transport } from '../../../src/ensemble/transport.mjs'
import { timeline } from '../../../src/ensemble/ensemble.mjs'
import { plan as arrange } from '../../../src/ensemble/form.mjs'
import { T } from '../../../src/ensemble/theory.mjs'
const { over, 'play-it/band': { makeBacking, plan } } = await engines.load('over', 'play-it/band')

const homes = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'Fs', 'G', 'Ab', 'A', 'Bb', 'B']
const bars = Array.from({ length: 12 }, (_, i) => i)
const changes = bars.map(i => i % 4 < 2 ? 'Dm7' : 'G7')
let charts = 0, faults = 0
function plant(check) {
  assert.throws(check, assert.AssertionError)
  faults++
}

function chart(doc, pc, scale, changing = false) {
  const song = new Song(doc), options = song.options(), { chart, style } = options
  assert.equal(doc.style, 'funk')
  assert.equal(doc.meter, '4/4')
  assert.equal(doc.bpm, 84)
  assert.equal(doc.page.scale, scale)
  assert.equal(chart.key.pc, pc)
  assert.equal(chart.key.mode, over.MODE[scale])
  assert.equal(chart.bars.length, 12)
  const run = timeline(chart, arrange(chart, style, options), options)
  assert.deepEqual(run.bars.map(b => b.ci), bars, 'one pass in chart order')
  const map = over.barsOf(doc)
  for (const b of run.bars) {
    assert.deepEqual(map.of(b.ci), { section: 0, bar: b.i })
    assert.equal(b.at, 4 * b.i * T)
    assert.equal(b.len, 4 * T)
    assert.equal(b.chords.length, 1)
    const [hit] = b.chords
    assert.equal(hit.sym, changing ? changes[b.i] : chart.bars[0].chords[0].sym)
    if (!changing) assert.equal(hit.c.root, pc)
    const allowed = scale === 'majorPentatonic' ? [0, 2, 4, 7, 9] : scale === 'minorPentatonic' ? [0, 3, 5, 7, 10] : null
    for (const t of hit.c.tones) assert(allowed ? allowed.includes((t.pc - pc + 12) % 12) : chart.key.scale.some(x => x.pc === t.pc))
  }
}

const home = makeBacking('D', 'dorian'), change = makeBacking('D', 'dorian', true)
assert.deepEqual(home, makeBacking('D', 'dorian'))
assert.equal(new Song(home).chart.bars[0].chords[0].sym, 'Dm7')
chart(change, 2, 'dorian', true)
plant(() => chart({ ...change, text: change.text.replace('Dm7', 'G7') }, 2, 'dorian', true))
plant(() => chart({ ...home, form: null }, 2, 'dorian'))
plant(() => chart({ ...home, text: home.text.replace('| Dm7 ', '') }, 2, 'dorian'))
for (const scale of Object.keys(over.MODE)) for (const [pc, tonic] of homes.entries()) {
  chart(makeBacking(tonic, scale), pc, scale)
  charts++
}

function checkGap(notes, start, end) {
  assert(notes.every(n => n.f < start || n.f >= end), 'a new attack during the solo')
  // A cymbal struck earlier decays naturally. No guitar, keys or bass note should be held over.
  assert(notes.every(n => n.ch === 'drums' || n.f >= end || n.f + n.d <= start), 'a pitched note held into the solo')
}
function play(doc, faster, drummers) {
  const notes = [], legs = []
  const tr = new Transport({
    drummers,
    tell(m) { if (m.k === 'segment') legs.push(m) },
    post(m) { if (m.k === 'post') notes.push(...m.list.filter(n => n.k === 'on')) },
  }).load(doc)
  Object.assign(tr, over.orders(plan(faster), doc.bpm))
  tr.countIn = true
  tr.play(0, { chart: 0 })
  const leg = tr.leg, start = tr.frame(leg, 0), gap = tr.frame(leg, 32 * T), end = tr.frame(leg, 48 * T)
  // out() looks ahead 1/12 beat to catch attacks just ahead of the bar line.
  assert.equal(tr.out(leg, tr.frame(leg, 32 * T - T / 10)), false)
  assert.equal(tr.out(leg, tr.frame(leg, 32 * T - T / 15)), true)
  for (let f = 0; f <= end + 24000; f += 2400) tr.advance(f)
  assert.deepEqual(legs.map(s => s.bpm), [84, faster ? 86 : 84])
  assert.equal(tr.frame(legs[1], 0), end)
  assert.deepEqual(legs[0].bars.map(b => b.ci), bars)
  assert.equal(notes.filter(n => n.tag === 'count').length, 4)
  for (const i of bars.slice(0, 8)) assert(notes.some(n => n.ch === 'drums' && n.f >= tr.frame(leg, i * 4 * T) && n.f < tr.frame(leg, (i + 1) * 4 * T)))
  for (const ch of ['bass', 'gtr']) assert(notes.some(n => n.ch === ch && n.f >= start && n.f < gap))
  assert(notes.some(n => n.f >= end && n.f < end + 2400), 'the band comes back')
  checkGap(notes, gap, end)
  plant(() => checkGap([...notes, { ch: 'gtr', f: end - 1, d: 10 }], gap, end))
  plant(() => checkGap([...notes, { ch: 'bass', f: gap - 1, d: 10 }], gap, end))
  tr.stop()
}
// The client uses built-in patterns only if its drummers file didn't load.
const grooves = JSON.parse(readFileSync(new URL('../../../src/ensemble/drummers.json', import.meta.url)))
for (const drummers of [grooves, null]) {
  play(home, false, drummers)
  play(change, true, drummers)
}
console.log({ charts, changes: 1, transport: 4, faults })
