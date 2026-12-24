/* Interval · the Stand v2 (Slice S2, 10 Dec 2026; canon dev/design/STAND.md, ADR-069).
   Source: dev/src/stand/ (stand.js and stand.css); built to stand.js at the app root with CSS inlined.
   In one sentence: the Stand shows the one thing to play next, starts it with a sound, and keeps your own cue
   for it beside it; everything else waits its turn below.
   All persistence routes strictly through window.IntervalStore (C2 / F-075 — zero raw localStorage). */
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
  var TODAY_A = ['find-note', 'build', 'shapes', 'arpeggios', 'caged', 'changes', 'triads', 'fade-carry'];
  var TODAY_B = ['hear-degree', 'hear-interval', 'hear-chords', 'play-back', 'strum', 'keep-time', 'picking', 'hear-rhythm'];
  var TODAY_C = ['land', 'call-answer'];
  // what each exercise, neck view and reading is about, in the cards' own tags (dev/content/facts/facts.py.txt)
  var EX = { 'find-note': ['neck'], build: ['scales', 'chords'], shapes: ['scales', 'caged', 'neck'], changes: ['chords', 'technique'], arpeggios: ['chords', 'scales', 'caged', 'neck'], triads: ['chords', 'harmony', 'neck'], caged: ['caged', 'chords', 'scales', 'neck'], picking: ['technique', 'rhythm'],
    strum: ['rhythm', 'technique'], 'keep-time': ['rhythm'], 'hear-rhythm': ['rhythm', 'ear', 'notation'], 'fade-carry': ['rhythm', 'chords', 'improv'], 'hear-degree': ['ear', 'keys'], 'hear-interval': ['ear', 'intervals'], 'hear-chords': ['ear', 'chords', 'harmony'],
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
  // STAND.md §6: redrawn music stand icon (tilted desk with lip, two staff lines, mast, three feet)
  var ICON = {
    stand: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 3.8h14l-1.3 8.4H6.3z"/><path d="M8.6 6.9h6.8M8.9 9.3h6.2" stroke-width="1.35"/><path d="M5.6 12.2h12.8"/><path d="M12 12.2v6.4"/><path d="M12 18.6l-4.3 2.4M12 18.6l4.3 2.4M12 18.6v2.6"/></svg>',
    pin: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 4h6l-.8 5 2.8 3.2H7L9.8 9z"/><path d="M12 12.2V20"/></svg>',
    hear: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5h3.4L12 5.6v12.8l-4.6-3.9H4z"/><path d="M15.6 9.2a4 4 0 0 1 0 5.6M18.2 6.6a7.6 7.6 0 0 1 0 10.8"/></svg>',
    stop: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="6" y="6" width="12" height="12" rx="2.2" fill="currentColor" stroke="none"/></svg>',
  };
  var icon = function (n) { return el('span', { class: 'iv-st-ico', html: ICON[n] || '' }); };

  // ---------------------------------------------------------------- the store (IntervalStore only)
  var S;
  function read() {
    var d = {};
    try { d = JSON.parse(IntervalStore.get(KEY) || '{}') || {}; } catch (e) { d = {}; }
    S = {
      v: 2,
      pins: Array.isArray(d.pins) ? d.pins.slice(0, CAP) : [],
      use: d.use || {},
      seen: d.seen || {},
      lately: Array.isArray(d.lately) ? d.lately : [],
      checkpoint: d.checkpoint || null,
      card: d.card || null,
      hideCard: !!d.hideCard,
      week: d.week || {},
      note: d.note || null,
      cues: (d.cues && typeof d.cues === 'object') ? d.cues : {},
      drafts: (d.drafts && typeof d.drafts === 'object') ? d.drafts : {},
      draft: d.draft || null,
    };
  }
  function save() { try { IntervalStore.set(KEY, JSON.stringify(S)); } catch (e) { /* private mode: lasts the visit */ } }
  read();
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
  // F-078: deep includes playable rooms (practice, jam, fretboard) as well as readings; playable() separates active checkpoints from passive reading dwells
  var deep = function (r) { return (r.place === 'practice' && r.id && r.id !== 'today') || r.place === 'jam' || r.place === 'fretboard' || (r.place === 'library' && r.id && !(r.id === 'terms' && !r.rest[0]) && r.id !== 'chords') || (r.place === 'library' && r.id === 'chords' && r.rest[0]); };
  var playable = function (r) { return (r.place === 'practice' && r.id && r.id !== 'today') || r.place === 'jam' || r.place === 'fretboard'; };
  // F-079: keepToday preserves today= for checkpoints while pins strip it
  function cleanHref(hash, keepToday) {
    var r = parse(hash), q = Object.keys(r.q).filter(function (k) { return (keepToday || k !== 'today') && k !== 'from' && k !== 'fb'; }).map(function (k) { return k + '=' + encodeURIComponent(r.q[k]); });
    return '#/' + [r.place, r.id].concat(r.rest).filter(Boolean).join('/') + (q.length ? '?' + q.join('&') : '');
  }
  var txt = function (sel) { var e = document.querySelector(sel); return e ? e.textContent.replace(/\s+/g, ' ').trim() : ''; };

  function buildInstr(r, title, sub, key, snap, fbSnap) {
    if (r.place === 'practice' && r.id) {
      var line = txt('.iv-x3-line') || txt('.iv-x3-goal p');
      return line || (sub ? sub + (key && sub.indexOf(key) < 0 ? ' in ' + key : '') : 'Pick up right where your round left off.');
    }
    if (r.place === 'jam') {
      if (snap && snap.song && snap.song.sections && snap.song.sections.length) {
        var sec = snap.song.sections[snap.songSec || 0] || snap.song.sections[0];
        return (sec.name || 'Section') + ' · ' + (sec.bars || 4) + ' bars' + (key ? ' in ' + key : '');
      }
      var chords = Array.from(document.querySelectorAll('.iv-jam-rail .iv-jam-bar button strong')).slice(0, 4).map(function (e) { return e.textContent.trim(); }).filter(Boolean);
      return chords.length ? 'Loop: ' + chords.join(' · ') : (key ? 'Backing track in ' + key : 'Backing track loop');
    }
    if (r.place === 'fretboard') {
      var parts = [];
      if (key) parts.push(key);
      if (fbSnap && fbSnap.boxSys) parts.push(fbSnap.boxSys === '3nps' ? '3NPS' : fbSnap.boxSys === 'rectStack' ? 'Rectangle & Stack' : 'CAGED');
      if (fbSnap && fbSnap.posWindow && fbSnap.posWindow.from != null) parts.push('frets ' + fbSnap.posWindow.from + '–' + fbSnap.posWindow.to);
      else parts.push(title || 'Whole neck');
      return parts.join(' · ');
    }
    if (r.place === 'library' && r.id) {
      var rd = reading(r.id);
      return (rd && rd.summary) || txt('.iv-article-lede') || sub || 'Continue reading';
    }
    return sub || '';
  }

  function buildIncipit(r, snap, fbSnap) {
    if (r.place === 'jam') {
      var barEls = Array.from(document.querySelectorAll('.iv-jam-rail .iv-jam-bar button strong')).slice(0, 4).map(function (e) { return e.textContent.trim(); }).filter(Boolean);
      return { kind: 'jam', chords: barEls.length ? barEls : ['I', 'IV', 'V', 'I'] };
    }
    if (r.place === 'practice' && r.id) {
      if (r.id === 'call-answer') return { kind: 'call', beats: 4 };
      return { kind: 'pulse', beats: 4 };
    }
    if (r.place === 'fretboard') {
      return { kind: 'neck', from: (fbSnap && fbSnap.posWindow && fbSnap.posWindow.from) || 0 };
    }
    return null;
  }

  /** What this page is, read from the page itself: a title, instruction, setup, and lossless state snapshot. */
  function here() {
    var hash = location.hash || '#/fretboard', r = parse(hash), c = ctxNow(), d = {}, key = '';
    try { d = H.describeContext(c); key = d.key || ''; } catch (e) { key = ''; }
    var title = '', sub = '', keep = false;
    if (r.place === 'practice' && r.id) {
      title = txt('.iv-practice .iv-x3-head h2') || txt('.iv-main h2.iv-h') || exName(r.id);
      var lv = txt('.iv-x3-levels .iv-x3-lv.is-on').match(/^(\d+)\s*(.*)$/);
      sub = lv ? 'Level ' + lv[1] + ' · ' + lv[2] : (r.q.level ? 'Level ' + r.q.level + ' · ' + lvName(r.id, +r.q.level) : txt('.iv-practice .iv-x3-head .iv-kicker'));
      keep = true;
    } else if (r.place === 'library' && r.id) {
      title = txt('#iv-article-title') || txt('.iv-main h2.iv-h') || txt('.iv-main h1');
      sub = r.id === 'chords' ? 'Chord book' : r.id === 'terms' ? 'Term' : (txt('.iv-article-meta .iv-kicker') || 'Reading');
    } else if (r.place === 'fretboard') {
      title = txt('.iv-fb-nav .iv-itabs .is-on') || txt('.iv-fb-nav .iv-seg.is-tabs .is-on') || txt('.iv-place-fretboard .iv-th-title') || 'Neck';
      sub = key; keep = true;
    } else if (r.place === 'jam') {
      title = 'Jam'; sub = key; keep = true;
    } else { title = PLACE[r.place] || 'Interval'; sub = r.q.tab ? r.q.tab.charAt(0).toUpperCase() + r.q.tab.slice(1) : ''; }
    if (keep && key && sub.indexOf(key) < 0 && r.place === 'practice') sub = sub ? sub + ' · ' + key : key;
    var pin = { href: cleanHref(hash, false), title: title || PLACE[r.place] || 'Interval', sub: sub, place: r.place, tags: tagsFor(hash), tempo: c.tempo || null };
    if (keep) pin.ctx = { tonic: c.tonic, scale: c.scale, instrument: c.instrument, tuning: c.tuning, capo: c.capo || 0, hand: c.hand || 'right' };
    if (r.q.today) { pin.today = r.q.today; pin.todayDate = dayKey(); }
    // F-064: capture exact Jam snapshot
    var jamSnap = null;
    if (r.place === 'jam' && window.IVJam && window.IVJam.snapshot) {
      try {
        jamSnap = window.IVJam.snapshot();
        if (jamSnap) {
          pin.jam = jamSnap;
          if (jamSnap.song && jamSnap.song.title && pin.title === 'Jam') pin.title = jamSnap.song.title;
        }
      } catch (e) { /* keep Jam pin without snapshot */ }
    }
    // Slice S2: capture canonical fb.v1 snapshot when pinning or checkpointing Fretboard
    var fbSnap = null;
    if (r.place === 'fretboard' && window.IntervalFretboardState && window.IntervalFretboardState.capture) {
      try {
        fbSnap = window.IntervalFretboardState.capture(c);
        pin.fb = fbSnap;
        pin.fbv1 = window.IntervalFretboardState.encode(fbSnap);
      } catch (e) { /* fallback cleanly */ }
    }
    pin.instr = buildInstr(r, pin.title, pin.sub, key, jamSnap, fbSnap);
    pin.incipit = buildIncipit(r, jamSnap, fbSnap);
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
        var rec = { href: h.href, title: h.title, sub: h.sub, instr: h.instr, incipit: h.incipit, place: h.place, ctx: h.ctx, tempo: h.tempo, at: now() };
        if (h.today) { rec.today = h.today; rec.todayDate = h.todayDate; }
        if (h.jam) rec.jam = h.jam;
        if (h.fb) rec.fb = h.fb;
        if (h.fbv1) rec.fbv1 = h.fbv1;
        S.lately = [rec].concat(S.lately.filter(function (x) { return !same(x.href, h.href); })).slice(0, 6);
        if (playable(r)) S.checkpoint = rec;
        var p = S.pins.find(function (x) { return same(x.href, h.href); });
        p && (p.last = now());
      }
      save(); strips(); mountPagePin();
    }, 2500);
  }
  addEventListener('hashchange', visit); visit();
  document.addEventListener('click', function (ev) {
    var b = ev.target && ev.target.closest && ev.target.closest('button, [role=radio], [role=menuitemradio]');
    if (!b || b.closest('.iv-stand, .iv-st-strip')) return;
    var w = b.textContent.replace(/\s+/g, ' ').trim().toLowerCase();
    if (GENRES.indexOf(w) >= 0) { read(); bump(w, 2); save(); }
  }, true);

  // ---------------------------------------------------------------- pins & activity keys
  var ident = function (href) {
    var r = parse(href), path = [r.place, r.id].concat(r.rest).filter(Boolean).join('/');
    var q = Object.keys(r.q).filter(function (k) { return k !== 'today' && k !== 'from' && k !== 'fb' && k !== 'fresh'; }).sort().map(function (k) { return k + '=' + r.q[k]; });
    return path + (q.length ? '?' + q.join('&') : '');
  };
  var same = function (a, b) { return ident(a) === ident(b); };
  function find(href) { return S.pins.find(function (p) { return same(p.href, href); }) || null; }
  function tick(kind) { try { window.IntervalHaptics && window.IntervalHaptics.play(kind || 'tick'); } catch (e) {} }
  function pin(p) {
    p = p || here();
    read();
    var old = find(p.href);
    if (old) { Object.assign(old, p, { id: old.id, at: old.at }); save(); refresh(); return old; }
    if (S.pins.length >= CAP) {
      try { I.api.receipt({ text: 'Your stand is full (8 pins)', detail: 'Take one down on the Stand to make room.' }); } catch (e) {}
      return null;
    }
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
  function live(p) {
    var r = parse(p.href);
    if (r.place === 'practice' && EX[r.id]) {
      try {
        var m = JSON.parse(IntervalStore.get('interval.practice.v3') || '{}'), x = (m.x || {})[r.id], lv = +(r.q.level || (x && x.lv) || 0), L = x && x.L && x.L[lv];
        if (L && L.last) return 'last time ' + L.last[0] + ' of ' + L.last[1];
        if (L && L.best >= 1) return 'best ' + L.best;
      } catch (e) {}
    }
    return ago(p.last || p.at);
  }
  function targetHref(p) {
    var href = p.href;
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
  /** Restore canonical fb.v1 fretboard state losslessly when opening a Fretboard pin or checkpoint. */
  function applyFbSnap(p) {
    if (!p || (!p.fb && !p.fbv1)) return;
    var tries = 0;
    var run = function () {
      var FS = window.IntervalFretboardState;
      if (FS && FS.set) {
        var dec = p.fbv1 && FS.decode ? FS.decode(p.fbv1) : null;
        var st = dec || p.fb;
        if (st) {
          var patch = {};
          ['orient', 'stringOrder', 'warpLine', 'zen', 'posWindow', 'boxSys', 'rectColour', 'warpShear', 'chunks3nps', 'compareMode', 'compareKind', 'compareTarget', 'harmonySub', 'labels', 'overlays', 'ghostScale', 'ribbon', 'compoundLabels', 'customDegrees', 'octaves', 'triadsInBox', 'campanella', 'inversion', 'voicingFamily', 'progXray', 'progId', 'morphQual'].forEach(function (k) {
            if (k in st) patch[k] = st[k];
          });
          FS.set(patch);
        }
        return;
      }
      if (++tries < 25) setTimeout(run, 60);
    };
    setTimeout(run, 30);
  }
  /** Resume / Open a checkpoint or pin. Strictly SILENT (STAND.md): puts you back, never auto-plays. */
  function open(p, ev) {
    ev && ev.preventDefault();
    stopHear();
    var c = ctxNow(), patch = null, to = targetHref(p);
    p.ctx && ['tonic', 'scale', 'instrument', 'tuning', 'capo', 'hand'].forEach(function (k) {
      if (p.ctx[k] !== undefined && JSON.stringify(p.ctx[k]) !== JSON.stringify(c[k])) (patch = patch || {})[k] = p.ctx[k];
    });
    if (p.tempo && p.place === 'jam' && p.tempo !== c.tempo) (patch = patch || {}).tempo = p.tempo;
    read();
    var kept = p.id ? S.pins.find(function (x) { return x.id === p.id; }) : null;
    if (kept) { kept.last = now(); kept.used = (kept.used || 0) + 1; save(); }
    var d = document.querySelector('dialog.iv-find'); d && d.open && d.close();
    if (patch) {
      try {
        I.api.carry({ to: to, label: (p.id ? 'Opened ' : 'Picked up ') + p.title + ' from your stand', contextPatch: patch, why: p.id ? 'a pin keeps the setup it was made in' : 'picked up where you left off' });
        applyJamSnap(p);
        applyFbSnap(p);
        return;
      } catch (e) { try { I.context.set(patch); } catch (e2) {} }
    }
    if (location.hash === to) dispatchEvent(new HashChangeEvent('hashchange')); else location.hash = to;
    applyJamSnap(p);
    applyFbSnap(p);
  }
  function key(p, cls) {
    var cue = getCue(p.href);
    var sub = [p.sub, cls === 'is-lately' ? '' : live(p)].filter(Boolean).join(' · ');
    return el('a', { class: 'iv-st-key' + (cls ? ' ' + cls : ''), href: p.href, 'data-pin': p.id || '', title: p.title + (sub ? ' · ' + sub : ''), onclick: function (ev) { open(p, ev); } },
      el('small', { class: 'iv-st-place' }, PLACE[p.place] || ''),
      el('strong', null, p.title),
      sub ? el('small', null, sub) : null,
      cue ? el('em', { class: 'iv-st-key-cue' }, cue.t) : null);
  }

  // ---------------------------------------------------------------- per-activity cues & drafts (STAND.md §After a round, F-082)
  function cueKeyOf(href) {
    var k = ident(href || location.hash || '');
    // Strip ?level= from practice keys so a cue stays attached to the exercise, or keep exact for non-practice
    var r = parse(href || location.hash || '');
    if (r.place === 'practice' && r.id) return 'practice/' + r.id;
    return k || 'general';
  }
  function getCue(href) {
    var k = cueKeyOf(href);
    if (S.cues && S.cues[k] && S.cues[k].t) return S.cues[k];
    // Backwards compatibility with stand v1 single S.note
    if (S.note && S.note.t) {
      if (!href) return S.note;
      var L = S.checkpoint || S.lately[0];
      if (L && same(L.href, href)) return S.note;
    }
    return null;
  }
  function setCue(href, text, about) {
    read();
    var k = cueKeyOf(href), clean = String(text || '').trim().slice(0, 240);
    if (clean) {
      S.cues[k] = { t: clean, about: about || '', href: cleanHref(href || location.hash, false), at: now() };
      S.note = { t: clean, about: about || '', at: now() };
    } else {
      delete S.cues[k];
    }
    delete S.drafts[k];
    S.draft = null;
    save();
    refresh();
  }
  var noteDraft = {};
  function setDraft(href, text) {
    read();
    var k = cueKeyOf(href), val = String(text || '');
    noteDraft[k] = val;
    if (val) S.drafts[k] = { t: val, at: now() };
    else { delete S.drafts[k]; delete noteDraft[k]; }
    save();
  }
  function getDraft(href) {
    var k = cueKeyOf(href);
    return (k in noteDraft ? noteDraft[k] : ((S.drafts && S.drafts[k] && S.drafts[k].t) || ''));
  }

  /** Post-round / post-Jam lightweight cue prompt: "Anything for next time?" (STAND.md). */
  function cuePrompt(opts) {
    opts = opts || {};
    var href = opts.href || location.hash || '#/practice';
    var title = opts.title || here().title;
    var existing = getCue(href);
    var draft = getDraft(href);
    var initVal = draft || (existing ? existing.t : '');
    var box = el('div', { class: 'iv-st-cuebox', 'data-k': 'stand-cue-box', role: 'region', 'aria-label': 'Cue for next time' });
    var id = 'iv-cue-' + Math.random().toString(36).slice(2, 7);
    var inp = el('input', {
      id: id,
      type: 'text',
      class: 'iv-st-cue-in',
      maxlength: 180,
      value: initVal,
      placeholder: opts.placeholder || 'e.g. Slow the change to Am; land the third.',
      'data-k': 'stand-cue-input',
      autocomplete: 'off',
    });
    inp.addEventListener('input', function () { setDraft(href, inp.value); });
    var savedMsg = el('p', { class: 'iv-st-cue-saved', hidden: true });
    var keep = function () {
      var val = inp.value.trim();
      setCue(href, val, title);
      tick('tick');
      savedMsg.hidden = false;
      savedMsg.textContent = val ? 'Kept for next time on your stand.' : 'Cue cleared.';
      box.classList.add('is-kept');
      if (opts.onDone) opts.onDone(val);
    };
    var skip = function () {
      setDraft(href, '');
      box.remove();
      if (opts.onSkip) opts.onSkip();
    };
    inp.addEventListener('keydown', function (ev) {
      if (ev.key === 'Enter') { ev.preventDefault(); keep(); }
      else if (ev.key === 'Escape') { ev.preventDefault(); skip(); }
    });
    box.append(
      el('label', { class: 'iv-st-cue-lbl', for: id }, 'Anything for next time?'),
      inp,
      el('p', { class: 'iv-st-cue-hint' }, 'One line, in your words. It waits beside this activity on your stand.'),
      el('div', { class: 'iv-st-cue-acts' },
        el('button', { type: 'button', class: 'iv-btn is-small is-primary', 'data-k': 'stand-cue-keep', onclick: keep }, 'Keep'),
        el('button', { type: 'button', class: 'iv-btn is-small is-quiet', 'data-k': 'stand-cue-skip', onclick: skip }, 'Skip')),
      savedMsg);
    return box;
  }

  // ---------------------------------------------------------------- in-place "Hear it" (lead sheet & fact card)
  var hearTimer = 0, hearingId = null;
  function stopHear() {
    clearTimeout(hearTimer);
    hearTimer = 0;
    if (hearingId) {
      hearingId = null;
      try { I.audio && I.audio.stopAll && I.audio.stopAll(); } catch (e) {}
      try { window.IntervalBand && window.IntervalBand.stopNotes && window.IntervalBand.stopNotes(); } catch (e) {}
      document.querySelectorAll('.iv-sth-hear[aria-pressed="true"]').forEach(function (b) {
        b.setAttribute('aria-pressed', 'false');
        var lbl = b.querySelector('.iv-btn-t'); if (lbl) lbl.textContent = 'Hear it';
      });
    }
  }
  function midiForTonic(ctx) {
    var t = (ctx && ctx.tonic) || { letter: 0, acc: 0 };
    var pc = [0, 2, 4, 5, 7, 9, 11][t.letter || 0] + (t.acc || 0);
    pc = ((pc % 12) + 12) % 12;
    var base = family(ctx && ctx.instrument) === 'bass' ? 36 : 48;
    return base + pc;
  }
  function scaleSemis(scale) {
    var s = String(scale || 'major').toLowerCase();
    if (/minor_pent|pentatonic_minor/.test(s)) return [0, 3, 5, 7, 10, 12];
    if (/major_pent|pentatonic/.test(s)) return [0, 2, 4, 7, 9, 12];
    if (/blues/.test(s)) return [0, 3, 5, 6, 7, 10, 12];
    if (/dorian/.test(s)) return [0, 2, 3, 5, 7, 9, 10, 12];
    if (/phrygian/.test(s)) return [0, 1, 3, 5, 7, 8, 10, 12];
    if (/lydian/.test(s)) return [0, 2, 4, 6, 7, 9, 11, 12];
    if (/mixolydian/.test(s)) return [0, 2, 4, 5, 7, 9, 10, 12];
    if (/minor|aeolian/.test(s)) return [0, 2, 3, 5, 7, 8, 10, 12];
    return [0, 2, 4, 5, 7, 9, 11, 12];
  }
  function hearModel(id, spec, btn) {
    if (hearingId === id) { stopHear(); return; }
    stopHear();
    if (!I.audio || !I.audio.playScore) return;
    hearingId = id;
    if (btn) {
      btn.setAttribute('aria-pressed', 'true');
      var lbl = btn.querySelector('.iv-btn-t'); if (lbl) lbl.textContent = 'Stop';
    }
    var ctx = Object.assign({}, ctxNow(), (spec && spec.ctx) || {});
    var root = midiForTonic(ctx);
    var semis = scaleSemis(ctx.scale);
    var bpm = Math.max(60, Math.min(140, (spec && spec.tempo) || ctx.tempo || 92));
    var events = [];
    if (spec && spec.kind === 'jam') {
      // Short 2-chord harmonic incipit (I -> IV or i -> iv -> V -> I)
      var isMin = /minor|dorian|phrygian|aeolian/i.test(ctx.scale || '');
      var c1 = isMin ? [root, root + 3, root + 7, root + 12] : [root, root + 4, root + 7, root + 12];
      var c2 = isMin ? [root + 5, root + 8, root + 12] : [root + 5, root + 9, root + 12];
      var c3 = [root + 7, root + 11, root + 14];
      events = [
        { at: 0, midis: c1, len: 1.5, vel: 0.78 },
        { at: 1.6, midis: c2, len: 1.2, vel: 0.75 },
        { at: 2.9, midis: c3, len: 0.9, vel: 0.78 },
        { at: 3.9, midis: c1, len: 1.8, vel: 0.82 },
      ];
    } else if (spec && spec.kind === 'fact') {
      var tags = (spec.tags || []).join(' ');
      if (/rhythm|blues|funk|jazz/.test(tags)) {
        events = [0, 3, 5, 6, 7, 10, 12].map(function (st, idx) { return { at: idx * 0.45, midis: [root + st], len: 0.42, vel: 0.75 }; });
      } else if (/chord|harmony|caged/.test(tags)) {
        events = [
          { at: 0, midis: [root, root + 4, root + 7], len: 1.3, vel: 0.78 },
          { at: 1.4, midis: [root, root + 3, root + 7], len: 1.3, vel: 0.78 },
          { at: 2.8, midis: [root, root + 4, root + 7, root + 11], len: 1.6, vel: 0.8 },
        ];
      } else if (/interval/.test(tags)) {
        events = [
          { at: 0, midis: [root], len: 0.8, vel: 0.78 },
          { at: 0.85, midis: [root + 7], len: 0.8, vel: 0.78 },
          { at: 1.75, midis: [root, root + 7], len: 1.4, vel: 0.82 },
        ];
      } else {
        events = semis.slice(0, 6).map(function (st, idx) { return { at: idx * 0.45, midis: [root + st], len: 0.45, vel: 0.76 }; });
      }
    } else {
      // Fretboard / Practice: tonic + scale incipit
      events = semis.map(function (st, idx) { return { at: idx * 0.45, midis: [root + st], len: 0.45, vel: 0.76 }; });
    }
    var lastEv = events[events.length - 1];
    var durMs = Math.max(1800, Math.round(((lastEv.at + lastEv.len) * 60000) / bpm) + 350);
    try {
      I.audio.playScore(events, { owner: 'Stand · Hear it', tempo: bpm, place: 'stand', href: '#/stand', exact: false, onDone: stopHear });
    } catch (e) { stopHear(); return; }
    hearTimer = setTimeout(stopHear, durMs);
  }

  // ---------------------------------------------------------------- the fact card (STAND.md §4: Hear it · Another · Hide)
  var deck = null, deckP = null, shown = [], current = null;
  function cards() {
    return deckP || (deckP = fetch(window.__ivFactsData || 'facts.json').then(function (r) { if (!r.ok) throw new Error('facts ' + r.status); return r.json(); })
      .then(function (j) { deck = j.cards || []; return deck; }, function (e) { deckP = null; throw e; }));
  }
  function jitter(id) { var h = Math.floor(now() / DAY) * 31 + 7; for (var i = 0; i < id.length; i++) h = (h * 33 + id.charCodeAt(i)) >>> 0; return (h % 1000) / 1000; }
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
      ? el('button', { type: 'button', class: 'iv-st-card-go', onclick: function () { var b = document.querySelector('[data-k="' + (window.CSS && CSS.escape ? CSS.escape(c.go[1].slice(4)) : c.go[1].slice(4)) + '"]'); b && b.click(); } }, c.go[0])
      : el('a', { class: 'iv-st-card-go', href: c.go[1] }, c.go[0])) : null;
    var hearBtn = el('button', {
      type: 'button',
      class: 'iv-sth-hear iv-st-card-hear',
      'data-k': 'stand-card-hear',
      'aria-pressed': String(hearingId === 'card:' + c.id),
      onclick: function (ev) { hearModel('card:' + c.id, { kind: 'fact', tags: c.tags }, ev.currentTarget); },
    }, icon('hear'), el('span', { class: 'iv-btn-t' }, hearingId === 'card:' + c.id ? 'Stop' : 'Hear it'));
    return el('article', { class: 'iv-st-card' + (landed ? ' is-in' : ''), 'aria-label': 'From the stand', 'data-card': c.id },
      el('div', { class: 'iv-st-card-top' }, el('span', null, KIND[c.k] + (topic ? ' · ' + label(topic) : '')), el('b', null, 'No. ' + x.no)),
      el('p', { class: 'iv-st-fact' }, c.t),
      x.hit ? el('p', { class: 'iv-st-why' }, 'Picked for ' + label(x.hit) + ', which you’ve had open lately.') : null,
      el('div', { class: 'iv-st-card-foot' },
        hearBtn,
        go,
        el('button', { type: 'button', class: 'iv-st-next', 'data-k': 'stand-next', onclick: function () { stopHear(); nextCard(); drawCard(true); tick('tick'); } }, 'Another'),
        el('button', { type: 'button', class: 'iv-st-hide', 'data-k': 'stand-card-hide', onclick: function () { stopHear(); read(); S.hideCard = true; save(); homeDraw(); } }, 'Hide')));
  }
  var cardHost = null;
  function drawCard(landed) {
    if (!cardHost) return;
    if (S.hideCard) {
      cardHost.replaceChildren(el('p', { class: 'iv-st-note iv-st-hidden-card' }, 'Daily card hidden. ',
        el('button', { type: 'button', class: 'iv-textlink', 'data-k': 'stand-card-show', onclick: function () { read(); S.hideCard = false; save(); homeDraw(); } }, 'Show card')));
      return;
    }
    if (!deck) {
      cardHost.replaceChildren();
      return void cards().then(function () { current || nextCard(true); drawCard(false); }, function () { cardHost && cardHost.replaceChildren(el('p', { class: 'iv-st-note' }, 'The cards couldn’t load. They’ll be here next time.')); });
    }
    current || nextCard(true);
    cardHost.replaceChildren(cardEl(current, landed));
  }

  // ---------------------------------------------------------------- strips & universal .iv-st-pinbtn (Slice S2)
  function fill(host) {
    if (!host || !host.isConnected) return;
    var place = host.getAttribute('data-stand') || parse(location.hash).place;
    var mine = S.pins.filter(function (p) { return p.place === place; });
    var lately = mine.length ? [] : S.lately.filter(function (x) { return x.place === place; }).slice(0, 3);
    host.setAttribute('data-filled', '');
    if (!mine.length && !lately.length) return void host.replaceChildren();
    host.replaceChildren(el('div', { class: 'iv-st-strip', role: 'group', 'aria-label': 'Your stand' },
      el('button', { type: 'button', class: 'iv-st-key is-stand', 'data-k': 'stand-open', 'aria-label': 'Open your stand', onclick: function () { location.hash = '#/stand'; } }, icon('stand'), el('strong', null, 'Stand')),
      mine.map(function (p) { return key(p); }), lately.map(function (p) { return key(p, 'is-lately'); })));
  }
  function strips() { document.querySelectorAll('.iv-stand-slot').forEach(fill); }

  function syncPinBtn(btn) {
    if (!btn) return;
    var cur = here(), pinned = find(cur.href);
    btn.setAttribute('aria-pressed', String(!!pinned));
    btn.setAttribute('title', pinned ? 'Take down from your stand' : 'Pin this setup to your stand');
    btn.replaceChildren(icon('pin'), el('span', null, pinned ? 'Pinned' : 'Pin'));
    if (!btn.dataset.ivPinBound) {
      btn.dataset.ivPinBound = '1';
      btn.onclick = function () {
        var h = here(), nowPin = find(h.href);
        if (nowPin) unpin(nowPin.id); else pin(h);
        syncAllPinBtns();
      };
    }
  }
  function syncAllPinBtns() {
    document.querySelectorAll('.iv-st-pinbtn').forEach(syncPinBtn);
  }
  /** Mount universal .iv-st-pinbtn across Fretboard, Library, Practice, and Jam beside ? or in room head. */
  function mountPagePin() {
    var r = parse(location.hash);
    if (r.place === 'stand') return;
    // Sync any pin buttons already rendered natively inside ivToolHead
    var existing = document.querySelectorAll('.iv-place:not([hidden]) .iv-st-pinbtn');
    if (existing.length) { existing.forEach(syncPinBtn); return; }
    // Otherwise mount inside active room's canonical header slot
    var active = document.querySelector('.iv-place:not([hidden])');
    if (!active) return;
    var host = active.querySelector('.iv-th-row')
      || active.querySelector('.iv-x3-head')
      || active.querySelector('.iv-article-meta')
      || active.querySelector('.ivj-head3');
    if (!host) return;
    var btn = el('button', { type: 'button', class: 'iv-st-pinbtn', 'data-k': 'stand-pin-here' });
    var qBtn = host.querySelector('.iv-th-q');
    if (qBtn && qBtn.parentNode === host) qBtn.after(btn);
    else host.appendChild(btn);
    syncPinBtn(btn);
  }
  addEventListener('hashchange', function () { stopHear(); setTimeout(mountPagePin, 120); });
  addEventListener('iv:fb-state', function () { setTimeout(syncAllPinBtns, 60); });

  // ---------------------------------------------------------------- time at the stand (honest active timer)
  var homeHost = null, weekOpen = false;
  var dayOf = function (t) { var d = new Date(t); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); };
  var DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  var DAYS_S = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  function mins(s) { var m = Math.round((s || 0) / 60); return m < 60 ? m + ' min' : Math.floor(m / 60) + ' h' + (m % 60 ? ' ' + (m % 60) + ' min' : ''); }
  var act = 0;
  addEventListener('pointerdown', function () { act = now(); }, true); addEventListener('keydown', function () { act = now(); }, true);
  setInterval(function () {
    if (document.hidden) return;
    var playing = false; try { var c = I.audio && I.audio.current && I.audio.current(); var b = window.IntervalBand && window.IntervalBand.transport; var p = window.IntervalPulse; playing = !!((c && c.playing) || (b && b.playing) || (p && p.playing)); } catch (e) { playing = false; }
    if (!playing && (now() - act > 90e3 || parse(location.hash).place === 'stand')) return;
    read(); var k = dayKey(), keep = {}; S.week[k] = (S.week[k] || 0) + 15;
    for (var i = 0; i < 14; i++) { var dk = dayOf(now() - i * DAY); if (S.week[dk]) keep[dk] = S.week[dk]; }
    S.week = keep; save();
  }, 15e3);

  function practiceMem() { try { return JSON.parse(IntervalStore.get('interval.practice.v3') || '{}') || {}; } catch (e) { return {}; } }
  function savePracticeMem(m) { try { IntervalStore.set('interval.practice.v3', JSON.stringify(m)); } catch (e) {} }
  function exName(id) { var x = (H.exercises || []).find(function (e) { return e.id === id; }); return x ? x.title : id; }
  function lvName(id, lv) { var x = (H.exercises || []).find(function (e) { return e.id === id; }); return x && x.lv && x.lv[lv - 1] ? x.lv[lv - 1] : 'Level ' + (lv || 1); }

  function sec(k, title, aside, body) {
    return el('section', { class: 'iv-sth-sec is-' + k, 'aria-labelledby': 'iv-sth-' + k },
      el('header', { class: 'iv-sth-sh' }, el('h2', { class: 'iv-h', id: 'iv-sth-' + k }, title), aside || null), body);
  }

  // ---------------------------------------------------------------- date line + expandable week (STAND.md §0)
  function dateLine() {
    var d = new Date();
    var dateTxt = DAYS[d.getDay()] + ' ' + d.getDate() + ' ' + d.toLocaleString(undefined, { month: 'long' });
    var days = [], tot = 0, top = 1, played = 0;
    for (var i = 6; i >= 0; i--) {
      var t = now() - i * DAY, s = S.week[dayOf(t)] || 0;
      days.push({ s: s, d: DAYS_S[new Date(t).getDay()], today: i === 0 });
      tot += s; if (s > top) top = s; if (s >= 60) played++;
    }
    var summaryTxt = tot ? ('about ' + mins(tot) + ' on ' + played + (played === 1 ? ' day' : ' days') + ' this week') : 'no playing time yet this week';
    var drop = weekOpen ? el('div', { class: 'iv-sth-weekdrop', id: 'iv-sth-weekdrop' },
      el('div', { class: 'iv-sth-bars', role: 'img', 'aria-label': days.map(function (x) { return x.d + ' ' + mins(x.s); }).join(', ') },
        days.map(function (x) { return el('span', { class: 'iv-sth-bar' + (x.today ? ' is-today' : '') }, el('i', { style: 'height:' + (x.s ? Math.max(8, Math.round(100 * x.s / top)) : 0) + '%' }), el('b', null, x.d.charAt(0))); })),
      el('p', { class: 'iv-st-note' }, 'Time with the app in front of you while sounding or touched in the last 90 s (Stand excluded). No streaks.')) : null;
    return el('div', { class: 'iv-sth-dateline' },
      el('p', { class: 'iv-sth-date' },
        el('b', null, dateTxt),
        ' · ',
        el('button', {
          type: 'button',
          class: 'iv-sth-weekbtn',
          'data-k': 'stand-week-toggle',
          'aria-expanded': String(weekOpen),
          'aria-controls': 'iv-sth-weekdrop',
          onclick: function () { weekOpen = !weekOpen; homeDraw(); },
        }, summaryTxt)),
      drop);
  }

  // ---------------------------------------------------------------- setup line folded into lead sheet (STAND.md §1)
  function setupLine(ctxOverride, tempoOverride) {
    var c = Object.assign({}, ctxNow(), ctxOverride || {}), d = {};
    try { d = H.describeContext(c); } catch (e) { d = {}; }
    var R = window.IntervalRhythm, P = R ? R.pulse : null;
    var tunName = (function () { try { return H.tuningOf(c).name; } catch (e) { return 'Standard'; } })();
    var bpm = (P && P.bpm) || tempoOverride || c.tempo || 90;
    var meterTag = P && P.meter && P.meter !== '4/4' ? ' · ' + P.meter : '';
    return el('div', { class: 'iv-sth-setup', role: 'group', 'aria-label': 'Current setup' },
      el('button', { type: 'button', class: 'iv-sth-setbtn', 'data-k': 'stand-clip-tuner', onclick: function () { window.IntervalTunerOpen && window.IntervalTunerOpen(); } },
        el('b', null, d.instrument || 'Guitar'), ' · ' + tunName),
      el('button', { type: 'button', class: 'iv-sth-setbtn', 'data-k': 'stand-clip-key', onclick: function () { try { I.api.openContext(); } catch (e) {} } },
        el('b', null, d.keyShort || d.key || 'Key')),
      el('button', { type: 'button', class: 'iv-sth-setbtn', 'data-k': 'stand-clip-tempo', onclick: function () { try { R && R.open ? R.open() : I.api.openContext(); } catch (e) {} } },
        el('b', null, String(bpm)), ' bpm' + meterTag));
  }

  // ---------------------------------------------------------------- printed incipit (decorative, aria-hidden)
  function incipitEl(L) {
    var inc = L && L.incipit;
    if (!inc) {
      if (L && L.place === 'jam') inc = { kind: 'jam', chords: ['I', 'IV', 'V', 'I'] };
      else if (L && L.place === 'practice') inc = { kind: parse(L.href).id === 'call-answer' ? 'call' : 'pulse', beats: 4 };
      else if (L && L.place === 'fretboard') inc = { kind: 'neck', from: 0 };
    }
    if (!inc) return null;
    if (inc.kind === 'jam') {
      return el('div', { class: 'iv-sth-incipit is-jam', 'aria-hidden': 'true' },
        (inc.chords || ['I', 'IV', 'V', 'I']).slice(0, 4).map(function (ch, idx) {
          return el('div', { class: 'iv-sth-ibar' }, el('small', null, 'Bar ' + (idx + 1)), el('strong', null, ch));
        }));
    }
    if (inc.kind === 'call') {
      return el('div', { class: 'iv-sth-incipit is-call', 'aria-hidden': 'true' },
        el('div', null, el('small', null, 'It plays'), el('div', { class: 'iv-sth-ticks' }, el('i'), el('i'), el('i'), el('i'))),
        el('div', null, el('small', null, 'You answer'), el('div', { class: 'iv-sth-ticks is-you' }, el('i'), el('i'), el('i'), el('i'))));
    }
    if (inc.kind === 'pulse') {
      return el('div', { class: 'iv-sth-incipit is-pulse', 'aria-hidden': 'true' },
        el('div', null, el('small', null, 'Pulse'), el('div', { class: 'iv-sth-ticks' }, el('i'), el('i'), el('i'), el('i'))),
        el('div', null, el('small', null, 'Your turn'), el('div', { class: 'iv-sth-ticks is-you' }, el('i'), el('i'), el('i'), el('i'))));
    }
    if (inc.kind === 'neck') {
      return el('div', { class: 'iv-sth-incipit is-neck', 'aria-hidden': 'true' },
        el('svg', { viewBox: '0 0 180 42', class: 'iv-sth-minineck' },
          el('path', { d: 'M8 7h164M8 15h164M8 23h164M8 31h164', stroke: 'currentColor', 'stroke-width': '1', opacity: '0.35' }),
          el('path', { d: 'M8 5v28M49 5v28M90 5v28M131 5v28M172 5v28', stroke: 'currentColor', 'stroke-width': '1', opacity: '0.25' }),
          el('rect', { x: '24', y: '27', width: '9', height: '9', rx: '2', fill: 'var(--iv-accent, currentColor)' }),
          el('circle', { cx: '70', cy: '23', r: '4', fill: 'currentColor' }),
          el('circle', { cx: '111', cy: '15', r: '4', fill: 'currentColor' }),
          el('circle', { cx: '152', cy: '7', r: '4', fill: 'var(--iv-b, currentColor)' })));
    }
    return null;
  }

  // ---------------------------------------------------------------- lead sheet (STAND.md §1)
  function leadSheet(todayNextRound) {
    var c = ctxNow();
    var L = S.checkpoint || S.lately[0] || null;
    var leadIsToday = false;
    if (!L && todayNextRound) {
      leadIsToday = true;
      L = {
        href: '#/practice/' + todayNextRound.ex + '?level=' + todayNextRound.lv + '&today=1',
        title: exName(todayNextRound.ex),
        sub: lvName(todayNextRound.ex, todayNextRound.lv),
        instr: lvName(todayNextRound.ex, todayNextRound.lv) + (todayNextRound.why ? ' · ' + todayNextRound.why : ''),
        place: 'practice',
        ctx: { tonic: c.tonic, scale: c.scale, instrument: c.instrument, tuning: c.tuning, capo: c.capo || 0 },
        tempo: c.tempo || 90,
        at: now(),
        isCheckpoint: true,
      };
    }
    if (!L) {
      return {
        isToday: false,
        el: el('div', { class: 'iv-sth-now is-empty' },
          el('div', { class: 'iv-sth-kick' }, 'On the stand ', el('i', null, '· ready to play')),
          el('h2', { class: 'iv-h' }, 'Start today’s set'),
          el('p', { class: 'iv-sth-instr' }, 'Three short rounds — neck, ears, and music — or open any room and your last setup waits here.'),
          setupLine(),
          el('div', { class: 'iv-sth-acts' },
            H.button({ k: 'stand-today', label: 'Start today’s set', icon: 'play', kind: 'is-primary iv-sth-fill', href: '#/practice/today' }),
            el('button', { type: 'button', class: 'iv-btn iv-sth-hear', 'data-k': 'stand-hear', 'aria-pressed': String(hearingId === 'lead'), onclick: function (ev) { hearModel('lead', { kind: 'practice' }, ev.currentTarget); } }, icon('hear'), el('span', { class: 'iv-btn-t' }, hearingId === 'lead' ? 'Stop' : 'Hear it')))),
      };
    }
    var hasFullCheckpoint = !!(L.ctx || L.jam || L.fb || L.instr || L.isCheckpoint);
    var cue = getCue(L.href);
    var instrText = L.instr || [L.sub, ago(L.at)].filter(Boolean).join(' · ');
    var canHear = L.place === 'practice' || L.place === 'jam' || L.place === 'fretboard';
    var hearBtn = canHear ? el('button', {
      type: 'button',
      class: 'iv-btn iv-sth-hear',
      'data-k': 'stand-hear',
      'aria-pressed': String(hearingId === 'lead'),
      onclick: function (ev) { hearModel('lead', { kind: L.place, ctx: L.ctx, tempo: L.tempo }, ev.currentTarget); },
    }, icon('hear'), el('span', { class: 'iv-btn-t' }, hearingId === 'lead' ? 'Stop' : 'Hear it')) : null;
    return {
      isToday: leadIsToday,
      el: el('div', { class: 'iv-sth-now' },
        el('div', { class: 'iv-sth-kick' }, (PLACE[L.place] || 'Interval') + ' ', el('i', null, leadIsToday ? '· next in today’s set' : '· where you left off')),
        el('h2', { class: 'iv-h' }, L.title),
        instrText ? el('p', { class: 'iv-sth-instr' }, instrText) : null,
        setupLine(L.ctx, L.tempo),
        cue ? el('p', { class: 'iv-sth-cue', 'data-k': 'stand-lead-cue' }, cue.t) : null,
        el('div', { class: 'iv-sth-acts' },
          H.button({ k: 'stand-resume', label: hasFullCheckpoint ? 'Resume' : 'Open again', kind: 'is-primary iv-sth-fill', onClick: function () { open(L); } }),
          hearBtn),
        incipitEl(L)),
    };
  }

  // ---------------------------------------------------------------- Today's set with per-row Change (STAND.md §2)
  function swapTodayRow(idx) {
    var m = practiceMem();
    var T = m.today && m.today.d === dayKey() ? m.today : null;
    var pool = idx === 0 ? TODAY_A : idx === 1 ? TODAY_B : TODAY_C;
    if (!T) {
      T = {
        d: dayKey(),
        q: [
          { ex: TODAY_A[0], lv: 1, done: false, why: 'For the neck' },
          { ex: TODAY_B[0], lv: 1, done: false, why: 'For the ears' },
          { ex: TODAY_C[new Date().getDate() % 2], lv: 1, done: false, why: 'To end on music' },
        ],
      };
      m.today = T;
    }
    var cur = T.q[idx];
    if (!cur) return;
    var ci = pool.indexOf(cur.ex);
    var nextEx = pool[(ci + 1) % pool.length];
    var exRec = (m.x && m.x[nextEx]) || null;
    var nextLv = (exRec && exRec.lv) || 1;
    T.q[idx] = { ex: nextEx, lv: nextLv, done: false, why: 'Swapped in' };
    savePracticeMem(m);
    tick('tick');
    homeDraw();
  }

  function setSheet(hideAction) {
    var m = practiceMem(), T = m.today && m.today.d === dayKey() ? m.today : null;
    var done = T ? T.q.filter(function (b) { return b.done; }).length : 0;
    var all = T && done === T.q.length;
    var previewRows = T ? T.q : [
      { ex: TODAY_A[0], lv: 1, done: false, why: 'for the neck or hands', preview: true },
      { ex: TODAY_B[0], lv: 1, done: false, why: 'for the ears or time', preview: true },
      { ex: TODAY_C[new Date().getDate() % 2], lv: 1, done: false, why: 'to end on music', preview: true },
    ];
    var rows = previewRows.map(function (b, i) {
      var nxt = !b.done && previewRows.slice(0, i).every(function (x) { return x.done; });
      var href = '#/practice/' + b.ex + '?level=' + (b.lv || 1) + '&today=1';
      return el('li', { class: b.done ? 'is-done' : nxt ? 'is-next' : '' },
        el('span', { class: 'iv-sth-n', 'aria-hidden': 'true' }, b.done ? '✓' : String(i + 1)),
        el('a', { class: 'iv-sth-setlink', href: href, 'data-k': 'stand-today-row-' + i, onclick: function () {
          if (!T) {
            m.today = { d: dayKey(), q: previewRows.map(function (r) { return { ex: r.ex, lv: r.lv || 1, done: false, why: r.why || '' }; }) };
            savePracticeMem(m);
          }
        } },
          el('strong', null, exName(b.ex)),
          el('small', null, lvName(b.ex, b.lv) + (b.why ? ' · ' : ''), b.why ? el('em', null, b.why) : null)),
        b.done
          ? el('em', { class: 'iv-sth-done-lbl' }, 'Done')
          : el('button', { type: 'button', class: 'iv-sth-chg', 'data-k': 'stand-chg-' + i, onclick: function () { swapTodayRow(i); } }, 'Change'));
    });
    var rem = window.IVSRS && window.IVSRS.activeRemediation ? window.IVSRS.activeRemediation() : null;
    var remEl = rem ? el('div', { class: 'iv-sth-remedy', 'data-k': 'stand-remedy', 'data-habit': rem.habitId },
      el('div', { class: 'iv-sth-remedy-t' },
        el('span', { class: 'iv-sth-kick' }, 'Coach focus · 4 bars'),
        el('strong', null, rem.title),
        el('small', null, rem.line)),
      el('div', { class: 'iv-sth-remedy-acts' },
        H.button({ k: 'stand-remedy-run', label: rem.playing ? 'Stop loop' : 'Run 4-bar fix (' + rem.tempo + ' bpm)', icon: rem.playing ? 'stop' : 'play', kind: 'is-quiet is-small', pressed: rem.playing, onClick: function () { window.IVSRS.runRemediationLoop(rem).then(function () { homeDraw(); }); } }),
        H.button({ k: 'stand-remedy-step', label: '+4 bpm', kind: 'is-quiet is-small', onClick: function () { window.IVSRS.bumpRemediationBpm(rem.habitId, 4); homeDraw(); } }),
        H.button({ k: 'stand-remedy-hide', label: 'Not today', kind: 'is-quiet is-small', onClick: function () { window.IVSRS.dismissRemediation(rem.habitId); homeDraw(); } }))) : null;
    var go = (all || hideAction) ? null : H.button({ k: 'stand-set', label: T && done > 0 ? 'Carry on' : 'Start set', kind: 'is-small iv-sth-quiet', href: '#/practice/today' });
    return sec('set', 'Today’s set', go, el('div', { class: 'iv-sth-flat' },
      all ? el('p', { class: 'iv-sth-done' }, 'That’s today. Well played.') : null,
      el('ol', { class: 'iv-sth-set', 'aria-label': T ? done + ' of ' + T.q.length + ' done' : 'Three short rounds, about ten minutes' }, rows),
      remEl));
  }

  // ---------------------------------------------------------------- Pinned (STAND.md §3)
  var homeArrange = false;
  function pinned() {
    var keys = S.pins.map(function (p) {
      return el('li', null, key(p), homeArrange ? el('div', { class: 'iv-st-edit' },
        H.button({ k: 'stand-up:' + p.id, label: 'Earlier', kind: 'is-small', onClick: function () { earlier(p.id); } }),
        H.button({ k: 'stand-off:' + p.id, label: 'Take down', kind: 'is-small', onClick: function () { unpin(p.id); } })) : null);
    });
    return sec('pins', 'Pinned', S.pins.length ? H.button({ k: 'stand-edit', label: homeArrange ? 'Done' : 'Arrange', kind: 'is-quiet is-small', pressed: homeArrange, onClick: function () { homeArrange = !homeArrange; homeDraw(); } }) : el('small', null, '0 of ' + CAP),
      el('div', { class: 'iv-sth-flat' },
        S.pins.length ? el('ul', { class: 'iv-st-keys iv-sth-pins' }, keys) : null,
        S.pins.length ? null : el('p', { class: 'iv-st-note' }, 'Pin anything from its own page: the pin is beside its title.')));
  }

  function homeDraw() {
    if (!homeHost || !homeHost.isConnected) return;
    read();
    var m = practiceMem(), T = m.today && m.today.d === dayKey() ? m.today : null;
    var todayNextRound = T ? (T.q.find(function (b) { return !b.done; }) || null) : null;
    var lead = leadSheet(todayNextRound);
    cardHost = el('div', { class: 'iv-st-cardhost', 'aria-live': 'polite' });
    homeHost.replaceChildren(
      dateLine(),
      el('div', { class: 'iv-sth-grid' },
        el('div', { class: 'iv-sth-col is-lead' }, lead.el, setSheet(lead.isToday)),
        el('div', { class: 'iv-sth-col is-side' }, pinned(), el('section', { class: 'iv-sth-sec is-fact', 'aria-label': 'The day’s card' }, cardHost))));
    drawCard(false);
  }
  function home(host) { homeHost = host; homeArrange = false; homeDraw(); }
  function refresh() { strips(); homeDraw(); syncAllPinBtns(); }

  function recordCheckpoint(cp) { read(); S.checkpoint = cp || Object.assign(here(), { at: now() }); save(); refresh(); return S.checkpoint; }
  window.IVStand = {
    version: 3,
    home: home,
    fill: fill,
    pin: pin,
    unpin: unpin,
    pins: function () { return S.pins.slice(); },
    here: here,
    find: find,
    isPinned: function (h) { return !!find(h); },
    checkpoint: recordCheckpoint,
    cleanHref: cleanHref,
    targetHref: targetHref,
    open: function () { location.hash = '#/stand'; },
    cuePrompt: cuePrompt,
    getCue: getCue,
    setCue: setCue,
    setDraft: setDraft,
    getDraft: getDraft,
    syncPinBtn: syncPinBtn,
    mountPagePin: mountPagePin,
    tagsFor: tagsFor,
    weight: weight,
    bump: function (t, by) { read(); bump(t, by); save(); },
    rank: function () { return cards().then(rank); },
    cards: cards,
    reset: function () { IntervalStore.remove(KEY); read(); current = null; shown = []; refresh(); },
  };
  strips();
  mountPagePin();
  addEventListener('iv:srs-change', function () { if (homeHost && homeHost.isConnected && !homeHost.closest('[hidden]')) homeDraw(); });
  try { window.IntervalRhythm && window.IntervalRhythm.subscribe && window.IntervalRhythm.subscribe(function () { if (homeHost && homeHost.isConnected && !homeHost.closest('[hidden]')) homeDraw(); }); } catch (e) {}
})();
