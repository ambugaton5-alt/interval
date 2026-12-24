/* Interval · Home (dev/design/STAND.md). The legacy name is retained for links and saved data.
   Source: dev/src/stand/ (stand.js and stand.css), built to stand.js at the app root.
   Home opens music silently. Only a direct tap sounds a reference note.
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
  var PLACE = { fretboard: 'Fretboard', library: 'Library', practice: 'Tools', jam: 'Jam' };
  // Topics determine which reference cards appear near a player's own work.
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
  // The lead column, top to bottom. Swap the first two to compare arrangements.
  const LEAD = ['play', 'strings'];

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
      firstWork: d.firstWork || 0,
      remindAfter: d.remindAfter || 0,
      card: d.card || null,
      hideCard: !!d.hideCard,
      week: d.week || {},
      note: d.note || null,
      cues: (d.cues && typeof d.cues === 'object') ? d.cues : {},
      drafts: (d.drafts && typeof d.drafts === 'object') ? d.drafts : {},
      draft: d.draft || null,
      setups: Array.isArray(d.setups) ? d.setups.slice(0, CAP) : [],
    };
  }
  function save() { return IntervalStore.setJSON(KEY, S); }
  function savePins() {
    if (save()) { refresh(); return true; }
    read();
    refresh();
    I.api.receipt({text:'Couldn’t save pins', detail:'Your previous pins are unchanged.'});
    return false;
  }
  read();
  addEventListener('storage', function (ev) { if (ev.key === KEY || ev.key === null) { read(); try { refresh(); } catch (e) { /* not drawn yet */ } } });
  var now = function () { return Date.now(); };
  function weight(tag, t) { var u = S.use[tag]; return u ? u.w * Math.pow(0.5, ((t || now()) - u.t) / HALF) : 0; }
  function bump(tag, by) { var t = now(); S.use[tag] = { w: Math.min(40, weight(tag, t) + (by || 1)), t: t }; }

  // ---------------------------------------------------------------- where the player is, and what it is about
  function parse(hash) {
    var s = String(hash || '').replace(/^#\/?/, ''), q = {}, i = s.indexOf('?');
    if (i >= 0) { q = Object.fromEntries(new URLSearchParams(s.slice(i + 1))); s = s.slice(0, i); }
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
  // Play along is one page. A song in its address is a place to return to, the list is not.
  const isAlong = r => r.place === 'library' && r.id === 'play-along';
  const alongTitle = () => document.querySelector('.iv-place-library [data-k="play-along"]')?.dataset.title || '';
  function tagsFor(hash) {
    var r = parse(hash), t = [];
    if (r.place === 'practice') t = ['chords', 'harmony'];
    else if (r.place === 'fretboard') t = (VIEW[r.id || 'shapes'] || ['neck']).slice();
    else if (r.place === 'jam') t = ['improv', 'rhythm', 'harmony'];
    else if (r.place === 'library') {
      if (r.id === 'chords') t = ['chords'];
      else if (isAlong(r)) t = ['chords', 'rhythm'];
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
  // Keep old links intact in storage. Only the visible destination and label change.
  function toolFor(href) {
    return window.IVTools?.destination(href) || { label: 'Tools', href: '#/practice' };
  }
  function displayItem(p) {
    if (p.place !== 'practice') return p;
    const tool = toolFor(p.href);
    return { ...p, title: tool.label, sub: '', instr: '', destination: tool.href };
  }
  // The first chord quality is part of a comparison. Elsewhere "from" is the return path.
  const keepParam = (r, k) => k === 'from' ? r.place === 'practice' && r.id === 'compare' : k !== 'today' && k !== 'fb';
  var playable = r => ['fretboard', 'jam', 'practice'].includes(r.place);
  var deep = r => playable(r) || (isAlong(r) ? !!(r.q.song && alongTitle()) : r.place === 'library' && r.id && (!['terms', 'chords'].includes(r.id) || r.rest[0]));
  function cleanHref(hash) {
    var r = parse(hash), q = Object.keys(r.q).filter(k => keepParam(r, k)).map(k => k + '=' + encodeURIComponent(r.q[k]));
    return '#/' + [r.place, r.id].concat(r.rest).filter(Boolean).join('/') + (q.length ? '?' + q.join('&') : '');
  }
  var txt = function (sel) { var e = document.querySelector(sel); return e ? e.textContent.replace(/\s+/g, ' ').trim() : ''; };

  function buildInstr(r, title, sub, key, snap, fbSnap) {
    if (r.place === 'practice') return '';
    if (r.place === 'jam') {
      if (snap && snap.song && snap.song.sections && snap.song.sections.length) {
        var sec = snap.song.sections[snap.songSec || 0] || snap.song.sections[0];
        return (sec.name || 'Section') + ' · ' + (sec.bars || 4) + ' bars' + (key ? ' in ' + key : '');
      }
      var chords = Array.from(document.querySelectorAll('.iv-jam-rail .iv-jam-bar button strong')).slice(0, 4).map(function (e) { return e.textContent.trim(); }).filter(Boolean);
      return chords.length ? chords.join(' · ') : (key ? 'Backing track in ' + key : 'Backing track loop');
    }
    if (r.place === 'fretboard') {
      var parts = [];
      if (key) parts.push(key);
      if (fbSnap && fbSnap.boxSys) parts.push(fbSnap.boxSys === '3nps' ? '3NPS' : fbSnap.boxSys === 'rectStack' ? 'Rectangle & Stack' : 'CAGED');
      if (fbSnap && fbSnap.posWindow && fbSnap.posWindow.from != null) parts.push('frets ' + fbSnap.posWindow.from + '–' + fbSnap.posWindow.to);
      else parts.push(title || 'Whole neck');
      return parts.join(' · ');
    }
    if (r.place === 'library') return sub || '';
    return sub || '';
  }

  /** What this page is, read from the page itself: a title, instruction, setup, and lossless state snapshot. */
  function here() {
    var hash = location.hash || '#/stand', r = parse(hash), c = ctxNow(), d = {}, key = '';
    try { d = H.describeContext(c); key = d.key || ''; } catch (e) { key = ''; }
    var title = '', sub = '', keep = false;
    if (r.place === 'practice') {
      title = toolFor(hash).label;
      sub = key;
      keep = true;
    } else if (r.place === 'library' && r.id === 'practice') {
      title = 'Major to minor';
      sub = 'Practice · 10 min';
    } else if (isAlong(r)) {
      title = r.q.song && alongTitle() || 'Play along';
      sub = title === 'Play along' ? 'Songs' : 'Play along';
    } else if (r.place === 'library' && r.id) {
      title = reading(r.id)?.title || txt('.iv-place-library h1') || sub;
      sub = r.id === 'chords' ? 'Chord book' : r.id === 'terms' ? 'Term' : (txt('.iv-article-meta .iv-kicker') || 'Reading');
    } else if (r.place === 'fretboard') {
      title = txt('.iv-fb-nav .iv-itabs .is-on') || txt('.iv-fb-nav .iv-seg.is-tabs .is-on') || txt('.iv-place-fretboard .iv-th-title') || 'Neck';
      sub = key; keep = true;
    } else if (r.place === 'jam') {
      title = 'Jam'; sub = key; keep = true;
    } else { title = PLACE[r.place] || 'Interval'; sub = r.q.tab ? r.q.tab.charAt(0).toUpperCase() + r.q.tab.slice(1) : ''; }
    var pin = { href: cleanHref(hash, false), title: title || PLACE[r.place] || 'Interval', sub: sub, place: r.place, tags: tagsFor(hash), tempo: c.tempo || null };
    if (keep) pin.ctx = { tonic: c.tonic, scale: c.scale, instrument: c.instrument, tuning: c.tuning, capo: c.capo || 0, hand: c.hand || 'right' };
    if (r.place === 'practice' && /^library\/[\w.-]+$/.test(r.q.from || '')) pin.origin = r.q.from;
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
    pin.inst = family(c.instrument);
    return pin;
  }

  // ---------------------------------------------------------------- counting what gets used (a dwell, never a glance)
  var dwell = 0, engaged = false;
  function markUse(ev) {
    if (ev.target.closest?.('.iv-study.is-band') || document.querySelector('.iv[data-place=jam] .iv-study.is-band')) return;
    if (!ev.target.closest?.('.iv-place-jam, .iv-place-fretboard, .iv-place-practice')) return;
    engaged = true;
    const hash = location.hash;
    // Swap and the chord menus replace the URL in place after click capture.
    // Save their final pair. A real navigation cancels the timer in visit().
    const changingPair = !!ev.target.closest('.iv-cmp-pick');
    clearTimeout(markUse.timer);
    markUse.timer = setTimeout(() => {
      const sameView = hash === location.hash || (changingPair && location.hash.startsWith('#/practice/compare?'));
      if (sameView && !document.hidden) recordCheckpoint();
    }, 220);
  }
  document.addEventListener('click', markUse, true);
  function visit() {
    clearTimeout(dwell);
    clearTimeout(markUse.timer);
    engaged = false;
    var hash = location.hash;
    dwell = setTimeout(function () {
      if (location.hash !== hash || document.hidden) return;
      read();
      tagsFor(hash).forEach(function (t) { bump(t, 1); });
      bump(family(ctxNow().instrument), 0.5);
      var r = parse(hash);
      if (r.place === 'jam' && document.querySelector('.iv-study.is-band')) return;
      if (deep(r)) {
        var h = here();
        var rec = { href: h.href, title: h.title, sub: h.sub, instr: h.instr, place: h.place, ctx: h.ctx, tempo: h.tempo, at: now() };
        if (h.origin) rec.origin = h.origin;
        if (h.jam) rec.jam = h.jam;
        if (h.fb) rec.fb = h.fb;
        if (h.fbv1) rec.fbv1 = h.fbv1;
        S.lately = latest(rec);
        if (playable(r) || (r.place === 'library' && (reading(r.id) || r.id === 'practice' || isAlong(r)))) {
          if (!S.firstWork) S.firstWork = rec.at;
          // A visit to the neck or Jam shouldn't displace a task until the player uses it.
          if (r.place === 'library' || r.place === 'practice' || engaged) S.checkpoint = rec;
        }
        var p = find(h);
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
    var q = Object.keys(r.q).filter(k => k !== 'fresh' && keepParam(r, k)).sort().map(function (k) { return k + '=' + r.q[k]; });
    return path + (q.length ? '?' + q.join('&') : '');
  };
  var same = function (a, b) { return ident(a) === ident(b); };
  // Six recents, plus the last Jam and the last song however far back they are. Home always offers both.
  function latest(item) {
    const all = [item, ...S.lately.filter(x => !same(x.href, item.href))];
    const keep = [all.find(x => x.place === 'jam'), all.find(x => isAlong(parse(x.href)))];
    return all.filter((x, i) => i < 6 || keep.includes(x));
  }
  // Jam songs share one URL. A cursor move or a new edit still belongs
  // to the same song. Older snapshots already carry the stable song ID.
  function find(item) {
    if (typeof item === 'string') item = {href:item, jam:parse(item).place === 'jam' ? {songId:window.IntervalBand?.songId} : null};
    return S.pins.find(p => same(p.href,item.href) && (p.jam?.songId || null) === (item.jam?.songId || null)) || null;
  }
  function tick(kind) { try { window.IntervalHaptics && window.IntervalHaptics.play(kind || 'tick'); } catch (e) {} }
  function pin(p) {
    p = p || here();
    read();
    var old = find(p);
    if (old) {
      Object.assign(old, p, { id: old.id, at: old.at });
      return savePins() ? old : null;
    }
    if (S.pins.length >= CAP) {
      try { I.api.receipt({ text: 'Home has eight pins', detail: 'Unpin one on Home to make room.' }); } catch (e) {}
      return null;
    }
    p.id = 'p' + now().toString(36) + Math.floor(Math.random() * 1e3).toString(36); p.at = now(); p.last = p.at;
    S.pins.push(p); (p.tags || []).forEach(function (t) { bump(t, 2); });
    if (!savePins()) return null;
    tick('tick'); return p;
  }
  function unpin(id) { read(); S.pins = S.pins.filter(function (p) { return p.id !== id; }); savePins(); }
  function earlier(id) { read(); var i = S.pins.findIndex(function (p) { return p.id === id; }); if (i > 0) { var p = S.pins.splice(i, 1)[0]; S.pins.splice(i - 1, 0, p); save(); refresh(); } }
  function ago(t) {
    var d = Math.floor((new Date().setHours(0, 0, 0, 0) - new Date(t).setHours(0, 0, 0, 0)) / DAY);
    return d <= 0 ? 'today' : d === 1 ? 'yesterday' : d < 14 ? d + ' days ago' : d < 60 ? Math.round(d / 7) + ' weeks ago' : Math.round(d / 30) + ' months ago';
  }
  function targetHref(p) {
    var href = p.place === 'practice' ? toolFor(p.href).href : p.href;
    if (!p.id && p.origin && parse(href).id !== 'compare' && !/[?&]from=/.test(href)) href += (href.includes('?') ? '&' : '?') + 'from=' + encodeURIComponent(p.origin);
    return href;
  }
  var jamVisit = 0;
  function applyJamSnap(p) {
    if (!p || !p.jam) return;
    var tries = 0, visit = jamVisit;
    var run = function () {
      if (visit !== jamVisit || parse(location.hash).place !== 'jam') return;
      if (window.IVJam?.openPin) { window.IVJam.openPin(p.jam, p.ctx); return; }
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
    jamVisit++;
    ev && ev.preventDefault();
    p = displayItem(p);
    // Jam already owns the live song and draft. Never replay a stale checkpoint over it.
    if (!p.id && p.place === 'jam') { location.hash = '#/jam'; return; }
    var c = ctxNow(), patch = null, to = p.jam?.song ? '#/jam' : targetHref(p);
    if (p.id && ev?.currentTarget?.closest('.iv-sth-pins') && location.hash !== to)
      I.api.visit?.remember(ev.currentTarget,to,'Home','Pinned on Home');
    p.ctx && ['tonic', 'scale', 'instrument', 'tuning', 'capo', 'hand'].forEach(function (k) {
      if (p.ctx[k] !== undefined && JSON.stringify(p.ctx[k]) !== JSON.stringify(c[k])) (patch = patch || {})[k] = p.ctx[k];
    });
    if (p.tempo && p.place === 'jam' && p.tempo !== c.tempo) (patch = patch || {}).tempo = p.tempo;
    // Resolve the live song before changing key or tempo. A pin can predate edits.
    if (p.jam?.song) patch = null;
    read();
    var kept = p.id ? S.pins.find(function (x) { return x.id === p.id; }) : null;
    if (kept) { kept.last = now(); kept.used = (kept.used || 0) + 1; save(); }
    var d = document.querySelector('dialog.iv-find'); d && d.open && d.close();
    if (patch) {
      try {
        I.api.carry({ to: to, label: (p.id ? 'Opened ' : 'Picked up ') + p.title + ' from Home', contextPatch: patch, why: p.id ? 'a pin keeps the setup it was made in' : 'picked up where you left off' });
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
    p = displayItem(p);
    var cue = getCue(p.href);
    var sub = [p.sub, p.at && cls !== 'is-lately' ? ago(p.last || p.at) : ''].filter(Boolean).join(' · ');
    return el('a', { class: 'iv-st-key' + (cls ? ' ' + cls : ''), href: p.destination || p.href, 'data-pin': p.id || '', title: p.title + (sub ? ' · ' + sub : ''), onclick: function (ev) { open(p, ev); } },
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
    if (r.place === 'practice' && r.id && r.id !== 'compare') return 'practice/' + r.id;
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

  /** A personal note kept with the player's music. */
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
      placeholder: opts.placeholder || 'e.g. Intro in Am, 88 bpm',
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
      savedMsg.textContent = val ? 'Kept for next time on Home.' : 'Cue cleared.';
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
      el('label', { class: 'iv-st-cue-lbl', for: id }, 'My note'),
      inp,
      el('p', { class: 'iv-st-cue-hint' }, 'One line, in your words. It waits beside this activity on Home.'),
      el('div', { class: 'iv-st-cue-acts' },
        el('button', { type: 'button', class: 'iv-btn is-small is-primary', 'data-k': 'stand-cue-keep', onclick: keep }, 'Keep'),
        el('button', { type: 'button', class: 'iv-btn is-small is-quiet', 'data-k': 'stand-cue-skip', onclick: skip }, 'Skip')),
      savedMsg);
    return box;
  }

  // Only reference material in this selection. Practice prompts in older
  // copies of the facts deck stay out of Home, even offline.
  const referenceFacts = new Set([
    'b-string', 'fret-ratio', 'five-e', 'octave-lower', 'low-e-hz', 'beats', 'drop-d', 'capo-word',
    'seventh-harmonic', 'comma', 'octave-eight', 'major-one-string', 'relative-three', 'blue-note',
    'lydian-fourth', 'power-chord', 'tritone-sub', 'hendrix-chord', 'dominant-pull', 'swing-ratio',
    'one-drop', 'silence-counts', 'bass-octave', 'root-fifth', 'walking', 'low-b', 'baritone', 'campanella-uke',
    'banjo-drum', 'fifth-string', 'phrygian-fret-one', 'fifth-difference', 'twin-thirds'
  ]);
  var deck = null, deckP = null, shown = [], current = null;
  function cards() {
    return deckP || (deckP = fetch(window.__ivFactsData || 'facts.json').then(function (r) { if (!r.ok) throw new Error('facts ' + r.status); return r.json(); })
      .then(function (j) {
        deck = (j.cards || []).filter(c => c.k === 'history' || referenceFacts.has(c.id));
        return deck;
      }, function (e) { deckP = null; throw e; }));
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
    let go = null;
    if (c.go) {
      const [name, href] = c.go;
      if (href === 'run:tuner') go = el('button', { type: 'button', onclick: () => window.IntervalTunerOpen?.() }, 'Tuner');
      else if (href.startsWith('#/')) {
        const dest = href.startsWith('#/practice') ? toolFor(href) : { label: name, href };
        go = el('a', { class: 'iv-st-card-go', href: dest.href }, dest.label);
      }
    }
    return el('article', { class: 'iv-st-card' + (landed ? ' is-in' : ''), 'aria-label': 'Musical discovery', 'data-card': c.id },
      el('div', { class: 'iv-st-card-top' }, el('span', null, KIND[c.k] + (topic ? ' · ' + label(topic) : '')), el('b', null, 'No. ' + x.no)),
      el('p', { class: 'iv-st-fact' }, c.t),
      el('div', { class: 'iv-st-card-foot' },
        go,
        el('button', { type: 'button', class: 'iv-st-next', 'data-k': 'stand-next', onclick: function () { nextCard(); drawCard(true); tick('tick'); } }, 'Another'),
        el('button', { type: 'button', class: 'iv-st-hide', 'data-k': 'stand-card-hide', onclick: function () { read(); S.hideCard = true; save(); drawCard(false); cardHost.querySelector('button')?.focus(); } }, 'Hide')));
  }
  var cardHost = null;
  function drawCard(landed) {
    if (!cardHost) return;
    if (S.hideCard) {
      cardHost.replaceChildren(el('button', { type: 'button', class: 'iv-textlink', 'data-k': 'stand-card-show', onclick: function () { read(); S.hideCard = false; save(); drawCard(true); } }, 'Show musical discoveries'));
      return;
    }
    if (!deck) {
      cardHost.replaceChildren();
      return void cards().then(() => drawCard(landed), () => cardHost?.replaceChildren());
    }
    if (!deck.length) { cardHost.replaceChildren(); return; }
    current || nextCard(true);
    cardHost.replaceChildren(cardEl(current, landed));
    if (landed) cardHost.querySelector('.iv-st-next')?.focus({ preventScroll: true });
  }

  // ---------------------------------------------------------------- strips & universal .iv-st-pinbtn (Slice S2)
  function fill(host) {
    if (!host || !host.isConnected) return;
    var place = host.getAttribute('data-stand') || parse(location.hash).place;
    var mine = S.pins.filter(function (p) { return p.place === place; });
    var lately = mine.length ? [] : S.lately.filter(function (x) { return x.place === place; }).slice(0, 3);
    host.setAttribute('data-filled', '');
    if (!mine.length && !lately.length) return void host.replaceChildren();
    host.replaceChildren(el('div', { class: 'iv-st-strip', role: 'group', 'aria-label': 'Pinned and recent' },
      el('button', { type: 'button', class: 'iv-st-key is-stand', 'data-k': 'stand-open', 'aria-label': 'Open Home', onclick: function () { location.hash = '#/stand'; } }, el('strong', null, 'Home')),
      mine.map(function (p) { return key(p); }), lately.map(function (p) { return key(p, 'is-lately'); })));
  }
  function strips() { document.querySelectorAll('.iv-stand-slot').forEach(fill); }

  function syncPinBtn(btn) {
    if (!btn) return;
    var pinned = find(here());
    btn.setAttribute('aria-pressed', String(!!pinned));
    btn.setAttribute('title', pinned ? 'Unpin from Home' : 'Pin to Home');
    btn.replaceChildren(H.icon('pin'), el('span', null, pinned ? 'Pinned' : 'Pin'));
    if (!btn.dataset.ivPinBound) {
      btn.dataset.ivPinBound = '1';
      btn.onclick = function () {
        var h = here(), nowPin = find(h);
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
  addEventListener('hashchange', function () { setTimeout(mountPagePin, 120); });
  addEventListener('iv:fb-state', function () { setTimeout(syncAllPinBtns, 60); });

  var homeHost = null;
  function sec(k, title, aside, body) {
    return el('section', { class: 'iv-sth-sec is-' + k, 'aria-labelledby': 'iv-sth-' + k },
      el('header', { class: 'iv-sth-sh' }, el('h2', { class: 'iv-h', id: 'iv-sth-' + k }, title), aside || null), body);
  }

  const bpmNow = context => window.IntervalRhythm?.tempo().bpm || context.tempo;
  function setup() {
    const context = ctxNow(), instrument = window.IntervalInstruments.current(context);
    const d = H.describeContext(context);
    const bpm = bpmNow(context);
    const tuning = instrument.tuning.name.replace(/^Ukulele · /, '');
    const title = instrument.instrument.name + ' · ' + tuning + (instrument.capo ? ' · Capo ' + instrument.capo : '');
    const strings = instrument.midi.map((_, i) => {
      // On banjo the short string starts partway along the neck.
      const number = instrument.strings - i;
      const pitch = instrument.pitch(i, Math.max(instrument.starts[i], instrument.capo));
      const note = pitch === instrument.open[i]
        ? instrument.tuning.notes[i].replace('#', '♯').replace('b', '♭')
        : window.IntervalPitch.pcName(pitch) + (Math.floor(pitch / 12) - 1);
      return el('button', {
        type: 'button', class: 'iv-sth-string', 'data-k': 'stand-string-' + number,
        'aria-label': 'Hear string ' + number + ', ' + note,
        onclick: () => I.audio.audition(pitch, { src: 'home' })
      }, el('small', null, String(number)), el('b', null, note));
    });
    const control = (id, glyph, text, title, onclick) => el('button', {
      type: 'button', class:'iv-sth-setbtn', 'data-k': 'stand-clip-' + id, title, onclick,
      'data-live-tempo': id === 'tempo', 'aria-label': title + (text !== title ? ', ' + text : '')
    }, H.icon(glyph), text);
    return el('section', { class:'iv-sth-now', 'aria-label':'Current setup' },
      el('div', {class:'iv-sth-kick'}, H.icon('sound'), 'Open strings'),
      el('button', { type:'button', class:'iv-sth-instrument', 'data-k':'stand-instrument',
        title:'Instrument, tuning and capo', 'aria-label':'Instrument and tuning, ' + title,
        onclick: () => I.api.openContext({ expand: 'inst' }) }, title, H.icon('down')),
      el('div', {class:'iv-sth-strings', role:'group', 'aria-label':'Reference pitches'}, strings),
      el('div', {class:'iv-sth-setup'},
        control('tuner', 'tuner', 'Tuner', 'Tuner', () => window.IntervalTunerOpen?.()),
        control('key', 'key', d.keyShort, 'Key and scale', () => I.api.openContext()),
        control('tempo', 'metronome', bpm + ' bpm', 'Metronome', () => window.IntervalRhythm?.open()),
        control('save', 'pin', 'Save setup', 'Save current instrument, tuning, capo, key, tempo and Jam setup', () => saveCurrentSetup())));
  }

  function captureSetup(customName) {
    read();
    const ctx = ctxNow();
    const inst = window.IntervalInstruments.current(ctx);
    const d = H.describeContext(ctx);
    const bpm = Math.round(window.IntervalRhythm?.tempo().bpm || ctx.tempo || 100);
    const B = window.IntervalBand;
    const songId = B?.songId || null;
    const style = B?.prefs?.style || null;
    const rigId = B?.getRig?.() || null;
    const tuningName = inst.tuning.name.replace(/^Ukulele · /, '');
    const name = customName || [inst.instrument.name + (tuningName !== 'Standard' ? ' (' + tuningName + ')' : ''), d.keyShort, bpm + ' bpm', style].filter(Boolean).join(' · ');
    const sig = [ctx.instrument, ctx.tuning, ctx.capo || 0, ctx.tonic?.letter, ctx.tonic?.acc, ctx.scale, bpm, songId || ''].join('|');
    const item = {
      id: 'st-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 5),
      sig,
      name,
      at: now(),
      ctx: {
        instrument: ctx.instrument,
        tuning: ctx.tuning,
        capo: ctx.capo || 0,
        hand: ctx.hand || 'right',
        tonic: ctx.tonic ? { ...ctx.tonic } : { letter: 0, acc: 0 },
        scale: ctx.scale || 'major',
        tempo: bpm,
      },
      songId,
      style,
      rigId,
    };
    S.setups = [item, ...S.setups.filter(x => x.sig !== sig)].slice(0, CAP);
    save();
    return item;
  }

  function saveCurrentSetup(customName) {
    const item = captureSetup(customName);
    I.api.receipt?.({ text: 'Saved setup', detail: item.name });
    I.api.announce?.('Saved setup: ' + item.name);
    homeDraw();
    return item;
  }

  function applySetup(idOrItem) {
    read();
    const item = typeof idOrItem === 'string' ? S.setups.find(x => x.id === idOrItem) : idOrItem;
    if (!item || !item.ctx) return false;
    I.context.set(item.ctx);
    try {
      if (window.IntervalRhythm?.setPulse && Number.isFinite(item.ctx.tempo)) {
        window.IntervalRhythm.setPulse({ bpm: item.ctx.tempo });
      }
      const B = window.IntervalBand;
      if (B) {
        if (item.songId && B.songs?.[item.songId]) B.useSong(item.songId);
        if (item.rigId && B.setRig) B.setRig(item.rigId);
      }
    } catch {}
    I.api.announce?.('Loaded setup: ' + item.name);
    location.hash = item.songId && window.IntervalBand?.songs?.[item.songId] ? '#/jam' : '#/fretboard';
    return true;
  }

  function removeSetup(id) {
    read();
    const n = S.setups.length;
    S.setups = S.setups.filter(x => x.id !== id);
    if (S.setups.length !== n) { save(); homeDraw(); return true; }
    return false;
  }

  function savedSetups() {
    if (!S.setups.length) return null;
    return sec('setups', 'Saved setups', null,
      el('ul', { class: 'iv-st-keys iv-sth-pins' }, S.setups.map(function (st) {
        const sub = [st.ctx?.capo ? 'Capo ' + st.ctx.capo : '', st.style || '', st.rigId ? 'Rig: ' + st.rigId : ''].filter(Boolean).join(' · ') || 'Context & setup';
        return el('li', { class: 'iv-sth-setup-row' },
          el('button', {
            type: 'button', class: 'iv-st-key iv-sth-setup-go', 'data-k': 'stand-setup:' + st.id,
            onclick: function () { applySetup(st); },
          }, el('strong', { class: 'iv-st-t' }, st.name), el('span', { class: 'iv-st-s' }, sub)),
          el('button', {
            type: 'button', class: 'iv-st-editbtn iv-sth-setup-del', 'data-k': 'stand-setup-del:' + st.id,
            title: 'Remove saved setup', 'aria-label': 'Remove ' + st.name,
            onclick: function () { removeSetup(st.id); },
          }, 'Remove'));
      })));
  }

  function shortcuts() {
    const links = [
      ['library/chords', 'chord-book', 'Chord book'],
      ['practice/compare', 'changes', 'Compare chords'],
      ['fretboard/shapes?box=all', 'note-map', 'Note map'],
      ['fretboard/keys', 'fifths-compass', 'Circle of Fifths'],
      ['library/terms', 'read', 'Musical terms']
    ];
    return sec('tools', 'Quick access',
      el('button', { type: 'button', class: 'iv-sth-guide', 'data-k':'stand-guide', 'aria-haspopup':'dialog',
        title:'Quick guide · Interactive tour', onclick: () => window.IVTour?.start() }, H.icon('play'), 'Quick guide'),
      el('div', { class: 'iv-sth-shortcuts' }, links.map(([path, glyph, name]) =>
        el('a', { href:'#/' + path }, H.icon(glyph), name))));
  }

  // Jam opens its live song in the shared key and tempo, so the card names those.
  // An older record only fills in when the band has no song yet.
  function lastJam() {
    const B = window.IntervalBand, song = B?.songs?.[B.songId], context = ctxNow();
    if (song) {
      const parent = { majorPentatonic: 'major', minorPentatonic: 'minor' }, mode = song.key?.mode;
      let key = '';
      try { key = H.describeContext({ ...context, scale: !mode || (parent[context.scale] || context.scale) === mode ? context.scale : mode }).keyShort; } catch (e) { /* the title is enough */ }
      return { label: 'Return to Jam', title: song.title, detail: [key, bpmNow(context) + ' bpm'].filter(Boolean).join(' · ') };
    }
    const saved = [S.checkpoint, ...S.lately].find(x => x?.place === 'jam' && x.title && x.title !== 'Jam');
    return saved ? { label: 'Return to Jam', title: saved.title, detail: [saved.sub, saved.tempo ? saved.tempo + ' bpm' : ''].filter(Boolean).join(' · ') }
      : { label: 'Jam', title: 'Play with the band', detail: 'Drums, bass and chords in your key' };
  }
  const lastSong = () => [S.checkpoint, ...S.lately].find(x => { const r = parse(x?.href); return isAlong(r) && r.q.song && x.title; }) || null;
  // Whatever Play offers is left out of Return to and Recent.
  function inPlay(item) {
    const r = parse(item.href), song = lastSong();
    return r.place === 'jam' || r.place === 'library' && r.id === 'practice' || !!song && same(item.href, song.href);
  }
  function choice(k, href, kicker, title) {
    return el('div', { class: 'iv-sth-last' }, el('a', { href, 'data-k': k },
      el('span', null, el('small', null, kicker), el('strong', null, title)), H.icon('arrow')));
  }
  /** Three ways to play. Each one opens a place and stays silent. */
  function play() {
    const jam = lastJam(), song = lastSong(), cue = getCue('#/jam');
    const practice = S.checkpoint?.href?.startsWith('#/library/practice?') ? S.checkpoint.href : '#/library/practice';
    return sec('play', 'Play', null, el('div', { class: 'iv-sth-play' },
      el('a', { class: 'iv-sth-now iv-sth-lead', href: '#/jam', 'data-k': 'stand-jam' },
        el('span', null,
          el('span', { class: 'iv-sth-kick' }, H.icon('jam'), jam.label),
          el('strong', null, jam.title), el('small', null, jam.detail)),
        H.icon('arrow')),
      cue ? el('p', { class: 'iv-sth-cue', 'data-k': 'stand-lead-cue' }, cue.t) : null,
      el('div', { class: 'iv-sth-pair' },
        song ? choice('stand-song', cleanHref(song.href), 'Play along', song.title)
          : choice('stand-song', '#/library/play-along', 'Recordings', 'Play along with a song'),
        choice('stand-practice', practice, 'Practice · 10 min', 'Major to minor'))));
  }
  function lastMusic() {
    const item = S.checkpoint && displayItem(S.checkpoint);
    if (!item || item.today || inPlay(item) || item.place === 'practice' && !['', 'compare'].includes(parse(item.href).id)) return null;
    const cue = getCue(item.href);
    const label = { library:'Continue reading', fretboard:'Reopen fretboard', practice:'Open tool' }[item.place];
    if (!label) return null;
    return el('section', { class:'iv-sth-last', 'aria-label':'Last open' },
      el('button', { type:'button', 'data-k':'stand-resume', onclick:() => open(item) },
        el('span', null, el('small', null, label), el('strong', null, item.title)), H.icon('arrow')),
      cue ? el('p', { class:'iv-sth-cue', 'data-k':'stand-lead-cue' }, cue.t) : null);
  }

  // ---------------------------------------------------------------- Pinned (STAND.md §3)
  var homeArrange = false;
  function pinned() {
    if (!S.pins.length) return null;
    var keys = S.pins.map(function (p) {
      return el('li', null, key(p), homeArrange ? el('div', { class: 'iv-st-edit' },
        H.button({ k: 'stand-up:' + p.id, label: 'Earlier', kind: 'is-small', onClick: function () { earlier(p.id); } }),
        H.button({ k: 'stand-off:' + p.id, label: 'Unpin', kind: 'is-small', onClick: function () { unpin(p.id); } })) : null);
    });
    return sec('pins', 'Pinned', H.button({ k: 'stand-edit', label: homeArrange ? 'Done' : 'Arrange', kind: 'is-quiet is-small', pressed: homeArrange, onClick: function () { homeArrange = !homeArrange; homeDraw(); } }),
      el('ul', { class: 'iv-st-keys iv-sth-pins' }, keys));
  }
  function recent() {
    const items = S.lately.filter(p => !p.today && !find(p) && !inPlay(p) && (!S.checkpoint || !same(p.href, S.checkpoint.href))).slice(0, 4);
    return items.length ? sec('recent', 'Recent', null,
      el('ul', { class: 'iv-st-keys iv-sth-pins' }, items.map(p => el('li', null, key(p, 'is-lately'))))) : null;
  }
  function backupReminder() {
    const last = IntervalStore.lastBackup?.()?.at || S.firstWork;
    if (!last || now() < Math.max(S.remindAfter, last + 14 * DAY)) return null;
    return sec('backup', 'Back up your music', null, el('div', { class: 'iv-sth-flat' },
      el('p', { class: 'iv-st-note' }, 'A local backup keeps a copy of your songs, pins and settings.'),
      H.button({ label:'Your data', k:'home-data', onClick: () => I.api.openSettings('data') }),
      H.button({ label:'Not now', k:'home-later', kind:'is-quiet', onClick: () => { read(); S.remindAfter = now() + 7 * DAY; save(); homeDraw(); } })));
  }
  function homeDraw() {
    if (!homeHost || !homeHost.isConnected) return;
    read();
    // In one column the pins follow Play and the strings, so the first is still on a phone's first screen.
    const pinsFirst = matchMedia('(max-width: 899px)').matches;
    const lead = { play, strings: setup };
    cardHost = el('section', { class: 'iv-st-cardhost', 'aria-live': 'polite', 'aria-label': 'Discoveries' });
    homeHost.replaceChildren(
      el('div', { class: 'iv-sth-grid' },
        el('div', { class: 'iv-sth-col is-lead' }, LEAD.map(name => lead[name]())),
        el('div', { class: 'iv-sth-col is-side' }, pinsFirst && pinned(), lastMusic(), savedSetups(), !pinsFirst && pinned(), shortcuts(), recent(), cardHost, backupReminder())));
    drawCard(false);
  }
  function home(host) { homeHost = host; homeArrange = false; homeDraw(); }
  function refresh() { strips(); homeDraw(); syncAllPinBtns(); }

  function recordCheckpoint(cp) {
    read();
    const item = cp || Object.assign(here(), { at: now() });
    const r = parse(item.href);
    if (!PLACE[item.place] || isAlong(r) && !r.q.song) return;
    if (!S.firstWork) S.firstWork = now();
    S.checkpoint = item;
    S.lately = latest(item);
    save();
    if (!homeHost?.closest('[hidden]')) homeDraw();
    return item;
  }
  window.IVStand = {
    version: 3,
    home: home,
    refresh: refresh,
    fill: fill,
    pin: pin,
    unpin: unpin,
    pins: function () { return S.pins.slice(); },
    setups: function () { return S.setups.slice(); },
    saveSetup: saveCurrentSetup,
    applySetup: applySetup,
    removeSetup: removeSetup,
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
  // A key or tempo change rewrites the setup, and the line under the Jam title with it.
  function follow() {
    if (!homeHost?.isConnected || homeHost.closest('[hidden]')) return;
    homeHost.querySelector('section.iv-sth-now')?.replaceWith(setup());
    const detail = homeHost.querySelector('.iv-sth-lead small');
    if (detail) detail.textContent = lastJam().detail;
  }
  strips();
  mountPagePin();
  I.context.subscribe(({ kind }) => { if (kind !== 'prefs') follow(); });
  try { window.IntervalRhythm?.subscribe?.(follow); } catch (e) {}
})();
