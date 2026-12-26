import assert from 'node:assert/strict'
import {sources,terms} from './sources.mjs'
import {form} from './form.js'

function find(source) {
  const hits = []
  form(source,(term,i,b,e,listen,rank,j=i)=>hits.push({term,i,b,e,listen,rank,j}))
  return hits
}
let planted=0
function proof(id,term,match,damage) {
  const source = sources.find(s=>s.id===id)
  const verify = song => assert.ok(find(song).some(h=>h.term===term && match(h)),id+' '+term)
  const broken = structuredClone(source)
  damage(broken)
  assert.throws(()=>verify(broken),assert.AssertionError)
  planted++
  verify(source)
}
const pop = 'v2:four-chords-g'
proof(pop,'song-form',h=>h.i===1 && h.j===3 && h.rank===100,
  s=>{s.sections[2].name='Break'})
proof(pop,'verse',h=>h.i===1,s=>{s.sections[1].name='Solo over the verse'})
proof(pop,'chorus',h=>h.i===3,s=>{s.sections[3].name='Pre-chorus'})
proof(pop,'bridge',h=>h.i===8,s=>{s.sections[8].name='Build'})
proof(pop,'pre-chorus',h=>h.i===2 && h.j===3 && h.listen.includes('D') && h.listen.includes('G'),
  s=>{s.sections[3].name='Break'})
proof(pop,'intro-outro',h=>h.i===11,s=>{s.sections[11].name='Chorus'})
proof('pr:ascend','pre-chorus',h=>h.e===3,s=>{s.title='Climb'})
proof('pr:sowhat','aaba',h=>h.b===0 && h.e===31,
  s=>{s.sections[0].bars.splice(16,8,...s.sections[0].bars.slice(0,8))})
proof('v2:midnight-ii-v-turnaround','aaba',h=>h.i===0 && h.j===3 && h.e===7,
  s=>{s.sections[1].bars.pop()})
proof('pr:blues12','chorus',h=>h.e===11,s=>{s.sections[0].bars[4]=s.sections[0].bars[0]})
proof(pop,'arrangement',h=>h.i===2 && h.j===3 && h.listen.includes('block chords'),
  s=>{s.sections[3].raw.parts.keys='pad'})
proof(pop,'texture',h=>h.i===5 && h.j===6 && h.listen.includes('just the drums'),
  s=>{s.sections[6].raw.mute.bass=false})
proof('v2:jazz-standard','comping',h=>h.i===0,s=>{s.raw.parts.keys.on=false})
proof('v2:bluegrass-break','accompaniment',h=>h.i===5,s=>{s.raw.parts.bass.vol=0})
proof('v2:hardcore-punk','doubling',h=>h.i===0,s=>{s.raw.mixChain.notes=''})
proof('v2:crimson-seven-prog','doubling',h=>h.i===0,s=>{s.raw.parts.gtr.double=false})

const found = new Set()
function validate(source,h) {
  assert.equal(terms[h.term].c,'form')
  assert.ok(source.sections[h.i]?.bars[h.b] && source.sections[h.j]?.bars[h.e])
  assert.ok(h.i<h.j || h.i===h.j && h.b<=h.e)
  assert.match(h.listen,/^[^:;.?!]+\.$/)
  assert.ok(h.rank>=0 && h.rank<=100)
}
assert.throws(()=>validate(sources[0],{...find(sources[0])[0],e:99}),assert.AssertionError)
planted++
for (const source of sources) for (const h of find(source)) {
  validate(source,h)
  found.add(h.term)
}
const missing = Object.keys(terms).filter(id=>terms[id].c==='form' && !found.has(id)).sort()
const gaps = ids=>assert.deepEqual(ids,['aab','fermata','ritardando','road-map'])
assert.throws(()=>gaps(missing.filter(x=>x!=='aab')),assert.AssertionError)
planted++
gaps(missing)
console.log(`Form · ${planted} planted errors caught · ${found.size} terms with chart evidence · ${missing.length} without`)
