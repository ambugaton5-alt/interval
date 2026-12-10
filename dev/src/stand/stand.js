/* Interval · the Stand (stand v1, 1 Dec 2026; canon dev/design/STAND.md). Source: dev/src/stand/ (stand.js and
   stand.css); dev/tools/page.py build writes stand.js at the app root with the CSS inlined at the STYLE marker.
   The Stand is where the player keeps what they are working on: up to eight pins from anywhere in the app, each one a
   setup (the address, its level or tab, and the key and instrument it was pinned in), and one fact card chosen from
   facts.json by what they have been using lately. It has no place of its own (NAVIGATION.md rule 1): it opens at the
   top of Find while nothing is typed, and Practice and the Library each show their own pins as a strip of keys.
   Loads on the first tap or key, or with a place's strip once there is something on the stand (blocks/64-iv-stand-hook.js);
   never on a new player's first paint.
   Nothing here leaves the device: pins, counts and seen cards live in localStorage under interval.stand.v1. */
(function () {
  'use strict';
  var H = window.IVHost, I = window.interval;
  if (!H || !I || window.IVStand) return;
  var el = H.el;
  var STYLE = `/*@@CSS@@*/`;
  document.head.appendChild(Object.assign(document.createElement('style'), { id: 'iv-stand', textContent: STYLE }));
  var KEY = 'interval.stand.v1', CAP = 8, DAY = 864e5, HALF = 10 * DAY;
  var INST = ['guitar', 'bass', 'ukulele', 'banjo'];
  var GENRES = ['blues', 'jazz', 'rock', 'metal', 'funk', 'soul', 'latin', 'folk', 'country', 'pop', 'classical', 'ambient'];
  var PLACE = { fretboard: 'Fretboard', library: 'Library', practice: 'Practice', jam: 'Jam' };
  // what each exercise, neck view and reading is about, in the cards' own tags (dev/content/facts/facts.py.txt)
  var EX = { 'find-note': ['neck'], build: ['scales', 'chords'], shapes: ['scales', 'caged', 'neck'], changes: ['chords', 'technique'], arpeggios: ['chords', 'scales', 'caged', 'neck'], triads: ['chords', 'harmony', 'neck'], caged: ['caged', 'chords', 'scales', 'neck'], 'from-memory': ['technique', 'neck'],
    strum: ['rhythm', 'technique'], 'keep-time': ['rhythm'], 'hear-rhythm': ['rhythm', 'ear', 'notation'], 'hear-degree': ['ear', 'keys'], 'hear-interval': ['ear', 'intervals'], 'hear-chords': ['ear', 'chords', 'harmony'],
    'play-back': ['ear', 'improv'], land: ['improv', 'harmony', 'chords'], 'call-answer': ['improv'] };
  var VIEW = { map: ['neck', 'scales'], shapes: ['neck', 'scales', 'caged'], boxes: ['scales', 'caged', 'pentatonic'], chords: ['chords', 'caged'], intervals: ['intervals'],
    keys: ['keys', 'harmony'], modes: ['modes', 'keys'], string: ['neck', 'scales'], compare: ['scales', 'modes'], build: ['scales', 'chords'], patterns: ['scales', 'technique'],
    common: ['chords'], guide: ['harmony', 'chords'] };
  var WORDS = [[/chord|barre|grip|triad|voicing/, 'chords'], [/scale/, 'scales'], [/\bmodes?\b|dorian|lydian|phrygian|mixolydian|locrian/, 'modes'], [/pentatonic/, 'pentatonic'],
    [/blues/, 'blues'], [/rhythm|strum|beat|tempo|count|swing|\brests?\b/, 'rhythm'], [/interval|\bthirds?\b|\bfifths?\b|octave/, 'intervals'], [/\bear\b|hear|listen/, 'ear'],
    [/tun(e|ing)\b|capo/, 'tuning'], [/neck|fret|string|position/, 'neck'], [/caged|shape/, 'caged'], [/\bkeys?\b|circle|progression|cadence|harmon/, 'harmony'],
    [/improv|solo|lick|phrase/, 'improv'], [/\btab\b|notation|staff|chart|chord box/, 'notation'], [/pick|fingerstyle|hammer|slide|bend|mut(e|ing)/, 'technique'],
    [/jazz/, 'jazz'], [/folk/, 'folk'], [/country/, 'country'], [/\brock\b/, 'rock'], [/funk/, 'funk'], [/classical/, 'classical'], [/song/, 'pop']];
  var NAME = { neck: 'the neck', tuning: 'tuning', intervals: 'intervals', scales: 'scales', modes: 'the modes', pentatonic: 'the pentatonic', chords: 'chords', harmony: 'harmony',
    rhythm: 'rhythm', ear: 'ear training', improv: 'improvising', technique: 'technique', gear: 'gear', history: 'history', notation: 'reading music', caged: 'CAGED',
    harmonics: 'harmonics', keys: 'keys' };
  var KIND = { fact: 'Worth knowing', history: 'History', quip: 'A thought' };
  var ICON = {
    stand: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5.5h14l-1.2 8H6.2z"/><path d="M12 13.5v5"/><path d="M8 21l4-2.5 4 2.5"/></svg>',
    pin: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 4h6l-.8 5 2.8 3.2H7L9.8 9z"/><path d="M12 12.2V20"/></svg>',
  };
  var icon = function (n) { return el('span', { class: 'iv-st-ico', html: ICON[n] }); };

  // ---------------------------------------------------------------- the store
  var S;
  function read() {
    var d = {};
    try { d = JSON.parse(IntervalStore.get(KEY) || '{}') || {}; } catch (e) { d = {}; }
    S = { v: 1, pins: Array.isArray(d.pins) ? d.pins.slice(0, CAP) : [], use: d.use || {}, seen: d.seen || {}, lately: Array.isArray(d.lately) ? d.lately : [], checkpoint: d.checkpoint || null, card: d.card || null,
      week: d.week || {}, note: d.note || null, draft: d.draft || null, how: d.how || null };
  }
  function save() { try { IntervalStore.set(KEY, JSON.stringify(S)); } catch (e) { /* private mode: the Stand lasts the visit */ } }
  read();
  // keep the work v1 (4 Dec 2026): two tabs each held their own copy of the stand and each wrote the whole of it, so
  // the second pin erased the first. Now every change starts from what is stored (read() again, then change, then
  // save), and a tab that sees another tab write takes the new stand and redraws.
  addEventListener('storage', function (ev) { if (ev.key === KEY || ev.key === null) { read(); try { refresh(); } catch (e) { /* not drawn yet */ } } });
  var now = function () { return Date.now(); };
  function weight(tag, t) { var u = S.use[tag]; return u ? u.w * Math.pow(0.5, ((t || now()) - u.t) / HALF) : 0; }
  function bump(tag, by) { var t = now(); S.use[tag] = { w: Math.min(40, weight(tag, t) + (by || 1)), t: t }; }

  // ---------------------------------------------------------------- where the player is, and what it is about
  function parse(hash) {
    var s = String(hash || '').replace(/^#\/?/, ''), q = {}, i = s.indexOf('?');
    if (i >= 0) { s.slice(i + 1).split('&').forEach(function (kv) { var p = kv.split('='); if (p[0]) q[decodeURIComponent(p[0])] = decodeURIComponent(p[1] || ''); }); s = s.slice(0, i); }
    var parts = s.split('/').filter(Boolean);
    return { place: parts[0] || 'stand', id: parts[1] || '', rest: parts.slice(2), q: q };
  }
  function reading(id) { try { return (I.api.content.readings || []).find(function (r) { return r.id === id; }) || null; } catch (e) { return null; } }
  function family(inst) { inst = String(inst || ''); for (var i = 0; i < INST.length; i++) if (inst.indexOf(INST[i]) >= 0) return INST[i]; return /uke/.test(inst) ? 'ukulele' : 'guitar'; }
  function ctxNow() { try { return I.context.get(); } catch (e) { return {}; } }
  function scaleTags(scale) {
    scale = String(scale || '').toLowerCase(); var t = [];
    /pent/.test(scale) && t.push('pentatonic'); /blues/.test(scale) && t.push('blues', 'pentatonic');
    /dorian|phrygian|lydian|mixolydian|locrian/.test(scale) && t.push('modes');
    return t;
  }
  function tagsFor(hash) {
    var r = parse(hash), t = [];
    if (r.place === 'practice' && r.id) t = (EX[r.id] || (/^lens\./.test(r.id) ? ['scales', 'neck'] : [])).slice();
    else if (r.place === 'fretboard') t = (VIEW[r.id || 'shapes'] || ['neck']).slice();
    else if (r.place === 'jam') t = ['improv', 'rhythm', 'harmony'];
    else if (r.place === 'library') {
      if (r.id === 'chords') t = ['chords'];
      else if (r.id === 'terms') t = r.rest[0] ? [] : ['notation'];
      else if (r.id) {
        var rd = reading(r.id);
        if (rd) {
          var text = (rd.title + ' ' + (rd.summary || '') + ' ' + (rd.keywords || []).join(' ')).toLowerCase();
          WORDS.forEach(function (w) { w[0].test(text) && t.indexOf(w[1]) < 0 && t.push(w[1]); });
          t = t.slice(0, 4);
        }
      }
    }
    if (r.place !== 'library') scaleTags(ctxNow().scale).forEach(function (x) { t.indexOf(x) < 0 && t.push(x); });
    return t;
  }
  // F-078: deep includes playable rooms (practice, jam, fretboard) as well as readings; playable() separates active practice checkpoints from passive reading dwells
  var deep = function (r) { return (r.place === 'practice' && r.id && r.id !== 'today') || r.place === 'jam' || r.place === 'fretboard' || (r.place === 'library' && r.id && !(r.id === 'terms' && !r.rest[0]) && r.id !== 'chords') || (r.place === 'library' && r.id === 'chords' && r.rest[0]); };
  var playable = function (r) { return (r.place === 'practice' && r.id && r.id !== 'today') || r.place === 'jam' || r.place === 'fretboard'; };
  // F-079: keepToday preserves the today= param for checkpoints/history while pins strip it
  function cleanHref(hash, keepToday) {
    var r = parse(hash), q = Object.keys(r.q).filter(function (k) { return (keepToday || k !== 'today') && k !== 'from' && k !== 's'; }).map(function (k) { return k + '=' + encodeURIComponent(r.q[k]); });
    return '#/' + [r.place, r.id].concat(r.rest).filter(Boolean).join('/') + (q.length ? '?' + q.join('&') : '');
  }
  var txt = function (sel) { var e = document.querySelector(sel); return e ? e.textContent.replace(/\s+/g, ' ').trim() : ''; };
  /** What this page is, read from the page itself: a title, a line under it, and what to restore when it is opened again. */
  function here() {
    var hash = location.hash || '#/fretboard', r = parse(hash), c = ctxNow(), d = {}, key = '';
    try { d = H.describeContext(c); key = d.key || ''; } catch (e) { key = ''; }
    var title = '', sub = '', keep = false;
    if (r.place === 'practice' && r.id) {
      title = txt('.iv-practice .iv-x3-head h2') || txt('.iv-main h2.iv-h');
      var lv = txt('.iv-x3-levels .iv-x3-lv.is-on').match(/^(\d+)\s*(.*)$/);
      sub = lv ? 'Level ' + lv[1] + ' · ' + lv[2] : txt('.iv-practice .iv-x3-head .iv-kicker');
      keep = true;
    } else if (r.place === 'library' && r.id) {
      title = txt('#iv-article-title') || txt('.iv-main h2.iv-h') || txt('.iv-main h1');
      sub = r.id === 'chords' ? 'Chord book' : r.id === 'terms' ? 'Term' : (txt('.iv-article-meta .iv-kicker') || 'Reading');
    } else if (r.place === 'fretboard') {
      title = txt('.iv-fb-nav .iv-seg.is-tabs .is-on') || 'Neck'; sub = key; keep = true;
    } else if (r.place === 'jam') {
      title = 'Jam'; sub = key; keep = true;
    } else { title = PLACE[r.place] || 'Interval'; sub = r.q.tab ? r.q.tab.charAt(0).toUpperCase() + r.q.tab.slice(1) : ''; }
    if (keep && key && sub.indexOf(key) < 0 && r.place === 'practice') sub = sub ? sub + ' · ' + key : key;
    var pin = { href: cleanHref(hash, false), title: title || PLACE[r.place] || 'Interval', sub: sub, place: r.place, tags: tagsFor(hash) };
    if (keep) pin.ctx = { tonic: c.tonic, scale: c.scale, instrument: c.instrument, tuning: c.tuning, capo: c.capo || 0 };
    if (r.q.today) { pin.today = r.q.today; pin.todayDate = dayKey(); }
    // F-064: capture the exact Jam progression/song snapshot when pinning or checkpointing Jam
    if (r.place === 'jam' && window.IVJam && window.IVJam.snapshot) {
      try {
        var snap = window.IVJam.snapshot();
        if (snap) {
          pin.jam = snap;
          if (snap.song && snap.song.title && pin.title === 'Jam') pin.title = snap.song.title;
        }
      } catch (e) { /* keep Jam pin without snapshot */ }
    }
    pin.inst = family(c.instrument);
    return pin;
  }

  // ---------------------------------------------------------------- counting what gets used (a dwell, never a glance)
  var dwell = 0;
  function visit() {
    clearTimeout(dwell);
    var hash = location.hash;
    dwell = setTimeout(function () {
      if (location.hash !== hash || document.hidden) return;
      read();
      tagsFor(hash).forEach(function (t) { bump(t, 1); });
      bump(family(ctxNow().instrument), 0.5);
      var r = parse(hash);
      if (deep(r)) {
        var h = here();
        var rec = { href: h.href, title: h.title, sub: h.sub, place: h.place, ctx: h.ctx, at: now() };
        if (h.today) { rec.today = h.today; rec.todayDate = h.todayDate; }
        if (h.jam) rec.jam = h.jam;
        S.lately = [rec].concat(S.lately.filter(function (x) { return !same(x.href, h.href); })).slice(0, 6);
        // F-078: reading an article updates history (lately) without overwriting an active playing checkpoint
        if (playable(r)) S.checkpoint = rec;
        var p = S.pins.find(function (x) { return same(x.href, h.href); });
        p && (p.last = now());
      }
      save(); strips(); mountPagePin();
    }, 2500);
  }
  addEventListener('hashchange', visit); visit();
  // a style chosen for the band or the partner is the clearest sign of a genre
  document.addEventListener('click', function (ev) {
    var b = ev.target && ev.target.closest && ev.target.closest('button, [role=radio], [role=menuitemradio]');
    if (!b || b.closest('.iv-stand, .iv-st-strip')) return;
    var w = b.textContent.replace(/\s+/g, ' ').trim().toLowerCase();
    if (GENRES.indexOf(w) >= 0) { read(); bump(w, 2); save(); }
  }, true);

  // ---------------------------------------------------------------- pins
  // keep the work v1: what makes two pins the same setup. A reading or a view of the neck is its address. An exercise
  // is its address and everything in the address that changes the task (the level, the target, the chord set), so
  // level 2 and level 3 of one exercise are two pins and each says which it is.
  var ident = function (href) {
    var r = parse(href), path = [r.place, r.id].concat(r.rest).filter(Boolean).join('/');
    if (r.place !== 'practice') return path;
    var q = Object.keys(r.q).filter(function (k) { return k !== 'today' && k !== 'from' && k !== 's'; }).sort().map(function (k) { return k + '=' + r.q[k]; });
    return path + (q.length ? '?' + q.join('&') : '');
  };
  var same = function (a, b) { return ident(a) === ident(b); };
  function find(href) { return S.pins.find(function (p) { return same(p.href, href); }) || null; }
  function tick(kind) { try { window.IntervalHaptics && window.IntervalHaptics.play(kind || 'tick'); } catch (e) { /* no motor, no matter */ } }
  function pin(p) {
    p = p || here();
    read();
    var old = find(p.href);
    if (old) { Object.assign(old, p, { id: old.id, at: old.at }); save(); refresh(); return old; }
    if (S.pins.length >= CAP) return null;
    p.id = 'p' + now().toString(36) + Math.floor(Math.random() * 1e3).toString(36); p.at = now(); p.last = p.at;
    S.pins.push(p); (p.tags || []).forEach(function (t) { bump(t, 2); });
    save(); tick('tick'); refresh(); return p;
  }
  function unpin(id) { read(); S.pins = S.pins.filter(function (p) { return p.id !== id; }); save(); refresh(); }
  function earlier(id) { read(); var i = S.pins.findIndex(function (p) { return p.id === id; }); if (i > 0) { var p = S.pins.splice(i, 1)[0]; S.pins.splice(i - 1, 0, p); save(); refresh(); } }
  function ago(t) {
    var d = Math.floor((new Date().setHours(0, 0, 0, 0) - new Date(t).setHours(0, 0, 0, 0)) / DAY);
    return d <= 0 ? 'today' : d === 1 ? 'yesterday' : d < 14 ? d + ' days ago' : d < 60 ? Math.round(d / 7) + ' weeks ago' : Math.round(d / 30) + ' months ago';
  }
  /** The one live fact a pin carries: how the exercise went last time, else when it was last opened. */
  function live(p) {
    var r = parse(p.href);
    if (r.place === 'practice' && EX[r.id]) {
      try {
        var m = JSON.parse(IntervalStore.get('interval.practice.v3') || '{}'), x = (m.x || {})[r.id], lv = +(r.q.level || (x && x.lv) || 0), L = x && x.L && x.L[lv];
        if (L && L.last) return 'last time ' + L.last[0] + ' of ' + L.last[1];
        if (L && L.best >= 1) return 'best ' + L.best;
      } catch (e) { /* fall through to the date */ }
    }
    return ago(p.last || p.at);
  }
  function targetHref(p) {
    var href = p.href;
    // F-079: restore today= on same-day checkpoints so finishing the round still ticks Today
    if (!p.id && p.today && p.todayDate === dayKey() && !/[?&]today=/.test(href)) {
      href += (href.indexOf('?') >= 0 ? '&' : '?') + 'today=' + encodeURIComponent(p.today);
    }
    return href;
  }
  function applyJamSnap(p) {
    if (!p || !p.jam) return;
    var tries = 0;
    var run = function () {
      if (window.IVJam && window.IVJam.restore && window.IVJam.restore(p.jam)) return;
      if (++tries < 20) setTimeout(run, 80);
    };
    setTimeout(run, 40);
  }
  function open(p, ev) {
    ev && ev.preventDefault();
    var c = ctxNow(), patch = null, to = targetHref(p);
    p.ctx && ['tonic', 'scale', 'instrument', 'tuning', 'capo'].forEach(function (k) { if (JSON.stringify(p.ctx[k]) !== JSON.stringify(c[k])) (patch = patch || {})[k] = p.ctx[k]; });
    read();
    var kept = p.id ? S.pins.find(function (x) { return x.id === p.id; }) : null;
    if (kept) { kept.last = now(); kept.used = (kept.used || 0) + 1; save(); }
    var d = document.querySelector('dialog.iv-find'); d && d.open && d.close();
    // a pin that changes the key says so, with an undo: the app's own receipt (one owner per setting, NAVIGATION.md rule 4)
    if (patch) {
      try {
        I.api.carry({ to: to, label: (p.id ? 'Opened ' : 'Picked up ') + p.title + ' from your stand', contextPatch: patch, why: p.id ? 'a pin keeps the key it was made in' : 'picked up in the key you left it in' });
        applyJamSnap(p);
        return;
      }
      catch (e) { try { I.context.set(patch); } catch (e2) { /* the pin still opens, in the key you're in */ } }
    }
    if (location.hash === to) dispatchEvent(new HashChangeEvent('hashchange')); else location.hash = to;
    applyJamSnap(p);
  }
  function key(p, cls) {
    var sub = [p.sub, cls === 'is-lately' ? '' : live(p)].filter(Boolean).join(' · ');
    return el('a', { class: 'iv-st-key' + (cls ? ' ' + cls : ''), href: p.href, 'data-pin': p.id || '', title: p.title + (sub ? ' · ' + sub : ''), onclick: function (ev) { open(p, ev); } },
      el('strong', null, p.title), sub ? el('small', null, sub) : null);
  }

  // ---------------------------------------------------------------- the fact card
  var deck = null, deckP = null, shown = [], current = null;
  function cards() {
    return deckP || (deckP = fetch(window.__ivFactsData || 'facts.json').then(function (r) { if (!r.ok) throw new Error('facts ' + r.status); return r.json(); })
      .then(function (j) { deck = j.cards || []; return deck; }, function (e) { deckP = null; throw e; }));
  }
  function jitter(id) { var h = Math.floor(now() / DAY) * 31 + 7; for (var i = 0; i < id.length; i++) h = (h * 33 + id.charCodeAt(i)) >>> 0; return (h % 1000) / 1000; }
  /** Rank the deck: what the tags say about lately, the instrument in hand, cards not seen yet, and a little chance. */
  function rank() {
    var t = now(), inst = family(ctxNow().instrument), max = 0.0001;
    Object.keys(S.use).forEach(function (k) { INST.indexOf(k) < 0 && (max = Math.max(max, weight(k, t))); });
    return deck.map(function (c, i) {
      var s = 0, hit = '', hw = 0, n = 0, insts = [];
      c.tags.forEach(function (g) {
        if (INST.indexOf(g) >= 0) return insts.push(g);
        var w = weight(g, t) / max; n++; s += w;
        if (w > hw) { hw = w; hit = g; }
      });
      s = n ? (s / Math.sqrt(n)) * 1.5 : 0;
      if (insts.length) s += insts.indexOf(inst) >= 0 ? 0.7 : -0.9;
      var seen = S.seen[c.id];
      s += seen ? -1.4 * Math.pow(0.5, (t - seen) / (21 * DAY)) : 1;
      s += jitter(c.id) * 0.45;
      return { c: c, s: s, hit: hw > 0.15 ? hit : '', no: i + 1 };
    }).sort(function (a, b) { return b.s - a.s; });
  }
  var dayKey = function () { var d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); };
  /** The card on the stand. It stays for the day (so the Stand is the same each time it opens) until Another is pressed. */
  function nextCard(keep) {
    var all = rank(), r;
    if (keep && S.card && S.card.d === dayKey()) { r = all.filter(function (x) { return x.c.id === S.card.id; }); if (r.length) { current = r[0]; shown.indexOf(current.c.id) < 0 && shown.push(current.c.id); return current; } }
    r = all.filter(function (x) { return shown.indexOf(x.c.id) < 0; });
    if (!r.length) { shown = []; r = all; }
    current = r[0]; shown.push(current.c.id); read(); S.seen[current.c.id] = now(); S.card = { id: current.c.id, d: dayKey() }; save();
    return current;
  }
  function label(tag) { return NAME[tag] || tag; }
  function cardEl(x, landed) {
    var c = x.c, topic = c.tags.find(function (g) { return GENRES.indexOf(g) >= 0; }) || c.tags.find(function (g) { return INST.indexOf(g) >= 0; }) || c.tags[0] || '';
    var go = c.go ? (/^run:/.test(c.go[1])
      ? el('button', { type: 'button', onclick: function () { var d = document.querySelector('dialog.iv-find'); d && d.open && d.close(); var b = document.querySelector('[data-k="' + (window.CSS && CSS.escape ? CSS.escape(c.go[1].slice(4)) : c.go[1].slice(4)) + '"]'); b && b.click(); } }, c.go[0])
      : el('a', { href: c.go[1], onclick: function () { var d = document.querySelector('dialog.iv-find'); d && d.open && d.close(); } }, c.go[0])) : null;
    return el('article', { class: 'iv-st-card' + (landed ? ' is-in' : ''), 'aria-label': 'From the stand', 'data-card': c.id },
      el('div', { class: 'iv-st-card-top' }, el('span', null, KIND[c.k] + (topic ? ' · ' + label(topic) : '')), el('b', null, 'No. ' + x.no)),
      el('p', { class: 'iv-st-fact' }, c.t),
      x.hit ? el('p', { class: 'iv-st-why' }, 'Picked for ' + label(x.hit) + ', which you’ve had open lately.') : null,
      el('div', { class: 'iv-st-card-foot' }, go,
        el('button', { type: 'button', class: 'iv-st-next', 'data-k': 'stand-next', onclick: function () { nextCard(); drawCard(true); tick('tick'); } }, 'Another')));
  }
  var cardHost = null;
  function drawCard(landed) {
    if (!cardHost) return;
    if (!deck) {
      cardHost.replaceChildren();
      return void cards().then(function () { current || nextCard(true); drawCard(false); }, function () { cardHost && cardHost.replaceChildren(el('p', { class: 'iv-st-note' }, 'The cards couldn’t load. They’ll be here next time.')); });
    }
    current || nextCard(true);
    cardHost.replaceChildren(cardEl(current, landed));
  }

  // the Stand at the top of Find (stand v1) went with the Home switch (integrate-1, 6 Dec 2026): the Stand is its own
  // place now, and Find goes back to finding

  // ---------------------------------------------------------------- the strip on a place: its own pins, the Stand's key first
  function fill(host) {
    if (!host || !host.isConnected) return;
    var place = host.getAttribute('data-stand') || parse(location.hash).place;
    var mine = S.pins.filter(function (p) { return p.place === place; });
    var lately = mine.length ? [] : S.lately.filter(function (x) { return x.place === place; }).slice(0, 3);
    host.setAttribute('data-filled', '');
    // nothing of this place's on the stand yet, and nothing opened lately: no strip (the Stand is a place of its own)
    if (!mine.length && !lately.length) return void host.replaceChildren();
    host.replaceChildren(el('div', { class: 'iv-st-strip', role: 'group', 'aria-label': 'Your stand' },
      el('button', { type: 'button', class: 'iv-st-key is-stand', 'data-k': 'stand-open', 'aria-label': 'Open your stand', onclick: function () { location.hash = '#/stand'; } }, icon('stand'), el('strong', null, 'Stand')),
      mine.map(function (p) { return key(p); }), lately.map(function (p) { return key(p, 'is-lately'); })));
  }
  function strips() { document.querySelectorAll('.iv-stand-slot').forEach(fill); }
  // F-080: a compact Pin toggle right in the header of deep pages (practice exercises, readings)
  function mountPagePin() {
    var r = parse(location.hash);
    if (!deep(r) || r.place === 'stand') return;
    var host = document.querySelector('.iv-practice .iv-x3-head') || document.querySelector('.iv-article-meta');
    if (!host) return;
    var cur = here(), pinned = find(cur.href);
    var btn = host.querySelector('.iv-st-pinbtn');
    if (!btn) {
      btn = el('button', { type: 'button', class: 'iv-st-pinbtn', 'data-k': 'stand-pin-here' });
      host.appendChild(btn);
    }
    btn.setAttribute('aria-pressed', String(!!pinned));
    btn.replaceChildren(icon('pin'), el('span', null, pinned ? 'Pinned' : 'Pin'));
    btn.onclick = function () {
      var nowPin = find(here().href);
      if (nowPin) { unpin(nowPin.id); } else { pin(here()); }
      mountPagePin();
    };
  }
  addEventListener('hashchange', function () { setTimeout(mountPagePin, 120); });

  // ================================================================ the Stand as home (stand home v1, 5 Dec 2026)
  // STAND.md, "The Stand as the hub". One sheet leads: what you were playing, with one primary action to pick it up in
  // the setup you left it in. Then today's set (Practice's three rounds, played in order by Practice itself), the pencil
  // (a note for next time and how today went), the pins, the tools clipped on, the week, and the fact card. Research
  // behind the order: plan, play, reflect (self-regulated learning in music practice, McPherson and Zimmerman).
  var homeHost = null;
  var dayOf = function (t) { var d = new Date(t); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); };
  var DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  function mins(s) { var m = Math.round((s || 0) / 60); return m < 60 ? m + ' min' : Math.floor(m / 60) + ' h' + (m % 60 ? ' ' + (m % 60) + ' min' : ''); }
  // time at the stand: seconds a day while the app is in front of you and you are playing or touching it (a tap, a key
  // or sound in the last 90 s), the Stand page itself not counted. Fourteen days are kept. No streak is drawn from it.
  var act = 0;
  addEventListener('pointerdown', function () { act = now(); }, true); addEventListener('keydown', function () { act = now(); }, true);
  setInterval(function () {
    if (document.hidden) return;
    var playing = false; try { var c = I.audio && I.audio.current && I.audio.current(); var b = window.IntervalBand && window.IntervalBand.transport; var r = window.IntervalRhythm && window.IntervalRhythm.pulse; playing = !!((c && c.playing) || (b && b.playing) || (r && r.on)); } catch (e) { playing = false; }
    if (!playing && (now() - act > 90e3 || parse(location.hash).place === 'stand')) return;
    read(); var k = dayKey(), keep = {}; S.week[k] = (S.week[k] || 0) + 15;
    for (var i = 0; i < 14; i++) { var dk = dayOf(now() - i * DAY); if (S.week[dk]) keep[dk] = S.week[dk]; }
    S.week = keep; save();
  }, 15e3);
  function practiceMem() { try { return JSON.parse(IntervalStore.get('interval.practice.v3') || '{}') || {}; } catch (e) { return {}; } }
  function exName(id) { var x = (H.exercises || []).find(function (e) { return e.id === id; }); return x ? x.title : id; }
  function lvName(id, lv) { var x = (H.exercises || []).find(function (e) { return e.id === id; }); return x && x.lv && x.lv[lv - 1] ? x.lv[lv - 1] : 'level ' + lv; }
  function sec(k, title, aside, body) {
    return el('section', { class: 'iv-sth-sec is-' + k, 'aria-labelledby': 'iv-sth-' + k },
      el('header', { class: 'iv-sth-sh' }, el('h2', { class: 'iv-h', id: 'iv-sth-' + k }, title), aside || null), body);
  }
  function nowSheet() {
    var c = ctxNow(), L = S.checkpoint || S.lately[0] || null, d = {};
    try { d = H.describeContext(c); } catch (e) { d = {}; }
    if (!L) {
      return el('div', { class: 'iv-sth-now is-empty' },
        el('span', { class: 'iv-kicker' }, 'On the stand'),
        el('h2', { class: 'iv-h' }, 'Nothing on the stand yet'),
        el('p', { class: 'iv-sth-meta' }, 'Start with today’s set, or open anything in the app: the last thing you play is here next time.'),
        el('div', { class: 'iv-sth-acts' }, H.button({ k: 'stand-today', label: 'Start today’s set', icon: 'play', kind: 'is-primary', href: '#/practice/today' })));
    }
    var ctxLine = L.ctx ? (function () { try { var x = H.describeContext(Object.assign({}, c, L.ctx)); return [x.key, x.instrument, L.ctx.capo ? 'capo ' + L.ctx.capo : ''].filter(Boolean).join(' · '); } catch (e) { return ''; } })() : '';
    return el('div', { class: 'iv-sth-now' },
      el('span', { class: 'iv-kicker' }, 'On the stand · where you left off'),
      el('h2', { class: 'iv-h' }, L.title),
      el('p', { class: 'iv-sth-meta' }, [PLACE[L.place] || '', L.sub && L.sub !== ctxLine ? L.sub : '', ctxLine, ago(L.at)].filter(Boolean).join(' · ')),
      el('div', { class: 'iv-sth-acts' },
        H.button({ k: 'stand-resume', label: 'Pick up where you left off', icon: 'play', kind: 'is-primary', onClick: function () { open(L); } }),
        H.button({ k: 'stand-today', label: 'Start today’s set', href: '#/practice/today' })));
  }
  function setSheet() {
    var m = practiceMem(), T = m.today && m.today.d === dayKey() ? m.today : null, done = T ? T.q.filter(function (b) { return b.done; }).length : 0, all = T && done === T.q.length;
    var rows = T ? T.q.map(function (b, i) {
      var nxt = !b.done && T.q.slice(0, i).every(function (x) { return x.done; });
      return el('li', { class: b.done ? 'is-done' : nxt ? 'is-next' : '' },
        el('span', { class: 'iv-sth-n', 'aria-hidden': 'true' }, b.done ? '✓' : String(i + 1)),
        el('span', null, el('strong', null, exName(b.ex)), el('small', null, lvName(b.ex, b.lv) + (b.why ? ' · ' + b.why : ''))),
        el('em', null, b.done ? 'Done' : nxt ? 'Next' : 'Then'));
    }) : [['1', 'For the neck or the hands', 'What’s due'], ['2', 'For the ears or the time', 'What’s weakest'], ['3', 'Something musical to finish', 'Music']].map(function (r) {
      return el('li', null, el('span', { class: 'iv-sth-n', 'aria-hidden': 'true' }, r[0]), el('span', null, el('strong', null, r[1]), el('small', null, r[2])), el('em', null, ''));
    });
    var go = all ? null : H.button({ k: 'stand-set', label: T ? 'Carry on' : 'Play the set', icon: 'play', kind: 'is-small', href: '#/practice/today' });
    return sec('set', 'Today’s set', go, el('div', { class: 'iv-sth-sheet' },
      all ? el('p', { class: 'iv-sth-done' }, 'That’s today. Well played.') : null,
      el('ol', { class: 'iv-sth-set', 'aria-label': T ? done + ' of ' + T.q.length + ' done' : 'Three short rounds, about ten minutes' }, rows)));
  }
  var noteEdit = false, noteDraft = null;
  function pencil() {
    var n = S.note, today = S.how && S.how.d === dayKey() ? S.how.v : '';
    var body;
    if (noteEdit) {
      var ta = el('textarea', { class: 'iv-sth-ta', rows: 3, maxlength: 280, 'aria-label': 'A note for next time', placeholder: 'What to remember next time you pick it up' });
      // F-082: preserve half-written draft across homeDraw() redraws (storage events, pinning, rating clicks)
      ta.value = noteDraft !== null ? noteDraft : (S.draft && S.draft.t != null ? S.draft.t : (n ? n.t : ''));
      ta.addEventListener('input', function () { noteDraft = ta.value; read(); S.draft = ta.value ? { t: ta.value, at: now() } : null; save(); });
      setTimeout(function () { ta.focus(); try { ta.setSelectionRange(ta.value.length, ta.value.length); } catch (e) {} }, 0);
      body = el('div', { class: 'iv-sth-edit' }, ta, el('div', { class: 'iv-sth-acts' },
        H.button({ k: 'stand-note-save', label: 'Keep it', kind: 'is-primary is-small', onClick: function () { read(); var t = ta.value.trim(), cur = S.checkpoint || S.lately[0]; S.note = t ? { t: t, about: cur ? cur.title : '', at: now() } : null; S.draft = null; save(); noteDraft = null; noteEdit = false; homeDraw(); tick('tick'); } }),
        H.button({ k: 'stand-note-cancel', label: 'Cancel', kind: 'is-quiet is-small', onClick: function () { read(); S.draft = null; save(); noteDraft = null; noteEdit = false; homeDraw(); } })));
    } else {
      body = n ? el('div', null, el('span', { class: 'iv-kicker' }, [ago(n.at), n.about ? 'after ' + n.about : ''].filter(Boolean).join(' · ')), el('p', { class: 'iv-sth-pen' }, n.t))
        : el('p', { class: 'iv-sth-pen is-empty' }, 'A line for next time: what to fix, what went well.');
    }
    var how = el('div', { class: 'iv-sth-how', role: 'group', 'aria-label': 'How did today go?' },
      el('span', null, 'How did today go?'),
      [['rough', 'Rough'], ['there', 'Getting there'], ['clean', 'Clean']].map(function (o) {
        return el('button', { type: 'button', class: 'iv-sth-chip', 'aria-pressed': String(today === o[0]), 'data-k': 'stand-how-' + o[0],
          onclick: function () { read(); S.how = today === o[0] ? null : { d: dayKey(), v: o[0] }; save(); homeDraw(); tick('tick'); } }, o[1]);
      }));
    return sec('pencil', 'Pencil', noteEdit ? null : H.button({ k: 'stand-note', label: n ? 'Rewrite' : 'Write a note', kind: 'is-quiet is-small', onClick: function () { noteEdit = true; homeDraw(); } }),
      el('div', { class: 'iv-sth-sheet' }, body, noteEdit ? null : how));
  }
  var homeArrange = false;
  function pinned() {
    var L = S.checkpoint || S.lately[0], canPin = L && !find(L.href) && S.pins.length < CAP;
    var keys = S.pins.map(function (p) {
      return el('li', null, key(p), homeArrange ? el('div', { class: 'iv-st-edit' },
        H.button({ k: 'stand-up:' + p.id, label: 'Earlier', kind: 'is-small', onClick: function () { earlier(p.id); } }),
        H.button({ k: 'stand-off:' + p.id, label: 'Take down', kind: 'is-small', onClick: function () { unpin(p.id); } })) : null);
    });
    var add = canPin ? el('li', null, el('button', { type: 'button', class: 'iv-st-key is-add', 'data-k': 'stand-pin-last', onclick: function () { pin(Object.assign({}, L, { tags: tagsFor(L.href), inst: family((L.ctx || ctxNow()).instrument) })); } },
      icon('pin'), el('strong', null, 'Pin ' + L.title), el('small', null, 'What you last had open'))) : null;
    return sec('pins', 'Pinned', S.pins.length ? H.button({ k: 'stand-edit', label: homeArrange ? 'Done' : 'Arrange', kind: 'is-quiet is-small', pressed: homeArrange, onClick: function () { homeArrange = !homeArrange; homeDraw(); } }) : el('small', null, S.pins.length + ' of ' + CAP),
      el('div', null, S.pins.length || add ? el('ul', { class: 'iv-st-keys iv-sth-pins' }, keys, add) : null,
        S.pins.length ? null : el('p', { class: 'iv-st-note' }, 'Open anything in the app, come back, and pin it here: a pin keeps its key, instrument and level.')));
  }
  function clips() {
    var c = ctxNow(), d = {};
    try { d = H.describeContext(c); } catch (e) { d = {}; }
    var R = window.IntervalRhythm, P = R ? R.pulse : null;
    var clip = function (k, over, big, small, fn) { return el('button', { type: 'button', class: 'iv-st-key iv-sth-clip', 'data-k': 'stand-clip-' + k, onclick: fn }, el('span', { class: 'iv-kicker' }, over), el('strong', null, big), small ? el('small', null, small) : null); };
    return sec('clips', 'Clipped on', null, el('div', { class: 'iv-sth-clips' },
      clip('tuner', 'Tuner', (function () { try { return H.tuningOf(c).name; } catch (e) { return 'Tune up'; } })(), d.instrument || '', function () { window.IntervalTunerOpen && window.IntervalTunerOpen(); }),
      clip('key', 'Key', d.keyShort || d.key || 'Key', d.instrument || '', function () { try { I.api.openContext(); } catch (e) { /* the key chip still works */ } }),
      P ? clip('tempo', 'Tempo', P.bpm + ' bpm', P.meter || '', function () { try { R.open(); } catch (e) { /* the chip in the bar still works */ } }) : null));
  }
  function week() {
    var days = [], tot = 0, top = 1, played = 0;
    for (var i = 6; i >= 0; i--) { var t = now() - i * DAY, s = S.week[dayOf(t)] || 0; days.push({ s: s, d: DAYS[new Date(t).getDay()], today: i === 0 }); tot += s; s > top && (top = s); s >= 60 && played++; }
    return sec('week', 'This week', el('small', null, tot ? mins(tot) + ' · ' + played + (played === 1 ? ' day' : ' days') : ''),
      el('div', { class: 'iv-sth-sheet' },
        el('div', { class: 'iv-sth-bars', role: 'img', 'aria-label': days.map(function (x) { return x.d + ' ' + mins(x.s); }).join(', ') },
          days.map(function (x) { return el('span', { class: 'iv-sth-bar' + (x.today ? ' is-today' : '') }, el('i', { style: 'height:' + (x.s ? Math.max(8, Math.round(100 * x.s / top)) : 0) + '%' }), el('b', null, x.d.charAt(0))); })),
        tot ? null : el('p', { class: 'iv-st-note' }, 'Time you spend playing adds up here, a day at a time. No streaks.')));
  }
  function homeDraw() {
    if (!homeHost || !homeHost.isConnected) return;
    read();
    var d = new Date(), date = DAYS[d.getDay()] + ' ' + d.getDate() + ' ' + d.toLocaleString(undefined, { month: 'long' });
    cardHost = el('div', { class: 'iv-st-cardhost', 'aria-live': 'polite' });
    homeHost.replaceChildren(
      el('p', { class: 'iv-sth-date' }, date),
      el('div', { class: 'iv-sth-grid' },
        el('div', { class: 'iv-sth-col is-b' }, nowSheet(), setSheet(), pencil()),
        el('div', { class: 'iv-sth-col is-a' }, pinned()),
        el('div', { class: 'iv-sth-col is-c' }, clips(), week(), el('section', { class: 'iv-sth-sec is-fact', 'aria-label': 'The day’s card' }, cardHost))));
    drawCard(false);
  }
  function home(host) { homeHost = host; homeArrange = false; noteEdit = false; homeDraw(); }
  function refresh() { strips(); homeDraw(); }

  function recordCheckpoint(cp) { read(); S.checkpoint = cp || Object.assign(here(), { at: now() }); save(); refresh(); return S.checkpoint; }
  window.IVStand = { version: 2, home: home, fill: fill, pin: pin, unpin: unpin, pins: function () { return S.pins.slice(); }, here: here, checkpoint: recordCheckpoint, cleanHref: cleanHref, targetHref: targetHref, open: function () { location.hash = '#/stand'; },
    tagsFor: tagsFor, weight: weight, bump: function (t, by) { read(); bump(t, by); save(); }, rank: function () { return cards().then(rank); }, cards: cards,
    reset: function () { IntervalStore.remove(KEY); read(); current = null; shown = []; refresh(); } };
  strips();
})();
