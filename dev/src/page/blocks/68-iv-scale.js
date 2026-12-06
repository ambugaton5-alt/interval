/* =====================================================================
   Interval · size on screen (pc-uke-4, 6 Dec 2026). Chris: "Can't you make it so it scales adaptively depending on
   resolution and screen size?" A page can't know how big a screen is in inches or how far away the player sits. It
   does know the window in CSS px, and on a desktop the system's own scaling keeps a CSS px near the same physical size
   (about 96 to 110 a inch), so a window's CSS size stands for its physical size. This block sizes the whole app to the
   window (`Auto`), times a viewing distance the player picks in Settings › Appearance (`Size on screen`).

   How: the page is zoomed (`html { zoom }`), as Chrome's own zoom would, and every script is shown the window that
   zoom leaves: innerWidth/innerHeight and the visual viewport divided by the zoom, devicePixelRatio multiplied by it
   (so every canvas, the lit neck's included, draws at the screen's real pixels), and every position the page reads
   (getBoundingClientRect, getClientRects, getScreenCTM, pointer and touch coordinates, elementFromPoint) in the
   zoomed page's own CSS px, which is what styles are written in. With the zoom at 1 nothing is patched at all.
   Canon: dev/project/handoffs/pc-uke.md, C2d. Test: tests/scale.py.
   ===================================================================== */
