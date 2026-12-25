import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { examples } from './examples.js'
const G = globalThis.IntervalGroove
const terms = JSON.parse(readFileSync(new URL('../../../../terms.json', import.meta.url))).t
const rhythm = Object.entries(terms).filter(([, term]) => term.c === 'rhythm')

// Test each check against a damaged copy before applying it to the real score.
let checked = 0
function prove(original, damage, check) {
  const bad = structuredClone(original)
  damage(bad)
  assert.throws(() => check(bad), assert.AssertionError, 'planted mistake survived')
  check(structuredClone(original))
  checked++
}
prove(examples, list => list.pop(), list => {
  assert.equal(list.length, 43)
  assert.deepEqual(list.map(e => [e.id, e.title]), rhythm.map(([id, term]) => [id, term.n]))
  assert.equal(new Set(list.map(e => e.question)).size, list.length)
})

// Independently count attacks in beats from zero. Use the played times so a
// straight offbeat in the swing example also fails, even at the right address.
const run = (n, step = 1, start = 0) => Array.from({length:n}, (_, i) => start + i * step)
const beats = run(4), eighths = run(8, 1/2), sixteenths = run(16, 1/4)
const lilting = beats.flatMap(i => [i, i + 2/3])
const back = [1, 3], feet = [0, 2]
const onsets = {
  beat: { strum: eighths, click: beats },
  tempo: { click: beats },
  metronome: { click: beats, S: back },
  'gap-click': { click: beats },
  bar: { strum: run(8) },
  'time-signature': { strum: run(6, 1/2), click: run(3) },
  metre: { S: run(6, 1/3), K: run(6, 1/3) },
  'four-four': { S: back, K: feet },
  'three-four': { strum: run(3) },
  'compound-metre': { strum: run(12, 1/3), click: beats },
  'odd-metre': { strum: run(7) },
  downbeat: { H: eighths, K: [0] },
  offbeat: { strum: run(4, 1, 1/2), click: beats },
  backbeat: { H: eighths, S: back, K: feet },
  subdivision: { strum: [0, .5, 1, 1.5, ...run(8, 1/4, 2)], click: beats },
  'quarter-note': { strum: beats, click: beats },
  'half-note': { strum: [0, 2, 4] },
  'eighth-note': { strum: eighths },
  'sixteenth-note': { strum: sixteenths },
  triplet: { strum: run(12, 1/3), click: beats },
  'dotted-note': { strum: [0, 1.5, 2, 3.5] },
  tie: { strum: [0, .5, 1.5, 2, 2.5, 3, 3.5] },
  rest: { strum: [0, .5, 1, 1.5, 3, 3.5] },
  syncopation: { strum: [0, .75, 1, 1.75, 2.5, 3, 3.5], click: beats },
  anticipation: { strum: [0, 3.5, 5, 6, 7] },
  accent: { strum: run(16, 1/2) },
  swing: { strum: lilting },
  shuffle: { strum: lilting },
  'straight-eighths': { strum: eighths, click: beats },
  groove: { strum: [0, 1, 1.5, 2, 3], S: back, K: feet },
  'count-in': { click: beats, strum: [4, 5, 6, 7] },
  pickup: { strum: [3, 3.5, 4, 6] },
  fill: { T: run(4, 1/4, 7), S: [1, 3, 5], K: [0, 2, 4, 6] },
  'half-time': { click: run(8), S: [1, 3, 6], K: [0, 2, 4] },
  polyrhythm: { S: run(3, 2/3), K: [0, 1] },
  polymetre: { S: run(12), K: run(12) },
  'harmonic-rhythm': { strum: [0, 4, 6] },
  tresillo: { strum: [0, 1.5, 3], H: eighths },
  'skank-beat': { S: run(4, 1, .5), K: beats },
  'd-beat': { H: eighths, S: back, K: [0, 1.5, 2.5] },
  'blast-beat': { H: eighths, S: run(8, .5, .25), K: eighths },
  'double-kick': { H: eighths, S: back, K: sixteenths },
  breakdown: { strum: [0, .75, 1.5, 3.25, 3.5], S: [2], K: [0, .75, 1.5, 3.25, 3.5] }
}

