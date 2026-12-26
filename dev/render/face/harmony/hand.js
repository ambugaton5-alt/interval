import { grip } from '../chord/hand.js'

const start=(it,s)=>Math.max(it.starts[s],it.capo)

// A chart can spread the upper voices. Keep the written bass, every
// chord member and every doubling. A scored line keeps its exact pitches.
function voicings(notes,locked) {
  if (locked || notes.length<2) return [notes]
  const options=[]
  for (let mask=0;mask<2**(notes.length-1);mask++) {
    const chord=notes.map((m,i)=>i && (mask & (1<<(i-1))) ? m+12 : m).sort((a,b)=>a-b)
    if (chord.at(-1)-chord[0]<=19) options.push(chord)
  }
  return options
}

function effort(it,hand) {
  const frets=hand.filter(p=>p.f>start(it,p.s)).map(p=>p.f)
  const strings=hand.map(p=>p.s)
  // Two independent parts can be plucked on widely separated strings.
  // With more voices, favour neighbours the hand can brush together.
  const gaps=(Math.max(...strings)-Math.min(...strings)+1-hand.length)*(hand.length===2?.4:3)
  if (!frets.length) return gaps
  const high=Math.max(...frets)
  return gaps+2*(high-Math.min(...frets))+frets.length+(high-it.capo)/3
}

// Two individually comfortable pairs may disagree about where to keep
// the bass. Try each physical place for it under the entire upper line.
function over(it,bass,top) {
  let best=null, cost=Infinity
  for (let s=0;s<it.n;s++) {
    const f=top-it.midi[s]
    if (s===bass.s || f<start(it,s) || f>it.frets) continue
    const reach=it.family==='bass' && Math.min(f,bass.f)<5?2:3
    if (f>start(it,s) && bass.f>start(it,bass.s) && Math.abs(f-bass.f)>reach) continue
    const pair=[bass,{s,f,midi:top}], value=effort(it,pair)
    if (value<cost) { best=pair; cost=value }
  }
  return best
}

function hold(it,hands) {
  const groups=new Map()
  hands.forEach((hand,i)=>{
    if (hand?.length!==2) return
    const m=hand[0].midi
    if (!groups.has(m)) groups.set(m,[])
    groups.get(m).push(i)
  })
  let breaks=0
  for (const [midi,indices] of groups) {
    let best, cost=Infinity
    for (let s=0;s<it.n;s++) {
      const f=midi-it.midi[s]
      if (f<start(it,s) || f>it.frets) continue
      const trial=indices.map(i=>over(it,{s,f,midi},hands[i][1].midi))
      if (trial.includes(null)) continue
      const value=trial.reduce((sum,h)=>sum+effort(it,h),0)
      if (value<cost) { best=trial; cost=value }
    }
    if (best) indices.forEach((i,j)=>{hands[i]=best[j]})
    else breaks++
  }
  return breaks
}

// One octave decision for the whole passage, even where a grip is
// missing. Do not let an inversion, a return or a bass step change.
export function place(it,columns,{locked=false}={}) {
  if (!columns.length) return {shift:0,hands:[]}
  const low=Math.min(...columns.map(c=>c[0])), high=Math.max(...columns.map(c=>c.at(-1)))
  const bottom=Math.min(...it.midi.map((m,s)=>m+start(it,s)))
  const top=Math.max(...it.midi)+it.frets
  const shifts=[0]
  for (let d=12;d<128;d+=12) {
    if (low-d>=0 && high-d>=bottom) shifts.push(-d)
    if (high+d<=127 && low+d<=top) shifts.push(d)
  }
  const choices=new Map()
  const keys=columns.map(c=>{
    const key=c.join(',')
    if (!choices.has(key)) choices.set(key,voicings(c,locked))
    return key
  })
  let best, missing=Infinity, breaks=Infinity, cost=Infinity
  for (const shift of shifts) {
    if (!missing && !breaks && Math.abs(shift)>Math.abs(best.shift)) break
    const at=new Map()
    for (const [key,options] of choices) {
      let hand=null, least=Infinity
      for (const chord of options) {
        const next=grip(it,chord.map(m=>m+shift))
        if (!next) continue
        const value=effort(it,next)+(next.at(-1).midi-next[0].midi)/4
        if (value<least) { hand=next; least=value }
      }
      at.set(key,hand)
    }
    const hands=keys.map(k=>at.get(k)), count=hands.filter(h=>!h).length
    if (count>missing) continue
    const gaps=locked?hold(it,hands):0
    const value=hands.reduce((sum,h)=>sum+(h?effort(it,h):0),0)
    if (count<missing || gaps<breaks || gaps===breaks &&
        (Math.abs(shift)<Math.abs(best.shift) || Math.abs(shift)===Math.abs(best.shift) && value<cost)) {
      best={shift,hands}
      missing=count
      breaks=gaps
      cost=value
    }
  }
  return best
}
