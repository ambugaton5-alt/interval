
/* Interval · where am I on the neck. Under any fretboard that does not fit on screen, the whole neck in
   miniature: its dots, the window(s), a bracket for what is on screen, and the position named.
   Tap or drag the strip to glide the camera there. */
(() => {
  const NS = 'http://www.w3.org/2000/svg';
  const ROMAN = (n) => { let s = ''; for (const [v, r] of [[10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']]) while (n >= v) { s += r; n -= v; } return s; };
  const boards = new Map();
  const groupOf = (t, hasB) => /(^|-)b$/.test(t || '') ? 'b' : /(^|-)a$/.test(t || '') || hasB ? 'a' : 'n';
  function windows(scene) {
    const gp = {};
    const regs = scene.regions || [];
    const hasB = regs.some((R) => /(^|-)b$/.test(R.tone || ''));
    for (const R of regs) { const k = groupOf(R.tone, hasB); gp[k] ? (gp[k].from = Math.min(gp[k].from, R.from), gp[k].to = Math.max(gp[k].to, R.to)) : gp[k] = { k, from: R.from, to: R.to }; }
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
    return ws.map((w) => (w.k === 'n' ? '' : '<b class="t-' + w.k + '">' + w.k.toUpperCase() + '</b> ') + pos(w)).join(' · ');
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
    const st = { bd, u, sc, svg, strip, ruler, label, raf: 0, sig: '', map: null, view: null, tether: null, hL: null, hR: null, flashG: null, drag: null, dragMode: 'pan', dragX0: 0, dragSpan0: 0 };
    boards.set(bd, st);
    const go = () => { if (!st.raf) st.raf = requestAnimationFrame(() => update(st)); };
    st.go = go;
    sc.addEventListener('scroll', go, { passive: true });
    st.ro = new ResizeObserver(go); st.ro.observe(sc); st.ro.observe(strip);
    st.mo = new MutationObserver(go);
    st.mo.observe(svg, { attributes: true, attributeFilter: ['viewBox', 'width'] });
    const rg = svg.querySelector('.udf-l-regions'); if (rg) st.mo.observe(rg, { childList: true, subtree: true, attributes: true });
    const seek = (e,settle=false) => {
      const m = st.map; if (!m) return;
      const r = ruler.getBoundingClientRect();
      let x = (e.clientX - r.left - st.offset)*m.W/r.width; if (m.lh) x = m.W - x;
      const a = m.a0 + (x - m.pad) / Math.max(1, m.W - 2 * m.pad) * (m.a1 - m.a0), g = st.u.geometry;
      let F = g.to;
      if (g.from === 0 && a <= g.wire(0)) F = 0;
      else for (let f = Math.max(1, g.from); f <= g.to; f++) { const w0 = g.wire(f - 1), w1 = g.wire(f); if (a < w1) { F = f - 0.5 + Math.max(0, (a - w0) / Math.max(1, w1 - w0)); break; } }
      if (st.u.glide) st.u.glide(F,settle);
    };
    const edgeZoom = (e) => {
      const m = st.map; if (!m || !st.u.zoomBy || !st.view) return;
      const dx = e.clientX - st.dragX0;
      const sign = st.dragMode === 'zoom-r' ? 1 : -1;
      const wantW = Math.max(18, Math.min(m.W - 2 * m.pad, st.dragSpan0 + dx * sign * (m.lh ? -1 : 1)));
      const curW = parseFloat(st.view.getAttribute('width')) || st.dragSpan0;
      if (curW > 4 && Math.abs(wantW - curW) > 1.2) {
        const factor = curW / wantW;
        const anchor = st.dragMode === 'zoom-r' ? 12 : Math.max(12, st.sc.clientWidth - 12);
        st.u.zoomBy(Math.max(0.82, Math.min(1.22, factor)), anchor);
      }
    };
    ruler.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      try { ruler.setPointerCapture(e.pointerId); } catch (x) {}
      st.drag = e.pointerId;
      const hCls = e.target && e.target.classList;
      if (hCls && hCls.contains('fw-nm-handle')) {
        st.dragMode = hCls.contains('is-l') ? 'zoom-l' : 'zoom-r';
        st.dragX0 = e.clientX;
        st.dragSpan0 = parseFloat(st.view && st.view.getAttribute('width')) || 40;
      } else {
        st.dragMode = 'pan';
        const r=st.view.getBoundingClientRect();
        st.offset=e.clientX>=r.left && e.clientX<=r.right ? e.clientX-(r.left+r.right)/2 : 0;
        if(!st.offset) seek(e);
      }
    });
    ruler.addEventListener('pointermove', (e) => {
      if (st.drag !== e.pointerId) return;
      st.sc.__fwHandAt = performance.now();
      if (st.dragMode === 'pan') seek(e); else edgeZoom(e);
    });
    const end = (e) => { if (st.drag === e.pointerId) {
      if(st.dragMode==='pan' && e.type==='pointerup')seek(e,true);
      st.drag=null;st.dragMode='pan';
    } };
    ruler.addEventListener('pointerup', end); ruler.addEventListener('pointercancel', end);
    // Live sounding-note flashes on minimap
    st.onNotes = (ev) => {
      if (st.strip.hidden || !st.flashG || !st.map) return;
      const midis = ev.detail && ev.detail.midis; if (!midis || !midis.length) return;
      const g = st.u.geometry, inst = st.u.instrument || window.IntervalInstruments?.current();
      if (!g || !inst || !inst.midi) return;
      const m = st.map, X = (a) => { const t = m.pad + (a - m.a0) / Math.max(1, m.a1 - m.a0) * (m.W - 2 * m.pad); return m.lh ? m.W - t : t; };
      for (const midi of midis.slice(0, 6)) {
        for (let s = 0; s < inst.midi.length; s++) {
          if (st.u.scene?.selectString && !st.u.scene.isolate?.has(s)) continue;
          const f = midi - inst.midi[s];
          if (f >= Math.max(g.from, inst.capo || 0, inst.starts?.[s] || 0) && f <= g.to) {
            const dot = document.createElementNS(NS, 'circle');
            dot.setAttribute('class', 'fw-nm-flash');
            dot.setAttribute('cx', X(g.center(f)).toFixed(1));
            dot.setAttribute('cy', '13');
            dot.setAttribute('r', '2.6');
            st.flashG.appendChild(dot);
            const fade=window.IntervalNib?.animate(dot,[{opacity:1},{opacity:0}],4);
            if(fade)fade.onfinish=()=>dot.remove();
            else setTimeout(()=>dot.remove(),240);
            break;
          }
        }
      }
    };
    window.addEventListener('ivl-notes', st.onNotes);
    go();
  }
  function detach(st) {
    if (st.raf) cancelAnimationFrame(st.raf);
    st.sc.removeEventListener('scroll', st.go);
    if (st.onNotes) window.removeEventListener('ivl-notes', st.onNotes);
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
    const run=h.selectString && h.isolate?.size===1 ? h.notes.filter(n=>!n.dim && h.isolate.has(n.s)) : null;
    const sig = [W, a0, a1, g.from, g.to, g.lh ? 1 : 0, padL, padR, st.u.instrument?.id, JSON.stringify(ws),run?.map(n=>n.f+n.kind)].join('|');
    if (sig !== st.sig) {
      st.sig = sig;
      st.strip.style.paddingLeft = padL + 'px'; st.strip.style.paddingRight = padR + 'px';
      const cy = 13, parts = [];
      const xa = Math.min(X(a0), X(a1)), xb = Math.max(X(a0), X(a1));
      parts.push(`<rect class="fw-nm-neck" x="${xa.toFixed(1)}" y="${cy - 3.5}" width="${(xb - xa).toFixed(1)}" height="7" rx="3.5"/>`);
      const DOTS = new Set(st.u.instrument?.inlays?.single || [3,5,7,9,15,17,19,21]), DBL = new Set(st.u.instrument?.inlays?.double || [12,24]);
      const winA = ws.find((w) => w.k === 'a'), winB = ws.find((w) => w.k === 'b');
      const sharedF = winA && winB && winA.to === winB.from ? winA.to : null;
      for (const w of ws) {
        const s0 = w.k === 'b' && sharedF === w.from ? g.center(Math.max(g.from, w.from)) : w.from <= 0 ? a0 : g.wire(Math.max(g.from, w.from) - 1);
        const s1 = w.k === 'a' && sharedF === w.to ? g.center(Math.min(g.to, w.to)) : g.wire(Math.min(g.to, w.to));
        const p = Math.min(X(s0), X(s1)), q = Math.max(X(s0), X(s1));
        parts.push(`<rect class="fw-nm-win t-${w.k}" x="${p.toFixed(1)}" y="${cy - 3.5}" width="${Math.max(2, q - p).toFixed(1)}" height="7" rx="2"/>`);
      }
      for (let f = Math.max(1, g.from); f < g.to; f++) { const x = X(g.wire(f)).toFixed(1); parts.push(`<line class="fw-nm-fret" x1="${x}" x2="${x}" y1="${cy - 2}" y2="${cy + 2}"/>`); }
      if (g.from === 0) { const x = X(g.wire(0)).toFixed(1); parts.push(`<line class="fw-nm-nut" x1="${x}" x2="${x}" y1="${cy - 5}" y2="${cy + 5}"/>`); }
      if(run) for(const n of run){
        const root=n.kind==='tonic';
        parts.push(`<path class="fw-nm-stop" fill="var(--udf-${root?'tonic':'ink'})" transform="translate(${X(g.center(n.f)).toFixed(1)} 13)" d="${IntervalMarks.path(root?'square':'circle',root?3.3:2.45)}"/>`);
      } else for (let f = Math.max(1, g.from); f <= g.to; f++) {
        const c = X(g.center(f));
        if (DOTS.has(f)) parts.push(`<circle class="fw-nm-dot" cx="${c.toFixed(1)}" cy="${cy}" r="1.7"/>`);
        if (DBL.has(f)) parts.push(`<circle class="fw-nm-dot" cx="${(c - 2.4).toFixed(1)}" cy="${cy}" r="1.5"/><circle class="fw-nm-dot" cx="${(c + 2.4).toFixed(1)}" cy="${cy}" r="1.5"/>`);
      }
      parts.push(`<polygon class="fw-nm-tether" points="0,0 ${W.toFixed(1)},0 ${W.toFixed(1)},${cy - 9} 0,${cy - 9}"/>`);
      parts.push(`<g class="fw-nm-flashes"></g>`);
      parts.push(`<rect class="fw-nm-view" y="${cy - 9}" height="18" rx="4"/>`);
      parts.push(`<rect class="fw-nm-handle is-l" y="${cy - 6}" width="3.5" height="12" rx="1.75"/>`);
      parts.push(`<rect class="fw-nm-handle is-r" y="${cy - 6}" width="3.5" height="12" rx="1.75"/>`);
      st.ruler.innerHTML = parts.join('');
      st.tether = st.ruler.querySelector('.fw-nm-tether');
      st.flashG = st.ruler.querySelector('.fw-nm-flashes');
      st.view = st.ruler.querySelector('.fw-nm-view');
      st.hL = st.ruler.querySelector('.fw-nm-handle.is-l');
      st.hR = st.ruler.querySelector('.fw-nm-handle.is-r');
      st.map = { a0, a1, W, pad, lh: g.lh };
      const html = labelFor(ws); if (st.label.innerHTML !== html) st.label.innerHTML = html;
    }
    const p = Math.max(0.75, Math.min(X(Math.max(v0, a0)), X(Math.min(v1, a1)))), q = Math.min(W - 0.75, Math.max(X(Math.max(v0, a0)), X(Math.min(v1, a1))));
    const vw = Math.max(10, q - p);
    st.view.setAttribute('x', p.toFixed(1)); st.view.setAttribute('width', vw.toFixed(1));
    if (st.tether) st.tether.setAttribute('points', `0,0 ${W.toFixed(1)},0 ${(p + vw).toFixed(1)},4 ${p.toFixed(1)},4`);
    if (st.hL) st.hL.setAttribute('x', Math.max(0, p - 1.5).toFixed(1));
    if (st.hR) st.hR.setAttribute('x', Math.min(W - 3.5, p + vw - 2).toFixed(1));
  }
  const scan = (root) => { (root.matches && root.matches('.udf-board') ? [root] : []).concat([...(root.querySelectorAll ? root.querySelectorAll('.udf-board') : [])]).forEach(attach); };
  const mo = new MutationObserver((recs) => {
    for (const r of recs) for (const n of r.addedNodes) if (n.nodeType === 1) scan(n);
    for (const st of boards.values()) if (!st.bd.isConnected) detach(st);
  });
  const start = () => { scan(document.body); mo.observe(document.body, { childList: true, subtree: true }); };
  document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', start) : start();
})();
