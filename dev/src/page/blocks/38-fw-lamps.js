
/* light rule v1: lamp fallback v2. Where the lit-paper layer is not drawing a board, a sounding
   card lays a pool of light on the paper under the cards (the lit layer's cos/r^2 falloff, screen-blended so it
   only adds light) and shows its glass colour (CSS above). Pools fade with the note. Costs nothing on lit boards. */
(() => {
  const NS = 'http://www.w3.org/2000/svg';
  const STOPS = '<stop offset="0" class="fw-lamp-s" stop-opacity="1.0"/><stop offset="0.125" class="fw-lamp-s" stop-opacity="0.879"/><stop offset="0.25" class="fw-lamp-s" stop-opacity="0.625"/><stop offset="0.375" class="fw-lamp-s" stop-opacity="0.393"/><stop offset="0.5" class="fw-lamp-s" stop-opacity="0.233"/><stop offset="0.625" class="fw-lamp-s" stop-opacity="0.131"/><stop offset="0.75" class="fw-lamp-s" stop-opacity="0.067"/><stop offset="0.875" class="fw-lamp-s" stop-opacity="0.027"/><stop offset="1" class="fw-lamp-s" stop-opacity="0"/>';
  let seq = 0;
  const layerOf = (svg) => {
    let L = svg.querySelector(':scope > g.fw-l-lamps');
    if (L) return L;
    const notes = svg.querySelector(':scope > g.udf-l-notes'); if (!notes) return null;
    let defs = svg.querySelector(':scope > defs'); if (!defs) { defs = document.createElementNS(NS, 'defs'); svg.prepend(defs); }
    const gr = document.createElementNS(NS, 'radialGradient'); gr.id = 'fwlamp' + (++seq); gr.innerHTML = STOPS; defs.append(gr);
    L = document.createElementNS(NS, 'g'); L.setAttribute('class', 'fw-l-lamps'); L.setAttribute('aria-hidden', 'true');
    L.dataset.grad = gr.id; notes.before(L);
    return L;
  };
  const sync = (n, on) => {
    const board = n.closest('.udf-board'), svg = n.ownerSVGElement; if (!board || !svg) return;
    if (board.classList.contains('ivl-lit')) { board.classList.remove('fw-lamps'); const L0 = svg.querySelector(':scope > g.fw-l-lamps'); if (L0) L0.remove(); return; }
    const L = layerOf(svg); if (!L) return;
    board.classList.add('fw-lamps');
    const id = n.getAttribute('data-id') || '';
    let c = null; for (const e of L.children) if (e.getAttribute('data-n') === id) { c = e; break; }
    if (!on) { if (c) c.classList.remove('is-on'); return; }
    const t = n.transform && n.transform.baseVal.consolidate(), sh = n.querySelector('.udf-n-shape');
    let r = 14; try { const bb = sh.getBBox(); r = Math.max(bb.width, bb.height) / 2 || 14; } catch (e) {}
    if (!c) { c = document.createElementNS(NS, 'circle'); c.setAttribute('class', 'fw-lamp'); c.setAttribute('data-n', id); c.setAttribute('fill', 'url(#' + L.dataset.grad + ')'); L.append(c); }
    c.setAttribute('cx', t ? t.matrix.e : 0); c.setAttribute('cy', t ? t.matrix.f : 0); c.setAttribute('r', (r * 4.2).toFixed(1));
    c.classList.add('is-on');
  };
  new MutationObserver((recs) => {
    for (const rec of recs) {
      const n = rec.target;
      if (!n.classList || !n.classList.contains('udf-n')) continue;
      const was = (' ' + (rec.oldValue || '') + ' ').includes(' is-sounding '), is = n.classList.contains('is-sounding');
      if (was !== is) sync(n, is);
    }
  }).observe(document.documentElement, { subtree: true, attributes: true, attributeFilter: ['class'], attributeOldValue: true });
})();
