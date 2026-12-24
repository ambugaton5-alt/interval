// Measured necks only. Leave empty positions, targets and scale dots as ink.
const Porcelain = (() => {
  const material = /*@@MATERIAL@@*/null;
  const enabled = new URLSearchParams(location.search).get('markers') === 'porcelain';
  const neck = s => s.host.matches('.udf-board') && s.svg?.matches('svg.udf-neck');
  const pearl = {id:8,lamp:[1,.68,.34],dye:[.022,.019,.014]};
  const ruled = {id:8,band:true,lamp:pearl.lamp,dye:[.063,.057,.047]};
  const black = {id:7,black:true,lamp:[1,.318,.069],dye:[.184,.18,.177]};
  const paints = {};
  for (const [role,paint] of Object.entries(material.roles)) {
    const choice = Finish.paint(role, paint);
    paints[role] = choice.black ? black : {...paint,id:6,
      dye:role==='tone'?[.015,.034,.054]:paint.lamp.map(c=>.175-.144*c)};
  }
  function glaze(k) {
    const el=k.el;
    if (!el || !k.fill || !(k.glass || k.splitInk) || k.type>2 ||
        el.matches('.is-small,.k-target,.m-was')) return null;
    if (el.matches('.fw-visit')) return pearl;
    const role=IntervalMarks.roleOf(el.__n);
    if (!role || role==='rest') return null;
    if (!k.splitInk && el.matches('.is-bx:is(.t-pn,.is-dim,.k-ghost):not(.k-tonic)'))
      return {...ruled,edge:k.skc || k.ink};
    if (!k.splitInk && (role==='scale'||role==='passing'||role==='other')) {
      return el.matches('.p-b,.is-mini.s-sq') ? ruled : pearl;
    }
    if (k.splitInk || (role!=='home' && el.matches('.is-bx,[class*="t-dg"],[style*="--n1:"],[style*="--n2:"]'))) {
      const rgb=k.fill.map(v=>Math.pow(v/255,2.2)), peak=Math.max(...rgb,.025);
      return {id:k.splitInk?10:9,lamp:rgb.map(c=>.14+.86*c/peak),dye:rgb.map(c=>.16-.141*c/peak)};
    }
    if (el.matches('.p-b,.t-a,.t-pn,.k-chromatic,.is-mini.s-sq')) return ruled;
    const paint=paints[role];
    return paint && (paint.black || paint.type===k.type) ? paint : ruled;
  }
  function begin(s) {
    if (!enabled || s.clayFailed || !neck(s) || !Finish.available(s)) return null;
    const selected = new Map(), active = new Map();
    for (const k of s.marks || []) {
      const paint = glaze(k);
      if (paint) selected.set(k,paint);
    }
    if (!selected.size) return null;
    for (const a of s.silentPoses || []) if (selected.has(a.k)) active.set(a.k,a);
    for (const a of s.faces || []) if (selected.has(a.k)) active.set(a.k,a);
    return {selected,active};
  }
  function legend(s, shown) {
    if (!neck(s)) return;
    for (const el of [s.host,s.host.closest('.iv-jam-neck')]) {
      if (!el) continue;
      if (shown && el.dataset.porcelain!==Finish.mode) el.dataset.porcelain=Finish.mode;
      if (!shown) el.removeAttribute('data-porcelain');
    }
    for (const k of s.marks || []) if (k.el) {
      const visible = shown && !!s.clayDrawn?.has(k);
      if (visible !== k.el.hasAttribute('data-glaze')) k.el.toggleAttribute('data-glaze',visible);
    }
  }
  // Two strongest nearby reflectors in receiver radii. Reuse the two
  // outline attributes when the rings have already been printed on paper.
  // Negative radius marks a reflector. Never interpret a dashed ring as one.
  function neighbours(s,marks,k,x,y,r,slots) {
    const pose=s.livePrev, selected=s.clay.selected;
    if (!pose || k.rings.length) return;
    let first=Infinity, second=Infinity;
    for(let i=0;i<marks.length;i++){
      const q=marks[i], o=i*10, paint=selected.get(q);
      if (!paint || q===k || pose[o+5]<.025) continue;
      const dx=(pose[o]-x)/r,dy=(y-pose[o+1])/r;
      const size=pose[o+3]*s.mMed/r, d2=dx*dx+dy*dy;
      if(d2>(3.25+size)**2 || d2<.01) continue;
      const h=(s.clay.active.get(q)?.lift || 0)/s.unit/r;
      const weight=pose[o+5];
      const distance=(Math.sqrt(d2)-size-.34*h)/Math.max(.4,Math.sqrt(size)*weight);
      if(distance>=second) continue;
      const tag=paint.id===7?0:paint.id===6?(q.type===0?1:q.type===2?2:q.type===1.25?3:4):4;
      const shape=q.type===1?0:q.type===2?1:q.type===0?2:3;
      const obj=[dx,dy,-size,(tag+5*shape)*16+Math.min(15.99,h)];
      if(distance<first){ second=first; slots[1]=slots[0]; first=distance; slots[0]=obj; }
      else { second=distance; slots[1]=obj; }
    }
  }
  // Three bits per lamp. Integrate partial clearance of a finite emitter
  // over the side and crown of an intervening piece as the three poses move.
  const sat = x=>Math.min(1,Math.max(0,x));
  function visibility(s,marks,lamps,receiver,x,y,lift) {
    const {selected,active}=s.clay, pose=s.livePrev;
    let bits=0;
    for (let j=0;j<lamps.length;j++) {
      const src=lamps[j],k=src.k;
      if(k===receiver || !selected.has(k) || !src.I) continue;
      const dx=k.x-x,dy=k.y-y,d2=dx*dx+dy*dy;
      if(d2<.001 || d2>36*Math.max(k.M,receiver.M)**2) continue;
      const z0=lift+.19*receiver.M,z1=src.lift/s.unit+.16*k.M;
      let vis=1;
      for(let i=0;i<marks.length && vis>.03;i++){
        const q=marks[i],o=i*10;
        if(q===k || q===receiver || !(q.glass || selected.has(q)) || pose[o+5]<.01) continue;
        const u=pose[o]-x,v=pose[o+1]-y,t=(u*dx+v*dy)/d2;
        if(t<=.01 || t>=.99) continue;
        const R=pose[o+3]*s.mMed;
        const radial=Math.hypot(u-t*dx,v-t*dy)/R;
        if(radial>1.28) continue;
        const h=(z0+t*(z1-z0)-(active.get(q)?.lift || 0)/s.unit)/R;
        const height=selected.has(q)?.475-.14*radial*radial:.053;
        vis*=1-pose[o+5]*sat((1.25-radial)/.53)*sat((h+.065)/.12)*sat((height-h+.08)/.16);
      }
      bits+=Math.round(vis*7)*8**j;
    }
    return bits;
  }
  function light(s,a,j,T,C,G) {
    const paint=s.clay.selected.get(a.k);
    if(!paint)return;
    T[j*4+3]=-1;
    const gain=material.paperGain[+!!s.night];
    for(let i=0;i<3;i++){
      C[j*3+i]=paint.lamp[i]*gain;
      G[j*4+i]=paint.lamp[i];
    }
  }
  return {enabled,neck,begin,legend,light,visibility,neighbours};
})();