for (const example of examples) {
  prove(example, e => { e.question = '' }, e => {
    assert.match(e.question, /.+\?$/)
    assert.match(e.answer, /.+\.$/)
    assert.equal(e.title, e.doc.name)
    assert.deepEqual(G.serialize(e.doc), e.doc)
  })
  prove(example, e => { e.doc.lanes[0].hits.find(h => !h.miss).at = '1.1+1/7' }, ({id, doc}) => {
    const plan = G.plan(doc)
    const attacks = plan.hits.filter(h => !h.miss)
    const perVoice = onsets[id]
    assert.equal(attacks.length, Object.values(perVoice).flat().length, id)
    for (const [voice, times] of Object.entries(perVoice)) {
      const played = attacks.filter(h => h.voice.replace('drums.', '') === voice)
      assert.equal(played.length, times.length, id)
      played.forEach((hit, i) => {
        assert.ok(hit.t >= 0 && hit.t < plan.length && hit.v > 0, id)
        assert.ok(Math.abs(hit.t / plan.secPerBeat - times[i]) < 1e-9, id + ' ' + voice + ' ' + i)
      })
    }
  })
}

const get = id => examples.find(e => e.id === id).doc
const measures = {
  'time-signature': '3/4', metre: '6/8', 'four-four': '4/4', 'three-four': '3/4',
  'compound-metre': '12/8', 'odd-metre': '7/8', polyrhythm: '2/4'
}
for (const [id, meter] of Object.entries(measures)) {
  prove(get(id), d => d.meter.beats++, d => {
    const m = G.meterOf(meter)
    assert.equal(d.meter.name, meter)
    assert.equal(d.meter.beats, m.beats)
    assert.deepEqual(d.meter.groups, m.groups)
  })
}
prove(get('tempo'), d => d.tempo++, d => assert.equal(G.plan(d).secPerBeat, 1))
prove(get('gap-click'), d => d.bars--, d => assert.equal(G.plan(d).length, G.plan(d).barSec * 2))
prove(get('swing'), d => { d.feel = null }, d => {
  assert.equal(d.lanes[0].hits[1].at, '1.1+1/2')
  assert.equal(d.feel?.swing?.unit, 8)
})
for (const id of ['eighth-note', 'sixteenth-note', 'triplet', 'shuffle', 'straight-eighths']) {
  prove(get(id), d => { d.lanes[0].hits[1].dir = 'down' }, d => {
    d.lanes[0].hits.forEach((h, i) => assert.equal(h.dir, i % 2 ? 'up' : 'down'))
  })
}

function marked(id, mark, positions) {
  const test = h => h.marks?.includes(mark)
  prove(get(id), d => { d.lanes[0].hits.find(test).marks = [] }, d => {
    const notes = G.expand(d).filter(h => h.lane === 0 && test(h))
    assert.deepEqual(notes.map(h => h.beat), positions, id)
    if (mark === 'accent') assert.ok(notes.every(h => h.v >= .9))
    if (mark === 'ghost') assert.ok(notes.every(h => h.v < .35))
    if (['tie', 'hold'].includes(mark)) assert.ok(notes.every(h => h.miss))
  })
}
marked('odd-metre', 'accent', [0, 2, 4])
marked('accent', 'accent', [4, 5.5, 7])
marked('syncopation', 'accent', [1.75])
marked('groove', 'ghost', [1.5])
marked('groove', 'chuck', [3])
marked('pickup', 'pickup', [3, 3.5])
marked('tie', 'tie', [1])
marked('dotted-note', 'hold', [.5, 1, 2.5, 3])
marked('half-note', 'hold', [1, 3, 5, 6, 7])
marked('anticipation', 'tie', [4])
marked('anticipation', 'chord:G', [3.5, 5, 6, 7])
marked('harmonic-rhythm', 'chord:C', [0, 6])
marked('harmonic-rhythm', 'chord:G', [4])
marked('breakdown', 'chuck', [0, .75, 1.5, 3.25, 3.5])
for (const [id, snare, kick] of [
  ['metre', run(3, 2/3), [0, 1]],
  ['polymetre', [0, 3, 6, 9], [0, 4, 8]]
]) {
  prove(get(id), d => { d.lanes[0].hits[0].v = .5 }, d => {
    const hits = G.expand(d).filter(h => h.v > .9)
    assert.deepEqual(hits.filter(h => h.voice === 'drums.S').map(h => h.beat), snare)
    assert.deepEqual(hits.filter(h => h.voice === 'drums.K').map(h => h.beat), kick)
  })
}
console.log(examples.length + ' rhythm terms, questions and played attack patterns verified. ' + checked + ' planted mistakes rejected.')
