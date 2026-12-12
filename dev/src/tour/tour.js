/* Interval · welcome tour
   A first-run walk through the four places, with two things to actually do on the way.
   Starts by itself once, on a first visit to the front door; replay from Settings or Find.
   No dependencies; reads the app through window.interval and plain DOM. */
(function () {
  'use strict';
  var KEY = 'interval.tour.v1';
  var reduce = function () { return window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches; };
  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };
  var visible = function (el) { if (!el) return false; var r = el.getBoundingClientRect(); return r.width > 0 && r.height > 0; };
  var store = { get: function () { try { return IntervalStore.get(KEY); } catch (e) { return 'done'; } },
                set: function (v) { try { IntervalStore.set(KEY, v); } catch (e) {} } };
  var api = function () { return window.interval && window.interval.api; };

  function h(tag, attrs, kids) {
    var el = document.createElement(tag);
    for (var k in attrs || {}) {
      if (k === 'html') el.innerHTML = attrs[k];
      else if (k.slice(0, 2) === 'on') el.addEventListener(k.slice(2), attrs[k]);
      else if (attrs[k] != null) el.setAttribute(k, attrs[k]);
    }
    (kids || []).forEach(function (c) { if (c != null) el.appendChild(typeof c === 'string' ? document.createTextNode(c) : c); });
    return el;
  }

  // ------------------------------------------------------------------ sound
  function play(midis, gap) {
    try {
      var a = window.interval && window.interval.audio;
      var prefs = api() && api().context.prefs();
      if (!a || (prefs && prefs.sound === false)) return;
      a.unlock && a.unlock();
      midis.forEach(function (m, i) { setTimeout(function () { try { a.audition(m); } catch (e) {} }, i * (gap || 0)); });
    } catch (e) {}
  }
  var EM = [40, 47, 52, 55, 59, 64];

  // ------------------------------------------------------------------ the little lit neck on the welcome card
  function neckSVG() {
    var NUT = 48, FW = 60, Y = function (s) { return 20 + (s - 1) * 22; };
    var X = function (f) { return f === 0 ? 27 : NUT + (f - 0.5) * FW; };
    var o = '<svg class="ivt-neck" viewBox="0 0 300 150" aria-hidden="true"><defs><radialGradient id="ivt-lamp"><stop offset="0" class="ivt-pool-s" stop-opacity="1.0"/><stop offset="0.125" class="ivt-pool-s" stop-opacity="0.879"/><stop offset="0.25" class="ivt-pool-s" stop-opacity="0.625"/><stop offset="0.375" class="ivt-pool-s" stop-opacity="0.393"/><stop offset="0.5" class="ivt-pool-s" stop-opacity="0.233"/><stop offset="0.625" class="ivt-pool-s" stop-opacity="0.131"/><stop offset="0.75" class="ivt-pool-s" stop-opacity="0.067"/><stop offset="0.875" class="ivt-pool-s" stop-opacity="0.027"/><stop offset="1" class="ivt-pool-s" stop-opacity="0"/></radialGradient><clipPath id="ivt-lit"><rect x="6" y="6" width="288" height="138" rx="12"/></clipPath></defs>';
    o += '<rect x="6" y="6" width="288" height="138" rx="12" class="ivt-board"/>';
    for (var f = 1; f <= 4; f++) o += '<line x1="' + (NUT + f * FW) + '" y1="14" x2="' + (NUT + f * FW) + '" y2="136" class="ivt-fret"/>';
    o += '<line x1="' + NUT + '" y1="12" x2="' + NUT + '" y2="138" class="ivt-nut"/>';
    o += '<circle cx="' + (NUT + 2.5 * FW) + '" cy="75" r="3.4" class="ivt-inlay"/>';
    for (var s = 1; s <= 6; s++) o += '<line x1="12" y1="' + Y(s) + '" x2="290" y2="' + Y(s) + '" class="ivt-str" style="stroke-width:' + (0.9 + s * 0.32).toFixed(2) + 'px;--d:' + (s * 40) + 'ms"/>';
    [[6, 0, 'E'], [5, 2, 'B'], [4, 2, 'E'], [3, 0, 'G'], [2, 0, 'B'], [1, 0, 'E']].forEach(function (n, i) {
      var cx = X(n[1]), cy = Y(n[0]), root = n[2] === 'E';
      o += '<g class="ivt-n' + (root ? ' is-root' : '') + '" style="--i:' + i + '">' +
        '<circle class="ivt-glow" cx="' + cx + '" cy="' + cy + '" r="36" fill="url(#ivt-lamp)" clip-path="url(#ivt-lit)"/>' +
        (root ? '<rect class="ivt-mark" x="' + (cx - 9.5) + '" y="' + (cy - 9.5) + '" width="19" height="19" rx="4"/>'
              : '<circle class="ivt-mark" cx="' + cx + '" cy="' + cy + '" r="10"/>') +
        '<text x="' + cx + '" y="' + (cy + 4) + '" text-anchor="middle">' + n[2] + '</text></g>';
    });
    return o + '</svg>';
  }

  // ------------------------------------------------------------------ steps
  var tabsRect = function () {
    var names = ['Map', 'Intervals', 'Modes', 'Keys', 'Chords', 'Lenses'];
    var els = $$('header.iv-bar button').filter(function (b) { return names.indexOf((b.textContent || '').trim()) >= 0 && visible(b); });
    if (!els.length) return null;
    var r = els.map(function (e) { return e.getBoundingClientRect(); });
    var L = Math.min.apply(null, r.map(function (x) { return x.left; })), T = Math.min.apply(null, r.map(function (x) { return x.top; }));
    var R = Math.max.apply(null, r.map(function (x) { return x.right; })), B = Math.max.apply(null, r.map(function (x) { return x.bottom; }));
    var vw = document.documentElement.clientWidth;
    return { left: Math.max(4, L), top: T, right: Math.min(vw - 4, R), bottom: B };
  };

  var STEPS = [
    { id: 'places', place: '#/fretboard/map', target: function () { return $('nav.iv-nav'); },
      title: 'Four places',
      body: 'Everything in Interval lives in four places. <b>Fretboard</b> to explore, <b>Library</b> to learn, <b>Practice</b> to drill and <b>Jam</b> to play with a band.' },
    { id: 'neck', place: '#/fretboard/map', target: function () { return $('.udf-board'); }, interactive: 'neck',
      title: 'The neck',
      body: 'Your guitar, drawn the way TAB draws it: string 1 at the top, frets along the bottom.',
      hint: 'Tap any note on the neck. Two fingers move you along it.',
      done: 'Hear it? Every other place that note lives is marked now. Most notes have several addresses on a guitar, and seeing them all at once is how the neck starts to make sense.' },
    { id: 'key', place: '#/fretboard/map', target: function () { return $('[data-k="ctx-chip"]'); },
      title: 'Your key',
      body: 'Everything is set to this key. Change it here and the whole app follows: the neck, the examples in lessons, practice and the band. Undo is always one tap away.' },
    { id: 'learn', place: '#/library', target: function () { return $('.iv-lx-paths') || $('.iv-lx-main'); },
      title: 'Start here',
      body: 'New to guitar? These five-minute lessons go in order, from tuning up to your first song. Every example plays out loud and lights up on the neck.' },
    { id: 'practice', place: '#/practice', target: function () { return $('[data-k="pr-play.changes"]') || $('.iv-pr-drill'); },
      title: 'Short sessions',
      body: 'Practice is for a few focused minutes. <b>Chord changes</b> coaches your fingers through a switch, and the quick quizzes pull notes out of memory, which is what makes them stick.' },
    { id: 'jam', place: '#/jam', target: function () { return $('[data-k="jam-play"]'); }, interactive: 'jam', pad: 10,
      title: 'A band on call',
      body: 'Pick a style, press Play and improvise. The neck shows which notes fit the chord you&#8217;re on, and where to aim next.',
      hint: 'Press Play, or just carry on.',
      done: 'That&#8217;s the band. Watch the neck: notes light as they&#8217;re played, and the ringed ones are where the next chord wants you to go.' },
  ];

  // ------------------------------------------------------------------ state
  var S = null;

  function waitFor(fn, ms) {
    return new Promise(function (res) {
      var t0 = performance.now();
      (function poll() {
        var v = null; try { v = fn(); } catch (e) {}
        var ok = v && (v.getBoundingClientRect ? visible(v) : true);
        if (ok || performance.now() - t0 > (ms || 2500)) return res(ok ? v : null);
        setTimeout(poll, 60);
      })();
    });
  }

  function go(hash) {
    if (!hash) return;
    if (location.hash.replace(/\?.*$/, '') !== hash) location.hash = hash;
  }

  function rectOf(t) {
    if (!t) return null;
    var r = t.getBoundingClientRect ? t.getBoundingClientRect() : t;
    return { left: r.left, top: r.top, right: r.right, bottom: r.bottom, width: r.right - r.left, height: r.bottom - r.top };
  }

  function closeDialogs() {
    $$('dialog[open]').forEach(function (d) { try { d.close(); } catch (e) {} });
  }

  function build() {
    // The welcome card is centered from its first layout. Adding this class
    // after focus can slide half the card off a phone during the fade.
    var root = h('div', { class: 'ivt-root is-center', 'data-ivt': '1' });
    // the theme's colours live on the app's .iv element, not on <html>; carry them over
    var themed = $('#app > .iv') || $('.iv');
    if (themed) {
      var cs = getComputedStyle(themed);
      ['--iv-sans', '--iv-serif', '--iv-raised', '--iv-ink', '--iv-ink-2', '--iv-ink-3', '--iv-line', '--iv-shadow', '--iv-shadow-lg',
       '--iv-accent', '--iv-a', '--iv-focus', '--iv-surface', '--iv-sunken', '--udf-board', '--udf-fret', '--udf-inlay', '--udf-string']
        .forEach(function (v) { var x = cs.getPropertyValue(v); if (x) root.style.setProperty(v, x.trim()); });
    }
    var hole = h('div', { class: 'ivt-hole' });
    var blocks = [0, 1, 2, 3].map(function () { return h('div', { class: 'ivt-block' }); });
    var cover = h('div', { class: 'ivt-cover' });
    var card = h('div', { class: 'ivt-card', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'ivt-title' });
    blocks.forEach(function (b) { root.appendChild(b); });
    root.appendChild(cover); root.appendChild(hole); root.appendChild(card);
    document.body.appendChild(root);
    root.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { e.preventDefault(); finish('skipped'); }
      else if (e.key === 'ArrowRight' && S && S.i >= 0) { e.preventDefault(); next(); }
      else if (e.key === 'ArrowLeft' && S && S.i > 0) { e.preventDefault(); back(); }
      else if (e.key === 'Tab') {
        var f = $$('button, a[href]', card).filter(visible);
        if (!f.length) return;
        var first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });
    return { root: root, hole: hole, blocks: blocks, cover: cover, card: card };
  }

  function place() {
    if (!S || !S.el) return;
    var el = S.el, step = S.i >= 0 ? STEPS[S.i] : null;
    var vw = document.documentElement.clientWidth, vh = window.innerHeight;
    var r = step && S.target ? rectOf(typeof S.target === 'function' ? S.target() : S.target) : null;
    if (r) {
      var pad = step.pad != null ? step.pad : 8;
      r = { left: Math.max(2, r.left - pad), top: Math.max(2, r.top - pad), right: Math.min(vw - 2, r.right + pad), bottom: Math.min(vh - 2, r.bottom + pad) };
      r.width = r.right - r.left; r.height = r.bottom - r.top;
      el.hole.style.cssText = 'left:' + r.left + 'px;top:' + r.top + 'px;width:' + r.width + 'px;height:' + r.height + 'px;opacity:1';
      var bl = el.blocks;
      bl[0].style.cssText = 'left:0;top:0;width:100%;height:' + r.top + 'px';
      bl[1].style.cssText = 'left:0;top:' + r.bottom + 'px;width:100%;bottom:0';
      bl[2].style.cssText = 'left:0;top:' + r.top + 'px;width:' + r.left + 'px;height:' + r.height + 'px';
      bl[3].style.cssText = 'left:' + r.right + 'px;top:' + r.top + 'px;right:0;height:' + r.height + 'px';
      el.cover.style.cssText = step.interactive && !S.didIt ? 'display:none' : 'left:' + r.left + 'px;top:' + r.top + 'px;width:' + r.width + 'px;height:' + r.height + 'px';
      // card: below if it fits, else above, else whichever side has more room
      var c = el.card, cw = Math.min(380, vw - 24), ch = c.offsetHeight || 220, gap = 14;
      c.style.width = cw + 'px';
      var below = vh - r.bottom - gap, above = r.top - gap, top;
      if (below >= ch + 12) top = r.bottom + gap;
      else if (above >= ch + 12) top = r.top - gap - ch;
      else top = below > above ? Math.max(12, vh - ch - 12) : 12;
      var left = Math.min(Math.max(12, r.left + r.width / 2 - cw / 2), vw - cw - 12);
      if (vw >= 900 && r.height > vh * 0.55) { // tall target on a wide screen: sit beside it
        left = r.right + gap + cw < vw - 12 ? r.right + gap : Math.max(12, r.left - gap - cw);
        top = Math.min(Math.max(12, r.top), vh - ch - 12);
      }
      c.style.left = left + 'px'; c.style.top = top + 'px';
      el.root.classList.remove('is-center');
    } else {
      el.hole.style.cssText = 'left:50%;top:50%;width:0;height:0;opacity:1';
      el.blocks.forEach(function (b, i) { b.style.cssText = i ? 'display:none' : 'inset:0'; });
      el.cover.style.cssText = 'display:none';
      el.card.style.width = ''; el.card.style.left = ''; el.card.style.top = '';
      el.root.classList.add('is-center');
    }
  }

  function loop() {
    if (!S) return;
    place();
    S.raf = requestAnimationFrame(loop);
  }

  function dots(i) {
    return h('div', { class: 'ivt-dots', 'aria-hidden': 'true' }, STEPS.map(function (_, k) { return h('i', { class: k === i ? 'is-on' : k < i ? 'is-past' : '' }); }));
  }

  function render() {
    var el = S.el, i = S.i;
    if (i === -1) return renderWelcome();
    if (i === STEPS.length) return renderFinale();
    var st = STEPS[i];
    var body = h('p', { class: 'ivt-body', 'aria-live': 'polite', html: S.didIt && st.done ? st.done : st.body });
    var hint = st.interactive && !S.didIt ? h('p', { class: 'ivt-hint' }, [h('span', { class: 'ivt-ping', 'aria-hidden': 'true' }), st.hint]) : null;
    var nextB = h('button', { type: 'button', class: 'ivt-btn is-primary' + (S.didIt ? ' is-nudge' : ''), onclick: next }, [i === STEPS.length - 1 ? 'Finish' : 'Next']);
    var backB = h('button', { type: 'button', class: 'ivt-btn is-quiet', onclick: back }, ['Back']);
    var card = el.card;
    card.className = 'ivt-card is-swap';
    card.replaceChildren(
      h('button', { type: 'button', class: 'ivt-x', 'aria-label': 'Close the tour', onclick: function () { finish('skipped'); } }, ['×']),
      h('div', { class: 'ivt-kick' }, ['Tour · ' + (i + 1) + ' of ' + STEPS.length]),
      h('h2', { class: 'ivt-title', id: 'ivt-title' }, [st.title]),
      body, hint || document.createTextNode(''),
      h('div', { class: 'ivt-foot' }, [dots(i), h('div', { class: 'ivt-btns' }, [backB, nextB])]));
    requestAnimationFrame(function () { card.classList.remove('is-swap'); });
    if (S.lastI !== i || S.didIt) setTimeout(function () { if (S) nextB.focus({ preventScroll: true }); }, 30);
    S.lastI = i;
  }

  function renderWelcome() {
    var el = S.el, card = el.card;
    card.className = 'ivt-card is-welcome is-swap';
    var I = window.IntervalInstruments, A = api();
    var list = I ? I.forModule.instruments().filter(function (x) { return ['guitar', 'bass', 'ukulele', 'banjo'].indexOf(x.id) >= 0; }) : [];
    var cur = I ? I.current().id : 'guitar';
    var pick = function (x) {
      try { if (A && x.id !== cur) A.context.set({ instrument: x.id, tuning: x.tunings[0], capo: 0 }, { silent: true }); } catch (e) {}
      play(EM, 70);
      el.card.classList.add('is-ring');
      setTimeout(function () { if (S) renderFinale(true); }, reduce() ? 0 : 350);
    };
    var first = null;
    card.replaceChildren(
      h('div', { class: 'ivt-hero', html: neckSVG() }),
      h('div', { class: 'ivt-mark-row' }, [h('span', { class: 'ivt-word' }, ['interval'])]),
      h('h2', { class: 'ivt-title is-big', id: 'ivt-title' }, ['See inside the music you play']),
      h('p', { class: 'ivt-body' }, ['What do you play? The neck, the chord shapes and the lessons all follow it.']),
      h('div', { class: 'ivt-choices is-inst', role: 'group', 'aria-label': 'Your instrument' }, list.map(function (x, k) {
        var b = h('button', { type: 'button', class: 'ivt-choice is-inst' + (x.id === cur ? ' is-cur' : ''), style: '--k:' + k, 'data-k': 'tour-inst-' + x.id, onclick: function () { pick(x); } }, [h('strong', null, [x.name])]);
        if (x.id === cur) first = b;
        return b;
      })),
      h('p', { class: 'ivt-note' }, ['Seven- and eight-string guitars, other tunings and a capo are in the key panel later.']),
      h('div', { class: 'ivt-btns is-stack' }, [h('button', { type: 'button', class: 'ivt-btn is-link', onclick: function () { finish('skipped'); } }, ['Skip, I’ll explore'])]));
    requestAnimationFrame(function () { card.classList.remove('is-swap'); });
    setTimeout(function () { (first || card.querySelector('.ivt-choice')) && (first || card.querySelector('.ivt-choice')).focus({ preventScroll: true }); }, 50);
  }

  function renderFinale(opening) {
    var el = S.el, card = el.card;
    card.className = 'ivt-card is-welcome is-finale is-swap';
    if (opening) { card.className = 'ivt-card is-welcome is-finale is-opening is-swap'; }
    var choice = function (kick, title, sub, hash, k) {
      return h('button', { type: 'button', class: 'ivt-choice', style: '--k:' + k, onclick: function () {
        // app audit v1: the answer picks the Library's "start here" path (I can play a bit: the second path)
        try { IntervalStore.set('interval.start.v1', ['new', 'explore', 'play'][k] || 'new'); } catch (e) {}
        finish('done'); go(hash); } },
        [h('small', null, [kick]), h('strong', null, [title]), h('span', null, [sub]), h('i', { class: 'ivt-arrow', 'aria-hidden': 'true' }, ['→'])]);
    };
    var fl = window.ivFirstLesson && window.ivFirstLesson(), fn = window.ivPathFor ? window.ivPathFor().noun : 'guitar';
    var first = fl ? choice('New to ' + fn, 'Tune up, then your first notes', 'Lesson 1 of the first steps', fl, 0)
      : choice('Here to learn', 'Read and listen in the Library', 'Lessons and reference, with sound', '#/library', 0);
    card.replaceChildren(
      h('button', { type: 'button', class: 'ivt-x', 'aria-label': 'Close the tour', onclick: function () { finish('done'); } }, ['×']),
      h('div', { class: 'ivt-hero is-small', html: neckSVG() }),
      h('h2', { class: 'ivt-title is-big', id: 'ivt-title' }, ['Where would you like to start?']),
      h('div', { class: 'ivt-choices' }, [first,
        choice('I can play a bit', 'Explore the fretboard', 'Scales, chords and keys on the neck', '#/fretboard', 1),
        choice('Just let me play', 'Jam with the band', 'Pick a style and press Play', '#/jam', 2)]),
      opening
        ? h('div', { class: 'ivt-btns is-stack' }, [h('button', { type: 'button', class: 'ivt-btn is-quiet', 'data-k': 'tour-show', onclick: function () { next(); } }, ['Show me around first (about a minute)'])])
        : null,
      h('p', { class: 'ivt-note' }, [opening ? 'Settings › About has the tour any time.' : 'Search anything with the magnifier. The tour is in Settings › About if you want it again.']));
    requestAnimationFrame(function () { card.classList.remove('is-swap'); });
    setTimeout(function () { first.focus({ preventScroll: true }); }, 50);
    play([52, 56, 59, 64], 90);
  }

  function armInteraction(st) {
    disarm();
    if (!st.interactive) return;
    var handler = function (e) {
      var ok = st.interactive === 'neck' ? e.target.closest && e.target.closest('.udf-board')
        : st.interactive === 'jam' ? e.target.closest && e.target.closest('[data-k="jam-play"]') : false;
      if (!ok || S.didIt) return;
      setTimeout(function () { if (!S) return; S.didIt = true; render(); }, st.interactive === 'neck' ? 250 : 700);
    };
    document.addEventListener('pointerup', handler, true);
    document.addEventListener('click', handler, true);
    S.disarm = function () { document.removeEventListener('pointerup', handler, true); document.removeEventListener('click', handler, true); };
  }
  function disarm() { if (S && S.disarm) { S.disarm(); S.disarm = null; } }

  function show(i) {
    if (!S) return;
    var prev = S.i;
    if (prev >= 0 && prev < STEPS.length && STEPS[prev].interactive === 'jam' && i !== prev) {
      try { window.interval.audio.stopAll(); } catch (e) {}
    }
    S.i = i; S.didIt = false; S.token = (S.token || 0) + 1;
    var tok = S.token;
    disarm();
    if (i < 0 || i >= STEPS.length) { S.target = null; render(); return; }
    var st = STEPS[i];
    S.el.root.classList.add('is-moving');
    go(st.place);
    waitFor(st.target, 3000).then(function (t) {
      if (!S || S.token !== tok) return;
      if (t && t.scrollIntoView) { try { t.scrollIntoView({ block: 'nearest', inline: 'nearest' }); } catch (e) {} }
      S.target = t ? (t.getBoundingClientRect ? t : st.target) : null;
      render();
      armInteraction(st);
      setTimeout(function () { S && S.el.root.classList.remove('is-moving'); }, 60);
    });
  }

  function next() { if (S) show(S.i + 1 > STEPS.length ? STEPS.length : S.i + 1); }
  function back() { if (S) show(Math.max(-1, S.i - 1)); }

  function finish(how) {
    if (!S) return;
    disarm();
    cancelAnimationFrame(S.raf);
    store.set(how || 'done');
    var root = S.el.root;
    root.classList.add('is-leaving');
    S = null;
    setTimeout(function () { root.remove(); }, reduce() ? 0 : 260);
    try { api() && api().announce && api().announce('Tour closed'); } catch (e) {}
  }

  function start(opt) {
    if (S) return;
    closeDialogs();
    S = { i: -1, el: build(), opt: opt || {} };
    requestAnimationFrame(function () { S && S.el.root.classList.add('is-in'); });
    render();
    loop();
  }

  function auto() {
    if (store.get()) return;
    var hsh = location.hash.replace(/\?.*$/, '');
    if (hsh && !/^#\/?(fretboard(\/map)?)?$/.test(hsh)) return;          // arrived by a link: don't ambush
    waitFor(function () { return window.interval && $('nav.iv-nav'); }, 8000).then(function (ok) { if (ok && !store.get()) setTimeout(function () { start({ from: 'first-run' }); }, 500); });
  }

  // ------------------------------------------------------------------ styles
  var css = '' +
  '.ivt-root{position:fixed;inset:0;z-index: var(--z-sheet);pointer-events:none;font-family:var(--iv-sans,system-ui,sans-serif);--ivt-scrim:rgba(24,28,36,.58);opacity:0;transition:opacity .28s ease}' +
  '.ivt-root.is-in{opacity:1}.ivt-root.is-leaving{opacity:0}' +
  '.ivt-block,.ivt-cover{position:fixed;pointer-events:auto;background:transparent}' +
  '.ivt-hole{position:fixed;border-radius:14px;box-shadow:0 0 0 200vmax var(--ivt-scrim);pointer-events:none;transition:left .5s cubic-bezier(.2,.8,.2,1),top .5s cubic-bezier(.2,.8,.2,1),width .5s cubic-bezier(.2,.8,.2,1),height .5s cubic-bezier(.2,.8,.2,1),opacity .3s}' +
  '.ivt-hole::after{content:"";position:absolute;inset:-3px;border-radius:16px;border:2px solid var(--iv-a,#E9B42A);opacity:.95;animation:ivt-ring 1.8s ease-out infinite}' +
  '.ivt-root.is-center .ivt-hole::after{display:none}' +
  '.ivt-root.is-center .ivt-block:first-child{background:transparent}' +
  '@keyframes ivt-ring{0%{transform:scale(1);opacity:.95}70%{transform:scale(1.045);opacity:0}100%{opacity:0}}' +
  '.ivt-card{position:fixed;pointer-events:auto;box-sizing:border-box;width:min(380px,calc(100vw - 24px));background:var(--iv-raised,#FDFDFB);color:var(--iv-ink,#1F2A3A);border:1px solid var(--iv-line,#CDC9BF);border-radius:16px;box-shadow:var(--iv-shadow-lg,0 28px 60px -26px rgba(40,38,32,.42));padding:18px 18px 14px;transition:left .45s cubic-bezier(.2,.8,.2,1),top .45s cubic-bezier(.2,.8,.2,1),opacity .25s,transform .25s}' +
  '.ivt-card.is-swap{opacity:0;transform:translateY(6px)}' +
  '.ivt-root.is-moving .ivt-card{opacity:.0}' +
  '.ivt-root.is-center .ivt-card{left:50%;top:50%;transform:translate(-50%,-50%);width:min(440px,calc(100vw - 24px));max-height:calc(100vh - 24px);overflow:auto}' +
  '.ivt-root.is-center .ivt-card.is-swap{transform:translate(-50%,calc(-50% + 8px))}' +
  '.ivt-kick{font-size:.72rem;letter-spacing:.08em;text-transform:uppercase;color:var(--iv-ink-3,#5A5955);font-weight:700;margin:0 28px 6px 0}' +
  '.ivt-title{font-family:var(--iv-serif,Georgia,serif);font-style:italic;font-weight:500;font-size:1.45rem;line-height:1.15;margin:0 28px 8px 0;color:var(--iv-ink,#1F2A3A)}' +
  '.ivt-title.is-big{font-size:1.75rem;margin:6px 0 8px;text-align:center}' +
  '.ivt-body{margin:0 0 10px;font-size:1rem;line-height:1.5;color:var(--iv-ink-2,#44494F)}.ivt-body b{color:var(--iv-ink,#1F2A3A)}' +
  '.is-welcome .ivt-body{text-align:center}' +
  '.ivt-hint{display:flex;align-items:center;gap:10px;margin:2px 0 10px;font-weight:700;color:var(--iv-ink,#1F2A3A)}' +
  '.ivt-ping{width:10px;height:10px;border-radius:50%;background:var(--iv-accent,#C8402A);box-shadow:0 0 0 0 var(--iv-accent,#C8402A);animation:ivt-ping 1.4s infinite;flex:none}' +
  '@keyframes ivt-ping{0%{box-shadow:0 0 0 0 rgba(200,64,42,.55)}80%{box-shadow:0 0 0 12px rgba(200,64,42,0)}100%{box-shadow:0 0 0 0 rgba(200,64,42,0)}}' +
  '.ivt-foot{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-top:4px}' +
  '.ivt-dots{display:flex;gap:6px}.ivt-dots i{width:7px;height:7px;border-radius:50%;background:var(--iv-line,#CDC9BF);transition:transform .3s,background .3s}' +
  '.ivt-dots i.is-past{background:var(--iv-ink-3,#5A5955)}.ivt-dots i.is-on{background:var(--iv-accent,#C8402A);transform:scale(1.35)}' +
  '.ivt-btns{display:flex;gap:8px;align-items:center}.ivt-btns.is-stack{flex-direction:column;align-items:stretch;margin-top:6px}' +
  '.ivt-btn{font:inherit;font-weight:700;font-size:.95rem;min-height:44px;padding:0 18px;border-radius:12px;border:1px solid var(--iv-line,#CDC9BF);background:var(--iv-surface,#FAF9F6);color:var(--iv-ink,#1F2A3A);cursor:pointer;transition:transform .12s,box-shadow .2s,background .2s}' +
  '.ivt-btn:active{transform:translateY(1px)}.ivt-btn:focus-visible,.ivt-choice:focus-visible,.ivt-x:focus-visible{outline:3px solid var(--iv-focus,#3B6EA8);outline-offset:2px}' +
  '.ivt-btn.is-primary{background:var(--iv-ink,#1F2A3A);color:var(--iv-raised,#FDFDFB);border-color:transparent;box-shadow:0 2px 0 rgba(0,0,0,.18)}' +
  '.ivt-btn.is-big{min-height:52px;font-size:1.05rem}' +
  '.ivt-btn.is-quiet{background:transparent}' +
  '.ivt-btn.is-link{background:none;border:none;color:var(--iv-ink-2,#44494F);font-weight:600;text-decoration:underline;text-underline-offset:3px}' +
  '.ivt-btn.is-nudge{animation:ivt-nudge 1.6s ease-in-out infinite}' +
  '@keyframes ivt-nudge{0%,100%{box-shadow:0 0 0 0 rgba(233,180,42,0)}50%{box-shadow:0 0 0 6px rgba(233,180,42,.45)}}' +
  '.ivt-x{position:absolute;top:8px;right:8px;width:40px;height:40px;border-radius:10px;border:none;background:transparent;color:var(--iv-ink-3,#5A5955);font-size:1.5rem;line-height:1;cursor:pointer}' +
  '.ivt-hero{display:flex;justify-content:center;margin:2px 0 4px}.ivt-hero.is-small .ivt-neck{width:200px}' +
  '.ivt-neck{width:min(300px,100%);height:auto;overflow:visible}' +
  '.ivt-board{fill:var(--udf-board,var(--iv-surface,#F4F1E8));stroke:var(--iv-line,#CDC9BF)}' +
  '.ivt-fret{stroke:var(--udf-fret,#8E8A80);stroke-width:1.4}.ivt-nut{stroke:var(--iv-ink,#1F2A3A);stroke-width:5;stroke-linecap:round}' +
  '.ivt-inlay{fill:var(--udf-inlay,#B8B3A6)}' +
  '.ivt-str{stroke:var(--udf-string,#6F6A60);transform-origin:center;transform-box:fill-box}' +
  '.is-ring .ivt-str{animation:ivt-buzz .5s ease-out var(--d) 1}' +
  '@keyframes ivt-buzz{0%{transform:scaleY(1)}25%{transform:scaleY(3)}50%{transform:scaleY(.6)}75%{transform:scaleY(1.8)}100%{transform:scaleY(1)}}' +
  '.ivt-n{opacity:0;transform-origin:center;transform-box:fill-box;animation:ivt-pop .5s cubic-bezier(.2,1.4,.4,1) calc(.25s + var(--i) * .12s) forwards}' +
  '.ivt-n .ivt-mark{fill:var(--iv-ink,#1F2A3A)}.ivt-n.is-root .ivt-mark{fill:var(--iv-accent,#C8402A)}' +
  '.ivt-n text{fill:var(--iv-raised,#FDFDFB);font-size:11px;font-weight:700;font-family:var(--iv-sans,sans-serif)}' +
  '.ivt-glow{opacity:0;mix-blend-mode:screen;pointer-events:none}.ivt-pool-s{stop-color:var(--fw-live,#EB9F37)}' +
  '.is-ring .ivt-glow{animation:ivt-glow 1.1s cubic-bezier(.12,.62,.3,1) calc(var(--i) * .07s) 1}' +
  '@keyframes ivt-pop{0%{opacity:0;transform:scale(.3)}100%{opacity:1;transform:scale(1)}}' +
  '@keyframes ivt-glow{0%{opacity:1}100%{opacity:0}}' +
  '.ivt-mark-row{text-align:center}.ivt-word{font-family:var(--iv-serif,Georgia,serif);font-style:italic;font-size:1rem;color:var(--iv-ink-3,#5A5955);letter-spacing:.02em}' +
  '.ivt-pills{list-style:none;display:flex;flex-wrap:wrap;justify-content:center;gap:6px;margin:2px 0 12px;padding:0}' +
  '.ivt-pills li{font-size:.82rem;font-weight:700;padding:6px 10px;border-radius:999px;background:var(--iv-sunken,#E5E3DC);color:var(--iv-ink-2,#44494F);opacity:0;animation:ivt-rise .45s ease-out calc(1s + var(--k) * .1s) forwards}' +
  '@keyframes ivt-rise{0%{opacity:0;transform:translateY(6px)}100%{opacity:1;transform:none}}' +
  '.ivt-choices{display:grid;gap:10px;margin:8px 0 10px}' +
  '.ivt-choices.is-inst{grid-template-columns:repeat(2,minmax(0,1fr))}.ivt-choice.is-inst{padding:14px 16px;text-align:center}.ivt-choice.is-inst.is-cur{border-color:var(--iv-ink,#1F2A3A)}' +
  '.ivt-choice{position:relative;display:grid;gap:2px;text-align:left;font:inherit;padding:14px 44px 14px 16px;border-radius:14px;border:1px solid var(--iv-line,#CDC9BF);background:var(--iv-surface,#FAF9F6);color:var(--iv-ink,#1F2A3A);cursor:pointer;opacity:0;animation:ivt-rise .45s ease-out calc(.2s + var(--k) * .1s) forwards;transition:border-color .2s,box-shadow .2s,transform .12s}' +
  '.ivt-choice:hover{border-color:var(--iv-ink-3,#5A5955);box-shadow:var(--iv-shadow,0 10px 22px -14px rgba(40,38,32,.32))}.ivt-choice:active{transform:translateY(1px)}' +
  '.ivt-choice small{font-size:.72rem;text-transform:uppercase;letter-spacing:.08em;color:var(--iv-ink-3,#5A5955);font-weight:700}' +
  '.ivt-choice strong{font-size:1.05rem}.ivt-choice span{font-size:.88rem;color:var(--iv-ink-2,#44494F)}' +
  '.ivt-arrow{position:absolute;right:16px;top:50%;transform:translateY(-50%);font-style:normal;font-size:1.2rem;color:var(--iv-accent,#C8402A)}' +
  '.ivt-note{font-size:.82rem;color:var(--iv-ink-3,#5A5955);text-align:center;margin:4px 0 0}' +
  '@media (max-height: 640px) {.ivt-hero{display:none}}' +
  '@media (prefers-reduced-motion: reduce) {.ivt-root *,.ivt-root{animation:none;transition:none}.ivt-n,.ivt-pills li,.ivt-choice{opacity:1}}';
  var st = document.createElement('style'); st.id = 'ivt-style'; st.textContent = '@layer components{' + css + '}@layer overrides{.ivt-root.is-center .ivt-card{left:50%;top:50%}}'; document.head.appendChild(st);

  window.IVTour = { start: start, finish: finish, reset: function () { try { IntervalStore.remove(KEY); } catch (e) {} } };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', auto); else auto();
})();
