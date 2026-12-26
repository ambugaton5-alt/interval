// node harmony/hand.test.mjs
import assert from 'node:assert/strict'
import engines from '../tools/engines.cjs'
import { place } from './hand.js'
const {model}=await engines.load('model')
const stats={tunings:0,rigs:0,passages:0,shifted:0,grips:0,spread:0,held:0,absent:0,stops:0,caught:0}

// Build each string by walking up from its sounding peg, including the
// short banjo fifth. Do not use either hand solver or the model's nut.
function neck(t,capo=0,hand='right') {
  const it=model.instrument(model.clean({inst:t.instrument,tuning:t.id,capo,hand}))
  const pegs=t.notes.map(name=>{
    const [,letter,mark,octave]=/^([A-G])([♯♭]?)(\d)$/.exec(name)
    return 12*(1+Number(octave))+'C D EF G A B'.indexOf(letter)+({'♭':-1,'♯':1,'':0})[mark]
  })
  const board=new Map(), first=[], byPitch=new Map()
  pegs.forEach((m,s)=>{
    for (let f=t.starts[s];f<=it.frets;f++,m++) {
      if (f<capo) continue
      first[s]??=f
      if (!byPitch.has(m)) byPitch.set(m,[])
      byPitch.get(m).push({s,f})
      board.set(100*s+f,m)
    }
  })
  return {it,first,board,byPitch,bass:t.instrument==='bass',cache:new Map()}
}

// Sweep a hand along the physical neck. Each voice must have a string
// inside this window or an open string. Try *all* assignments. Each bit
// in the result is one string on which the bass could be held.
function strings(r,notes,locked) {
  const key=[locked,...notes].join(',')
  if (r.cache.has(key)) return r.cache.get(key)
  const options=notes.map((m,i)=>{
    if (!locked && m>notes[0]+19) return []
    const places=r.byPitch.get(m)??[]
    if (locked || !i || m>notes[0]+7) return places
    return places.concat(r.byPitch.get(m+12)??[])
  })
  let mask=0
  if (!options.some(a=>!a.length)) for (let fret=1;fret<=r.it.frets;fret++) {
    const end=fret+(r.bass && fret<=4?2:3)
    const available=options.map(row=>row.reduce((bits,{s,f})=>
      f===r.first[s] || (f>=fret && f<=end) ? bits|(1<<s) : bits,0))
    if (available.includes(0)) continue
    function assign(i,used) {
      if (i===notes.length) return true
      for (let free=available[i]&~used;free;free&=free-1)
        if (assign(i+1,used|(free&-free))) return true
      return false
    }
    for (let low=available[0]&~mask;low;low&=low-1) {
      const bit=low&-low
      if (assign(1,bit)) mask|=bit
    }
  }
  r.cache.set(key,mask)
  return mask
}

const up=(notes,d)=>notes.map(m=>m+d)
function trial(r,columns,locked,shift) {
  const masks=columns.map(c=>strings(r,up(c,shift),locked))
  const bases=new Map()
  if (locked) columns.forEach((c,i)=>{
    if (c.length===2 && masks[i]) bases.set(c[0],(bases.get(c[0])??255)&masks[i])
  })
  const rank=[masks.filter(x=>!x).length,[...bases.values()].filter(x=>!x).length,Math.abs(shift)]
  return {masks,bases,rank}
}

function verify(r,columns,locked,{shift,hands}) {
  assert.equal(hands.length,columns.length)
  assert.ok(Number.isInteger(shift/12))
  const all=columns.flat(), min=Math.min(...all), max=Math.max(...all)
  assert.ok(min+shift>=0 && max+shift<=127)
  // Check negative answers too. A physically possible chord must not
  // disappear because an earlier grip or register was chosen greedily.
  const {masks,bases,rank}=trial(r,columns,locked,shift)
  for (let d=-120;d<=120;d+=12) {
    if (min+d<0 || max+d>127) continue
    const other=trial(r,columns,locked,d).rank
    const diff=other.findIndex((v,i)=>v!==rank[i])
    assert.ok(diff<0 || rank[diff]<other[diff],'better register available')
  }
  const previous=new Map(), held=new Map()
  for (const [i,hand] of hands.entries()) {
    const score=columns[i], notes=up(score,shift), id=score.join(',')
    if (previous.has(id)) assert.deepEqual(hand,previous.get(id),'same grip on the return')
    previous.set(id,hand)
    if (!masks[i]) { assert.equal(hand,null); continue }
    assert.equal(hand?.length,notes.length,'all voices')
    const sounding=hand.map(n=>n.midi)
    assert.deepEqual(sounding,sounding.toSorted((a,b)=>a-b),'pitch order')
    assert.equal(sounding[0],notes[0],'bass')
    if (locked) assert.deepEqual(sounding,notes,'fixed voices')
    else {
      assert.ok(sounding.at(-1)-sounding[0]<=19)
      // Match the voices by pitch class, even if their order has changed.
      const pending=sounding.slice(1)
      for (const m of notes.slice(1)) {
        const j=pending.findIndex(q=>q===m || q===m+12)
        assert.notEqual(j,-1,'upper voice')
        pending.splice(j,1)
      }
    }
    assert.equal(new Set(hand.map(p=>p.s)).size,hand.length,'one voice per string')
    for (const {s,f,midi} of hand) {
      assert.ok(Number.isInteger(s)&&Number.isInteger(f)&&f>=0&&f<=r.it.frets)
      assert.equal(r.board.get(100*s+f),midi,'peg and fret')
    }
    const frets=hand.filter(p=>p.f!==r.first[p.s]).map(p=>p.f)
    const low=Math.min(...frets)
    assert.ok(Math.max(...frets)-low<=(r.bass && low<5?2:3),'hand span')
    if (hand.length===2 && bases.get(score[0])) {
      const s=hand[0].s
      if (held.has(score[0])) assert.equal(s,held.get(score[0]),'keep the bass')
      held.set(score[0],s)
    }
  }
}

