
/* iv-paper-baked v2: a chord is printed on the paper of its function. Home: I, iii, vi (and bIII). Away: ii, IV (and bVI).
   Tension: V, vii (and bVII). Read from the roman numeral the chord card already prints. */
(() => {
  const FN = { I: 'home', III: 'home', VI: 'home', II: 'away', IV: 'away', V: 'tension', VII: 'tension' };
  const fnOf = (num) => {
    const m = /^([\u266d\u266fb#]?)([ivIV]+)/.exec((num || '').trim());
    if (!m) return null;
    const base = m[2].toUpperCase(), flat = m[1] === '\u266d' || m[1] === 'b';
    if (flat) return base === 'III' ? 'home' : base === 'VI' ? 'away' : base === 'VII' ? 'tension' : null;
    return FN[base] || null;
  };
  let queued = false;
  const run = () => {
    queued = false;
    for (const bar of document.querySelectorAll('.iv-jam-bar')) {
      const n = bar.querySelector('.iv-jam-num');
      const f = fnOf(n && n.textContent);
      if (f) { if (bar.dataset.fn !== f) bar.dataset.fn = f; } else if (bar.dataset.fn) delete bar.dataset.fn;
    }
  };
  const q = () => { if (!queued) { queued = true; requestAnimationFrame(run); } };
  const start = () => { new MutationObserver(q).observe(document.body, { childList: true, subtree: true, characterData: true }); q(); };
  if (document.body) start(); else document.addEventListener('DOMContentLoaded', start);
})();
