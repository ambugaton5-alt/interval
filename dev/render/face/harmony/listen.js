// The eight marks on the paper have their own lights. Three more banks
// of eight carry the other voices to the neck, in order from the bass.
export function idFor(i,j,mark) {
  return j===mark ? i : 8+i+8*(j-Number(j>mark))
}

export const partIndex=(c,part)=>part==='bass'?0:part==='top'?c.notes.length-1:part==='mark'?c.mark:null

// Seconds between attacks. The two isolated chords have room to die away.
const spacing = { 'rhythm-changes':1.65, vamp:.78, ostinato:.39, ground:.54 }

export function recording({word,columns},{one=null,part='all'}={}) {
  const step=spacing[word]??1.08, solo=one!=null
  const pattern=word==='ostinato' && !solo
  const events=[]
  columns.forEach((c,i)=>{
    if (solo && i!==one) return
    const {notes,hand,mark}=c
    const pick=solo?null:partIndex(c,part)
    notes.forEach((midi,j)=>{
      if (pick!=null && j!==pick) return
      const held=pattern && j===0
      if (held && i%3) return
      const t=solo?0:i*step
      const d=solo?1.2:held?step*2.92:word==='rhythm-changes'?1.12:step*.84
      // The player divides simultaneous attacks by √count. Keep all
      // three upper plucks level even when the bass joins the first.
      const v=pattern && pick==null ? .45*(i%3?1:Math.SQRT2) : .64
      const p=hand?.[j], event={id:idFor(i,j,mark),midi,t,d,v,part:j}
      if (p) { event.s=p.s; event.f=p.f }
      // As in map/score.js, "1" and 1 select the same recorded string
      // but independent voices. A later grip may reuse the bass string.
      if (held) event.s=String(p?.s??0)
      events.push(event)
    })
  })
  return events
}