function check(r,columns,locked=false) {
  const result=place(r.it,columns,{locked})
  verify(r,columns,locked,result)
  stats.passages++
  if (result.shift) stats.shifted++
  result.hands.forEach((hand,i)=>{
    if (!hand) { stats.absent++; return }
    stats.grips++
    stats.stops+=hand.length
    if (hand.some((n,j)=>n.midi!==columns[i][j]+result.shift)) stats.spread++
    if (locked && hand.length===2 && result.hands[i-1]?.[0].midi===hand[0].midi &&
        result.hands[i-1][0].s===hand[0].s) stats.held++
  })
  return result
}

const pair=[[48,64],[48,67],[48,64],[45,64],[45,67],[45,64]]
const chart=[[48,52,55,59],[47,50,55],[48,52,55,59],[50,53,56,59],[43,47,50,53]]
const fixed=[[45],[45,52,57],[46,53,58],[47,50,55,59],[48,52,55,60],[45]]
const qualities=[[0,4,7],[0,3,7],[0,3,6],[0,4,7,10],[0,3,7,10],[0,4,7,11],[0,3,6,9]]
const tunings=IntervalInstruments.TUNINGS
for (const t of tunings) {
  stats.tunings++
  for (const hand of ['left','right']) for (const capo of [0,3,9]) {
    const r=neck(t,capo,hand)
    stats.rigs++
    for (let k=0;k<12;k++) {
      for (const q of qualities) check(r,[up(q,48+k)])
      check(r,chart.map(c=>up(c,k)))
      check(r,fixed.map(c=>up(c,k)),true)
      check(r,pair.map(c=>up(c,k)),true)
    }
  }
}

function plant(r,cols,locked,result) {
  assert.throws(()=>verify(r,cols,locked,result),assert.AssertionError)
  stats.caught++
}
const guitar=neck(tunings.find(t=>t.id==='standard'))
const example=check(guitar,pair,true)
assert.equal(example.shift,0)
assert.deepEqual(example.hands.map(h=>h.map(p=>p.s)),pair.map(()=>[1,5]))
assert.deepEqual(example.hands.map(h=>h.map(p=>p.f)),[[3,0],[3,3],[3,0],[0,0],[0,3],[0,0]])
for (const wrong of [
  null,[{s:0,f:8,midi:48},{s:4,f:8,midi:67}],
  [{s:1,f:2,midi:47},{s:5,f:3,midi:67}],
  [{s:1,f:3,midi:48},{s:5,f:4,midi:67}],
  [{s:1,f:3,midi:48},{s:3,f:12,midi:67}],
  [{s:1,f:3,midi:48},{s:1,f:22,midi:67}]
]) plant(guitar,pair,true,{shift:0,hands:example.hands.with(1,wrong)})
plant(guitar,pair,true,{shift:0,hands:example.hands.with(2,null)})
plant(guitar,pair,true,{shift:12,hands:example.hands})
plant(guitar,[[48,52,55]],false,{shift:0,hands:[[{s:1,f:3,midi:48},{s:2,f:1,midi:51},{s:3,f:0,midi:55}]]})
plant(neck(tunings.find(t=>t.id==='standard'),3),[[64]],true,{shift:0,hands:[[{s:5,f:0,midi:64}]]})
plant(neck(tunings.find(t=>t.id==='banjoOpenG')),[[62]],true,{shift:0,hands:[[{s:0,f:0,midi:62}]]})
console.log(stats)
