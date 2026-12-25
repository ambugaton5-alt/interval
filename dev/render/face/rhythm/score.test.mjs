import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {blank,layout,edit} from './score.js'
import {examples} from './examples.js'
import {pulseFigures,fromPulse} from './pulse.js'
const G=globalThis.IntervalGroove
const data=name=>JSON.parse(readFileSync(new URL('../../../../'+name+'.json',import.meta.url)))
const tracks=data('tracks-v2').tracks
const metres=new Set(tracks.map(t=>t.metre))
const states=pulseFigures(data('content-text')).flatMap(b=>b.states.map((_,i)=>fromPulse(b,i)))
let failures=0
function check(good,plant,verify){
  const bad=structuredClone(good)
  plant(bad)
  assert.throws(()=>verify(bad),assert.AssertionError)
  failures++
  verify(good)
}
for(const meter of metres){
  const M=G.meterOf(meter), div=M.sub||2, score=blank(meter,div)
  const model=layout(score)
  check(model,bad=>bad.counts.pop(),m=>{
    assert.equal(m.counts.length,M.beats*div)
    assert.equal(m.groups.reduce((a,b)=>a+b),M.beats)
    assert.equal(m.lanes[0].slots.length,M.beats*div)
  })
}
for(const score of [...states,...examples.map(e=>e.doc)]) {
  const before=JSON.stringify(score)
  const plan=G.plan(G.serialize(score))
  const shown=layout(score).lanes.flatMap(({slots},row)=>slots.filter(s=>s.hit).map(s=>({
    row, t:s.x*plan.length, rest:!!s.hit.miss
  })))
  check(shown,bad=>bad[0].t+=.1,marks=>{
    assert.equal(marks.length,plan.hits.length)
    for(const h of plan.hits) assert.ok(marks.some(m=>m.row===h.lane && Math.abs(m.t-h.t)<1e-8 && m.rest===h.miss))
  })
  const added=edit(score,0,'1.1+1/7','Ghost')
  check(added,bad=>bad.lanes[0].hits.pop(),s=>{
    assert.equal(s.lanes[0].hits.length,score.lanes[0].hits.length+1)
    assert.deepEqual(s.src,score.src)
    assert.deepEqual(s.lanes.slice(1),score.lanes.slice(1))
    assert.ok(s.lanes[0].hits.find(h=>h.at==='1.1+1/7').marks.includes('ghost'))
    assert.deepEqual(edit(s,0,'1.1+1/7','Rest'),G.serialize(score))
  })
  assert.equal(JSON.stringify(score),before)
}
const cycle=examples.find(e=>e.id==='polymetre').doc
check(edit(cycle,0,'2.3','Rest'),bad=>bad.lanes[0].hits=[],s=>{
  assert.deepEqual(G.expand(s).filter(h=>h.lane===0).map(h=>h.beat),[1,2,4,5,7,8,10,11])
})
console.log('Rail · '+metres.size+' metres across '+tracks.length+' songs · '+(states.length+examples.length)+' scores · '+failures+' planted errors caught')
