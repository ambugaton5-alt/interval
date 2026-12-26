import { sizes } from '../signs.js'
import { measure } from './spell.js'
import { marks } from './marks.js'
const title=s=>s[0].toUpperCase()+s.slice(1)

export function paper(g,P,K,view) {
  const {q,seen,limit,lower,prior,shape,role}=view
  const {pic,k}=g, {w,h}=pic, out=[], pieces=[], hits=[]
  const unit=Math.min(h/12,w/41), grow=k*sizes(k).k
  const at=(x,y)=>[g.back(pic.x+x*w),g.up(pic.y+y*h)]
  function type(id,x,y,text,size,span,tone='ink',serif=false,a=1) {
    const weight=serif?540:570
    const width=P.wide(text,weight+' 100px '+(serif?'FaceNews':'FaceSans')+', FaceAcc')/100
    out.push({id,t:'text',text,p:at(x,y),weight,tone,face:serif?'serif':undefined,
      size:Math.min(unit*size,w*span/width)/grow,a})
  }
  function line(id,x,y,u,v,tone='ink',a=1,pen='line') {
    out.push({id,t:'line',at:[at(x,y),at(u,v)],tone,w:pen,a})
  }
  const dx=.852/limit, x=i=>.074+i*dx, middle=.505
  const stop=q.steps, end=x(stop)
  const label=seen?title(q.name):'From '+q.first+' up to …'
  type('name',.5,.117,label,1.6,.79,'ink',true)
  if (stop<limit) line('remaining',end,middle,x(limit),middle,'ink',.35,'fine')
  if (stop) line('span',x(0),middle,end,middle,'ink',.93,'firm')
  for (let i=0;i<=limit;i++) {
    const focus=i===stop, hot=focus&&seen, inside=i<=stop
    const tall=i%12===0?.074:.04, tone=hot?'colour':'ink'
    if (!focus && i) line('fret'+i,x(i),middle-tall,x(i),middle+tall,'ink',inside?.85:.36)
    if (seen || !i) type('step'+i,x(i),.677,String(i),hot?1.1:.88,dx*.86,tone,false,inside?1:.58)
    hits.push({x:pic.x+x(i)*w,y:pic.y+middle*h,w:dx*w,h:h*.43,index:i,
      label:!i?'Hear the starting note':seen?i+' half steps':'Listen here'})
  }
  if (seen && !stop) type('unison',.5,.319,q.first+' = '+q.last,1.16,.78,'ink',true)
  if (seen && stop) {
    marks(q).forEach(({pos,letter},i)=>{
      const last=i===q.number-1
      type('letter'+i,x(pos),.319,letter,last||!i?1.16:1,dx*.94,
        last?'colour':!i?role:'ink',true)
    })
  }
  if (stop) pieces.push(K.piece(0,at(x(0),middle),role,q.first,{solid:false,midi:lower}))
  pieces.push(K.piece(1,at(end,middle),seen?(stop?'colour':role):'tone',seen?q.last:'?',{solid:true,midi:lower+stop}))
  let left=q.number+(q.number===1?' letter':' letters')
  let right=q.steps+(q.steps===1?' half step':' half steps')
  if (prior) {
    const before=measure(prior.q.first,9-q.number,12-q.steps)
    left=before.number+' + '+q.number+' = 9 letters'
    right=before.steps+' + '+q.steps+' = 12 half steps'
  }
  if (shape) {
    const [a,b]=shape.notes, strings=P.instrument().n
    left='Strings '+(strings-a.s)+' and '+(strings-b.s)
    right=shape.gap+(shape.shift<0?' − ':' + ')+Math.abs(shape.shift)+' = '+q.steps+' half steps'
  }
  if (seen) {
    type('letters',.268,.868,left,1.14,.414,'ink',true)
    type('steps',.732,.868,right,1.14,.414,'ink',true)
    line('divide',.5,.818,.5,.917,'ink',.5,'fine')
  } else type('cue',.5,.868,'Count the letters. Count the moves.',1.12,.82,'ink',true)
  return {out,pieces,hits,nearest:clientX=>Math.min(limit,Math.max(0,Math.round(((clientX-pic.x)/w-x(0))/dx)))}
}
