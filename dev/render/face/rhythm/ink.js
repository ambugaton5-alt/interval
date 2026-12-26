// The chart and the completed rounds share one coordinate system with the pick.
// A round is written only when the player has finished it.
import { breadth, sizes } from '../signs.js'
import { pushes, plays } from './hand.js'
import { reading, meant } from './mine.js'

export function print(g, R, pieces, {doc, bare, showPulls, strokes, start, seconds,
  amplitude, rowCount, marks, inked, discussed, period, prompt, call}) {
  const {k,u}=g, {M,x,x0,w}=R, r=4.75*k, cy=R.top-2.05*u, out=[]
  const point=(a,b)=>[g.back(a),g.up(b)]
  const z=sizes(k),px=k*z.k
  // On a wide chart give the small print the neck's reading size. The margin
  // for long part names and the spaces between close counts stay fixed.
  const small=Math.max(1.02,Math.min(k*z.seen(u/k),w/80)/u)
  const fit=(label,room)=>Math.max(1.02,Math.min(small,room/breadth(label,u)))
  function text(id,a,b,label,em,weight,props={}) {
    out.push({t:'text',id,p:point(a,b),text:label,size:em*u/px,weight,tone:'ink',...props})
  }
  function line(id,points,width,alpha=1,props={}) {
    out.push({t:'line',id,at:points.map(([a,b])=>point(a,b)),w:width,a:alpha,tone:'ink',...props})
  }
  function dot(id,a,b,rad,alpha=1) {
    out.push({t:'dot',id,p:point(a,b),r:rad*u/k,tone:'ink',a:alpha})
  }
  const left=x0-r-.9*u
  const part=(id,y,name,alpha=1)=>text(id,left,y,name,fit(name,left-(g.pic?.x??0)-.3*u),600,{align:'right',a:alpha})
  let beat=0
  for(const n of M.groups) {
    const a=x(beat/M.beats),z=x((beat+n)/M.beats)-.45*u
    line('group'+beat,[[a,cy+1.55*u],[a,cy+1.05*u],[z,cy+1.05*u]],'hair',.58)
    beat+=n
  }
  const barBeats = doc.meter.barBeats ?? doc.meter.beats
  for(let b=barBeats-(doc.meter.countFrom || 0),j=1;b<M.beats;b+=barBeats,j++) {
    const a=x(b/M.beats)-Math.min(r+.6*u,w/M.beats*.24)
    line('bar'+j,[[a,cy+.9*u],[a,R.end]],'line')
  }
  const gap=w*(M.counts.length>1 ? M.counts[1].x-M.counts[0].x : 1)
  for(const c of M.counts) {
    const whole=c.beat%1===0
    if(whole || gap>=1.1*u)text('count'+c.beat,x(c.x),cy,c.text,whole?1.42:fit(c.text,gap*.85),whole?650:500,{a:whole?1:.72})
  }
  const clicks=M.strum && M.click ? M.click.slots.filter(plays) : []
  if(clicks.length!==M.beats || clicks.some(c=>c.beat%1))
    for(const c of clicks)dot('click'+c.beat,x(c.x),cy-1.25*u,c.kind==='Accent'?.26:.17)
  if(M.strum && showPulls)for(const p of pushes(M.strum.slots,doc.meter,doc.bars)) {
    const a=x(p.from.x),z=p.over?x(1):x(p.to/M.beats),y=cy-1.05*u,h=1.25*u
    line('early'+p.from.x,[[z-.2*u,y],[z-(z-a)*.2,y-h],[a+(z-a)*.2,y-h],[a+.15*u,y]],
      .13*u/k,1,{tone:'colour',smooth:true,arrow:true})
  }
  if(M.strum) {
    const y=R.line,hits=pieces.filter(q=>q.strum)
    part('strumming',y,M.strum.name)
    // A break at an unplayed crossing separates a silent swing from a stroke.
    const holes=M.cross.map(c=>[x(c.x/M.beats),c.slot&&hits.length ? r+1 : 1.55*k])
    function strings(id,begin,end,alpha) {
      for(let i=0;i<6;i++) {
        const Y=y+(i-2.5)*.62*k, at=[]
        let a=begin
        for(const [cx,radius] of holes) {
          const cut=Math.sqrt(Math.max(0,radius**2-(Y-y)**2))
          const z=Math.min(cx-cut,end)
          if(z>a)at.push([point(a,Y),point(z,Y)])
          a=Math.max(a,cx+cut)
          if(a>=end)break
        }
        if(a<end)at.push([point(a,Y),point(end,Y)])
        if(at.length)out.push({t:'lines',id:id+'-'+i,at,w:.2-i*.022,tone:'ink',a:alpha})
      }
    }
    strings('string',x0-r*.4,x0+w,.34)
    if(hits.length)for(const {n} of strokes) {
      const e=n[0]
      if(e.mute)continue
      const a=x((e.t/seconds+start)/M.beats), z=x(Math.min(1,((e.t+e.duration)/seconds+start)/M.beats))
      strings('ring'+e.t,a,Math.max(a+r,z-.25*u),.85)
    }
    // The same cubic as the hand drawing. Its ends are under the clay.
    if(M.cross.length)for(const c of [{...M.cross.at(-1),x:M.cross.at(-1).x-M.beats},...M.cross]) {
      const a=c.x,z=a+c.gap,h=.4244*c.gap, Y=y+c.dir*c.up*amplitude*k*4/3
      if(z<=0 || a>=M.beats)continue
      const X=v=>Math.max(x0-r*.1-w*.02,Math.min(x0+w,x(v/M.beats)))
      line('swing'+a,[[X(a),y],[X(a+h),Y],[X(z-h),Y],[X(z),y]],.24,.74,{smooth:true})
    }
    let was=''
    for(const [i,q] of M.strum.slots.entries()) {
      const ch=q.hit?.marks?.find(s=>s.startsWith('chord:'))
      if(ch&&!bare&&ch.slice(6)!==was) {
        was=ch.slice(6)
        text('chord'+i,x(q.x),cy+2.75*u,was,1.5,500,{face:'serif'})
      }
      if(q.hit?.marks?.includes('pickup')&&!M.strum.slots[i-1]?.hit?.marks?.includes('pickup'))
        text('pickup'+i,x(q.x),y+r+u,'Pickup',1.5,500,{face:'serif'})
    }
  }
  for(const [i,l] of M.rest.entries()) {
    const y=R.y(i),id='lane'+i+'-'
    part(id+'name',y,l.name)
    let a=x0-r*.2
    for(const q of pieces.filter(q=>q.l===l).sort((a,b)=>a.x-b.x)) {
      if(q.x-r-a>1)line(id+q.s.x,[[a,y],[q.x-r,y]],'hair',.55)
      a=q.x+r
    }
    if(a<x0+w)line(id+'end',[[a,y],[x0+w,y]],'hair',.55)
    if(l.voice!=='click')for(const q of l.slots)if(!q.hit)dot(id+'rest'+q.x,x(q.x),y,.15,.65)
  }
  const h=R.rowH,middle=R.mine+rowCount*h*.5
  part('player',middle,'You',.74)
  const have=[...new Set(marks.filter(m=>m.round<=inked&&m.round>=0).map(m=>m.round))].slice(-rowCount).reverse()
  if(!have.length) {
    // The full instruction is wider than one cell of the press. Keep the
    // sentences on one line, using the same advance as left-aligned ink.
    const em=call?1.9:small,parts=call?[prompt]:prompt.split(/(?<=\.) /)
    let left=x0
    for(const [i,part] of parts.entries()) {
      text(i?'prompt'+i:'prompt',left,middle,part,em,call?500:450,{face:call?'serif':undefined,align:'left',a:call?1:.76})
      left+=breadth(part+' ',em*u)
    }
    return out
  }
  const beats=M.places.map(s=>s.x*M.beats)
  const lag=marks.length>5 ? reading(marks,beats,M.beats,period).lag/1000/period : 0
  for(const b of beats) {
    const a=x(b/M.beats)
    line('guide'+b,[[a,R.mine-.2*u],[a,R.mine+rowCount*h]],'hair',.23)
  }
  for(const [j,m] of marks.entries()) {
    const i=have.indexOf(m.round)
    if(i<0)continue
    let b=m.b-lag
    if(b<-.4)b+=M.beats
    const a=x(b/M.beats),y=R.mine+i*h,on=discussed<0||meant(b,beats,M.beats,.45)?.i===discussed
    line('tap'+j,[[a,y],[a,y+h*.74]],(on&&discussed>=0?.2:.13)*u/k,(1-i*.12)*(on?1:.42))
  }
  return out
}
