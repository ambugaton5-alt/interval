import { sizes } from '../signs.js'
import { join, octave } from './edit.js'

export function role(c,i,home,changed) {
  const pc=c.notes[i]%12
  return changed?'colour':pc===c.read.root?'root':pc===home?'home':'tone'
}

// Keep held voices horizontal. One horizontal lane per pitch unless the
// hand moves as a unit or an edit would force two pieces to touch.
export function paper(g,P,K,{pair,seen,focus,selected,caption,home,term,edited}) {
  const [a,b]=pair, {from,gone}=join(a,b)
  const {pic,k}=g, {w,h}=pic, out=[], pieces=[], hits=[]
  const at=(x,y)=>[g.back(pic.x+x*w),g.up(pic.y+y*h)]
  const unit=Math.min(h/15,w/46), grow=k*sizes(k).k
  function type(id,x,y,text,size,span,tone='ink',serif=false) {
    const weight=serif?540:580
    const width=P.wide(text,weight+' 100px '+(serif?'FaceNews':'FaceSans')+', FaceAcc')/100
    out.push({id,t:'text',text,p:at(x,y),weight,tone:tone==='muted'?'ink':tone,a:tone==='muted'?.76:1,face:serif?'serif':undefined,
      size:Math.min(unit*size,w*span/width)/grow})
  }
  function line(id,x,y,u,v,hot=false,arrow=false) {
    out.push({id,t:'line',at:[at(x,y),at(u,v)],tone:hot?'colour':'ink',
      w:hot?'firm':'fine',a:hot?.94:.46,arrow})
  }
  const slide=!edited && ['chord-shape','barre-chord'].includes(term)
  const levels=[...new Set([...a.notes,...b.notes])].sort((m,n)=>m-n)
  const count=Math.max(a.notes.length,b.notes.length)
  const aligned=!slide && levels.length<=Math.max(6,count) &&
    pair.every(c=>new Set(c.notes).size===c.notes.length)
  const rows=aligned?levels.length:count
  const step=Math.min(.207,.64/Math.max(1,rows-1))
  const y=(c,i)=>.52+step*((rows-1)/2-(aligned?levels.indexOf(c.notes[i]):i))
  const x=(c,i)=>(c.slot?.715:.285)+(c.roll?(i-(c.notes.length-1)/2)*.019:0)
  const moved=i=>from[i]===null || a.notes[from[i]]!==b.notes[i]
  const focusGone=!selected && !edited && term==='shell-voicing'
  const radius=5.1*k/w
  for (const [i,j] of from.entries()) {
    const end=x(b,i)-radius, dest=y(b,i)
    const start=j===null?.445:x(a,j)+radius, source=j===null?dest:y(a,j)
    const hot=seen && moved(i) && (i===focus || !moved(focus))
    line('voice'+i,start,source,end,dest,hot,hot)
  }
  for (const i of gone) {
    const u=y(a,i)
    line('out'+i,x(a,i)+radius,u,.515,u,seen)
    line('stop'+i,.515,u-.023,.515,u+.023,seen)
  }
  for (const c of pair) {
    const second=c===b, X=second?.715:.285, conceal=second&&!seen
    const heading=conceal?'What do you hear?':c.read.name
    type('name'+c.slot,X,.075,heading,1.62,.32,'ink',true)
    hits.push({x:pic.x+X*w,y:pic.y+.075*h,w:.31*w,h:.13*h,index:20+c.slot,label:'Hear '+heading})
    const edge=second?.919:.081, pos=second?.84:.16
    if (!conceal) type('pos'+c.slot,edge,.075,c.hand?'String · fret':'No grip',.85,.147,'muted')
    for (const [i,n] of c.notes.entries()) {
      const id=c.slot*10+i,u=x(c,i),v=y(c,i)
      const isFocus=focusGone?!second&&gone.includes(i):second&&i===focus
      const change=seen&&(second?moved(i)&&(i===focus||!moved(focus)):focusGone&&gone.includes(i))
      const label=conceal?'?':c.read.labels[i]
      const name=label+octave(label,n)
      const ink=conceal?'tone':role(c,i,home,change)
      pieces.push(K.piece(id,at(u,v),ink,label,{solid:isFocus,midi:n}))
      if (!conceal) {
        type('note'+id,pos,v,name,1.06,.082,change?'colour':'ink',true)
        const p=c.hand?.[i]
        if (p) {
          const it=P.instrument()
          const open=p.f===Math.max(it.starts[p.s],it.capo)
          type('hand'+id,edge,v,(it.n-p.s)+' · '+(open?'open':p.f),.91,.117,open&&term==='open-chord'?'root':'muted')
        }
      }
      hits.push({x:pic.x+u*w,y:pic.y+v*h,w:Math.max(36,k*13),h:Math.min(step*h,k*13),
        label:(second?'Second':'First')+' chord, '+(conceal?'note '+(i+1):name),index:id})
    }
    if (seen && second && c.hand && c.style==='barre') {
      // One finger crosses even the strings stopped by a finger farther up.
      const low=Math.min(...c.hand.map(p=>p.f))
      const stops=c.hand.flatMap((p,i)=>p.f===low?[y(c,i)]:[])
      line('barre',.977,Math.min(...stops),.977,Math.max(...stops))
      stops.forEach((v,i)=>line('barre'+i,.96,v,.977,v))
    }
    type('caption'+c.slot,X,.933,conceal?'Second chord':c.caption,1,.16,'muted')
  }
  type('move',.5,.933,seen?caption:'Bass at the bottom',1.08,.25,'ink',true)
  return {pieces,out,hits}
}
