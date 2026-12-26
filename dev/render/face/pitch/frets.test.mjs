// node pitch/frets.test.mjs
import assert from 'node:assert/strict'
import engines from '../tools/engines.cjs'
import { place } from './frets.js'
const { model }=await engines.load('model')
const stats={tunings:0,rigs:0,lines:0,shifted:0,oneString:0,frets:0,missing:0,caught:0}

// Start at the written pitch on each peg and walk up its actual frets.
// This uses neither the model's virtual nut nor the hand solver.
function rig(t,capo=0,hand='right') {
  const it=model.instrument(model.clean({inst:t.instrument,tuning:t.id,capo,hand}))
  const chart=new Map(), first=[]
  t.notes.forEach((name,s)=>{
    const [,letter,mark,octave]=/^([A-G])([♯♭]?)(\d)$/.exec(name)
    let midi=12*(1+Number(octave))+'C D EF G A B'.indexOf(letter)+({'':0,'♯':1,'♭':-1})[mark]
    for (let f=t.starts[s];f<=it.frets;f++,midi++) {
      if (f<capo) continue
      first[s]??=f
      if (!chart.has(midi)) chart.set(midi,[])
      chart.get(midi).push({s,f,midi})
    }
  })
  const options=m=>chart.get(m)??[]
  // At most four pitches in the test chords. No barre is needed.
  function possible(column) {
    if (column.length===1) return chart.has(column[0])
    const rows=column.map(options)
    if (rows.some(row=>!row.length)) return false
    function hold(i,used,held) {
      if (i===rows.length) {
        const low=Math.min(...held), width=t.instrument==='bass' && low<5 ? 3 : 4
        return Math.max(...held)-low<width
      }
      return rows[i].some(({s,f})=>!used.includes(s) &&
        hold(i+1,[...used,s],f===first[s]?held:[...held,f]))
    }
    return hold(0,[],[])
  }
  return {it,options,possible,first}
}

// Test all MIDI octaves, including offsets well beyond the end of the neck.
function expected(r,columns,exact) {
  const trials=[]
  for (let shift=-120;shift<=120;shift+=12) {
    if (exact && shift) continue
    const moved=columns.map(c=>c.map(m=>m+shift))
    if (moved.some(c=>c.some(m=>m<0 || m>127))) continue
    const playable=moved.map(r.possible)
    const one=moved.every(c=>c.length===1) &&
      r.options(moved[0][0]).some(p=>moved.every(c=>r.options(c[0]).some(q=>q.s===p.s)))
    trials.push({shift,one,playable,count:playable.filter(Boolean).length})
  }
  return trials.sort((a,b)=>b.count-a.count || Number(b.one)-Number(a.one) ||
    Math.abs(a.shift)-Math.abs(b.shift))[0]
}

function verify(r,columns,exact,result) {
  const {shift,hands}=result, want=expected(r,columns,exact)
  assert.equal(shift,want.shift,'register')
  assert.deepEqual(hands.map(Boolean),want.playable,'columns within reach')
  const seen=new Map()
  for (const [i,hand] of hands.entries()) {
    if (!hand) { assert.equal(hand,null); continue }
    assert.deepEqual(hand.map(n=>n.midi),columns[i].map(m=>m+shift),'same octave move')
    assert.equal(new Set(hand.map(n=>n.s)).size,hand.length,'one note per string')
    const held=[]
    for (const n of hand) {
      assert.deepEqual(n,r.options(n.midi).find(p=>p.s===n.s),'physical fret')
      if (n.f!==r.first[n.s]) held.push(n.f)
      if (hand.length===1) {
        if (seen.has(n.midi)) assert.deepEqual(n,seen.get(n.midi),'return to the same place')
        seen.set(n.midi,n)
      }
    }
    const low=Math.min(...held)
    assert.ok(Math.max(...held)-low<=(r.it.family==='bass' && low<5?2:3),'finger span')
  }
  if (want.one) assert.equal(new Set(hands.map(h=>h[0].s)).size,1,'one string')
  return want
}

function play(r,columns,exact=false) {
  const result=place(r.it,columns,{exact})
  const want=verify(r,columns,exact,result)
  stats.lines++
  if (result.shift) stats.shifted++
  if (want.one) stats.oneString++
  stats.frets+=result.hands.flat().filter(Boolean).length
  stats.missing+=columns.length-want.count
  return result
}
const line=(...midi)=>midi.map(m=>[m])
const chromatic=start=>Array.from({length:13},(_,i)=>[start+i])
const examples=[
  line(40,52,64),line(57,69,81),line(69,69),line(65,66,65),line(59,58,59),
  line(62,64,66,67,62,64,65,67),line(60,61,60,61),line(0,60,127),
  [[40,47,55],[52,59,67]], [[60,60],[60],[48,52,55],[60]], [[48,52,55,59],[43,47,50,53]]
]
for (let k=0;k<12;k++) examples.push(
  chromatic(48+k),chromatic(60+k).reverse(),
  line(...[48,50,52,53,55,57,59,60].map(m=>m+k)),
  [[40+k,47+k,55+k],[52+k,59+k,67+k]]
)
const tunings=IntervalInstruments.TUNINGS
for (const t of tunings) {
  stats.tunings++
  for (const capo of [0,3,9]) for (const hand of ['left','right']) {
    const r=rig(t,capo,hand)
    stats.rigs++
    for (const passage of examples) for (const exact of [false,true]) play(r,passage,exact)
  }
}
const guitar=rig(tunings.find(t=>t.id==='standard'))
const octave=line(40,52,64), es=play(guitar,octave,true)
assert.deepEqual(es.hands.flat().map(p=>[6-p.s,p.f]),[[6,0],[4,2],[1,0]])

function plant(r,columns,result,exact=false) {
  assert.throws(()=>verify(r,columns,exact,result),assert.AssertionError)
  stats.caught++
}
const chrom=chromatic(48), {hands}=play(guitar,chrom)
assert.deepEqual(hands.flat().map(n=>n.f),Array.from({length:13},(_,i)=>3+i))
plant(guitar,chrom,{shift:12,hands})
plant(guitar,chrom,{shift:0,hands:hands.with(1,null)})
plant(guitar,chrom,{shift:0,hands:hands.with(0,[{s:0,f:8,midi:48}])})
plant(guitar,chrom,{shift:0,hands:hands.with(0,[{s:1,f:4,midi:48}])})
plant(guitar,octave,{shift:0,hands:es.hands.with(2,es.hands[1])},true)
plant(guitar,line(60,60),{shift:0,hands:[[{s:4,f:1,midi:60}],[{s:3,f:5,midi:60}]]})
plant(guitar,[[60,60]],{shift:0,hands:[Array(2).fill({s:4,f:1,midi:60})]})
const banjo=rig(tunings.find(t=>t.id==='banjoOpenG'))
plant(banjo,line(62),{shift:0,hands:[[{s:0,f:0,midi:62}]]},true)
const capo=rig(tunings.find(t=>t.id==='standard'),3)
plant(capo,line(64),{shift:0,hands:[[{s:5,f:0,midi:64}]]},true)
const uke=rig(tunings.find(t=>t.id==='ukuleleHighG'))
plant(uke,chrom,play(uke,chrom),true)
console.log(stats)
