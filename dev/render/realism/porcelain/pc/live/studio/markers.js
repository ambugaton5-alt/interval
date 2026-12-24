// Board.measure owns the die geometry, label, accidental and secondary
// inscription. Its onPaper selector already prints quiet dots, ghosts and
// available notes. Only a sounding copy of those marks reaches this pass.
function studioMarkers(pc,overhead){
  'use strict';
  const regular=0,shell=1,comparison=2,bisque=3,mapped=4,split=5,outline=6,target=7;
  const shape=new Map([[1,0],[0,1],[2,2],[1.25,3]]);
  const cache=new WeakMap();
  const subjects=new WeakMap();
  const triple=([r,g,b])=>[r/255,g/255,b/255];
  function eligible(s){
    if(!s.host?.isConnected||!(s.grip||s.svg?.matches('svg.udf-neck'))||
        s.host.closest('[hidden],[data-question],.iv-ln-fig-predict'))return false;
    if(s.jam)return !!s.host.closest('.iv-jam-neck');
    const place=s.host.closest('.iv-place-fretboard');
    if(s.host.__udf?.scene?.question)return false;
    if(!place)return !!pc.production;
    // A replacement scene or a new measurement can change whether this
    // tool contains a hidden answer. Never cache the question itself.
    const known=subjects.get(s),scene=s.host.__udf?.scene;
    if(known&&known.scene===scene&&known.marks===s.marks&&known.sheet===s.sheetInk)return true;
    if(place.querySelector('.iv-ln-predict,.iv-ig-guess:not(.is-ok,.is-miss)'))return false;
    subjects.set(s,{scene,marks:s.marks,sheet:s.sheetInk});
    return true;
  }
  function supported(s,k){
    return !!s.sheetInk && shape.has(k.type) && k.M>0 && !k.el?.__n?.hidden &&
      s.clay.selected.has(k) && s.clay.positions?.has(k);
  }
  function material(k,base,role,has){
    if(has('fw-visit'))return bisque;
    if(has('k-target'))return target;
    if(k.splitInk)return split;
    // A second-set square or diamond retains its silhouette and the
    // authored comparison rule. Its shape alone does not imply a fill.
    if(has('p-b')||role==='other')return comparison;
    if(has('is-small')||role==='rest')return shell;
    if(has('is-mini')||has('k-ghost')||has('is-dim')||has('fb-ghost-under-triad'))return comparison;
    if(has('is-open')||has('is-available')||has('k-chromatic')||has('fb-custom-off')||has('fb-live-twin')||
        has('t-pn')&&!has('k-tonic')||!k.glass&&k.el)return outline;
    if(base.id===9)return mapped;
    // A first-set distinguishing hexagon is filled. A shared note keeps
    // its normal tone or home face. The separate rules remain on paper.
    if(has('p-a')||has('p-ab'))return regular;
    if(base.id===8)return base.band?comparison:shell;
    return regular;
  }
  function paint(s,k){
    // The measurement pass supplies fresh mark objects after label, guide,
    // or palette changes. Never resolve CSS or rebuild a colour per frame.
    const previous=cache.get(k);
    if(previous && previous.night===s.night)return previous;
    const base=s.clay.selected.get(k);
    const has=name=>!!k.el?.classList.contains(name);
    const type=shape.get(k.type);
    const role=has('fw-visit')?'visit':has('k-target')?'target':
      globalThis.IntervalMarks?.roleOf(k.el?.__n) || 'tone';
    // At night ordinary stops use the warm ivory glaze and dark charcoal inlay
    // across both fretboards and chord charts. Leave open rings and coloured dies
    // on their own materials, even when a barre contact has no engraved numeral.
    const stock=material(k,base,role,has);
    const nightIvory=s.night && type===0 && stock===regular;
    const kind=nightIvory ? mapped : stock;
    const mini=has('is-mini')||has('is-small');
    const paper=s.night?[46,43,39]:[250,247,240];
    const text=s.night?[225,219,208]:[37,34,31];
    const contrasting=type===0&&s.night?[30,26,23]:[255,246,233];
    const rgb=triple(nightIvory && (!k.fill || k.fill[0]<140) ? [232,224,208] : (k.fill||paper));
    const ink=triple(nightIvory ? [26,22,19] : (k.ink||(kind===regular?contrasting:text)));
    const edge=k.skc||base.edge||k.ink||text;
    const other=triple(k.splitInk||edge);
    const axis=k.splitInk?k.splitAxis:0;
    const width=Math.min(.35,Math.max(.055,(k.sw||1.5)/k.M));
    let lamp=base.lamp,secondLamp;
    if(overhead&&((kind===regular&&type===0)||kind===bisque))lamp=[1,.997,.985];
    if(kind===split){
      // Match mappedPaint's linear transmittance on both halves. Crown
      // samples them at the optical exit. Older plates need one mean.
      const dye=other.map(x=>Math.pow(x,2.2));
      const peak=Math.max(.025,...dye);
      if(pc.crown)secondLamp=[...dye.map(x=>.14+.86*x/peak),axis];
      else lamp=lamp.map((x,i)=>(x+.14+.86*dye[i]/peak)*.5);
    }
    const result={...base,type,kind,rgb,other,ink,axis,mini,width,lamp,secondLamp,role,night:s.night};
    cache.set(k,result);
    return result;
  }
  function engraving(el,c,alpha,opacity){
    if (el.matches('.udf-n-label,.udf-n-sub') &&
        el.childElementCount && el.getStartPositionOfChar) {
      try {
        const parts=[];
        let n=0;
        for (const span of el.childNodes) {
          if (span.localName!=='tspan' || span.childElementCount || opacity(span)!==alpha ||
              span.hasAttribute('rotate') || span.getAttribute('aria-hidden')==='true') break;
          const sc=getComputedStyle(span);
          if (sc.fill!==c.fill || sc.fillOpacity!==c.fillOpacity || sc.stroke!==c.stroke) break;
          const font=[sc.fontStyle,sc.fontWeight,sc.fontSize,sc.fontFamily].join(' ');
          for (const ch of span.textContent) {
            const pos=el.getStartPositionOfChar(n);
            parts.push([ch,pos.x,pos.y,font]); n+=ch.length;
          }
        }
        if (parts.length && n===el.getNumberOfChars()) {
          return parts;
        }
      } catch {} // The browser can defer text layout during a font swap.
    }
  }
  function record(el,item,glyphs){
    // Sign the roles with each record. Outgoing impressions often outlive
    // their source element, and a recycled group may now mean another grip.
    const group=el.parentNode;
    item.die=el.getAttribute('class')||'';
    if (glyphs) item.glyphs=glyphs;
    if (group.classList.contains('udf-n-ring')) item.die+=' ring';
    if (group.classList.contains('udf-ribbon') && group.classList.contains('is-active')) item.die+=' active';
    if (group.classList.contains('udf-link')) {
      item.die+=' '+group.getAttribute('class');
      if (group.__inkSpan && el.matches('.udf-link-a,.udf-link-b')) {
        const [a,b]=group.__inkSpan;
        const dx=b.x-a.x,dy=b.y-a.y,length=Math.hypot(dx,dy);
        if (length>0) {
          // Exact pitches get two separate impressions with open space
          // between them, so crossing strings survive the centre of a pair.
          const q=group.classList.contains('k-unison') ?
            (el.classList.contains('udf-link-a') ? 2.225 : -2.225)/length : 0;
          const point=p=>(p.x-dy*q)+','+(p.y+dx*q);
          item.shape=['M'+point(a)+'L'+point(b)];
          item.span=length;
        }
      }
    }
  }
  function legend(s,shown) {
    const {Afterlight,Studio}=window.IntervalFolio.afterlight;
    if (shown && s.jam) Studio.cast(null,null,s,s.unit,s.night);
    if (shown && s.clayMarks === s.marks && s.pcNight === s.night) return;
    if (!shown && !s.clayMarks) return;
    const drawn = new Set(shown ? s.marks.map(k=>k.el) : []);
    for (const k of s.clayMarks || []) if (k.el && !drawn.has(k.el)) {
      k.el.classList.remove('fo-lit');
      k.el.removeAttribute('data-glaze');
    }
    s.clayMarks = shown ? s.marks : null;
    s.clayDrawn = shown ? new Set(s.marks) : null;
    s.pcNight = s.night;
    for (const el of drawn) if (el && !el.classList.contains('fo-lit')) el.classList.add('fo-lit');
    s.host.toggleAttribute('data-room',shown);
    Afterlight.legend(s,shown);
  }
  return {...pc,eligible,supported,paint,engraving,record,legend};
}
