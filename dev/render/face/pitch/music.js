// The lesson, its printed pitches and the score share one register.
// A stop can be absent. The pitch it represents is still in the sound.
import { place } from './frets.js'
import { octave } from '../chord/edit.js'
import { hz } from './listen.js'
import { makeKey, show, keyWords } from '../kit.js'

export const pitchName=(name,midi)=>name+octave(name,midi)
export const frequency=midi=>Number(hz(midi).toFixed(2))+' Hz'
const sharps='C C♯ D D♯ E F F♯ G G♯ A A♯ B'.split(' ')
const flats='C D♭ D E♭ E F G♭ G A♭ A B♭ B'.split(' ')
const solo=(m,name=sharps[m%12],voice)=>({notes:[m],names:[name],voice})
const black=m=>sharps[m%12]!==flats[m%12]

// The third attack has no sign. Restore that letter from the song's key
// signature, even when the first two notes need a natural sign.
function carry(notes,key) {
  const candidates=notes.flatMap(({n})=>{
    const degree=key.byPc.get(n%12)
    return degree?[{n,sp:degree.sp}]:[]
  })
  const within=candidates.find(({n,sp})=>!sp.acc && black(n+1) && !key.has((n+1)%12))
    ?? candidates.find(({sp})=>sp.acc)
    ?? candidates.find(({n})=>!key.has((n+1)%12)) ?? candidates[0]
  // Outside the key, let a raised note fall back at the bar line.
  // Prefer a voice above the bass to leave room below it.
  const n=within?.n??(notes.find(p=>p.n>notes[0].n)??notes[0]).n-1
  const sp=key.byPc.get(n%12).sp
  const delta=within && sp.acc?-Math.sign(sp.acc):1
  const changed=show({...sp,acc:sp.acc+delta})
  return [solo(n+delta,changed),solo(n+delta,changed),solo(n,show(sp))]
}

// Try the same idea on a note in the player's own chord. Keep the song
// and its grip untouched. Only the printed experiment changes.
export function borrow(word,study,chord) {
  const {name,notes,root}=chord
  const m=notes[0].n
  const plain=notes.find(p=>!black(p.n) && (word!=='flat'||p.n>m))?.n
    ?? notes.find(p=>!black(p.n))?.n ?? m-1
  const letter=sharps[plain%12]
  const result=(columns,answer,focus=1,more={})=>({...study,option:null,columns,answer,focus,root,...more})
  switch(word) {
    case 'sharp':
    case 'flat':
    case 'natural': {
      const dir=word==='flat'?-1:1
      const base=solo(plain)
      const changed=solo(plain+dir,letter+(dir===1?'♯':'♭'))
      const down=word==='natural'
      return result(down?[changed,base]:[base,changed],
        'Against '+name+', listen for '+letter+'. '+(down?'The natural takes the sharp away.':
          'Keep that letter and move one fret '+(dir===1?'higher.':'lower.')))
    }
    case 'accidental': {
      const key=makeKey(study.tonic,chord.scale??'major')
      const columns=carry(notes,key)
      return result(columns,'After '+name+', sing '+columns[0].names[0]+' twice. The sign carries to the second note. At the bar line, '+keyWords(key)+' gives you '+columns[2].names[0]+' again.')
    }
    case 'enharmonic': {
      const above=notes.find(p=>p.n>m && black(p.n-1))
      const pitch=notes.find(p=>black(p.n))?.n??(above?above.n-1:black(m+1)?m+1:m+2)
      const s=sharps[pitch%12],f=flats[pitch%12]
      const from=notes.some(p=>p.n===pitch)?'In ':above||pitch===m+1?'A fret from a note of ':'Two frets above the bass of '
      return result([solo(pitch,s),solo(pitch,f)],
        from+name+', '+s+' and '+f+' land on exactly the same fret.',1,
        {keys:null})
    }
    case 'chromatic': {
      const end=notes.find(p=>p.n>=m+3)?.n??m+5
      const n=Math.min(12,end-m)
      return result(Array.from({length:n+1},(_,i)=>solo(m+i)),
        'Start on the bass of '+name+'. Play every fret up to '+pitchName(sharps[(m+n)%12],m+n)+', including the notes between chord tones.',1)
    }
    case 'note-name': {
      const pitches=[...new Set(notes.map(p=>p.n))]
      return result(pitches.map(n=>solo(n,notes.find(p=>p.n===n).name)),
        'Name the notes of '+name+' from the bass up. A letter can come back higher in the grip.',0,{grip:true})
    }
    case 'octave-number':
      return result([m,m+12,m+24].map(n=>solo(n,notes[0].name)),
        'Start on the lowest pitch in '+name+'. Each twelve-fret jump adds one to the number and keeps the name.')
    case 'register': {
      const picked=notes.filter((p,i)=>notes.findIndex(a=>a.n===p.n)===i).slice(0,3)
      return result([0,12].map(d=>({notes:picked.map(p=>p.n+d),names:picked.map(p=>p.name)})),
        'Take the bottom of '+name+' up an octave. Match the voices one by one. The gaps between them stay the same.',1,
        {symbol:name})
    }
    case 'frequency':
      return result([m,m+12].map(n=>solo(n,notes[0].name,'pure')),
        'Use the bass of '+name+' as a reference tone. Double its frequency and you hear the same letter one octave higher.')
    case 'timbre':
      return result(['neck','bridge'].map(v=>solo(m,notes[0].name,v)),
        'Keep the bass of '+name+' at '+frequency(m)+'. In this plucked-string model, moving towards the bridge brings out more upper harmonics.')
  }
}

export function arrange(it,word,source,song=null) {
  const test=song?borrow(word,source,song):source
  const exact=!!song || ['frequency','timbre','octave-number'].includes(word)
  const {shift,hands}=place(it,test.columns.map(c=>c.notes),{exact})
  let id=0
  const columns=test.columns.map(({names,notes,voice},i)=>notes.map((n,j)=>{
    const midi=n+shift, name=names[j], full=pitchName(name,midi)
    let stop=hands[i]?.[j]??null
    // Use the song's own fingering whenever this is an original note.
    const actual=song?.notes.find(p=>p.n===midi)
    if (actual && (['note-name','frequency','timbre','octave-number','enharmonic'].includes(word) || (word==='register'&&!i)))
      stop={s:actual.s,f:actual.f,midi}
    return {i,j,id:id++,voice,midi,name,full,stop}
  }))
  const absent=columns.filter(c=>!c[0].stop)
  const root=word==='register'&&!song?columns[0][0].midi%12:test.root
  return {...test,root,word,shift,columns,absent}
}

export function recording(page,one=null) {
  const {word,columns}=page
  const step=word==='chromatic'?.31:word==='note-name'?.46:
    word==='register'||word==='timbre'||word==='frequency'?1.52:.92
  return columns.flatMap(col=>col.flatMap(p=>{
    if (one!=null && p.id!==one) return []
    const t=one!=null?0:p.i*step+(word==='accidental' && p.i===2?.34:0)
    const d=one!=null?1.3:step*.84
    return [{...p.stop,id:p.id,midi:p.midi,voice:p.voice,part:p.j,t,d}]
  }))
}
