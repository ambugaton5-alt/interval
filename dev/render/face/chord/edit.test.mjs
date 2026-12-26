// node chord/edit.test.mjs
import assert from 'node:assert/strict'
import engines from '../tools/engines.cjs'
import { arrange, change, join, octave, voice } from './edit.js'
import { grip } from './hand.js'
const {model, 'chord/examples':{words,example}} = await engines.load('model','chord/examples')

const keys = 'C Db D Eb E F Fs G Ab A Bb B'.split(' ')
const stats = { pairs:0, both:0, one:0, neither:0, shifts:0, frets:0, edits:0, joins:0, caught:0 }
function plant(fn) { assert.throws(fn,assert.AssertionError); stats.caught++ }

// How the original voices should arrive, listed in the new bass-to-top
// order. A dash is a new note. Read the indices against the two scores.
const routes = {
  root:'012', 'major-chord':'0-1', 'power-chord':'10', dyad:'0-', add9:'012-',
  'sixth-chord':'01234', 'major-seventh-chord':'0123', 'minor-seventh-chord':'0123',
  'bass-note':'-0123', 'root-position':'120', inversion:'120', 'slash-chord':'0123',
  voicing:'021', 'close-voicing':'021', 'drop-2':'2013', 'shell-voicing':'023',
  'chord-shape':'0123', 'open-chord':'01234', 'barre-chord':'012345',
  'double-stop':'01', arpeggio:'01234'
}
assert.deepEqual(Object.keys(routes),words)
const ascending=(a,b)=>a-b
const indices=a=>a.map((_,i)=>i)
function joined(a,b,{from,gone},route) {
  assert.equal(from.length,b.notes.length)
  assert.equal(gone.length,Math.max(0,a.notes.length-b.notes.length))
  const used=from.filter(i=>i!==null)
  assert.deepEqual([...used,...gone].sort(ascending),indices(a.notes))
  if (route) assert.deepEqual(from,[...route].map(v=>v==='-' ? null : Number(v)))
  // A slide keeps the order of the voices. Otherwise account separately
  // for every exact unison and for every pitch class they can share.
  if (a.notes.length===b.notes.length && new Set(b.notes.map((m,i)=>m-a.notes[i])).size===1)
    return assert.deepEqual(from,indices(a.notes))
  for (const period of [128,12]) {
    const count=(notes,m)=>notes.filter(n=>n%period===m).length
    for (const m of new Set(a.notes.map(n=>n%period))) {
      const shared=Math.min(count(a.notes,m),count(b.notes,m))
      const matched=from.filter((j,i)=>j!==null && a.notes[j]%period===m && b.notes[i]%period===m)
      assert.equal(matched.length,shared)
    }
  }
}
const pitch=name=>'C D EF G A B'.indexOf(name[0])+({'♭':-1,'♯':1,'𝄪':2,'𝄫':-2}[name.slice(1)]??0)
function sounding(it,side) {
  const {notes,read,hand}=side
  assert.deepEqual(read.labels.map(s=>(pitch(s)+12)%12),notes.map(m=>m%12))
  notes.forEach((m,i)=>{
    const label=read.labels[i]
    assert.equal(pitch(label)+12*(octave(label,m)+1),m)
  })
  if (!hand) return
  assert.equal(hand.length,notes.length)
  assert.equal(new Set(hand.map(n=>n.s)).size,hand.length)
  hand.forEach(({s,f,midi},i)=>{
    assert.equal(it.midi[s]+f,notes[i])
    assert.equal(midi,notes[i])
    assert(f>=it.capo && f>=it.starts[s] && f<=it.frets)
  })
}

// Search the whole MIDI range in ascending order. The underlying grip
// decision is tested independently string by string in hand.test.mjs.
function bestShift(it,{a,b}) {
  const choices=[]
  for(let d=-96;d<=96;d+=12) {
    const holds=c=>!!grip(it,c.notes.map(m=>m+d),c.style)
    choices.push({d,a:holds(a),b:holds(b)})
  }
  return choices.sort((x,y)=>y.b-x.b || y.a-x.a || Math.abs(x.d)-Math.abs(y.d) || x.d-y.d)[0]
}
function pairCheck(it,lesson,pair,expected) {
  for (const [i,c] of pair.entries()) {
    const base=i===0?lesson.a:lesson.b
    assert.equal(c.slot,i)
    assert.deepEqual(c.notes,base.notes.map(m=>m+expected.d))
    assert.equal(!!c.hand,i===0?expected.a:expected.b)
    for (const k of ['caption','root','style','roll']) assert.equal(c[k],base[k])
    sounding(it,c)
  }
}
const lessons=keys.flatMap(key=>words.map(term=>({key,term,lesson:example(term,key)})))
for (const t of IntervalInstruments.TUNINGS) {
  for (const [hand,capo] of [['right',0],['left',3]]) {
    const it=model.instrument(model.clean({inst:t.instrument,tuning:t.id,hand,capo}))
    for (const {key,term,lesson} of lessons) {
      const pair=arrange(it,key,lesson), expected=bestShift(it,lesson)
      pairCheck(it,lesson,pair,expected)
      joined(...pair,join(...pair),routes[term])
      stats.pairs++
      stats.joins++
      if(expected.d) stats.shifts++
      if(expected.a && expected.b) stats.both++
      else if(expected.a || expected.b) stats.one++
      else stats.neither++
      for (const c of pair) stats.frets+=c.hand?.length??0
    }
  }
}

