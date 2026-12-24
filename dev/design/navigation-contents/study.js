// Study only. Move the shell's original five links, preserving their route handlers.
(() => {
  const notes={
    fretboard:'Explore notes and shapes', library:'Lessons and reference', stand:'Today’s set and pins',
    practice:'Drills and ear training',jam:'Songs and backing tracks'
  };
  const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
  const dot=(x,y,r=2)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="currentColor" stroke="none"/>';
  const lines=(n,step,y)=>repeat(n,i=>'<path d="M1 '+(y+i*step)+'h78"/>');
  const mini={
    fretboard:lines(6,4,5)+repeat(6,i=>'<path d="M'+(4+14*i)+' 5v20"/>')+dot(11,17,3)+dot(39,9,3)+dot(53,21,3),
    library:lines(5,4,7)+'<path d="M3 7v16M76 7v16M20 17V3L48 1v13M34 16V2M60 18V5"/><path stroke-width="3" d="M20 4l28-2"/>'+repeat(4,i=>'<ellipse cx="'+[17,31,45,57][i]+'" cy="'+[18,16,14,19][i]+'" rx="3.4" ry="2.4" transform="rotate(-18 '+[17,31,45,57][i]+' '+[18,16,14,19][i]+')" fill="currentColor"/>'),
    stand:repeat(3,i=>'<g transform="translate('+(i*27+2)+',0)"><path d="M0 6h20M0 24h20M0 15h20"/>'+dot(4,6)+dot(11,15)+dot(17,24)+'</g>'),
    practice:repeat(17,i=>'<path stroke-width="'+(i%4?1:2)+'" d="M'+(2+4.7*i)+' 24v-'+(i%4?i%2?6:11:19)+'"/>'),
    jam:repeat(27,i=>{const n=[2,5,9,12,6,4,7,3,2,5,8,4,2,4,8,13,9,5,7,4,1,3,7,9,5,3,1][i];return '<path stroke-width="1.65" d="M'+(1+3*i)+' '+(15-n)+'v'+2*n+'"/>'})
  };
  function init(){
    const nav=document.querySelector('nav.iv-nav');
    if(!nav?.querySelector('a'))return requestAnimationFrame(init);
    const rail=nav.parentElement,app=rail.closest('.iv'),title=app.querySelector('.iv-title');
    const trigger=document.createElement('button');
    trigger.type='button';trigger.className='open-contents';trigger.setAttribute('aria-haspopup','dialog');
    trigger.innerHTML='<span></span><svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><path stroke="currentColor" stroke-width="1.65" fill="none" stroke-linecap="round" d="m2 5 5 5 5-5"/></svg>';
    trigger.prepend(rail.querySelector('.iv-brand-mark').cloneNode(true));
    title.before(trigger);
    const dlg=document.createElement('dialog');dlg.className='contents';dlg.setAttribute('aria-label','Places');
    dlg.innerHTML='<header><div></div><button aria-label="Close" autofocus><svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true"><path stroke="currentColor" stroke-width="1.7" d="m3 3 12 12M3 15 15 3"/></svg></button></header>';
    dlg.querySelector('header div').append(rail.querySelector('.iv-brand-mark').cloneNode(true),'interval');
    app.append(dlg);
    function paint(){
      const a=nav.querySelector('[aria-current=page]');
      if(!a)return;
      const here=a.querySelector('.iv-navitem-t').textContent;
      trigger.querySelector('span:not(.iv-brand-mark)').textContent=here;
      trigger.setAttribute('aria-label',here+', switch place');
      for(const link of nav.querySelectorAll('a')){
        if(link.querySelector('.mini'))continue;
        const key=link.dataset.k.slice(4);
        const caption=link.classList.contains('is-playing-bg')?'Playing now':notes[key];
        link.insertAdjacentHTML('beforeend','<small aria-hidden="true">'+caption+'</small><svg class="mini" aria-hidden="true" viewBox="0 0 80 30" stroke="currentColor" stroke-width=".9" fill="none" stroke-linecap="round">'+mini[key]+'</svg>');
      }
    }
    function open(){
      if(!dlg.open){dlg.showModal();trigger.setAttribute('aria-expanded','true')}
    }
    trigger.setAttribute('aria-expanded','false');trigger.onclick=open;
    dlg.addEventListener('close',()=>trigger.setAttribute('aria-expanded','false'));
    dlg.addEventListener('click',e=>{
      const b=dlg.getBoundingClientRect();
      if(e.target.closest('button,a')||e.clientX<b.x||e.clientY<b.y||e.clientX>b.right||e.clientY>b.bottom)dlg.close();
    });
    window.navStudy=mode=>{
      if(dlg.open)dlg.close();
      document.documentElement.dataset.layout=mode;
      if(mode==='contents')dlg.append(nav);
      else rail.querySelector('.iv-rail-foot').before(nav);
      paint();
      dispatchEvent(new Event('resize'));
    };
    new MutationObserver(paint).observe(nav,{childList:true});
    window.navStudy('contents');
    addEventListener('keydown',e=>{
      if(e.altKey&&/^Digit[012]$/.test(e.code)){e.preventDefault();window.navStudy(['original','contents','margin'][Number(e.key)])}
    });
  }
  requestAnimationFrame(init);
})();