(function () {
  'use strict';
  if (window.IntervalScale) return;
  const KEY = 'interval.scale.v1';
  const W = window, DE = document.documentElement;
  const own = (o, n) => Object.getOwnPropertyDescriptor(o, n);
  const dIW = own(W, 'innerWidth') || own(Window.prototype, 'innerWidth');
  const dIH = own(W, 'innerHeight') || own(Window.prototype, 'innerHeight');
  const dPR = own(W, 'devicePixelRatio') || own(Window.prototype, 'devicePixelRatio');
  if (!dIW || !dIW.get || !dIH || !dIH.get || !dPR || !dPR.get || !('zoom' in DE.style)) { W.IntervalScale = Object.freeze({ z: () => 1, pref: () => 'off', set() {}, auto: () => 1 }); return; }
  const rIW = () => dIW.get.call(W), rIH = () => dIH.get.call(W), rPR = () => dPR.get.call(W);

  // the viewing distance the player picked; Auto sizes to the window alone
  const FACTOR = { auto: 1, desk: 0.85, seat: 1.15, room: 1.5 };
  const pref = () => { let p = 'auto'; try { p = localStorage.getItem(KEY) || 'auto'; } catch (e) {} return p === 'off' || FACTOR[p] ? p : 'auto'; };
  const touchOnly = () => { try { return matchMedia('(pointer: coarse)').matches && !matchMedia('(any-pointer: fine)').matches; } catch (e) { return false; } };
  // the design's comfortable window is about 1720 x 700 CSS px (an ultrawide at 200%): a window twice that is drawn
  // twice as large. Never below 100%, never so large the app has less than 1100 x 600 to lay out in.
  function auto(p) {
    const w = rIW(), h = rIH();
    if (touchOnly() || w < 1200) return 1;
    let z = Math.min(w / 1720, h / 700) * (FACTOR[p] || 1);
    z = Math.min(z, w / 1100, h / 600, 3);
    if (Math.floor(Math.min(w / 1100, h / 600) * 4) / 4 < Math.round(z * 4) / 4) z = Math.floor(Math.min(w / 1100, h / 600) * 4) / 4;
    // in quarter steps, as a screen's own scaling does: CSS px land on whole device pixels (a 24 px target stays 24)
    return Math.max(1, Math.round(z * 4) / 4);
  }
  let Z = 1;

  // ---- what every script is shown while the page is zoomed (installed once, inert at Z = 1)
  let patched = false;
  function patch() {
    if (patched) return;
    patched = true;
    const wrapGet = (o, n, f) => { const d = own(o, n); if (!d || !d.get) return; Object.defineProperty(o, n, { configurable: true, enumerable: d.enumerable, get() { const v = d.get.call(this); return Z === 1 ? v : f(v); }, set: d.set }); };
    const div = (v) => v / Z;
    Object.defineProperty(W, 'innerWidth', { configurable: true, enumerable: true, get: () => rIW() / Z, set: dIW.set });
    Object.defineProperty(W, 'innerHeight', { configurable: true, enumerable: true, get: () => rIH() / Z, set: dIH.set });
    Object.defineProperty(W, 'devicePixelRatio', { configurable: true, enumerable: true, get: () => rPR() * Z, set: dPR.set });
    if (W.VisualViewport) for (const n of ['width', 'height', 'offsetLeft', 'offsetTop', 'pageLeft', 'pageTop']) wrapGet(VisualViewport.prototype, n, div);
    const q = (v) => Math.round((v / Z) * 1e4) / 1e4, R = (r) => new DOMRect(q(r.x), q(r.y), q(r.width), q(r.height)); // (a 24 px target at 110% stays 24, not 23.9999)
    for (const P of [Element.prototype, Range.prototype]) {
      const g = P.getBoundingClientRect, gs = P.getClientRects;
      P.getBoundingClientRect = function () { const r = g.call(this); return Z === 1 ? r : R(r); };
      P.getClientRects = function () { const l = gs.call(this); if (Z === 1) return l; const a = Array.from(l, R); a.item = (i) => a[i] || null; return a; };
    }
    for (const n of ['clientX', 'clientY', 'x', 'y', 'pageX', 'pageY', 'movementX', 'movementY']) wrapGet(MouseEvent.prototype, n, div);
    if (W.Touch) for (const n of ['clientX', 'clientY', 'pageX', 'pageY', 'radiusX', 'radiusY']) wrapGet(Touch.prototype, n, div);
    for (const n of ['elementFromPoint', 'elementsFromPoint']) {
      const f = Document.prototype[n]; if (!f) continue;
      Document.prototype[n] = function (x, y) { return f.call(this, x * Z, y * Z); };
    }
    if (W.SVGGraphicsElement) {
      const g = SVGGraphicsElement.prototype.getScreenCTM;
      SVGGraphicsElement.prototype.getScreenCTM = function () { const m = g.call(this); return !m || Z === 1 ? m : new DOMMatrix([m.a / Z, m.b / Z, m.c / Z, m.d / Z, m.e / Z, m.f / Z]); };
    }
    if (W.IntersectionObserverEntry) for (const n of ['boundingClientRect', 'intersectionRect', 'rootBounds']) wrapGet(IntersectionObserverEntry.prototype, n, (r) => (r ? R(r) : r));
  }

  // a short window (a laptop at 768, an ultrawide at 200%) is told so by an attribute, since CSS media queries see the
  // real window, not the zoomed one
  function mark() {
    const h = rIH() / Z, w = rIW() / Z;
    DE.toggleAttribute('data-short', w >= 1100 && h <= 900);
    DE.dataset.scale = String(Z);
    // and vh and vw measure the real window too: the build writes every viewport length as calc(N*var(--iv-vh,1vh))
    // (dev/tools/page.py.txt vunits), and these hold one hundredth of the zoomed window
    for (const [k, v] of [['--iv-vh', h], ['--iv-vw', w]]) Z === 1 ? DE.style.removeProperty(k) : DE.style.setProperty(k, `${(v / 100).toFixed(3)}px`);
  }
  function apply(why) {
    const z = pref() === 'off' ? 1 : auto(pref());
    if (z !== 1) patch();
    const was = Z;
    Z = z;
    DE.style.zoom = Z === 1 ? '' : String(Z);
    mark();
    if (was !== Z && why !== 'start') W.dispatchEvent(new Event('resize'));
  }
  let rt = 0;
  W.addEventListener('resize', (e) => { if (!e.isTrusted) return; clearTimeout(rt); rt = setTimeout(() => apply('resize'), 120); });
  apply('start');
  W.IntervalScale = Object.freeze({
    z: () => Z,
    pref,
    auto: () => auto(pref() === 'off' ? 'auto' : pref()),
    set(p) { try { localStorage.setItem(KEY, p); } catch (e) {} apply('set'); },
  });
})();
