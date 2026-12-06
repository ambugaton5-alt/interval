/* =====================================================================================================================
   Interval · Practice v3 (1 Dec 2026; canon dev/design/NAVIGATION.md, Practice; this file is its own source)
   Loaded by the Practice place when an exercise opens. The shell (blocks/16-module.js) owns the menu: PX3 (the
   thirteen exercises, their sections and level names), the redirects from old drill addresses, and the home. This file
   owns everything inside an exercise:
     - the page: back, section, title, the level ladder, the level's one line, how you answer, Today's bar, the foot
     - the round runner for the screen exercises (the old quick checks, generalised): choose, find a set, play a
       sequence, find one, against the clock
     - hosting the drills that live elsewhere: play.js (Chord changes, Strumming, Keep the time, Hear the rhythm,
       Call and answer) and
       lenses.js (Shape memory, Land on the chord), with their own heads hidden
     - Listen: answering by playing, through the tuner's pitch core (the browser refuses the microphone inside
       Claude's frame; the page says so once and stays on tap)
     - the record (interval.practice.v3) and Today
   Late scripts reach it through window.IVPR3(host) like play.js does through IVPX.
   ===================================================================================================================== */
window.IVPR3 = function (h) {
  'use strict';
  const { el: l, setChildren: be, button: W, segmented: Ne, icon: Be, neck: tt, scale: fe, tuningOf: Ut, describeContext: et, spell: F } = h;
  const { api, place, REG, B, Je, ivLens, ivLate, handoff: HO } = h;
  const mod = (a, n) => ((a % n) + n) % n;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const rnd = (seed) => { let e = seed >>> 0 || 1; return () => (e = (e * 1664525 + 1013904223) >>> 0) / 4294967296; };
  const pick = (r, a) => a[Math.floor(r() * a.length)];
  const shuffle = (r, a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const ord = (n) => `${n}${n === 1 ? 'st' : n === 2 ? 'nd' : n === 3 ? 'rd' : 'th'}`;
  const words = (n) => ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'][n] || String(n);
  const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.dataset.motion === 'reduce';
  const feel = (k, v) => { try { window.IntervalFeel && window.IntervalFeel.haptic(k, v); } catch (e) {} };
  const say = (t) => { try { api.announce && api.announce(t); } catch (e) {} };
  const emit = (d) => { try { dispatchEvent(new CustomEvent('iv-practice-result', { detail: d })); } catch (e) {} };

  // ==================================================================================================== the record
  // interval.practice.v3 = { x: { [exercise]: { lv, at, L: { [level]: { n, last: [got, of], best, at } } } },
  //                          today: { d, q: [{ ex, lv, done }] }, listen: { on, lat } }
  // The shell's home reads the same key for its status lines (PX3 in 16-module.js), so keep the shape.
  const KEY = 'interval.practice.v3';
  let mem = (() => { try { const m = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; m.x = m.x || {}; m.listen = m.listen || {}; return m; } catch (e) { return { x: {}, listen: {} }; } })();
  // rhythm engine v1 (Chris, 5 Dec: microphone feedback "On" by default in play-along drills): with the engine on, an
  // exercise that can hear you starts listening unless this device has chosen Tap. The browser still asks first.
  try { if (window.IntervalRhythm && window.IntervalRhythm.on && mem.listen.on == null) mem.listen.on = true; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(mem)); } catch (e) {} };
  const exRec = (id) => (mem.x[id] = mem.x[id] || { lv: 0, at: 0, L: {} });
  const ratio = (L) => (L && L.last && L.last[1] ? L.last[0] / L.last[1] : null);
  /** The level to open by default: the last one played, or the next once it went well (85% or better). */
  function suggested(id) {
    const ex = REG.byId[id], r = exRec(id);
    let lv = r.lv || 1;
    const L = r.L[lv];
    if (L && ratio(L) >= 0.85 && lv < ex.lv.length && LV[id][lv] && !LV[id][lv].solo) lv++;
    return clamp(lv, 1, ex.lv.length);
  }
  function record(id, lv, got, of, extra = {}) {
    const r = exRec(id), L = (r.L[lv] = r.L[lv] || { n: 0, last: null, best: null, at: 0 });
    L.n++; L.at = Date.now(); r.at = L.at; r.lv = lv;
    if (of) L.last = [got, of];
    if (extra.best != null) L.best = Math.max(L.best == null ? -Infinity : L.best, extra.best);
    else if (of) L.best = Math.max(L.best == null ? 0 : L.best, got / of);
    save();
    todayDone(id, lv);
    S.view && S.id === id && paintToday();
  }

  // ==================================================================================================== Today
  // Three blocks a day: one for the hands and neck, one for the ears or time, one that ends on music. Each block
  // is one round of an exercise at its suggested level. Due first (not played for a while, or last time went badly),
  // then whatever has been played least.
  const TODAY_A = ['find-note', 'build', 'shapes', 'from-memory', 'changes'];
  const TODAY_B = ['hear-degree', 'hear-interval', 'hear-chords', 'play-back', 'strum', 'keep-time', 'hear-rhythm'];
  const TODAY_C = ['land', 'call-answer'];
  const dayKey = () => { const d = new Date(); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };
  function need(id) {
    const r = exRec(id), L = r.L[suggested(id)], age = r.at ? (Date.now() - r.at) / 864e5 : 9;
    return Math.min(age, 9) + (L && ratio(L) != null ? (1 - ratio(L)) * 4 : 2);
  }
  function todayPlan(fresh) {
    // a plan saved before an exercise was retired (Echo, 1 Dec 2026) is made again
    if (!fresh && mem.today && mem.today.d === dayKey() && mem.today.q.every((b) => REG.byId[b.ex])) return mem.today;
    const best = (ids) => ids.slice().sort((a, b) => need(b) - need(a))[0];
    const d = new Date().getDate();
    const q = [best(TODAY_A), best(TODAY_B), TODAY_C[d % 2]].map((ex) => ({ ex, lv: suggested(ex), done: false }));
    mem.today = { d: dayKey(), q };
    save();
    return mem.today;
  }
  function todayDone(id, lv) {
    const T = mem.today;
    if (!T || T.d !== dayKey() || !S.today) return;
    const b = T.q.find((x) => x.ex === id && !x.done);
    if (b) { b.done = true; b.lv = lv; save(); }
  }
  const todayNext = () => { const T = mem.today; return T && T.d === dayKey() ? T.q.find((x) => !x.done) || null : null; };
  const hrefOf = (ex, lv, extra = '') => `#/practice/${ex}?level=${lv}${extra}`;
  function openToday() {
    const T = todayPlan(false), n = T.q.find((x) => !x.done) || T.q[0];
    location.replace(hrefOf(n.ex, n.lv, '&today=1'));
  }

  // ==================================================================================================== Listen
  // Answering by playing. The tuner's core (tuner.js) finds the pitch; this finds the onsets, waits out the
  // pluck's sharp attack, and reports one note per onset (or a new steady pitch without one, for slurs).
  // Times are on the audio clock of the context it listens on, less the measured input delay.
  const Listen = (() => {
    const L = { state: 'off', subs: new Set(), heard: null, note: '' };
    let A = null, timer = 0, core = null, plan = null, raw = null, ob = null, floorDb = -70, lastOn = -1, pend = null, lastNote = null, stable = [], prevE = null;
    const inFrame = () => { try { return window.self !== window.top; } catch (e) { return true; } };
    const set = (s, note = '') => { L.state = s; L.note = note; L.subs.forEach((f) => { try { f({ type: 'state', state: s }); } catch (e) {} }); };
    const out = (ev) => L.subs.forEach((f) => { try { f(ev); } catch (e) {} });
    function blocked() {
      try { if (document.featurePolicy && document.featurePolicy.allowsFeature && !document.featurePolicy.allowsFeature('microphone')) return true; } catch (e) {}
      return false;
    }
    async function start() {
      if (L.state === 'live' || L.state === 'starting') return L.state;
      if (blocked()) return (set('blocked'), 'blocked');
      const md = navigator.mediaDevices;
      if (!md || !md.getUserMedia) return (set('unsupported'), 'unsupported');
      set('starting');
      try { await ivLate('tuner.js', () => !!window.IntervalTunerCore); } catch (e) { return (set('error'), 'error'); }
      core = window.IntervalTunerCore;
      let stream;
      try { stream = await md.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } }); }
      catch (e) { set(e.name === 'NotAllowedError' || e.name === 'SecurityError' ? (inFrame() ? 'blocked' : 'denied') : e.name === 'NotFoundError' ? 'nomic' : 'error'); return L.state; }
      let ctx = null;
      try { window.IntervalBand && window.IntervalBand.unlock(); ctx = window.IntervalBand && window.IntervalBand.transport && window.IntervalBand.transport.ctx; } catch (e) {}
      if (!ctx) { const K = window.AudioContext || window.webkitAudioContext; ctx = window.IntervalQuality ? window.IntervalQuality.newContext(K) : new K({ latencyHint: 'interactive' }); }
      try { if (ctx.state !== 'running') await ctx.resume(); } catch (e) {}
      const src = ctx.createMediaStreamSource(stream);
      const I = Ut(api.context.get());
      plan = core.plan(I.tuning.concat(I.tuning.map((m) => m + 12)), { mode: 'chromatic', sr: ctx.sampleRate });
      const hp = ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = Math.max(15, plan.fmin * 0.5);
      const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = plan.lp;
      const an = ctx.createAnalyser(); an.fftSize = Math.min(32768, plan.raw); an.smoothingTimeConstant = 0;
      const on = ctx.createAnalyser(); on.fftSize = 1024; on.smoothingTimeConstant = 0;
      src.connect(hp).connect(lp).connect(an); src.connect(on);
      raw = new Float32Array(an.fftSize); ob = new Float32Array(on.fftSize);
      A = { ctx, stream, src, an, on, nodes: [hp, lp, an, on] };
      floorDb = -70; lastOn = -1; pend = null; lastNote = null; stable = []; prevE = null;
      timer = setInterval(tick, 10);
      set('live');
      return 'live';
    }
    function stop() {
      clearInterval(timer); timer = 0;
      if (A) { try { A.stream.getTracks().forEach((t) => t.stop()); } catch (e) {} try { A.src.disconnect(); A.nodes.forEach((n) => n.disconnect()); } catch (e) {} }
      A = null;
      L.state !== 'off' && set('off');
    }
    // onsets: energy in 128-sample hops over the last 1024 samples; a jump of 9 dB over the hop before and 14 dB
    // over the floor is an onset, timed to its hop. Repeats inside 70 ms are the same pluck.
    function onsets(now) {
      A.on.getFloatTimeDomainData(ob);
      const hop = 128, n = ob.length / hop, sr = A.ctx.sampleRate, E = [];
      for (let k = 0; k < n; k++) { let s = 0; for (let i = k * hop; i < (k + 1) * hop; i++) s += ob[i] * ob[i]; E.push(10 * Math.log10(s / hop + 1e-12)); }
      for (let k = 1; k < n; k++) {
        const t = now - (ob.length - k * hop) / sr;
        if (t <= lastOn + 0.07) continue;
        if (E[k] - E[k - 1] > 9 && E[k] > floorDb + 14 && E[k] > -55) {
          lastOn = t; pend = { t, at: now }; stable = [];
          out({ type: 'onset', t: t - (mem.listen.lat || 0), db: E[k] });
        }
      }
      const q = E.slice().sort((a, b) => a - b)[2];
      floorDb += (Math.min(q, floorDb + 20) - floorDb) * (q < floorDb ? 0.2 : 0.004);
    }
    function tick() {
      if (!A) return;
      const now = A.ctx.currentTime;
      onsets(now);
      if (prevE && now - prevE < 0.02) return;
      prevE = now;
      A.an.getFloatTimeDomainData(raw);
      const a = core.analyze(raw, plan);
      const voiced = a.est && a.est.conf > 0.85 && a.rmsDb > floorDb + 10;
      if (!voiced) { stable = []; return; }
      const mf = core.midiFloat(a.est.f), m = Math.round(mf);
      if (Math.abs(mf - m) > 0.4) return;
      stable.push(m); if (stable.length > 3) stable.shift();
      const steady = stable.length >= 2 && stable.every((x) => x === m);
      if (!steady) return;
      if (pend && now - pend.t >= 0.06) { emit(m, pend.t, mf); pend = null; return; }
      // a slur: a new steady pitch with no pluck
      if (!pend && lastNote && lastNote.m !== m && stable.length >= 3) emit(m, now - 0.04, mf);
    }
    function emit(m, t, mf) {
      lastNote = { m, t };
      L.heard = m;
      out({ type: 'note', midi: m, mf, t: t - (mem.listen.lat || 0) });
    }
    L.start = start; L.stop = stop; L.on = (f) => (L.subs.add(f), () => L.subs.delete(f));
    L.now = () => (A ? A.ctx.currentTime : 0);
    return L;
  })();
  window.IVListen = Listen;
  const LISTEN_SAY = {
    blocked: 'The microphone isn’t available inside Claude: the browser keeps it from apps in a frame. On its own page, Interval can listen. Tap your answers here.',
    denied: 'The microphone was refused. Allow it for this page in the browser’s settings, then try Play again.',
    nomic: 'No microphone found.',
    unsupported: 'This browser can’t listen.',
    error: 'The microphone didn’t start. Try again, or tap your answers.',
  };

  // ==================================================================================================== levels
  // Each level names its engine: qc (a round here), px (play.js), lens (lenses.js). `ear: true` means the answer
  // can be played. `d` is the one line under the ladder.
  const QL = 8;
  const LV = {
    'find-note': [
      { d: 'A note is marked on one of the two lowest strings. Name it.', qc: 'name', o: { low: true }, ear: true },
      { d: 'Find every place one natural note lives on a single string, through its first octave.', qc: 'all', o: { one: true, nat: true }, ear: true },
      { d: 'Find every place one note lives, every string, nut to fret 12.', qc: 'all', ear: true },
      { d: 'A note is marked. Find exactly the same pitch on another string.', qc: 'unison', ear: true },
      { d: 'A note is marked. Find the octave above it, on a higher string.', qc: 'octave', ear: true },
      { d: 'One minute. A note and a string: find it, then the next. Beat your best.', qc: 'clock', ear: true, solo: true },
    ],
    build: [
      { d: 'Choose the notes that belong. No neck, no counting on fingers.', qc: 'spell' },
      { d: 'Up one string from the root to the octave, in order.', qc: 'line', ear: true },
      { d: 'Up through one position, from its lowest root. Only the root is shown.', qc: 'pos', ear: true },
      { d: 'Start on the marked note, go to the top of the position, then come back to it.', qc: 'posrand', ear: true },
      { d: 'Every place one degree of the key lives, nut to fret 12.', qc: 'degall', ear: true },
      { d: 'From a root on string 5 or 4: up the position and back, with nothing shown.', qc: 'anywhere', ear: true },
    ],
    shapes: [
      { d: 'Rebuild each scale shape from memory, a few at a time. Shapes you know come back less often.', lens: 'lens.atlas' },
      { d: 'Play the hand position up from memory. Only the start is shown; your taps are checked in order.', lens: 'lens.E05', q: { support: 2 } },
      { d: 'Find the note two neighbouring shapes share: the doorway between them.', lens: 'lens.E06', q: { support: 2 } },
      { d: 'Go out into the next shape to a target, and come home a different way. Roots and the target are shown.', lens: 'lens.E07', q: { support: 1 } },
      { d: 'Out and back again, with nothing shown but the start.', lens: 'lens.E07', q: { support: 2, vary: 1 } },
      { d: 'The same journey in another key and position: A major from fret 4.', lens: 'lens.E07', q: { support: 2, setup: 'A:major:4' } },
    ],
    changes: [
      { d: 'Fret the first chord and pick it one string at a time. Every string should ring as its note.', px: 'play.changes', q: { mode: 'grip' }, ear: true },
      { d: 'See which fingers stay, which slide and which lift before you change.', px: 'play.changes', q: { mode: 'prep' } },
      { d: 'Change back and forth for a minute and count the clean changes. Beat your best.', px: 'play.changes', q: { mode: 'omc' } },
      { d: 'Strum along to a pulse. The tempo rises when the changes are clean.', px: 'play.changes', q: { mode: 'pulse' } },
      { d: 'A loop of four chords from your key, strummed along.', px: 'play.changes', q: { mode: 'pulse', loop: 1 } },
      { d: 'The loop again, with the next chord hidden: you remember it.', px: 'play.changes', q: { mode: 'pulse', loop: 1, hide: 1 } },
    ],
    'from-memory': [
      { d: 'Four notes light up in order. Look, then play them back with nothing shown.', qc: 'memory', o: { n: 4, look: 4000 }, ear: true },
      { d: 'Six notes.', qc: 'memory', o: { n: 6, look: 5000 }, ear: true },
      { d: 'Eight notes.', qc: 'memory', o: { n: 8, look: 6000 }, ear: true },
      { d: 'Eight notes, and a short look.', qc: 'memory', o: { n: 8, look: 2500 }, ear: true },
      { d: 'Eight notes that cross into the next position.', qc: 'memory', o: { n: 8, look: 6000, wide: true }, ear: true },
    ],
    // practice fixes v1 (1 Dec 2026): time is played on the guitar and judged by the player, or heard and picked.
    // Echo (tap a bar back on the screen) is retired; its old addresses land on Strumming.
    strum: [
      { d: 'Quarters, then eighths: down on the beat, up between. Four bars with the band strumming, four on your own over the drums.', px: 'play.strum', q: { level: 0 } },
      { d: 'Old faithful and its cousins: the hand keeps swinging and misses the strings on purpose.', px: 'play.strum', q: { level: 1 } },
      { d: 'Pushes: the next chord lands on the “and” before the beat, and the beat itself is left ringing.', px: 'play.strum', q: { level: 2 } },
      { d: 'Sixteenths: four swings a beat, from the wrist.', px: 'play.strum', q: { level: 3 } },
      { d: 'The shuffle: long-short eighths, the blues’ walking pace.', px: 'play.strum', q: { level: 4 } },
      { d: 'Gears: one, two, three, then four strums a beat, a bar each, round and round.', px: 'play.strum', q: { level: 5 } },
    ],
    'keep-time': [
      { d: 'Strum on every beat with the click for eight bars. When you’re right on it, the click disappears.', px: 'play.time', q: { level: 0 }, ear: true, ans: ['You judge', 'Listen'] },
      { d: 'The click plays only 2 and 4. You strum all four.', px: 'play.time', q: { level: 1 }, ear: true, ans: ['You judge', 'Listen'] },
      { d: 'Three bars of click, one of silence. Keep strumming; when it comes back, say where you were.', px: 'play.time', q: { level: 2 }, ear: true, ans: ['You judge', 'Listen'] },
      { d: 'Two bars on, two silent.', px: 'play.time', q: { level: 3 }, ear: true, ans: ['You judge', 'Listen'] },
      { d: 'Four bars on, four silent.', px: 'play.time', q: { level: 4 }, ear: true, ans: ['You judge', 'Listen'] },
      { d: 'Four bars on, eight silent.', px: 'play.time', q: { level: 5 }, ear: true, ans: ['You judge', 'Listen'] },
    ],
    'hear-rhythm': [
      { d: 'A bar is strummed after a bar of clicks. Pick it from three: quarters and eighths.', px: 'play.hear', q: { level: 0 } },
      { d: 'Now with rests: beats with no strum, and strums only on the “and”.', px: 'play.hear', q: { level: 1 } },
      { d: 'Sixteenths: “1 e & a” and the shapes inside it.', px: 'play.hear', q: { level: 2 } },
      { d: 'Off the beat: strums that land between beats and leave the beat empty.', px: 'play.hear', q: { level: 3 } },
      { d: 'Triplets: three to a beat, and the long-short shuffle inside them.', px: 'play.hear', q: { level: 4 } },
      { d: 'Two bars at once, everything so far.', px: 'play.hear', q: { level: 5 } },
    ],
    'hear-degree': [
      { d: 'The same notes over two different bass notes. Which one is home?', qc: 'home' },
      { d: 'A cadence sets the key, then one note: the root, the third or the fifth?', qc: 'deg', o: { letters: [0, 2, 4] }, ear: true },
      { d: 'Any note of the scale.', qc: 'deg', ear: true },
      { d: 'Any note at all, in the key or out of it.', qc: 'deg', o: { chroma: true }, ear: true },
      { d: 'Two notes after the cadence. Name both, in order.', qc: 'deg2', ear: true },
    ],
    'hear-interval': [
      { d: 'The four landmarks: minor third, major third, fifth, octave.', qc: 'iv', o: { set: [3, 4, 7, 12] }, ear: true },
      { d: 'Thirds and sixths.', qc: 'iv', o: { set: [3, 4, 8, 9] }, ear: true },
      { d: 'Every interval up to the octave, going up.', qc: 'iv', o: { set: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12] }, ear: true },
      { d: 'Every interval, going up or down.', qc: 'iv', o: { set: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], down: true }, ear: true },
      { d: 'Both notes at once.', qc: 'iv', o: { set: [3, 4, 5, 7, 8, 9, 12], together: true } },
    ],
    'hear-chords': [
      { d: 'Major or minor? Listen to the third.', qc: 'qual', o: { set: ['maj', 'min'] } },
      { d: 'Major, minor, diminished or augmented.', qc: 'qual', o: { set: ['maj', 'min', 'dim', 'aug'] } },
      { d: 'The three sevenths: seventh, major seventh, minor seventh.', qc: 'qual', o: { set: ['dom7', 'maj7', 'm7'] } },
      { d: 'Any of the eight.', qc: 'qual', o: { set: ['maj', 'min', 'dim', 'aug', 'sus4', 'dom7', 'maj7', 'm7'] } },
      { d: 'Four chords go by. Which numbers were they?', qc: 'changes' },
    ],
    'play-back': [
      { d: 'Two notes from the key. Find them and play them back. The first is shown.', qc: 'back', o: { n: 2, first: true }, ear: true },
      { d: 'Three notes. The first is shown.', qc: 'back', o: { n: 3, first: true }, ear: true },
      { d: 'Three notes. Only the key is given.', qc: 'back', o: { n: 3 }, ear: true },
      { d: 'Four notes.', qc: 'back', o: { n: 4 }, ear: true },
      { d: 'Five notes.', qc: 'back', o: { n: 5 }, ear: true },
    ],
    land: [
      { d: 'A loop plays. At each change, play a note of the new chord. Its notes are lit.', lens: 'lens.E14', q: { support: 0 } },
      { d: 'The same, with nothing lit.', lens: 'lens.E14', q: { support: 3 } },
      { d: 'Aim for the third of each chord.', lens: 'lens.E14', q: { support: 2, vary: 1 } },
      { d: 'Before the chord changes, find the notes that stay.', lens: 'lens.E13', q: { support: 1 } },
    ],
    'call-answer': [
      { d: 'The partner plays a phrase; answer it. Nothing graded.', px: 'play.answer' },
      { d: 'Answer every call with two notes only. Rhythm does the talking.', px: 'play.answer', goal: 'Two notes only, every answer. Make the rhythm do the talking.' },
      { d: 'Answer with the call’s rhythm, but your own notes.', px: 'play.answer', goal: 'Keep the call’s rhythm exactly; change the notes.' },
      { d: 'End every answer on the root of the chord under it.', px: 'play.answer', goal: 'Land each answer on the root of the chord that’s playing.' },
    ],
  };
  /** A link's own parameters choose the level: only=, set=, target=. */
  function levelFromQ(id, q) {
    if (id === 'hear-chords' && q.only) { const s = String(q.only).split(',').sort().join(); const i = LV[id].findIndex((x) => x.o && x.o.set && x.o.set.slice().sort().join() === s); return i >= 0 ? i + 1 : 0; }
    if (id === 'hear-interval' && q.only) { const s = String(q.only).split(',').map(Number).sort((a, b) => a - b).join(); const i = LV[id].findIndex((x) => x.o && !x.o.down && !x.o.together && x.o.set.slice().sort((a, b) => a - b).join() === s); return i >= 0 ? i + 1 : 0; }
    return 0;
  }

  // ==================================================================================================== the page
  const S = { view: null, id: null, lv: 1, q: {}, today: false, stage: null, run: null, offListen: null, answer: 'tap' };
  function open(view, id, q = {}) {
    const same = S.id === id && S.view === view;
    stopEngine();
    S.view = view; S.id = id; S.q = Object.assign({}, q);
    S.today = !!q.today || (same && S.today);
    const ex = REG.byId[id];
    let lv = +q.level || levelFromQ(id, q) || suggested(id);
    S.lv = clamp(lv, 1, ex.lv.length);
    S.custom = levelFromQ(id, q) === 0 && q.only ? String(q.only) : null;
    view.classList.add('iv-x3');
    render();
    const m = document.getElementById('iv-main'); if (m && !same) m.scrollTop = 0;
    return true;
  }
  function close() { stopEngine(); Listen.stop(); S.view && S.view.classList.remove('iv-x3'); S.id = null; }
  function setLevel(lv) {
    if (lv === S.lv && !S.custom) return;
    S.lv = lv; S.custom = null;
    const keep = ['set', 'target', 'from'].filter((k) => S.q[k] != null).map((k) => `&${k}=${encodeURIComponent(S.q[k])}`).join('');
    history.replaceState(null, '', hrefOf(S.id, lv, `${keep}${S.today ? '&today=1' : ''}`));
    S.q = Object.assign({}, S.q, { level: lv }); delete S.q.only;
    stopEngine(); render();
    feel('snap', 0.4);
  }
  function stopEngine() {
    const r = S.run; S.run = null;
    if (r && r.stop) try { r.stop(); } catch (e) {}
    try { place.pxStop && place.pxStop(); } catch (e) {}
    try { window.IVLENS && window.IVLENS.__i && window.IVLENS.__i.stop(api); } catch (e) {}
    try { api.audio.stopAll(); } catch (e) {}
    S.onNote = null; S.onOnset = null;
    if (S.board) { S.board = null; }
  }
  const spec = () => LV[S.id][S.lv - 1];
  // trust v1: a level's description says "nut to fret 12"; with a capo on, the exercise runs from the capo, an octave up
  // trust 2: "string 5 or 4" is a guitar's second and third strings up from the bottom; name the ones this instrument uses
  const spanWords = (d) => {
    try {
      const ctx = api.context.get(), c = +ctx.capo || 0;
      if (c) d = d.replace('nut to fret 12', `capo to fret ${Math.min(12 + c, Ut(ctx).frets)}`);
      if (d.includes('string 5 or 4')) { const M = model(ctx); d = d.replace('string 5 or 4', `string ${M.sn(M.anyRoots[0])} or ${M.sn(M.anyRoots[1])}`); }
      return d;
    } catch (e) { return d; }
  };
  function render() {
    const ex = REG.byId[S.id], sp = spec(), sec = REG.secs.find((s) => s.id === ex.sec);
    const r = exRec(S.id), L = r.L[S.lv];
    const levels = l('ol', { class: 'iv-x3-levels', 'aria-label': 'Levels' }, ex.lv.map((name, i) => {
      const n = i + 1, on = n === S.lv && !S.custom, Li = r.L[n], done = Li && ratio(Li) >= 0.85;
      return l('li', null, l('button', { type: 'button', class: `iv-chip iv-x3-lv${on ? ' is-on' : ''}${done ? ' is-done' : ''}`, 'aria-pressed': String(on), 'data-k': `x3-lv-${n}`, title: spanWords(LV[S.id][i].d), onclick: () => setLevel(n) },
        l('b', null, String(n)), l('span', null, name)));
    }));
    const head = l('header', { class: 'iv-x3-head' },
      W({ k: 'pr-back', label: 'Practice', icon: 'back', kind: 'is-quiet is-small', href: '#/practice' }),
      l('div', { class: 'iv-x3-title' },
        l('span', { class: 'iv-kicker' }, `${sec ? sec.title : 'Practice'} · ${S.custom ? 'your set' : `level ${S.lv} of ${ex.lv.length}`}`),
        l('h2', { class: 'iv-h' }, ex.title)));
    const line = l('div', { class: 'iv-x3-line' },
      l('p', { class: 'iv-x3-d' }, S.custom ? `${sp.d.split('.')[0]}: the set from your link.` : spanWords(sp.d),
        L && L.last ? l('small', null, ` Last time ${L.last[0]} of ${L.last[1]}${L.best != null && S.lv === 6 && S.id === 'find-note' ? `, best ${L.best}` : ''}.`) : null),
      buildTarget(),
      sp.ear ? answerSwitch() : null);
    // the microphone runs only while an exercise that can hear you is open
    if (sp.ear && mem.listen.on && Listen.state === 'off') Listen.start().then((st) => { if (st !== 'live') { mem.listen.on = false; save(); S.listenMsg = LISTEN_SAY[st] || null; S.listenEl && (S.listenEl.textContent = listenLine()); } });
    if (!sp.ear && Listen.state !== 'off') Listen.stop();
    S.todayEl = l('div', { class: 'iv-x3-todaybar', hidden: true });
    S.stage = l('div', { class: 'iv-x3-stage' });
    be(S.view, head, levels, line, S.todayEl, S.stage, foot(ex));
    paintToday();
    scrollLevelIntoView();
    startEngine();
  }
  function scrollLevelIntoView() {
    requestAnimationFrame(() => { const b = S.view && S.view.querySelector('.iv-x3-lv.is-on'); const o = b && b.closest('ol'); if (b && o) { const br = b.getBoundingClientRect(), or = o.getBoundingClientRect(); o.scrollLeft += br.left + br.width / 2 - (or.left + or.width / 2); } });
  }
  function buildTarget() {
    if (S.id !== 'build') return null;
    let M = null; try { M = model(api.context.get()); } catch (e) {}
    const can = M ? targetsFor(M) : ['scale', 'pent', 'triad', 'seventh'];
    const t = M ? targetFor(M, S.q.target || mem.buildTarget || 'scale') : S.q.target || mem.buildTarget || 'scale';
    const LAB = { scale: 'Scale', pent: 'Pentatonic', triad: 'Triad', seventh: 'Seventh' };
    return Ne({ k: 'x3-target', label: 'Build', size: 'is-small', value: t, options: can.map((v) => ({ value: v, label: LAB[v] })),
      onChange: (v) => { mem.buildTarget = v; save(); S.q.target = v; stopEngine(); render(); } });
  }
  function answerSwitch() {
    // inside Claude's frame the browser refuses the microphone: say so once on this device, then stay out of the way
    const frameBlocked = (() => { try { return document.featurePolicy && document.featurePolicy.allowsFeature && !document.featurePolicy.allowsFeature('microphone'); } catch (e) { return false; } })();
    if (frameBlocked) {
      if (mem.listen.told) return null;
      mem.listen.told = 1; save();
      return l('p', { class: 'iv-x3-listen is-note' }, 'Answering by playing needs the microphone, and Claude’s frame keeps it from apps. On its own page Interval listens; here, tap.');
    }
    const on = mem.listen.on && Listen.state !== 'blocked';
    const st = l('small', { class: 'iv-x3-listen', 'aria-live': 'polite' }, listenLine());
    S.listenEl = st;
    return l('div', { class: 'iv-x3-answer' },
      Ne({ k: 'x3-answer', label: 'Answer', size: 'is-small', value: on ? 'play' : 'tap', options: [{ value: 'tap', label: (spec().ans || ['Tap'])[0] }, { value: 'play', label: (spec().ans || [0, 'Play'])[1] }],
        onChange: async (v) => {
          mem.listen.on = v === 'play'; save();
          S.listenMsg = null;
          if (v === 'play') { const s = await Listen.start(); if (s !== 'live') { mem.listen.on = false; save(); S.listenMsg = LISTEN_SAY[s] || null; } }
          else Listen.stop();
          render();
        } }),
      st);
  }
  function listenLine() {
    if (!mem.listen.on) return S.listenMsg || '';
    if (LISTEN_SAY[Listen.state]) return LISTEN_SAY[Listen.state];
    if (Listen.state === 'starting') return 'Starting the microphone…';
    return Listen.heard != null ? `Listening · heard ${noteName(Listen.heard)}` : 'Listening. Play, don’t tap.';
  }
  const noteName = (m) => { try { const ctx = api.context.get(); return `${F(fe(ctx.tonic, ctx.scale).spell(m).sp)}${Math.floor(m / 12) - 1}`; } catch (e) { return String(m); } };
  Listen.on((ev) => {
    if (ev.type === 'note') { S.onNote && S.onNote(ev); if (S.listenEl && S.listenEl.isConnected) S.listenEl.textContent = listenLine(); }
    else if (ev.type === 'onset') { S.onOnset && S.onOnset(ev); try { place.pxOnset && place.pxOnset(ev.t, ev.db); } catch (e) {} }
    else if (ev.type === 'state' && S.listenEl && S.listenEl.isConnected) S.listenEl.textContent = listenLine();
  });
  function paintToday() {
    const el = S.todayEl;
    if (!el) return;
    const T = mem.today;
    if (!S.today || !T || T.d !== dayKey()) { el.hidden = true; return; }
    const i = T.q.findIndex((x) => x.ex === S.id), nx = todayNext(), done = T.q.filter((x) => x.done).length;
    el.hidden = false;
    be(el,
      l('span', { class: 'iv-kicker' }, `Today · ${done} of ${T.q.length} done`),
      l('ol', null, T.q.map((x, k) => l('li', { class: `${x.done ? 'is-done' : ''}${k === i ? ' is-now' : ''}` }, REG.byId[x.ex].title))),
      nx && nx.ex !== S.id ? W({ k: 'x3-today-next', label: `Next: ${REG.byId[nx.ex].title}`, icon: 'next', kind: T.q[i] && T.q[i].done ? 'is-primary is-small' : 'is-quiet is-small', href: hrefOf(nx.ex, nx.lv, '&today=1') })
        : !nx ? l('span', { class: 'iv-x3-today-done' }, 'That’s today. Well played.') : null);
  }
  function foot(ex) {
    const read = ex.read && api.content.readings.find((r) => r.id === ex.read);
    return HO ? l('div', { class: 'iv-x3-foot' }, HO({ k: 'x3-ho', see: ex.see ? { href: `${ex.see[1]}${ex.see[1].includes('?') ? '&' : '?'}from=practice`, label: ex.see[0] } : null, read: read ? { href: `#/library/${read.id}`, label: read.title } : null, jam: ex.jam ? { href: ex.jam[1], label: ex.jam[0] } : null })) : null;
  }

  // ==================================================================================================== hosting
  function waitFor(test, ms = 12000) {
    return new Promise((res) => { const t0 = performance.now(); const go = () => (test() ? res(true) : performance.now() - t0 > ms ? res(false) : setTimeout(go, 80)); go(); });
  }
  function opening(text = 'Opening…') { be(S.stage, l('p', { class: 'iv-note iv-pr-wait', role: 'status' }, text)); }
  function failed() {
    be(S.stage, l('p', { class: 'iv-note iv-pr-wait', role: 'status' }, 'This didn’t load. Check the connection and try again.'),
      l('div', { class: 'iv-row' }, W({ k: 'x3-retry', label: 'Try again', kind: 'is-primary', onClick: () => { stopEngine(); render(); } })));
  }
  function startEngine() {
    const sp = spec(), id = S.id, lv = S.lv, stage = S.stage;
    if (sp.qc) return startRound();
    if (sp.px) {
      opening();
      place.pxOn || (place.pxBoot && place.pxBoot());
      waitFor(() => place.pxOn).then((ok) => {
        if (S.id !== id || S.lv !== lv || S.stage !== stage) return;
        if (!ok) return failed();
        const q = Object.assign({ hosted: 1 }, sp.q || {}, S.q.set ? { set: S.q.set } : {});
        if (sp.goal) stage.before(goalCard(sp.goal));
        stage.classList.add('is-px');
        place.pxRoute(stage, sp.px, q);
        S.run = { stop: () => { try { place.pxStop(); } catch (e) {} } };
      });
      return;
    }
    if (sp.lens) {
      opening();
      stage.classList.add('is-lens');
      const sub = id === 'shapes' && lv === 1 && S.q.sub === 'go' ? 'lens.atlas.go' : sp.lens;
      const q = Object.assign({ fresh: 1, hosted: 1, back: hrefOf(id, lv) }, sp.q || {}, S.q.from ? { from: S.q.from } : {},
        sub === 'lens.atlas.go' && S.q.fam ? { fam: S.q.fam, sys: S.q.sys } : {}); // Test me: one box and its neighbours
      ivLens((i) => { if (S.id === id && S.lv === lv && S.stage === stage) { i.route(stage, sub, q, api); S.run = { stop: () => { try { i.stop(api); } catch (e) {} } }; } }, () => { if (S.stage === stage) failed(); });
    }
  }
  function goalCard(goal) {
    return l('div', { class: 'iv-x3-goal' }, l('span', { class: 'iv-kicker' }, 'Your rule for this round'), l('p', null, goal));
  }
  // play.js and lenses.js tell the page how a round went (iv-practice-result); the open level takes the credit
  addEventListener('iv-practice-result', (ev) => {
    const d = ev.detail || {};
    if (!S.id || d.engine === 'qc') return;
    const sp = spec();
    if (d.engine === 'px' && sp.px && (d.id === sp.px)) record(S.id, S.lv, d.got || 0, d.of || 0, d.best != null ? { best: d.best } : {});
    if (d.engine === 'lens' && sp.lens) record(S.id, S.lv, d.got || 0, d.of || 0);
  });

  // ==================================================================================================== the round runner
  // One round = QL questions (or one, for the clock). A question is one of five kinds:
  //   choose  buttons (one answer, several in any order, or two in order)
  //   set     every place of a note on the neck, in any order ("I've found them all")
  //   seq     notes in order; a wrong note is marked and counted, the sequence waits for the right one
  //   one     a single place
  //   clock   one-place questions back to back for a minute
  const IV_QUAL = {
    maj: { name: 'Major', semis: [0, 4, 7], say: 'Major: the middle note sits four semitones above the root — bright and settled.' },
    min: { name: 'Minor', semis: [0, 3, 7], say: 'Minor: the middle note sits three semitones above the root — the same fifth, a darker colour.' },
    dim: { name: 'Diminished', semis: [0, 3, 6], say: 'Diminished: a minor third, and the fifth a semitone low as well. Tense, and keen to move.' },
    aug: { name: 'Augmented', semis: [0, 4, 8], say: 'Augmented: a major third, and the fifth a semitone high. Bright and unsettled.' },
    sus4: { name: 'Sus4', semis: [0, 5, 7], say: 'Sus4: the fourth stands where the third would be, so it is neither major nor minor until it resolves.' },
    dom7: { name: 'Seventh', semis: [0, 4, 7, 10], say: 'Seventh: a major chord with the note two frets below the root added. It leans.' },
    maj7: { name: 'Major seventh', semis: [0, 4, 7, 11], say: 'Major seventh: a major chord with the note one fret below the root added. Soft, and in no hurry.' },
    m7: { name: 'Minor seventh', semis: [0, 3, 7, 10], say: 'Minor seventh: a minor chord with the note two frets below the root added. Mellow.' },
  };
  const IV_CHANGES = [
    { n: 'I · IV · V · I', c: [[0, 'maj'], [5, 'maj'], [7, 'maj'], [0, 'maj']] },
    { n: 'I · V · vi · IV', c: [[0, 'maj'], [7, 'maj'], [9, 'min'], [5, 'maj']] },
    { n: 'I · vi · IV · V', c: [[0, 'maj'], [9, 'min'], [5, 'maj'], [7, 'maj']] },
    { n: 'vi · IV · I · V', c: [[9, 'min'], [5, 'maj'], [0, 'maj'], [7, 'maj']] },
    { n: 'I · IV · I · V', c: [[0, 'maj'], [5, 'maj'], [0, 'maj'], [7, 'maj']] },
    { n: 'I · V · IV · I', c: [[0, 'maj'], [7, 'maj'], [5, 'maj'], [0, 'maj']] },
    { n: 'ii · V · I · I', c: [[2, 'min'], [7, 'maj'], [0, 'maj'], [0, 'maj']] },
    { n: 'I · ♭VII · IV · I', c: [[0, 'maj'], [10, 'maj'], [5, 'maj'], [0, 'maj']] },
  ];
  const IV_CHANGE_KEYS = [[48, 'C', 1], [50, 'D', 0], [52, 'E', 0], [53, 'F', 1], [55, 'G', 0], [57, 'A', 0]];
  const IV_NAMES = { 1: 'minor 2nd', 2: 'major 2nd', 3: 'minor 3rd', 4: 'major 3rd', 5: 'perfect 4th', 6: 'tritone', 7: 'perfect 5th', 8: 'minor 6th', 9: 'major 6th', 10: 'minor 7th', 11: 'major 7th', 12: 'octave' };
  const IV_SONG = { 3: 'The opening of “Greensleeves”.', 4: 'The first two notes of “Oh When the Saints”.', 5: 'The start of “Here Comes the Bride”.', 7: 'The first two notes of “Twinkle, Twinkle”.', 12: 'The leap at the start of “Somewhere Over the Rainbow”.' };
  const SHARPS = ['C', 'C♯', 'D', 'D♯', 'E', 'F', 'F♯', 'G', 'G♯', 'A', 'A♯', 'B'], FLATS = ['C', 'D♭', 'D', 'E♭', 'E', 'F', 'G♭', 'G', 'A♭', 'A', 'B♭', 'B'];
  function changeChords(q) {
    const e = IV_CHANGE_KEYS.find((o) => o[0] === q.root) || [q.root, '', 0], n = e[2] ? FLATS : SHARPS;
    return { key: e[1], chords: q.prog.c.map(([o, s]) => n[(q.root + o) % 12] + (s === 'min' ? 'm' : '')) };
  }
  // ---------------------------------------------------------------- the neck's arithmetic
  function model(ctx) {
    const I = Ut(ctx), K = fe(ctx.tonic, ctx.scale), top = Math.min(12 + (I.minFret || 0), I.frets);   // trust v1: a capo moves the octave with it (capo 2: frets 2 to 14)
    // trust 2 (ADR-056): where a string starts is the instrument's rule (capo, or the banjo's short string at 5)
    const lo = (s) => I.lowFret(s);
    const at = (s, f) => I.midiAt(s, f);
    // a string's own first octave (the short string: 5 to 17), and the strings from the lowest-sounding up
    const octTop = (s) => Math.min(lo(s) + 12, I.frets);
    const byPitch = Array.from({ length: I.strings }, (_, s) => s).sort((a, b) => at(a, lo(a)) - at(b, lo(b)) || a - b);
    const rank = (s) => byPitch.indexOf(s);
    // "from a root on string 5 or 4": a guitar's second and third strings up. Four or five strings leave too little
    // above those for a position, so there the roots are on the lowest two.
    const anyRoots = I.strings >= 6 ? byPitch.slice(1, 3) : byPitch.slice(0, 2);
    const places = (test, from = I.minFret, to = top) => { const o = []; for (let s = 0; s < I.strings; s++) for (let f = Math.max(from, lo(s)); f <= to; f++) if (test(at(s, f), s, f)) o.push({ s, f, midi: at(s, f) }); return o; };
    const nm = (m) => F(K.spell(m).sp);
    const third = K.notes.some((n) => mod(n.pc - K.tonicPc, 12) === 3) ? 'min' : 'maj';
    // trust v1: the words for the range come from the range (capo 2: "from the capo to fret 14")
    const span = `${I.minFret ? 'the capo' : 'the nut'} to fret ${top}`;
    return { ctx, I, K, top, span, lo, at, octTop, byPitch, rank, anyRoots, places, nm, third, sn: (s) => I.strings - s };
  }
  /** One position of the target: the notes in a five-fret window from a root on string `s` (pentatonic: four). */
  function position(M, pcs, rootPc, s, opts = {}) {
    const I = M.I;
    let f0 = null;
    for (let f = Math.max(M.lo(s), opts.minRoot || 1); f <= Math.min(I.frets - 4, opts.maxRoot || 9); f++) if (mod(M.at(s, f), 12) === rootPc) { f0 = f; break; }
    if (f0 == null) for (let f = M.lo(s); f <= Math.min(I.frets - 4, 12); f++) if (mod(M.at(s, f), 12) === rootPc) { f0 = f; break; }
    if (f0 == null) return null;
    const w = opts.width || (pcs.length <= 5 ? 3 : 4), from = Math.max(I.minFret, f0 - (pcs.length <= 5 ? 0 : 1)), to = from + w;
    const ns = [];
    // trust 2: the strings above the root in pitch (by index, a high-G uke's G and a banjo's short string were left out)
    for (const k of M.byPitch.slice(M.rank(s))) for (let f = Math.max(from, M.lo(k)); f <= to; f++) { const m = M.at(k, f); if (pcs.includes(mod(m, 12)) && !ns.some((x) => x.midi === m)) ns.push({ s: k, f, midi: m }); }
    ns.sort((a, b) => a.midi - b.midi);
    const root = ns.findIndex((x) => x.s === s && x.f === f0);
    return { from, to, notes: ns.slice(Math.max(0, root)), root: ns[root] };
  }
  // trust v1: the tonic triad is degrees 1, 3 and 5 of the scale on screen, so every note of it is in that scale.
  // (It was major or minor by the third alone: C Locrian got C E♭ G, and G is not in C Locrian. Audit, 4 Dec 2026.)
  function triadOf(M) {
    const K = M.K, tp = K.tonicPc;
    const by = (off) => K.notes.find((n) => n.letterOffset === off);
    const d1 = by(0), d3 = by(2), d5 = by(4);
    if (!d1 || !d3 || !d5) { const semis = M.third === 'min' ? [0, 3, 7] : [0, 4, 7]; return { pcs: semis.map((x) => mod(tp + x, 12)), quality: M.third === 'min' ? 'minor' : 'major' }; }
    const t3 = mod(d3.pc - tp, 12), t5 = mod(d5.pc - tp, 12);
    const quality = { '4:7': 'major', '3:7': 'minor', '3:6': 'diminished', '4:8': 'augmented' }[`${t3}:${t5}`] || 'tonic';
    return { pcs: [d1.pc, d3.pc, d5.pc], quality };
  }
  // trust v1: the pentatonic is fitted to the scale on screen, the way players use one over a mode. Start from the
  // major or minor pentatonic (by the scale's third) and, where one of its notes is not in the scale, take the scale's
  // note on the same letter: C Locrian gets C E♭ F G♭ B♭, C harmonic minor C E♭ F G B. Where nothing had to move it is
  // the plain major or minor pentatonic, named as before; where something did, it is named for the scale.
  function pentOf(M) {
    const K = M.K, tp = K.tonicPc, minor = M.third === 'min';
    const plain = `${F(K.tonic)} ${minor ? 'minor' : 'major'} pentatonic`;
    if (K.notes.length <= 5) return { pcs: K.notes.map((n) => n.pc), name: K.name() };
    const semis = minor ? [0, 3, 5, 7, 10] : [0, 2, 4, 7, 9], letters = minor ? [0, 2, 3, 4, 6] : [0, 1, 2, 4, 5];
    let moved = false;
    const pcs = semis.map((x, i) => {
      const pc = mod(tp + x, 12);
      if (K.notes.some((n) => n.pc === pc)) return pc;
      const same = K.notes.find((n) => n.letterOffset === letters[i]);
      if (!same) return pc;
      moved = true; return same.pc;
    });
    return { pcs, name: moved ? `${K.name()} pentatonic` : plain };
  }
  // trust 2 (5 Dec 2026, roadmap F-059): a chord is the notes on the collection's 1st, 3rd, 5th (and 7th) letters. Over
  // C major pentatonic (C D E G A) there is no 7th letter, so there is no seventh chord to build: it was C E A D,
  // indexed as if the five notes were seven. Such a target is not offered.
  const chordOf = (M, offs) => { const ns = offs.map((o) => M.K.notes.find((n) => n.letterOffset === o)); return ns.every(Boolean) ? ns : null; };
  const SEV = { '4:7:11': ['maj7', 'major seventh'], '4:7:10': ['7', 'dominant seventh'], '3:7:10': ['m7', 'minor seventh'], '3:6:10': ['m7♭5', 'half-diminished seventh'], '3:6:9': ['dim7', 'diminished seventh'], '3:7:11': ['m(maj7)', 'minor-major seventh'], '4:8:11': ['maj7♯5', 'augmented major seventh'] };
  function seventhOf(M) {
    const ns = chordOf(M, [0, 2, 4, 6]);
    if (!ns) return null;
    const q = SEV[ns.slice(1).map((n) => mod(n.pc - M.K.tonicPc, 12)).join(':')] || ['7', 'seventh chord'];
    return { pcs: ns.map((n) => n.pc), sym: `${F(M.K.tonic)}${q[0]}`, name: q[1] };
  }
  const targetsFor = (M) => ['scale', 'pent', 'triad', 'seventh'].filter((t) => (t === 'triad' ? !!chordOf(M, [0, 2, 4]) : t === 'seventh' ? !!seventhOf(M) : true));
  const targetFor = (M, t) => (targetsFor(M).includes(t) ? t : 'scale');
  function targetPcs(M, t) {
    const K = M.K;
    if (t === 'pent') return pentOf(M).pcs;
    if (t === 'triad') return triadOf(M).pcs;
    if (t === 'seventh') return seventhOf(M).pcs;
    return K.notes.map((n) => n.pc);
  }
  function targetName(M, t) {
    if (t === 'pent') return pentOf(M).name;
    if (t === 'triad') return `${F(M.K.tonic)} ${triadOf(M).quality} triad`;
    if (t === 'seventh') { const v = seventhOf(M); return `${v.sym}, the ${v.name} on ${F(M.K.tonic)}`; }
    return M.K.name();
  }

  // ---------------------------------------------------------------- questions
  function makeRound(opt = {}) {
    const id = opt.id || S.id, sp = opt.spec || spec(), ctx = structuredClone(opt.ctx || api.context.get());
    const seed = opt.seed != null ? opt.seed >>> 0 : Date.now() >>> 0, r = rnd(seed), M = model(ctx), o = Object.assign({}, sp.o || {});
    const custom = 'custom' in opt ? opt.custom : S.custom;
    if (custom) {
      if (id === 'hear-interval') o.set = custom.split(',').map(Number).filter((x) => x >= 1 && x <= 12);
      if (id === 'hear-chords') o.set = custom.split(',').filter((x) => IV_QUAL[x]);
    }
    const kind = sp.qc, target = id === 'build' ? targetFor(M, opt.target || S.q.target || mem.buildTarget || 'scale') : null;
    const n = kind === 'clock' ? 1 : ['pos', 'posrand', 'anywhere'].includes(kind) ? 4 : kind === 'memory' || kind === 'line' ? 6 : QL;
    const qs = [];
    // trust 2 (F-057): a question with nothing to find is never asked, so it can never be passed by finding nothing
    for (let i = 0; i < n; i++) { const q = make(kind, M, r, o, target, qs); q && askable(q) && qs.push(q); }
    return { kind, M, ctx, seed, o, target, qs, i: 0, answers: [], st: fresh(), at: Date.now() };
  }
  const askable = (q) => ((q.t === 'set' || q.t === 'one') ? !!(q.targets && q.targets.length) : q.t === 'seq' ? !!(q.seq && q.seq.length >= 2) : true);
  const fresh = () => ({ found: [], k: 0, errs: 0, picks: [], marks: [], shown: false, done: false });
  function make(kind, M, r, o, target, prev) {
    const { I, K, top, nm } = M;
    const strs = Array.from({ length: I.strings }, (_, s) => s);
    if (kind === 'name') {
      const ss = o.low ? M.byPitch.slice(0, Math.min(2, I.strings)) : strs;   // trust 2: by pitch (a banjo's short string is its highest)
      for (let t = 0; t < 20; t++) {
        const s = pick(r, ss), f = M.lo(s) + Math.floor(r() * (top - M.lo(s) + 1)), m = M.at(s, f);
        if (prev.some((p) => p.s === s && p.f === f)) continue;
        return { t: 'choose', hint: 'or play it', s, f, midi: m, pc: mod(m, 12), prompt: `What note is this? String ${M.sn(s)}, ${f === 0 ? 'open' : `fret ${f}`}.`, notes: true, listen: { pc: mod(m, 12) } };
      }
    }
    if (kind === 'all') {
      // trust 2 (F-057): a note and a string are chosen together from the pairs that have something to find. One string
      // means that string's own first octave: the banjo's short string runs 5 to 17, so its E is at 14 (it asked for an
      // E between 5 and 12, where there is none, and "found them all" with nothing chosen passed).
      const pcs = o.nat ? K.notes.filter((n) => n.sp.acc === 0).map((n) => n.pc) : K.notes.map((n) => n.pc);
      const cands = [];
      for (const pc of pcs.length ? pcs : [0]) for (const s of o.one ? strs : [null]) {
        const targets = s == null ? M.places((m) => mod(m, 12) === pc) : M.places((m, ss) => ss === s && mod(m, 12) === pc, M.lo(s), M.octTop(s));
        if (targets.length) cands.push({ pc, s, targets });
      }
      const unseen = cands.filter((c) => !prev.some((p) => p.pc === c.pc && p.one === c.s)), pool = unseen.length ? unseen : cands;
      if (!pool.length) return null;
      const { pc, s, targets } = pick(r, pool);
      const view = s != null && M.octTop(s) > top ? { from: 0, to: M.octTop(s) } : undefined;
      return { t: 'set', pc, one: s, targets, view, prompt: `Every ${nm(pc + 60)}${s == null ? ` from ${M.span}` : ` on string ${M.sn(s)}`}.`, midis: [...new Set(targets.map((x) => x.midi))] };
    }
    if (kind === 'unison' || kind === 'octave') {
      for (let t = 0; t < 40; t++) {
        const s = pick(r, M.byPitch.slice(0, I.strings - 1)), f = M.lo(s) + Math.floor(r() * Math.max(1, Math.min(top, 10) - M.lo(s) + 1)), m = M.at(s, f), want = kind === 'octave' ? m + 12 : m;
        const ok = M.places((x, ss) => x === want && ss !== s && (kind === 'unison' || M.rank(ss) > M.rank(s)));   // trust 2: higher in pitch
        if (!ok.length || prev.some((p) => p.s === s && p.f === f)) continue;
        return { t: 'one', s, f, midi: m, want, targets: ok, prompt: kind === 'octave' ? `The octave above ${nm(m)} (string ${M.sn(s)}, ${f ? `fret ${f}` : 'open'}), on a higher string.` : `The same ${nm(m)} as string ${M.sn(s)}, ${f ? `fret ${f}` : 'open'}, on another string.`, listen: { midi: want } };
      }
    }
    if (kind === 'clock') return { t: 'clock', dur: 60 };
    if (kind === 'spell') {
      const t = target || 'scale';
      if (t === 'triad' || t === 'seventh') {
        const q = pick(r, t === 'triad' ? ['maj', 'min'] : ['dom7', 'maj7', 'm7']), root = pick(r, [0, 2, 4, 5, 7, 9, 11, 1, 3, 8, 10]);
        const scaleId = q === 'min' || q === 'm7' ? 'minor' : q === 'dom7' ? 'mixolydian' : 'major';
        const sc = fe(Je(root, scaleId), scaleId), want = (t === 'triad' ? [0, 2, 4] : [0, 2, 4, 6]).map((i) => sc.notes[i].pc);
        const label = `${F(sc.tonic)}${{ maj: ' major', min: ' minor', dom7: '7', maj7: 'maj7', m7: 'm7' }[q]}`;
        return { t: 'choose', multi: want.length, want, sc, prompt: `Choose the ${words(want.length)} notes of ${label}.`, say: `${want.map((p) => F(sc.spell(p + 60).sp)).join(', ')}.` };
      }
      const sid = t === 'pent' ? (M.third === 'min' ? 'minorPentatonic' : 'majorPentatonic') : M.ctx.scale;
      for (let k = 0; k < 20; k++) {
        const root = pick(r, [0, 2, 4, 5, 7, 9, 10, 3]);
        let sc; try { sc = fe(Je(root, sid), sid); } catch (e) { sc = fe(Je(root, 'major'), 'major'); }
        if (prev.some((p) => p.sc && p.sc.tonicPc === sc.tonicPc)) continue;
        const want = sc.notes.map((n) => n.pc);
        return { t: 'choose', multi: want.length, want, sc, prompt: `Choose the ${words(want.length)} notes of ${sc.name()}.`, say: `${sc.notes.map((n) => F(n.sp)).join(', ')}.` };
      }
    }
    if (kind === 'line') {
      // trust 2 (F-060): every string whose first octave holds the root with an octave's room above it can carry the
      // line. The lower strings near their start come first, as before; others when those have none (a high-G uke in
      // E major: only the open E string has E to E). It looked at the lower strings only, up to fret 7 only.
      const pcs = targetPcs(M, target || 'scale'), tp = M.K.tonicPc;
      const cands = [];
      for (const s of strs) for (let f = M.lo(s); f <= M.lo(s) + 11; f++) if (mod(M.at(s, f), 12) === tp) { if (f + 12 <= I.frets) cands.push({ s, f0: f }); break; }
      const first = cands.filter((c) => M.rank(c.s) < Math.max(1, I.strings - 2) && c.f0 <= M.lo(c.s) + 7);
      const unused = (a) => a.filter((c) => !prev.some((p) => p.s === c.s));   // one question a string, as before
      const pool = [unused(first), unused(cands)].find((a) => a.length);
      if (pool) {
        const { s, f0 } = pick(r, pool);
        const seq = []; for (let f = f0; f <= f0 + 12; f++) if (pcs.includes(mod(M.at(s, f), 12))) seq.push({ s, f, midi: M.at(s, f) });
        return { t: 'seq', seq, s, show: 'start', view: { from: Math.max(0, f0 - 1), to: Math.min(I.frets, f0 + 13) }, onString: s, prompt: `${targetName(M, target)}, up string ${M.sn(s)} from the root at ${f0 ? `fret ${f0}` : 'the open string'} to the octave.` };
      }
      return null;
    }
    if (kind === 'pos' || kind === 'posrand' || kind === 'anywhere') {
      const pcs = targetPcs(M, target || 'scale'), tp = M.K.tonicPc;
      const roots = kind === 'anywhere' ? M.anyRoots : M.byPitch.slice(0, 2);   // trust 2: by pitch
      for (let k = 0; k < 30; k++) {
        const s = pick(r, roots.length ? roots : [0]), P = position(M, pcs, tp, s, { minRoot: kind === 'anywhere' ? 2 : 1 });
        // trust 2: a position needs root to octave (a triad: four notes), not five notes whatever the chord
        if (!P || P.notes.length < Math.min(5, pcs.length + 1) || prev.some((p) => p.P && p.P.root && p.P.root.s === s && p.P.root.f === P.root.f && p.kind === kind)) continue;
        let seq = P.notes, start = P.root;
        if (kind === 'posrand') {
          const i0 = 1 + Math.floor(r() * Math.max(1, P.notes.length - 3)); start = P.notes[i0];
          const up = P.notes.slice(i0), down = up.slice(0, -1).reverse();
          seq = up.concat(down);
        } else if (kind === 'anywhere') seq = P.notes.concat(P.notes.slice(0, -1).reverse());
        const where = `string ${M.sn(start.s)}, ${start.f ? `fret ${start.f}` : 'open'}`;
        return {
          t: 'seq', kind, P, seq, show: kind === 'anywhere' ? 'none' : 'start', view: { from: Math.max(0, P.from - 1), to: Math.min(I.frets, P.to + 1) }, win: P,
          prompt: kind === 'pos' ? `${targetName(M, target)}, up through this position from the root on ${where}, ${words(P.notes.length)} notes.`
            : kind === 'posrand' ? `${targetName(M, target)}: start on the marked ${nm(start.midi)} (${where}), go to the top of the position, then back down to it.`
              : `${targetName(M, target)} from the root on ${where}: up the position and back down, nothing shown.`,
        };
      }
    }
    if (kind === 'degall') {
      const ns = M.K.notes;
      for (let k = 0; k < 20; k++) {
        const d = 1 + Math.floor(r() * (ns.length - 1)), pc = ns[d].pc;
        if (prev.some((p) => p.pc === pc)) continue;
        const targets = M.places((m) => mod(m, 12) === pc);
        return { t: 'set', pc, targets, deg: ns[d].degree, prompt: `Every ${ns[d].degree} of ${M.K.name()} (${F(ns[d].sp)}), ${M.span}.`, midis: [...new Set(targets.map((x) => x.midi))] };
      }
    }
    if (kind === 'memory') {
      const pcs = targetPcs(M, 'scale');
      for (let k = 0; k < 30; k++) {
        const s = pick(r, M.byPitch.slice(0, 2)), P = position(M, pcs, M.K.tonicPc, s, { minRoot: 2, maxRoot: 8, width: o.wide ? 7 : undefined });
        if (!P || P.notes.length < Math.min(o.n + 1, 7)) continue;   // trust 2: an octave of the scale is room enough to walk
        let i = Math.floor(r() * Math.max(1, P.notes.length - 4)); const seq = [P.notes[i]];
        while (seq.length < o.n) { const step = pick(r, [1, 1, 1, 2, -1, -1, 2, -2]); i = clamp(i + step, 0, P.notes.length - 1); if (P.notes[i] !== seq[seq.length - 1]) seq.push(P.notes[i]); }
        return { t: 'seq', kind, seq, show: 'look', look: o.look, view: { from: Math.max(0, P.from - 1), to: Math.min(I.frets, P.to + 1) }, win: P, prompt: `Watch the ${words(o.n)} notes, then play them back in order.` };
      }
    }
    if (kind === 'back') {
      const pcs = targetPcs(M, 'scale');
      for (let k = 0; k < 30; k++) {
        const s = pick(r, M.byPitch.slice(0, 2)), P = position(M, pcs, M.K.tonicPc, s, { minRoot: 1, maxRoot: 9 });
        if (!P || P.notes.length < Math.max(4, o.n + 1)) continue;   // trust 2: room for the notes asked, not six on every neck
        let i = Math.floor(r() * (P.notes.length - 2)); const seq = [P.notes[i]];
        while (seq.length < o.n) { const step = pick(r, [1, 1, -1, -1, 2, -2, 3]); i = clamp(i + step, 0, P.notes.length - 1); if (P.notes[i] !== seq[seq.length - 1]) seq.push(P.notes[i]); }
        return { t: 'seq', kind, seq, show: o.first ? 'start' : 'none', any: true, view: { from: 0, to: top }, prompt: `Listen, then play the ${words(o.n)} notes back${o.first ? '. The first is marked.' : `, in ${M.K.name()}.`}`, play: seq.map((x, j) => ({ midi: x.midi, at: j * 0.75, len: 0.7 })) };
      }
    }
    if (kind === 'home') {
      const major = M.third !== 'min', tp = M.K.tonicPc, rel = mod(tp + (major ? 9 : 3), 12);
      const home = r() < 0.5 ? tp : rel, other = home === tp ? rel : tp;
      const pool = M.K.notes.map((n) => n.pc), phrase = [];
      let last = null; for (let j = 0; j < 7; j++) { let p; do { p = pick(r, pool); } while (p === last || (j === 6 && (p === home || p === other))); phrase.push(p); last = p; }
      const nameOf = (pc) => nm(pc + 60);
      return { t: 'choose', kp: 'h', home, choices: shuffle(r, [home, other]).map((pc) => ({ id: pc, label: nameOf(pc) })), want: home,
        prompt: 'Listen: which note is home?', say: `${nameOf(home)}. The bass under the phrase decides it; the notes above never changed.`,
        play: [{ midis: [36 + home, 48 + home], at: 0, len: 7.5, vel: 0.5 }].concat(phrase.map((pc, j) => ({ midi: 60 + mod(pc - 0, 12), at: 0.5 + j * 0.9, len: 0.85 }))) };
    }
    if (kind === 'deg' || kind === 'deg2') {
      const ns = M.K.notes, tp = M.K.tonicPc, set = o.set || ns.map((_, i) => i);
      const lab = (pc) => { const sp = M.K.spell(pc + 60); return sp.degree; };
      // trust 2 (F-059): "the root, the third or the fifth" are the notes on the 1st, 3rd and 5th letters; over five
      // notes the third index is the sixth degree (C major pentatonic offered 1, 3 and 6)
      const pool = o.chroma ? Array.from({ length: 12 }, (_, i) => mod(tp + i, 12))
        : o.letters ? (chordOf(M, o.letters) || o.letters.map((x) => ns.find((n) => n.letterOffset === x)).filter(Boolean)).map((n) => n.pc)
          : set.map((i) => ns[i % ns.length].pc);
      const cad = cadence(M);
      if (kind === 'deg2') {
        const a = pick(r, pool); let b; do { b = pick(r, pool); } while (b === a);
        const ma = 60 + mod(a - tp, 12) + (tp > 5 ? tp - 12 : tp), mb = 60 + mod(b - tp, 12) + (tp > 5 ? tp - 12 : tp);
        return { t: 'choose', kp: 'd', hint: 'or play both notes, in order', seq2: [a, b], choices: pool.map((pc) => ({ id: pc, label: lab(pc) })), prompt: 'Listen: which two degrees, in order?', say: `${lab(a)} then ${lab(b)}: ${nm(a + 60)}, ${nm(b + 60)}.`, play: cad.concat([{ midi: ma, at: 6.5, len: 0.9 }, { midi: mb, at: 7.5, len: 1.2 }]), listen: { seq: [a, b] } };
      }
      const pc = pick(r, pool), m = 60 + mod(pc - tp, 12) + (tp > 5 ? tp - 12 : tp);
      return { t: 'choose', kp: 'd', hint: 'or play the last note', want: pc, choices: pool.map((p) => ({ id: p, label: lab(p) })), prompt: 'Listen: which degree is the last note?', say: `${lab(pc)}: ${nm(pc + 60)} in ${M.K.name()}.`, play: cad.concat([{ midi: m, at: 6.5, len: 1.4 }]), listen: { pc } };
    }
    if (kind === 'iv') {
      const set = (o.set && o.set.length ? o.set : [3, 4, 7, 12]), semis = pick(r, set), down = !!(o.down && r() < 0.5), low = 52 + Math.floor(r() * 10);
      const a = down ? low + semis : low, b = down ? low : low + semis;
      return { t: 'choose', kp: 'iv', hint: o.together ? '' : 'or play the second note', semis, want: semis, a, b, down, together: !!o.together, choices: set.slice().sort((x, y) => x - y).map((x) => ({ id: x, label: IV_NAMES[x] })), prompt: o.together ? 'Listen: which interval sounds?' : `Listen: which interval is this${o.down ? ', up or down' : ''}?`,
        say: `${IV_NAMES[semis]} — ${semis} semitone${semis > 1 ? 's' : ''}${down ? ', going down' : ''}. ${IV_SONG[semis] && !down ? IV_SONG[semis] : ''}`.trim(),
        play: o.together ? [{ midis: [a, b], at: 0, len: 2 }] : [{ midi: a, at: 0, len: 0.9 }, { midi: b, at: 1, len: 1.2 }], listen: o.together ? null : { midi: b } };
    }
    if (kind === 'qual') {
      const set = (o.set && o.set.length >= 2 ? o.set : ['maj', 'min']), q = pick(r, set), root = 48 + Math.floor(r() * 12);
      return { t: 'choose', kp: 'q', want: q, choices: set.map((x) => ({ id: x, label: IV_QUAL[x].name })), prompt: set.length === 2 && set.includes('maj') && set.includes('min') ? 'Listen: major or minor?' : 'Listen: which chord is it?', say: IV_QUAL[q].say, play: [{ midis: IV_QUAL[q].semis.map((x) => root + x), at: 0, len: 2 }] };
    }
    if (kind === 'changes') {
      const prog = pick(r, IV_CHANGES), others = shuffle(r, IV_CHANGES.filter((x) => x !== prog)).slice(0, 2), root = pick(r, IV_CHANGE_KEYS)[0];
      const choices = shuffle(r, [prog, ...others]).map((p) => ({ id: p.n, label: p.n }));
      const q = { t: 'choose', kp: 'ch', want: prog.n, prog, root, choices, prompt: 'Listen: which numbers were those four chords?' };
      const cc = changeChords(q);
      q.say = `${prog.n}. In ${cc.key} that is ${cc.chords.join(', ')}.`;
      q.play = prog.c.map(([e, n], i) => { const s = root + (e > 7 ? e - 12 : e); return { midis: [...IV_QUAL[n].semis.map((x) => s + x), s + 12], at: i * 2, len: 1.9 }; });
      return q;
    }
    return null;
  }
  /** I–IV–V–I in the key (i–iv–V–i when its third is minor), voiced near middle C. */
  function cadence(M) {
    const tp = M.K.tonicPc, base = 48 + (tp > 5 ? tp - 12 : tp), mi = M.third === 'min';
    const ch = (root, q) => [base + root - 12 + 12, ...q.map((x) => base + root + x + 12)];
    const I = mi ? [0, 3, 7] : [0, 4, 7], IV = mi ? [0, 3, 7] : [0, 4, 7], V = [0, 4, 7];
    return [{ midis: ch(0, I), at: 0, len: 1.4 }, { midis: ch(5, IV), at: 1.5, len: 1.4 }, { midis: ch(7, V), at: 3, len: 1.4 }, { midis: ch(0, I), at: 4.5, len: 1.6 }];
  }

  // ---------------------------------------------------------------- running a round
  function startRound() {
    let R;
    try { R = makeRound(); } catch (e) { console.warn('Practice: round failed', e); }
    if (!R || !R.qs.length) {
      // trust 2: say what is missing and offer the nearest key where this level has something, rather than a dead end
      const near = nearestKey();
      be(S.stage, l('p', { class: 'iv-note' }, near ? `This level has nothing to practise in this key on this neck. It does in ${near.name}.` : 'This level has nothing to practise on this neck in any key. Try another level, or change the instrument or the capo.'),
        l('div', { class: 'iv-row' },
          near ? W({ k: 'x3-near', label: `Try ${near.name}`, kind: 'is-primary', onClick: () => api.context.set({ tonic: near.tonic }) }) : null,
          W({ k: 'x3-ctx', label: 'Change key or instrument', kind: 'is-quiet', onClick: () => api.openContext() })));
      return;
    }
    S.R = R; S.fb = null;
    S.run = { stop: () => { clearInterval(S.clockT); S.clockT = 0; clearTimeout(S.lookT); } };
    S.onNote = (ev) => heard(ev.midi);
    drawQ();
  }
  /** The closest key round the circle of fifths in which this level makes a round, or null. */
  function nearestKey() {
    try {
      const ctx = api.context.get(), tp = fe(ctx.tonic, ctx.scale).tonicPc;
      for (const step of [7, 5, 2, 10, 9, 3, 4, 8, 11, 1, 6]) {
        const pc = mod(tp + step, 12), tonic = Je(pc, ctx.scale), c2 = Object.assign({}, ctx, { tonic });
        if (makeRound({ ctx: c2, seed: 1 }).qs.length) return { tonic, name: fe(tonic, ctx.scale).name() };
      }
    } catch (e) {}
    return null;
  }
  const Q = () => S.R && S.R.qs[S.R.i];
  const listening = () => mem.listen.on && Listen.state === 'live' && spec().ear;
  function drawQ() {
    const R = S.R;
    if (!R || !S.stage) return;
    if (R.i >= R.qs.length) return be(S.stage, summary());
    const q = Q(), st = R.st, a = S.fb && S.fb.i === R.i;
    const pips = R.qs.length > 1 ? l('div', { class: 'iv-pr-progress', role: 'progressbar', 'aria-valuemin': 0, 'aria-valuemax': R.qs.length, 'aria-valuenow': R.i, 'aria-label': 'Progress' },
      R.qs.map((_, k) => l('span', { class: `iv-pr-pip${k < R.answers.length ? (R.answers[k].ok ? ' is-ok' : ' is-miss') : ''}${k === R.i ? ' is-now' : ''}` }))) : null;
    let body = null, board = false, prompt = q.prompt;
    if (q.t === 'choose') body = chooser(q, a);
    // app audit v1: a question about a marked note shows the neck with the mark ("Name the note" said "a note is
    // marked" and drew no neck; drawBoard already knew how to draw it)
    if (q.t === 'choose' && q.s != null) board = true;
    if (q.t === 'set') { board = true; prompt = `${q.prompt} ${st.found.length ? `${st.found.length} of ${q.targets.length} found.` : ''}`; body = a ? null : l('div', { class: 'iv-row' }, W({ k: 'pr-done', label: 'I’ve found them all', icon: 'check', onClick: () => { const ok = q.targets.length > 0 && st.found.length === q.targets.length; answer(ok, ok ? `All ${q.targets.length}. Notice the octave shapes that join them.` : `${st.found.length} of ${q.targets.length}. The ones you missed are ringed.`); } })); }
    if (q.t === 'one') board = true;
    if (q.t === 'seq') {
      board = true;
      const looking = q.show === 'look' && !st.shown;
      if (looking && !st.lookStarted) { st.lookStarted = true; clearTimeout(S.lookT); S.lookT = setTimeout(() => { st.shown = true; drawQ(); }, q.look || 4000); setTimeout(() => playSeq(q, true), 300); }
      prompt = looking ? `${q.prompt} Look now…` : `${q.prompt}${st.k ? ` ${st.k} of ${q.seq.length}.` : ''}`;
      body = a ? null : l('div', { class: 'iv-row' },
        q.play ? W({ k: 'pr-hear', label: 'Hear it again', icon: 'ear', onClick: () => playSeq(q) }) : null,
        q.show === 'look' && st.shown ? null : null,
        W({ k: 'pr-showme', label: 'Show me', kind: 'is-quiet', onClick: () => answer(false, `Here it is. Play it once more with the marks, then try the next one without.`, { reveal: true }) }));
      if (q.play && !st.heard) { st.heard = true; setTimeout(() => playSeq(q), 300); }
    }
    if (q.t === 'clock') return drawClock();
    if (q.play && q.t === 'choose' && !st.heard && !a) { st.heard = true; setTimeout(() => playQ(q), 250); }
    const fbx = a ? l('div', { class: `iv-pr-fb ${S.fb.ok ? 'is-ok' : 'is-miss'}`, role: 'status' }, Be(S.fb.ok ? 'check' : 'close'), l('p', null, l('strong', null, S.fb.ok ? 'Yes. ' : 'Not quite. '), S.fb.text)) : null;
    const next = a ? W({ k: 'pr-next', label: R.i === R.qs.length - 1 ? 'See how it went' : 'Next', icon: 'next', kind: 'is-primary', onClick: () => { R.i++; R.st = fresh(); S.fb = null; drawQ(); } }) : null;
    S.boardHost = S.boardHost && S.boardHost.isConnected ? S.boardHost : l('div', { class: 'iv-pr-neck' });
    const ph = listening() && !a ? (q.t === 'choose' ? (q.hint ? `Tap the answer, ${q.hint}.` : null) : 'Play it: the app is listening.') : null;
    // practice fixes v1: be() moves the board's element, and a moved scroller forgets its scroll, so answering a
    // question slid the neck back to the nut and the note you'd just named off the screen. Keep the place.
    const keepX = S.board && S.board.host === S.boardHost && S.board.scroller ? S.board.scroller.scrollLeft : null;
    be(S.stage, l('section', { class: 'iv-pr-q', 'aria-live': 'polite' }, pips, l('p', { class: 'iv-pr-prompt' }, prompt), ph ? l('p', { class: 'iv-x3-playhint' }, ph) : null, board ? S.boardHost : null, body, fbx, l('div', { class: 'iv-row iv-pr-foot' }, next)));
    if (keepX != null && board && S.board.scroller.isConnected) S.board.scroller.scrollLeft = keepX;
    board && requestAnimationFrame(() => drawBoard(q, a));
    a && S.stage.querySelector('[data-k="pr-next"]')?.focus({ preventScroll: true });
  }
  function chooser(q, a) {
    const st = S.R.st;
    // practice fixes v1 (1 Dec 2026): once answered, the right key turns to ink stock (is-on, "what is chosen") and the
    // others stay in place, dimmed by .is-answered. They were disabled, and the cut-paper :disabled rule faded the right
    // answer to half and drew its label in its own background colour, so the answer vanished.
    if (q.notes) return l('div', { class: `iv-pr-notes${a ? ' is-answered' : ''}`, role: 'group', 'aria-label': 'Note names' }, Array.from({ length: 12 }, (_, m) => {
      const right = a && m === q.pc, wrong = a && m === S.fb.pick && !S.fb.ok;
      return l('button', { type: 'button', class: `iv-pr-note${right ? ' is-right is-on' : ''}${wrong ? ' is-wrong' : ''}`, 'aria-disabled': a ? 'true' : null, 'data-k': `pr-note-${m}`, onclick: () => a || answer(m === q.pc, `${S.R.M.nm(q.pc + 60)}. ${hintFor(q)}`, { pick: m }) }, S.R.M.nm(m + 60));
    }));
    if (q.multi) {
      const set = new Set(st.picks), sc = q.sc;
      return l('div', null,
        l('div', { class: `iv-pr-notes${a ? ' is-answered' : ''}` }, Array.from({ length: 12 }, (_, v) => {
          const on = set.has(v);
          return l('button', { type: 'button', 'aria-pressed': String(on), class: `iv-pr-note${on && !a ? ' is-on' : ''}${a && q.want.includes(v) ? ' is-right is-on' : ''}${a && on && !q.want.includes(v) ? ' is-wrong' : ''}`, 'aria-disabled': a ? 'true' : null, 'data-k': `pr-tri-${v}`, onclick: () => { if (a) return; on ? set.delete(v) : set.add(v); st.picks = [...set]; drawQ(); } }, F(sc.spell(v + 60).sp));
        })),
        a ? null : l('div', { class: 'iv-row' }, W({ k: 'pr-check', label: 'Check', icon: 'check', kind: 'is-ink', disabled: set.size !== q.multi, onClick: () => { const ok = q.want.every((x) => set.has(x)) && set.size === q.multi; answer(ok, q.say, { play: [q.want.map((p, i) => 48 + mod(p - q.want[0], 12) + q.want[0] % 12)] }); } })));
    }
    if (q.seq2) {
      return l('div', null,
        l('div', { class: 'iv-row' }, W({ k: 'pr-hear', label: 'Hear it again', icon: 'ear', onClick: () => playQ(q) })),
        l('p', { class: 'iv-note' }, st.picks.length ? `First: ${q.choices.find((c) => c.id === st.picks[0]).label}. Now the second.` : 'Pick the first, then the second.'),
        l('div', { class: `iv-pr-choices${a ? ' is-answered' : ''}` }, q.choices.map((c) => l('button', { type: 'button', class: `iv-btn${a && q.seq2.includes(c.id) ? ' is-right is-ink' : ''}`, 'aria-disabled': a ? 'true' : null, 'data-k': `pr-d-${c.id}`, onclick: () => {
          if (a) return;
          st.picks.push(c.id);
          if (st.picks.length < 2) return drawQ();
          answer(st.picks[0] === q.seq2[0] && st.picks[1] === q.seq2[1], q.say);
        } }, c.label))));
    }
    return l('div', null,
      q.play ? l('div', { class: 'iv-row' }, W({ k: 'pr-hear', label: 'Hear it again', icon: 'ear', onClick: () => playQ(q) })) : null,
      l('div', { class: `iv-pr-choices${a ? ' is-answered' : ''}` }, q.choices.map((c, ci) => l('button', { type: 'button', class: `iv-btn${a && c.id === q.want ? ' is-right is-ink' : ''}${a && c.id === S.fb.pick && !S.fb.ok ? ' is-wrong' : ''}`, 'aria-disabled': a ? 'true' : null, 'data-k': `pr-${q.kp || 'c'}-${q.kp === 'ch' ? ci : String(c.id).replace(/[^a-z0-9]/gi, '')}`, onclick: () => answer(c.id === q.want, q.say, { pick: c.id }) }, c.label))));
  }
  const hintFor = (q) => hintText(S.R.M, q.s, q.f);
  // trust 2 (F-058): count from where the string starts, and name its octave there. The banjo's short string starts at
  // fret 5 (its open G), so fret 10 is five up and its octave is fret 17; with a capo, a string starts at the capo.
  // It counted from the nut on every string: "ten frets from the open G" for fret 10.
  function hintText(M, s, f) {
    const I = M.I, st = M.lo(s), d = f - st, oct = st + 12, n0 = M.nm(M.at(s, st));
    const from = st === 0 ? `the open ${n0}` : st === I.minFret && !((I.starts && I.starts[s]) > I.minFret) ? `the capo (${n0}, fret ${st})` : `the open ${n0} at fret ${st}, where this string starts`;
    if (d === 0) return st === 0 ? 'Open strings are the landmarks everything else is counted from.' : `This string starts here, at fret ${st}: the landmark everything on it is counted from.`;
    if (f === oct) return st === 0 ? 'Fret 12 is the open string an octave higher.' : `Fret ${oct} is this string’s first note an octave higher.`;
    return `Count up ${d} fret${d > 1 ? 's' : ''} from ${from}${d >= 5 && f < oct ? `, or down ${oct - f} from fret ${oct}` : ''}.`;
  }
  function playQ(q) { try { api.audio.playScore(q.play, { tempo: ['deg', 'deg2', 'home'].includes(S.R.kind) ? 96 : 80, owner: 'Practice', label: 'Listen' }); } catch (e) {} }
  function playSeq(q, look) {
    const ev = (q.play || q.seq.map((x, j) => ({ midi: x.midi, at: j * 0.6, len: 0.55 }))).map((x, j) => Object.assign({}, x, { id: q.seq[j] ? `${q.seq[j].s}:${q.seq[j].f}` : null }));
    try {
      api.audio.playScore(ev, { tempo: 80, owner: 'Practice', label: look ? 'Watch' : 'Listen', onStep: look ? (e) => { S.lit = e.id; drawBoard(Q(), false); setTimeout(() => { S.lit = null; S.R && drawBoard(Q(), false); }, 360); } : null });
    } catch (e) {}
  }
  function answer(ok, text, { pick: p, play, reveal } = {}) {
    const R = S.R;
    if (!R || (S.fb && S.fb.i === R.i)) return;
    R.answers[R.i] = { ok, pick: p };
    S.fb = { i: R.i, ok, pick: p, text, reveal: reveal || !ok };
    if (play) try { api.audio.audition(play[0] || play); } catch (e) {}
    ok ? feel('snap', 0.6) : null;
    if (R.i === R.qs.length - 1) finish();
    drawQ();
  }
  function finish() {
    const R = S.R, got = R.answers.filter((x) => x && x.ok).length;
    if (R.again) return;
    record(S.id, S.lv, got, R.qs.length);
    emit({ engine: 'qc', id: S.id, level: S.lv, got, of: R.qs.length });
  }
  // a tap on the neck
  function tap(s, f) {
    const R = S.R, q = Q();
    if (!R || !q) return;
    const m = R.M.at(s, f);
    try { api.audio.audition(m); } catch (e) {}
    if (S.fb && S.fb.i === R.i) return;
    take(q, { s, f, midi: m });
  }
  // a note heard (Listen): find the place it most likely came from
  function heard(midi) {
    const R = S.R, q = Q();
    if (!R || !q || (S.fb && S.fb.i === R.i)) return;
    if (q.t === 'choose') {
      if (q.listen && q.listen.pc != null) return answer(mod(midi, 12) === q.listen.pc, q.notes ? `${R.M.nm(q.pc + 60)}. ${hintFor(q)}` : q.say, { pick: q.notes ? mod(midi, 12) : null });
      if (q.listen && q.listen.midi != null) return answer(midi === q.listen.midi, `${q.say}${midi !== q.listen.midi ? ` You played ${noteName(midi)}.` : ''}`);
      if (q.listen && q.listen.seq) { const st = R.st; st.picks.push(mod(midi, 12)); if (st.picks.length < 2) return drawQ(); return answer(st.picks[0] === q.listen.seq[0] && st.picks[1] === q.listen.seq[1], q.say); }
      return;
    }
    if (q.t === 'set') { const hit = q.targets.filter((x) => x.midi === midi); if (!hit.length) return missAt(null, `That’s ${R.M.nm(midi)}.`); hit.forEach((x) => R.st.found.includes(`${x.s}:${x.f}`) || R.st.found.push(`${x.s}:${x.f}`)); if (q.midis.every((m) => R.st.found.some((k) => q.targets.find((x) => `${x.s}:${x.f}` === k && x.midi === m)))) return answer(true, `Every ${R.M.nm(q.pc + 60)}, ${words(q.midis.length)} octaves of it.`); return drawQ(); }
    if (q.t === 'one') { const t = q.targets.find((x) => x.midi === midi); return t ? take(q, t) : missAt(null, `That’s ${noteName(midi)}.`); }
    if (q.t === 'seq') { const want = q.seq[R.st.k]; const t = want && want.midi === midi ? want : { s: -1, f: -1, midi }; return take(q, t, true); }
    if (q.t === 'clock' && S.clock) { const c = S.clock.cur; if (c && c.targets.some((x) => x.midi === midi)) return clockHit(); }
  }
  function take(q, p, byEar) {
    const R = S.R, st = R.st, key = `${p.s}:${p.f}`;
    if (q.t === 'set') {
      if (mod(p.midi, 12) === q.pc && (q.one == null || p.s === q.one) && !st.found.includes(key)) { st.found.push(key); feel('tick', 0.4); drawQ(); }
      else if (mod(p.midi, 12) !== q.pc) missAt(p, `That’s ${R.M.nm(p.midi)}.`);
      else if (q.one != null && p.s !== q.one) missAt(p, `Stay on string ${R.M.sn(q.one)}.`);
      return;
    }
    if (q.t === 'one') {
      const ok = q.targets.some((x) => x.s === p.s && x.f === p.f) || (byEar && q.want === p.midi);
      if (ok) { st.found = [key]; return answer(true, `${R.M.nm(q.want)}${p.s >= 0 ? ` at string ${R.M.sn(p.s)}, ${p.f ? `fret ${p.f}` : 'open'}` : ''}.${q.want !== q.midi ? ' Same letter, twelve frets apart in sound.' : ''}`); }
      if (p.s === q.s && p.f === q.f) return missAt(p, 'That’s the marked one. Find another.');
      return answer(false, `That’s ${noteName(p.midi)}. ${q.targets.length > 1 ? 'The places are' : 'The place is'} ringed.`);
    }
    if (q.t === 'seq') {
      const want = q.seq[st.k];
      const ok = want && (byEar ? want.midi === p.midi : q.any ? want.midi === p.midi : (want.s === p.s && want.f === p.f) || (want.midi === p.midi && (!q.win || (p.f >= q.win.from - 1 && p.f <= q.win.to + 1))));
      if (ok) {
        st.found.push(p.s >= 0 ? key : `${want.s}:${want.f}`); st.k++; feel('tick', 0.3);
        if (st.k >= q.seq.length) return answer(st.errs === 0, st.errs === 0 ? (q.kind === 'memory' ? 'Every note, in order, from memory.' : q.kind === 'back' ? 'Every note, by ear.' : 'Clean, in order.') : `In order, with ${words(st.errs)} wrong note${st.errs > 1 ? 's' : ''} on the way. Again, slower, until it’s clean.`);
        return drawQ();
      }
      st.errs++;
      return missAt(p.s >= 0 ? p : null, `That’s ${noteName(p.midi)}. ${q.kind === 'posrand' || q.kind === 'anywhere' ? 'Keep to the position.' : 'Try again.'}`);
    }
  }
  function missAt(p, text) {
    const R = S.R;
    R.st.marks = p ? [{ s: p.s, f: p.f }] : [];
    say(text); feel('miss', 0.3);
    S.flash = text; drawQ();
    setTimeout(() => { if (S.R === R) { R.st.marks = []; S.flash = null; drawQ(); } }, 800);
  }
  function drawBoard(q, a) {
    const R = S.R;
    if (!R || !q || !S.boardHost || !S.boardHost.isConnected) return;
    const M = R.M, I = M.I, st = R.st, prefs = api.context.prefs(), notes = [];
    const lab = (m) => (prefs.labels === 'blank' ? '' : M.nm(m));
    const view = q.view || { from: 0, to: M.top };
    if (q.t === 'choose' && q.s != null) notes.push({ id: `${q.s}:${q.f}`, s: q.s, f: q.f, kind: 'note', ring: 'selected', label: a ? M.nm(q.midi) : '?' });
    if (q.t === 'one') notes.push({ id: `${q.s}:${q.f}`, s: q.s, f: q.f, kind: 'tonic', ring: 'selected', label: M.nm(q.midi) });
    if (q.t === 'seq') {
      const looking = q.show === 'look' && !st.shown;
      const show = a && S.fb.reveal ? q.seq : looking ? q.seq : q.show === 'start' ? [q.seq[0]] : [];
      show.forEach((x, j) => notes.push({ id: `${x.s}:${x.f}`, s: x.s, f: x.f, kind: j === 0 ? 'tonic' : 'note', ring: looking && S.lit === `${x.s}:${x.f}` ? 'selected' : undefined, label: looking || (a && S.fb.reveal) ? String(j + 1) : q.show === 'start' && j === 0 ? M.nm(x.midi) : '' }));
    }
    for (const k of st.found) { if (notes.some((n) => n.id === k)) continue; const [s, f] = k.split(':').map(Number); if (s < 0) continue; notes.push({ id: k, s, f, kind: 'note', label: lab(M.at(s, f)) }); }
    if (a && (q.t === 'set' || q.t === 'one')) for (const x of q.targets) if (!st.found.includes(`${x.s}:${x.f}`)) notes.push({ id: `${x.s}:${x.f}`, s: x.s, f: x.f, kind: 'note', ring: 'octave', label: lab(x.midi) });
    const marks = (st.marks || []).map((p) => ({ id: `m${p.s}:${p.f}`, s: p.s, f: p.f, kind: 'miss' }));
    const compact = q.t === 'choose' && innerHeight < 1000 && innerHeight > innerWidth;
    S.boardHost.style.minHeight = compact ? '0' : '';
    const scene = {
      label: 'Practice board', inst: { strings: I.strings, tuning: I.tuning, frets: Math.min(I.frets, Math.max(view.to, 12)), capo: I.capo }, neck: { from: view.from, to: view.to },
      orientation: 'h', leftHanded: R.ctx.hand === 'left', fretNumbers: 'physical', stringNames: I.openSpellings.map((p) => F(p)), notes, regions: q.onString != null ? [{ id: 'lane', s: q.onString, from: view.from, to: view.to, tone: 'cur' }] : q.one != null ? [{ id: 'lane', s: q.one, from: 0, to: M.top, tone: 'cur' }] : [],
      links: [], steps: [], ribbons: [], badges: [], marks, annotations: [], rail: null, isolate: null, activeString: q.onString != null ? q.onString : q.one != null ? q.one : null,
      // app audit v1: naming a marked note keeps the neck compact on a phone, so both rows of answers stay in view
      stringSpacing: innerHeight < 480 && innerWidth > innerHeight ? Math.max(24, Math.min(32, Math.floor((innerHeight - 200) / 6))) : compact ? 30 : undefined,
      describe: (s, f) => `String ${I.strings - s}, ${f ? `fret ${f}` : 'open'}`,
    };
    if (!S.board || S.board.host !== S.boardHost) { S.board = tt(S.boardHost, { onCell: (s, f) => tap(s, f) }); S.board.host = S.boardHost; }
    S.board.update(scene);
    if (!S.board.view || S.board.view.from !== view.from || S.board.view.to !== view.to) { S.board.fitRange(view); S.board.view = view; }
    // app audit v1: the marked note is on screen when the question opens (a phone shows about six of the twelve frets)
    const mk = (q.t === 'choose' || q.t === 'one') && q.s != null ? `${R.i}:${q.s}:${q.f}` : null;
    if (mk && S.board.mark !== mk) {
      const sw = S.board.scroller && S.board.scroller.clientWidth, fw = S.board.fw;
      // sizes not known yet (the board was just attached): try again next frame rather than giving up on this question
      if (!sw || !fw) return void requestAnimationFrame(() => S.R === R && Q() === q && drawBoard(q, a));
      S.board.mark = mk;
      if ((view.to - view.from + 1) * fw > sw) S.board.fitRange(view, { center: Math.max(0, q.f - 0.5), animate: false });
    }
  }
  // ---------------------------------------------------------------- against the clock
  function drawClock() {
    const R = S.R, M = R.M;
    const C = S.clock = S.clock && S.clock.R === R ? S.clock : { R, n: 0, miss: 0, left: 60, running: false, cur: null, r: rnd(Date.now()) };
    const best = (exRec(S.id).L[S.lv] || {}).best;
    const nextQ = () => {
      for (let t = 0; t < 30; t++) {
        const s = Math.floor(C.r() * M.I.strings), pcs = M.K.notes.map((n) => n.pc), pc = pick(C.r, pcs);
        const targets = M.places((m, ss) => ss === s && mod(m, 12) === pc);
        if (targets.length && !(C.cur && C.cur.pc === pc && C.cur.s === s)) return { s, pc, targets };
      }
      return C.cur;
    };
    if (C.running && !C.cur) C.cur = nextQ();
    S.boardHost = S.boardHost && S.boardHost.isConnected ? S.boardHost : l('div', { class: 'iv-pr-neck' });
    const head = l('div', { class: 'iv-x3-clock' }, l('span', { class: 'iv-num' }, String(Math.ceil(C.left))), l('small', null, 's'), l('span', { class: 'iv-x3-clock-n' }, `${C.n} found`), best != null ? l('small', { class: 'iv-x3-clock-b' }, `best ${best}`) : null);
    const prompt = C.running ? `${M.nm(C.cur.pc + 60)} on string ${M.sn(C.cur.s)}` : C.left <= 0 ? `${C.n} in a minute${best != null && C.n > best ? ': a new best' : ''}.` : 'A note and a string: find it, as many as you can in a minute.';
    const go = C.running ? null : W({ k: 'x3-clock-go', label: C.left <= 0 ? 'Again' : 'Start', icon: 'play', kind: 'is-primary', onClick: () => { S.clock = null; const c2 = { R, n: 0, miss: 0, left: 60, running: true, cur: null, r: rnd(Date.now()) }; S.clock = c2; c2.cur = nextQ(); const t0 = performance.now(); clearInterval(S.clockT); S.clockT = setInterval(() => { c2.left = 60 - (performance.now() - t0) / 1000; if (c2.left <= 0) { clearInterval(S.clockT); c2.running = false; c2.left = 0; record(S.id, S.lv, c2.n, 0, { best: c2.n }); emit({ engine: 'qc', id: S.id, level: S.lv, got: c2.n, of: 0 }); } const n = S.stage && S.stage.querySelector('.iv-x3-clock .iv-num'); n && (n.textContent = String(Math.ceil(c2.left))); if (!c2.running) drawClock(); }, 200); drawClock(); } });
    const keepX = S.board && S.board.host === S.boardHost && S.board.scroller ? S.board.scroller.scrollLeft : null;
    be(S.stage, l('section', { class: 'iv-pr-q iv-x3-clockq', 'aria-live': 'polite' }, head, l('p', { class: 'iv-pr-prompt' }, prompt), S.boardHost, l('div', { class: 'iv-row' }, go)));
    S.clockTap = (s, f) => { if (!C.running) return; const m = M.at(s, f); try { api.audio.audition(m); } catch (e) {} if (C.cur && s === C.cur.s && mod(m, 12) === C.cur.pc) clockHit(); else { C.miss++; R.st.marks = [{ s, f }]; drawClockBoard(); setTimeout(() => { R.st.marks = []; drawClockBoard(); }, 500); } };
    if (keepX != null && S.board.scroller.isConnected) S.board.scroller.scrollLeft = keepX;
    requestAnimationFrame(drawClockBoard);
  }
  function clockHit() { const C = S.clock; if (!C || !C.running) return; C.n++; feel('tick', 0.4); C.cur = null; drawClock(); }
  function drawClockBoard() {
    const R = S.R, C = S.clock;
    if (!R || !C || !S.boardHost || !S.boardHost.isConnected) return;
    const M = R.M, I = M.I;
    const scene = { label: 'Practice board', inst: { strings: I.strings, tuning: I.tuning, frets: M.top, capo: I.capo }, neck: { from: 0, to: M.top }, orientation: 'h', leftHanded: R.ctx.hand === 'left', fretNumbers: 'physical', stringNames: I.openSpellings.map((p) => F(p)),
      notes: [], regions: C.cur ? [{ id: 'lane', s: C.cur.s, from: 0, to: M.top, tone: 'cur' }] : [], links: [], steps: [], ribbons: [], badges: [], marks: (R.st.marks || []).map((p) => ({ id: `m${p.s}:${p.f}`, s: p.s, f: p.f, kind: 'miss' })), annotations: [], rail: null, isolate: null, activeString: C.cur ? C.cur.s : null,
      describe: (s, f) => `String ${I.strings - s}, ${f ? `fret ${f}` : 'open'}` };
    if (!S.board || S.board.host !== S.boardHost) { S.board = tt(S.boardHost, { onCell: (s, f) => (S.clockTap ? S.clockTap(s, f) : null) }); S.board.host = S.boardHost; S.board.fitRange({ from: 0, to: M.top }); }
    S.board.update(scene);
  }
  // ---------------------------------------------------------------- the end of a round
  function summary() {
    const R = S.R, ex = REG.byId[S.id], got = R.answers.filter((x) => x && x.ok).length, misses = R.qs.map((q, i) => ({ q, i })).filter(({ i }) => !(R.answers[i] && R.answers[i].ok));
    const nextLv = got / R.qs.length >= 0.85 && S.lv < ex.lv.length ? S.lv + 1 : null;
    return l('section', { class: 'iv-pr-summary' },
      l('p', { class: 'iv-pr-score' }, l('span', { class: 'iv-num' }, String(got)), l('small', null, ` of ${R.qs.length}`)),
      l('p', { class: 'iv-note' }, got === R.qs.length ? (nextLv ? `Every one. Level ${nextLv}, ${ex.lv[nextLv - 1]}, is ready when you are.` : 'Every one. Next time, change the key or the instrument at the top: the same level, new ground.')
        : misses.length === 1 ? 'One to look at again. Going straight back over a miss is the quickest way to fix it.' : `${words(misses.length)[0].toUpperCase()}${words(misses.length).slice(1)} to look at again. Going straight back over the misses is the quickest way to fix them.`),
      l('div', { class: 'iv-row' },
        nextLv ? W({ k: 'x3-next-lv', label: `Level ${nextLv}: ${ex.lv[nextLv - 1]}`, icon: 'next', kind: 'is-primary', onClick: () => setLevel(nextLv) }) : null,
        misses.length ? W({ k: 'pr-misses', label: 'Go over the misses', icon: 'loop', kind: nextLv ? '' : 'is-primary', onClick: () => { const R2 = Object.assign({}, R, { qs: misses.map((x) => x.q), i: 0, answers: [], st: fresh(), again: true }); S.R = R2; S.fb = null; drawQ(); } }) : null,
        W({ k: 'pr-again', label: 'Again', icon: 'loop', kind: misses.length || nextLv ? 'is-quiet' : 'is-primary', onClick: () => { stopEngine(); render(); } })));
  }

  // ==================================================================================================== out
  // what the tests read (dev/tests/practice_home, part two): the answer in hand, the level's spec, play.js's helpers
  window.IVPR3T = {
    // trust 2: a name-the-note question's keys are pr-note-<pc> (it returned pr-c-undefined for them)
    want: () => { const q = Q(); return q && q.t === 'choose' && q.notes ? `pr-note-${q.pc}` : q && q.t === 'choose' && q.kp !== 'ch' ? `pr-${q.kp || 'c'}-${String(q.want).replace(/[^a-z0-9]/gi, '')}` : null; },
    spec: () => (S.id ? spec() : null), record: (got, of) => S.id && record(S.id, S.lv, got, of), px: () => place.pxTest,
    // trust 2: a round for any context and seed, the hint for a place, and the build targets on offer (dev/tests/trust2)
    gen: (id, lv, ctx, seed, target) => { const sp = LV[id] && LV[id][lv - 1]; return sp && sp.qc ? makeRound({ id, spec: sp, ctx: Object.assign({}, api.context.get(), ctx), seed, target, custom: null }) : null; },
    hint: (ctx, s, f) => hintText(model(Object.assign({}, api.context.get(), ctx)), s, f),
    targets: (ctx) => targetsFor(model(Object.assign({}, api.context.get(), ctx))),
  };
  return {
    open, close,
    context() { if (!S.id) return; const sp = spec(); if (sp.qc) { if (!S.R || S.R.i === 0 || S.R.i >= S.R.qs.length) { stopEngine(); render(); } } else if (sp.px) { try { place.pxContext && place.pxContext(); } catch (e) {} } },
    today: openToday, todayPlan, suggested, Listen, LV,
    test: { mem: () => mem, make, model, position, targetPcs, cadence, IV_QUAL, IV_CHANGES, record, S, heard },
  };
};
