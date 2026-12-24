/* Interval · the drum machine (Jam › Build › Drums), loaded on demand.
   app audit v2 (1 Dec 2026): this was __mods["rhythm"] inside the page's band block (dev/src/page/blocks/09-iv-band.js),
   about 90 KB that every first visit carried. It is its own source now (edit it in place) and loads through
   IntervalBand.loadRhythm() when the Drums tab opens. The kit names, notes and icons stay in the page, because the Band
   sheet's kit chooser draws them; this file reads them back from IntervalBand. */
(() => {
'use strict';
const { kitIcon, KIT_ABOUT, KIT_NAME } = window.IntervalBand;
// The drum machine (v2): Interval's step sequencer.
// drum machine v2.1: printed notation (noteheads, accents, ghosts, tremolo slashes), light under the ink.
// drum machine v2.2: printed on lit paper; a sounding hit lights a lamp above its head, as a note does on the neck.
// drum machine v2.3: the symbols are paper cutouts on that paper, lit from behind, with contact shadows. The band's drummer plays whatever beat is written here.
//
// What it is, and why:
//  · Every sound at once, as a drum staff. Each sound is a printed line, cymbals at the top and the kick
//    at the bottom, as in drum notation and drum tab (and as the low strings sit at the bottom of the neck
//    in tab view). The bar wraps at the beat (in 7/8 and friends, at the group) into "systems" the way tab
//    wraps, so steps stay finger-sized on a phone and an odd metre shows its shape.
//  · Hits are printed markers in the neck's own shape language: drums are discs, cymbals are crosses (the
//    x notehead), hand percussion triangles. Size is how hard: a hollow ring is a ghost, a big disc an accent.
//    A pie that is not full plays only sometimes; a run of small marks is a roll; a mark set a touch left
//    or right plays early or late. Swing shows as the off-beats sitting visibly late.
//  · Light follows sound. A mark turns amber when its hit leaves the speakers and fades with the drum's
//    decay; the step being played carries a thin amber column. No glow, no blur: printed ink and a lamp.
//  · Tap writes at the chosen strength (Ghost, Soft, Normal, Accent, like a TR's accent and the old
//    velocity knob), tap again lifts. Tapping a hit with another strength chosen restrikes it at that
//    strength. Drag along a line to paint. Hold a step, or turn on Inspect, for chance, rolls, timing and
//    conditions (every 2nd or 4th time, fill only), after Elektron's trig conditions and parameter locks.
//  · Tap a sound's name for its own loop length (polymeter, after Elektron, the OP-Z and the DrumBrute),
//    Spread hits evenly (Euclidean, after Torso's T-1), move, swap, mute, clear.
//  · The display card holds the beat, the groove library (search, genre, time; tap one and the band plays
//    it), the kit, the time signature and grouping (TR-727: "7/4 is 4/4 plus 3/4"), swing and the bars.
//
// Cost: no canvas, no WebGL. One class change per step, one transform for the "now" column, and lamps that
// are opacity animations on the compositor. An edit repaints the one step it touched.

const ORDER = 'CRBOHQYZLXSTMFKP'.split('');
const NAMES = { C: 'Crash', R: 'Ride', B: 'Bell', O: 'Open hat', H: 'Hi-hat', Q: 'Tambourine', Y: 'Shaker', Z: 'Brush', L: 'Clap', X: 'Side stick', S: 'Snare', T: 'High tom', M: 'Mid tom', F: 'Floor tom', K: 'Kick', P: 'Pedal hat' };
const SHORT = { C: 'Crash', R: 'Ride', B: 'Bell', O: 'Open', H: 'Hat', Q: 'Tamb', Y: 'Shaker', Z: 'Brush', L: 'Clap', X: 'Stick', S: 'Snare', T: 'Tom 1', M: 'Tom 2', F: 'Floor', K: 'Kick', P: 'Pedal' };
// noteheads as drum notation writes them (Percussive Arts Society): drums an oval, cymbals and other metal an x,
// the open hat a circled x, the bell a diamond, the tambourine an x through an oval, a shaker a plus, a brush
// sweep a line. Every head is the same size: size never carries data in Interval (Design Doctrine).
const SHAPE = { C: 'x', R: 'x', B: 'diamond', O: 'ox', H: 'x', P: 'x', K: 'head', S: 'head', T: 'head', M: 'head', F: 'head', Q: 'tamb', Y: 'plus', Z: 'sweep', L: 'x', X: 'x' };
const HEADS = {
  head: '<ellipse rx="4.7" ry="3.5" transform="rotate(-22)"/>',
  x: '<path class="s" d="M-3.4-3.4L3.4 3.4M3.4-3.4L-3.4 3.4"/>',
  ox: '<circle class="s t" r="5"/><path class="s" d="M-2.7-2.7L2.7 2.7M2.7-2.7L-2.7 2.7"/>',
  diamond: '<path d="M0-4.9L4.6 0L0 4.9L-4.6 0Z"/>',
  tamb: '<ellipse class="s t" rx="4.8" ry="3.6" transform="rotate(-22)"/><path class="s t" d="M-2.5-2.5L2.5 2.5M2.5-2.5L-2.5 2.5"/>',
  plus: '<path class="s" d="M0-4.2V4.2M-4.2 0H4.2"/>',
  sweep: '<path class="s w" d="M-5.2 0H5.2"/>',
};
/** A printed hit: the head, an accent wedge above for an accent, brackets for a ghost, tremolo slashes for a roll.
 *  Soft and ghost are printed in lighter ink (lightness is salience in the doctrine's contract). */
function glyph(shape, v, x = {}) {
  const r = x.r > 1 ? x.r : 1, nx = x.n ? Math.sign(x.n) * 2.6 : 0;
  let g = HEADS[shape] || HEADS.head;
  if (v === 4) g += '<path class="s a" d="M-3.3-10.6L2.6-8.6L-3.3-6.6"/>';
  if (v === 1) g += '<path class="s p" d="M-6.8-4.3Q-9 0-6.8 4.3M6.8-4.3Q9 0 6.8 4.3"/>';
  for (let i = 0; i < r - 1; i++) { const y = 1.6 - (r - 2) * 1.25 + i * 2.5; g += `<path class="s a" d="M5.6 ${y.toFixed(2)}l3.1-1.8"/>`; }
  // a flam's grace note (a drag has two): a small slashed head just ahead of the hit, as drum notation writes it
  for (let i = 0; i < (x.fl > 1 ? 2 : x.fl ? 1 : 0); i++) g += `<g transform="translate(-7.9 ${i ? 2.2 : -3.8})"><ellipse rx="2.1" ry="1.55" transform="rotate(-22)"/><path class="s p" d="M-1.5 2.3L2.3-2.5"/></g>`;
  // a tuplet across the beat: its figure in a bracket over the head (an accent's wedge moves aside)
  if (x.t > 1 && TUP_FIG[x.t]) { g += `<path class="s p" d="M-8.6-5.9v-1.7h4.4M8.6-5.9v-1.7h-4.4"/><path class="s p" d="${TUP_FIG[x.t]}"/>`; if (v === 4) g = g.replace('M-3.3-10.6L2.6-8.6L-3.3-6.6', 'M-9.6-3L-5.2-1.5L-9.6 0'); }
  // under the print, the same marks in paper, a little fatter: invisible on the tray, a clean edge over the lamp
  return `<svg class="ivdr-g${v <= 2 ? ' is-light' : ''}${v === 1 ? ' is-ghost' : ''}" viewBox="-10 -10 20 20" aria-hidden="true"><g${nx ? ` transform="translate(${nx} 0)"` : ''}><g class="ko">${g}</g>${g}</g></svg>`;
}
const FAMILIES = [['Drums', 'KSTMFX'], ['Cymbals', 'HOPRBC'], ['Hands', 'LQYZ']];
const LV = { '.': 0, g: 1, o: 2, x: 3, X: 4 };
const CH = '.goxX';
const LEVEL = ['Off', 'Ghost', 'Soft', 'Normal', 'Accent'];
const VELS = [0, 0.32, 0.55, 0.76, 0.95];
// how long each drum's lamp lingers (its sound's decay, roughly)
const DECAY = { K: 0.3, S: 0.27, X: 0.16, L: 0.24, H: 0.1, P: 0.1, O: 0.42, R: 0.4, B: 0.34, C: 0.95, T: 0.32, M: 0.32, F: 0.36, Q: 0.14, Y: 0.12, Z: 0.55 };
// the lanes that keep time: when a bar grows, they carry on into the new steps
const KEEPERS = 'HOPRBYQZ';
const CHANCES = [100, 75, 50, 25];
const NUDGE = 20; // early / late, in % of a step
const SWINGS = [{ v: 0, label: 'Straight' }, { v: 0.24, label: 'Light' }, { v: 0.48, label: 'Medium' }, { v: 0.72, label: 'Heavy' }, { v: 1, label: 'Triplet' }];
// rhythm engine v1 (sequencer depth, 5 Dec 2026): a beat runs to 16
// bars, a hit can carry a flam, a drag or a tuplet across its beat, the whole beat can be transformed, a spread stays a
// rule that can still be turned under your edits, and the card reads the groove's density and syncopation.
const MAX_BARS = 16;
// a tuplet's figure, drawn (the lit paper prints paths, not type)
const TUP_FIG = {
  3: 'M-1.5-9.9h3l-1.8 2c1.4-.1 2.1.6 2.1 1.5 0 1-.8 1.6-1.9 1.6-.8 0-1.3-.3-1.7-.8',
  5: 'M1.5-9.9h-2.8l-.3 2.2c1.7-.6 3.3.1 3.3 1.5 0 1.1-.9 1.7-1.9 1.7-.8 0-1.4-.3-1.7-.8',
  6: 'M1.3-9.7c-1.9-.6-3.1.9-3.1 2.9 0 1.2.8 2.1 1.8 2.1s1.8-.7 1.8-1.6-.7-1.6-1.7-1.6c-.9 0-1.6.5-1.9 1.3',
};
// the metres on offer, in the order a player meets them
const METER_ORDER = ['4/4', '3/4', '2/4', '6/8', '12/8', '5/4', '6/4', '7/4', '5/8', '7/8', '8/8', '9/8', '10/8', '11/8', '13/8', '15/8'];
// ways to count a bar: groups of the metre's beats (eighths in x/8, quarters in x/4)
const GROUPINGS = {
  '5/4': [[3, 2], [2, 3]],
  '6/4': [[3, 3], [2, 2, 2]],
  '7/4': [[4, 3], [3, 4], [2, 2, 3]],
  '5/8': [[3, 2], [2, 3]],
  '7/8': [[2, 2, 3], [3, 2, 2], [2, 3, 2]],
  '8/8': [[3, 3, 2], [3, 2, 3], [2, 3, 3], [2, 2, 2, 2]],
  '9/8': [[2, 2, 2, 3], [3, 3, 3], [3, 2, 2, 2], [2, 3, 2, 2]],
  '10/8': [[3, 3, 2, 2], [2, 2, 3, 3], [3, 2, 3, 2], [2, 3, 2, 3], [3, 2, 2, 3]],
  '11/8': [[3, 3, 3, 2], [2, 2, 3, 2, 2], [3, 3, 2, 3], [2, 3, 3, 3]],
  '13/8': [[3, 3, 3, 2, 2], [2, 2, 3, 3, 3], [3, 2, 3, 2, 3], [2, 2, 2, 3, 2, 2]],
  '15/8': [[3, 3, 3, 2, 2, 2], [2, 2, 2, 3, 3, 3], [3, 3, 3, 3, 3], [2, 2, 2, 2, 3, 2, 2], [4, 4, 4, 3]],
};
const STEPS_OF = { '4/4': 16, '3/4': 12, '2/4': 8, '6/4': 24, '6/8': 12, '12/8': 12, '5/4': 20, '7/4': 28, '5/8': 10, '7/8': 14, '8/8': 16, '9/8': 18, '10/8': 20, '11/8': 22, '13/8': 26, '15/8': 30 };

const clone = (o) => JSON.parse(JSON.stringify(o));
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const mk = (tag, cls, attrs) => { const e = document.createElement(tag); if (cls) e.className = cls; if (attrs) for (const k in attrs) if (attrs[k] != null) e.setAttribute(k, attrs[k]); return e; };
const svgNS = 'http://www.w3.org/2000/svg';
/** n hits spread as evenly as they go over `len` steps, starting `rot` steps late (Bjorklund's rhythms). */
function euclid(n, len, rot = 0) {
  const out = [];
  for (let i = 0; i < len; i++) {
    const j = (((i - rot) % len) + len) % len;
    out.push(n > 0 && (j === 0 || Math.floor((j * n) / len) !== Math.floor(((j - 1) * n) / len)));
  }
  return out;
}
const groupText = (g) => (g && g.length > 1 ? g.join('+') : '');
const norm = (s) => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9/+ ]+/g, ' ');

