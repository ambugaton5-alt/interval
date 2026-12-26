import {strict as assert} from 'node:assert'
import {readFileSync} from 'node:fs'
import {sources,terms} from './sources.mjs'
import {find} from './find.mjs'
const data=JSON.parse(readFileSync(new URL('heard.json',import.meta.url)))
const lookup=new Map(sources.map(s=>[s.id,s]))
let caught=0
function test(value,plant,verify){
  const bad=structuredClone(value)
  plant(bad)
  assert.throws(()=>verify(bad),assert.AssertionError)
  verify(value)
  caught++
}
test(sources,s=>s.pop(),s=>{
  assert.equal(new Set(s.map(t=>t.id)).size,265)
  assert.equal(s.filter(t=>t.kind==='song').length,96)
  assert.equal(s.filter(t=>t.kind==='progression').length,169)
})
test([...data.ideas,...data.missing],b=>b.pop(),all=>{
  assert.deepEqual(all.map(t=>t.id).sort(),Object.keys(terms).sort())
  for(const t of all){
    assert.equal(terms[t.id].n,t.idea)
    assert.equal(terms[t.id].c,t.topic)
  }
})
function location(e){
  const s=lookup.get(e.id)
  assert.ok(s && s.title===e.song && s.kind===e.kind)
  assert.equal(s.tempo,e.tempo)
  assert.equal(s.metre,e.metre)
  assert.equal(s.tonic,e.key)
  assert.equal(s.sections[e.sectionIndex]?.name,e.section)
  assert.equal(s.sections[e.endSectionIndex]?.name,e.endSection)
  const rows=s.sections.slice(e.sectionIndex,e.endSectionIndex+1)
  assert.ok(rows.length&&rows[0].bars[e.bar-1]&&rows.at(-1).bars[e.endBar-1])
  const index=s.sections.slice(0,e.sectionIndex).reduce((n,t)=>n+t.bars.length,e.bar)
  assert.equal(index,e.songBar)
  const bars=rows.flatMap((sec,i)=>sec.bars.filter((b,k)=>
    (i||k>=e.bar-1)&&(i!==rows.length-1||k<e.endBar)))
  assert.deepEqual(e.chords,bars.map(b=>b.map(c=>c.name)))
  assert.deepEqual(e.numerals,bars.map(b=>b.map(c=>c.roman)))
  assert.ok(e.chords.length>0)
  assert.match(e.listen,/^[^:;.!?]+[.]$/)
  assert.doesNotMatch(e.listen,/undefined|NaN/)
}
const entries=data.ideas.flatMap(i=>i.examples)
for(const e of entries) test(e,b=>{b.chords[0][0]+='?'},location)
for(const idea of data.ideas){
  assert.ok(idea.examples.length)
  for(const [i,a] of idea.examples.entries()){
    for(const b of idea.examples.slice(0,i)) if(b.id===a.id){
      assert.ok(idea.examples.length<=3 && a.listen!==b.listen)
      assert.ok(a.songBar>=b.songBar+b.chords.length || b.songBar>=a.songBar+a.chords.length)
    }
  }
  for(const mutate of [e=>e.bar++,e=>e.endBar++,e=>e.songBar++,e=>e.listen+=' Again.',e=>e.section+='?'])
    test(idea.examples[0],mutate,location)
}
const regenerated=find()
test(data,b=>b.ideas[0].examples.reverse(),b=>assert.ok(JSON.stringify(b)===JSON.stringify(regenerated)))
console.log('Index · '+lookup.size+' sources · '+sources.reduce((n,s)=>n+s.sections.reduce((k,t)=>k+t.bars.length,0),0)+' bars · '+entries.length+' passages verified · '+caught+' planted errors caught')
