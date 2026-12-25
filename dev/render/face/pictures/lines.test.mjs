import assert from 'node:assert/strict'
import {keys} from './plate.js'
import {bass, pedal, minors, motif, target} from './lines.js'

// Independent interval checks on the actual timed chords and melodies.
function music(example, key, fn) {
  const root=Array.from({length:12},(_,i)=>52+i).find(n=>n%12===keys.indexOf(key))
  const events=Map.groupBy(example.play,n=>n.t)
  const times=[...events.keys()].sort((a,b)=>a-b)
  const sound=times.map(t=>events.get(t).map(n=>n.midi-root).sort((a,b)=>a-b))
  const melody=sound.flat()
  if (fn===bass) {
    const descent=[0,-2,-4,-5]
    assert.deepEqual(sound.slice(0,4),descent.map(n=>[n]),'lament')
    assert.deepEqual(sound.slice(4,8),[0,-1,-2,-3].map(n=>[n,3,7,12]),'line cliché')
    assert.deepEqual(sound.slice(8),descent.map((n,i)=>[n,n+7,n+(i===0?15:16)]),'Andalusian chords')
  } else if (fn===pedal) {
    assert.deepEqual(sound.map(chord=>chord[0]),[-12,-12,-12,-12],'pedal')
    assert.deepEqual(sound.map(chord=>chord.slice(1)),[[0,4,7],[0,5,9],[-1,2,7],[0,4,7]],'upper triads')
  } else if (fn===minors) {
    const minor=[0,2,3,5,7,8,10,12]
    assert.deepEqual(melody.slice(0,8),minor.map(n=>n-3),'relative minor')
    assert.deepEqual(melody.slice(8,16),[0,2,4,5,7,9,11,12],'major')
    assert.deepEqual(melody.slice(16),minor,'parallel minor')
  } else if (fn===motif) {
    const start=melody.slice(0,4)
    assert.deepEqual(melody.slice(4,8),start.map(n=>n+2),'sequence')
    assert.deepEqual(melody.slice(8),[...start.slice(0,3),12],'variation')
    for (const i of [4,8]) {
      const offsets=k=>times.slice(k,k+4).map(t=>Math.round(1000*(t-times[k])))
      assert.deepEqual(offsets(i),offsets(0),'motif rhythm')
    }
  } else if (fn===target) {
    const tonic=[0,4,7,12]
    assert.deepEqual(sound,[tonic,[11],tonic,[14],[11],tonic],'enclosure')
    for (const j of [2,4,5])
      assert.ok(Math.abs(times[j]-times[j-1]-.41)<1e-8,'pickup length')
  }
}

function space({pieces}) {
  for (const a of pieces) for (const b of pieces)
    if (a.id!==b.id && a.x===b.x)
      assert.ok(Math.abs(a.y-b.y)>=.146,'vertical spacing')
}

function hands({play}) {
  for (const row of Map.groupBy(play,n=>n.t).values()) {
    const frets=row.map(n=>n.fret).filter(Boolean)
    assert.ok(Math.max(...frets)-Math.min(...frets)<=4,'fret span')
  }
}

let rejected=0
function plant(f,pattern) {
  assert.throws(f, pattern)
  rejected++
}

const bad=bass()
bad.pieces[3].x=bad.pieces[2].x
plant(()=>space(bad), /vertical spacing/)
bad.play[4].fret=21
plant(()=>hands(bad), /fret span/)
const checks=[
  [bass,3,/lament/], [bass,8,/line cliché/], [bass,31,/Andalusian chords/],
  [pedal,8,/pedal/], [pedal,10,/upper triads/],
  [minors,0,/relative minor/], [minors,9,/major/], [minors,22,/parallel minor/],
  [motif,5,/sequence/], [motif,11,/variation/], [target,6,/enclosure/]
]
for (const key of keys) {
  for (const [fn,index,reason] of checks) {
    const broken=fn(key)
    broken.play[index].midi++
    plant(()=>music(broken,key,fn),reason)
  }
  for (const [fn,index,reason] of [[motif,6,/motif rhythm/],[target,4,/pickup length/]]) {
    const broken=fn(key)
    broken.play[index].t+=.04
    plant(()=>music(broken,key,fn),reason)
  }
  for (const fn of [bass,pedal,minors,motif,target]) {
    const example=fn(key)
    music(example,key,fn)
    space(example)
    hands(example)
  }
}
console.log(`Lines OK · 5 pictures · ${keys.length} keys · ${rejected} planted mistakes rejected`)
