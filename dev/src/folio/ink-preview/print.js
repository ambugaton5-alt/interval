// Included inside 19-fw-script, next to Board. Only this surface uses the new
// records. The SVG remains the geometry used for picking, the page and export.
const guideInk = [
  INK_SEL,
  ':is(.fb-fb2-layer,.fb-calliper-layer,.udf-l-links,.udf-l-barres,.udf-l-hulls,.udf-l-lanes,.udf-l-steps,.udf-l-cursor) :is(line,rect,circle,ellipse,path,polygon,polyline,text)',
  '.udf-n:not(.m-was) > .udf-n-ring > :is(circle,path)',
  '.fb-bend-lock'
].join(',');

function sheetGeometry(el,cs) {
  const n = attr => +el.getAttribute(attr) || 0;
  switch(el.localName) {
    case 'text':
      if (el.childElementCount || !el.textContent || el.hasAttribute('dy') || el.hasAttribute('dx')) return;
      return [n('x'),n('y'),el.textContent];
    case 'path': {
      const d = el.getAttribute('d');
      if (d?.trim()) return [d];
      break;
    }
    case 'polygon': case 'polyline':
      if (el.points.numberOfItems >= 2) return Array.from(el.points,p=>[p.x,p.y]);
      break;
    case 'line': return ['x1','y1','x2','y2'].map(n);
    case 'circle': case 'ellipse': {
      const r = parseFloat(cs.r) || n('r');
      const rx = el.localName === 'circle' ? r : n('rx'), ry = el.localName === 'circle' ? r : n('ry');
      if(rx>0 && ry>0) return [n('cx'),n('cy'),rx,ry];
      break;
    }
    case 'rect': {
      const w=n('width'), h=n('height');
      if(w<=0 || h<=0) break;
      const rx=el.classList.contains('udf-nutp') ? Math.min(w,h)*.44 : n('rx') || n('ry');
      return [n('x'),n('y'),w,h,Math.min(rx,w/2),Math.min(n('ry')||rx,h/2)];
    }
  }
}

