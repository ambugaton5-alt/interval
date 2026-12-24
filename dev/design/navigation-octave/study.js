// A temporary shell and Jam study. Attach to the live nodes, retaining routes,
// saved destinations, menu keys, audio events and all existing listeners.
(() => {
  const root=document.querySelector('.iv');
  if(!root || root.dataset.octave) return;
  const at=s=>root.querySelector(s);
  const rail=at('.iv-rail'), nav=at('.iv-nav'), tools=at('.iv-bar-tools');
  const footer=at('.iv-rail-foot'), header=tools.parentElement;
  at('.iv-rail-set').setAttribute('aria-label','Settings');
  // Keep the earlier art available for matched comparisons.
  const first=root.dataset.menu==='first';
  const tonic=root.dataset.menu==='tonic';
  const cuts=tonic?null:first?{
    fretboard:'<path d="M3 5v16M6 6v14M3 7h20M3 13h20M3 19h20M15 7v12"/><circle class="bead" cx="10.5" cy="13" r="2.45"/>',
    library:'<path d="M3 21h20M4 18V5h4v13zM11 18V3h3v15zM17 6l3-1 3 12-3 1z"/><path class="ink" d="M5 7h2v9H5zM12 5h1v11h-1z"/>',
    stand:'<path d="M2 12 13 3l11 9M5.5 10v11h15V10M11 21v-7h4v7"/><circle class="bead" cx="13" cy="9.5" r="1.45"/>',
    practice:'<path d="M4 4v18h3V4zM11 4v18"/><path class="ink" d="M5 5h1v16H5z"/><circle class="bead" cx="18" cy="9" r="2.1"/><circle class="bead" cx="18" cy="17" r="2.1"/>',
    jam:'<path d="M13 2.8C7 2.8 2.6 5 2.8 8.3c.3 5 6.8 14.8 10.2 14.8S22.9 13.3 23.2 8.3C23.4 5 19 2.8 13 2.8Z"/><path d="M14.1 14.2V7.4l3.1 1.3"/><ellipse class="bead" cx="11.8" cy="14.7" rx="2.4" ry="1.85" transform="rotate(-25 11.8 14.7)"/>'
  }:{
    fretboard:'<path d="M3.5 4.5v17M5 7h17.5M5 13h17.5M5 19h17.5M15.5 7v12" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="10" cy="13" r="3" stroke="var(--key-ink)" stroke-width="1.1"/>',
    library:'<rect x="3" y="5" width="4.8" height="16.5" rx="1.6"/><rect x="9.5" y="3" width="4.6" height="18.5" rx="1.6"/><rect x="17" y="6" width="4.8" height="15.8" transform="rotate(-13 19.4 13.9)" rx="1.6"/>',
    stand:'<path d="M3.6 10.25 11 4.1a3.1 3.1 0 0 1 4 0l7.4 6.15a2.1 2.1 0 0 1-1.25 3.7v5.2A2.85 2.85 0 0 1 18.3 22h-2.8v-6.45a2.5 2.5 0 1 0-5 0V22H7.7a2.85 2.85 0 0 1-2.85-2.85v-5.2a2.1 2.1 0 0 1-1.25-3.7Z"/>',
    practice:'<rect x="4" y="4" width="4.8" height="18" rx="1.6"/><rect x="11" y="4" width="2.4" height="18" rx="1.2"/><circle cx="19.4" cy="9.2" r="2.55"/><circle cx="19.4" cy="16.8" r="2.55"/>',
    jam:'<path fill-rule="evenodd" d="M13 3C6.3 3 2.7 5 2.7 8.1c0 5.2 6.7 15 10.3 15s10.3-9.8 10.3-15C23.3 5 19.7 3 13 3Zm0 4.8a3.4 3.4 0 1 1 0 6.8 3.4 3.4 0 1 1 0-6.8Z"/>'
  };
  function mark(){
    for(const a of nav.children){
      const name=a.dataset.k?.slice(4), target=a.querySelector('.iv-ico');
      if(!target || target.querySelector('.cut'))continue;
      if(tonic){
        const id='menu-'+name;
        if(!document.getElementById(id))continue;
        target.dataset.fw='1';
        target.innerHTML='<svg class="cut" viewBox="0 0 32 32" aria-hidden="true" focusable="false"><use href="#'+id+'"/></svg>';
        continue;
      }
      if(!cuts[name])continue;
      target.dataset.fw='1';
      if(first){
        const line=document.createElement('i');
        line.className='octave-line';line.setAttribute('aria-hidden','true');
        a.append(line);
      }
      target.innerHTML='<svg class="cut" viewBox="0 0 26 26" aria-hidden="true" fill="none" stroke="currentColor" stroke-linejoin="round" stroke-linecap="round" stroke-width="1.65">'+cuts[name]+'</svg>';
    }
  }
  mark();
  new MutationObserver(mark).observe(nav,{childList:true});
  // Use logical dimensions after Auto zoom, including non-integer scales.
  function size(){
    const w=innerWidth, h=innerHeight;
    const mode=w>=1100?'desk':h<=480&&w>h?'side':w>=760?'rail':'phone';
    if(root.dataset.octave!==mode){
      root.dataset.octave=mode;
      if(mode==='desk')rail.insertBefore(tools,footer);
      else header.append(tools);
    }
    root.toggleAttribute('data-low',h<900);
    root.toggleAttribute('data-middle',h>=900&&h<1070);
    root.toggleAttribute('data-shortest',h<=742);
    root.toggleAttribute('data-tight',w<1280);
    root.toggleAttribute('data-narrow',w<370);
  }
  size();
  window.addEventListener('resize',size);
  new MutationObserver(size).observe(document.documentElement,{attributes:true,attributeFilter:['data-scale']});
  // Request an octave from the existing physical camera. Leave the phone fit
  // and deliberate pan/zoom alone. Later positions keep a twelve-fret span.
  const seen=new WeakSet();
  function bind(){
    const j=at('.iv-jam')?.__jam;
    if(!j?.board || seen.has(j))return;
    seen.add(j);
    const initial=j.rangeOf;
    const spacing=j.neckSpacing;
    j.neckSpacing=function(){
      if(root.dataset.octave==='desk'&&root.hasAttribute('data-middle')&&this.writing())
        return Math.max(32,Math.min(50,Math.floor((innerHeight-725)/6)));
      return spacing.call(this);
    };
    j.rangeOf=function(position){
      const range=initial.call(this,position);
      if(root.dataset.octave!=='desk')return range;
      const total=this.board.scene.neck.to;
      if(total<12)return range;
      const end=position.whole || position.hi<=12?12:Math.min(total,position.hi+1);
      return end===12?{from:0,to:12,center:0,fill:true}:{from:end-11,to:end,wires:true};
    };
    let previous=0;
    const fit=()=>{
      if(!j.view?.isConnected)return;
      const width=j.board.scroller.clientWidth;
      if(previous===width || !width)return;
      previous=width;
      if(root.dataset.octave==='desk'&&!j.board.parked)
        j.board.fitRange(j.rangeOf(j.position()),{animate:false});
    };
    const ro=new ResizeObserver(fit);
    ro.observe(j.board.scroller);
    requestAnimationFrame(fit);
  }
  bind();
  new MutationObserver(bind).observe(at('.iv-main'),{childList:true,subtree:true});
})();
