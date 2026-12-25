import {strict as assert} from 'node:assert'
import {melody} from './melody.js'
import {sources} from './sources.mjs'
let caught=0
function check(source,term,plant,accept=()=>true){
  const found=s=>{
    const hits=[]
    melody(s,(id,...args)=>{if(id===term && accept(...args)) hits.push(id)})
    assert.ok(hits.length,term)
  }
  const bad=structuredClone(source)
  plant(bad)
  assert.throws(()=>found(bad),assert.AssertionError)
  caught++
  found(source)
}
const twins=sources.find(s=>s.raw.patterns?.twins)
const riff=sources.find(s=>s.raw.patterns?.verse?.score)
const motif=sources.find(s=>s.sections[0].name==='Motif')
const altered=s=>s.raw.patterns.twins.duet.forEach(row=>row[0]+=1)
for(const term of ['melody','phrase','steps-and-leaps','harmonising','counter-melody','enclosure','neighbour-note','approach-note','non-chord-tone','target-note','call-and-response']){
  check(twins,term,altered)
  check(twins,term,s=>{s.raw.parts.gtr.on=false})
}
check(twins,'target-note',s=>{s.raw.patterns.twins.duet.at(-1)[1][1]++},(si,j,end)=>j===6&&end===7)
check(twins,'enclosure',s=>{s.raw.patterns.twins.duet[6][1].fill(0)},(si,j,end,text)=>j===6&&end===7&&text.includes('upper'))
check(riff,'variation',s=>s.raw.patterns.verse.score.forEach(row=>row.g=''))
check(motif,'motif',s=>s.sections[0].raw.mute.gtr=true)
check(sources.find(s=>s.id==='pr:stepdown'),'contour',s=>{s.sections[0].bars[1][0].bass=null})
check(sources.find(s=>s.sections.some(t=>t.name==='Hook Chorus')),'hook',s=>s.raw.subtitle='')
check(sources.find(s=>s.sections.some(t=>t.name==='Riff alone')),'riff',s=>{s.sections=s.sections.slice(0,1)})
console.log('Melody · '+caught+' planted errors caught · lead lines, bass, section names and changed parts checked')