const guitar=model.instrument(model.clean({inst:'guitar',tuning:'standard'}))
const asSide=(notes,root=0)=>voice(guitar,'C',{notes,style:'any',root},1)
function edited(source,index,action,value,result) {
  const {notes,focus,caption}=result
  const before=source.notes
  const pitches=before.filter((_,i)=>action==='add'||i!==index)
  if (action==='drop') {
    assert.equal(focus,Math.min(index,pitches.length-1))
    assert.equal(caption,'Omit '+source.read.labels[index])
  } else {
    const shift=({up:1,down:-1,turn:12,spread:12,lower:-12})[action]
    const moving=action==='add'?value:before[index]+shift
    pitches.push(moving)
    assert.equal(notes[focus],moving)
    assert.equal(notes.lastIndexOf(moving),focus,'the stationary unison comes first')
    if(action!=='add') assert(caption.startsWith(source.read.labels[index]+' '))
  }
  assert.deepEqual(notes,pitches.sort(ascending))
  const link=join(source,result)
  joined(source,result,link)
  if(action==='add') assert.equal(link.from[focus],null)
  else if(action!=='drop') assert.equal(source.notes[link.from[focus]],before[index])
}
function exercise(side,i,action,value) {
  const original=side.notes.slice(), result=change(side,i,action,value)
  assert.deepEqual(side.notes,original,'the comparison chord changed')
  edited(side,i,action,value,result)
  stats.edits++
  stats.joins++
  return result
}
for(const {key,lesson} of lessons) {
  for(const side of arrange(guitar,key,lesson)) {
    for (const [i,m] of side.notes.entries()) {
      for (const action of ['up','down','turn','spread','lower']) exercise(side,i,action)
      if (side.notes.length>1) exercise(side,i,'drop')
      exercise(side,i,'add',m)
    }
    for (let m=48;m<60;m++) exercise(side,0,'add',m)
  }
}

// A chain of edits, checking the name and order after every one.
let current=asSide([48,52,55])
for(const [i,act,m,notes,name] of [
  [0,'add',57,[48,52,55,57],'C6'],
  [3,'lower',null,[45,48,52,55],'Am7'],
  [0,'turn',null,[48,52,55,57],'C6'],
  [3,'drop',null,[48,52,55],'C'],
  [1,'spread',null,[48,55,64],'C'],
  [2,'drop',null,[48,55],'C5'],
  [1,'lower',null,[43,48],'C5/G'],
  [0,'drop',null,[48],'C'],
  [0,'add',48,[48,48],'C'],
  [1,'up',null,[48,49],'Dyad'],
  [1,'down',null,[48,48],'C']
]) {
  const edit=exercise(current,i,act,m)
  current=asSide(edit.notes)
  assert.deepEqual(current.notes,notes)
  assert.equal(current.read.name,name)
  sounding(guitar,current)
}
for (const [notes,action,m] of [
  [[48],'drop'],[[20],'down'],[[31],'lower'],[[89],'turn'],[[100],'up'],
  [[48],'add',19], [[48],'add',101], [[48],'add',60.5], [[48],'add',NaN],
  [[48],'unknown'], [[40,45,50,55,59,64,67,72],'add',60]
]) assert.equal(change(asSide(notes),0,action,m),undefined)

const lesson=example('shell-voicing'), [a,b]=arrange(guitar,'C',lesson), way=join(a,b)
const checkPair=pair=>pairCheck(guitar,lesson,pair,bestShift(guitar,lesson))
plant(()=>checkPair([a,{...b,notes:b.notes.map(n=>n+12)}]))
plant(()=>checkPair([{...a,hand:null},b]))
plant(()=>checkPair([a,{...b,hand:b.hand.with(0,{...b.hand[0],f:b.hand[0].f+1})}]))
plant(()=>checkPair([a,{...b,read:{...b.read,labels:b.read.labels.with(1,'E')}}]))
plant(()=>joined(a,b,{...way,from:[0,2,2]}))
plant(()=>joined(a,b,{...way,from:[1,2,3],gone:[0]}))
plant(()=>joined(a,b,{...way,gone:[]}))
const unison=asSide([48,55,60]), moved=exercise(unison,0,'turn')
plant(()=>edited(unison,0,'turn',null,{...moved,focus:1}))
plant(()=>edited(unison,0,'turn',null,{...moved,notes:[55,60]}))
plant(()=>edited(unison,0,'turn',null,{...moved,notes:[55,60,61]}))
for (const [name,m,num] of [['C♭',59,4],['C𝄫',58,4],['B♯',60,3],['B𝄪',61,3],['C',60,4]])
  assert.equal(octave(name,m),num)
console.log(stats)