function sheetRecords(s) {
  const entries = [], nodes = [], parents = new Map();
  // Skip unsupported masks and complex paints. They keep their vector source
  // until they have a faithful printer. Never infer visibility from a CTM.
  function opacity(el) {
    if(parents.has(el)) return parents.get(el);
    const cs = getComputedStyle(el);
    const value = cs.display==='none' || cs.visibility!=='visible' || cs.clipPath!=='none' || cs.maskImage!=='none'
      ? 0 : Number(cs.opacity) * (el===s.svg ? 1 : opacity(el.parentElement));
    parents.set(el,value);
    return value;
  }
  const area=s.area.getBoundingClientRect();
  for (const el of s.svg.querySelectorAll(guideInk)) {
    const alpha=opacity(el);
    if(!alpha || el.closest('defs')) continue;
    const c=getComputedStyle(el);
    const kind=el.localName;
    const fill=kind==='line' ? 'none' : c.fill;
    if([fill,c.stroke].some(p=>p.startsWith('url(')) ||
       [c.markerStart,c.markerMid,c.markerEnd].some(p=>p && p!=='none')) continue;
    const fa=fill==='none'?0:alpha*Number(c.fillOpacity);
    const width=parseFloat(c.strokeWidth);
    const sa=c.stroke==='none'||!width?0:alpha*Number(c.strokeOpacity);
    if(!fa && !sa) continue;
    const shape=sheetGeometry(el,c);
    if(!shape) continue;
    // Relationship ink stays on the printed cell while the piece lifts and bends.
    const card=el.parentNode.classList.contains('udf-n-ring') && el.closest('.udf-n');
    const m=card?.__xy ? card.parentNode.getScreenCTM()?.translate(card.__xy.x,card.__xy.y) : el.getScreenCTM();
    if(!m || !(m.a*m.d-m.b*m.c)) continue;
    const xf=[m.a,m.b,m.c,m.d,m.e-area.left,m.f-area.top];
    const string=el.classList.contains('udf-string');
    const item={kind,shape,xf,fill,fa,rule:c.fillRule,string};
    if(sa) Object.assign(item,{sa,stroke:c.stroke,width,
      dash:c.strokeDasharray==='none'?[]:c.strokeDasharray.split(/[ ,]+/).map(parseFloat),
      offset:parseFloat(c.strokeDashoffset)||0,cap:string?'round':c.strokeLinecap,
      join:c.strokeLinejoin,limit:Number(c.strokeMiterlimit),first:c.paintOrder.startsWith('stroke')});
    if(kind==='text') for(const k of ['fontStyle','fontWeight','fontSize','fontFamily','textAnchor','letterSpacing','dominantBaseline']) item[k]=c[k];
    nodes.push(el);
    entries.push(item);
  }
  s.sheetInk={entries,nodes};
  return JSON.stringify(entries);
}
function inkOutline({kind,shape}) {
  if(kind==='path') return new Path2D(shape[0]);
  const p=new Path2D();
  switch(kind) {
    case 'line': p.moveTo(shape[0],shape[1]); p.lineTo(shape[2],shape[3]); break;
    case 'circle': case 'ellipse': p.ellipse(...shape,0,0,Math.PI*2); break;
    case 'rect': {
      const [x,y,w,h,rx,ry]=shape;
      p.roundRect(x,y,w,h,{x:rx,y:ry});
      break;
    }
    case 'polyline': case 'polygon':
      p.moveTo(...shape[0]);
      for(let i=1;i<shape.length;i++) p.lineTo(...shape[i]);
      if(kind==='polygon') p.closePath();
  }
  return p;
}
function layInk(x,dpr,r) {
  const [a,b,c,d,e,f]=r.xf;
  x.setTransform(a*dpr,b*dpr,c*dpr,d*dpr,e*dpr,f*dpr);
  const text=r.kind==='text', p=text?null:inkOutline(r);
  const [u,v,w,h]=r.shape;
  if(text){
    typeOf(x,r);
    if(['central','middle'].includes(r.dominantBaseline)) x.textBaseline='middle';
  }
  function stroke(){
    if(!r.sa) return;
    x.globalAlpha=r.sa;
    x.strokeStyle=r.stroke;
    x.lineWidth=r.width;
    x.lineJoin=r.join; x.lineCap=r.cap; x.miterLimit=r.limit;
    x.setLineDash(r.dash); x.lineDashOffset=r.offset;
    if(r.string) {
      const length=Math.hypot(w-u,h-v), rgb=length>28 && parseColor(r.stroke);
      if(rgb) {
        const g=x.createLinearGradient(u,v,w,h), t=Math.min(.055,6.5/length);
        const end='rgba('+rgb.slice(0,3).join(',')+',.10)';
        g.addColorStop(0,end); g.addColorStop(t,r.stroke);
        g.addColorStop(1-t,r.stroke); g.addColorStop(1,end);
        x.strokeStyle=g;
      }
    }
    if(text) x.strokeText(w,u,v); else x.stroke(p);
  }
  if(r.first) stroke();
  if(r.fa) {
    x.globalAlpha=r.fa;
    x.fillStyle=r.fill;
    if(text) x.fillText(w,u,v); else x.fill(p,r.rule);
  }
  if(!r.first) stroke();
}

function printSheet(s,x,dpr) {
  const start=performance.now();
  const {entries}=s.sheetInk;
  const drawn=[];
  for(let i=0;i<entries.length;i++){
    x.save();
    try {layInk(x,dpr,entries[i]); drawn.push(i)}
    catch(err){console.warn('[interval lit] ink:',entries[i].kind,err.message)}
    finally{x.restore()}
  }
  s.printedIndices=drawn;
  s.inkMs=performance.now()-start;
  return drawn.length;
}

// Only transfer ownership after upload. A fresh SVG with identical paint
// reuses the same texture but must still acquire the current set of leaves.
function commitSheet(s) {
  const current=new Set(s.printedIndices.map(i=>s.sheetInk.nodes[i]));
  for(const el of s.svg.querySelectorAll('[data-sheet-ink]')) if(!current.has(el)) el.removeAttribute('data-sheet-ink');
  for(const el of current) if(!el.hasAttribute('data-sheet-ink')) el.setAttribute('data-sheet-ink','');
}