function mountRhythm(host, o) {
  ensureDrumStyles();
  const IB = window.IntervalBand;
  const { l, W, Ne, be } = o.ui;
  const fine = typeof matchMedia === 'function' && matchMedia('(pointer: fine)').matches;
  const S = {
    beat: null, id: null, forked: null, key: '',
    steps: 16, sub: 4, beats: 4, meter: '4/4', groups: null,
    page: 0, write: 3, inspect: false, sel: null, pop: null, view: 'grid', undo: [], renaming: false,
    now: -1, lastGs: -1, nowBar: -1, visible: true, hidden: false, spread: null, sig: '', held: 0,
    lib: { q: '', genre: null, meter: null },
  };
  let tips = {};
  try { tips = JSON.parse(IntervalStore.get('interval.drums.tips') || '{}') || {}; } catch {}
  const tip = (k) => { if (tips[k]) return; tips[k] = 1; try { IntervalStore.set('interval.drums.tips', JSON.stringify(tips)); } catch {} paintHint(); };

  // ── nodes ──
  const root = mk('div', 'ivdr', { role: 'group', 'aria-label': 'Pocket Grid drum machine' });
  const card = mk('div', 'ivdr-card');
  const barsRow = mk('div', 'ivdr-barsrow', { role: 'group', 'aria-label': 'Bars' });
  const staff = mk('div', 'ivdr-staff', { role: 'grid', 'aria-label': 'Drum staff' });
  const addRow = mk('div', 'ivdr-addrow');
  const lib = mk('div', 'ivdr-lib', { hidden: '' });
  const ctl = mk('div', 'ivdr-ctl', { role: 'toolbar', 'aria-label': 'Drum machine controls' });
  const hint = mk('p', 'ivdr-hint');
  const pop = mk('div', 'ivdr-pop', { hidden: '', role: 'dialog' });
  root.append(card, barsRow, staff, addRow, lib, ctl, hint, pop);
  host.appendChild(root);

  // ── the beat ──
  const spec = () => {
    const sp = o.spec();
    const st = IB.STYLES[sp.style] || IB.STYLES.pop;
    const meter = st.meters.includes(sp.meter) || (IB.METERS && IB.METERS[sp.meter]) ? sp.meter : st.meters[0];
    return { ...sp, st, meter };
  };
  const bars = () => S.beat.bars || 1;
  const total = () => bars() * S.steps;
  const lanesOf = () => {
    const have = Object.keys(S.beat.lanes || {});
    return [...ORDER.filter((k) => have.includes(k)), ...have.filter((k) => !ORDER.includes(k))];
  };
  const lenOf = (k) => clamp((S.beat.lanes[k] && S.beat.lanes[k].len) || total(), 1, total());
  const row = (k) => { const r = S.beat.lanes[k]; r.s = (r.s || '').padEnd(total(), '.').slice(0, total()); return r; };
  const lvl = (k, c) => LV[((S.beat.lanes[k] && S.beat.lanes[k].s) || '')[c]] || 0;
  const extOf = (k, c) => (S.beat.ext || {})[k + ':' + c] || null;
  const meterInfo = () => (IB.METERS && IB.METERS[S.meter]) || { beats: S.beats, unit: 'quarter' };
  const groupsOf = () => {
    const g = S.groups || meterInfo().groups || null;
    return g && g.reduce((a, b) => a + b, 0) === S.beats ? g : null;
  };
  const libEntry = () => (S.beat && S.beat.from && (IB.RHYTHMS || []).find((r) => r.id === S.beat.from)) || null;
  const name = () => (S.id ? S.beat.name || 'Untitled beat' : `${spec().st.name} groove`);
  // where a written step sits in the loop: a lane shorter than the beat repeats its own steps
  const src = (k, c) => c % lenOf(k);
  const isBassActive = () => {
    try {
      const cur = window.IntervalInstruments && window.IntervalInstruments.current && window.IntervalInstruments.current();
      return !!(cur && cur.family === 'bass');
    } catch { return false; }
  };
  const hasKickAt = (stepInBar) => {
    if (!S.beat || !S.beat.lanes || !S.beat.lanes.K || S.beat.lanes.K.mute) return false;
    const c = S.page * S.steps + stepInBar;
    return lvl('K', src('K', c)) > 0;
  };
  const kickBeatsText = () => {
    if (!S.beat || !S.beat.lanes || !S.beat.lanes.K || S.beat.lanes.K.mute) return 'none';
    const hits = [];
    for (let j = 0; j < S.steps; j++) {
      if (!hasKickAt(j)) continue;
      const b = Math.floor(j / S.sub) + 1, rem = j % S.sub;
      hits.push(rem === 0 ? String(b) : (S.sub === 4 && rem === 2) || S.sub === 2 ? `${b}&` : `${b}.${rem + 1}`);
    }
    return hits.length ? hits.slice(0, 6).join(' · ') + (hits.length > 6 ? ' …' : '') : 'none';
  };

  function load() {
    const sp = spec();
    const g = IB.gridFor(sp.style, sp.meter);
    const id = IB.prefs.beatId && IB.prefs.beats[IB.prefs.beatId] ? IB.prefs.beatId : null;
    S.groups = (o.groups && o.groups()) || null;
    const srcBeat = id ? clone(IB.prefs.beats[id]) : IB.styleBeat(sp.style, sp.meter, sp.energy, S.groups);
    S.beat = IB.fitBeat(srcBeat, g.steps);
    S.beat.lanes = S.beat.lanes || {};
    S.beat.ext = S.beat.ext || {};
    if (!Object.keys(S.beat.lanes).length) S.beat.lanes = { H: { s: '' }, S: { s: '' }, K: { s: '' } };
    S.id = id; S.steps = g.steps; S.sub = g.sub; S.beats = g.beats; S.meter = sp.meter;
    if (S.page >= bars()) S.page = 0;
    if (S.sel && (S.sel.c >= total() || !S.beat.lanes[S.sel.k])) S.sel = null;
    S.key = keyNow();
  }
  const keyNow = () => { const sp = spec(); return [sp.style, sp.meter, sp.energy, IB.prefs.beatId, IB.prefs.beatId ? JSON.stringify(IB.prefs.beats[IB.prefs.beatId] || '') : '', (o.groups && groupText(o.groups())) || ''].join('|'); };

  // ── edits: one undo step per gesture; editing the style's groove makes it yours first ──
  let gesture = null, liveT = 0;
  function edit(fn) {
    const before = S.id;
    const first = !gesture || !gesture.saved;
    if (first) {
      S.undo.push(JSON.stringify({ id: S.id, beat: S.beat, forked: S.forked }));
      if (S.undo.length > 80) S.undo.shift();
      if (gesture) gesture.saved = true;
    }
    if (!S.id) fork();
    // keep the work v1 (4 Dec 2026): a beat written on one grid and shown on another (a style that counts eighths or
    // triplets) is a fitted copy, and a coarser grid cannot hold every hit. Editing the copy used to save it over
    // the beat as written. Now the first edit makes the copy a beat of its own, named for its grid; the written
    // beat stays in Yours, untouched.
    else if (IB.beatOrigin && IB.beatOrigin(S.beat) !== S.beat) {
      const was = S.beat.name || 'Untitled beat';
      delete S.beat.keep;
      fork(`${was} (${S.sub === 2 ? 'eighths' : S.sub === 3 ? 'triplets' : S.sub === 4 ? 'sixteenths' : `${S.steps} steps`})`);
    }
    fn(S.beat);
    persist();
    if (first) o.onEdit?.();
    o.onPattern?.();
    paintCard();
    paintCtl();
  }
  function uniqueName(base) {
    const names = new Set(Object.values(IB.prefs.beats).map((b) => b.name));
    if (!names.has(base)) return base;
    for (let i = 2; ; i++) if (!names.has(`${base} ${i}`)) return `${base} ${i}`;
  }
  function fork(base) {
    const id = 'b' + Date.now().toString(36) + Math.floor(Math.random() * 36 * 36).toString(36);
    const from = S.beat && S.beat.name;
    S.id = id; S.forked = id;
    S.beat.name = uniqueName(base || (from && !/ groove$/.test(from) ? `${from} (mine)` : `My ${spec().st.name.toLowerCase()} beat`));
    o.announce && o.announce(`Your own beat now: ${S.beat.name}`);
  }
  function persist() {
    S.beat.meter = S.meter;
    // The selection reads the saved library. Write a newly forked beat
    // first so its very first hit is available to the transport.
    const selecting = IB.prefs.beatId !== S.id;
    IB.saveBeat(S.id, S.beat, !selecting);
    if (selecting) IB.useBeat(S.id);
    S.key = keyNow();
    if (o.live()) { clearTimeout(liveT); liveT = setTimeout(() => o.live() && IB.updateLoop({writeEdit:{}}), 30); }
  }
  function undo() {
    const u = S.undo.pop();
    if (!u) return;
    const was = S.id;
    const x = JSON.parse(u);
    if (was && was === S.forked && x.id !== was) IB.deleteBeat(was);   // undoing the edit that made a copy takes the copy away
    S.id = x.id; S.beat = x.beat; S.forked = x.forked;
    if (S.id) IB.saveBeat(S.id, S.beat);
    IB.useBeat(S.id);
    o.onPattern?.();
    if (o.live()) IB.updateLoop({writeEdit:{}});
    o.announce && o.announce('Undone');
    load();
    full(true);
  }

  // ── step edits ──
  function setLvl(k, c, v) {
    const r = row(k);
    r.s = r.s.slice(0, c) + CH[v] + r.s.slice(c + 1);
    if (!v) delete S.beat.ext[k + ':' + c];
  }
  function setExt(k, c, patch) {
    const key = k + ':' + c;
    const x = { ...(S.beat.ext[key] || {}), ...patch };
    for (const f of Object.keys(x)) if (x[f] == null || (f === 'c' && x[f] >= 100) || (f === 'r' && x[f] <= 1) || (f === 'n' && !x[f]) || (f === 'e' && x[f] <= 1) || (f === 'fl' && !x[f]) || (f === 't' && x[f] <= 1)) delete x[f];
    if (Object.keys(x).length) S.beat.ext[key] = x; else delete S.beat.ext[key];
  }
  // a lane shorter than the beat shows its repeats, so an edit repaints the whole line
  function repaint(k, c) {
    if (lenOf(k) < total()) paintLane(k); else paintStep(k, c);
    if (k === 'K') { paintKickLock(); paintCard(); }
  }
  function place(k, c, v) { edit(() => setLvl(k, c, v)); repaint(k, c); paintThumbs(); }
  function remove(k, c) { edit(() => setLvl(k, c, 0)); repaint(k, c); paintThumbs(); }

  // ── sound and light (light waits for sound: a lamp comes on when its hit leaves the speakers) ──
  const latency = () => { try { return (window.IntervalFeel && window.IntervalFeel.audioLatency && window.IntervalFeel.audioLatency(IB.transport.ctx)) || 0; } catch { return 0; } };
  const later = (ms, fn) => (ms > 4 ? setTimeout(fn, ms) : fn());
  const feel = (kind, v) => { try { window.IntervalFeel && window.IntervalFeel.haptic && window.IntervalFeel.haptic(kind, v); } catch {} };
  function lamp(el, v, d) {
    if (!el || !el.animate) return;
    if (el._a) el._a.cancel();
    // Bloom (Design Doctrine): light under the ink, on at the sound's attack, falling away with the drum's own
    // decay; a harder hit is brighter and rings longer. The printed head never changes colour.
    el._a = el.animate([{ opacity: clamp(v, 0.5, 1), offset: 0 }, { opacity: 0, offset: 1 }], { duration: Math.max(170, d * 1900 * clamp(v, 0.6, 1.1)), easing: 'cubic-bezier(.15,.55,.35,1)' });
  }
  function flash(k, c, v) {
    const cell = cellAt(k, c);
    // on lit paper: the neck's lamp, above the printed head, with the drum's own envelope
    if (staff.classList.contains('ivl-lit')) {
      if (!cell) return;
      const d = DECAY[k] || 0.3, L2 = window.IntervalLight;
      if (L2 && L2.drums && L2.drums(staff, [{ id: `${k}:${cell.dataset.c}`, amp: clamp(v * 1.25 - 0.35, 0.3, 1), tau: clamp(d * (0.75 + 0.35 * v), 0.07, 1.2) }])) return;
    }
    const lt = cell && cell.firstChild && cell.firstChild.classList && cell.firstChild.classList.contains('ivdr-lt') ? cell.firstChild : null;
    if (lt) lamp(lt, v, DECAY[k] || 0.3);
    const led = ledEls[k];
    if (led) for (const x of led) lamp(x, v, (DECAY[k] || 0.3) * 0.9);
  }
  function hear(k, v, c) {
    if (o.live()) return; // the band is playing: it will sound it, and the lamp follows
    IB.hit(k, VELS[v] || 0.76);
    later(latency() * 1000, () => flash(k, c, 0.55 + 0.11 * v));
  }

  // ── layout: systems break at the beat (or the group), never inside one ──
  function blocks() {
    const m = meterInfo(), g = groupsOf();
    if (m.unit === 'eighth' && g) return g.map((n) => ({ n: n * S.sub, grp: true }));
    const out = Array.from({ length: S.beats }, () => ({ n: S.sub, grp: false }));
    if (g) { let at = 0; for (const n of g) { if (out[at]) out[at].grp = true; at += n; } } else out[0].grp = true;
    return out;
  }
  let L = null;
  function plan() {
    const cs = getComputedStyle(staff);
    const w = Math.max(240, (staff.clientWidth || host.clientWidth || 360) - (parseFloat(cs.paddingLeft) || 0) - (parseFloat(cs.paddingRight) || 0));
    const wide = o.embedded && w >= 720;
    const lw = wide ? Math.max(106, labelWidth(w)) : labelWidth(w);
    const avail = w - lw - 1;
    const minCell = fine ? 28 : 34, maxCell = fine ? 46 : 56;
    const maxCols = Math.max(S.sub, Math.floor(avail / minCell));
    const bl = blocks();
    const pack = (lim) => {
      const out = [];
      let cur = null, at = 0;
      for (const b of bl) {
        if (!cur || cur.n + b.n > lim) { cur = { start: at, n: 0, blocks: [] }; out.push(cur); }
        cur.blocks.push({ start: at, n: b.n, grp: b.grp });
        cur.n += b.n; at += b.n;
      }
      return out;
    };
    // as few systems as fit, then as even as they go (12/8 wraps 6 + 6, not 9 + 3)
    let sys = pack(maxCols);
    for (let lim = Math.max(...bl.map((b) => b.n)); lim < maxCols; lim++) { const t = pack(lim); if (t.length <= sys.length) { sys = t; break; } }
    const cols = Math.max(...sys.map((s) => s.n));
    const cw = wide ? avail / cols : Math.min(maxCell, Math.floor(avail / cols));
    const rh = wide ? clamp(Math.round(w / 31), 34, 44) :
      fine ? clamp(Math.round(cw * 0.8), 26, 34) : clamp(Math.round(cw * 0.86), 34, 44);
    return { w, lw, cw, rh, sys, cols };
  }
  let measureCtx = null;
  function labelWidth(w) {
    let tw = 40;
    try {
      measureCtx = measureCtx || document.createElement('canvas').getContext('2d');
      const probe = root.querySelector('.ivdr-labt'), cs = getComputedStyle(probe || root);
      measureCtx.font = `${cs.fontWeight || 550} ${probe ? cs.fontSize : '14px'} ${cs.fontFamily}`;
      tw = Math.max(...lanesOf().map((k) => measureCtx.measureText(SHORT[k] || k).width));
    } catch {}
    // lamp 8 + gap 7 + padding 8 + a hair
    return clamp(Math.ceil(tw + 30), 52, w < 500 ? 82 : 100);
  }
  // Read the same subdivisions over a beat and its written fill.
  function countOf(c) {
    if (o.embedded && IB.mods?.arranger?.stepCount) {
      const i = c % S.sub;
      return { t: IB.mods.arranger.stepCount(c, S.sub), k: !i ? 'b' : i === S.sub / 2 ? 'h' : 'd' };
    }
    const m = meterInfo();
    if (m.unit === 'eighth') {
      if (S.sub === 2) return c % 2 === 0 ? { t: String(c / 2 + 1), k: 'b' } : { t: '·', k: 'd' };
      return c % S.sub === 0 ? { t: String(c / S.sub + 1), k: 'b' } : { t: '·', k: 'd' };
    }
    const b = Math.floor(c / S.sub), i = c % S.sub;
    if (i === 0) return { t: String(b + 1), k: 'b' };
    if (S.sub === 4 && i === 2) return { t: '&', k: 'h' };
    if (S.sub === 2) return { t: '&', k: 'h' };
    return { t: '·', k: 'd' };
  }
  const groupStarts = () => { const s = new Set([0]); let at = 0; for (const b of blocks()) { if (b.grp) s.add(at); at += b.n; } return s; };

  // ── the staff ──
  let cells = {}, ledEls = {}, sysEls = [], nowEls = [];
  const cellAt = (k, c) => { const p = Math.floor(c / S.steps); return p === S.page && cells[k] ? cells[k][c % S.steps] : null; };
  const sig = () => [S.steps, S.sub, S.beats, S.meter, groupText(groupsOf()), lanesOf().join(''), Math.round((staff.clientWidth || 0) / 8)].join('|');
  function buildStaff() {
    L = plan();
    S.sig = sig();
    cells = {}; ledEls = {}; sysEls = []; nowEls = [];
    staff.style.setProperty('--lw', `${L.lw}px`);
    staff.style.setProperty('--cw', `${L.cw}px`);
    staff.style.setProperty('--rh', `${L.rh}px`);
    const lanes = lanesOf();
    const gs = groupStarts();
    const blockIndex = new Map();
    L.sys.forEach((sy) => sy.blocks.forEach((b) => blockIndex.set(b.start, blockIndex.size)));
    const frag = document.createDocumentFragment();
    L.sys.forEach((sy, si) => {
      const sys = mk('div', 'ivdr-sys', { role: 'rowgroup', 'aria-label': `Beats ${countOf(sy.start).t} to ${countOf(sy.start + sy.n - 1).t}` });
      sys.style.setProperty('--n', sy.n);
      sys.style.setProperty('--lanes', lanes.length);
      // beat bands behind the lines, every other block tinted, a rule at each block and group
      const bands = mk('div', 'ivdr-bands', { 'aria-hidden': 'true' });
      for (const b of sy.blocks) {
        // every other beat is tinted (in x/8, every other group), and a rule starts each group
        const band = mk('i', `ivdr-band${blockIndex.get(b.start) % 2 ? ' is-alt' : ''}${gs.has(b.start) ? ' is-grp' : ''}`);
        band.style.left = `calc(var(--lw) + ${(b.start - sy.start)} * var(--cw))`;
        band.style.width = `calc(${b.n} * var(--cw))`;
        bands.appendChild(band);
      }
      sys.appendChild(bands);
      // the count
      const ruler = mk('div', 'ivdr-ruler', { role: 'row', 'aria-hidden': 'true' });
      ruler.appendChild(mk('span', 'ivdr-rl0'));
      for (let j = 0; j < sy.n; j++) { const c = sy.start + j, ct = countOf(c), e = mk('span', `ivdr-ct is-${ct.k}${gs.has(c) ? ' is-grp' : ''}`); e.textContent = ct.t; e.dataset.c = c; ruler.appendChild(e); }
      sys.appendChild(ruler);
      for (const k of lanes) {
        const lane = mk('div', 'ivdr-lane', { role: 'row', 'data-l': k });
        const lab = mk('button', 'ivdr-lab', { type: 'button', 'data-k': `ivdr-lab-${k}`, 'data-l': k, 'aria-haspopup': 'dialog', title: `${NAMES[k]}: loop length, spread, mute` });
        const led = mk('i', 'ivdr-led', { 'aria-hidden': 'true' });
        led.appendChild(mk('b'));
        lab.append(led, mk('span', 'ivdr-labt'));
        lab.lastChild.textContent = SHORT[k] || k;
        (ledEls[k] = ledEls[k] || []).push(led.firstChild);
        lane.appendChild(lab);
        cells[k] = cells[k] || [];
        for (let j = 0; j < sy.n; j++) {
          const c = sy.start + j;
          const b = mk('button', `ivdr-cell${gs.has(c) ? ' is-grp' : ''}${c % S.sub === 0 ? ' is-beat' : ''}`, { type: 'button', role: 'gridcell', tabindex: '-1', 'data-l': k, 'data-c': c });
          cells[k][c] = b;
          lane.appendChild(b);
        }
        sys.appendChild(lane);
      }
      const now = mk('i', 'ivdr-now', { 'aria-hidden': 'true' });
      nowEls.push(now);
      sys.appendChild(now);
      sysEls.push(sys);
      frag.appendChild(sys);
    });
    staff.replaceChildren(frag);
    S.now = -1;
    paintStaff();
    focusable();
    reanchor();
  }
  // a step's printed mark: notehead by instrument, accent / plain / light / bracketed by how hard, slashes for a
  // roll, set a touch left or right when early or late; chance and conditions are written under it
  function paintStep(k, c) {
    const b = cellAt(k, c);
    if (!b) return;
    const lane = S.beat.lanes[k] || {};
    const len = lenOf(k), sc = c % len, echo = c >= len;
    const v = lvl(k, sc), x = extOf(k, sc) || {};
    const sel = S.sel && S.sel.k === k && S.sel.c === sc;
    b.classList.toggle('is-sel', !!sel);
    b.classList.toggle('is-echo', echo);
    b.classList.toggle('is-end', len < total() && c === len - 1);
    b.dataset.v = v;
    // a tuplet on the beat's first step stands in place of the rest of the beat: those steps print faint
    const lead = sc - (sc % S.sub), tx = lead !== sc && lvl(k, lead) ? extOf(k, lead) : null;
    b.classList.toggle('is-cov', !!(tx && tx.t > 1));
    const label = `${NAMES[k]}, ${stepWhere(c)}: ${v ? LEVEL[v] : 'empty'}${echo ? ` (repeats step ${sc + 1})` : ''}${x.c && x.c < 100 ? `, ${x.c}%` : ''}${x.r > 1 ? `, ${x.r} hits` : ''}${x.t > 1 ? `, ${x.t} across the beat` : ''}${x.fl ? (x.fl > 1 ? ', drag' : ', flam') : ''}`;
    b.setAttribute('role', 'gridcell');
    b.setAttribute('aria-pressed', String(v > 0));
    b.setAttribute('aria-label', label);
    if (!v) { if (b.firstChild) { b.replaceChildren(); b._html = ''; } return; }
    const reps = x.r > 1 ? x.r : 1;
    let html = '<i class="ivdr-lt" aria-hidden="true"></i>' + glyph(SHAPE[k] || 'head', v, x);
    const tags = [x.c && x.c < 100 ? `${x.c}%` : '', x.e === 2 ? '2nd' : x.e === 4 ? '4th' : x.f === 'fill' ? 'fill' : x.f === 'nofill' ? 'no fill' : ''].filter(Boolean);
    if (tags.length) html += `<em class="ivdr-tag">${tags.join(' ')}</em>`;
    if (b._html !== html) { b.innerHTML = html; b._html = html; }
    b.dataset.r = reps;
    if (lane.mute) b.dataset.m = '1'; else delete b.dataset.m;
  }
  function paintLane(k) { if (!cells[k]) return; for (let j = 0; j < S.steps; j++) paintStep(k, S.page * S.steps + j); }
  function paintKickLock() {
    const bassOn = isBassActive();
    root.classList.toggle('is-bass-kicklock', bassOn);
    for (const ct of staff.querySelectorAll('.ivdr-ct[data-c]')) {
      ct.classList.toggle('is-kicklock', bassOn && hasKickAt(+ct.dataset.c));
    }
    for (const cell of staff.querySelectorAll('.ivdr-cell[data-c]')) {
      const kl = bassOn && hasKickAt(+cell.dataset.c);
      cell.classList.toggle('is-kicklock', kl);
      if (kl) cell.dataset.kl = '1'; else delete cell.dataset.kl;
    }
  }
  function paintStaff() {
    for (const k of lanesOf()) {
      paintLane(k);
      const muted = !!S.beat.lanes[k].mute;
      for (const lab of staff.querySelectorAll(`.ivdr-lab[data-l="${k}"]`)) { lab.classList.toggle('is-muted', muted); lab.setAttribute('aria-pressed', String(muted)); lab.setAttribute('aria-label', `${NAMES[k]}${muted ? ', muted' : ''}${lenOf(k) < total() ? `, loops every ${lenOf(k)} steps` : ''}`); }
    }
    paintKickLock();
    paintSwing();
  }
  function stepWhere(c) {
    const T = S.steps, bar = Math.floor(c / T), st = c % T, ct = countOf(st);
    const m = meterInfo();
    const beat = m.unit === 'eighth' ? Math.floor(st / S.sub) + 1 : Math.floor(st / S.sub) + 1;
    const part = ct.k === 'b' ? `beat ${beat}` : ct.k === 'h' ? `the & of ${beat}` : `beat ${beat}, step ${(st % S.sub) + 1}`;
    return bars() > 1 ? `bar ${bar + 1}, ${part}` : part;
  }
  // swing is shown, not described: the off-beats sit visibly late
  function paintSwing() {
    const sw = o.swing ? o.swing() || 0 : 0;
    staff.style.setProperty('--swing', String(S.sub === 4 ? sw : 0));
    for (const k in cells) for (let j = 0; j < S.steps; j++) { const b = cells[k][j]; if (b) b.classList.toggle('is-off8', S.sub === 4 && j % 4 === 2); }
    try { staff.dispatchEvent(new Event('fw-moved')); } catch {} // the heads moved: the lit paper reprints them
  }
  function setNow(c) {
    if (c === S.now) return;
    S.now = c;
    if (!L) return;
    if (o.embedded) {
      staff.querySelector(".ivdr-ct.is-current")?.classList.remove("is-current");
      if (c>=0) staff.querySelector(`.ivdr-ct[data-c="${c}"]`)?.classList.add("is-current");
    }
    let hit = -1;
    if (c >= 0) for (let i = 0; i < L.sys.length; i++) { const sy = L.sys[i]; if (c >= sy.start && c < sy.start + sy.n) { hit = i; break; } }
    nowEls.forEach((el, i) => {
      if (i !== hit) { if (el.classList.contains('is-on')) el.classList.remove('is-on'); return; }
      el.style.transform = `translate3d(${(c - L.sys[i].start) * L.cw}px,0,0)`;
      if (!el.classList.contains('is-on')) el.classList.add('is-on');
    });
  }

  // ── lit paper (drum machine v2.2) ──
  // On lit paper (fw-script, "ink on lit paper v1") the staff is a sheet of the neck's own paper: the lit layer asks
  // where the printed heads are (each is a lamp when its hit sounds) and has the machine print its ink into the
  // sheet: the beat tint and rules, the staff lines, the empty steps, the count, the names and the notes. The HTML
  // copies rest while it is printed (they stay for touch, focus and reading aloud). The print reads the HTML, so the
  // two never disagree.
  const inkOf = (() => {
    let x = null; const cache = new Map();
    return (css) => {
      if (!css || css === 'none' || css === 'transparent') return null;
      if (cache.has(css)) return cache.get(css);
      let out = null;
      const m = /^rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)(?:\s*[,/]\s*([\d.]+)(%?))?\s*\)$/i.exec(css);
      if (m) out = [+m[1], +m[2], +m[3], m[4] === undefined ? 1 : m[5] ? +m[4] / 100 : +m[4]];
      else {
        const c = /^color\(srgb\s+([\d.e-]+)\s+([\d.e-]+)\s+([\d.e-]+)(?:\s*\/\s*([\d.]+)(%?))?\s*\)$/i.exec(css);
        if (c) out = [c[1] * 255, c[2] * 255, c[3] * 255, c[4] === undefined ? 1 : c[5] ? +c[4] / 100 : +c[4]];
        else try {
          if (!x) { const cv = document.createElement('canvas'); cv.width = cv.height = 1; x = cv.getContext('2d', { willReadFrequently: true }); }
          x.clearRect(0, 0, 1, 1); x.fillStyle = '#000'; x.fillStyle = css; x.fillRect(0, 0, 1, 1);
          const d = x.getImageData(0, 0, 1, 1).data; out = [d[0], d[1], d[2], d[3] / 255];
        } catch {}
      }
      if (out && out[3] <= 0) out = null;
      cache.set(css, out); return out;
    };
  })();
  const rgb = (c) => `rgb(${Math.round(c[0])},${Math.round(c[1])},${Math.round(c[2])})`;
  // the lit paper mixes ink and paper in light (linear), the HTML mixed them in sRGB: a part-tone is printed at the
  // coverage that gives the paper the lightness the design gave it (pale ink on dark paper would print too strong)
  const linOf = (v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); };
  const lumOf = (c) => 0.2126 * linOf(c[0]) + 0.7152 * linOf(c[1]) + 0.0722 * linOf(c[2]);
  let paperRGB = null;
  function cover(c, a) {
    if (!paperRGB || a >= 0.999) return a;
    const P = paperRGB, Lp = lumOf(P), Lc = lumOf(c);
    if (Math.abs(Lc - Lp) < 1e-3) return a;
    return clamp((lumOf([0, 1, 2].map((q) => P[q] * (1 - a) + c[q] * a)) - Lp) / (Lc - Lp), 0, 1);
  }
  function printSvg(x, el) {
    for (const c of el.children) {
      const tag = c.tagName.toLowerCase();
      if (tag === 'g') {
        if (c.classList.contains('ko')) continue;
        x.save();
        const m = /translate\(\s*([-\d.]+)[ ,]*([-\d.]*)\s*\)/.exec(c.getAttribute('transform') || '');
        if (m) x.translate(+m[1], +m[2] || 0);
        printSvg(x, c); x.restore(); continue;
      }
      const stroke = c.classList.contains('s');
      let p = new Path2D();
      x.save();
      if (tag === 'ellipse') {
        const r = /rotate\(\s*([-\d.]+)\s*\)/.exec(c.getAttribute('transform') || '');
        if (r) x.rotate((+r[1] * Math.PI) / 180);
        p.ellipse(+c.getAttribute('cx') || 0, +c.getAttribute('cy') || 0, +c.getAttribute('rx') || 0, +c.getAttribute('ry') || 0, 0, 0, Math.PI * 2);
      } else if (tag === 'circle') p.arc(+c.getAttribute('cx') || 0, +c.getAttribute('cy') || 0, +c.getAttribute('r') || 0, 0, Math.PI * 2);
      else if (tag === 'path') p = new Path2D(c.getAttribute('d') || '');
      if (stroke) { x.lineWidth = parseFloat(getComputedStyle(c).strokeWidth) || 1.9; x.stroke(p); } else x.fill(p);
      x.restore();
    }
  }
  function printText(x, el, A, o2 = {}) {
    const t = el.textContent; if (!t) return 0;
    const cs = getComputedStyle(el), col = inkOf(o2.color || cs.color); if (!col) return 0;
    const rg = document.createRange(); rg.selectNodeContents(el);
    const r = rg.getBoundingClientRect(); if (!r.width) return 0;
    x.save();
    x.font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
    if ('letterSpacing' in x) x.letterSpacing = cs.letterSpacing && cs.letterSpacing !== 'normal' ? cs.letterSpacing : '0px';
    const fm = x.measureText(t), asc = fm.fontBoundingBoxAscent || parseFloat(cs.fontSize) * 0.8, desc = fm.fontBoundingBoxDescent || parseFloat(cs.fontSize) * 0.2;
    const base = r.top - A.top + (r.height - asc - desc) / 2 + asc;
    if (o2.clip) { const b = o2.clip.getBoundingClientRect(); x.beginPath(); x.rect(b.left - A.left, b.top - A.top, b.width, b.height); x.clip(); }
    x.globalAlpha = cover(col, col[3] * (o2.alpha ?? (parseFloat(cs.opacity) || 1)));
    x.fillStyle = rgb(col); x.textBaseline = 'alphabetic'; x.textAlign = 'left';
    x.fillText(t, r.left - A.left, base);
    if (o2.strike) { const lw = 1.5, y = base - asc * 0.34; x.fillRect(r.left - A.left, y - lw / 2, Math.min(fm.width, r.width), lw); }
    x.restore();
    return 1;
  }
  function printStaff(x, dpr, A) {
    let n = 0;
    x.setTransform(dpr, 0, 0, dpr, 0, 0);
    paperRGB = inkOf(getComputedStyle(staff).getPropertyValue('--udf-board').trim());
    const box = (el) => { const r = el.getBoundingClientRect(); return [r.left - A.left, r.top - A.top, r.width, r.height]; };
    const fill = (c, a, X, Y, W, H) => { if (!c || !(W > 0) || !(H > 0)) return; x.globalAlpha = cover(c, c[3] * a); x.fillStyle = rgb(c); x.fillRect(X, Y, W, H); n++; };
    for (const sys of staff.querySelectorAll('.ivdr-sys')) {
      // the beat tint and the rules: a light screen tone on alternate beats, a rule at each beat and group
      for (const b of sys.querySelectorAll('.ivdr-band')) {
        const [X, Y, W, H] = box(b), cs = getComputedStyle(b);
        fill(inkOf(cs.backgroundColor), 1, X, Y, W, H);
        const bw = parseFloat(cs.borderLeftWidth) || 0; if (bw) fill(inkOf(cs.borderLeftColor), 1, X, Y, bw, H);
        const af = getComputedStyle(b, '::after'), aw = parseFloat(af.borderRightWidth) || 0;
        if (af.content && af.content !== 'none' && aw) fill(inkOf(af.borderRightColor), 1, X + W - aw, Y, aw, H);
      }
      // the count (+ subtle Bass Kick-Lock alignment markers when Bass is the active instrument)
      const klCol = isBassActive() ? inkOf(getComputedStyle(staff).getPropertyValue('--iv-b').trim() || '#23509C') : null;
      const sysBox = box(sys);
      for (const ct of sys.querySelectorAll('.ivdr-ct')) {
        n += printText(x, ct, A);
        if (klCol && ct.classList.contains('is-kicklock')) {
          const cb = box(ct);
          fill(klCol, 0.85, cb[0] + cb[2] / 2 - 4.5, cb[1] + cb[3] - 2, 9, 2);
          fill(klCol, 0.10, cb[0] + cb[2] / 2 - 0.5, cb[1] + cb[3], 1, Math.max(0, sysBox[3] - (cb[1] - sysBox[1] + cb[3])));
        }
      }
      for (const lane of sys.querySelectorAll('.ivdr-lane')) {
        const lab = lane.querySelector('.ivdr-lab'), t = lab && lab.querySelector('.ivdr-labt');
        if (t) n += printText(x, t, A, { color: getComputedStyle(lab).color, strike: lab.classList.contains('is-muted'), clip: lab });
        const cs = [...lane.querySelectorAll('.ivdr-cell')]; if (!cs.length) continue;
        // the line through the lane
        const a = box(cs[0]), z = box(cs[cs.length - 1]), bf = getComputedStyle(cs[0], '::before');
        const lh = parseFloat(bf.height) || 1;
        fill(inkOf(bf.backgroundColor), 1, a[0], a[1] + a[3] / 2 - lh / 2, z[0] + z[2] - a[0], lh);
        // the empty steps, and the printed notes
        let dot = null, dotBeat = null;
        for (const cell of cs) {
          const r = box(cell);
          if (cell.dataset.v === '0' || !cell.dataset.v) {
            const beat = cell.classList.contains('is-beat');
            const d = beat ? (dotBeat = dotBeat || getComputedStyle(cell, '::after')) : (dot = dot || getComputedStyle(cell, '::after'));
            const w = parseFloat(d.width) || 4, c = inkOf(d.backgroundColor);
            if (c) { x.globalAlpha = cover(c, c[3]); x.fillStyle = rgb(c); x.beginPath(); x.arc(r[0] + r[2] / 2, r[1] + r[3] / 2, w / 2, 0, Math.PI * 2); x.fill(); n++; }
            continue;
          }
          // the symbol itself is a paper cutout lying on the sheet (describeStaff hands it to the lit paper as a card)
          const tag = cell.querySelector('.ivdr-tag'); if (tag) n += printText(x, tag, A);
        }
      }
    }
    x.globalAlpha = 1;
    return n;
  }
  // where the symbols are: each is a paper cutout (a card for the lit paper: its shape, painted from the HTML, so the
  // two never disagree) with its lamp under it; and signatures of the cutouts and of everything printed
  function describeStaff(A) {
    const heads = [], cuts = [];
    let cutSig = `${S.sig}|${staff.style.getPropertyValue('--swing')}|`;
    for (const g of staff.querySelectorAll('.ivdr-cell svg.ivdr-g')) {
      const cell = g.parentElement, r = g.getBoundingClientRect();
      if (!r.width) continue;
      const m = /translate\(\s*([-\d.]+)/.exec((g.firstElementChild && g.firstElementChild.getAttribute('transform')) || '');
      const nx = m ? (+m[1] * r.width) / 20 : 0, cx = r.left - A.left + r.width / 2, cy = r.top - A.top + r.height / 2;
      heads.push({ id: `${cell.dataset.l}:${cell.dataset.c}`, x: cx + nx, y: cy, r: r.width / 2 });
      const op = parseFloat(getComputedStyle(g).opacity);
      cuts.push({ x: cx, y: cy, s: r.width / 20, alpha: isNaN(op) ? 1 : op, paint: (c) => { c.lineCap = 'round'; c.lineJoin = 'round'; printSvg(c, g); } });
      cutSig += `${cell.dataset.l}${cell.dataset.c}${cell._html || ''}${cell.classList.contains('is-echo') ? 'e' : ''}${cell.dataset.m || ''};`;
    }
    let sig = `${S.sig}|${isBassActive() ? 'bass' : '-'}|${staff.style.getPropertyValue('--swing')}|${(root.closest('[data-theme]') || document.documentElement).getAttribute('data-theme') || ''}|${getComputedStyle(staff).color}`;
    for (const lab of staff.querySelectorAll('.ivdr-lab')) sig += lab.classList.contains('is-muted') ? 'm' : '-';
    for (const k in cells) for (const b of cells[k]) if (b) sig += `${b._html || ''}${b.classList.contains('is-echo') ? 'e' : ''}${b.dataset.m || ''};`;
    return { heads, sig, cuts, cutSig };
  }
  staff._ivPrint = { describe: describeStaff, print: printStaff };

  // ── bars: a thumbnail of each, the playing one capped in amber; + adds a copy of the one in view ──
  function thumbPath(bar) {
    const lanes = lanesOf(), T = S.steps, n = lanes.length;
    let d = '';
    lanes.forEach((k, li) => {
      const len = lenOf(k), s = S.beat.lanes[k].s || '';
      for (let j = 0; j < T; j++) { const c = (bar * T + j) % len; if (s[c] && s[c] !== '.') d += `M${(j + 0.5) * (40 / T)} ${(li + 0.5) * (16 / n)}h0`; }
    });
    return d;
  }
  function paintBars() {
    const n = bars();
    const kids = [];
    for (let i = 0; i < n; i++) {
      const b = l('button', { type: 'button', class: `ivdr-thumb${i === S.page ? ' is-on' : ''}`, 'aria-pressed': String(i === S.page), 'data-k': `ivdr-bar-${i + 1}`, title: `Bar ${i + 1}`, onclick: () => showBar(i, true) },
        l('span', { class: 'ivdr-thumb-n' }, String(i + 1)));
      const svg = document.createElementNS(svgNS, 'svg');
      svg.setAttribute('viewBox', '0 0 40 16'); svg.setAttribute('aria-hidden', 'true'); svg.setAttribute('class', 'ivdr-thumb-s');
      const p = document.createElementNS(svgNS, 'path');
      p.setAttribute('d', thumbPath(i));
      svg.appendChild(p);
      b.appendChild(svg);
      kids.push(b);
    }
    be(barsRow,
      l('span', { class: 'ivdr-barslab' }, n > 1 ? `${n} bars` : '1 bar'),
      l('div', { class: 'ivdr-thumbs' }, kids),
      n < MAX_BARS ? W({ k: 'ivdr-addbar', label: 'Bar', icon: 'plus', kind: 'is-small is-quiet ivdr-addbar', title: `Add a bar: a copy of bar ${S.page + 1}`, onClick: addBar }) : null);
    paintPlayingBar();
  }
  function paintThumbs() {
    const ps = barsRow.querySelectorAll('.ivdr-thumb-s path');
    ps.forEach((p, i) => p.setAttribute('d', thumbPath(i)));
  }
  function paintPlayingBar() {
    barsRow.querySelectorAll('.ivdr-thumb').forEach((b, i) => b.classList.toggle('is-play', i === S.nowBar));
  }
  function showBar(i, byHand) {
    i = clamp(i, 0, bars() - 1);
    if (byHand) { S.held = performance.now(); feel('detent'); }
    if (i === S.page) return;
    S.page = i;
    if (S.sel) closePop();
    paintStaff();
    barsRow.querySelectorAll('.ivdr-thumb').forEach((b, j) => { b.classList.toggle('is-on', j === i); b.setAttribute('aria-pressed', String(j === i)); });
    S.now = -2; setNow(-1);
  }
  function addBar() {
    const n = bars();
    if (n >= MAX_BARS) return;
    gesture = null;
    const T = S.steps, from = S.page;
    edit((b) => {
      for (const k in b.lanes) {
        const r = b.lanes[k], s = (r.s || '').padEnd(n * T, '.');
        r.s = s.slice(0, n * T) + s.slice(from * T, from * T + T);
        if (r.len && r.len >= n * T) r.len = undefined;
      }
      for (const key of Object.keys(b.ext)) { const [k, ci] = key.split(':'); const i = +ci; if (Math.floor(i / T) === from) b.ext[`${k}:${n * T + (i % T)}`] = clone(b.ext[key]); }
      b.bars = n + 1;
    });
    S.page = n;
    S.held = performance.now();
    full(true);
    o.announce && o.announce(`Bar ${n + 1} added, a copy of bar ${from + 1}`);
  }
  function removeBar(p) {
    const n = bars();
    if (n <= 1) return;
    gesture = null;
    const T = S.steps;
    edit((b) => {
      for (const k in b.lanes) { const r = b.lanes[k], s = (r.s || '').padEnd(n * T, '.'); r.s = s.slice(0, p * T) + s.slice(p * T + T); if (r.len && r.len > (n - 1) * T) r.len = undefined; }
      const ext = {};
      for (const key in b.ext) { const [k, ci] = key.split(':'); const i = +ci, bar = Math.floor(i / T); if (bar === p) continue; ext[`${k}:${(bar > p ? bar - 1 : bar) * T + (i % T)}`] = b.ext[key]; }
      b.ext = ext; b.bars = n - 1;
    });
    S.page = Math.min(S.page, n - 2);
    full(true);
  }

  // ── the staff under a finger: tap writes, tap again lifts, drag along a line paints, hold for details ──
  // A touch commits after a breath (70 ms, still before the finger lifts) so a scroll that starts on the
  // staff doesn't write; a mouse or pen commits on the press.
  let drag = null;
  const cellFrom = (el) => { const b = el && el.closest && el.closest('.ivdr-cell'); return b && staff.contains(b) ? b : null; };
  const posOf = (b) => ({ k: b.dataset.l, c: S.page * S.steps + +b.dataset.c });
  function commitDown(d) {
    if (d.done) return;
    d.done = true;
    const sc = src(d.k, d.c);
    if (S.inspect) { select(d.k, sc); return; }
    if (!d.was || d.was !== d.write) { place(d.k, sc, d.write); hear(d.k, d.write, d.c); d.placed = true; feel('strike', VELS[d.write]); }
  }
  staff.addEventListener('pointerdown', (e) => {
    const b = cellFrom(e.target);
    if (!b || e.button > 0) return;
    const { k, c } = posOf(b);
    focusCell(k, c, false);
    b.classList.add('is-down');
    gesture = { saved: false };
    S.held = performance.now();
    const touch = e.pointerType === 'touch';
    drag = { k, c, last:c, write:e.shiftKey ? 4 : S.write, el: b, x0: e.clientX, y0: e.clientY, id: e.pointerId, touch, was: lvl(k, src(k, c)), mode: null, seen: new Set([c]), done: false };
    if (!touch) { e.preventDefault(); commitDown(drag); try { b.setPointerCapture(e.pointerId); } catch {} }
    else drag.wait = setTimeout(() => { if (drag && !drag.mode) commitDown(drag); }, 70);
    drag.hold = setTimeout(() => {
      if (!drag || drag.mode) return;
      drag.mode = 'hold';
      if (!drag.done) { drag.done = true; if (!S.inspect && !drag.was) { place(drag.k, src(drag.k, drag.c), drag.write); hear(drag.k, drag.write, drag.c); } }
      feel('detent');
      select(drag.k, src(drag.k, drag.c));
      tip('hold');
    }, 430);
  });
  staff.addEventListener('pointermove', (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    const dx = e.clientX - drag.x0, dy = e.clientY - drag.y0;
    if (!drag.mode) {
      if (Math.abs(dx) < 7 && Math.abs(dy) < 7) return;
      clearTimeout(drag.hold);
      if (S.inspect) { drag.mode = 'none'; return; }
      if (!drag.touch && Math.abs(dy) > Math.abs(dx) * 1.3 && drag.was) {
        // a mouse dragged up or down over a hit sets how hard
        drag.mode = 'vel';
        commitDown(drag);
        drag.base = lvl(drag.k, src(drag.k, drag.c)) || 3;
      } else if (Math.abs(dx) >= Math.abs(dy)) {
        drag.mode = 'paint';
        clearTimeout(drag.wait);
        if (drag.touch) try { drag.el.setPointerCapture(e.pointerId); } catch {}
        drag.on = !drag.was || drag.was !== drag.write;
        if (drag.on) commitDown(drag); else { remove(drag.k, src(drag.k, drag.c)); feel('detent'); drag.done = true; }
        tip('paint');
      } else { drag.mode = 'none'; }
    }
    if (drag.mode === 'vel') {
      const v = clamp(drag.base + Math.round(-dy / 18), 1, 4), sc = src(drag.k, drag.c);
      if (v !== lvl(drag.k, sc)) { edit(() => setLvl(drag.k, sc, v)); repaint(drag.k, sc); hear(drag.k, v, drag.c); feel(v === 1 || v === 4 ? 'boundary' : 'detent'); }
    } else if (drag.mode === 'paint') {
      const el = document.elementFromPoint(e.clientX, drag.touch ? drag.y0 + Math.max(-8, Math.min(8, dy)) : e.clientY);
      const b = cellFrom(el);
      if (b && b.dataset.l === drag.k) {
        // A quick sweep can skip pointer events. Fill the intervening cells
        // in this row and sound only the final pad of each movement.
        const end = S.page * S.steps + +b.dataset.c, dir = Math.sign(end - drag.last);
        while (drag.last !== end) {
          const c = drag.last += dir;
          if (drag.seen.has(c)) continue;
          drag.seen.add(c);
          const sc = src(drag.k, c), have = lvl(drag.k, sc);
          if (drag.on && have !== drag.write) {
            place(drag.k, sc, drag.write);
            if (c === end) { hear(drag.k, drag.write, c); feel('snap'); }
          } else if (!drag.on && have) { remove(drag.k, sc); if (c === end) feel('detent'); }
        }
      }
    }
  });
  const endDrag = (e, cancel) => {
    if (!drag || (e && e.pointerId !== drag.id)) return;
    const d = drag;
    drag = null;
    clearTimeout(d.hold); clearTimeout(d.wait);
    d.el.classList.remove('is-down');
    S.held = performance.now();
    if (cancel) {
      // the page scrolled instead: put back anything written on the way down
      if (d.placed && !d.mode) { if (d.was) place(d.k, src(d.k, d.c), d.was); else remove(d.k, src(d.k, d.c)); }
    } else if (!d.mode) {
      if (S.inspect) commitDown(d);
      else if (d.was === d.write && !d.placed) { remove(d.k, src(d.k, d.c)); feel('detent'); }
      else commitDown(d);
      if (!tips.tap) tip('tap');
    }
    gesture = null;
  };
  staff.addEventListener('pointerup', (e) => endDrag(e, false));
  staff.addEventListener('pointercancel', (e) => endDrag(e, true));
  staff.addEventListener('lostpointercapture', (e) => { if (drag && drag.mode === 'paint' && e.pointerId === drag.id) endDrag(e, false); });
  staff.addEventListener('contextmenu', (e) => {
    const b = cellFrom(e.target);
    if (!b) return;
    e.preventDefault();
    if (drag) { clearTimeout(drag.hold); clearTimeout(drag.wait); drag.el.classList.remove('is-down'); drag = null; }
    gesture = null;
    const { k, c } = posOf(b);
    select(k, src(k, c));
  });
  staff.addEventListener('click', (e) => {
    const lab = e.target.closest('.ivdr-lab');
    if (!lab) return;
    const k = lab.dataset.l;
    if (!o.live()) hear(k, 3, null);
    openPop(S.pop && S.pop.kind === 'lane' && S.pop.k === k ? null : { kind: 'lane', k }, lab);
    tip('lane');
  });
  // keyboard: a roving focus over the staff
  let focusAt = null;
  function focusable() {
    const ls = lanesOf();
    if (!focusAt || !cells[focusAt.k]) focusAt = { k: ls.includes('K') ? 'K' : ls[0], c: S.page * S.steps };
    const b = cellAt(focusAt.k, focusAt.c) || cellAt(focusAt.k, S.page * S.steps);
    if (b) b.tabIndex = 0;
  }
  function focusCell(k, c, move = true) {
    const old = focusAt && cellAt(focusAt.k, focusAt.c);
    if (old) old.tabIndex = -1;
    focusAt = { k, c };
    const b = cellAt(k, c);
    if (!b) return;
    b.tabIndex = 0;
    if (move) b.focus({ preventScroll: false });
  }
  staff.addEventListener('keydown', (e) => {
    const b = cellFrom(e.target);
    if (!b) return;
    const { k, c } = posOf(b);
    const ls = lanesOf(), li = ls.indexOf(k), base = S.page * S.steps, T = S.steps;
    const go = (nk, nc) => { if (nc < base) { if (S.page > 0) { showBar(S.page - 1, true); nc += 0; } else nc = base; } else if (nc >= base + T) { if (S.page < bars() - 1) showBar(S.page + 1, true); else nc = base + T - 1; } focusCell(nk, nc); };
    const sc = src(k, c);
    let used = true;
    if (e.key === 'ArrowRight') go(k, c + 1);
    else if (e.key === 'ArrowLeft') go(k, c - 1);
    else if (e.key === 'ArrowDown') go(ls[Math.min(ls.length - 1, li + 1)], c);
    else if (e.key === 'ArrowUp') go(ls[Math.max(0, li - 1)], c);
    else if (e.key === 'Home') go(k, base);
    else if (e.key === 'End') go(k, base + T - 1);
    else if (e.key === 'Enter' || e.key === ' ') { if (e.repeat) return e.preventDefault(); gesture = null; const v = e.shiftKey ? 4 : S.write; if (lvl(k, sc) === v) remove(k, sc); else { place(k, sc, v); hear(k, v, c); } }
    else if (/^[1-4]$/.test(e.key)) { gesture = null; place(k, sc, +e.key); hear(k, +e.key, c); }
    else if (e.key === 'Delete' || e.key === 'Backspace' || e.key === '0') { gesture = null; remove(k, sc); }
    else if (e.key === 'i' || e.key === 'ContextMenu' || (e.key === 'F10' && e.shiftKey)) select(k, sc);
    else used = false;
    if (used) { e.preventDefault(); e.stopPropagation(); }
  });
  root.addEventListener('keydown', (e) => {
    if ((e.metaKey || e.ctrlKey) && !e.shiftKey && e.key.toLowerCase() === 'z' && !/input|textarea|select/i.test(e.target.tagName)) {
      e.preventDefault();
      e.stopPropagation();
      (o.undoEdit || undo)();
    }
    else if (e.key === 'Escape' && S.pop) { e.preventDefault(); e.stopPropagation(); closePop(); }
  });

  // ── lane edits ──
  function setLen(k, n) {
    gesture = null;
    const T = total();
    edit((b) => { b.lanes[k].len = n >= T ? undefined : clamp(n, 1, T); });
    paintLane(k); paintThumbs(); paintStaff();
  }
  function shiftLane(k, d) {
    gesture = null;
    const len = lenOf(k);
    edit((b) => {
      const r = row(k), s = r.s.slice(0, len), rot = (((d % len) + len) % len);
      r.s = s.slice(len - rot) + s.slice(0, len - rot) + r.s.slice(len);
      const ext = {};
      for (const key in b.ext) { const [q, ci] = key.split(':'); const i = +ci; ext[q === k && i < len ? `${q}:${(i + rot) % len}` : key] = b.ext[key]; }
      b.ext = ext;
      if (r.eu && r.eu[2] === len) r.eu = [r.eu[0], (((r.eu[1] + d) % len) + len) % len, len];
    });
    paintLane(k); paintThumbs();
  }
  /** The spread a line was last given, if it still fits the line: [hits, rotation, length]. */
  const ruleOf = (k) => { const e = S.beat.lanes[k] && S.beat.lanes[k].eu; return e && e[2] === lenOf(k) ? e : null; };
  function spread(k, n, rot) {
    const len = lenOf(k), pat = euclid(n, len, rot);
    // rhythm engine v1: a spread stays a rule (Torso's T-1). The first spread writes the line; turning it afterwards
    // moves only the hits the rule made, so a hit written by hand since stays where it was put.
    const was = ruleOf(k), old = was ? euclid(was[0], len, was[1]) : null;
    edit((b) => {
      const r = row(k);
      let s = '';
      for (let i = 0; i < len; i++) { const c = r.s[i], on = c && c !== '.'; s += pat[i] ? (on ? c : CH[S.write]) : old && on && !old[i] ? c : '.'; }
      r.s = s + r.s.slice(len);
      for (let i = 0; i < len; i++) if (s[i] === '.') delete b.ext[k + ':' + i];
      r.eu = [n, rot, len];
    });
    paintLane(k); paintThumbs();
  }
  function clearLane(k) { gesture = null; edit((b) => { b.lanes[k].s = ''; delete b.lanes[k].eu; for (const key in b.ext) if (key.startsWith(k + ':')) delete b.ext[key]; }); paintLane(k); paintThumbs(); }
  function muteLane(k) { gesture = null; edit((b) => { b.lanes[k].mute = !b.lanes[k].mute || undefined; }); paintStaff(); }
  function soloLane(k) {
    gesture = null;
    const ls = lanesOf();
    const solo = ls.every((q) => (q === k) === !S.beat.lanes[q].mute);
    edit((b) => { for (const q of ls) b.lanes[q].mute = solo ? undefined : q === k ? undefined : true; });
    paintStaff();
  }
  function removeLane(k) {
    gesture = null;
    edit((b) => { delete b.lanes[k]; for (const key in b.ext) if (key.startsWith(k + ':')) delete b.ext[key]; });
    closePop(); buildStaff(); paintThumbs();
  }
  function swapLane(k, to) {
    if (S.beat.lanes[to]) return;
    gesture = null;
    edit((b) => {
      b.lanes[to] = b.lanes[k]; delete b.lanes[k];
      const ext = {};
      for (const key in b.ext) { const [q, ci] = key.split(':'); ext[q === k ? `${to}:${ci}` : key] = b.ext[key]; }
      b.ext = ext;
    });
    buildStaff(); paintThumbs();
    const lab = staff.querySelector(`.ivdr-lab[data-l="${to}"]`);
    openPop({ kind: 'lane', k: to }, lab);
    if (!o.live()) hear(to, 3, null);
  }
  function addLane(k) {
    gesture = null;
    edit((b) => { b.lanes[k] = { s: '' }; });
    closePop(); buildStaff(); paintThumbs();
    const lab = staff.querySelector(`.ivdr-lab[data-l="${k}"]`);
    if (lab) { lab.classList.add('is-new'); setTimeout(() => lab.classList.remove('is-new'), 900); lab.scrollIntoView && lab.scrollIntoView({ block: 'nearest' }); }
  }

  // ── metre ──
  const stepLen = (m, sub) => (((IB.METERS && IB.METERS[m]) || {}).scale || 1) / sub;
  /** The beat on a new metre's grid. Same step length: each bar keeps its steps, cut or carried on at
   *  the end (time-keepers continue their pattern), the way a TR's last step moves. Otherwise each hit
   *  keeps its place in time. */
  function refit(b, from, to, meter) {
    if (Math.abs(stepLen(from.meter, from.sub) - stepLen(meter, to.sub)) > 1e-6) return { ...IB.fitBeat({ ...b, steps: from.steps }, to.steps), meter };
    const nb = b.bars || 1, F = from.steps, Tn = to.steps;
    const lanes = {}, ext = {};
    for (const [k, r] of Object.entries(b.lanes || {})) {
      const s = (r.s || '').padEnd(nb * F, '.');
      let out = '';
      for (let bar = 0; bar < nb; bar++) {
        const seg = s.slice(bar * F, bar * F + F).split('');
        const nbar = [];
        for (let j = 0; j < Tn; j++) nbar.push(j < F ? seg[j] : KEEPERS.includes(k) && j - to.sub >= 0 ? nbar[j - to.sub] : '.');
        out += nbar.join('');
      }
      lanes[k] = { ...r, s: out, len: r.len ? clamp(r.len, 1, nb * Tn) : undefined };
    }
    for (const key in b.ext || {}) {
      const [k, ci] = key.split(':'); const i = +ci, bar = Math.floor(i / F), st = i % F;
      if (st < Tn) ext[`${k}:${bar * Tn + st}`] = b.ext[key];
    }
    return { ...b, steps: Tn, lanes, ext, meter };
  }
  function applyMeter(m, groups) {
    if (!o.setMeter) return;
    const sp = spec();
    const g = IB.gridFor(sp.style, m);
    if (S.id && m !== S.meter) {
      gesture = null;
      const from = { steps: S.steps, sub: S.sub, meter: S.meter };
      S.meter = m; S.steps = g.steps; S.sub = g.sub; S.beats = g.beats;
      edit((b) => { const nb = refit(b, from, g, m); for (const k of Object.keys(b)) delete b[k]; Object.assign(b, nb); });
    }
    const def = (IB.METERS[m] || {}).groups;
    o.setMeter(m, groups && (!def || groups.join() !== def.join()) ? groups : null);
  }

  // ── the library: every groove, searchable; tap one and the band plays it ──
  function libItems() {
    const q = norm(S.lib.q).trim();
    const words = q ? q.split(/\s+/) : [];
    const yours = S.lib.genre === 'Yours';
    let items;
    if (yours) {
      items = Object.entries(IB.prefs.beats).filter(([id]) => !id.startsWith('lib-')).map(([id, b]) => ({ id, mine: true, name: b.name || 'Untitled beat', genre: 'Yours', meter: b.meter || S.meter, bars: b.bars || 1, beat: b }))
        .sort((a, b) => (a.id < b.id ? 1 : -1));
    } else items = (IB.RHYTHMS || []).filter((r) => !S.lib.genre || r.genre === S.lib.genre);
    if (S.lib.meter) items = items.filter((r) => r.meter === S.lib.meter);
    if (words.length) items = items.filter((r) => { const t = norm(`${r.name} ${r.genre} ${r.meter} ${r.note || ''} ${r.id}`); return words.every((w) => t.includes(w)); });
    return items;
  }
  function previewSvg(r) {
    const lanes = r.mine ? Object.fromEntries(Object.entries(r.beat.lanes || {}).map(([k, v]) => [k, v])) : r.lanes;
    const order = ORDER.filter((k) => lanes[k]).slice(0, 5);
    const steps = ((r.mine && r.beat.steps) || STEPS_OF[r.meter] || 16) * (r.bars || 1);
    const n = order.length || 1;
    const w = 64, h = 22;
    let d = '';
    order.forEach((k, li) => {
      const v = lanes[k], s = typeof v === 'string' ? v : v.s || '', len = typeof v === 'string' ? s.length : v.len || s.length;
      for (let j = 0; j < steps; j++) { const c = len ? j % len : j; const ch = s[c]; if (ch && ch !== '.') d += `M${((j + 0.5) * w) / steps} ${((li + 0.5) * h) / n}h0`; }
    });
    return `<svg viewBox="0 0 ${w} ${h}" class="ivdr-li-s" aria-hidden="true"><path d="${d}"/></svg>`;
  }
  let libList = null, libInput = null;
  function renderLib() {
    const genres = ['Yours', ...(IB.RHYTHM_GENRES || [])];
    const meters = [...new Set((IB.RHYTHMS || []).map((r) => r.meter))].sort((a, b) => METER_ORDER.indexOf(a) - METER_ORDER.indexOf(b));
    const chips = (label, list, cur, set, key) => l('div', { class: 'ivdr-chiprow', role: 'group', 'aria-label': label },
      [null, ...list].map((u) => l('button', { type: 'button', class: `ivdr-chip${cur === u ? ' is-on' : ''}`, 'aria-pressed': String(cur === u), 'data-k': `ivr-lib-${key}-${(u || 'all').replace(/[^a-z0-9]+/gi, '-')}`, onclick: () => { set(cur === u ? null : u); paintLibList(); renderLibChips(); } }, u || (key === 'g' ? 'All' : 'Any time'))));
    libInput = l('input', { type: 'search', class: 'iv-input ivdr-find', placeholder: 'Find a groove', 'aria-label': 'Find a groove', 'data-k': 'ivdr-find', value: S.lib.q, autocomplete: 'off', spellcheck: 'false',
      oninput: (e) => { S.lib.q = e.target.value; paintLibList(); },
      onkeydown: (e) => { if (e.key === 'Escape') { e.stopPropagation(); if (S.lib.q) { S.lib.q = ''; e.target.value = ''; paintLibList(); } else closeLib(); } } });
    const chipsHost = l('div', { class: 'ivdr-libchips' });
    const renderLibChips = () => be(chipsHost,
      chips('Genre', genres, S.lib.genre, (v) => (S.lib.genre = v), 'g'),
      chips('Time', meters, S.lib.meter, (v) => (S.lib.meter = v), 'm'));
    renderLibChips();
    libList = l('div', { class: 'ivdr-libl', role: 'list' });
    be(lib, l('div', { class: 'ivdr-libtop' }, l('span', { class: 'ivdr-findwrap' }, l('span', { class: 'ivdr-findic', html: (window.IntervalIcons && window.IntervalIcons.app.search) || '' }), libInput)), chipsHost, libList);
    paintLibList();
  }
  function paintLibList() {
    if (!libList) return;
    const items = libItems();
    const curFrom = S.beat && S.beat.from, curId = S.id;
    const sp = spec();
    const kids = [];
    if (S.lib.genre === 'Yours' && !S.lib.q) kids.push(l('button', { type: 'button', role: 'listitem', class: `ivdr-li${!S.id ? ' is-on' : ''}`, 'aria-current': !S.id ? 'true' : null, 'data-k': 'ivr-lib-style', onclick: () => pickBeat('') },
      l('span', { class: 'ivdr-li-pv is-style', html: '<svg viewBox="0 0 64 22" class="ivdr-li-s" aria-hidden="true"><path d="M6 11h52"/></svg>' }),
      l('span', { class: 'ivdr-li-t' }, l('b', null, `${sp.st.name} groove`), l('small', null, 'The style’s own; follows each section’s energy'))));
    for (const r of items.slice(0, 400)) {
      const on = r.mine ? r.id === curId : curFrom === r.id && curId === `lib-${r.id}`;
      kids.push(l('button', { type: 'button', role: 'listitem', class: `ivdr-li${on ? ' is-on' : ''}`, 'aria-current': on ? 'true' : null, 'data-k': r.mine ? `ivr-mine-${r.id}` : `ivr-lib-${r.id}`, title: r.note || r.name, onclick: () => (r.mine ? pickBeat(r.id) : useGroove(r)) },
        l('span', { class: 'ivdr-li-pv', html: previewSvg(r) }),
        l('span', { class: 'ivdr-li-t' }, l('b', null, r.name), l('small', null, [r.mine ? null : r.genre, r.meter, `${r.bars || 1} bar${(r.bars || 1) > 1 ? 's' : ''}`, r.swing ? 'swung' : null].filter(Boolean).join(' · ')))));
    }
    if (!kids.length) kids.push(l('p', { class: 'ivdr-note ivdr-li-none' }, S.lib.genre === 'Yours' ? 'Beats you write or change are kept here.' : 'Nothing matches. Try fewer words, or another genre or time.'));
    be(libList, kids);
    paintCard();
  }
  function useGroove(r) {
    feel('snap');
    if (o.useGroove) o.useGroove(r);
    S.undo = [];
    load(); full(true);
    if (o.play && !o.live()) o.play();
    paintLibList();
    S.held = performance.now();
  }
  function openLib() {
    if (S.view === 'lib') return;
    closePop();
    S.view = 'lib';
    if (!S.lib.genre && !S.lib.q) { const e = libEntry(); if (e) S.lib.genre = e.genre; }
    renderLib();
    root.classList.add('is-lib');
    lib.hidden = false;
    paintCard();
    tip('lib');
    requestAnimationFrame(() => { const on = libList && libList.querySelector('.is-on'); if (on && on.scrollIntoView) on.scrollIntoView({ block: 'nearest' }); });
  }
  function closeLib() {
    if (S.view !== 'lib') return;
    S.view = 'grid';
    root.classList.remove('is-lib');
    lib.hidden = true;
    be(lib); libList = null;
    full(true);
  }

  // ── pickers that change the whole beat ──
  function pickBeat(val) {
    gesture = null;
    if ((val || null) === (S.id || null)) { closePop(); return; }
    S.undo.push(JSON.stringify({ id: S.id, beat: S.beat, forked: S.forked }));
    if (S.undo.length > 80) S.undo.shift();
    if (val === '') IB.useBeat(null);
    else if (val.startsWith('new:')) {
      const which = val.slice(4);
      let beat;
      if (which === 'copy') { beat = clone(S.beat); delete beat.from; beat.name = `${name()} copy`; }
      else beat = { bars: 1, steps: S.steps, lanes: { H: { s: '' }, S: { s: '' }, K: { s: '' } }, ext: {}, name: 'New beat' };
      S.beat = IB.fitBeat(beat, S.steps);
      S.id = null;
      fork(beat.name || 'New beat');
      S.forked = null;
      S.beat.meter = S.meter;
      IB.saveBeat(S.id, S.beat); IB.useBeat(S.id);
    } else IB.useBeat(val);
    o.onEdit?.();
    o.onPattern?.();
    if (o.live()) IB.updateLoop({writeEdit:{}});
    closePop();
    S.page = 0;
    load(); full(true);
    if (S.view === 'lib') paintLibList();
  }

  // ── popovers: one at a time, anchored under what opened it ──
  let popAnchor = null;
  // a card that hangs below the machine makes the sheet taller; closing it must not shorten the sheet under a finger
  // (the sheet would clamp its scroll and the lifted finger would land on something else). The room it took is held
  // as a margin until the reader scrolls back far enough that letting it go moves nothing.
  let held = 0, heldIn = null;
  const onHeldScroll = () => { const sc = heldIn; if (!sc || sc.scrollTop + sc.clientHeight <= sc.scrollHeight - held - 1) releaseHold(); };
  function releaseHold() {
    if (!held) return;
    held = 0; root.style.marginBottom = '';
    if (heldIn) heldIn.removeEventListener('scroll', onHeldScroll);
    heldIn = null;
  }
  function holdRoom() {
    try {
      const rb = root.getBoundingClientRect().bottom, pb = pop.getBoundingClientRect().bottom;
      const extra = Math.max(Math.ceil(pb - rb), held);
      if (extra <= 0 || !root.isConnected) return;
      releaseHold();
      const sc = root.closest('.iv-sheet-in') || document.scrollingElement;
      held = extra; heldIn = sc; root.style.marginBottom = `${extra}px`;
      sc.addEventListener('scroll', onHeldScroll, { passive: true });
    } catch {}
  }
  function closePop() {
    if (!S.pop) return;
    const was = S.pop;
    if (!pop.hidden) holdRoom();
    S.pop = null; S.renaming = false;
    pop.hidden = true;
    be(pop);
    if (popAnchor) popAnchor.setAttribute && popAnchor.setAttribute('aria-expanded', 'false');
    popAnchor = null;
    if (was.kind === 'step') { S.sel = null; const b = staff.querySelector('.ivdr-cell.is-sel'); if (b) b.classList.remove('is-sel'); }
    paintCard();
  }
  function openPop(p, anchor) {
    if (!p) return closePop();
    if (S.pop) { const k = S.pop.kind; closePop(); if (p.kind === k && p.kind !== 'step' && p.kind !== 'lane') return; }
    S.pop = p; popAnchor = anchor || null;
    if (anchor) anchor.setAttribute('aria-expanded', 'true');
    if (p.kind === 'lane' && ruleOf(p.k)) S.spread = { k: p.k, n: ruleOf(p.k)[0], r: ruleOf(p.k)[1] };
    else if (p.kind === 'lane' && (!S.spread || S.spread.k !== p.k)) S.spread = { k: p.k, n: Math.max(1, (S.beat.lanes[p.k].s || '').slice(0, lenOf(p.k)).replace(/\./g, '').length), r: 0 };
    renderPop();
  }
  function renderPop() {
    const p = S.pop;
    if (!p) return;
    const body = p.kind === 'step' ? stepPop(p.k, p.c) : p.kind === 'lane' && S.beat.lanes[p.k] ? lanePop(p.k) : p.kind === 'add' ? addPop() : p.kind === 'beat' ? beatPop() : p.kind === 'time' ? timePop() : null;
    if (!body) return closePop();
    be(pop, body);
    pop.hidden = false;
    pop.setAttribute('aria-label', body.getAttribute('aria-label') || 'Settings');
    place2(popAnchor);
    paintCard();
  }
  function place2(anchor) {
    const rr = root.getBoundingClientRect();
    let top = 8, px = rr.width / 2;
    if (anchor && anchor.isConnected) {
      const ar = anchor.getBoundingClientRect();
      top = ar.bottom - rr.top + 8;
      px = ar.left - rr.left + ar.width / 2;
    }
    // as wide as the machine on a phone; on a wide screen a card centred on what opened it
    const pw = Math.min(rr.width - 12, 440);
    const left = clamp(px - pw / 2, 6, rr.width - pw - 6);
    pop.style.top = `${Math.round(top)}px`;
    pop.style.left = `${Math.round(left)}px`;
    pop.style.width = `${Math.round(pw)}px`;
    pop.style.setProperty('--px', `${Math.round(clamp(px - left, 16, pw - 16))}px`);
    requestAnimationFrame(() => { if (!pop.hidden && pop.scrollIntoView) { const r = pop.getBoundingClientRect(); if (r.bottom > innerHeight || r.top < 0) pop.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); } });
  }
  const onDocDown = (e) => {
    if (!S.pop || !root.isConnected) return;
    if (pop.contains(e.target) || (popAnchor && popAnchor.contains && popAnchor.contains(e.target))) return;
    // with Inspect on, tapping another step moves the inspector there
    if (S.inspect && S.pop.kind === 'step' && cellFrom(e.target)) return;
    closePop();
    // a tap that closes a popover writes nothing
    if (cellFrom(e.target)) e.stopPropagation();
  };
  document.addEventListener('pointerdown', onDocDown, true);
  // a re-rendered anchor (the card or the staff rebuilt under an open popover) is found again by its key
  function reanchor() {
    if (!S.pop || !popAnchor || popAnchor.isConnected) return;
    const k = popAnchor.getAttribute && popAnchor.getAttribute('data-k');
    const n = k ? root.querySelector(`[data-k="${k}"]`) : S.pop.kind === 'step' && S.sel ? cellAt(S.sel.k, S.sel.c) : null;
    if (n) { popAnchor = n; n.setAttribute('aria-expanded', 'true'); }
  }
  function select(k, c) {
    const was = staff.querySelector('.ivdr-cell.is-sel');
    if (was) was.classList.remove('is-sel');
    S.sel = { k, c };
    const T = S.steps, page = Math.floor(c / T);
    if (page !== S.page && c < total()) showBar(page);
    const cell = cellAt(k, c) || cellAt(k, S.page * T + (c % T));
    if (cell) cell.classList.add('is-sel');
    S.pop = null;
    openPop({ kind: 'step', k, c }, cell);
  }

  const seg = (k, label, value, options, onChange) => Ne({ k, label, value, options, onChange, size: 'is-small' });
  const field = (label, ...kids) => l('div', { class: 'ivdr-field' }, l('span', { class: 'iv-label' }, label), ...kids);
  const head = (title, sub) => l('header', { class: 'ivdr-pop-h' }, l('div', null, l('h4', null, title), sub ? l('small', null, sub) : null), W({ k: 'ivdr-done', label: 'Done', kind: 'is-small is-quiet', onClick: closePop }));
  const markIcon = (shape, v) => l('i', { class: 'ivdr-gi', 'aria-hidden': 'true', html: glyph(shape, v) });
  function stepPop(k, c) {
    const v = lvl(k, c), x = extOf(k, c) || {};
    const chg = (patch) => { gesture = null; edit(() => setExt(k, c, patch)); paintLane(k); hear(k, lvl(k, c), c); renderPop(); };
    const where = stepWhere(c);
    return l('section', { class: 'ivdr-popin ivdr-steppop', 'aria-label': `${NAMES[k]}, ${where}` },
      head(NAMES[k], where[0].toUpperCase() + where.slice(1)),
      l('div', { class: 'ivdr-fields' },
        field('How hard', l('div', { class: 'ivdr-strength', role: 'radiogroup', 'aria-label': 'How hard' },
          [0, 1, 2, 3, 4].map((i) => l('button', { type: 'button', role: 'radio', class: 'ivdr-sbtn', 'aria-checked': String(v === i), 'data-k': `ivdr-vel:${i}`, title: LEVEL[i],
            onclick: () => { gesture = null; if (i) { place(k, c, i); hear(k, i, c); } else remove(k, c); paintLane(k); renderPop(); } },
            i ? markIcon(SHAPE[k] || 'head', i) : l('i', { class: 'ivdr-sbtn-off', 'aria-hidden': 'true' }), l('span', null, LEVEL[i]))))),
        v ? field('Chance', seg('ivdr-chance', 'Chance', x.c ?? 100, CHANCES.map((pc) => ({ value: pc, label: pc === 100 ? 'Always' : `${pc}%`, title: pc === 100 ? 'Plays every time' : `Plays ${pc}% of the time, the same way each time the song plays` })), (nv) => chg({ c: nv }))) : null,
        v ? field('Roll', seg('ivdr-reps', 'Roll', x.r || 1, [1, 2, 3, 4].map((n) => ({ value: n, label: n === 1 ? 'Single' : `×${n}`, title: n === 1 ? 'One hit' : `${n} hits inside the step, easing off` })), (nv) => chg({ r: nv }))) : null,
        v ? field('Ornament', seg('ivdr-orn', 'Ornament', x.fl || 0, [{ value: 0, label: 'None' }, { value: 1, label: 'Flam', title: 'One soft grace note just ahead of the hit' }, { value: 2, label: 'Drag', title: 'Two soft grace notes just ahead of the hit' }], (nv) => chg({ fl: nv }))) : null,
        v && c % S.sub === 0 ? field('Across the beat', seg('ivdr-tup', 'Across the beat', x.t || 1, [1, 3, 5, 6].filter((n) => n === 1 || n !== S.sub).map((n) => ({ value: n, label: n === 1 ? 'One hit' : n === 3 ? 'Triplet' : n === 5 ? 'Five' : 'Six', title: n === 1 ? 'Just this step' : `${n} even hits across this beat, in place of its other steps on this line` })), (nv) => chg(nv > 1 ? { t: nv, r: null } : { t: null }))) : null,
        v ? field('Timing', seg('ivdr-nudge', 'Timing', x.n ? Math.sign(x.n) : 0, [{ value: -1, label: 'Early', title: 'Pushes ahead of the grid' }, { value: 0, label: 'On the grid' }, { value: 1, label: 'Late', title: 'Lays back behind the grid' }], (nv) => chg({ n: nv * NUDGE }))) : null,
        v ? field('Plays', seg('ivdr-cond', 'Plays', x.f || (x.e > 1 ? 'e' + x.e : 'all'), [
          { value: 'all', label: 'Always' },
          { value: 'e2', label: 'Every 2nd', title: 'Every second time round' },
          { value: 'e4', label: 'Every 4th', title: 'Every fourth time round' },
          { value: 'fill', label: 'Fill only', title: 'Only in the last bar before a new section' },
          { value: 'nofill', label: 'Not in fill', title: 'Drops out of the fill bar' },
        ], (nv) => chg(nv === 'all' ? { e: null, f: null } : nv.startsWith('e') ? { e: +nv.slice(1), f: null } : { f: nv, e: null }))) : l('p', { class: 'ivdr-note' }, 'Empty. Choose how hard to write a hit here.')));
  }
  function lanePop(k) {
    const len = lenOf(k), T = total(), r = S.beat.lanes[k];
    const rule = ruleOf(k);
    const sp = S.spread && S.spread.k === k ? S.spread : (S.spread = rule ? { k, n: rule[0], r: rule[1] } : { k, n: 4, r: 0 });
    const setSpread = (n, rot) => { S.spread = { k, n: clamp(n, 0, len), r: ((rot % len) + len) % len }; gesture = null; spread(k, S.spread.n, S.spread.r); renderPop(); };
    const swaps = ORDER.filter((q) => !S.beat.lanes[q] && q !== k);
    const ls = lanesOf();
    const soloed = ls.length > 1 && ls.every((q) => (q === k) === !S.beat.lanes[q].mute);
    return l('section', { class: 'ivdr-popin', 'aria-label': `${NAMES[k]} settings` },
      head(NAMES[k], len < T ? `Loops every ${len} steps` : null),
      l('div', { class: 'ivdr-row ivdr-acts' },
        W({ k: 'ivdr-mute', label: r.mute ? 'Muted' : 'Mute', pressed: !!r.mute, kind: 'is-small', onClick: () => { muteLane(k); renderPop(); } }),
        ls.length > 1 ? W({ k: 'ivdr-solo', label: 'Solo', pressed: soloed, kind: 'is-small', title: 'Hear this sound alone (mutes the others)', onClick: () => { soloLane(k); renderPop(); } }) : null,
        W({ k: 'ivdr-clear', label: 'Clear', kind: 'is-small', onClick: () => { clearLane(k); renderPop(); } }),
        W({ k: 'ivdr-del', label: 'Remove', kind: 'is-small is-quiet', disabled: ls.length <= 1 || null, onClick: () => removeLane(k) })),
      l('div', { class: 'ivdr-fields' },
        field('Loop length',
          l('div', { class: 'ivdr-row' },
            W({ k: 'ivdr-len-dn', label: '', icon: 'minus', title: 'One step shorter', kind: 'is-small ivdr-sq', disabled: len <= 1 || null, onClick: () => { setLen(k, len - 1); renderPop(); } }),
            l('output', { class: 'ivdr-val', 'aria-live': 'polite' }, `${len} step${len === 1 ? '' : 's'}`),
            W({ k: 'ivdr-len-up', label: '', icon: 'plus', title: 'One step longer', kind: 'is-small ivdr-sq', disabled: len >= T || null, onClick: () => { setLen(k, len + 1); renderPop(); } }),
            len < T ? W({ k: 'ivdr-len-all', label: 'Whole beat', kind: 'is-small is-quiet', onClick: () => { setLen(k, T); renderPop(); } }) : null),
          l('p', { class: 'ivdr-note' }, len < T ? `Against the ${T}-step beat it drifts and lands somewhere new each time round. The faded marks are its repeats.` : 'Shorten it and this sound loops on its own against the others: polymeter.')),
        field('Spread hits evenly',
          l('div', { class: 'ivdr-row' },
            W({ k: 'ivdr-sp-dn', label: '', icon: 'minus', title: 'One hit fewer', kind: 'is-small ivdr-sq', disabled: sp.n <= 0 || null, onClick: () => setSpread(sp.n - 1, sp.r) }),
            l('output', { class: 'ivdr-val', 'aria-live': 'polite' }, `${sp.n} in ${len}`),
            W({ k: 'ivdr-sp-up', label: '', icon: 'plus', title: 'One hit more', kind: 'is-small ivdr-sq', disabled: sp.n >= len || null, onClick: () => setSpread(sp.n + 1, sp.r) }),
            W({ k: 'ivdr-sp-rot', label: 'Rotate', title: 'Start the pattern one step later', kind: 'is-small is-quiet', disabled: !sp.n || null, onClick: () => setSpread(sp.n, sp.r + 1) })),
          l('p', { class: 'ivdr-note' }, rule ? `This line keeps its spread, ${rule[0]} in ${rule[2]}: turn it and the hits you wrote by hand stay where they are.` : 'Three in eight is the tresillo; five in eight, the cinquillo. Most of the world’s rhythms are in here.')),
        field('Move the line',
          l('div', { class: 'ivdr-row' },
            W({ k: 'ivdr-shl', label: 'Earlier', icon: 'prev', kind: 'is-small', onClick: () => shiftLane(k, -1) }),
            W({ k: 'ivdr-shr', label: 'Later', icon: 'next', kind: 'is-small', onClick: () => shiftLane(k, 1) }))),
        swaps.length ? field('Swap the sound', l('div', { class: 'ivdr-chips', role: 'group', 'aria-label': 'Swap for' }, swaps.map((q) => l('button', { type: 'button', class: 'ivdr-chip', 'data-k': `ivdr-swap-${q}`, onpointerdown: () => !o.live() && IB.hit(q, 0.76), onclick: () => swapLane(k, q) }, NAMES[q])))) : null));
  }
  function addPop() {
    const missing = ORDER.filter((k) => !S.beat.lanes[k]);
    return l('section', { class: 'ivdr-popin', 'aria-label': 'Add a sound' },
      head('Add a sound', 'Press one to hear it; it joins as an empty line'),
      FAMILIES.map(([fam, ks]) => {
        const have = ks.split('').filter((k) => missing.includes(k));
        return have.length ? field(fam, l('div', { class: 'ivdr-chips', role: 'group', 'aria-label': fam },
          have.map((k) => l('button', { type: 'button', class: 'ivdr-chip ivdr-chip-mk', 'data-k': `ivdr-add-${k}`, onpointerdown: () => !o.live() && IB.hit(k, 0.76), onclick: () => addLane(k) }, markIcon(SHAPE[k], 3), NAMES[k])))) : null;
      }));
  }
  function beatPop() {
    const sp = spec(), e = libEntry();
    return l('section', { class: 'ivdr-popin', 'aria-label': 'This beat' },
      head(name(), S.id ? (e ? `From the library: ${e.name}` : 'Your beat') : 'The style’s own; follows each section’s energy'),
      S.id && S.renaming
        ? l('label', { class: 'ivdr-rename' }, l('span', { class: 'iv-sr' }, 'Beat name'),
            l('input', { type: 'text', class: 'iv-input', 'data-k': 'ivdr-name', value: S.beat.name || '', maxlength: 40, spellcheck: 'false', autocomplete: 'off',
              onkeydown: (ev) => { if (ev.key === 'Enter') { ev.preventDefault(); ev.target.blur(); } else if (ev.key === 'Escape') { ev.preventDefault(); ev.stopPropagation(); S.renaming = false; renderPop(); } },
              onblur: (ev) => { if (!S.renaming) return; S.renaming = false; const v = ev.target.value.trim() || 'Untitled beat'; if (v !== S.beat.name) { gesture = null; edit((bt) => { bt.name = v; }); } renderPop(); paintCard(); } }))
        : null,
      l('div', { class: 'ivdr-menu' },
        S.id ? W({ k: 'ivdr-rename', label: 'Rename', kind: 'is-small', onClick: () => { S.renaming = true; renderPop(); const i = pop.querySelector('[data-k=ivdr-name]'); if (i) { i.focus(); i.select(); } } }) : null,
        W({ k: 'ivdr-copy', label: 'Save a copy', kind: 'is-small', onClick: () => pickBeat('new:copy') }),
        W({ k: 'ivdr-empty', label: 'Start empty', kind: 'is-small', onClick: () => pickBeat('new:empty') }),
        S.id ? W({ k: 'ivdr-style', label: `Back to the ${sp.st.name} groove`, kind: 'is-small', onClick: () => pickBeat('') }) : null,
        ...(G ? [l('div', { class: 'ivdr-field ivdr-xf' }, l('span', { class: 'iv-label' }, 'Change the whole beat'), l('div', { class: 'ivdr-chips', role: 'group', 'aria-label': 'Change the whole beat' },
          TRANSFORMS.map(([id, label, title]) => l('button', { type: 'button', class: 'ivdr-chip', 'data-k': `ivdr-xf-${id}`, title, onclick: () => transform(id) }, label))))] : []),
        bars() > 1 ? W({ k: 'ivdr-delbar', label: `Remove bar ${S.page + 1}`, kind: 'is-small', onClick: () => { closePop(); removeBar(S.page); } }) : null,
        W({ k: 'ivdr-yours', label: 'Your beats', icon: 'next', kind: 'is-small is-quiet', onClick: () => { closePop(); S.lib.genre = 'Yours'; S.lib.q = ''; openLib(); } }),
        S.id && !String(S.id).startsWith('lib-') ? W({ k: 'ivdr-delete', label: 'Delete this beat', kind: 'is-small is-quiet', onClick: () => {
          const id = S.id, b = clone(S.beat);
          IB.deleteBeat(id);
          if (o.live()) IB.updateLoop({writeEdit:{}});
          S.undo = []; closePop(); load(); full(true); o.onPattern?.();
          o.receipt && o.receipt({ text: `Deleted “${b.name}”`, detail: `The band plays the ${sp.st.name} groove`, undo: () => { IB.saveBeat(id, b); IB.useBeat(id); if (o.live()) IB.updateLoop({}); load(); full(true); } });
        } }) : null));
  }
  // ── rhythm engine v1: the whole beat, transformed through the score (groove.js: exact, or it says what it cannot do) ──
  let G = null;
  window.IntervalRhythm.score().then((g) => { G = g; if (root.isConnected) paintCard(); }, () => {});
  const docOf = () => G.fromBeat(clone(S.beat), { ...(meterInfo()), name: S.meter });
  const TRANSFORMS = [
    ['half', 'Half-time', 'Every hit twice as far apart, over twice the bars', (d) => G.transforms.halfTime(d)],
    ['double', 'Double-time', 'Every hit twice as close; the beat plays twice in its bars', (d) => G.transforms.doubleTime(d)],
    ['later', 'A step later', 'The whole beat moves one step later and wraps round', (d) => G.transforms.displace(d, [1, S.sub])],
    ['earlier', 'A step earlier', 'The whole beat moves one step earlier and wraps round', (d) => G.transforms.displace(d, [bars() * S.beats * S.sub - 1, S.sub])],
    ['mirror', 'Mirror', 'Played backwards from the one', (d) => G.transforms.mirror(d)],
    ['thin', 'Thinner', 'Drops the soft hits between the beats', (d) => G.transforms.thin(d)],
    ['busy', 'Busier', 'Ghost notes between the hat or ride’s hits', (d) => G.transforms.densify(d)],
  ];
  function transform(id) {
    const T = TRANSFORMS.find((t) => t[0] === id); if (!T || !G) return;
    if (id === 'half' && bars() * 2 > MAX_BARS) { o.announce && o.announce(`Half-time needs ${bars() * 2} bars; a beat holds ${MAX_BARS}`); return; }
    const out = G.toBeat(T[3](docOf()), S.steps);
    if (out.lost) { o.announce && o.announce(`${T[1]} would put ${out.lost} hit${out.lost === 1 ? '' : 's'} between the steps of this grid; nothing changed`); feel('boundary'); return; }
    gesture = null;
    edit((b) => { b.bars = out.beat.bars; b.lanes = out.beat.lanes; b.ext = out.beat.ext; for (const k in b.lanes) delete b.lanes[k].eu; });
    if (S.page >= bars()) S.page = 0;
    feel('snap');
    o.announce && o.announce(T[1]);
    full(true);
  }
  /** The groove, read: hits a beat and how syncopated the drums are, with the middle of the range marked (the band
   *  people most want to move to: Witek et al. 2014). A quiet line, never a score. */
  function readout() {
    if (!G) return null;
    let a = null; try { a = G.analyse(docOf()); } catch { return null; }
    const max = a.sweet[1] * 1.8, pc = (v) => `${clamp((v / max) * 100, 0, 100).toFixed(1)}%`;
    const word = a.syncopation < a.sweet[0] ? 'on the beat' : a.syncopation <= a.sweet[1] ? 'in the pocket' : 'far off the beat';
    return l('div', { class: 'ivdr-read', 'data-k': 'ivdr-read', role: 'img', 'aria-label': `Density ${a.density} hits a beat. Syncopation ${a.syncopation}: ${word}.` },
      l('span', { class: 'ivdr-read-t' }, l('b', null, String(a.density)), ' a beat'),
      l('span', { class: 'ivdr-read-m', 'aria-hidden': 'true' }, l('i', { class: 'ivdr-read-sweet', style: `left:${pc(a.sweet[0])};width:calc(${pc(a.sweet[1])} - ${pc(a.sweet[0])})` }), l('i', { class: 'ivdr-read-at', style: `left:${pc(a.syncopation)}` })),
      l('span', { class: 'ivdr-read-t' }, 'Syncopation: ', l('b', null, word)));
  }
  function timePop() {
    const cur = S.meter, gr = groupsOf();
    const opts = GROUPINGS[cur] || null;
    const swing = o.swing ? o.swing() : null;
    const shape = (g) => l('span', { class: 'ivdr-shape', 'aria-hidden': 'true' }, g.map((n) => l('span', { class: 'ivdr-shape-g' }, Array.from({ length: n }, (_, i) => l('i', { class: i === 0 ? 'is-1' : '' })))));
    const swings = swing != null && o.setSwing && S.sub === 4;
    const title = swings ? (opts ? 'Swing and count' : 'Swing') : 'Count';
    const swv = swings ? SWINGS.reduce((a, s) => (Math.abs(s.v - swing) < Math.abs(a - swing) ? s.v : a), 0) : 0;
    // one heading per thing: a field gets its own label only when the popover holds two
    const part = (name, ...kids) => (swings && opts ? field(name, ...kids) : l('div', { class: 'ivdr-field' }, ...kids));
    return l('section', { class: 'ivdr-popin', 'aria-label': title },
      head(title, null),
      swings ? part('Swing',
        l('div', { class: 'ivdr-opts', role: 'radiogroup', 'aria-label': 'Swing' }, SWINGS.map((x) => l('button', { type: 'button', role: 'radio', class: 'ivdr-opt', 'aria-checked': String(x.v === swv), 'data-k': `ivdr-swing:${x.v}`, onclick: () => { if (x.v !== swv) { o.setSwing(x.v); feel('snap'); paintSwing(); renderPop(); paintCard(); } } }, x.label))),
        l('p', { class: 'ivdr-note' }, 'The off-beats move late on the staff as they do in the sound. Triplet is a full shuffle.')) : null,
      opts ? part('Count it as',
        l('div', { class: 'ivdr-opts', role: 'radiogroup', 'aria-label': 'Grouping' }, opts.map((g) => l('button', { type: 'button', role: 'radio', class: 'ivdr-opt ivdr-grp', 'aria-checked': String(!!gr && g.join() === gr.join()), 'data-k': `ivdr-grp-${g.join('')}`, onclick: () => { applyMeter(cur, g); feel('snap'); } }, l('b', null, g.join('+')), shape(g)))),
        l('p', { class: 'ivdr-note' }, (IB.METERS[cur] || {}).unit === 'eighth' ? 'Long groups feel heavier. The staff wraps at each group so you can see the shape.' : 'Where the bar leans: the count-in and the band accent the start of each group.')) : null,
      o.openMeter ? l('p', { class: 'ivdr-note ivdr-timelink' }, `The song is in ${cur}. `, W({ k: 'ivdr-meter', label: 'Change the time', kind: 'is-link', onClick: () => { closePop(); o.openMeter(); } })) : null);
  }
  // ── the card: the beat, the library, swing and the count (iv-nav v1: the kit is Band's, the time the song's) ──
  function paintCard() {
    const e = libEntry(), gr = groupsOf(), sp = spec();
    const swing = o.swing ? o.swing() || 0 : 0;
    const sw = SWINGS.reduce((a, s) => (Math.abs(s.v - swing) < Math.abs(a.v - swing) ? s : a), SWINGS[0]);
    const lib2 = S.view === 'lib';
    const sub = S.id ? (e ? `${e.genre} · from the library${S.id !== `lib-${e.id}` ? ', changed' : ''}` : 'Your beat') : 'Follows each section’s energy';
    const exp = (k) => String(!!(S.pop && S.pop.kind === k));
    be(card,
      l('div', { class: 'ivdr-card-top' },
        lib2
          ? l('div', { class: 'ivdr-title' }, l('span', { class: 'ivdr-name' }, 'Groove library'), l('small', null, `${(IB.RHYTHMS || []).length} grooves · tap one and the band plays it`))
          : l('button', { type: 'button', class: 'ivdr-title', 'data-k': 'ivdr-beat', 'aria-haspopup': 'dialog', 'aria-expanded': exp('beat'), title: 'Rename, copy, start empty, your beats', onclick: (ev) => openPop({ kind: 'beat' }, ev.currentTarget) },
              l('span', { class: 'ivdr-name' }, name(), l('span', { class: 'ivdr-caret', 'aria-hidden': 'true' })), l('small', null, sub)),
        lib2
          ? W({ k: 'ivdr-libdone', label: 'Done', kind: 'is-small ivdr-libbtn is-on', onClick: closeLib })
          : W({ k: 'ivr-lib-open', label: 'Library', icon: 'library', kind: 'is-small ivdr-libbtn', title: 'Browse the groove library', onClick: openLib })),
      lib2 ? null : l('div', { class: 'ivdr-card-chips' },
        S.sub === 4 && o.setSwing ? l('button', { type: 'button', class: 'ivdr-cchip', 'data-k': 'ivdr-swing-chip', 'aria-haspopup': 'dialog', 'aria-expanded': exp('time'), onclick: (ev) => openPop({ kind: 'time' }, ev.currentTarget) },
          l('small', null, 'Swing'), l('b', null, sw.label)) : null,
        GROUPINGS[S.meter] && o.setMeter ? l('button', { type: 'button', class: 'ivdr-cchip', 'data-k': 'ivdr-count', 'aria-haspopup': 'dialog', 'aria-expanded': exp('time'), onclick: (ev) => openPop({ kind: 'time' }, ev.currentTarget) },
          l('small', null, 'Count'), l('b', null, gr && gr.length > 1 ? groupText(gr) : S.meter)) : null,
        isBassActive() ? l('span', { class: 'ivdr-cchip ivdr-kickchip', 'data-k': 'ivdr-kicklock', title: 'Bass Kick-Lock: align your bass attacks and note releases to these kick steps' },
          l('small', null, 'Kick-Lock'), l('b', null, kickBeatsText())) : null),
      // the line keeps its place from the first paint (the score loads a moment later): the staff below must not move
      lib2 ? null : readout() || l('div', { class: 'ivdr-read' }));
    reanchor();
  }

  // ── the control strip: play, how hard taps write, inspect, undo ──
  function paintCtl() {
    const playing = o.isPlaying ? o.isPlaying() : o.live();
    const starting = o.starting ? o.starting() : false;
    be(ctl,
      W({ k: 'ivdr-play', label: playing ? 'Stop' : starting ? '…' : 'Play', icon: playing ? 'stop' : 'play', kind: `ivdr-playbtn${playing ? ' is-on' : ''}`, title: playing ? 'Stop the band' : 'Play the backing track', onClick: () => { o.togglePlay && o.togglePlay(); setTimeout(paintCtl, 60); } }),
      l('div', { class: 'ivdr-strength ivdr-write', role: 'radiogroup', 'aria-label': 'Taps write' },
        [1, 2, 3, 4].map((i) => l('button', { type: 'button', role: 'radio', class: 'ivdr-sbtn', 'aria-checked': String(S.write === i), 'data-k': `ivdr-write:${i}`, title: `Taps write ${LEVEL[i].toLowerCase()} hits`,
          onclick: () => { S.write = i; feel('detent'); paintCtl(); } }, markIcon('head', i), l('span', null, LEVEL[i])))),
      l('button', { type: 'button', class: 'ivdr-insp', 'aria-pressed': String(S.inspect), 'data-k': 'ivdr-inspect', title: S.inspect ? 'Inspect is on: taps open a step’s details' : 'Inspect: taps open a step’s details instead of writing',
        onclick: () => { S.inspect = !S.inspect; if (!S.inspect && S.pop && S.pop.kind === 'step') closePop(); feel('detent'); paintCtl(); paintHint(); } },
        l('span', { class: 'iv-ico', 'aria-hidden': 'true', html: (window.IntervalIcons && window.IntervalIcons.app.eye) || '' }), l('span', { class: 'ivdr-insp-t' }, 'Inspect')),
      W({ k: 'ivdr-undo', label: '', icon: 'undo', kind: 'is-small ivdr-sq ivdr-undo', disabled: !S.undo.length || null, title: 'Undo (Ctrl+Z)', onClick: undo }));
    root.classList.toggle('is-inspect', S.inspect);
  }
  function paintHint() {
    hint.textContent = S.view === 'lib' ? (tips.libuse ? '' : 'Tap a groove to hear it with the band. It becomes this track’s beat; change it as much as you like.')
      : S.inspect ? 'Inspect: tap a step to see and set its details. Taps don’t write until you turn it off.'
        : !tips.tap && fine ? 'Click to toggle a hit. Drag along a row to paint. Shift adds accents.'
        : !tips.tap ? 'Tap a step to write a hit, tap again to lift it. Drag along a line to paint.'
          : !tips.hold ? 'Hold a hit for chance, rolls, timing and when it plays.'
            : !tips.lane ? 'Tap a sound’s name to mute it, loop it on its own or spread hits evenly.' : '';
    hint.hidden = !hint.textContent;
  }

  // ── following the band: lamps for what is heard, the "now" column for where the loop is ──
  let raf = 0;
  function wake() { if (!raf && root.isConnected && o.live()) raf = requestAnimationFrame(frame); }
  function colFor(e) {
    const T = total();
    const f = e.bar * S.steps + e.at * S.steps;
    return ((Math.round(f) % T) + T) % T;
  }
  function heard(e) {
    const v = 0.55 + 0.5 * Math.pow(Math.min(1, e.v), 1.2);
    flash(e.lane, colFor(e), v);
  }
  function frame() {
    raf = 0;
    if (!root.isConnected) { S.hidden = true; return; }
    if (!o.live()) { setNow(-1); S.lastGs = -1; if (S.nowBar !== -1) { S.nowBar = -1; paintPlayingBar(); } paintCtl(); return; }
    const evs = o.heard ? o.heard() : IB.drumsHeard();
    if (S.visible && S.view === 'grid') {
      const lat = o.embedded ? 0 : latency() * 1000;
      for (const e of evs) if (S.beat.lanes[e.lane]) later(lat, () => heard(e));
      const p = IB.position();
      if (p) {
        // the count-in walks the beats of the first system, so the eye is there when the band comes in
        const gs = p.counting ? -1 - (p.beat || 0) : (p.loopBar || 0) * S.steps + p.step;
        if (gs !== S.lastGs) {
          S.lastGs = gs;
          const bar = p.counting ? 0 : (p.loopBar || 0) % bars();
          const c = p.counting ? Math.min(S.steps - 1, (p.beat || 0) * S.sub) : p.step;
          later(lat, () => {
            if (!o.live()) return;
            if (bar !== S.nowBar) { S.nowBar = bar; paintPlayingBar(); }
            // the view follows the playing bar, unless a finger was on the staff a moment ago
            if (!o.embedded && bars() > 1 && bar !== S.page && !drag && !S.pop && performance.now() - S.held > 2500) showBar(bar);
            setNow(bar === S.page ? c : -1);
          });
        }
      }
    }
    raf = requestAnimationFrame(frame);
  }
  const io = typeof IntersectionObserver !== 'undefined' ? new IntersectionObserver((es) => { for (const e of es) S.visible = e.isIntersecting; if (!S.visible) setNow(-1); }) : null;
  io && io.observe(staff);

  // ── everything ──
  function full(rebuild) {
    paintCard();
    if (S.view === 'lib') { paintCtl(); paintHint(); return; }
    paintBars();
    if (rebuild || sig() !== S.sig) buildStaff(); else paintStaff();
    be(addRow, l('button', { type: 'button', class: 'ivdr-add', 'data-k': 'ivdr-add', 'aria-haspopup': 'dialog', 'aria-expanded': String(!!(S.pop && S.pop.kind === 'add')), disabled: ORDER.every((k) => S.beat.lanes[k]) || null, onclick: (ev) => openPop({ kind: 'add' }, ev.currentTarget) },
      l('span', { class: 'iv-ico', html: (window.IntervalIcons && window.IntervalIcons.app.plus) || '+' }), 'Add a sound'));
    paintCtl();
    paintHint();
    if (S.pop) renderPop();
  }
  const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(() => { if (S.beat && S.view === 'grid' && staff.clientWidth > 0 && sig() !== S.sig) { buildStaff(); if (S.pop) place2(popAnchor && popAnchor.isConnected ? popAnchor : null); } }) : null;
  ro && ro.observe(root);
  // the label column is measured in the face it is set in: measure again once the faces arrive
  try { document.fonts && document.fonts.ready.then(() => { if (S.beat && S.view === 'grid' && staff.isConnected && staff.clientWidth > 0) buildStaff(); }); } catch {}

  load();
  full(true);

  return {
    root,
    /** Call after anything outside changes (style, metre, energy, tempo, kit, play state). Cheap when nothing did. */
    update() {
      if (S.hidden) { S.hidden = false; if (o.live()) IB.drumsHeard(); }
      if (keyNow() !== S.key) { load(); full(); if (S.view === 'lib') paintLibList(); }
      else { paintCard(); paintKickLock(); paintSwing(); paintCtl(); if (S.view === 'grid' && sig() !== S.sig) buildStaff(); }
      wake();
    },
    /** The band started or stopped. */
    tick() { paintCtl(); if (!o.live()) { setNow(-1); if (S.nowBar !== -1) { S.nowBar = -1; paintPlayingBar(); } } wake(); },
    undo,
    openLibrary: openLib,
    get canUndo() { return S.undo.length > 0; },
    clearUndo() { S.undo = []; },
    get beat() { return S.beat; },
    get lit() { return true; },
    destroy() { ro && ro.disconnect(); io && io.disconnect(); cancelAnimationFrame(raf); document.removeEventListener('pointerdown', onDocDown, true); root.remove(); },
  };
}

