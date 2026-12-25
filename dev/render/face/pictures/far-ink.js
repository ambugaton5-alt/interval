import { sizes } from '../signs.js'
import { choices } from './far.js'
const NS = 'http://www.w3.org/2000/svg'
const colour = role => ({home:'home', change:'colour', aim:'root', tone:'second'})[role] || 'ink'
const shape = role => ({home:'home', change:'colour', aim:'root'})[role] || 'tone'

export function paper(g, P, K, id, p, focus, seen, options = null) {
  const {k,pic} = g, {x,y,w,h} = pic, out = [], pieces = [], hits = []
  const X = a => x+w*a, Y = b => y+h*b, point = (u,v) => [g.back(u),g.up(v)]
  const unit = Math.min(h/16,w/50), grow = sizes(k).k
  function text(tag,a,b,str,size,width,tone='ink',serif=false) {
    const weight=serif?500:600, font=serif?'FaceNews':'FaceSans'
    const span=P.wide(str,weight+' 100px '+font+', FaceAcc')/100
    out.push({id:tag,t:'text',text:str,p:point(X(a),Y(b)),weight,tone,face:serif?'serif':undefined,
      size:Math.min(size*unit,w*width/span)/(k*grow)})
  }
  function line(tag,x1,y1,x2,y2,tone,width='line',a=1) {
    out.push({id:tag,t:'line',at:[point(x1,y1),point(x2,y2)],tone,w:width,a})
  }
  if (!seen) {
    text('question',.5,.32,p.question,1.68,.89,'ink',true)
    // Keep every answer neutral on the opening plate.
    const optionInk = options ? 'ink' : 'home'
    options ??= choices(id,p)
    for (const [i,opt] of options.entries()) {
      const a=(i+.5)/options.length
      text('option'+i,a,.66,opt.text,1.53,.27,optionInk,true)
      line('rule'+i,X(a-.08),Y(.77),X(a+.08),Y(.77),optionInk,'hair',.65)
      hits.push({x:X(a),y:Y(.66),w:w*.285,h:h*.26,label:opt.text,index:i})
    }
    return {out,pieces,hits}
  }
  // Time keeps reading left to right even when the physical neck is mirrored.
  const radius = 5.15*k, isStop = (x,y) => p.pieces.some(q=>Math.hypot(x-q.x,y-q.y)<.0001)
  p.lines.forEach((l,i) => {
    const {x1,y1,x2,y2,role}=l
    const dx=X(x2)-X(x1), dy=Y(y2)-Y(y1), length=Math.hypot(dx,dy)
    const r1=isStop(x1,y1)?radius:0, r2=isStop(x2,y2)?radius:0
    if (length<=r1+r2) return
    const q=role==='quiet'
    line('line'+i,X(x1)+r1*dx/length,Y(y1)+r1*dy/length,X(x2)-r2*dx/length,Y(y2)-r2*dy/length,
      colour(role),q?'hair':role==='ink'?'line':'firm',q?.52:.92)
  })
  p.labels.forEach((l,i)=>{
    const title=l.role==='title'
    const neighbours=p.labels.filter(v=>v!==l&&Math.abs(v.y-l.y)<.085)
    const span=Math.min(2*l.x-.024,2*(1-l.x)-.024,...neighbours.map(v=>Math.abs(v.x-l.x)-.014))
    text('label'+i,l.x,l.y,l.text,title?1.25:.88,span,colour(l.role),title)
  })
  for(const q of p.pieces) {
    const x=X(q.x), y=Y(q.y)
    pieces.push(K.piece(q.id,point(x,y),shape(q.role),q.name,{solid:q.id===focus,midi:q.midi}))
    const d=Math.min(Math.max(32,12*k),...p.pieces.filter(r=>r!==q).map(r=>
      Math.max(Math.abs(x-X(r.x)),Math.abs(y-Y(r.y)))-1))
    hits.push({x,y,w:d,h:d,label:q.name+' · '+(q.id+1),index:q.id})
  }
  return {out,pieces,hits}
}

// SVG is only an accessible hit area. Everything visible goes to the press.
export function keys(svg,hits,act) {
  const active=document.activeElement, was=svg.contains(active)?active.getAttribute('data-index'):null
  svg.replaceChildren()
  for(const hit of hits) {
    // The stage leaves Space to a focused picture control marked data-i.
    const r=document.createElementNS(NS,'rect')
    for(const [key,value] of Object.entries({x:hit.x-hit.w/2,y:hit.y-hit.h/2,width:hit.w,height:hit.h,
      role:'button','aria-label':hit.label,'data-index':hit.index,'data-i':hit.index,tabindex:0,class:'hit'})) r.setAttribute(key,value)
    r.style.cursor='pointer'
    r.onclick=()=>act(hit.index)
    r.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();e.stopPropagation();act(hit.index)}}
    svg.append(r)
    if (was===String(hit.index)) r.focus({preventScroll:true})
  }
}

export function thumb(id,p) {
  // The Library miniature shows the shape, with no letters or solution.
  const lines=p.lines.map(l=>'<path d="M'+(l.x1*156+6)+' '+(l.y1*54+3)+'L'+(l.x2*156+6)+' '+(l.y2*54+3)+'" stroke="currentColor" stroke-width="1.2"/>')
  const dots=p.pieces.map(q=>'<circle cx="'+(q.x*156+6)+'" cy="'+(q.y*54+3)+'" r="3.1" fill="'+(q.role==='home'?'#5579cc':q.role==='change'?'#388665':'currentColor')+'"/>')
  return '<svg class="thumb" viewBox="0 0 168 60" aria-hidden="true">'+lines.join('')+dots.join('')+'</svg>'
}
