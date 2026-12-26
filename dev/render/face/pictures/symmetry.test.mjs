import assert from 'node:assert/strict'
import { keys } from './plate.js'
import { diminished, whole, fourths } from './symmetry.js'

const close = (a,b) => assert.ok(Math.abs(a-b)<1e-8, a+' ≠ '+b)
const pitch = name => {
  assert.match(name, /^[A-G][♯♭]?$/)
  return ('C D EF G A B'.indexOf(name[0])+12+(name[1]==='♯'?1:name[1]==='♭'?-1:0))%12
}
const linked = (p,a,b) => assert.ok(p.lines.some(l=>
  l.x1===a.x && l.y1===a.y && l.x2===b.x && l.y2===b.y))
const frets = [0,64,59,55,50,45,40]
let caught = 0, pitches = 0, widest = 0
function prove(p, plant, check) {
  const bad = structuredClone(p)
  plant(bad)
  assert.throws(()=>check(bad),assert.AssertionError)
  caught++
  check(p)
}

function surfaces(p) {
  const inside = (x,y) => assert.ok(x>=.04 && x<=.96 && y>=.075 && y<=.92)
  p.lines.forEach(l=>{inside(l.x1,l.y1); inside(l.x2,l.y2)})
  p.labels.forEach(l=>inside(l.x,l.y))
  assert.equal(p.neck.length,p.pieces.length)
  assert.equal(p.play.length,p.pieces.length)
  for (const [id,q] of p.pieces.entries()) {
    const n = p.neck.find(v=>v.id===id)
    assert.equal(q.id,id)
    assert.equal(q.midi%12,pitch(q.name))
    assert.equal(n.name,q.name)
    assert.equal(n.midi,q.midi)
    assert.equal(frets[n.string]+n.fret,q.midi)
    assert.ok(Number.isInteger(n.fret) && n.fret>=0 && n.fret<=22)
    assert.deepEqual(p.play.find(v=>v.id===id),{...n,t:q.t,d:q.d})
    assert.ok(q.d>0 && q.t>=0)
    inside(q.x,q.y)
    for (const r of p.pieces.slice(0,id))
      assert.ok(Math.abs(q.x-r.x)>=.078 || Math.abs(q.y-r.y)>=.165)
  }
}

function answer(p,step) {
  const [first] = p.pieces, focus = p.pieces[p.answerId]
  assert.ok(focus && focus.midi===first.midi+step)
  assert.ok(p.answer.startsWith(focus.name+'.'))
  assert.equal(first.name,p.key)
  assert.ok(p.question.includes(p.key) && p.question.endsWith('?'))
}

// Work out the first transposition that leaves every pitch class in the set.
// This uses only what plays, regardless of how the degrees were spelt.
function period(notes) {
  const pcs = new Set(notes.map(n=>n.midi%12))
  for (let d=1; d<=12; d++) if ([...pcs].every(n=>pcs.has((n+d)%12))) return d
}
function separate(notes) {
  assert.equal(notes[0].t,0)
  for (let i=1; i<notes.length; i++) assert.ok(notes[i].t >= notes[i-1].t+notes[i-1].d)
}

function pairs(p) {
  const a = p.pieces
  separate(p.play)
  assert.equal(a.length,9)
  assert.equal(a.at(-1).midi-a[0].midi,12)
  const scale = p.labels.filter(l=>/^\d+$/.test(l.text))
  assert.equal(scale.length,13)
  const unit = (scale[12].x-scale[0].x)/12
  scale.forEach((l,i)=>{assert.equal(l.text,String(i));close(l.x,scale[0].x+i*unit)})
  for (const [i,q] of a.entries()) {
    if (i) linked(p,a[i-1],q)
    const fret = q.midi-a[0].midi
    assert.equal(fret%3,i%2)
    close(q.x, scale[fret].x)
    if (i) assert.ok(q.midi>a[i-1].midi)
  }
  assert.equal(period(p.play),3)
  answer(p,period(p.play))
}

