/* terms v1 hook (30 Nov 2026; canon dev/design/TERMS.md). Term cards load on demand: terms.js (the linker, the card and
   Library › Terms, about 20 KB) and terms.json (about 300 terms, 42 KB gzipped) arrive the first time a reading opens, a
   tool's "?" opens, a term is tapped, Find or Library search is used, or Library › Terms is visited; never before the
   first tap, so first load carries only this hook. One click handler serves every [data-term] in the app: dotted words,
   the neck legends' words, the cards' own links and the Terms index. */
(function () {
  'use strict';
  var SRC = 'terms.js?v=@@HASH:terms.js@@', p = null;
  window.__ivTermsData = 'terms.json?v=@@HASH:terms.json@@';
  function load() {
    return p || (p = new Promise(function (ok, no) {
      if (window.IVTerms) return window.IVTerms.ready.then(ok, function (e) { p = null; no(e); });
      var s = document.createElement('script');
      s.src = SRC;
      s.onload = function () { window.IVTerms ? window.IVTerms.ready.then(ok, function (e) { p = null; no(e); }) : no(new Error('terms.js did not define IVTerms')); };
      s.onerror = function (e) { s.remove(); p = null; no(e); };
      document.head.appendChild(s);
    }));
  }
  var warn = function (e) { console.warn('Interval: term cards did not load', e); };
  window.ivTermsLoad = load;
  window.ivTermsReady = function () { return !!(window.IVTerms && window.IVTerms.data); };
  /** Link the first use of each term inside el. o: { reading, inst, exclude } */
  window.ivTermsScan = function (el, o) { if (el) load().then(function (T) { T.scan(el, o || {}); }, warn); };
  window.ivTermsFind = function () { return window.ivTermsReady() ? window.IVTerms.findEntries() : []; };
  window.ivTermsOpen = function (id, anchor) { return load().then(function (T) { T.open(id, anchor || null, {}); }, warn); };

  // Library › Terms (#/library/terms, #/library/terms/<id>); the Library's route asks here first
  window.IVTermsRoute = function (place, t, e) {
    // shelf v3: Terms is a tab of the Library (lib2.js), which draws it; this draws the old index only until lib2.js arrives
    if (place.s3Route || !t || t[0] !== 'terms') return false;
    place.current = 'terms';
    var want = location.hash;
    if (!window.ivTermsReady()) place.view.replaceChildren(Object.assign(document.createElement('p'), { className: 'iv-note', textContent: 'Opening the terms…' }));
    load().then(function (T) { location.hash === want && !place.s3Route && T.index(place, t[1] || null, e || {}); }, function () {
      place.view.replaceChildren(Object.assign(document.createElement('p'), { className: 'iv-note', textContent: 'The terms couldn’t load. Check your connection, then open this page again.' }));
    });
    place.api && place.api.setTitle && place.api.setTitle('library', 'Library');
    return true;
  };

  document.addEventListener('click', function (ev) {
    var a = ev.target && ev.target.closest && ev.target.closest('[data-term]');
    if (!a || ev.defaultPrevented || ev.button > 0 || ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.altKey) return;
    var off = document.documentElement.dataset.terms === 'off' && !a.closest('.iv-term-card, .iv-terms-index, .iv-term-hit');
    if (off) return;
    ev.preventDefault();
    ev.stopPropagation();
    var kb = ev.detail === 0, id = a.getAttribute('data-term');
    load().then(function (T) { T.toggle(id, a, { keyboard: kb }); }, warn);
  }, true);
  // Library search: a term typed into the shelf's search gets its card at the top of the results
  document.addEventListener('input', function (ev) {
    var i = ev.target;
    if (!i || !i.closest || !i.closest('.iv-lx-search')) return;
    clearTimeout(searchTimer);
    load().then(function (T) { clearTimeout(searchTimer); searchTimer = setTimeout(function () { T.libSearch(i); }, 170); }, warn);
  }, true);
  var searchTimer = 0;
})();
