
/* Interval · where am I on the neck. Under any fretboard that does not fit on screen, the whole neck in
   miniature: its dots, the window(s), a bracket for what is on screen, and the position named.
   Tap or drag the strip to glide the camera there. */
(() => {
  const NS = 'http://www.w3.org/2000/svg';
  const DOTS = new Set([3, 5, 7, 9, 15, 17, 19, 21]), DBL = new Set([12, 24]);
  const ROMAN = (n) => { let s = ''; for (const [v, r] of [[10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']]) while (n >= v) { s += r; n -= v; } return s; };
  const boards = new Map();
  const groupOf = (t) => /(^|-)b$/.test(t || '') ? 'b' : /(^|-)a$/.test(t || '') ? 'a' : 'n';
  function windows(scene) {
    const gp = {};
    for (const R of scene.regions || []) { const k = groupOf(R.tone); gp[k] ? (gp[k].from = Math.min(gp[k].from, R.from), gp[k].to = Math.max(gp[k].to, R.to)) : gp[k] = { k, from: R.from, to: R.to }; }
    return ['n', 'a', 'b'].filter((k) => gp[k]).map((k) => gp[k]);
  }
  function labelFor(ws) {
    if (!ws.length) return '';
    // plain words (iv-atlas v2): "Frets 14–17", not "Position XIV"
    const pos = (w) => w.from <= 0 ? 'open–' + w.to : 'frets ' + w.from + '–' + w.to;
    if (ws.length === 1 && ws[0].k === 'n') {
      const w = ws[0];
      // neck first v5: the window is the hand's position, so it says so ("Frets 1–4" sat beside a neck showing 7–14)
      return w.from <= 0 ? 'Hand: open position<small>frets 0–' + w.to + '</small>' : 'Hand: frets ' + w.from + '–' + w.to;
    }
    return ws.map((w) => (w.k === 'n' ? '' : '<b class="t-' + w.k + '">' + w.k.toUpperCase() + '</b> ') + pos(w)).join('<small>·</small> ').replace(/<small>·<\/small> /g, ' · ');
  }
  function attach(bd) {
    if (boards.has(bd) || !bd.__udf || !bd.parentElement) return;
    const u = bd.__udf, sc = u.scroller, svg = sc && sc.querySelector('svg.udf-neck');
    if (!sc || !svg) return;
    const strip = document.createElement('div');
    strip.className = 'fw-neckmap'; strip.hidden = true;
    const ruler = document.createElementNS(NS, 'svg'); ruler.setAttribute('class', 'fw-neckmap-ruler'); ruler.setAttribute('aria-hidden', 'true');
    const label = document.createElement('span'); label.className = 'fw-neckmap-label';
    strip.append(ruler, label);
    bd.after(strip);
    const st = { bd, u, sc, svg, strip, ruler, label, raf: 0, sig: '', map: null, view: null, drag: null };
    boards.set(bd, st);
    const go = () => { if (!st.raf) st.raf = requestAnimationFrame(() => update(st)); };
    st.go = go;
    sc.addEventListener('scroll', go, { passive: true });
    st.ro = new ResizeObserver(go); st.ro.observe(sc); st.ro.observe(strip);
    st.mo = new MutationObserver(go);
    st.mo.observe(svg, { attributes: true, attributeFilter: ['viewBox', 'width'] });
    const rg = svg.querySelector('.udf-l-regions'); if (rg) st.mo.observe(rg, { childList: true, subtree: true, attributes: true });
    const seek = (e) => {
      const m = st.map; if (!m) return;
      const r = ruler.getBoundingClientRect();
      let x = e.clientX - r.left; if (m.lh) x = m.W - x;
      const a = m.a0 + (x - m.pad) / Math.max(1, m.W - 2 * m.pad) * (m.a1 - m.a0), g = st.u.geometry;
      let F = g.to;
      if (g.from === 0 && a <= g.wire(0)) F = 0;
      else for (let f = Math.max(1, g.from); f <= g.to; f++) { const w0 = g.wire(f - 1), w1 = g.wire(f); if (a < w1) { F = f - 0.5 + Math.max(0, (a - w0) / Math.max(1, w1 - w0)); break; } }
      if (st.u.glide) st.u.glide(F);
    };
    ruler.addEventListener('pointerdown', (e) => { e.preventDefault(); try { ruler.setPointerCapture(e.pointerId); } catch (x) {} st.drag = e.pointerId; seek(e); });
    ruler.addEventListener('pointermove', (e) => { if (st.drag === e.pointerId) { st.sc.__fwHandAt = performance.now(); seek(e); } });
    const end = (e) => { if (st.drag === e.pointerId) st.drag = null; };
    ruler.addEventListener('pointerup', end); ruler.addEventListener('pointercancel', end);
    go();
  }
  function detach(st) {
    if (st.raf) cancelAnimationFrame(st.raf);
    st.sc.removeEventListener('scroll', st.go);
    st.ro.disconnect(); st.mo.disconnect(); st.strip.remove(); boards.delete(st.bd);
  }
  function update(st) {
    st.raf = 0;
    if (!st.bd.isConnected) { detach(st); return; }
    const g = st.u.geometry, h = st.u.scene;
    if (!g || !h || g.vert) { st.strip.hidden = true; return; }
    const a0 = g.from === 0 ? g.padStart : g.wire(g.from - 1), a1 = g.wire(g.to);
    const sr = st.sc.getBoundingClientRect(), vr = st.svg.getBoundingClientRect();
    let v0 = sr.left - vr.left, v1 = v0 + st.sc.clientWidth;
    if (g.lh) { const t = g.length - v1; v1 = g.length - v0; v0 = t; }
    const show = v0 > a0 + 6 || v1 < a1 - 6;
    if (st.strip.hidden === show) st.strip.hidden = !show;
    if (!show) return;
    const br = st.bd.getBoundingClientRect();
    const padL = Math.max(0, Math.round(sr.left - br.left)), padR = Math.max(0, Math.round(br.right - sr.right));
    const W = st.ruler.clientWidth || 200, pad = 5, ws = windows(h);
    const X = (a) => { const t = pad + (a - a0) / Math.max(1, a1 - a0) * (W - 2 * pad); return g.lh ? W - t : t; };
    const sig = [W, a0, a1, g.from, g.to, g.lh ? 1 : 0, padL, padR, JSON.stringify(ws)].join('|');
    if (sig !== st.sig) {
      st.sig = sig;
      st.strip.style.paddingLeft = padL + 'px'; st.strip.style.paddingRight = padR + 'px';
      const cy = 13, parts = [];
      const xa = Math.min(X(a0), X(a1)), xb = Math.max(X(a0), X(a1));
      parts.push(`<rect class="fw-nm-neck" x="${xa.toFixed(1)}" y="${cy - 3.5}" width="${(xb - xa).toFixed(1)}" height="7" rx="3.5"/>`);
      for (const w of ws) {
        const s0 = w.from <= 0 ? a0 : g.wire(Math.max(g.from, w.from) - 1), s1 = g.wire(Math.min(g.to, w.to));
        const p = Math.min(X(s0), X(s1)), q = Math.max(X(s0), X(s1));
        parts.push(`<rect class="fw-nm-win t-${w.k}" x="${p.toFixed(1)}" y="${cy - 3.5}" width="${Math.max(2, q - p).toFixed(1)}" height="7" rx="2"/>`);
      }
      for (let f = Math.max(1, g.from); f < g.to; f++) { const x = X(g.wire(f)).toFixed(1); parts.push(`<line class="fw-nm-fret" x1="${x}" x2="${x}" y1="${cy - 2}" y2="${cy + 2}"/>`); }
      if (g.from === 0) { const x = X(g.wire(0)).toFixed(1); parts.push(`<line class="fw-nm-nut" x1="${x}" x2="${x}" y1="${cy - 5}" y2="${cy + 5}"/>`); }
      for (let f = Math.max(1, g.from); f <= g.to; f++) {
        const c = X(g.center(f));
        if (DOTS.has(f)) parts.push(`<circle class="fw-nm-dot" cx="${c.toFixed(1)}" cy="${cy}" r="1.7"/>`);
        if (DBL.has(f)) parts.push(`<circle class="fw-nm-dot" cx="${(c - 2.4).toFixed(1)}" cy="${cy}" r="1.5"/><circle class="fw-nm-dot" cx="${(c + 2.4).toFixed(1)}" cy="${cy}" r="1.5"/>`);
      }
      parts.push(`<rect class="fw-nm-view" y="${cy - 9}" height="18" rx="4"/>`);
      st.ruler.innerHTML = parts.join('');
      st.view = st.ruler.lastChild;
      st.map = { a0, a1, W, pad, lh: g.lh };
      const html = labelFor(ws); if (st.label.innerHTML !== html) st.label.innerHTML = html;
    }
    const p = Math.max(0.75, Math.min(X(Math.max(v0, a0)), X(Math.min(v1, a1)))), q = Math.min(W - 0.75, Math.max(X(Math.max(v0, a0)), X(Math.min(v1, a1))));
    st.view.setAttribute('x', p.toFixed(1)); st.view.setAttribute('width', Math.max(6, q - p).toFixed(1));
  }
  const scan = (root) => { (root.matches && root.matches('.udf-board') ? [root] : []).concat([...(root.querySelectorAll ? root.querySelectorAll('.udf-board') : [])]).forEach(attach); };
  const mo = new MutationObserver((recs) => {
    for (const r of recs) for (const n of r.addedNodes) if (n.nodeType === 1) scan(n);
    for (const st of boards.values()) if (!st.bd.isConnected) detach(st);
  });
  const start = () => { scan(document.body); mo.observe(document.body, { childList: true, subtree: true }); };
  document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', start) : start();
})();
