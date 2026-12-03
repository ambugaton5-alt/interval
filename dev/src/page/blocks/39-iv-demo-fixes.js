/* iv-demo-fixes v1: back closes sheets, pause on leave, page colour follows theme */
(() => {
  'use strict';
  // ---- 1. Back closes the open sheet
  const open = new Set();
  const isModal = (d) => d.tagName === 'DIALOG' && d.open && !d.hasAttribute('data-no-back');
  const topDialog = () => { const a = [...document.querySelectorAll('dialog[open]')].filter(isModal); return a[a.length - 1] || null; };
  const closeDialog = (d) => {
    const x = d.querySelector('[data-k$="-close"], .iv-sheet-head button[aria-label="Close"], button[aria-label="Close"]');
    if (x) { x.click(); if (!d.open) return; }
    const ev = new Event('cancel', { cancelable: true }); d.dispatchEvent(ev);
    if (!ev.defaultPrevented && d.open) d.close();
  };
  let popping = false, ownBack = false;
  const onOpen = (d) => {
    if (open.has(d)) return; open.add(d);
    try { history.pushState({ ivSheet: (history.state && history.state.ivSheet || 0) + 1 }, '', location.href); } catch (e) {}
  };
  const onClose = (d) => {
    if (!open.has(d)) return; open.delete(d);
    if (popping) return;
    const href = location.href;
    setTimeout(() => { // give back our entry only if nothing navigated meanwhile
      try { if (location.href === href && history.state && history.state.ivSheet) { ownBack = true; history.back(); } } catch (e) {}
    }, 0);
  };
  addEventListener('popstate', () => {
    if (ownBack) { ownBack = false; return; }
    const d = topDialog();
    if (d && open.has(d)) { popping = true; try { closeDialog(d); } finally { open.delete(d); popping = false; } }
  });
  const scan = () => { document.querySelectorAll('dialog').forEach((d) => { if (isModal(d)) onOpen(d); else if (open.has(d)) onClose(d); }); };
  new MutationObserver((ms) => { for (const m of ms) if (m.type === 'childList' || (m.target.tagName === 'DIALOG')) { scan(); break; } })
    .observe(document.documentElement, { subtree: true, childList: true, attributes: true, attributeFilter: ['open'] });

  // ---- 3. Music pauses when you navigate away from it
  // leave release v1: it lets go over about a beat (a quarter second to six tenths) instead of cutting off
  const placeKey = (h) => { const p = String(h || '').replace(/^[^#]*#/, '').replace(/^\/+/, '').split(/[?&]/)[0].split('/'); return (p[0] === 'fretboard' || p[0] === 'library') ? p[0] + '/' + (p[1] || '') : p[0]; };
  const beatMs = (a) => { let bpm = 0; try { bpm = +((a && a.current && a.current()) || {}).tempo || 0; } catch (e) {} return Math.max(250, Math.min(600, bpm > 0 ? 60000 / bpm : 450)); };
  // popstate comes the moment the address changes and the app draws the new place from it; hashchange only after
  // that drawing. Listening first, on both, starts the fade the moment you leave (the app's own listeners follow).
  let lastHash = location.hash;
  const onNav = () => {
    const now = location.hash; if (now === lastHash) return;
    const was = lastHash; lastHash = now;
    if (placeKey(was) === placeKey(now)) return;
    const a = window.interval && window.interval.audio;
    try { if (a) a.stopAll(beatMs(a)); } catch (err) {}
  };
  addEventListener('popstate', onNav, { capture: true });
  addEventListener('hashchange', onNav, { capture: true });

  // ---- 5. The page behind the app follows the theme
  let meta = document.querySelector('meta[name="theme-color"]');
  const paint = () => {
    const iv = document.querySelector('.iv'); if (!iv) return;
    const bg = getComputedStyle(iv).backgroundColor; if (!bg || bg === 'rgba(0, 0, 0, 0)') return;
    document.documentElement.style.backgroundColor = bg; document.body.style.backgroundColor = bg;
    if (!meta) { meta = document.createElement('meta'); meta.name = 'theme-color'; document.head.appendChild(meta); }
    const m = bg.match(/\d+/g); if (m) meta.content = '#' + m.slice(0, 3).map((x) => (+x).toString(16).padStart(2, '0')).join('');
  };
  const watch = () => { const iv = document.querySelector('.iv'); if (!iv) return setTimeout(watch, 200); paint(); new MutationObserver(paint).observe(iv, { attributes: true, attributeFilter: ['data-theme', 'class', 'style'] }); };
  if (document.readyState === 'loading') addEventListener('DOMContentLoaded', watch); else watch();
  matchMedia('(prefers-color-scheme: dark)').addEventListener?.('change', () => setTimeout(paint, 50));
})();
