// Independent octave and spelling arithmetic. No imports from pictures or
// Interval's music engine. W and H here are the gaps between successive notes.
import assert from 'node:assert/strict'
import {study, picture, compare, score, inside, colour, place, keys, modes, degree, scale} from './index.js'
const eq=assert.deepEqual
const tunings=[[64,59,55,50,45,40],[64,59,55,50,45,38],[62,57,53,48,43,38],[62,57,53,48,43,36],
  [64,59,55,50,45,40,35],[64,59,55,50,45,40,35,30]]
// Mode rotation in a parent collection, first two triad numbers and alternate centre.
const recipes={
  major:[0,2,5,2,'dorian'], minor:[5,1,6,3,'major'], dorian:[1,1,4,7,'major'],
  phrygianDominant:[4,1,2,4,'harmonicMinor'], lydian:[3,1,2,5,'major'],
  harmonicMinor:[0,5,6,5,'phrygianDominant'], phrygian:[2,1,2,6,'major'], mixolydian:[4,1,7,4,'major']
}
const names='CDEFGAB', natural=[0,2,4,5,7,9,11]
function pc(name) {
  const i=names.indexOf(name[0])
  assert.ok(i>=0)
  return (natural[i]+12+[...name.slice(1)].reduce((a,c)=>a+({'♯':1,'♭':-1})[c],0))%12
}
function spell(key,index,pitch) {
  const letter=names[(names.indexOf(key[0])+index)%7]
  for(const a of ['','♭','♯','♭♭','♯♯','♭♭♭','♯♯♯']){
    if(pc(letter+a)===pitch%12) return letter+a
  }
  assert.fail('Bad spelling')
}
function row(key,mode) {
  const gaps=['harmonicMinor','phrygianDominant'].includes(mode)?[2,1,2,2,1,3,1]:[2,2,1,2,2,2,1]
  const result=[pc(key)]
  for(let i=0;i<6;i++) result.push(result[i]+gaps[(i+recipes[mode][0])%7])
  return result.map(p=>p%12)
}
const tonal=['1','♭2','2','♭3','3','4','♯4','5','♭6','6','♭7','7']
function endpoint(h,key,mode,pitch){
  const notes=row(key,mode)
  eq([h.tonic,h.mode,h.root,h.pcs],[key,mode,pc(key),notes])
  eq(h.names,notes.map((p,i)=>spell(key,i,p)))
  eq(h.end.tones,[notes[0],notes[2],notes[4]])
  const distance=(pitch+12-pc(key))%12
  const label=tonal[distance], name=spell(key,+label.at(-1)-1,pitch)
  eq([h.degree.name,h.degree.label,h.degree.n,h.degree.inScale],[name,label,distance,notes.includes(pitch%12)])
}
function core(){
  const s=study()
  eq(s.note,{string:3,fret:4,midi:59})
  eq(s.homes.map(h=>h.degree.label),['6','7'])
  eq(s.homes.map(h=>h.target.fret),[7,5])
  eq(s.lead.map(c=>c.name),['Dm','G'])
  eq(score(s).map(n=>n.midi),[59,38,53,57,31,50])
  eq(score(s,0).slice(-3).map(n=>n.midi),[38,53,57])
  eq(score(s,1).slice(-3).map(n=>n.midi),[36,52,55])
  eq(compare(s,0).slice(-2).map(n=>n.midi),[38,36])
  eq(score(s,1,'move').at(-1).midi,60)
  eq(colour(s,0).plan.map(p=>p.midi),[38,58,59])
  eq(colour(s,0).button,'B♭ → B')
  eq(picture(s,0).answer,'B is the bright sixth.')
  eq(picture(s,1).answer,'B leans into C.')
  assert.match(picture(s,0).sentences[0],/On G, B is the major third.*B♭/)
  assert.match(picture(s,0).sentences[1],/Both homes fit Dm → G.*i–IV.*ii–V/)
  eq(picture(s).pieces.map(q=>q.role),['change','root','home','home'])
  eq(picture(s,1).pieces.map(q=>q.name),['B','G','D','C'])
  eq(picture(s).neck.map(q=>q.fret),[4,7,5,0])
  eq(inside(s,1).words,'Both chords contain G. New in C — C · E. B adds a note beyond the triad.')
  const top=study({key:'E♭',mode:'major',string:1,fret:22})
  const bottom=study({key:'E♭',mode:'phrygian',string:6,fret:0})
  for(const s of [top,bottom]) {
    assert.match(picture(s).sentences[0],/octave/)
    eq(Math.abs(s.note.midi-score(s,0,'move').at(-1).midi),11)
  }
  const high=study({key:'C',mode:'lydian',string:1,fret:2})
  eq(high.homes.map(h=>[h.degree.name,h.degree.label]),[['F♯','♯4'],['F♯','7']])
  const low=study({key:'E',mode:'phrygianDominant',string:3,fret:1})
  eq(low.homes.map(h=>[h.degree.name,h.degree.label]),[['G♯','3'],['G♯','7']])
  eq(low.lead.map(c=>c.name),['E','F'])
  assert.match(picture(low,0).sentences[0],/sits outside F/)
  eq(scale('A','minor').names,['A','B','C','D','E','F','G'])
  eq(degree(scale('F♯','major'),65).name,'E♯')
  assert.throws(()=>study({second:{key:'D',mode:'minor'}}),RangeError)
  assert.throws(()=>study({fret:23}),RangeError)
  assert.throws(()=>study({string:0}),RangeError)
  eq(study({second:{key:'E',mode:'major'}}).shared,false)
  eq(score(s,0,'swap').length,score(s).length+1)
}
core()
let total=0, layouts=0
eq(Object.keys(recipes).sort(),Object.keys(modes).sort())
for(const tuning of tunings) {
  const spots=tuning.flatMap((open,i)=>Array.from({length:23},(_,f)=>({midi:open+f,string:i+1,fret:f})))
  for (const {string,fret,midi} of spots) {
    eq(place(string,fret,tuning),{string,fret,midi})
    for(const key of keys) for(const [mode,[,start,hinge,other,partner]] of Object.entries(recipes)){
      const s=study({key,mode,tuning,string,fret}), pitches=row(key,mode)
      eq(s.note.midi,midi)
      eq(s.lead.map(c=>c.tones),[start,hinge].map(j=>[j-1,j+1,j+3].map(k=>pitches[k%7])))
      endpoint(s.homes[0],key,mode,midi)
      endpoint(s.homes[1],spell(key,other-1,pitches[other-1]),partner,midi)
      assert.ok(s.shared)
      for (const [i,h] of s.homes.entries()){
        const p=h.target
        eq(tuning[p.string-1]+p.fret,p.midi)
        eq(p.midi%12,h.root)
        assert.ok(p.fret>=0&&p.fret<=22)
        for(const q of spots) if(q.midi%12===h.root) {
          assert.ok(Math.abs(q.midi-midi)>=Math.abs(p.midi-midi))
          if(Math.abs(q.midi-midi)===Math.abs(p.midi-midi)&&q.string===string) eq(p.string,string)
        }
        const tilt=colour(s,i)
        if(tilt){
          const [pedal,a,b]=tilt.plan
          eq(pedal.midi%12,h.root)
          eq(b.midi,midi)
          eq(tuning[a.string-1]+a.fret,a.midi)
          eq(Math.abs(a.midi-midi),1)
          eq(tilt.button.split(' → ').map(pc),[a.midi%12,b.midi%12])
          assert.ok(!h.pcs.includes(a.midi%12))
        }
        const plate=picture(s,i), alt=s.homes[1-i]
        eq(plate.pieces.filter(m=>m.active).map(m=>m.name),[h.tonic])
        eq(plate.labels.filter(l=>l.role==='degree').map(l=>l.text),s.homes.map(k=>k.degree.label+(k.degree.inScale?'':'*')))
        eq(plate.pieces[0].name,h.degree.name)
        eq(plate.pieces[1].name,s.lead[1].letter)
        eq(plate.pieces.map(p=>pc(p.name)),plate.pieces.map(p=>p.midi%12))
        eq(plate.neck.slice(0,3).map(n=>n.midi),[midi,...s.homes.map(h=>h.target.midi)])
        eq(plate.neck.length,plate.pieces.length)
        for(const n of plate.neck) {
          eq(n.midi,tuning[n.string-1]+n.fret)
          eq(n.midi%12,plate.pieces[n.id].midi%12)
          eq(n.name,plate.pieces[n.id].name)
        }
        for(const l of plate.lines) {
          const p=plate.pieces[2+l.side]
          eq([l.x1,l.y1,l.x2,l.y2],[plate.pieces[0].x,plate.pieces[0].y,p.x,p.y])
          eq(l.role==='home',i===l.side)
        }
        for(const piece of plate.pieces) assert.ok(piece.x>0 && piece.x<1 && piece.y>0 && piece.y<1)
        assert.ok(plate.answer.startsWith(h.degree.name+' '))
        eq(plate.answer.includes('outside'),!h.degree.inScale)
        eq(plate.answer.includes('leans'),h.degree.n===11&&h.degree.inScale)
        eq(plate.answer.includes('bright sixth'),h.degree.n===9 && h.mode==='dorian')
        assert.ok(plate.sentences[2].includes(alt.degree.label+' in '+alt.title))
        if(p.string===string && midi!==p.midi) assert.ok(plate.motion.endsWith('fret '+p.fret+'.'))
        eq(plate.play.filter(n=>n.kind==='finger').length,1)
        eq(plate.play[0].midi,midi)
        assert.ok(plate.play.filter(n=>n.kind==='bass').every(n=>n.midi<midi))
        eq(plate.play.filter(n=>n.kind==='bass').map(n=>n.midi%12),[pitches[start-1],pitches[hinge-1],h.root])
        const a=score(s,i,'swap'),b=score(s,1-i,'swap')
        eq(a.slice(0,-1),b.slice(0,-1))
        assert.notEqual(a.at(-1).midi,b.at(-1).midi)
        eq(compare(s,i).slice(-2).map(n=>n.midi%12),[h.root,alt.root])
        const move=score(s,i,'move').filter(n=>n.kind==='finger')
        eq(move.map(n=>n.midi),p.midi===midi?[midi]:[midi,p.midi])
        layouts++
      }
      total++
    }
  }
}
console.log(total+' held positions × keys and modes, '+layouts+' endings. Spelling, pitches, neck, labels, claims and sound agree.')
console.log('Bass-only reversal differs by exactly one final event in every pair.')
