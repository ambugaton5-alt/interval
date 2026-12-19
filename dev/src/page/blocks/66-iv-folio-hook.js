/* Interval · Folio (folio v1, 5 Dec 2026; the only look since integrate-1, 6 Dec 2026). Chris, 6 Dec: "integrate all the
   confirmed branches into one now, without having the settings option to select them". <html data-folio="on"> is set
   before anything paints, the look's own stylesheet (folio.css: its faces, papers and sprites) is fetched, and the lit
   paper draws every card's shadow live (blocks/19-fw-script.js, "folio live light v1", its code in folio-lit.js, fetched
   here too). Canon: dev/design/FOLIO.md. */
(() => {
  try { IntervalStore.remove('interval.folio'); } catch (e) {} // the old switch's record
  window.IntervalFolio = { on: true };
  document.documentElement.dataset.folio = 'on';
  if (!document.getElementById('iv-folio-css')) {
    const l = document.createElement('link'); l.rel = 'stylesheet'; l.id = 'iv-folio-css'; l.href = 'folio.css?v=@@HASH:folio.css@@';
    document.head.appendChild(l);
  }
  // folio-lit v1: the look's own lighting; the lit paper layer starts once it has arrived or failed
  const script=src=>new Promise(resolve=>{
    const j=document.createElement('script');
    j.src=src; j.onload=j.onerror=resolve; document.head.appendChild(j);
  });
  // Compile one set of programs for the session, including Standard touch.
  // Only a visible board requests optical data for its active room.
  window.IntervalFolio.lit=Promise.all([
    script('folio-lit.js?v=@@HASH:folio-lit.js@@'),
    script('folio-studio.js?v=@@HASH:folio-studio.js@@')
  ]).then(async()=>{
    if(document.readyState==='loading')await new Promise(done=>document.addEventListener('DOMContentLoaded',done,{once:true}));
    window.IntervalCreateFolioLight?.(window.IntervalFolio.afterlight);
  });
})();
