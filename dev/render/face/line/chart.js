// One sheet for the line, its chord tones and the beat ruler. Time runs
// left to right on both instruments. All y positions share one pitch scale.
import { breadth, sizes } from '../signs.js'

const clamp = (x, a, z) => Math.max(a, Math.min(z, x))
const near = (pc, midi) => midi + ((pc - midi % 12 + 18) % 12 - 6)

export function chart(g, {cols, at, tonic, ink='all', variant='line', win, now}) {
  const {k, pic:{x,y,w,h}} = g, drawn=[], loose=[]
  if (!cols.length) return {drawn,loose,spot:null,beatAt:()=>0,indexAt:()=>-1}
  const point = (X,Y) => [g.back(X),g.up(Y)]
  const steps = variant==='steps', scale = k*sizes(k).k
  const unit = Math.min(h/18,w/42), first=cols[0].a, last=cols.at(-1).z
  const line = (id, points, width='hair', a=.32, tone='ink') =>
    drawn.push({t:'line',id,at:points.map(([X,Y])=>point(X,Y)),w:width,tone,a})
  const text = (id,X,Y,value,size,width,weight,tone='ink',a=1,face='FaceSans') =>
    drawn.push({t:'text',id,p:point(X,Y),text:value,face,weight,tone,a,
      size:Math.min(size,width/breadth(value,1))/scale})

  // Preserve beat spacing except where a short split chord would lose its
  // caption. In that case leave each caption room, then share the remainder
  // in proportion to duration. Use the very same boundaries for dragging.
  const pad=unit*.72, left=x+pad, span=w-pad*2
  const shortest=Math.min(...cols.map(c=>c.z-c.a))
  const reserve=shortest*cols.length/(last-first)<.6 ? .55*span/cols.length : 0
  const stride=(span-reserve*cols.length)/(last-first)
  const edges=cols.map(({a},i)=>left+reserve*i+(a-first)*stride)
  edges.push(left+span)
  const indexAt=X=>clamp(edges.findLastIndex(b=>b<=X),0,cols.length-1)
  function beatAt(X) {
    const i=indexAt(X), {a,z}=cols[i]
    return a+(z-a)*clamp((X-edges[i])/(edges[i+1]-edges[i]),0,1-1e-9)
  }
  function time(b) {
    const i=Math.max(0,cols.findLastIndex(col=>col.a<=b)), {a,z}=cols[i]
    return edges[i]+(edges[i+1]-edges[i])*clamp((b-a)/(z-a),0,1)
  }

  // Chord symbols have no fixed octave. Set each member in the octave
  // nearest this finger. A unison and a semitone miss stay visibly distinct.
  const chords=cols.map(({c,p})=>c.tones.filter(t=>!t.guest).map(t=>({...t,midi:near(t.pc,p.midi)})))
  const pitches=cols.flatMap(({p},i)=>[p.midi,...chords[i].map(t=>t.midi)])
  const lo=Math.min(...pitches), hi=Math.max(...pitches), step=h*.51/Math.max(8,hi-lo)
  const height=midi=>y+h*.46+((hi+lo)/2-midi)*step
  const centers=cols.map(({p},i)=>[(edges[i]+edges[i+1])/2,height(p.midi)])
  const guide=[[left,centers[0][1]]]
  for (const [i,[X,Y]] of centers.entries()) {
    if (i && steps) guide.push([edges[i],centers[i-1][1]],[edges[i],Y])
    guide.push([X,Y])
  }
  guide.push([left+span,centers.at(-1)[1]])
  line('guide',guide,'bold',.96)
  const rail=y+.923*h
  line('rail',[[left,rail],[left+span,rail]],'fine',.6)
  for(let b=Math.ceil(first);b<last;b++)
    line('beat'+b,[[time(b),rail],[time(b),rail-.34*unit]],'fine',.65)
  if(win && win.z>first && win.a<last) {
    const a=time(win.a), z=time(win.z)
    line('loop',[[a,rail-.52*unit],[a,rail+.42*unit],[z,rail+.42*unit],[z,rail-.52*unit]],'bold',1)
  }
  if(now!=null && now>=first && now<last)
    drawn.push({t:'dot',id:'now',p:point(time(now),rail),r:.2*unit/k,tone:'ink'})

  for(const [i,{c,p,hit,number,note,name,changed}] of cols.entries()) {
    const [X,Y]=centers[i], width=edges[i+1]-edges[i], hot=i===at
    const pc=p.midi%12, moved=hot&&changed, tone=moved?'colour':pc===tonic?'home':pc===c.pc?'root':'ink'
    if(i)line('bar'+i,[[edges[i],y+.052*h],[edges[i],rail]],'hair',.21)
    text('chord'+i,X,y+.098*h,name,1.48*unit,.8*width,hot?680:510,'ink',1,'FaceNews')
    if(hot)line('active',[[X-.74*unit,y+.16*h],[X+.74*unit,y+.16*h]],'firm',1)
    text('number'+i,X,y+.814*h,number,1.16*unit,.8*width,hot?740:600,
      moved?'colour':pc===c.pc?'root':tone)

    const tones=chords[i].filter(t=>ink!=='home'||t.pc===tonic)
    const dx=Math.min(width*.18,Math.max(7*k,unit*1.16))
    if(steps&&tones.length>1) {
      const rows=tones.map(t=>height(t.midi))
      line('stack'+i,[[X-dx,Math.min(...rows)],[X-dx,Math.max(...rows)]],'fine',ink==='faint' ? .19 : .55)
    }
    for(const t of tones) {
      const ty=height(t.midi), home=t.pc===tonic, root=t.pc===c.pc
      const shade=home?'home':root?'root':'ink', a=ink==='faint'&&!home ? .21 : .94
      // A very close neighbour must stay clear of the raised piece, even
      // in a long descent. Shift it sideways, never up or down.
      const apart=steps||t.pc!==pc&&Math.abs(ty-Y)<6.8*k
      const tx=apart?X-dx:X
      drawn.push({t:'dot',id:'tone'+i+'.'+t.pc,p:point(tx,ty),tone:shade,a,
        r:Math.min(step*.21,unit*.19)/k,shape:home?1:root?2:0})
      if(steps)line('rung'+i+'.'+t.pc,[[tx,ty],[X+dx,ty]],'line',a*.68,shade)
      const size=Math.min(.84*unit,.93*step), room=width*.46-dx
      if(room>10&&t.pc!==pc)text('name'+i+'.'+t.pc,X+dx+room*.4,ty,t.name,size,room*.78,570,shade,a)
    }
    const pos=point(X,Y)
    drawn.push({t:'ring',id:'landing'+i,p:pos,kind:hit?'selected':'octave',
      r:hot?5.65:Math.min(4.3,unit*.59/k),tone})
    if(hot) {
      const label=note??c.tones.find(t=>t.pc===pc)?.name??number
      loose.push({s:15,f:i,p:pos,role:tone==='ink'?'tone':tone,solid:true,label,name:label,midi:p.midi})
    }
  }
  return {drawn,loose,spot:loose.length?{look:[{loose:at}]}:null,beatAt,indexAt}
}
