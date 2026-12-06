/* stand v1 hook (1 Dec 2026; canon dev/design/STAND.md). stand.js (the pins, the strip, the fact card; its own
   built from dev/src/stand/) arrives on the first tap or key anywhere, or with a place's strip once the player has
   something on the stand; a new player's first paint carries only this hook. facts.json is fetched by stand.js the first time the Stand opens. */
(function () {
  'use strict';
  // stand home v1 (5 Dec 2026; STAND.md, "The Stand as the hub"); the only home since integrate-1 (6 Dec 2026, Chris:
  // "without having the settings option to select them"): the shell puts the Stand first of five places and opens on
  // it, and stand.js comes with the first paint.
  try { localStorage.removeItem('interval.standhome'); } catch (e) { /* private mode */ }
  window.IntervalStandHome = { on: true };
  document.documentElement.dataset.standhome = 'on';
  var SRC = 'stand.js?v=@@HASH:stand.js@@', p = null, q = [];
  window.__ivFactsData = 'facts.json?v=@@HASH:facts.json@@';
  function load() {
    return p || (p = new Promise(function (ok, no) {
      if (window.IVStand) return ok(window.IVStand);
      var s = document.createElement('script');
      s.src = SRC;
      s.onload = function () { window.IVStand ? (q.splice(0).forEach(function (e) { window.IVStand.fill(e); }), ok(window.IVStand)) : no(new Error('stand.js did not define IVStand')); };
      s.onerror = function (e) { s.remove(); p = null; no(e); };
      document.head.appendChild(s);
    }));
  }
  var quiet = function () {};
  window.ivStandLoad = load;
  /** A place calls this with the empty element where its strip goes. */
  window.ivStandSlot = function (host) {
    if (window.IVStand) return window.IVStand.fill(host);
    q.push(host);
    var any = false;
    try { var d = JSON.parse(localStorage.getItem('interval.stand.v1') || '{}'); any = !!((d.pins && d.pins.length) || (d.lately && d.lately.length)); } catch (e) { any = false; }
    any && load().catch(quiet);
  };
  var first = function () { removeEventListener('pointerdown', first, true); removeEventListener('keydown', first, true); load().catch(quiet); };
  addEventListener('pointerdown', first, true); addEventListener('keydown', first, true);
})();
