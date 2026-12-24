// An isolated skin on the existing navigation. All five links still belong to Interval.
(() => {
  const icons = {
    fretboard: '<rect x="2" y="5" width="22" height="16" rx="2.5"/><path d="M6 5v16M13 5v16M20 5v16M2 9h22M2 17h22"/><circle fill="currentColor" stroke="none" cx="16.5" cy="13" r="1.7"/>',
    library: '<path d="M13 7C10 4.7 6.5 4 2.5 4.7v15.7c4-.7 7.5 0 10.5 2.2 3-2.2 6.5-2.9 10.5-2.2V4.7C19.5 4 16 4.7 13 7v15.6"/><path d="M6 9a10 10 0 0 1 4 .9M6 13a10 10 0 0 1 4 .9M17.5 5v7l1.7-1.8L21 11V4.5" />',
    stand: '<path d="M4.4 4.2H21.6L23 14H3zM2 14h22M13 14v8m-6 1 6-4 6 4M8 8h10M8 11h6"/>',
    practice: '<path d="m4 22 5.7-19h6.6L22 22H4Zm1.5-4.5h15M13 17.5l6.8-11.2M13 7v5"/><path stroke-width="3" d="m16.2 9.9 2 1.2"/>',
    jam: '<path d="M9.5 18V6l12-2.7v12m-12-5.6 12-2.8"/><g fill="currentColor" stroke="none" transform="rotate(-18 13 13)"><ellipse cx="4.5" cy="17.3" rx="4.1" ry="3"/><ellipse cx="16.8" cy="18.5" rx="4.1" ry="3"/></g>'
  };
  let mode = 'paper';
  const draw = () => {
    const nav = document.querySelector('nav.iv-nav');
    if (!nav) return;
    for (const a of nav.querySelectorAll('a[data-k]')) {
      const name = a.dataset.k.slice(4);
      const pill = a.querySelector('.iv-navitem-pill');
      if (!icons[name] || pill.querySelector('.study-symbol')) continue;
      pill.insertAdjacentHTML('afterbegin','<svg class="study-symbol" aria-hidden="true" viewBox="0 0 26 26" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round">'+icons[name]+'</svg>');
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
    if (!e.altKey || e.metaKey || e.ctrlKey || !/^Digit[0-3]$/.test(e.code)) return;
    e.preventDefault();
    window.navStudy(['current','paper','keys','studio'][Number(e.code.slice(-1))]);
  });
})();
