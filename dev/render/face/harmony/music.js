import { place } from './hand.js'
import { makeKey, show, mod } from '../kit.js'
import { read } from '../view-chords.js'
import { study } from './studies.js'

const letters=['I','II','III','IV','V','VI','VII']
const degree=(sp,key)=>{
  const i=mod(sp.letter-key.tonic.letter,7)
  const d=sp.acc-key.degrees[i].sp.acc
  return {i,sign:(d<0?'♭':'♯').repeat(Math.abs(d))}
}
function number(chord,key,roman) {
  const {i,sign}=degree(chord.root,key)
  const {id,sfx,minor}=chord.q
  let suffix=({dim:'°',dim7:'°7',aug:'+'})[id]??sfx, name=String(i+1)
  if (roman) {
    name=minor?letters[i].toLowerCase():letters[i]
    suffix=id==='m7b5'?'ø7':minor?suffix.replace(/^m/,''):suffix
  } else if (/^\d/.test(suffix)) {
    suffix=suffix.replace(/^\d+/,digits=>[...digits].map(d=>'⁰¹²³⁴⁵⁶⁷⁸⁹'[+d]).join(''))
  }
  if (chord.bass) {
    const low=degree(chord.bass,key)
    suffix+='/'+low.sign+(low.i+1)
  }
  return sign+name+suffix
}

// A quick reading in context. Leave unfamiliar colours for the ear
// rather than assigning every chord on the fifth degree a dominant job.
function job(chord,key) {
  const step=mod(chord.pc-key.tpc,12), major=chord.tones.some(t=>t.role==='3')
  if (step===0) return 'Home'
  if (step===7 && major || step===11 && chord.q.id.startsWith('dim')) return 'Tension'
  if (step===5 || step===2 && chord.q.minor) return 'Away'
  return number(chord,key,true)
}

const low=sp=>41+mod(sp.pc-41,12)
const spell=t=>({name:t.name,pc:t.pc})

// Make the borrowed chart from the ordered changes, including repeats
// and slash basses. Four voices fit on the smallest instruments. Name
// every omitted extension when making a reduction.
function chartColumn(c,key,word) {
  const bass=c.bass??c.root
  const first=low(bass), title=c.name
  const tones=c.tones.filter(t=>t.pc!==bass.pc)
  const weight=t=>t.role==='R'?4:/^(♭?3|♭?7)$/.test(t.role)?3:t.role==='5'?1:2
  tones.sort((a,b)=>weight(b)-weight(a))
  const rest=tones.slice(0,3).map(spell).sort((a,b)=>mod(a.pc-bass.pc,12)-mod(b.pc-bass.pc,12))
  const names=[show(bass),...rest.map(t=>t.name)]
  const notes=[first,...rest.map(t=>first+mod(t.pc-bass.pc,12))]
  const mark=notes.findIndex(n=>n%12===c.pc)
  const detail=word==='chord-function'?job(c,key):number(c,key,word!=='nashville')
  return {notes,names,root:c.pc,title,detail,mark,role:c.pc===key.tpc?'home':'root',
    omitted:tones.slice(3).map(t=>t.name)}
}

function pair(c,top,mark) {
  const bass=c.bass??c.root, upper=60+top.pc
  return {notes:[low(bass),upper],names:[show(bass),top.name],root:null,
    title:top.name,detail:show(bass),mark,role:'tone'}
}
const upper=(c,i)=>c.tones[i%c.tones.length]

