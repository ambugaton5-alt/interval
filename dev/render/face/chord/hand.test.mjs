// node chord/hand.test.mjs. Read the peg names independently. Build
// chord boxes string by string and try every possible one-finger span.
import assert from 'node:assert/strict'
import engines from '../tools/engines.cjs'
const { model, 'chord/hand': { grip, fit } } = await engines.load('model', 'chord/hand')
const stats = { tunings: 0, rigs: 0, calls: 0, held: 0, shifted: 0, frets: 0, rejected: 0, planted: 0 }
function peg(label) {
  const [_, letter, sign, octave] = /^([A-G])([♯♭]?)(\d)$/.exec(label)
  return 12 * (1 + Number(octave)) + 'C D EF G A B'.indexOf(letter) + ({ '♯': 1, '♭': -1, '': 0 })[sign]
}
function rig(tuning, capo, hand) {
  const { id, instrument, starts, notes } = tuning
  const it = model.instrument(model.clean({ inst: instrument, tuning: id, capo, hand }))
  const pegs = notes.map(peg)
  const first = starts.map(start => Math.max(start, capo))
  const strings = pegs.map((m,s) => Array.from({ length: it.frets - first[s] + 1 },
    (_,j) => ({ s, f: first[s] + j, midi: m + j + first[s] - starts[s] })))
  return { it, strings, first, bass: instrument === 'bass' }
}

function allowed({ first, bass }, hand, style) {
  const held = hand.filter(n => n.f !== first[n.s])
  const closed = held.length === hand.length
  if (style === 'open' && closed || (style === 'fretted' || style === 'barre') && !closed) return false
  if (style === 'adjacent' && (hand.length !== 2 || Math.abs(hand[0].s - hand[1].s) !== 1)) return false
  const lo = Math.min(...held.map(n => n.f)), hi = Math.max(...held.map(n => n.f))
  if (hi - lo >= (bass && lo <= 4 ? 3 : 4)) return false
  if (style !== 'barre' && held.length <= 4) return true
  // Lay a finger from each possible endpoint to every other endpoint.
  for (const a of held) for (const b of held) {
    if (a.s >= b.s || a.f !== b.f) continue
    const covered = held.filter(n => a.s <= n.s && n.s <= b.s)
    if (covered.length !== b.s - a.s + 1) continue
    const pressed = covered.filter(n => n.f === a.f).length
    const index = a.f === lo
    const upper = style !== 'barre' && a.f === hi && pressed <= 4 &&
      pressed === covered.length && hand.every(n => n.s <= b.s)
    if ((index || upper) && held.length - pressed <= 3) return true
  }
  return false
}

// Derive all assignments from physical strings in order. Compare both
// positive and negative results. A false "no grip" must fail too.
function possible(r, notes, style) {
  const hand = []
  function next(s, pending) {
    if (!pending.length) return allowed(r, hand, style)
    if (pending.length > r.strings.length - s) return false
    if (next(s + 1, pending)) return true
    for (const n of r.strings[s]) {
      const i = pending.indexOf(n.midi)
      if (i < 0) continue
      hand.push(n)
      if (next(s + 1, pending.slice(0, i).concat(pending.slice(i + 1)))) return true
      hand.pop()
    }
    return false
  }
  return next(0, notes)
}
function verify(r, notes, style, hand, amount) {
  if (amount === null) return assert.equal(hand, null)
  assert.ok(hand && hand.length === notes.length)
  assert.equal(new Set(hand.map(n => n.s)).size, hand.length)
  const shift = hand[0].midi - notes[0]
  assert.equal(Math.abs(shift), amount)
  for (const [i, {s,f,midi}] of hand.entries()) {
    assert.equal(midi, notes[i] + shift)
    assert.equal(r.strings[s]?.find(n => n.f === f)?.midi, midi)
  }
  assert.ok(allowed(r, hand, style))
}
function compare(r, notes, style) {
  let amount = null
  // All Interval pegs and all our test voicings lie within eight octaves.
  for (let d = 0; d <= 96; d += 12) {
    if (possible(r, notes.map(m => m + d), style) ||
        (d && possible(r, notes.map(m => m - d), style))) { amount = d; break }
  }
  for (const solve of [grip, fit]) {
    const hand = solve(r.it, notes, style)
    verify(r, notes, style, hand, solve === grip && amount !== 0 ? null : amount)
    stats.calls++
    if (!hand) { stats.rejected++; continue }
    stats.held++
    stats.frets += hand.length
    if (amount) stats.shifted++
  }
}
const tunings = IntervalInstruments.TUNINGS
for (const t of tunings) {
  stats.tunings++
  for (const capo of [0,3,9]) for (const hand of ['left','right']) {
    const r = rig(t, capo, hand)
    stats.rigs++
    for (let k = 0; k < 12; k++) {
      const base = 48 + k
      for (const style of ['any','open','fretted','barre']) compare(r, [base, base+4, base+7], style)
      compare(r, [base+4, base+7], 'adjacent')
      compare(r, [base, base+7, base+12, base+16, base+21], 'any')
      compare(r, [base-7, base, base+5, base+9, base+12, base+17], 'barre')
    }
    // Open strings in physical order may double a pitch or cross voices.
    const open = r.strings.map(row => row[0].midi).sort((a,b) => a-b)
    compare(r, open, 'open')
    assert.deepEqual(grip(r.it, open, 'open').map(n => n.f).sort(), r.first.slice().sort())
  }
}

// Each of these boxes was checked with dev/corpus/cli.mjs voicing standard.
const r = rig(tunings.find(t => t.id === 'standard'), 0, 'right')
for (const [box, style] of [
  ['xxx580','open'], ['xxx553','fretted'], ['xxx010','open'], ['xx555x','barre'],
  ['xx201x','open'], ['x755xx','fretted'], ['x32010','open'], ['87555x','fretted'],
  ['022100','open'], ['133211','barre'], ['x05555','any'], ['x35555','any'],
  ['xx5553','fretted'], ['xx7775','fretted'], ['xxxx80','open'], ['xxx98x','adjacent'],
  ['12341x','barre'], ['x532xx','any'], ['x35xxx','adjacent']
]) {
  const notes = [...box].flatMap((f,s) => f === 'x' ? [] : [r.strings[s][Number(f)].midi]).sort((a,b) => a-b)
  const hand = grip(r.it, notes, style)
  verify(r, notes, style, hand, 0)
  const found = Array(6).fill('x')
  for (const n of hand) found[n.s] = n.f
  assert.equal(found.join(''), box)
}
function plant(test) { assert.throws(test, assert.AssertionError); stats.planted++ }
const notes = [60,64,67], held = grip(r.it, notes, 'fretted')
for (const patch of [{f:6},{midi:61},{s:held[1].s},{midi:72}]) {
  plant(() => verify(r, notes, 'fretted', [{...held[0],...patch}, ...held.slice(1)], 0))
}
plant(() => verify(r, notes, 'open', held, 0))
plant(() => verify(r, notes, 'barre', held, 0))
plant(() => verify(r, notes, 'any', null, 0))
plant(() => verify(r, notes, 'any', held.toReversed(), 0))
plant(() => verify(r, notes, 'any', grip(r.it,[48,52,55]), 0))
// Illegal stretches, five independent fingers, disconnected endpoints.
for (const [box, style] of [['15xxxx','any'], ['12342x','fretted'], ['1x1xxx','barre'], ['1x1xxx','adjacent']]) {
  const bad = [...box].flatMap((f,s) => f === 'x' ? [] : [r.strings[s][Number(f)]])
  plant(() => verify(r, bad.map(n => n.midi), style, bad, 0))
}
console.log(stats)
