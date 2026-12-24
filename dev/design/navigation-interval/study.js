// An isolated skin on the existing navigation. All five links still belong to Interval.
(() => {
  const root = (x,y,r) => '<path class="root" d="M'+x+' '+(y-r)+'l'+r+' '+r+' -'+r+' '+r+' -'+r+' -'+r+'Z"/>';
  const fifth = (x,y,r) => '<circle class="fifth" cx="'+x+'" cy="'+y+'" r="'+r+'"/>';
  const icons = {
    fretboard: '<path d="M2 6h32v2H2zm0 7h32v2H2zm0 7h32v2H2zM4 3h4v22H4zm13 0h2v22h-2zm12 0h2v22h-2z"/>'+root(13,14,5.5)+fifth(24,7,4),
    library: '<rect x="4" y="5" width="6" height="19" rx="1"/><path d="M12 2h7v22h-7z"/><path class="fifth" d="m20 6 6-2 6 18-6 2z"/><path d="M2 25h32v2H2z"/>'+root(15.5,9,3),
    stand: '<rect x="1" y="17" width="34" height="4.2" rx="2"/>'+root(11,19,8.6)+fifth(26,8,7.2),
    practice: '<path d="M2 4h32v1.6H2zM2 23h32v1.6H2zM7 3h5v23H7zm8 0h2.5v23H15z"/>'+root(25,10,4.5)+fifth(25,19,3.6),
    jam: '<path d="M10 6 31 1v16h-3V7L13 10.6V21h-3z"/>'+root(8,21,7)+fifth(25,17,6)
  };
  let mode = 'string';
  const draw = () => {
    const nav = document.querySelector('nav.iv-nav');
    if (!nav) return;
    for (const a of nav.querySelectorAll('a[data-k]')) {
      const name = a.dataset.k.slice(4);
      const pill = a.querySelector('.iv-navitem-pill');
      if (!icons[name] || pill.querySelector('.study-symbol')) continue;
      pill.insertAdjacentHTML('afterbegin','<svg class="study-symbol" aria-hidden="true" viewBox="0 0 36 28" fill="currentColor">'+icons[name]+'</svg>');
    }
  };
  window.navStudy = value => {
    const root = document.documentElement;
    mode=value;
    if (mode==='current') delete root.dataset.navStudy;
    else root.dataset.navStudy=mode;
    draw();
    dispatchEvent(new Event('resize'));
  };
  const init=()=>{
    const nav=document.querySelector('nav.iv-nav');
    if (!nav) return requestAnimationFrame(init);
    new MutationObserver(draw).observe(nav,{childList:true});
    window.navStudy(mode);
  };
  init();
  addEventListener('keydown',e=>{
    if (!e.altKey || e.metaKey || e.ctrlKey || !/^Digit[0-4]$/.test(e.code)) return;
    e.preventDefault();
    window.navStudy(['current','string','signs','neck','folio'][Number(e.code.slice(-1))]);
  });
})();