// Song experiments borrow letters and harmony. They never edit the song,
// infer a whole form from four chords or claim to reproduce its rhythm.
export function borrow(word,tonic,events,alternate=false) {
  const key=makeKey(tonic,'major'), home=show(key.tonic)
  const chords=events.slice(0,4).map(e=>read(e.name))
  const base=study(word,tonic,alternate)
  if (!chords.length || chords.includes(null)) return null
  const [a,b=a]=chords
  const chart=chords.map(c=>chartColumn(c,key,word))
  const song=(columns,focus,answer,caption)=>({...base,columns,focus,answer,caption,option:null,borrowed:true})
  const minor=chords.findIndex(c=>c.q.minor)
  switch(word) {
    case 'roman-numerals':
    case 'nashville': {
      const i=Math.max(0,minor), c=chart[i], roman=word==='roman-numerals'
      return song(chart,i,
        'Read '+c.title+' as '+c.detail+' with '+home+' as '+(roman?'I':'1')+'. '+
        (roman?'Count from the home note to the root. Lower case marks minor or diminished chords.':
          'The first digit gives the root. Keep calling the numbers as you play the chord names.'),
        'Roots measured from '+home)
    }
    case 'chord-function': {
      const i=chart.findIndex(c=>c.detail==='Tension')
      return song(chart,i<0?0:i,(i<0?'Listen for the strongest pull towards '+home+'.':
        chart[i].title+' pulls towards '+home+'. Does the song take you there straight away?')+
        ' A numeral leaves the job open. Listen to what follows.',home+' is home')
    }
    case 'vamp': {
      const pair=chart.slice(0,alternate?1:2)
      const names=[...new Set(pair.map(c=>c.title))].join(' and ')
      return {...song(Array.from({length:4},(_,i)=>pair[i%pair.length]),2,
        'Loop '+names+' from the chart. Leave the chords alone and change what you sing over them.',
        'Back to '+a.name),option:chart.length>1?base.option:null}
    }
    case 'ostinato': {
      const pattern=[upper(a,1),upper(a,2),upper(a,1)]
      const rows=[a,b].flatMap(c=>pattern.map(t=>pair(c,t,1)))
      return song(rows,3,'Take two upper notes from '+a.name+'. Keep the figure over the first two bass notes and listen for the change in colour.','One figure, twice')
    }
    case 'ground': {
      const cycle=Array.from({length:4},(_,i)=>chords[i%chords.length])
      const rows=[1,2].flatMap(j=>cycle.map(c=>pair(c,upper(c,j),0)))
      return song(rows,4,'Use the bass from '+cycle.map(c=>c.name).join(' · ')+'. Repeat it exactly. Try a different chord tone on top the second time.','The same bass twice')
    }
    case 'rhythm-changes': {
      const target=chords.find(c=>c.q.minor)??a
      const root=show(target.root)
      const cols=['m7','7'].map((q,i)=>{
        const col=chartColumn(read(root+q),key,word)
        const mark=col.notes.findIndex(n=>mod(n-col.root,12)===3+i)
        return {...col,mark,role:i?'colour':'tone',detail:col.names[mark]}
      })
      return song(cols,1,'Take the root of '+target.name+'. Raise '+cols[0].detail+' to '+cols[1].detail+
        ' to hear the shift from a minor seventh chord to a bridge dominant. This is a comparison on your root.','Two colours on '+root)
    }
    case 'gospel': {
      const target=chords.find(c=>c.pc===key.tpc && !c.q.minor)??chords.find(c=>!c.q.minor)??a
      const root=show(target.root)
      const walk=study(word,root,alternate)
      return {...walk,borrowed:true,answer:'Use the root of '+target.name+' as a destination. '+walk.answer}
    }
  }
}

export function arrange(it,source) {
  const line=source.word==='ground'||source.word==='ostinato'
  const locked=!source.borrowed || line || ['rhythm-changes','gospel'].includes(source.word)
  const {shift,hands}=place(it,source.columns.map(c=>c.notes),{locked})
  const columns=source.columns.map((c,i)=>{
    const hand=hands[i]
    const notes=hand?hand.map(p=>p.midi):c.notes.map(n=>n+shift)
    if (locked) return {...c,notes,hand}
    // A different upper octave can reorder the voices. Carry the
    // spelling and emphasis to the exact member of the chord.
    const indices=notes.map(n=>c.notes.findIndex(m=>m%12===n%12))
    return {...c,hand,notes,names:indices.map(j=>c.names[j]),mark:indices.indexOf(c.mark)}
  })
  const broken=source.word==='ostinato' && [0,3].some(i=>
    new Set(hands.slice(i,i+3).filter(Boolean).map(h=>h[0].s)).size>1)
  return {...source,columns,shift,broken}
}
