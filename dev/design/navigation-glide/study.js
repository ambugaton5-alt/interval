// Runs only in the disposable preview. Keep Interval's anchors, history and audio ownership.
(() => {
  const marks = {
    fretboard:'<path d="M4 4v18m7-17v16m9-16v16M2 7h22M2 13h22M2 19h22"/><circle class="detail" cx="16" cy="13" r="3"/>',
    library:'<path d="M13 7Q8 3 2 5v15q6-2 11 2 5-4 11-2V5q-6-2-11 2v15"/><path class="detail" d="M17 5v8l2-2 2 1V4.8z"/>',
    stand:'<path d="M3.5 5h19L24 16H2L3.5 5ZM13 16v5m-6 2 6-3 6 3"/><path d="M8 9h10m-10 3h6"/><path class="detail" d="m20 2 3 3-3 3-3-3Z"/>',
    practice:'<path d="M4 22 10 4h6l6 18H4ZM6 18h14M13 8v3"/><path d="m12 18 10-15"/><path class="detail" d="m17.5 7 1.8-2.6 3.2 2.2-1.8 2.6Z"/>',
    jam:'<path d="M2 11v4m4-8v12m4-16v20m8-17v14m4-10v6"/><path class="detail" d="M14 8v10"/>'
  };
  const reduced=()=>matchMedia('(prefers-reduced-motion:reduce)').matches||document.querySelector('.iv')?.dataset.motion==='reduce';
  function mount(){
    const nav=document.querySelector('.iv-rail nav.iv-nav');
    if(!nav?.querySelector('a'))return requestAnimationFrame(mount);
    const rail=nav.parentElement, app=rail.closest('.iv');
    const items=()=>Array.from(nav.querySelectorAll('a[data-k]'));
    const name=a=>a.dataset.k.slice(4);
    const current=()=>nav.querySelector('[aria-current=page]');
    const vertical=()=>nav.clientHeight>nav.clientWidth;
    const tip=document.createElement('div');
    tip.className='glance';
    tip.setAttribute('aria-hidden','true');
    tip.innerHTML='<div class="art"></div><div class="copy"><div class="kicker"></div><strong></strong><span></span></div>';
    rail.append(tip);
    const lens=document.createElement('div');
    lens.className='lens';lens.setAttribute('aria-hidden','true');
    rail.append(lens);
    // Reveal the dark glyphs exactly where the ivory surface passes under them.
    // These are inert spans, never a second set of links.
    const ink=document.createElement('div');
    ink.className='glide-ink';ink.setAttribute('aria-hidden','true');
    rail.append(ink);
    let mask;
    const mark=id=>'<svg class="study-symbol" aria-hidden="true" viewBox="0 0 26 26" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">'+marks[id]+'</svg>';
    let hold, hover, drag, candidate, last, anim, suppress=0;
    const resetTimers=()=>{ clearTimeout(hold);clearTimeout(hover); };
    const byKey=k=>items().find(a=>a.dataset.k===k);
    function aim(a,instant=false){
      if(!a)return;
      const b=a.getBoundingClientRect(), r=rail.getBoundingClientRect();
      const x=b.left-r.left, y=b.top-r.top;
      const old=lens.getBoundingClientRect();
      const clip=(dx,dy,stretch=1)=>{
        const extraX=b.width*(stretch-1)/2,extraY=b.height*(1/stretch-1)/2;
        return 'inset('+(y+dy-extraY)+'px '+(r.width-x-dx-b.width-extraX)+'px '+(r.height-y-dy-b.height-extraY)+'px '+(x+dx-extraX)+'px round 32px)';
      };
      ink.style.clipPath=clip(0,0);
      const prevX=old.left-r.left-x, prevY=old.top-r.top-y;
      lens.style.cssText='left:'+x+'px;top:'+y+'px;width:'+b.width+'px;height:'+b.height+'px';
      for(const el of items())el.classList.toggle('lit',el===a);
      if(!instant && last && last!==a.dataset.k && !reduced()){
        anim?.cancel();mask?.cancel();
        const v=vertical(), d=drag?175:320;
        const frame=(t,s=1)=>({transform:'translate3d('+prevX*t+'px,'+prevY*t+'px,0) scale('+(v?1/s:s)+','+(v?s:1/s)+')'});
        const timing={duration:d,easing:'cubic-bezier(.22,.68,.25,1)'};
        const points=[[1,1,0],[.54,1.1,.23],[-.017,.988,.71],[0,1,1]];
        anim=lens.animate(points.map(([t,s,offset])=>({...frame(t,s),offset})),timing);
        mask=ink.animate(points.map(([t,s,offset])=>({clipPath:clip(prevX*t,prevY*t,v?1/s:s),offset})),timing);
      }else if(instant){anim?.cancel();mask?.cancel()}
      last=a.dataset.k;
    }
    const read=(el,s)=>el?.querySelector(s)?.textContent?.trim().replace(/\s+/g,' ');
    function info(a){
      const id=name(a), area=app.querySelector('.iv-place-'+id);
      const next=read(app,'.iv-sth-now h2'), key=read(app,'.iv-ctxchip-key');
      const notes=Array.from(area?.querySelectorAll('.iv-jam-sym')||[],s=>s.textContent.trim()).slice(0,4);
      const [title,sub]={
        stand:[next||'Today’s set',read(area,'.iv-sth-instr')||'Practice and pinned music'],
        jam:[read(area,'.ivj-trackbar-n')||'Play along',notes.join('   ·   ')||'Songs and chord loops'],
        practice:[read(area,'.iv-x3-head h2, .iv-x3-head h1')||(read(app,'.iv-daily-meta')?'Today’s set':'Practice room'),read(app,'.iv-daily-meta')?.replace('Three short rounds','3 rounds').replace('about ','~')||'Drills and ear training'],
        library:[read(area,'h1, .iv-s3-cont strong')||'Music library','Lessons, keys and chords'],
        fretboard:[key||'Explore the neck',read(area,'[aria-selected=true]')||'Notes, scales and shapes']
      }[id];
      return {title,sub,notes};
    }
    function show(a){
      if(!a)return;
      const id=name(a), {title,sub,notes}=info(a);
      candidate=a.dataset.k;
      const b=a.getBoundingClientRect(), r=rail.getBoundingClientRect(), v=vertical();
      tip.dataset.place=id;
      const art=tip.querySelector('.art');
      art.innerHTML=mark(id);
      if(id==='jam')art.innerHTML='<i class="disc"></i>';
      tip.querySelector('.kicker').textContent=read(a,'.iv-navitem-t')+(a.matches('.is-playing-bg')?'  ·  Playing':'');
      tip.querySelector('strong').textContent=title;
      tip.querySelector('.copy span').textContent=sub;
      const clamp=(n,low,hi)=>Math.max(low,Math.min(hi,n));
      const left=v?r.width+5:clamp(b.left+b.width/2-tip.offsetWidth/2,9,innerWidth-tip.offsetWidth-9)-r.left;
      const top=v?clamp(b.top+b.height/2-tip.offsetHeight/2,6,innerHeight-tip.offsetHeight-6)-r.top:b.top-r.top-tip.offsetHeight-15;
      tip.style.setProperty('--x',left+'px');tip.style.setProperty('--y',top+'px');
      tip.classList.add('open');
      if(drag)aim(a);
    }
    function hide(){
      candidate=null;resetTimers();tip.classList.remove('open');
      rail.classList.remove('pressed');
    }
    function layout(){
      const r=rail.getBoundingClientRect();
      ink.replaceChildren(...items().map(a=>{
        const b=a.getBoundingClientRect(), cell=document.createElement('span');
        cell.dataset.glyph=a.dataset.k;
        cell.style.cssText='left:'+(b.left-r.left)+'px;top:'+(b.top-r.top)+'px;width:'+b.width+'px;height:'+b.height+'px';
        cell.innerHTML='<i>'+mark(name(a))+'</i><b></b>';
        cell.lastChild.textContent=read(a,'.iv-navitem-t');
        if(a.matches('.is-playing-bg'))cell.classList.add('playing');
        return cell;
      }));
    }
    function paint(){
      for(const a of items()){
        const pill=a.querySelector('.iv-navitem-pill');
        if(!pill.querySelector('.study-symbol'))pill.insertAdjacentHTML('afterbegin',mark(name(a)));
      }
      layout();aim(drag && byKey(candidate) || current());
    }
    function stop(commit=false){
      const d=drag, a=byKey(candidate);
      drag=null;hide();
      if(d && nav.hasPointerCapture(d.id))nav.releasePointerCapture(d.id);
      if(d?.held){
        suppress=performance.now()+450;
        if(commit && a && a!==current()){
          a.click();
          aim(a);
          return;
        }
      }
      aim(current());
    }
    function hit(x,y){
      const r=nav.getBoundingClientRect(), v=vertical();
      if(x<r.left-14||x>r.right+14||y<r.top-14||y>r.bottom+14)return;
      return items().find(a=>{const b=a.getBoundingClientRect();return v?y>=b.top&&y<=b.bottom:x>=b.left&&x<=b.right});
    }
    nav.addEventListener('pointerdown',e=>{
      const a=e.target.closest('a');
      if(!a||!e.isPrimary||e.button||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
      hide();suppress=0;
      drag={id:e.pointerId,x:e.clientX,y:e.clientY,start:a.dataset.k};
      rail.classList.add('pressed');
      hold=setTimeout(()=>{if(drag){drag.held=true;nav.setPointerCapture(drag.id);show(byKey(drag.start))}},285);
    });
    nav.addEventListener('pointermove',e=>{
      if(!drag||e.pointerId!==drag.id)return;
      if(!drag.held && Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<7)return;
      clearTimeout(hold);
      if(!drag.held){drag.held=true;nav.setPointerCapture(e.pointerId)}
      const a=hit(e.clientX,e.clientY);
      if(!a){hide();aim(current());return}
      if(candidate!==a.dataset.k)show(a);
    });
    window.addEventListener('pointerup',e=>{
      if(drag?.id!==e.pointerId)return;
      const a=hit(e.clientX,e.clientY);
      if(drag.held && a)candidate=a.dataset.k;
      stop(!!a);
    },true);
    window.addEventListener('pointercancel',e=>{if(drag?.id===e.pointerId)stop()},true);
    window.addEventListener('blur',()=>stop());
    nav.addEventListener('click',e=>{
      if(e.isTrusted && e.detail && performance.now()<suppress){e.preventDefault();e.stopImmediatePropagation()}
    },true);
    nav.addEventListener('contextmenu',e=>{if(drag?.held)e.preventDefault()});
    nav.addEventListener('dragstart',e=>e.preventDefault());
    nav.addEventListener('pointerover',e=>{
      const a=e.target.closest('a');
      if(drag||e.pointerType!=='mouse'||!a||a.contains(e.relatedTarget))return;
      clearTimeout(hover);
      hover=setTimeout(()=>{if(a.isConnected && a.matches(':hover'))show(a)},candidate?70:460);
    });
    nav.addEventListener('pointerleave',()=>{if(!drag)hide()});
    nav.addEventListener('focusout',()=>{if(!drag)hide()});
    nav.addEventListener('keydown',e=>{
      const a=e.target.closest('a');
      if(!a||e.metaKey||e.ctrlKey||e.altKey)return;
      if(e.key===' '){e.preventDefault();show(a);return}
      if(e.key==='Enter'){hide();return}
      if(!['ArrowRight','ArrowDown','ArrowLeft','ArrowUp'].includes(e.key))return;
      e.preventDefault();
      const all=items(),i=all.indexOf(a),next=all[(i+(/Right|Down/.test(e.key)?1:all.length-1))%all.length];
      next.focus({preventScroll:true});show(next);
    });
    window.addEventListener('keydown',e=>{if(e.key==='Escape'&&(drag||candidate)){e.stopPropagation();stop()}},true);
    new MutationObserver(()=>{if(!drag)hide();paint()}).observe(nav,{childList:true});
    new ResizeObserver(()=>{if(!drag)hide();layout();aim(current(),true)}).observe(rail);
    document.documentElement.classList.add('glide');
    paint();
  }
  requestAnimationFrame(mount);
})();
