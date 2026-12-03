/* iv-chords v1 (iv-chords-shared v1): Library › Chord book. The Library place hands its route here first; the chord pages load on
   demand from chords.js. Also: a chord symbol typed into Library search
   opens that chord (shelf v3: the common chords live on the Library's Chords tab, lib2.js). */
(function () {
  'use strict';
  var tag = null;
  function load(ok, bad) {
    if (window.IVCH) return ok();
    if (!tag) { tag = document.createElement('script'); tag.id = 'iv-chords-js'; tag.src = 'chords.js'; tag.addEventListener('error', function () { tag.remove(); tag = null; }); document.head.appendChild(tag); }
    tag.addEventListener('load', ok, { once: true });
    tag.addEventListener('error', bad, { once: true });
  }
  // reading tools v1: a lesson's chord cards draw the book's own grips, so they load the book the same way
  window.IVChordsLoad = function () { return new Promise(function (ok, bad) { load(ok, bad); }); };
  var ascii = function (s) { return String(s || '').trim().replace(/♯/g, '#').replace(/♭/g, 'b'); };
  var href = function (sym) { return '#/library/chords/' + encodeURIComponent(ascii(sym)); };
  function noun() { try { var I = window.IntervalInstruments.current(); return I.instrument.noun || I.instrument.name.toLowerCase(); } catch (e) { return 'guitar'; } }
  var pretty = function (s) { return s.replace(/#/g, '♯').replace(/(^[A-G])b/, '$1♭'); };
  // a chord symbol someone typed, strict enough that "a" or "capo" is not one
  function chordIn(q) {
    q = ascii(q);
    var C = window.FWChart;
    if (!C || !q || q.length > 14 || /\s/.test(q)) return null;
    var p = null; try { p = C.parse(q); } catch (e) {}
    if (!p || p.simplified) return null;
    if (!/^[A-G]/.test(q) && !p.q) return null;
    return q;
  }
  function hit(sym) {
    var li = document.createElement('li');
    li.className = 'iv-lx-item ivc-hit';
    li.innerHTML = '<a class="iv-lx-card" href="' + href(sym) + '" data-k="lib-chord-hit"><span class="iv-lx-kind">Chord</span><strong class="iv-lx-title">' + pretty(sym) + '</strong><span class="iv-lx-sum">Every way to hold it on your ' + noun() + ', with charts you can hear.</span></a>';
    li.dataset.sym = sym;
    return li;
  }
  var queued = false;
  function tidy(place) {
    queued = false;
    var v = place.view; if (!v || place.current === 'chords') return;
    var inp = v.querySelector('.iv-lx-search input'), res = v.querySelector('.iv-lx-results');
    if (!inp || !res) return;
    // iv-chords-everywhere v1: the generic words (chord, grips, voicings...) find the Chord book itself, first
    var gen = /^(chords?|chord (book|charts?|shapes?|grips?|library|dictionary|finder)|grips?|voicings?|barre chords?|open chords?|chord boxe?s?)$/i.test(inp.value.trim()), bk = res.querySelector('.ivc-book');
    if (bk && !gen) bk.remove();
    if (gen && !bk) { var li = document.createElement('li'); li.className = 'iv-lx-item ivc-hit ivc-book'; li.dataset.sym = '*';
      li.innerHTML = '<a class="iv-lx-card" href="#/library/chords" data-k="lib-book-hit"><span class="iv-lx-kind">Chord book</span><strong class="iv-lx-title">Every grip for every chord</strong><span class="iv-lx-sum">Open, barre and CAGED shapes, triads, drop 2 and drop 3, worked out for your ' + noun() + '. Press a chart to hear it.</span></a>';
      var ul0 = res.querySelector('ul.iv-lx-list'); if (ul0) ul0.insertBefore(li, ul0.firstChild); else { ul0 = document.createElement('ul'); ul0.className = 'iv-lx-list is-results'; ul0.appendChild(li); res.insertBefore(ul0, res.firstChild); } }
    var sym = chordIn(inp.value), old = res.querySelector('.ivc-hit:not(.ivc-book)');
    if (old && (!sym || old.dataset.sym !== sym)) old.remove();
    if (sym && !res.querySelector('.ivc-hit')) {
      var ul = res.querySelector('ul.iv-lx-list');
      if (ul) ul.insertBefore(hit(sym), ul.firstChild);
      else { ul = document.createElement('ul'); ul.className = 'iv-lx-list is-results'; ul.appendChild(hit(sym)); res.insertBefore(ul, res.firstChild); }
    }
  }
  function watch(place) {
    if (place.__ivcWatch || !place.view) return;
    place.__ivcWatch = new MutationObserver(function () { if (!queued) { queued = true; requestAnimationFrame(function () { tidy(place); }); } });
    place.__ivcWatch.observe(place.view, { childList: true, subtree: true });
    place.view.addEventListener('input', function (ev) { if (ev.target && ev.target.closest && ev.target.closest('.iv-lx-search')) setTimeout(function () { tidy(place); }, 140); });
    tidy(place);
  }
  window.IVCHHook = function (place, t, e) {
    watch(place);
    if (!t || t[0] !== 'chords') return false;
    // shelf v3: #/library/chords is the Library's Chords tab (lib2.js); one chord's page stays here
    if (!t[1] && place.s3Route) return false;
    var go = function () {
      if (!place.chOn) { Object.assign(place, window.IVCH(Object.assign({}, window.IVHost, { api: place.api }))); place.chOn = true; }
      place.chRoute(t, e || {});
    };
    if (window.IVCH) { go(); return true; }
    place.current = 'chords';
    var wait = document.createElement('p'); wait.className = 'ivc-wait'; wait.textContent = 'Opening the chords…';
    place.view.replaceChildren(wait);
    load(go, function () {
      wait.textContent = 'The chords didn’t load. Check the connection, then ';
      var b = document.createElement('button'); b.type = 'button'; b.className = 'iv-btn is-small'; b.textContent = 'try again';
      b.onclick = function () { window.IVCHHook(place, t, e); }; wait.appendChild(b);
    });
    return true;
  };
})();
