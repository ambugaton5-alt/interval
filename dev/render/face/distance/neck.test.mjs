// node distance/neck.test.mjs. Construct the physical neck from the
// tuning's written peg pitches and look up every ordered pair of notes.
import assert from 'node:assert/strict'
import engines from '../tools/engines.cjs'
const { model, 'distance/neck': { locate, shapes } } = await engines.load('model', 'distance/neck')
const stats = { tunings:0, rigs:0, free:0, pinned:0, held:0, successive:0, unavailable:0, shapes:0, shared:0, planted:0 }
function peg(label) {
  const [,letter,acc,octave] = /^([A-G])([♭♯]?)(\d)$/.exec(label)
  return 12 * (Number(octave) + 1) + 'C D EF G A B'.indexOf(letter) + ({ '♭':-1, '':0, '♯':1 })[acc]
}
const same = (a,b) => a.s === b.s && a.f === b.f
function physical(t, it, capo) {
  const rows = t.notes.map((name,s) => {
    let m = peg(name)
    const row = []
    for (let f = t.starts[s]; f <= it.frets; f++,m++) {
      if (f >= capo) row.push({ s, f, midi:m })
    }
    return row
  })
  const all = rows.flat()
  // Sweep a hand across the fretboard. Each window includes every
  // open string, regardless of where the fingers are placed.
  const holds = new Map(all.map(n => [n,new Set()]))
  for (let f = 1; f <= it.frets; f++) {
    const width = t.instrument === 'bass' && f <= 4 ? 3 : 4
    const inside = all.filter(n => n === rows[n.s][0] || n.f >= f && n.f < f+width)
    for (const a of inside) for (const b of inside) holds.get(a).add(b)
  }
  const table = () => Array(25).fill(0)
  const free = Array.from({length:12},table), fixed = new Map(all.map(n => [n,table()]))
  const shapes = Array.from({length:25}, () => new Map())
  for (const a of all) for (const b of all) {
    const d = b.midi - a.midi
    if (a.s === b.s || d < 0 || d > 24) continue
    const strength = holds.get(a).has(b) ? 2 : 1
    const ref = free[a.midi % 12]
    ref[d] = Math.max(ref[d], strength)
    fixed.get(a)[d] = Math.max(fixed.get(a)[d], strength)
    if (strength !== 2 || Math.abs(a.s-b.s) !== 1) continue
    // Measure the tuning gap at the last physical fret of both strings,
    // where re-entrant and short strings can be compared directly.
    const gap = rows[b.s].at(-1).midi - rows[a.s].at(-1).midi
    if (gap < 0 || gap === 0 && b.s < a.s) continue
    const id = Math.min(a.s,b.s), row = shapes[d]
    if (!row.has(id)) row.set(id,[])
    row.get(id).push({ a,b,gap })
  }
  return { rows, all, free, fixed, holds, shapes }
}
function pair(map, p, pc, d, anchor, expected) {
  if (!expected) return assert.equal(p,null)
  assert.equal(p?.notes.length,2)
  const [a,b] = p.notes
  assert.notEqual(a.s,b.s)
  const [x,y] = p.notes.map(v => map.rows[v.s]?.find(n => same(n,v)))
  assert.equal(x?.midi,a.midi)
  assert.equal(y?.midi,b.midi)
  assert.equal(a.midi%12,pc)
  assert.equal(b.midi-a.midi,d)
  assert.equal(map.holds.get(x).has(y),p.hand)
  assert.equal(p.hand,expected===2)
  if (anchor) assert.deepEqual(a,anchor)
}
function checkShapes(map, list, d) {
  const options = [...map.shapes[d]].sort(([a],[b]) => a-b).map(([,v])=>v)
  assert.equal(list.length, options.length)
  let shared = 0
  for (const [i,h] of list.entries()) {
    const [a,b] = h.notes
    const expected = options[i].find(row => same(a,row.a) && same(b,row.b))
    assert.ok(expected)
    assert.deepEqual(a,expected.a)
    assert.deepEqual(b,expected.b)
    assert.equal(h.shift,b.f-a.f)
    assert.equal(h.gap,expected.gap)
    assert.equal(h.gap+h.shift,d)
    if (i && list[i-1].notes.some(n => same(n,a) || same(n,b))) shared++
  }
  if (shared) {
    // An independent backtracking search must fail to find a solution
    // with fewer shared endpoints.
    function better(i, used, clashes) {
      if (clashes >= shared) return false
      if (i === options.length) return true
      return options[i].some(({a,b}) => better(i+1, [...used,a,b],
        clashes + Number(used.includes(a) || used.includes(b))))
    }
    assert.ok(!better(0,[],0))
  }
  return shared
}

for (const t of IntervalInstruments.TUNINGS) {
  stats.tunings++
  for (const hand of ['left','right']) for (const capo of [0,3,5,9]) {
    const it = model.instrument(model.clean({ inst:t.instrument, tuning:t.id, hand, capo }))
    const map = physical(t,it,capo)
    stats.rigs++
    for (let d = 0; d <= 24; d++) {
      const list = shapes(it,d)
      stats.shared += checkShapes(map,list,d)
      stats.shapes += list.length
      function check(pc,anchor,expected) {
        const p = locate(it,pc,d,anchor)
        pair(map,p,pc,d,anchor,expected)
        if (anchor) stats.pinned++
        else stats.free++
        if (!p) stats.unavailable++
        else if (p.hand) stats.held++
        else stats.successive++
      }
      for (let pc=0; pc<12; pc++) check(pc,null,map.free[pc][d])
      for (const a of map.all) check(a.midi%12,a,map.fixed.get(a)[d])
    }
  }
}

const t = IntervalInstruments.TUNINGS.find(x => x.id === 'standard')
const it = model.instrument(model.clean({ inst:t.instrument, tuning:t.id, capo:0 }))
const map = physical(t,it,0)
const fifths = shapes(it,7)
assert.deepEqual(fifths.map(h => h.notes.map(n => n.f)), [[5,7],[5,7],[5,7],[5,8],[5,7]])
const anchor = map.rows[3][5]
assert.equal(locate(it,0,7,{...anchor,midi:72}),null)
assert.equal(locate(it,1,7,anchor),null)
for (const d of [-1,25,.5,NaN]) {
  assert.equal(locate(it,0,d), null)
  assert.deepEqual(shapes(it,d), [])
}
function fault(check) { assert.throws(check,assert.AssertionError); stats.planted++ }
for (const mutate of [
  p=>p.notes[0].s++, p=>p.notes[1].midi+=12, p=>p.notes[1].f--, p=>p.hand=false,
  p=>p.notes[1]=p.notes[0], p=>p.notes[0]={s:4,f:1,midi:60}
]) {
  const p = locate(it,0,7,anchor)
  mutate(p)
  fault(()=>pair(map,p,0,7,anchor,2))
}
fault(()=>pair(map,null,0,7,anchor,2))
for (const change of [
  list=>list.pop(), list=>list[3].gap++, list=>list[3].shift--,
  list=>list[3].notes[1].f--, list=>list.reverse()
]) {
  const list = structuredClone(fifths)
  change(list)
  fault(()=>checkShapes(map,list,7))
}
console.log(stats)
