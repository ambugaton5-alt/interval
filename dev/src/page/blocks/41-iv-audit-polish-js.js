/* iv-audit-polish v1: edge fade on scrolling segmented rows */
(() => {
  let q = 0;
  const run = () => { q = 0; document.querySelectorAll('.iv-lab-tabs').forEach((e) => e.classList.toggle('iv-more-r', e.scrollWidth - e.clientWidth - e.scrollLeft > 4)); };
  const soon = () => { if (!q) q = requestAnimationFrame(run); };
  new MutationObserver(soon).observe(document.documentElement, { subtree: true, childList: true });
  addEventListener('scroll', (e) => { if (e.target && e.target.classList && e.target.classList.contains('iv-lab-tabs')) soon(); }, true);
  addEventListener('resize', soon);
})();
