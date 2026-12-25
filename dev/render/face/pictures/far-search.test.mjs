import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {sources} from '../heard/sources.mjs'
import {search} from './far-search.mjs'

// Second reading. From the original ASCII numerals, in tonic-relative
// coordinates. No song, loop or chord reader supplies these expectations.
const read = file => JSON.parse(readFileSync(new URL('../../../../'+file+'.json',import.meta.url)))
const songs=read('tracks-v2').tracks, loops=read('band-catalogue').progressions
const raw=[...songs,...loops]
assert.deepEqual([songs.length,loops.length],[96,169])
const roots=['I','II','III','IV','V','VI','VII']
const degree=(n,acc)=>[0,2,4,5,7,9,11][n]+({'':0,'#':1,b:-1})[acc]
const sort = ns => [...new Set(ns.map(n=>(n+12)%12))].sort((a,b)=>a-b)
function parse(token) {
  const [,acc,r,suffix,bass,step]=token.match(/^([#b]?)([ivIV]+)([^/]*)(?:\/([#b]?)([1-7]))?$/)
  const index=roots.indexOf(r.toUpperCase()), root=degree(index,acc)
  const third=r===r.toUpperCase()?4:3
  const shape={
    '':[third,7],5:[7],6:[third,7,9],7:[third,7,10],9:[third,7,10,14],
    13:[4,7,10,14,21],69:[4,7,9,14],sus2:[2,7],sus4:[5,7],'7sus4':[5,7,10],
    maj7:[third,7,11],maj9:[4,7,11,14],'maj7#11':[4,7,11,18],add9:[4,7,14],
    '7b9':[4,7,10,13],'7#9':[4,7,10,15],'+':[4,8],
    '°':[3,6],'°7':[3,6,9],'ø':[3,6,10],'ø7':[3,6,10]
  }[suffix]
  const notes=[root,...shape.map(x=>x+root)]
  if (step) notes.push(degree(step-1,bass))
  return {index,root,third,suffix,plain:!step&&!suffix,notes:sort(notes)}
}
const expected={mediants:[],fourthsPossible:[],diminished:[],whole:[],upperPossible:[],sameRoot:[]}
const sets = (row) => Array.from({length:12},(_,offset)=>sort(row.map(x=>x+offset)).join(' '))
// Find the complete chromatic complement of a diminished seventh or a
// whole-tone collection. A collection can neither omit nor add a pitch.
const oct = sets([0,3,6,9,1,4,7,10]), whole=sets([0,4,8,2,6,10])
const addresses = x => x.map(({id,from,to})=>id+'@'+from+'-'+to)
const result=search()
assert.deepEqual(result.counts,{song:96,progression:169,bars:4315,chords:4495,duetBars:8})
for (const [k,s] of raw.entries()) {
  const id=s.sections ? s.id : 'pr:'+s.id
  assert.equal(sources[k].id,id)
  const bars=(s.sections||[s]).flatMap(section=>section.roman.trim().split(/\s+/).map(b=>b.split(',').map(parse)))
  const all=bars.map(b=>sort(b.flatMap(x=>x.notes)))
  assert.equal(bars.length,sources[k].sections.reduce((n,t)=>n+t.bars.length,0))
  let prev
  for (const [i,bar] of bars.entries()) {
    for (const c of bar) {
      const {index,root,third,plain,suffix}=c
      if (plain && prev?.plain && third===prev.third && [2,5].includes(Math.abs(index-prev.index)) &&
          [3,4,8,9].includes(Math.abs(root-prev.root)))
        expected.mediants.push({id,from:prev.bar,to:i+1})
      prev={...c,bar:i+1}
      // Check the entire chart against the three shapes that can give
      // strict fourth stacks here plus the five-note 6/9.
      if (['sus4','sus2','7sus4','69'].includes(suffix))
        expected.fourthsPossible.push({id,from:i+1,to:i+1})
      if (suffix==='7#9') expected.sameRoot.push({id,from:i+1,to:i+1})
    }
    for (let j=i;j<bars.length;j++) {
      const pcs=sort(all.slice(i,j+1).flat())
      if (pcs.length>8) break
      const target=whole.includes(pcs.join(' ')) ? 'whole' : oct.includes(pcs.join(' ')) ? 'diminished' : ''
      if (!target) continue
      if (sort(all.slice(i,j).flat()).length<pcs.length && sort(all.slice(i+1,j+1).flat()).length<pcs.length)
        expected[target].push({id,from:i+1,to:j+1})
    }
  }
}
for (const [key,list] of Object.entries(expected)) assert.deepEqual(result.hits[key],list,key)
assert.deepEqual(addresses(result.hits.cadences),['pr:wholestep@1-8','pr:wholestep@5-12','pr:wholestep@9-16'])
assert.deepEqual(addresses(result.hits.modalShift),['pr:sowhat@17-25'])
assert.deepEqual(addresses(result.hits.diminished),['pr:jazzblues@6-8','pr:octatonic@1-4'])
assert.deepEqual(addresses(result.hits.whole),['pr:wholetone@1-2','pr:wholetone@2-3','pr:wholetone@3-4'])

// Independent sixteenth grid. Count a change only across a sounded
// boundary while the other part sustains the same event.
const twins=songs.find(s=>s.id==='v2:nwobhm-gallop').patterns.twins.duet
const grid=part=>part.flatMap((n,i)=>i%2 ? Array(n).fill({pitch:part[i-1]}) : [])
const change=(a,b)=>a.some((n,i)=>i && n.pitch && a[i-1].pitch && n.pitch!==a[i-1].pitch &&
  b[i].pitch && b[i]===b[i-1])
const independent=twins.flatMap(([,a,b],i)=>change(grid(a),grid(b)) && change(grid(b),grid(a)) ? [17+i] : [])
assert.deepEqual(independent,[17,18,23,24])
assert.deepEqual(result.hits.counterpoint,independent.map(n=>({id:'v2:nwobhm-gallop',from:n,to:n})))

const copy=id=>structuredClone(sources.find(s=>s.id===id))
let caught=0
function fault(id,key,mutate) {
  const s=copy(id), good=result.hits[key].filter(x=>x.id===id)
  assert.ok(good.length)
  const check=()=>assert.deepEqual(search([s]).hits[key],good)
  check()
  mutate(s.sections.at(-1),s)
  assert.throws(check,assert.AssertionError)
  caught++
}
fault('pr:mediantshift','mediants',s=>s.bars[1][0].q='m')
fault('pr:blackmediant','mediants',s=>s.bars[1][0].bass='A')
fault('pr:wholestep','cadences',s=>s.bars[5][0].q='m7')
fault('pr:sowhat','modalShift',s=>s.bars[20][0].q='maj7')
fault('pr:wholetone','whole',s=>s.bars[1][0].bass='D♭')
fault('pr:octatonic','diminished',s=>s.bars[3][0].tones.splice(0,1))
fault('pr:sus','fourthsPossible',s=>s.bars[0][0].tones.push({pc:4}))
fault('pr:sharp9','sameRoot',s=>s.bars[0][0].tones.pop())
fault('v2:nwobhm-gallop','counterpoint',s=>s.raw.mute={gtr:true})
fault('v2:nwobhm-gallop','counterpoint',s=>s.bars[0][0].pc++)
fault('v2:nwobhm-gallop','counterpoint',(_,s)=>s.raw.patterns.twins.duet[0][1][1]++)
fault('v2:nwobhm-gallop','counterpoint',(_,s)=>{
  const d=s.raw.patterns.twins.duet[1]
  d[2]=d[1].slice()
})
const timing=copy('v2:prog-78')
timing.raw.sections[1].tempo=90
assert.throws(()=>search([timing]),/Inspect chart field tempo/)
caught++
// A real II triad over a separate 3 and ♭7 must be recognised even
// though the catalogue supplies no such chord.
const test=copy('pr:sus')
test.sections[0].bars[0][0].tones=[0,4,10,14,18,21].map(n=>({pc:n%12}))
assert.deepEqual(addresses(search([test]).hits.upperPossible),['pr:sus@1-1'])
console.log('265 raw charts checked, '+caught+' planted faults caught')
