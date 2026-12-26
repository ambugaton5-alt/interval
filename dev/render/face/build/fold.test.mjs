// node dev/render/face/build/fold.test.mjs
import assert from 'node:assert/strict'
import engines from '../tools/engines.cjs'
const { kit, model } = await engines.load('model')

// Reconstruct sounding pitches from the tuning card. Its banjo G4 starts
// at fret five. The engine instead gives an imaginary pitch at fret zero.
function neck(tuning, capo) {
  const end = IntervalInstruments.instrument(tuning.instrument).frets
  const first = tuning.starts.map(f => Math.max(f, capo))
  const open = tuning.notes.map((n, s) => 12 * (+n.at(-1) + 1) + 'C D EF G A B'.indexOf(n[0]) +
    Number(n.includes('♯')) - Number(n.includes('♭')) - tuning.starts[s])
  const at = (s, f) => f >= first[s] && f <= end ? open[s] + f : null
  // Read each possible hand position as a set of sounding pitches. This
  // oracle knows nothing about which fingers or strings the page preferred.
  const widths = []
  for (let w = 4; w < 13; w++) {
    const hands = []
    for (let start = capo + 1; start + w - 1 <= end; start++) {
      const pitches = new Map()
      function mark(s, f) {
        const m = at(s, f)
        pitches.set(m, (pitches.get(m) || 0) | (1 << s))
      }
      for (let s = 0; s < open.length; s++) {
        mark(s, first[s])
        for (let f = start; f < start + w; f++) mark(s, f)
      }
      hands.push(pitches)
    }
    widths.push(hands)
  }
  const groups = []
  for (let mask = 1; mask < (1 << open.length); mask++) {
    if (mask.toString(2).replaceAll('0', '').length === 4) groups.push(mask)
  }
  return { at, first, end, widths, groups }
}

const modes = { major: [0, 2, 4, 5, 7, 9, 11, 12], minor: [0, 2, 3, 5, 7, 8, 10, 12] }
function verify({ at, first, end, widths, groups }, pc, steps, { straight, box }) {
  const { s, midi } = straight[0]
  assert.equal(midi % 12, pc)
  assert.ok(straight.every(p => p.s === s))
  for (const places of [straight, box]) {
    assert.equal(places.length, 8)
    places.forEach((p, i) => {
      assert.equal(p.midi, midi + steps[i])
      assert.equal(at(p.s, p.f), p.midi)
      assert.ok(Number.isInteger(p.f) && p.f <= end)
    })
  }
  const strings = new Set(box.map(p => p.s)).size
  assert.ok(strings >= 2 && strings <= 4)
  function width(places) {
    const held = places.filter(p => p.f !== first[p.s]).map(p => p.f)
    return Math.max(...held) - Math.min(...held) + 1
  }
  assert.ok(width(box) < width(straight))
  // In open D on banjo, C minor at fret 10 fits in four frets only if you
  // take all five strings. Check every subset that fits the four-line page.
  const smallest = widths.findIndex(hands => hands.some(h => steps.every(d => h.has(midi + d)) &&
    groups.some(mask => steps.every(d => h.get(midi + d) & mask)))) + 4
  assert.ok(width(box) <= smallest, JSON.stringify({ straight, box, smallest, first }))
  return width(box)
}

// D03 from the original demonstration. Test the oracle against the printed
// example and corruptions before asking the new page for any fingerings.
const standard = IntervalInstruments.TUNINGS.find(t => t.id === 'standard')
const guitar = neck(standard, 0)
const example = {
  straight: modes.major.map(f => ({ s: 3, f, midi: 55 + f })),
  box: [[3, 0], [3, 2], [3, 4], [3, 5], [4, 3], [4, 5], [5, 2], [5, 3]]
    .map(([s, f]) => ({ s, f, midi: guitar.at(s, f) }))
}
const check = x => verify(guitar, 7, modes.major, x)
check(example)
const faults = [
  x => { x.straight.pop() },
  x => { x.straight[6] = { s: 3, f: 10, midi: 65 } }, // F natural
  x => { x.straight[2] = { s: 4, f: 0, midi: 59 } }, // early crossing
  x => { x.box[7] = { s: 5, f: 15, midi: 79 } }, // right letter, wrong octave
  x => { x.box[2].f++ }, // pitch and fret disagree
  x => { x.box[5] = x.straight[5] }, // makes the hand travel
  x => { x.box = x.straight }
]
for (const plant of faults) {
  const copy = structuredClone(example)
  plant(copy)
  assert.throws(() => check(copy), assert.AssertionError)
}
console.log(faults.length, 'planted faults caught')

const { routes } = await import('./fold.js')
assert.deepEqual(routes(model.instrument(model.clean({})), kit.makeKey('G', 'major'))[0], example)
const names = 'C Db D Eb E F Fs G Ab A Bb B'.split(' ')
const stats = { rigs: 0, keys: 0, available: 0, routes: 0, shifts: 0, firstShifts: 0, widest: 0 }
for (const tuning of IntervalInstruments.TUNINGS) for (let capo = 0; capo <= 9; capo++) {
  const it = model.instrument(model.clean({ inst: tuning.instrument, tuning: tuning.id, capo }))
  const board = neck(tuning, capo)
  stats.rigs++
  for (const [scale, steps] of Object.entries(modes)) for (const [pc, name] of names.entries()) {
    const all = routes(it, kit.makeKey(name, scale))
    const expected = new Set()
    board.first.forEach((lo, s) => {
      for (let f = lo; f + 12 <= board.end; f++) if (board.at(s, f) % 12 === pc) expected.add(s)
    })
    assert.deepEqual(new Set(all.map(r => r.straight[0].s)), expected, [tuning.id, capo, name, scale].join(' '))
    assert.equal(all.length, expected.size)
    if (!capo) assert.ok(all.length)
    stats.keys++
    if (!all.length) continue
    stats.available++
    const sizes = all.map(r => verify(board, pc, steps, r))
    assert.ok(sizes[0] <= Math.max(4, Math.min(...sizes)))
    stats.routes += all.length
    stats.shifts += sizes.filter(w => w > 4).length
    stats.firstShifts += Number(sizes[0] > 4)
    stats.widest = Math.max(stats.widest, ...sizes)
  }
}
console.log(stats)
