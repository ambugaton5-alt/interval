/* Interval · folio v1 (5 Dec 2026): the new interface, in preview behind a switch that is off by default.
   Chris, 4 Dec: "implement the interface overhaul cohesively and seamlessly app-wide ... photorealistic lighting,
   materials, and ink", released "live, behind a switch". Settings › Look turns it on for this device
   (localStorage interval.folio = on; ?folio=on or ?folio=off in the address does the same and is remembered).
   Off, nothing below loads and the page is what it was. On, <html data-folio="on"> is set before anything paints, the
   look's own stylesheet (folio.css: its faces, papers and sprites) is fetched, and the lit paper draws every card's
   shadow live (blocks/19-fw-script.js, "folio live light v1", its code in folio-lit.js, fetched here too).
   Canon: dev/design/FOLIO.md. */
(() => {
  let on = false;
  try {
    const q = new URLSearchParams(location.search).get('folio');
    if (q === 'on') localStorage.setItem('interval.folio', 'on');
    if (q === 'off') localStorage.removeItem('interval.folio');
    on = localStorage.getItem('interval.folio') === 'on';
  } catch (e) {}
  window.IntervalFolio = { on, set(v) { try { v ? localStorage.setItem('interval.folio', 'on') : localStorage.removeItem('interval.folio'); } catch (e) {} location.reload(); } };
  if (!on) return;
  document.documentElement.dataset.folio = 'on';
  const l = document.createElement('link'); l.rel = 'stylesheet'; l.id = 'iv-folio-css'; l.href = 'folio.css?v=@@HASH:folio.css@@';
  document.head.appendChild(l);
  // folio-lit v1: the look's own lighting; the lit paper layer starts once it has arrived or failed
  window.IntervalFolio.lit = new Promise((res) => { const j = document.createElement('script'); j.src = 'folio-lit.js?v=@@HASH:folio-lit.js@@'; j.onload = j.onerror = res; document.head.appendChild(j); });
})();
