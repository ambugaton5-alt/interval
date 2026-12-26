import { sizes } from '../signs.js'
import { chordName, mod } from '../homes/index.js'

export const ink = (col,prev) => mod(col.p.midi)===col.c.root ? 'root' :
  prev?.p && col.p.midi!==prev.p.midi ? 'colour' : 'tone'

// Read from left to right with either hand. Height is sounding pitch,
// including the octave. Dots with no pitch stay on the middle line.
export function paper(g,P,K,line,focus,question,help) {
  const {k,pic:{x,y,w,h}}=g, unit=Math.min(h/16,w/46)
  const out=[], pieces=[], hits=[], span=w/line.length
  const mids=line.flatMap(({p})=>p?[p.midi]:[])
  const lo=Math.min(...mids), hi=Math.max(...mids), centre=(lo+hi)/2
  const px=(x,y)=>[g.back(x),g.up(y)]
  const width=(s,weight,face)=>P.wide(s,weight+' 100px '+face+', FaceAcc')/100
  const scale=k*sizes(k).k
  const label=(id,x,y,text,size,weight,tone='ink',face='FaceSans')=>{
    const fit=Math.min(unit*size,span*.84/width(text,weight,face))
    out.push({t:'text',id,p:px(x,y),text,size:fit/scale,face,weight,tone})
  }
  const stroke=(id,a,b,weight='hair',tone='ink',a0=.36)=>{
    out.push({t:'line',id,at:[px(...a),px(...b)],w:weight,tone,a:a0})
  }
  const gap=1.75*unit
  let prev=null
  line.forEach((col,i)=>{
    const {c,p}=col, X=x+(i+.5)*span, Y=y+h*(.31+(p?.midi!=null?(centre-p.midi)*.31/Math.max(2,hi-lo):0))
    const hot=i===focus, name=p && chordName(c,p.midi), side=X-span/2
    const tone=p?ink(col,line[i-1]):'tone', pen=tone==='tone'?'ink':tone
    if (i) stroke('seam'+i,[side,y+h*.58],[side,y+h*.91])
    if (p && prev) {
      const length=Math.hypot(X-prev.x,Y-prev.y), dx=(X-prev.x)*gap/length, dy=(Y-prev.y)*gap/length
      if (length>2*gap) stroke('join'+i,[prev.x+dx,prev.y+dy],[X-dx,Y-dy],
        'firm',prev.p.midi===p.midi?'ink':'colour',.92)
    }
    if (prev && i===question) out.push({t:'line',id:'next',w:'line',a:.47,
      at:[px(prev.x+gap,prev.y),px(X-gap,Y)],dash:[1.5,1.5]})
    if (p) label('n'+i,X,Y,name,1.82,hot?720:550,pen)
    else if (i===question) label('ask',X,Y,'?',2.5,500,'ink','FaceNews')
    else stroke('space'+i,[X-.6*unit,Y],[X+.6*unit,Y],'fine')
    if (question<0?hot:i===question) stroke('active'+i,[X-1.2*unit,y+h*.565],[X+1.2*unit,y+h*.565],'firm','ink',.95)
    label('chord'+i,X,y+h*.69,c.name,1.95,hot?650:500,'ink','FaceNews')
    if (help || p) {
      const names=c.tones.map(m=>chordName(c,m))
      const widths=names.map(n=>width(n,650,'FaceSans'))
      const total=widths.reduce((a,b)=>a+b)+.76*(names.length-1)
      const size=Math.min(unit*1.12,span*.89/total)
      if (size>=11) {
        let start=X-size*total/2
        names.forEach((n,j)=>{
          const a=start+size*widths[j]/2, b=y+h*.856, match=n===name
          // Lift the chord member that supplies the melody. Its name above
          // stays the same size as all the other notes in the line.
          if (match && hot && 6*k<size && n.length<=2) {
            pieces.push(K.piece(i,px(a,b),tone,name,{midi:p.midi}))
          } else {
            out.push({t:'text',id:'member'+i+'.'+j,text:n,p:px(a,b),size:size/scale,
              tone:match?pen:'ink',weight:match?740:500,a:match?1:.74})
            if (match) stroke('choice'+i,[start,b+.68*size],[start+widths[j]*size,b+.68*size],'line',pen,.92)
          }
          start+=size*(widths[j]+.76)
        })
      }
    }
    hits.push({index:i,label:'Hear '+(p?name+' over ':'')+c.name+', '+(i+1),
      x:X,y:y+h/2,w:span-.5,h:h*.94})
    prev=p?{x:X,y:Y,p}:null
  })
  return {out,pieces,hits}
}
