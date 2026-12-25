// node dev/render/face/line/line.test.mjs
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import engines from '../tools/engines.cjs'
const { model, songs } = await engines.load('model', 'songs')
const { passage, arrange, fits, score, place } = await import('./music.js')
const { tracks } = JSON.parse(readFileSync(new URL('../../../../tracks-v2.json',import.meta.url)))
const count = { tunings:0, rigs:0, songs:0, excerpts:0, landings:0, choices:0, planted:0 }
function reject(fn) {
  assert.throws(fn, assert.AssertionError)
  count.planted++
}
const all = []
for (const {instrument,id,starts,notes} of IntervalInstruments.TUNINGS) {
  count.tunings++
  for (let capo=0;capo<=9;capo++) {
    const it=model.instrument(model.clean({inst:instrument,tuning:id,capo}))
    // Derive fretted pitches independently from the string names and peg positions.
    const open = notes.map((name,s)=>12*(1+Number(name.at(-1)))+'C D EF G A B'.indexOf(name[0])+
      Number(name.includes('♯'))-Number(name.includes('♭'))-starts[s])
    all.push({it,open,starts})
    count.rigs++
  }
}
const standard=all.find(({it})=>it.id==='guitar'&&!it.capo&&it.midi.join()==='40,45,50,55,59,64')
const heard = (events, k) => events.filter(e=>e.k===k)
function check({open,it,starts},line,want,played=score(line,true)) {
  assert.deepEqual(line.map(a=>a.c.name),want)
  const melody=heard(played.events,'pluck')
  const keys=heard(played.events,'on')
  assert.deepEqual(melody,score(line,false).events.filter(e=>e.k==='pluck'))
  assert.equal(melody.length,want.length)
  assert.equal(heard(played.events,'damp').length,want.length)
  assert.deepEqual(heard(played.events,'off').map(e=>e.n).sort(),keys.map(e=>e.n).sort())
  line.forEach(({p,c},i)=>{
    assert.ok(p && p.f>=Math.max(it.capo,starts[p.s]) && p.f<=it.frets)
    assert.equal(p.midi,open[p.s]+p.f)
    assert.ok(c.tones.includes(p.midi%12))
    assert.equal(melody[i].n,p.midi)
    assert.equal(played.times[i],melody[i].t)
    const backing=keys.filter(e=>e.t>=played.times[i] && e.t<(played.times[i+1]??played.length))
    assert.equal(backing[0].n%12,c.bass)
    assert.deepEqual(new Set([p.midi%12,...backing.map(e=>e.n%12)]),new Set([c.bass,...c.tones]))
  })
  count.landings+=line.length
}
const gc=passage(null), original=arrange(standard.it,gc)
assert.deepEqual(original.map(a=>a.p.midi),[59,60,59,60])
assert.deepEqual(original.map(a=>[a.p.s,a.p.f]),[[3,4],[3,5],[3,4],[3,5]])
for(const rig of all) {
  const line=arrange(rig.it,gc)
  check(rig,line,['G','C','G','C'])
  assert.deepEqual(line.map(a=>a.p.midi%12),[11,0,11,0])
  for(let s=0;s<rig.it.n;s++)for(let f=-1;f<=rig.it.frets+1;f++){
    const p=place(rig.it,s,f)
    if(f<Math.max(rig.it.capo,rig.starts[s])||f>rig.it.frets)assert.equal(p,null)
    else {
      assert.equal(p.midi,rig.open[s]+f)
      assert.equal(fits(line[0].c,p),[7,11,2].includes(p.midi%12))
      assert.equal(fits(line[1].c,p,true),p.midi%12===4)
      count.choices+=2
    }
  }
}
const source=names=>({song:{title:'Study',events:names.map((name,bar)=>({name,bar,section:0}))},pos:0})
const test=source(['G/A','D5','Dmaj7♯11','E7♯9','Cm','G','C'])
test.song.events[1].bar=0
const first=arrange(standard.it,passage(test))
check(standard,first,['G/A','D5','Dmaj7♯11','E7♯9'])
assert.equal(first[0].bars,.5)
assert.equal(first[1].bars,.5)
assert.equal(fits(first[0].c,{midi:57}),false)
assert.equal(fits(first[2].c,{midi:56}),true)
assert.equal(fits(first[3].c,{midi:55},true),false) // sharp ninth
assert.equal(fits(first[3].c,{midi:56},true),true)
assert.equal(passage({...test,pos:4})[0].c.name,'Cm')
assert.equal(passage({...test,pos:6}).at(-1).c.name,'C')
assert.deepEqual(passage(source(['G','G','D','D','C'])).map(x=>x.bars),[2,2,1])
for (const track of tracks) {
  count.songs++
  const events=songs.read(track).sections.flatMap((section,j)=>section.bars.flatMap((b,bar)=>b.map(({name})=>({name,bar,section:j}))))
  const snapshot=JSON.stringify(events)
  for(let pos=0;pos<events.length;pos++){
    const runs=events.map(e=>e.name).filter((name,i)=>!i||events[i-1].name!==name)
    const cols=passage({song:{events},pos})
    const names=cols.map(x=>x.c.name)
    assert.ok(names.includes(events[pos].name))
    assert.ok(runs.some((name,i)=>runs.slice(i,i+names.length).join('|')===names.join('|')))
    const rig=all[count.excerpts++%all.length]
    check(rig,arrange(rig.it,cols),names)
  }
  assert.equal(JSON.stringify(events),snapshot)
}
// Exchange the song, move a fret, forget a capo, omit harmony, move a cue,
// or lose a note in one of the two auditions.
const fault = mutate => {
  const line=structuredClone(first), played=score(line,true)
  mutate(line,played)
  reject(()=>check(standard,line,['G/A','D5','Dmaj7♯11','E7♯9'],played))
}
fault(l=>l[0].c.name='G')
fault(l=>l[0].p.f++)
fault(l=>l[2].p.midi++)
fault((l,p)=>p.events=p.events.filter(e=>e.inst!=='keys'))
fault((l,p)=>p.times[1]+=.125)
fault((l,p)=>p.events=p.events.filter(e=>e.k!=='pluck'))
fault((l,p)=>p.events=p.events.filter(e=>e.k!=='damp'))
fault((l,p)=>p.events.find(e=>e.inst==='bass').n++)
reject(()=>check({...standard,it:{...standard.it,capo:5}},original,['G','C','G','C']))
console.log(count)

