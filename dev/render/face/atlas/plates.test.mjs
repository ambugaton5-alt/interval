import assert from 'node:assert/strict'
import {example, plateWords} from './plates.js'
import {score} from '../pictures/far.js'

// Concert pitches and spellings read independently from the score on paper.
// Each row gives I through VI, then the flat third and flat seventh for IV7 and I7.
const keys = [
  'C D E F G A E♭ B♭', 'D♭ E♭ F G♭ A♭ B♭ F♭ C♭', 'D E F♯ G A B F C',
  'E♭ F G A♭ B♭ C G♭ D♭', 'E F♯ G♯ A B C♯ G D', 'F G A B♭ C D A♭ E♭',
  'F♯ G♯ A♯ B C♯ D♯ A E', 'G A B C D E B♭ F', 'A♭ B♭ C D♭ E♭ F C♭ G♭',
  'A B C♯ D E F♯ C G', 'B♭ C D E♭ F G D♭ A♭', 'B C♯ D♯ E F♯ G♯ D A'
]
const I = [-12,-2,4], IV = [-7,3,9], V = [-5,5,11], chord=[-12,-5,4]
const expected = {
  drone:[0,'It stays put',[-12,0,2,4,2,0]],
  'passing-tone':[4,'First',[...chord,0,2,4,...chord,0,2,0]],
  'neighbour-note':[4,'First',[...chord,4,5,4,...chord,4,5,7]],
  'non-chord-tone':[4,null,[...chord,4,5,4,-7,0,9,4,5,4]],
  contour:[7,'1 and 2',[0,2,4,2,0,0,4,7,4,0,7,4,0,4,7]],
  'steps-and-leaps':[5,'Second',[0,2,4,5,0,9,7,5,0,2,4,5]],
  bridge:[12,'Third',[0,4,0,4,0,4,0,4,0,4,0,4,7,2,0,4]],
  'twelve-bar-blues':[14,'Third',[...I,-12,-12,-12,...IV,-7,...I,-12,...V,...IV,...I,...V]],
  turnaround:[19,'Second',[...V,...IV,...I,-12,...V,...IV,...I,...V,...I]]
}
const leading = 'B C C♯ D D♯ E E♯ F♯ G G♯ A A♯'.split(' ')
let count=0, faults=0
assert.deepEqual(Object.values(plateWords).flat().sort(),Object.keys(expected).sort())
for(const [k,s] of keys.entries()) {
  const names = s.split(' '), key=names[0], base = k<4 ? 60+k : 48+k
  const questions=new Set()
  for(const [term,[focus,answer,offsets]] of Object.entries(expected)) {
    const p=example(term,key)
    assert(!questions.has(p.question))
    questions.add(p.question)
    assert.equal(p.focus,focus)
    assert.deepEqual(p.options.filter(q=>q.right).map(q=>q.text),[answer??key+' major'])
    assert.equal(p.pieces.length,offsets.length)
    assert.equal(p.neck.length,offsets.length)
    assert.equal(p.play.length,offsets.length)
    const events=score(p).events.filter(q=>q.k==='pluck')
    assert.equal(events.length,offsets.length)
    for(const [id,offset] of offsets.entries()){
      const pitch=base+offset
      const letter=[...names,leading[k]][[0,2,4,5,7,9,3,10,11].indexOf((offset+12)%12)]
      const note=p.pieces[id], neck=p.neck.find(q=>q.id===id), play=p.play.find(q=>q.id===id)
      const check=(a,b,c)=>{
        for(const q of [a,b,c]){
          assert.equal(q.name,letter)
          assert.equal(q.midi,pitch)
        }
        for(const q of [b,c]) {
          assert.equal(q.fret,pitch-[,64,59,55,50,45,40][q.string])
          assert(q.fret>=0 && q.fret<=22)
        }
        assert.equal(c.t,a.t)
        assert.equal(c.d,a.d)
        assert(events.some(e=>e.s===6-b.string && e.t===a.t && e.n===pitch))
      }
      check(note,neck,play)
      assert.throws(()=>check({...note,name:letter+'♯'},neck,play),assert.AssertionError)
      assert.throws(()=>check(note,{...neck,fret:neck.fret+1},play),assert.AssertionError)
      assert.throws(()=>check(note,neck,{...play,midi:play.midi-1}),assert.AssertionError)
      count++
      faults+=3
      const live=p.play.filter(q=>q.t<=play.t && q.t+q.d>play.t)
      const frets=live.map(q=>q.fret).filter(Boolean)
      assert.equal(new Set(live.map(q=>q.string)).size,live.length)
      assert(frets.length<=4 && Math.max(...frets)-Math.min(...frets)<=3)
    }
    if(term==='drone') assert(p.pieces[0].d>=p.pieces.at(-1).t+p.pieces.at(-1).d)
    if(term==='twelve-bar-blues') {
      const bars=[...new Set(p.play.map(q=>q.t))]
      assert.equal(bars.length,12)
      assert.deepEqual(p.labels.map(q=>q.text),
        [0,0,0,0,3,3,0,0,4,3,0,4].map((j,i)=>(i+1)+' · '+names[j]+'7'))
      bars.forEach((t,i)=>assert(Math.abs(t-i*.76)<1e-6))
    }
  }
}
console.log(Object.keys(expected).length,'words in',keys.length,'keys,',count,'notes checked,',faults,'faults caught')
