import assert from 'node:assert/strict'
import engines from '../tools/engines.cjs'
import { keys } from './plate.js'
import { far, answerId, choices, places, score } from './far.js'
const { model, kit }=await engines.load('model')
const strings=[64,59,55,50,45,40]
const stat={plates:0,sounds:0,registers:0,faults:0}
function poison(fn) {
  assert.throws(fn,assert.AssertionError)
  stat.faults++
}
const pitch = name => {
  const i='C D EF G A B'.indexOf(name[0])
  assert(i>=0 && /^[A-G](?:♭{1,2}|♯{1,2})?$/.test(name),name)
  return (i+[...name.slice(1)].reduce((r,a)=>r+(a==='♯'?1:-1),0)+12)%12
}
function exact(p) {
  assert(p.question.endsWith('?') && p.answer && [2,3].includes(p.sentences.length))
  assert(p.pieces.length>1 && p.pieces.length<=32)
  assert.equal(p.neck.length,p.pieces.length)
  assert.equal(p.play.length,p.pieces.length)
  for (const [i,q] of p.pieces.entries()) {
    const n=p.neck.find(r=>r.id===i)
    assert(n && q.id===i)
    assert.equal(n.midi,q.midi)
    assert.equal(n.name,q.name)
    assert.equal(q.midi%12,pitch(q.name))
    assert(n.string>0 && n.string<=6 && n.fret>=0 && n.fret<=22)
    assert.equal(strings[n.string-1]+n.fret,q.midi)
    assert(q.t>=0 && q.d>.01)
    assert.deepEqual(p.play.find(r=>r.id===i),{...n,t:q.t,d:q.d})
    const live=p.play.filter(e=>q.t>=e.t && q.t<e.t+e.d-1e-7)
    assert.equal(new Set(live.map(e=>e.string)).size,live.length)
    const fs=live.map(e=>e.fret).filter(Boolean)
    assert(Math.max(...fs)-Math.min(...fs)<=4,p.title+' '+p.key+' frets '+fs)
  }
}
function checkClock(p,plan) {
  const on=plan.events.filter(e=>e.k==='pluck'), off=plan.events.filter(e=>e.k==='damp')
  assert.equal(on.length,p.play.length)
  assert.equal(off.length,on.length)
  for(const q of p.pieces) {
    const s=6-p.neck.find(n=>n.id===q.id).string
    assert(on.some(e=>e.n===q.midi&&e.s===s&&e.t===q.t))
    assert(off.some(e=>e.s===s&&e.t0===q.t&&Math.abs(q.t+q.d-.01-e.t)<1e-7))
  }
}
function twoLines(p) {
  const pairs=Array.from({length:5},(_,i)=>p.pieces.filter(q=>Math.abs(q.t-.8*i)<1e-7).map(q=>q.midi).sort((a,b)=>a-b))
  assert.deepEqual(pairs.map(([l,h])=>h-l),[7,3,3,9,12])
  assert.deepEqual(pairs.map(([l])=>l-pairs[0][0]),[0,2,4,2,0])
  for (const i of [0,1]) {
    const line=score(p,i?'high':'low').notes
    assert.deepEqual(line.map(q=>q.midi),pairs.map(x=>x[i]))
  }
}
function pulse(p) {
  const low=score(p,'low').notes, high=score(p,'high').notes
  assert.equal(low.length,6); assert.equal(high.length,8)
  assert.equal(high[0].midi-low[0].midi,12)
  const a=low[1].t-low[0].t, b=high[1].t-high[0].t
  assert.equal(60/a,90);assert.equal(60/b,120)
  assert.equal(4*b,3*a)
  for (const [i,q] of low.entries()) assert(Math.abs(q.t-i*a)<1e-7)
  for (const [i,q] of high.entries()) assert.equal(q.t,3*a+i*b)
  const spans=p.pieces.map(q=>[q.t,q.x]).sort((a,b)=>a[0]-b[0])
  for (const [t,x] of spans) assert(Math.abs(x-spans[0][1]-t*.16)<1e-7)
}
const rigs=[]
for (const inst of kit.INSTRUMENTS) {
  const st=model.clean({inst})
  for (const t of model.controls(st).find(c=>c.id==='tuning').items)
    for (let capo=0;capo<=9;capo++) {
      const it=model.instrument(model.clean({inst,tuning:t.id,capo})), grid=[]
      it.midi.forEach((m,s)=>{
        for (let f=Math.max(it.starts[s],capo);f<=it.frets;f++) grid.push({s,f,midi:m+f})
      })
      rigs.push({it,grid})
    }
}
assert.equal(rigs.length,320)
for(const key of keys) for(const [id,make] of Object.entries(far)) {
  const p=make(key)
  exact(p)
  const opts=choices(id,p)
  assert.equal(new Set(opts.map(x=>x.text)).size,3,p.title+' '+p.key)
  assert.equal(opts.filter(x=>x.right).length,1)
  assert(p.pieces[answerId(id,p)])
  assert.deepEqual(make(key),p)
  const clock=score(p)
  checkClock(p,clock)
  clock.events[0].t+=.1
  poison(()=>checkClock(p,clock))
  for (const list of ['neck','pieces','play']) {
    const bad=structuredClone(p)
    bad[list][0].midi++
    poison(()=>exact(bad))
  }
  if(id==='counterpoint'||id==='metric') {
    const check=id==='metric'?pulse:twoLines
    check(p)
    const bad=structuredClone(p)
    if(id==='metric') bad.play.at(-1).t+=.035
    else bad.pieces[0].midi--
    poison(()=>check(bad))
  }
  for(const note of p.pieces) for (const {it,grid} of rigs) {
    const list=grid.filter(q=>q.midi%12===pitch(note.name))
    const nearest=list.filter(q=>!list.some(r=>Math.abs(note.midi-r.midi)<Math.abs(note.midi-q.midi)))
    assert.deepEqual(places(it,note),nearest)
    stat.registers++
  }
  stat.plates++
  stat.sounds+=p.pieces.length
}
console.log(stat)
