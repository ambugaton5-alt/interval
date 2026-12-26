function geometry() {
  const s = window.stage || window.ink, g = s?.M?.idea, b = s?.board?.cur ?? window.face?.cur;
  const px = b?.ppm / devicePixelRatio, c = document.createElement('canvas').getContext('2d');
  const screen = [0,0,innerWidth,innerHeight], round = n => Math.round(n*10)/10;
  const bounds = r => [r.left,r.top,r.right,r.bottom], rect = r => [r.x,r.y,r.x+r.w,r.y+r.h];
  const pic = g && !s.ex?.bare ? rect(g.pic) : null, neck = g ? rect(g.neck) : screen;
  const outside = (a,r) => Math.max(r[0]-a[0],r[1]-a[1],a[2]-r[2],a[3]-r[3]);
  const rows=[], missing=[], requested = b?.scene?.drawn ?? (g ? s.ex?.drawn?.(g) : null) ?? [];
  function add(source,text,cap,box,area,tone,id) {
    const over = Math.max(0, outside(box,screen), outside(box,area));
    rows.push({source,text,cap:round(cap),small:cap<18,box:box.map(round),clip:round(over),tone,id});
  }
  // Renderer primitives after compose has moved or dropped labels. Same 500px reference as board.line.
  for (const m of b?.list || []) {
    if (m.plan === 0) continue;
    for (const p of m.prims) {
      if (p.k !== 'type' || !p.text || p.hidden || p.a===0) continue;
      const [x,y] = p.p.map((v,i)=>(v-b.view[i])*px), k = p.size*px/500;
      c.font = (p.weight||600)+' 500px '+(p.face||'FaceSans')+', FaceAcc';
      const e=c.measureText('E'), a=c.measureText(p.text), w=(a.actualBoundingBoxLeft+a.actualBoundingBoxRight)*k/2;
      const z=/^[A-G0-9]$/.test(p.text)?a:e, baseline=y+(z.actualBoundingBoxAscent-z.actualBoundingBoxDescent)*k/2;
      const box=[x-w,baseline-a.actualBoundingBoxAscent*k,x+w,baseline+a.actualBoundingBoxDescent*k];
      const own = requested.includes(m.item);
      const area = pic && outside(box,pic)<outside(box,neck) ? pic : neck;
      if (own || (x>=area[0] && x<=area[2] && y>=area[1] && y<=area[3]))
        add(own?'drawn':'neck',p.text,(e.actualBoundingBoxAscent+e.actualBoundingBoxDescent)*k,box,area,m.tone,m.item?.id);
    }
  }
  for (const a of requested) if (a.text && !a.blank &&
    !b?.list?.some(m=>m.item===a && m.prims.some(p=>p.k==='type' && p.text===String(a.text))))
    missing.push({id:a.id,text:a.text});
  const walk=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);
  for(let t; (t=walk.nextNode());) {
    const el=t.parentElement, text=t.data.trim();
    if(!el || !text || el.closest('script,style,option,title,defs,.sr,[hidden]') ||
       !el.checkVisibility({opacityProperty:true,visibilityProperty:true})) continue;
    const css=getComputedStyle(el), svg=!!el.closest('#pic'), area=svg && pic ? [...pic] : [...screen];
    if(svg && (css.fill==='none' || css.fillOpacity==='0')) continue;
    for(let p=el;p && p!==document.body;p=p.parentElement) {
      const cs=getComputedStyle(p), r=bounds(p.getBoundingClientRect());
      for(const [axis,i] of [['overflowX',0],['overflowY',1]]) if(cs[axis]!=='visible') {
        area[i]=Math.max(area[i],r[i]); area[i+2]=Math.min(area[i+2],r[i+2]);
      }
    }
    c.font=css.fontStyle+' '+css.fontWeight+' 500px '+css.fontFamily;
    const e=c.measureText('E'), cap=(e.actualBoundingBoxAscent+e.actualBoundingBoxDescent)*parseFloat(css.fontSize)/500;
    const range=document.createRange(); range.selectNodeContents(t);
    for(const r of range.getClientRects()) {
      if(r.width<1 || r.height<1 || (!svg && (r.bottom<=area[1] || r.top>=area[3] || r.right<=area[0] || r.left>=area[2]))) continue;
      add(svg?'svg':'css',text.slice(0,96),cap,bounds(r),area,svg?css.fill:css.color,el.closest('[id]')?.id);
    }
  }
  return {renderer:document.body.dataset.ready,theme:(b?.night??s?.state?.night)?'night':'day',
    viewport:screen.slice(2),pic,neck,px:round(px),missing,rows};
}
