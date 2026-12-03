
/* desktop pass v1 */
(() => {
  const wide = () => matchMedia('(min-width:1100px)').matches;
  const mouse = () => matchMedia('(min-width:1100px) and (pointer:fine)').matches;

  // 1. a desktop neck stays whole: a position lights inside it instead of zooming past it
  //    (Fretboard tabs only: Jam, Practice and the Library keep their own framing)
  window.ivDeskRange = (board, range) => {
    try {
      if (!mouse() || !board || !board.fitFw || !range) return range;
      const sc = board.scene;
      if (!sc || !sc.neck || sc.neck.from > 0 || sc.orientation === 'v' || sc.present || sc.fixedFw) return range;
      if (!board.el || !board.el.closest || !board.el.closest('.iv-place-fretboard')) return range;
      const frets = sc.neck.to;
      // iv-atlas v2 fix: fitFw() with fill always answers at least the widest fret, so the old test always passed and the
      // neck was drawn wider than the screen, parked at the nut, with the shape you picked off to the right.
      const whole = { from: 0, to: frets };
      const w0 = board.fitFw(whole), cap = board.fitFw({ from: 0, to: 1 });
      const fits = w0 >= 52, stretch = w0 >= cap - 0.5;
      if (range.from <= 0 && range.to >= frets) return stretch ? Object.assign({}, range, { fill: true }) : Object.assign({}, range, { fill: false });
      return fits ? (stretch ? Object.assign({}, whole, { fill: true }) : whole) : range;
    } catch (e) { return range; }
  };

  // 2. reading links: from the title bar into the tab's own links
  let raf = 0;
  const place = () => {
    raf = 0;
    const host = document.querySelector('.iv-place-fretboard');
    document.querySelectorAll('.iv-dk-read').forEach((a) => { if (!wide()) a.remove(); });
    if (!host || !wide()) return;
    const src = [...document.querySelectorAll('.iv-bar .iv-fb-read')];
    const row = [...host.querySelectorAll('.iv-tool-links, .iv-fb-bar .iv-row')].find((r) => r.offsetParent);
    // drop moved links that no longer belong to this tab
    const want = new Set(src.map((a) => a.getAttribute('href')));
    host.querySelectorAll('.iv-dk-read').forEach((a) => { if (!want.has(a.getAttribute('href')) || a.parentElement !== row) a.remove(); });
    if (!row) return;
    const have = new Set([...row.querySelectorAll('a')].map((a) => a.getAttribute('href')));
    for (const a of src) {
      const h = a.getAttribute('href');
      if (have.has(h)) continue;
      const c = a.cloneNode(true);
      c.classList.remove('iv-fb-read');
      c.classList.add('iv-dk-read');
      c.removeAttribute('data-k');
      c.addEventListener('click', (ev) => { ev.preventDefault(); a.click(); });
      row.appendChild(c);
      have.add(h);
    }
  };
  const mo = new MutationObserver((ms) => {
    for (const m of ms) if (m.target.closest && !m.target.closest('.udf-board')) { if (!raf) raf = requestAnimationFrame(place); return; }
  });

  // 3. the key panel closes on a click outside it (mouse only; Escape already closes it)
  document.addEventListener('pointerdown', (ev) => {
    if (ev.pointerType !== 'mouse' || !mouse()) return;
    const p = document.querySelector('dialog.iv-panel[open]');
    if (!p || p.contains(ev.target)) return;
    if (ev.target.closest && ev.target.closest('[data-k="ctx-chip"], dialog[open]:not(.iv-panel)')) return;
    p.close();
  }, true);

  // 4. a search box keeps focus and caret while you type
  const guard = { el: null, at: 0, sel: null, user: 0 };
  const isSearch = (t) => t && t.tagName === 'INPUT' && (t.type === 'search' || t.type === 'text');
  document.addEventListener('input', (ev) => {
    const t = ev.target;
    if (!isSearch(t)) return;
    guard.el = t; guard.at = performance.now();
    guard.sel = [t.selectionStart, t.selectionEnd];
    guard.key = t.dataset.k || t.dataset.r || t.getAttribute('aria-label') || '';
  }, true);
  const mark = () => { guard.user = performance.now(); };
  document.addEventListener('pointerdown', mark, true);
  document.addEventListener('keydown', (ev) => { if (ev.key === 'Tab' || ev.key === 'Escape' || ev.key === 'Enter' || ev.key.startsWith('Arrow')) mark(); }, true);
  document.addEventListener('focusout', (ev) => {
    const t = ev.target;
    if (t !== guard.el) return;
    const now = performance.now();
    if (now - guard.at > 600 || now - guard.user < 400) return;
    requestAnimationFrame(() => {
      if (performance.now() - guard.user < 400) return;
      const a = document.activeElement;
      if (a && a !== document.body && a !== document.documentElement && isSearch(a)) return;
      let el = t;
      if (!el.isConnected) {
        // the box was rebuilt: find its replacement
        el = [...document.querySelectorAll('input')].find((i) => isSearch(i) && i.offsetParent && (i.dataset.k || i.dataset.r || i.getAttribute('aria-label') || '') === guard.key);
      }
      if (!el || !el.offsetParent) return;
      try {
        el.focus({ preventScroll: true });
        if (guard.sel && el.value.length >= guard.sel[1]) el.setSelectionRange(guard.sel[0], guard.sel[1]);
      } catch (e) {}
    });
  }, true);

  const start = () => { place(); mo.observe(document.body, { childList: true, subtree: true }); };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
  addEventListener('resize', () => { if (!raf) raf = requestAnimationFrame(place); });
})();