function ensureDrumStyles() {
  if (document.getElementById('ivdr-styles')) return;
  // Keep the staff in its original cascade position, just before the Jam toolbar.
  const sheet = document.createElement('style');
  sheet.id = 'ivdr-styles';
  sheet.textContent = `@layer components {
/* drum machine v2 */
/* ---------------------------------------------------------------- the drum machine (v2)
   A printed drum staff on the bench: every sound is a line (cymbals up top, kick at the bottom, as in drum
   notation and tab), every hit a printed mark in the neck's shape language (discs for drums, crosses for
   cymbals, triangles for hand percussion), its size how hard. Amber is what is sounding: a mark lights
   when its hit is heard, and a thin amber column stands on the step being played. Crisp edges, solid
   offsets, no glow. Keys and chips are Fieldwork keys: paper, a hairline edge, a hard 2px drop. */
.ivdr {
  /* the canonical tokens (design/palette.py), the bench keys' own material where Fieldwork has one */
  --dr-ink: var(--c-ink, var(--iv-ink));
  --dr-ink-2: var(--c-ink-2, var(--iv-ink-2));
  --dr-ink-3: var(--c-ink-3, var(--iv-ink-3));
  --dr-paper: var(--c-paper, var(--dr-paper));
  --dr-key: var(--fw-key, var(--c-raised));
  --dr-edge: var(--fw-key-edge, var(--c-line));
  --dr-ink-edge: var(--fw-ink-edge, color-mix(in oklab, var(--dr-ink) 70%, black));
  --dr-live: var(--c-lamp, var(--fw-live));
  --dr-tray: var(--c-sunken, var(--fw-rail));
  --dr-num: var(--fw-num, var(--iv-sans));
  --dr-line: color-mix(in srgb, var(--dr-ink) 20%, transparent);
  position: relative; isolation: isolate; display: grid; grid-template-columns: minmax(0, 1fr); gap: 10px; min-width: 0;
  -webkit-tap-highlight-color: transparent;
}
.ivdr :focus-visible { outline: 2px solid var(--dr-ink); outline-offset: 2px; }
:where(.ivdr) button { font: inherit; color: inherit; }

/* a Fieldwork key: paper, hairline edge, a hard drop that disappears when pressed */
.ivdr :is(.ivdr-cchip, .ivdr-thumb, .ivdr-opt, .ivdr-chip, .ivdr-li, .ivdr-kit, .ivdr-title) { -webkit-tap-highlight-color: transparent; }
.ivdr :is(.ivdr-cchip, .ivdr-thumb, .ivdr-opt, .ivdr-chip, .ivdr-li, .ivdr-kit) {
  border: 0; cursor: pointer; color: var(--dr-ink); background: var(--dr-key);
  box-shadow: inset 0 0 0 1px var(--dr-edge), 0 2px 0 var(--dr-edge);
  transition: transform 60ms ease-out, box-shadow 60ms ease-out;
}
.ivdr :is(.ivdr-cchip, .ivdr-thumb, .ivdr-opt, .ivdr-chip, .ivdr-li, .ivdr-kit):active { transform: translateY(2px); box-shadow: inset 0 0 0 1px var(--dr-edge), 0 0 0 var(--dr-edge); transition: none; }

/* ── the card ── */
.ivdr-card {
  display: grid; gap: 10px; padding: 12px 12px 12px 14px; border-radius: 14px;
  /* flat: the card is content, its chips are the keys */
  background: none; box-shadow: none; padding: 4px 2px 2px;
}
.ivdr-card-top { display: flex; align-items: flex-start; justify-content: space-between; gap: 10px; min-width: 0; }
.ivdr-title { display: grid; gap: 2px; min-width: 0; padding: 2px 4px 2px 0; margin: -2px 0; border: 0; background: none; text-align: left; cursor: pointer; border-radius: 8px; }
div.ivdr-title { cursor: default; }
.ivdr-name { display: flex; align-items: center; gap: 8px; min-width: 0; font-family: var(--iv-serif); font-size: var(--iv-t-h3); font-weight: 500; line-height: 1.2; color: var(--dr-ink); }
.ivdr-name { overflow: hidden; text-overflow: ellipsis; }
.ivdr-title small { font-size: var(--iv-t-s); line-height: 1.3; color: var(--dr-ink-3); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.ivdr-caret { flex: 0 0 auto; width: 8px; height: 8px; margin-top: -3px; border-right: 1.7px solid currentColor; border-bottom: 1.7px solid currentColor; transform: rotate(45deg); opacity: .6; transition: transform .15s; }
.ivdr-title[aria-expanded=true] .ivdr-caret { transform: rotate(-135deg); margin-top: 5px; }
.ivdr-libbtn { flex: 0 0 auto; min-height: 40px; }
.ivdr .ivdr-libbtn.is-on { background: var(--dr-ink); color: var(--dr-paper); border-color: var(--dr-ink); }
.ivdr-card-chips { display: flex; gap: 8px; overflow-x: auto; scrollbar-width: none; padding: 1px 1px 3px; margin: -1px -1px -3px; }
.ivdr-card-chips::-webkit-scrollbar { display: none; }
.ivdr-cchip { flex: 0 0 auto; display: inline-flex; align-items: baseline; gap: 7px; min-height: 40px; padding: 0 13px; border-radius: 10px; white-space: nowrap; }
.ivdr-cchip small { font-size: var(--iv-t-xs); font-weight: 650; letter-spacing: .07em; text-transform: uppercase; color: var(--dr-ink-3); }
.ivdr-cchip b { font-family: var(--dr-num); font-size: var(--iv-t-m); font-weight: 650; font-variant-numeric: tabular-nums; }
.ivdr-cchip span { font-size: var(--iv-t-s); color: var(--dr-ink-3); font-variant-numeric: tabular-nums; }
.ivdr-cchip[aria-expanded=true] { box-shadow: inset 0 0 0 2px var(--dr-ink), 0 1px 0 var(--dr-edge); transform: translateY(1px); }
.ivdr-cchip:disabled { opacity: .5; cursor: default; }

/* ── bars ── */
.ivdr-barsrow { display: flex; align-items: center; gap: 8px; min-height: 40px; }
.ivdr-barslab { font-size: var(--iv-t-s); font-weight: 650; letter-spacing: .07em; text-transform: uppercase; color: var(--dr-ink-3); white-space: nowrap; }
.ivdr-thumbs { display: flex; gap: 6px; }
.ivdr-thumb { position: relative; display: grid; place-items: center; width: 54px; height: 38px; padding: 0; border-radius: 9px; overflow: hidden; }
.ivdr-thumb-n { position: absolute; left: 5px; top: 2px; font-family: var(--dr-num); font-size: var(--iv-t-xs); font-weight: 700; color: var(--dr-ink-3); font-variant-numeric: tabular-nums; }
.ivdr-thumb-s { width: 40px; height: 16px; margin-top: 8px; overflow: visible; }
.ivdr-thumb-s path { stroke: var(--dr-ink); stroke-width: 2.4; stroke-linecap: round; fill: none; opacity: .75; }
.ivdr-thumb.is-on { box-shadow: inset 0 0 0 2px var(--dr-ink), 0 2px 0 var(--dr-edge); }
.ivdr-thumb.is-on .ivdr-thumb-n { color: var(--dr-ink); }
.ivdr-thumb.is-play::before { content: ""; position: absolute; left: 50%; top: 0; margin-left: -4px; border: 4px solid transparent; border-bottom: 0; border-top: 4.5px solid var(--dr-ink); }
.ivdr-addbar { min-height: 38px; }

/* ── the staff ── */
.ivdr-staff {
  --rl: 22px;
  display: grid; gap: 12px; padding: 8px 6px 8px 4px; border-radius: 14px;
  background: var(--dr-tray); box-shadow: var(--fw-tray, none);
  touch-action: pan-y; user-select: none; -webkit-user-select: none; -webkit-touch-callout: none;
}
.ivdr-sys {
  position: relative; display: grid; justify-content: start;
  grid-template-columns: var(--lw) repeat(var(--n), var(--cw));
  grid-template-rows: var(--rl) repeat(var(--lanes), var(--rh));
}
.ivdr-lane, .ivdr-ruler { display: contents; }
.ivdr-bands { position: absolute; inset: var(--rl) 0 0 0; pointer-events: none; z-index: 0; }
.ivdr-band { position: absolute; top: 0; bottom: 0; border-left: 1px solid color-mix(in srgb, var(--dr-ink) 13%, transparent); }
.ivdr-band.is-alt { background: color-mix(in srgb, var(--dr-ink) 4.5%, transparent); }
.ivdr-band.is-grp { border-left: 1.5px solid color-mix(in srgb, var(--dr-ink) 30%, transparent); }
.ivdr-sys:first-child .ivdr-band:first-child { border-left: 2.5px solid color-mix(in srgb, var(--dr-ink) 62%, transparent); }
.ivdr-band:last-child::after { content: ""; position: absolute; top: 0; bottom: 0; right: 0; border-right: 1px solid color-mix(in srgb, var(--dr-ink) 13%, transparent); }
.ivdr-sys:last-child .ivdr-band:last-child::after { border-right: 2.5px solid color-mix(in srgb, var(--dr-ink) 62%, transparent); }

/* the count */
.ivdr-ct { z-index: var(--z-base); display: grid; place-items: end center; padding-bottom: 3px; font-family: var(--dr-num); font-size: var(--iv-t-xs); line-height: 1; color: var(--dr-ink-3); font-variant-numeric: tabular-nums; }
.ivdr-ct.is-b { font-size: var(--iv-t-s); font-weight: 700; color: var(--dr-ink-2); }
.ivdr-ct.is-b.is-grp { color: var(--dr-ink); }
.ivdr-ct.is-d { opacity: .55; }

/* a sound's name, with the lamp that lights when it plays */
.ivdr-lab {
  grid-column: 1; z-index: var(--z-base); display: flex; align-items: center; gap: 7px; min-width: 0; padding: 0 4px 0 4px; margin-right: 2px;
  border: 0; border-radius: 8px; background: none; text-align: left; cursor: pointer;
  font-size: var(--iv-t-s); font-weight: 650; line-height: 1.05; letter-spacing: -.01em; color: var(--dr-ink-2);
}
.ivdr .ivdr-lab { font-size: var(--iv-t-k); font-weight: 550; letter-spacing: 0; }
.ivdr-lab:active, .ivdr-lab[aria-expanded=true] { background: color-mix(in srgb, var(--dr-ink) 8%, transparent); color: var(--dr-ink); }
.ivdr-labt { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.ivdr-led { position: relative; flex: 0 0 auto; width: 8px; height: 8px; border-radius: 50%; background: color-mix(in srgb, var(--dr-ink) 22%, transparent); }
.ivdr-led b { position: absolute; inset: -1px; border-radius: 50%; background: var(--dr-live); opacity: 0; }
.ivdr-lab.is-muted { color: var(--dr-ink-3); }
.ivdr-lab.is-muted .ivdr-labt { text-decoration: line-through; text-decoration-thickness: 1.5px; }
.ivdr-lab.is-muted .ivdr-led { background: none; box-shadow: inset 0 0 0 1.5px color-mix(in srgb, var(--dr-ink) 35%, transparent); }
.ivdr-lab.is-new { animation: ivdr-new .9s ease-out; }
@keyframes ivdr-new { 0%, 40% { background: color-mix(in srgb, var(--dr-ink) 12%, transparent); } }

/* a step: the printed line through it, a dot where a hit can go */
.ivdr-cell {
  position: relative; z-index: auto; display: flex; align-items: center; justify-content: center; gap: 1px;
  min-width: 0; padding: 0; border: 0; border-radius: 8px; background: transparent; cursor: pointer; touch-action: pan-y;
}
.ivdr-cell::before { content: ""; position: absolute; left: 0; right: 0; top: 50%; height: 1px; margin-top: -.5px; background: var(--dr-line); pointer-events: none; }
.ivdr-cell::after { content: ""; position: absolute; left: 50%; top: 50%; width: 4px; height: 4px; margin: -2px 0 0 -2px; border-radius: 50%; background: color-mix(in srgb, var(--dr-ink) 26%, transparent); pointer-events: none; }
.ivdr-cell.is-beat::after { width: 5px; height: 5px; margin: -2.5px 0 0 -2.5px; background: color-mix(in srgb, var(--dr-ink) 46%, transparent); }
.ivdr-cell:not([data-v="0"])::after { display: none; }
.ivdr-cell.is-down { background: color-mix(in srgb, var(--dr-ink) 10%, transparent); }
.ivdr-cell.is-sel { box-shadow: inset 0 0 0 2px var(--dr-ink); }
.ivdr-cell.is-end { box-shadow: inset -2px 0 0 color-mix(in srgb, var(--dr-ink) 55%, transparent); }
.ivdr-cell.is-end.is-sel { box-shadow: inset 0 0 0 2px var(--dr-ink); }
.ivdr-cell.is-echo .ivdr-g { opacity: .3; }
.ivdr-cell[data-m="1"] .ivdr-g { color: var(--dr-ink-3); opacity: .55; }
.ivdr-cell:focus-visible { outline-offset: -2px; }

/* the marks: printed noteheads, all one size. How hard is written the way a drummer reads it: an accent wedge,
   plain, lighter ink for soft, bracketed and lighter for a ghost. Rolls are tremolo slashes. */
.ivdr-cell { --gs: calc(min(var(--cw, 40px), var(--rh, 40px)) * .94); }
.ivdr-cell.is-off8 { --sw: calc(var(--swing, 0) * .667 * var(--cw, 40px)); }
.ivdr-g { position: relative; z-index: var(--z-base); flex: 0 0 auto; display: block; width: var(--gs); height: var(--gs); overflow: visible; color: var(--dr-ink); fill: currentColor; stroke: none; transform: translateX(var(--sw, 0px)); pointer-events: none; }
.ivdr-g .s { fill: none; stroke: currentColor; stroke-width: 1.9; stroke-linecap: round; stroke-linejoin: round; }
.ivdr-g .t { stroke-width: 1.35; }
.ivdr-g .p { stroke-width: 1.35; }
.ivdr-g .w { stroke-width: 2.7; }
.ivdr-g.is-light { color: var(--dr-ink-2); }
.ivdr-g.is-ghost { color: var(--dr-ink-3); }
/* light: a pool cast under the printed head while the drum sounds (Bloom). The head keeps its ink. */
/* the fallback where there is no lit paper (no WebGL): the lit layer's pool in CSS, the same cos/r^2 profile, added
   light only (screen), decaying with the drum; it does not grow. On lit paper the lit layer's own lamp is used. */
.ivdr-lt {
  position: absolute; z-index: 0; left: 50%; top: 50%; width: calc(var(--gs) * 2.4); height: calc(var(--gs) * 2.4); margin: calc(var(--gs) * -1.2) 0 0 calc(var(--gs) * -1.2);
  border-radius: 50%; mix-blend-mode: screen; opacity: 0; transform: translateX(var(--sw, 0px)); pointer-events: none;
  background: radial-gradient(closest-side, var(--dr-live), color-mix(in srgb, var(--dr-live) 87.9%, transparent) 12.5%, color-mix(in srgb, var(--dr-live) 62.5%, transparent) 25%, color-mix(in srgb, var(--dr-live) 39.3%, transparent) 37.5%, color-mix(in srgb, var(--dr-live) 23.3%, transparent) 50%, color-mix(in srgb, var(--dr-live) 13.1%, transparent) 62.5%, color-mix(in srgb, var(--dr-live) 6.7%, transparent) 75%, color-mix(in srgb, var(--dr-live) 2.7%, transparent) 87.5%, transparent);
}
.ivdr-tag { position: absolute; left: 0; right: 0; bottom: 1px; font-family: var(--dr-num); font-style: normal; font-size: 9.5px; font-weight: 650; line-height: 1; letter-spacing: .01em; text-align: center; color: var(--dr-ink-3); font-variant-numeric: tabular-nums; pointer-events: none; white-space: nowrap; }
/* a small glyph on a key (strength, add-a-sound) follows the key's ink */
.ivdr-gi { display: block; width: var(--gi, 26px); height: var(--gi, 26px); }
.ivdr-gi .ivdr-g { --gs: 100%; color: inherit; }
.ivdr-gi .ivdr-g.is-light { opacity: .74; }
.ivdr-gi .ivdr-g.is-ghost { opacity: .6; }

/* now: the step being played, marked in ink (current state is ink, never light) */
.ivdr-now { position: absolute; top: 0; bottom: 0; left: var(--lw); width: var(--cw); z-index: var(--z-base); display: none; pointer-events: none; background: linear-gradient(transparent var(--rl), color-mix(in srgb, var(--dr-ink) 7%, transparent) var(--rl)); border-radius: 0 0 6px 6px; will-change: transform; }
.ivdr-now.is-on { display: block; }
.ivdr-now::before { content: ""; position: absolute; left: 50%; width: 0; height: 0; top: calc(var(--rl) - 6px); margin-left: -4.5px; border: 4.5px solid transparent; border-bottom: 0; border-top: 5px solid var(--dr-ink); }

.ivdr-add { display: flex; align-items: center; justify-content: center; gap: 8px; width: 100%; min-height: 42px; border: 1.5px dashed color-mix(in srgb, var(--dr-ink) 28%, transparent); border-radius: 12px; background: none; color: var(--dr-ink-2); font-size: var(--iv-t-k); font-weight: 600; cursor: pointer; }
.ivdr-add:active { background: color-mix(in srgb, var(--dr-ink) 6%, transparent); }
.ivdr-add[aria-expanded=true] { border-style: solid; border-color: var(--dr-ink); color: var(--dr-ink); }
.ivdr-add .iv-ico { width: 18px; height: 18px; }
.ivdr-add:disabled { display: none; }

/* ── the control strip ── */
.ivdr-ctl { display: flex; align-items: center; gap: 8px; min-width: 0; }
.ivdr-ctl > * { flex: 0 0 auto; }
.ivdr .ivdr-playbtn { min-width: 86px; min-height: 48px; border-radius: 12px; background: var(--dr-ink); color: var(--dr-paper); border-color: var(--dr-ink); box-shadow: 0 2px 0 var(--dr-ink-edge); font-weight: 650; }
.ivdr .ivdr-playbtn:active { transform: translateY(2px); box-shadow: none; }
.ivdr-strength { display: inline-flex; gap: 3px; padding: 3px; border-radius: 12px; background: color-mix(in srgb, var(--dr-ink) 7%, transparent); }
.ivdr-sbtn { position: relative; display: grid; justify-items: center; align-content: center; gap: 3px; min-width: 44px; min-height: 42px; padding: 3px 4px 2px; border: 0; border-radius: 9px; background: none; color: var(--dr-ink-3); cursor: pointer; }
.ivdr-sbtn .ivdr-gi { --gi: 26px; margin-top: -2px; }
.ivdr-sbtn span { font-size: 9.5px; font-weight: 650; letter-spacing: .03em; line-height: 1; }
.ivdr-sbtn[aria-checked=true] { color: var(--dr-ink); background: var(--dr-key); box-shadow: inset 0 0 0 1px var(--dr-edge), 0 2px 0 var(--dr-edge); }
.ivdr-sbtn:active { transform: translateY(1px); }
.ivdr-sbtn-off { width: 14px; height: 14px; border-radius: 50%; box-shadow: inset 0 0 0 1.5px currentColor; position: relative; }
.ivdr-sbtn-off::after { content: ""; position: absolute; left: -2px; right: -2px; top: 50%; height: 1.5px; margin-top: -.75px; background: currentColor; transform: rotate(-45deg); }
.ivdr-write { flex: 0 1 auto; }
.ivdr-insp { display: inline-flex; align-items: center; justify-content: center; gap: 7px; min-height: 44px; padding: 0 13px; border: 0; border-radius: 11px; cursor: pointer; font-size: var(--iv-t-k); font-weight: 600; color: var(--dr-ink-2); background: var(--dr-key); box-shadow: inset 0 0 0 1px var(--dr-edge), 0 2px 0 var(--dr-edge); transition: transform 60ms ease-out; }
.ivdr-insp .iv-ico { width: 19px; height: 19px; display: inline-grid; }
.ivdr-insp .iv-ico svg { width: 19px; height: 19px; }
.ivdr-insp:active { transform: translateY(2px); box-shadow: inset 0 0 0 1px var(--dr-edge); }
.ivdr .ivdr-insp[aria-pressed=true] { background: var(--dr-ink); color: var(--dr-paper); box-shadow: 0 2px 0 var(--dr-ink-edge); }
.ivdr-sq { min-width: 42px; padding: 0 8px; justify-content: center; }
.ivdr-undo { margin-left: auto; }
.ivdr.is-inspect .ivdr-staff { box-shadow: var(--fw-tray, none), inset 0 0 0 2px color-mix(in srgb, var(--dr-ink) 40%, transparent); }
.ivdr.is-inspect .ivdr-cell { cursor: help; }
.ivdr-hint { margin: -2px 2px 0; font-family: var(--iv-serif); font-style: italic; font-size: var(--iv-t-s); line-height: 1.4; color: var(--dr-ink-3); }

/* ── popovers ── */
.ivdr-pop {
  position: absolute; left: 6px; z-index: var(--z-popover); box-sizing: border-box; padding: 12px 14px 14px; border-radius: 14px;
  background: var(--c-raised, var(--dr-key)); color: var(--dr-ink);
  box-shadow: 0 0 0 1px var(--dr-edge), 0 3px 0 var(--dr-edge), 0 22px 44px -22px rgba(24, 24, 20, .5);
  animation: ivdr-pop .16s var(--fw-reveal, ease-out);
}
.ivdr-pop[hidden] { display: none; }
.ivdr-pop::before { content: ""; position: absolute; top: -6px; left: calc(var(--px, 50%) - 6px); width: 12px; height: 12px; background: inherit; transform: rotate(45deg); box-shadow: -1px -1px 0 0 var(--dr-edge); border-radius: 2px 0 0 0; }
@keyframes ivdr-pop { from { opacity: 0; transform: translateY(-5px); } }
.ivdr-popin { position: relative; display: grid; gap: 12px; }
.ivdr-pop-h { display: flex; align-items: flex-start; justify-content: space-between; gap: 10px; }
.ivdr-pop-h h4 { margin: 0; font-family: var(--iv-serif); font-weight: 500; font-size: var(--iv-t-l); line-height: 1.2; color: var(--dr-ink); }
.ivdr-pop-h small { display: block; margin-top: 2px; font-size: var(--iv-t-s); color: var(--dr-ink-3); }
.ivdr-fields { display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 12px 20px; }
.ivdr-field { display: grid; gap: 6px; min-width: 0; align-content: start; }
.ivdr-field .iv-seg { max-width: 100%; overflow-x: auto; scrollbar-width: none; }
.ivdr-pop .iv-seg button { padding: 0 11px; }
.ivdr-row { display: flex; flex-wrap: wrap; align-items: center; gap: 6px 8px; }
.ivdr-acts { gap: 8px; }
.ivdr-menu { display: flex; flex-wrap: wrap; gap: 8px; }
.ivdr-val { min-width: 74px; text-align: center; font-family: var(--dr-num); font-size: var(--iv-t-m); font-weight: 650; font-variant-numeric: tabular-nums; color: var(--dr-ink); }
.ivdr-note { margin: 0; font-family: var(--iv-serif); font-style: italic; font-size: var(--iv-t-s); line-height: 1.4; color: var(--dr-ink-3); }
.ivdr-chips, .ivdr-opts { display: flex; flex-wrap: wrap; gap: 6px; }
.ivdr-chip { display: inline-flex; align-items: center; gap: 7px; min-height: 36px; padding: 0 12px; border-radius: 999px; font-size: var(--iv-t-s); font-weight: 550; white-space: nowrap; }
.ivdr-chip.is-on, .ivdr-chip[aria-pressed=true] { background: var(--dr-ink); color: var(--dr-paper); box-shadow: 0 2px 0 var(--dr-ink-edge); }
.ivdr-chip-mk .ivdr-gi { --gi: 22px; }
.ivdr-opt { display: inline-flex; align-items: center; gap: 8px; min-width: 50px; min-height: 38px; justify-content: center; padding: 0 10px; border-radius: 9px; font-family: var(--dr-num); font-size: var(--iv-t-k); font-weight: 650; font-variant-numeric: tabular-nums; color: var(--dr-ink-2); }
.ivdr-opt[aria-checked=true] { color: var(--dr-paper); background: var(--dr-ink); box-shadow: 0 2px 0 var(--dr-ink-edge); }
.ivdr-shape { display: inline-flex; gap: 5px; align-items: center; }
.ivdr-shape-g { display: inline-flex; gap: 2px; }
.ivdr-shape i { width: 5px; height: 5px; border-radius: 50%; background: currentColor; opacity: .4; }
.ivdr-shape i.is-1 { opacity: 1; width: 6px; height: 6px; }
.ivdr-rename .iv-input { width: 100%; }
.ivdr-steppop .ivdr-strength { width: 100%; justify-content: space-between; }
.ivdr-steppop .ivdr-sbtn { flex: 1 1 0; }

/* kits */

/* ── the library ── */
.ivdr.is-lib :is(.ivdr-barsrow, .ivdr-staff, .ivdr-addrow) { display: none; }
.ivdr-lib { display: grid; gap: 10px; min-width: 0; }
.ivdr-lib[hidden] { display: none; }
.ivdr-findwrap { position: relative; display: block; }
.ivdr-findic { position: absolute; left: 12px; top: 50%; width: 18px; height: 18px; margin-top: -9px; color: var(--dr-ink-3); pointer-events: none; }
.ivdr-findic svg { width: 18px; height: 18px; }
.ivdr-find { width: 100%; min-height: 44px; padding-left: 38px; }
.ivdr-libchips { display: grid; gap: 6px; }
.ivdr-chiprow { display: flex; gap: 6px; overflow-x: auto; scrollbar-width: none; padding: 1px 1px 3px; margin: -1px -1px -3px; }
.ivdr-chiprow::-webkit-scrollbar { display: none; }
.ivdr-chiprow .ivdr-chip { flex: 0 0 auto; }
.ivdr-libl { display: grid; gap: 7px; max-height: min(calc(62*var(--iv-vh,1vh)), 560px); overflow-y: auto; overscroll-behavior: contain; padding: 2px 2px 6px; margin: -2px -2px 0; }
.ivdr-li { display: grid; grid-template-columns: 70px 1fr; align-items: center; gap: 10px; min-height: 56px; padding: 6px 12px 6px 8px; border-radius: 12px; text-align: left; }
.ivdr-li-pv { display: grid; place-items: center; width: 70px; height: 34px; border-radius: 8px; background: color-mix(in srgb, var(--dr-ink) 5%, transparent); }
.ivdr-li-s { width: 62px; height: 22px; overflow: visible; }
.ivdr-li-s path { fill: none; stroke: var(--dr-ink); stroke-width: 2.6; stroke-linecap: round; }
.ivdr-li-pv.is-style path { stroke-width: 1.5; stroke-dasharray: 2 4; opacity: .6; }
.ivdr-li-t { display: grid; gap: 2px; min-width: 0; }
.ivdr-li-t b { font-size: var(--iv-t-m); font-weight: 650; line-height: 1.2; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.ivdr-li-t small { font-size: var(--iv-t-s); color: var(--dr-ink-3); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.ivdr-li.is-on { box-shadow: inset 0 0 0 2px var(--dr-ink), 0 2px 0 var(--dr-edge); }
.ivdr-li.is-on .ivdr-li-pv { background: var(--dr-ink); }
.ivdr-li.is-on .ivdr-li-s path { stroke: var(--dr-paper); }
.ivdr-li-none { padding: 8px 4px; }

/* phones: the staff takes the sheet's margins, the strip's keys keep their pictures and lose their words */
@media (max-width: 640px) {
  .ivdr-staff { margin-inline: -10px; border-radius: 12px; }
  .ivdr > :is(.ivl-under, .ivl-over) { border-radius: 12px; }
  .ivdr-ctl { gap: 6px; }
  .ivdr .ivdr-playbtn { min-width: 54px; padding: 0 12px; }
  .ivdr .ivdr-playbtn .iv-btn-t, .ivdr-insp-t { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; }
  .ivdr-insp { min-width: 46px; padding: 0 10px; }
  .ivdr-sbtn { min-width: 41px; }
  .ivdr-name { font-size: var(--iv-t-l); }
}
@media (max-width: 640px) {
  .ivdr-sbtn { min-width: 37px; }
  .ivdr-write .ivdr-sbtn span { font-size: 8.5px; }
}
@media (prefers-reduced-motion: reduce) {
  .ivdr-pop { animation: none; }
  .ivdr :is(.ivdr-cchip, .ivdr-thumb, .ivdr-opt, .ivdr-chip, .ivdr-li, .ivdr-kit) { transition: none; }
}
.iv[data-motion=reduce] .ivdr-pop { animation: none; }

/* Lamplight (dark): the same marks in light ink on the dark bench */
.iv[data-theme=dark] .ivdr { --dr-line: color-mix(in srgb, var(--dr-ink) 22%, transparent); }
.iv[data-theme=dark] .ivdr :is(.ivdr-cchip, .ivdr-thumb, .ivdr-opt, .ivdr-chip, .ivdr-li, .ivdr-kit) { box-shadow: inset 0 0 0 1px var(--dr-edge), 0 2px 0 rgba(0, 0, 0, .55); }
.iv[data-theme=dark] .ivdr :is(.ivdr-cchip, .ivdr-thumb, .ivdr-opt, .ivdr-chip, .ivdr-li, .ivdr-kit):active { box-shadow: inset 0 0 0 1px var(--dr-edge); }
.iv[data-theme=dark] .ivdr :is(.ivdr-thumb.is-on, .ivdr-li.is-on, .ivdr-kit.is-on) { box-shadow: inset 0 0 0 2px var(--dr-ink), 0 2px 0 rgba(0, 0, 0, .55); }
.iv[data-theme=dark] .ivdr-playbtn { box-shadow: 0 2px 0 rgba(0, 0, 0, .55); }
.iv[data-theme=dark] .ivdr-pop { box-shadow: 0 0 0 1px var(--dr-edge), 0 3px 0 rgba(0, 0, 0, .6), 0 22px 44px -18px rgba(0, 0, 0, .8); }

/* the paper edge under each printed mark (the fallback's lamp only): by night the pale ink would sink into the pool, so
   the head keeps a hairline of paper round it (an edge, not a halo: no blur). Without lit paper the cutouts keep a
   small contact shadow along the room's light (offset, so not a glow) */
.ivdr-staff:not(.ivl-lit) .ivdr-cell .ivdr-g { filter: drop-shadow(0.5px 0.9px 0.5px rgba(20, 24, 32, .28)); }
.iv[data-theme=dark] .ivdr-staff:not(.ivl-lit) .ivdr-cell .ivdr-g { filter: drop-shadow(0.5px 0.9px 0.5px rgba(0, 0, 0, .6)); }
.ivdr-g .ko { display: none; }
.iv[data-theme=dark] .ivdr-cell .ivdr-g .ko { display: inline; }
.ivdr-g .ko > * { fill: var(--dr-paper); stroke: var(--dr-paper); stroke-width: 1.7; stroke-linejoin: round; }
.ivdr-g .ko > .s { fill: none; stroke-width: 3.6; }
.ivdr-g .ko > .s.w { stroke-width: 4.4; }
.ivdr-g .ko > .s.t, .ivdr-g .ko > .s.p { stroke-width: 3.1; }

/* ── on lit paper (drum machine v2.2) ──
   The staff is a sheet of the neck's own paper, drawn by the lit layer under the HTML. Its names, lines, counts and
   notes are printed into that paper as ink (fw-printed), and the HTML copies rest: they stay for touch, focus and
   reading aloud. Selection, the press, the playing step and the loop end stay as HTML ink over the sheet. */
.ivdr-staff.ivl-lit { background: transparent; box-shadow: none; }
.ivdr > :is(.ivl-under, .ivl-over) { border-radius: 14px; }
.ivdr-staff.ivl-lit .ivdr-lt { display: none; }
.ivdr-staff.ivl-lit.fw-printed :is(.ivdr-bands, .ivdr-ct, .ivdr-labt, .ivdr-led, .ivdr-tag) { visibility: hidden; }
/* drum machine v2.3: the symbols are paper cutouts lying on the sheet. The face is this SVG; the lit paper draws the
   contact shadow under it and the light behind it (a lamp under the cutout), so no paper edge is needed on top. */
.iv .ivdr-staff.ivl-lit .ivdr-cell .ivdr-g .ko { display: none; }
.ivdr-staff.ivl-lit.fw-printed .ivdr-cell::before, .ivdr-staff.ivl-lit.fw-printed .ivdr-cell::after { visibility: hidden; }
}`;
  const toolbar = document.getElementById('iv-drums');
  if (toolbar) toolbar.before(sheet);
  else document.head.appendChild(sheet);

  const st = document.createElement('style');
  st.textContent = '@layer views{.ivdr-cell.is-cov .ivdr-g{opacity:.28}.ivdr-thumbs{flex:0 1 auto;min-width:0;overflow-x:auto;scrollbar-width:none;padding:2px 1px 4px}.ivdr-thumbs::-webkit-scrollbar{display:none}.ivdr-thumb{flex:0 0 auto}'
    + '.ivdr-read{display:flex;align-items:center;gap:10px;margin-top:8px;height:20px;white-space:nowrap;overflow:hidden;font-size:var(--iv-t-s);color:var(--dr-ink-3)}.ivdr-read b{color:var(--dr-ink);font-weight:650;font-variant-numeric:tabular-nums}'
    + '.ivdr-read-m{position:relative;flex:1 1 auto;max-width:120px;height:10px;border-bottom:1px solid var(--dr-ink-3)}.ivdr-read-sweet{position:absolute;bottom:0;height:5px;background:color-mix(in srgb,var(--dr-ink) 16%,transparent)}'
    + '.ivdr-read-at{position:absolute;bottom:0;width:2px;height:10px;margin-left:-1px;background:var(--dr-ink)}.ivdr-xf{flex:1 1 100%}'
    + '.ivdr-ct.is-kicklock{position:relative;color:var(--iv-b,#23509C);font-weight:700}'
    + '.ivdr-ct.is-kicklock::after{content:"";position:absolute;left:50%;bottom:0;width:8px;height:2px;margin-left:-4px;border-radius:1px;background:var(--iv-b,#23509C)}'
    + '.ivdr-cell.is-kicklock{background:linear-gradient(90deg,transparent calc(50% - .5px),color-mix(in srgb,var(--iv-b,#23509C) 16%,transparent) calc(50% - .5px),color-mix(in srgb,var(--iv-b,#23509C) 16%,transparent) calc(50% + .5px),transparent calc(50% + .5px))}'
    + '.ivdr-cchip.ivdr-kickchip{cursor:default;box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--iv-b,#23509C) 42%,var(--dr-edge))}'
    + '.ivdr-cchip.ivdr-kickchip small{color:var(--iv-b,#23509C)}}';
  document.head.appendChild(st);
}
window.IntervalBand.mountRhythm = mountRhythm;
})();
