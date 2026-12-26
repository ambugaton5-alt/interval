// A pair always shares one register. In particular, fitting the two hands
// separately could reverse the direction of an octave move.
import { grip } from './hand.js'
import { identify } from './name.js'

export function voice(it,tonic,side,slot) {
  const {notes,style,root} = side
  const hand = grip(it,notes,style)
  return {...side,slot,hand,read:identify(notes,root,tonic)}
}

export function arrange(it,tonic,lesson) {
  let best, score=-1
  for (const d of [0,-12,12,-24,24,-36,36]) {
    const pair = [lesson.a,lesson.b].map((c,i) =>
      voice(it,tonic,{...c,notes:c.notes.map(n=>n+d)},i))
    const value = Number(!!pair[0].hand)+2*Number(!!pair[1].hand)
    if (value>score) { best=pair; score=value }
    if (value===3) break
  }
  return best
}

// Match stationary notes before octaves, then follow the moving voices.
// Use each endpoint once, even if two strings sound the same pitch.
export function join(a,b) {
  const free = new Set(a.notes.keys()), from=b.notes.map(()=>null)
  const slide=a.notes.length===b.notes.length && b.notes.every((n,i)=>n-a.notes[i]===b.notes[0]-a.notes[0])
  if (slide) return {from:b.notes.map((n,i)=>i),gone:[]}
  for (const test of [d=>!d,d=>d%12===0,()=>true]) {
    b.notes.forEach((n,i)=>{
      if (from[i]!==null) return
      const j=[...free].find(j=>test(n-a.notes[j]))
      if (j!=null) { from[i]=j; free.delete(j) }
    })
  }
  return {from,gone:[...free]}
}

// Preserve absolute pitches and doublings. Moving a note an octave can
// land it on a unison, so keep the identity of the selected voice.
export function change(side,i,action,value) {
  const notes=side.notes.slice()
  let note=notes[i], caption
  if (action==='drop') {
    if (notes.length===1) return
    notes.splice(i,1)
    return {notes,focus:Math.min(i,notes.length-1),caption:'Omit '+side.read.labels[i]}
  }
  if (action==='add') {
    if (notes.length>=8) return
    note=value
    caption='Add a note'
  } else {
    const delta={up:1,down:-1,turn:12,spread:12,lower:-12}[action]
    if (!delta || !note) return
    caption=side.read.labels[i]+(delta>0?' up':' down')+(Math.abs(delta)===12?' an octave':' a fret')
    notes.splice(i,1)
    note+=delta
  }
  if (!Number.isInteger(note) || note<20 || note>100) return
  const focus=notes.filter(n=>n<=note).length
  notes.splice(focus,0,note)
  return {notes,focus,caption}
}

// Written octaves turn over at the letter C. B double sharp sounds like
// the C sharp above it but keeps the B's octave number.
export function octave(label,midi) {
  const natural='C D EF G A B'.indexOf(label[0])
  return Math.round((midi-natural)/12)-1
}
