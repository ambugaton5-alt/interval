
/* fretboard reach v1: the neck's own Notes / Degrees / Both control, moved from the hidden panel to the neck's foot */
(() => {
  let raf = 0;
  const place = () => {
    raf = 0;
    for (const udf of document.querySelectorAll('.udf')) {
      const foot = udf.querySelector('.udf-stage-foot'), labels = udf.querySelector('.udf-panel-labels');
      if (foot && labels && labels.parentElement !== foot) foot.insertBefore(labels, foot.firstChild);
    }
  };
  // the choice is the app's preference (it persists, and every neck and chart follows it), not this neck's alone
  document.addEventListener('click', (ev) => {
    const b = ev.target && ev.target.closest && ev.target.closest('.udf-stage-foot [data-k^="labels2:"]');
    const c = window.interval && window.interval.context;
    if (b && c && c.setPrefs) c.setPrefs({ labels: b.dataset.k.split(':')[1] });
  }, true);
  const mo = new MutationObserver(() => { if (!raf) raf = requestAnimationFrame(place); });
  const start = () => { place(); mo.observe(document.body, { childList: true, subtree: true }); };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
