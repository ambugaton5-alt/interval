// A change has its own spelling and bass. The chart's printed chord names
// preserve both, including the sharp eleventh that the short symbols omit.
import { chord, mod, role, stack } from '../homes/index.js'

export function passage(source) {
  if (!source) return ['G','C','G','C'].map((name,i)=>({c:chord(name),bars:1,goal:i%2?0:11}))
  const {song:{events},pos}=source
  // A bar may contain several chords. Stage divides its length equally.
  const runs=[]
  let start=0
  for (let i=0;i<events.length;) {
    let end=i+1
    while (end<events.length && events[end].bar===events[i].bar && events[end].section===events[i].section) end++
    const fraction=1/(end-i)
    for (;i<end;i++) {
      const {name}=events[i]
      if (name===runs.at(-1)?.name) runs.at(-1).bars+=fraction
      else runs.push({name,bars:fraction})
      if (pos===i) start=runs.length-1
    }
  }
  // At the very end keep the preceding change for comparison.
  if (start && start===runs.length-1) start--
  return runs.slice(start,start+4).map(({name,bars})=>({c:chord(name),bars}))
}

export function place(it,s,f) {
  if (!Number.isInteger(s)||s<0||s>=it.n||!Number.isInteger(f)||
      f<Math.max(it.capo||0,it.starts?.[s]||0)||f>it.frets) return null
  return {s,f,midi:it.midi[s]+f}
}
export function fits(c,p,thirds=false) {
  return c.tones.includes(mod(p.midi)) && (!thirds || / third$/.test(role(c,p.midi)))
}

// Search the phrase as a whole. Prefer a step to a leap or repeating the
// same pitch throughout, then prefer a small movement of the fretting hand.
export function arrange(it,cols) {
  let paths=[{cost:0,notes:[]}]
  for (const {c,goal} of cols) {
    const next=[]
    for (let s=0;s<it.n;s++) for (let f=0;f<=it.frets;f++) {
      const p=place(it,s,f)
      if (!p || !fits(c,p) || (goal!=null && mod(p.midi)!==goal)) continue
      let best, cost=Infinity
      for (const path of paths) {
        const prev=path.notes.at(-1), d=prev && Math.abs(prev.midi-p.midi)
        const move=prev ? (d===0?3.5:d**1.5)+.36*Math.abs(prev.s-s)+.15*Math.abs(prev.f-f) :
          (fits(c,p,true)?0:1)+.04*Math.abs(p.midi-59)
        const total=path.cost+move+.07*Math.abs(f-(it.capo+4))
        if (total<cost) { cost=total;best=path }
      }
      if (best) next.push({cost,notes:best.notes.concat(p)})
    }
    paths=next
  }
  const best=paths.sort((a,b)=>a.cost-b.cost)[0]
  if (!best) throw RangeError('No such line on this neck')
  return cols.map((col,i)=>({...col,p:best.notes[i]}))
}

// A study tempo, preserving the relative lengths of the chart. Two
// separate players, so the chord cannot cut off the melody's string.
export function score(line,backing) {
  const events=[], times=[]
  let t=0
  for (const {p,c,bars} of line) {
    times.push(t)
    const d=bars*1.6
    if (p) {
      // The studio guitar has six strings. Match its sounding register,
      // even when the neck in front of us has a different string order.
      const s=[40,45,50,55,59,64].findLastIndex(n=>n<=p.midi)
      events.push({t,inst:'gtr',k:'pluck',s:Math.max(0,s),n:p.midi,v:.9,mute:0},
        {t:t+.9*d,inst:'gtr',k:'damp',s:Math.max(0,s),t0:t})
    }
    if (backing) for (const note of stack(c,t,d,p?.midi??null)) {
      const bass=note.kind==='bass', inst=bass?'bass':'keys', n=note.midi
      events.push({t:note.t,inst,k:'on',n,v:bass?.55:note.level,...(bass?{art:'pluck'}:{})},
        {t:t+d-.03,inst,k:'off',n,t0:note.t})
    }
    t+=d
  }
  return {events:events.sort((a,b)=>a.t-b.t),times,length:t+.55}
}
