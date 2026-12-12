/* tuner hook v1 (dev/design/TUNER.md): the tuner loads on first use. The tuning fork in the bar, T on a keyboard,
   Find ("Tuner") and any link to #/tuner open it over the place you are in; a link never navigates away. */
(() => {
  let loading = null;
  const load = () =>
    loading ||
    (loading = new Promise((ok, no) => {
      if (window.IntervalTuner) return ok(window.IntervalTuner);
      const s = document.createElement('script');
      s.src = 'tuner.js?v=@@HASH:tuner.js@@';
      s.onload = () => (window.IntervalTuner ? ok(window.IntervalTuner) : no(new Error('tuner missing')));
      s.onerror = (e) => { loading = null; no(e); };
      document.head.appendChild(s);
    }));
  window.IntervalTunerOpen = (opts) =>
    load().then((T) => T.open(opts)).catch((e) => console.warn('Interval: the tuner did not load', e));
  // reading tools v1: the same tuner on a lesson's page (dev/design/READING_TOOLS.md). Resolves true once it sits in host.
  window.IntervalTunerEmbed = (host) => load().then((T) => T.embed(host));
  document.addEventListener('click', (e) => {
    const a = e.target && e.target.closest && e.target.closest('a[href^="#/tuner"]');
    if (!a) return;
    e.preventDefault();
    e.stopPropagation();
    window.IntervalTunerOpen();
  }, true);
  let prevHash = '#/stand';
  const track = () => { if (location.hash && !/^#\/tuner\b/.test(location.hash)) prevHash = location.hash; };
  const deep = () => {
    if (!/^#\/tuner\b/.test(location.hash)) { track(); return; }
    history.replaceState(null, '', prevHash || '#/stand');
    window.IntervalTunerOpen();
  };
  track();
  addEventListener('hashchange', deep);
  if (document.readyState === 'complete') setTimeout(deep, 300); else addEventListener('load', () => setTimeout(deep, 300));
  addEventListener('keydown', (e) => {
    if ((e.key !== 't' && e.key !== 'T') || e.metaKey || e.ctrlKey || e.altKey || e.repeat) return;
    const t = e.target;
    if (t && (t.isContentEditable || /^(input|textarea|select)$/i.test(t.tagName))) return;
    if (document.querySelector('dialog[open]')) return;
    e.preventDefault();
    window.IntervalTunerOpen();
  });
})();
