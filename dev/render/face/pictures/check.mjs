import {strict as assert} from 'node:assert'
import {keys,pictures} from './index.js'
const tuning=[0,64,59,55,50,45,40]
let caught=0, count=0
function verify(good,plant,check){
  const bad=structuredClone(good)
  plant(bad)
  assert.throws(()=>check(bad),assert.AssertionError)
  caught++
  check(good)
}
function matches(p){
  assert.equal(p.neck.length,p.pieces.length)
  assert.equal(p.play.length,p.pieces.length)
  assert.ok(p.question.endsWith('?')&&p.answer&&[2,3].includes(p.sentences.length))
  for(const piece of p.pieces){
    const {id,midi,name,t,d}=piece
    const n=p.neck.find(n=>n.id===id)
    const event=p.play.find(e=>e.id===id)
    assert.ok(n && event)
    assert.deepEqual(event,{...n,t,d})
    assert.equal(n.midi,midi)
    assert.equal(n.name,name)
    assert.equal(tuning[n.string]+n.fret,midi)
    const pitch={C:0,D:2,E:4,F:5,G:7,A:9,B:11}[name[0]]
    const accidental=[...name.slice(1)].reduce((sum,c)=>sum+({'♯':1,'♭':-1})[c],0)
    assert.equal((pitch+12+accidental)%12,midi%12)
    assert.ok(t>=0&&d>0&&Number.isInteger(n.fret)&&n.fret>=0&&n.fret<=22)
    const chord=p.play.filter(e=>e.t<=t&&e.t+e.d>t+1e-7)
    assert.equal(new Set(chord.map(e=>e.string)).size,chord.length)
    const frets=chord.map(e=>e.fret).filter(Boolean)
    assert.ok(Math.max(...frets)-Math.min(...frets)<=4)
  }
  const point=(x,y)=>assert.ok(x>=0&&x<=1&&y>=0&&y<=1)
  for(const e of [...p.pieces,...p.labels]) point(e.x,e.y)
  for(const l of p.lines){point(l.x1,l.y1);point(l.x2,l.y2)}
}
for(const key of keys){
  for(const make of Object.values(pictures)){
    const p=make(key)
    verify(p,b=>b.play[0].midi++,matches)
    verify(p,b=>b.neck[0].string++,matches)
    verify(p,b=>b.pieces[0].name='D?',matches)
    verify(p,b=>b.play[0].t+=.125,matches)
    verify(p,b=>b.lines[0].x1=1.5,matches)
    verify(p,b=>b.question='',b=>assert.deepEqual(b,make(key)))
    count+=p.play.length
  }
  const f=pictures.form(key)
  verify(f,b=>b.pieces[2].midi++,b=>{
    const same=(notes,ref)=>assert.deepEqual(notes.map(n=>n.midi),ref.map(n=>n.midi))
    const parts=Array.from({length:11},(_,i)=>b.pieces.slice(2*i,2*i+2))
    for(const i of [1,3,4,5]) same(parts[i],parts[0])
    same(parts[6],parts[2])
    same(parts[7],parts[9])
    same(parts[8],parts[10])
    assert.notEqual(parts[0][0].midi,parts[2][0].midi)
    assert.notEqual(parts[7][0].midi,parts[8][0].midi)
  })
  verify(pictures.overtones(key),b=>b.comparisons[1].pair[0].hz++,b=>{
    for(const [i,{pair,gap}] of b.comparisons.entries()){
      const [a,c]=pair.map(h=>b.pieces[h.id].midi)
      assert.equal(c-a,i?1:7)
      for(const [j,mark] of pair.entries()){
        const hz=440*2**(((j?c:a)-69)/12)*(i?1:j?2:3)
        assert.equal(mark.hz,hz)
      }
      assert.equal(gap,Math.abs(pair[0].hz-pair[1].hz))
    }
    assert.ok(b.comparisons[0].gap<b.comparisons[1].gap/10)
  })
}
console.log('Pictures · '+Object.keys(pictures).length+' ideas × '+keys.length+' keys · '+count+' pitches matched on paper, neck and clock · '+caught+' planted errors caught')