function rings(p) {
  separate(p.play)
  assert.equal(p.pieces.length,12)
  assert.equal(new Set(p.play.map(n=>n.midi%12)).size,12)
  // Together the two rings reach all four compass points. Recover the
  // fret from the angle, measuring the radii from those extrema.
  const first = p.pieces.slice(0,6), second = p.pieces.slice(6)
  const width = (second[1].x-second[4].x)/2, height = (first[3].y-first[0].y)/2
  for (const a of [first,second]) {
    const centre = p.labels.find(l=>l.text==='From '+a[0].name)
    assert.ok(centre)
    for (const [i,q] of a.entries()) {
      const x = (q.x-centre.x)/width, y = (centre.y-q.y)/height
      close(Math.hypot(x,y),1)
      const angle = Math.atan2(x,y)*6/Math.PI
      close(angle<-.001 ? angle+12 : angle,q.midi-p.pieces[0].midi)
      linked(p,q,a[(i+1)%6])
      if (i) assert.equal(q.midi-a[i-1].midi,2)
    }
    assert.equal(period(a),2)
  }
  assert.equal(p.pieces[6].midi,p.pieces[0].midi+1)
  answer(p,period(p.play.slice(0,6)))
}

function stack(p) {
  const climb = p.pieces.slice(0,4), held = p.pieces.slice(4)
  assert.equal(held.length,4)
  separate([...climb,held[0]])
  assert.equal(new Set(held.map(q=>q.t)).size,1)
  assert.equal(new Set(held.map(q=>q.d)).size,1)
  assert.equal(new Set(held.map(q=>q.x)).size,1)
  const grip = p.play.filter(q=>q.t===held[0].t)
  assert.equal(new Set(grip.map(q=>q.string)).size,4)
  const stopped = grip.map(q=>q.fret).filter(Boolean)
  const spread = stopped.length ? Math.max(...stopped)-Math.min(...stopped) : 0
  assert.ok(spread<=4)
  widest = Math.max(widest,spread)
  const letters = 'ABCDEFG'
  for (const [i,q] of climb.entries()) {
    const upper = held[i]
    assert.deepEqual([q.name,q.midi,q.y],[upper.name,upper.midi,upper.y])
    linked(p,q,upper)
    if (!i) continue
    const prev = climb[i-1]
    assert.equal(q.midi-prev.midi,5)
    assert.equal(letters[(letters.indexOf(prev.name[0])+3)%7],q.name[0])
    assert.ok(q.x>prev.x && q.y<prev.y)
    linked(p,prev,q)
    linked(p,held[i-1],upper)
  }
  answer(p,10)
}

assert.equal(new Set(keys.map(pitch)).size,12)
for (const [make,check] of [[diminished,pairs],[whole,rings],[fourths,stack]]) {
  const collections = new Set()
  for (const key of keys) {
    const p = make(key)
    assert.equal(p.key,key)
    // Change a sounding note on all three surfaces together. A consistency
    // check alone would let the new interval through.
    prove(p,b=>{
      for (const rows of [b.pieces,b.neck,b.play]) {
        const n = rows.find(q=>q.id===1)
        n.name = keys[(n.midi+1)%12]
        n.midi++
        if ('fret' in n) n.fret++
      }
      surfaces(b)
    },check)
    prove(p,b=>b.answerId=0,check)
    prove(p,b=>b.answer=b.key+'.',check)
    prove(p,b=>b.pieces[1].x+=.003,check)
    prove(p,b=>b.play[0].d=5,surfaces)
    prove(p,b=>b.neck.at(-1).fret++,surfaces)
    prove(p,b=>b.pieces[0].name='H',surfaces)
    prove(p,b=>b.lines[0].x1=.01,surfaces)
    prove(p,b=>Object.assign(b.pieces[1],{x:b.pieces[0].x,y:b.pieces[0].y}),surfaces)
    if (make===fourths) {
      prove(p,b=>b.pieces[7].t+=.01,stack)
      prove(p,b=>b.play[6].string=b.play[5].string,stack)
      prove(p,b=>{b.play[6].fret=1; b.play[7].fret=20},stack)
    } else {
      const run = p.play.slice(0,make===whole?6:8)
      collections.add(run.map(n=>n.midi%12).sort((a,b)=>a-b).join())
      if (make===whole) prove(p,b=>b.pieces[6].y+=.01,rings)
      else prove(p,b=>b.labels.at(-1).text='11',pairs)
    }
    pitches += p.play.length
  }
  if (make!==fourths) assert.equal(collections.size,make===whole?2:3)
}
console.log('Symmetry · 3 pictures × 12 keys · '+pitches+' pitches · 3 octatonic sets, 2 whole-tone sets · widest grip '+widest+' fret · '+caught+' planted errors caught')