// A press belongs to the chord that is sounding, even when the press
// interrupts playback. Freeze the transport immediately after the change.
const {line:open} = await import('./page.js')
let tick, toggle
const page=open({
  el:(tag,props,...kids)=>kids, songAt:()=>source(['G/A','C']),
  open_(){}, ready:()=>true, loopOf(){}, board:()=>({wake(){}}), redraw(){}, nameOf:m=>'C D EF G A B'[m],
  rhythm:{play:async(id,plan,bpm,f)=>{tick=beat=>f({beat,plan:plan(0)});return true},stop(){}}
},{
  head(){}, playKeyOf(){}, key(){}, words(){}, and:a=>a.join(' and '),
  swap:(name,options,current,act)=>{toggle=act}
})
const practice=page({practice:true})
practice.scene(model.clean({}))
practice.touch(1,0)
const words=()=>practice.words().flat(9).join(' ')
assert.match(words(),/A is the written bass of G\/A/)
toggle(true)
practice.touch(0,1)
assert.match(words(),/F is outside G\/A. Find the third of G\/A/)
assert.doesNotMatch(words(),/Try landing on/)
const demo=page({seen:true})
demo.scene(model.clean({}))
demo.play()
tick(1.7)
demo.touch(3,4) // B belongs to G, not to C.
assert.equal(demo.at,1)
assert.match(demo.words().flat(9).join(' '),/B is outside C/)
demo.touch(4,5)
assert.equal(demo.line()[1].p.midi,64)
console.log('Written bass, third, change under a press and retry passed')

// Stop before the player module resolves. A late load must not start sound.
let launched=false
const loading=open({
  ready:()=>false, open_(){}, loopOf(){launched=true}, redraw(){},
  rhythm:{stop(){}, play(){launched=true}}
},{})({seen:true})
loading.scene(model.clean({}))
loading.play()
assert.equal(loading.busy,true)
loading.stop()
await new Promise(resolve=>setTimeout(resolve,50))
assert.equal(loading.busy,false)
assert.equal(launched,false)
console.log('Stop during startup passed')
