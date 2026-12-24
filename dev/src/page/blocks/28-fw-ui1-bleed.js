
/* ui fixes 1: the pinned Modes bar's backdrop reaches exactly to the screen edges, whatever the page margins */
(() => {
  const fit = () => { for (const b of document.querySelectorAll('.ivsr-bar')) { const r = b.getBoundingClientRect(); if (!r.width) continue;
    const m = document.getElementById('iv-main'), a = m ? m.getBoundingClientRect() : { left: 0, right: document.documentElement.clientWidth };
    b.style.setProperty('--fw-bleed-l', -Math.max(0, r.left - a.left) + 'px'); b.style.setProperty('--fw-bleed-r', -Math.max(0, a.right - r.right) + 'px'); } };
  let q = 0; const sched = () => { if (!q) q = requestAnimationFrame(() => { q = 0; fit(); }); };
  addEventListener('resize', sched); new MutationObserver(sched).observe(document.body, { childList: true, subtree: true });
})();
