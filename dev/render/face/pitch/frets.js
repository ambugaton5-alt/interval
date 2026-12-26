import { grip } from '../chord/hand.js'

// Each distinct pitch gets one place, so returning to the same sound
// (even with a new spelling) brings the finger back to the same fret.
function line(it,pitches) {
  const rows=[]
  for (const midi of new Set(pitches)) {
    const row=[]
    for (let s=0;s<it.n;s++) {
      const f=midi-it.midi[s]
      if (f>=Math.max(it.capo,it.starts[s]) && f<=it.frets) row.push({s,f,midi})
    }
    if (row.length) rows.push(row)
  }
  const at=new Map()
  if (!rows.length) return at

  // First try a single string. Its frets *are* the semitone count.
  const common=rows[0].filter(p=>rows.every(row=>row.some(q=>q.s===p.s)))
  if (common.length) {
    const {s}=common.sort((a,b)=>a.f-b.f)[0]
    for (const row of rows) {
      const p=row.find(q=>q.s===s)
      at.set(p.midi,[p])
    }
    return at
  }

  // When the line outgrows a string, keep the easiest route ending at
  // each possible fret. Compare positions in order of first appearance.
  let paths=[{cost:0}]
  for (const row of rows) {
    paths=row.map(note=>{
      let cost=Infinity, prev
      for (const path of paths) {
        const a=path.note
        const move=a ? Math.abs(a.f-note.f)+Math.abs(a.s-note.s)+Number(a.s!==note.s) : 0
        const total=path.cost+move+note.f/4
        if (total<cost) { cost=total; prev=path }
      }
      return {note,cost,prev}
    })
  }
  for (let p=paths.sort((a,b)=>a.cost-b.cost)[0];p.note;p=p.prev) at.set(p.note.midi,[p.note])
  return at
}

// A column sounds together. Only move a whole passage, never its notes
// independently. Exact examples keep even an unavailable note in the score.
export function place(it,columns,{exact=false}={}) {
  const all=columns.flat()
  if (!all.length) return {shift:0,hands:[]}
  const solos=columns.filter(c=>c.length===1).flat()
  const shifts=[0]
  if (!exact) {
    const low=Math.min(...all), high=Math.max(...all)
    const bottom=Math.min(...it.midi.map((m,s)=>m+Math.max(it.starts[s],it.capo)))
    const top=Math.max(...it.midi)+it.frets
    for (let d=12;d<128;d+=12) {
      if (low-d>=0 && high-d>=bottom) shifts.push(-d)
      if (high+d<=127 && low+d<=top) shifts.push(d)
    }
  }
  let best, held=-1
  for (const shift of shifts) {
    const move=m=>m+shift, at=line(it,solos.map(move))
    const hands=columns.map(c=>c.length===1 ? at.get(move(c[0]))??null : grip(it,c.map(move)))
    const count=hands.filter(Boolean).length
    if (count>held) { best={shift,hands}; held=count }
    if (count===columns.length && (solos.length!==columns.length ||
        hands.every(h=>h[0].s===hands[0][0].s))) return {shift,hands}
  }
  return best
}
