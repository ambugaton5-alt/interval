// node dev/render/face/places/notes.test.mjs
import assert from 'node:assert/strict'
import engines from '../tools/engines.cjs'
const { model } = await engines.load('model')
const { place, anchor, matches, correction } = await import('./notes.js')

const total = { tunings: 0, rigs: 0, windows: 0, anchors: 0, named: 0, guesses: 0, faults: 0 }
const equal = (a, b) => a.s === b.s && a.f === b.f && a.midi === b.midi
const keys = ['same', 'octave', 'down', 'up']

// Start with the open string NAMES, even on a banjo, and shorten the speaking
// length by the twelfth root of two at each fret. No virtual string or row
// offsets from model.instrument, and no pitch-class test for an octave.
function board(tuning, frets, capo) {
  const all = []
  tuning.notes.forEach((name, s) => {
    const letter = 'C D EF G A B'.indexOf(name[0])
    const offset = name.includes('♯') ? 1 : name.includes('♭') ? -1 : 0
    let hz = 440 * 2 ** ((letter - 9 + offset) / 12 + Number(name.at(-1)) - 4)
    for (let f = tuning.starts[s]; f <= frets; f++) {
      if (f >= capo) all.push({ s, f, hz, midi: Math.round(69 + 12 * Math.log2(hz / 440)) })
      hz *= 2 ** (1 / 12)
    }
  })
  return all
}
function heard(all, at) {
  const same = [], down = [], up = []
  for (const p of all) {
    if (p === at) continue
    const ratio = p.hz / at.hz
    if (Math.abs(ratio - 1) < 1e-8) same.push(p)
    if (Math.abs(ratio - 2) < 1e-8) up.push(p)
    if (Math.abs(ratio - .5) < 1e-8) down.push(p)
  }
  return { same, down, up, octave: down.concat(up) }
}
function verify(answer, want) {
  for (const k of keys) {
    const a = answer[k], w = want[k]
    if (a.length !== w.length || !w.every(p => a.some(q => equal(p, q)))) {
      throw Error('Different ' + k + ' places. Got ' + JSON.stringify(a) + ', wanted ' + JSON.stringify(w))
    }
  }
}

// Going that many frets and strings, in the player's numbering, must land
// on a real answer. Reject any correction beaten by another possible answer.
function verifyMove(inst, guess, options, move) {
  if (!options.length) {
    if (move !== null) throw Error('Correction with no solution')
    return
  }
  const { strings, frets, target } = move
  const newString = inst.n - guess.s + strings
  if (newString !== inst.n - target.s || guess.f + frets !== target.f || !options.some(p => equal(p, target))) {
    throw Error('Correction goes the wrong way')
  }
  for (const p of options) {
    const across = Math.abs(p.s - guess.s), steps = across + Math.abs(p.f - guess.f)
    const used = Math.abs(strings) + Math.abs(frets)
    if (steps < used || (steps === used && across < Math.abs(strings))) throw Error('A nearer place was passed over')
  }
}

function plant(test) {
  assert.throws(test, /Different .* places|Correction goes the wrong way|A nearer place/)
  total.faults++
}
function checkNamed(inst, last, pc, near, candidates) {
  const a = anchor(inst, last, pc, near)
  if (candidates.length === 0) assert.equal(a, null)
  else {
    assert.ok(candidates.some(p => equal(p, a)))
    assert.equal(Math.abs(a.midi - near), Math.min(...candidates.map(p => Math.abs(p.midi - near))))
  }
  total.named++
}

for (const tuning of IntervalInstruments.TUNINGS) {
  total.tunings++
  const { id, instrument } = tuning
  const frets = IntervalInstruments.instrument(instrument).frets
  for (let capo = 0; capo <= 9; capo++) {
    const inst = model.instrument(model.clean({ inst: instrument, tuning: id, capo }))
    assert.equal(inst.capo, capo)
    const all = board(tuning, frets, capo)
    total.rigs++
    for (let last = 0; last <= frets; last++) {
      total.windows++
      const visible = all.filter(p => p.f <= last)
      const start = anchor(inst, last)
      if (!visible.length) { assert.equal(start, null); continue }
      assert.ok(visible.some(p => equal(p, start)))
      const opening = matches(inst, last, start)
      if (last >= Math.min(frets, capo + 12)) {
        assert.ok(opening.same.length && opening.octave.length, id + ' capo ' + capo)
      }
      for (let s = -1; s <= inst.n; s++) {
        for (let f = -1; f <= frets + 1; f++) {
          const actual = place(inst, last, s, f)
          const expected = visible.find(p => p.s === s && p.f === f)
          if (expected) assert.ok(actual && equal(actual, expected))
          else assert.equal(actual, null)
        }
      }
      for (let pc = 0; pc < 12; pc++) {
        const pool = visible.filter(p => p.midi % 12 === pc)
        checkNamed(inst, last, pc, start.midi, pool)
        for (const midi of new Set(pool.map(p => p.midi))) checkNamed(inst, last, pc, midi, pool)
      }

      let both = false
      for (const at of visible) {
        const expected = heard(visible, at)
        const groups = matches(inst, last, at)
        verify(groups, expected)
        total.anchors++
        if (expected.same.length && expected.octave.length) both = true
        for (const guess of visible) for (const k of keys) {
          verifyMove(inst, guess, expected[k], correction(guess, groups[k]))
          total.guesses++
        }
        if (last === frets) {
          // Omit one match, confuse octaves with unisons, reverse the signs
          // of corrections or mistake a two-octave jump for one octave.
          if (groups.same.length) {
            plant(() => verify({ ...groups, same: groups.same.slice(1) }, expected))
            const move = correction(at, groups.same)
            plant(() => verifyMove(inst, at, expected.same, { ...move, strings: -move.strings }))
            if (move.frets) plant(() => verifyMove(inst, at, expected.same, { ...move, frets: -move.frets }))
          }
          if (groups.octave.length) plant(() => verify({ ...groups, same: groups.octave }, expected))
          const far = visible.find(p => Math.abs(at.midi - p.midi) === 24)
          if (far) plant(() => verify({ ...groups, octave: groups.octave.concat(far) }, expected))
        }
      }
      if (both) assert.ok(opening.same.length && opening.octave.length)
    }
  }
}

// Changing a tuning changes the answer even when the finger stays put.
const neck = tuning => model.instrument(model.clean({ tuning }))
const standard = neck('standard'), start = anchor(standard, 12)
assert.deepEqual(start, { s: 2, f: 9, midi: 59 })
assert.deepEqual(matches(standard, 12, start).same, [{ s: 3, f: 4, midi: 59 }, { s: 4, f: 0, midi: 59 }])
assert.deepEqual(matches(neck('allFourths'), 12, start).same, [{ s: 3, f: 4, midi: 59 }])
const low = place(standard, 12, 0, 7)
assert.deepEqual(matches(neck('dropD'), 12, low).same, [{ s: 1, f: 0, midi: 45 }])
const kept = anchor(neck('dropD'), 12, low.midi % 12, low.midi)
assert.equal(kept.midi, low.midi)
assert.ok([kept, ...matches(neck('dropD'), 12, kept).same].some(p => p.s === 0 && p.f === 9))
assert.deepEqual(matches(standard, 6, start), { same: [], octave: [], down: [], up: [] })
for (const [s, f] of [[.5, 2], [1, 4.2], [1, NaN]]) assert.equal(place(standard, 12, s, f), null)
const wrong = { target: start, strings: 0, frets: 0 }
plant(() => verifyMove(standard, start, matches(standard, 12, start).same, wrong))
console.log(total)
