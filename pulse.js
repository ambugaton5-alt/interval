/* Interval · the metronome (rhythm engine v1, phase 3; 5 Dec 2026). Not built: edit it in place; its CSS is inside.
   Loaded on first use by blocks/67-iv-rhythm-hook.js (the pulse chip), with the score (groove.js). Canon:
   dev/design/RHYTHM.md. The metronome is a rhythm with one click lane, so it gets what the engine has: played by the
   band's worklet on exact frames (IntervalBand.playPlan), a bar at a time, so a change lands at the next bar.
   What it does, and why (the plan's research):
    · A travelling lamp, not a blink. A bead runs along a printed rail and lands on each beat with a contact shadow that
      tightens at the moment of impact: a moving target with a point of impact is what the eye can synchronise to
      (Ammirante et al. 2016); flashes are not. Reduced motion: the bead steps.
    · Thin the click. Practising only with a click trains following; the self-timing network works when the click
      stops (the Instrumentalist on Rao et al.). Silent bars, 2 and 4, one a bar, off-beats, a ramp from full to sparse.
    · Accents and subdivisions per beat, a grouping for odd metres (7/8 as 2+2+3), counted under the rail as Tess counts.
    · Tempo trainer: +n bpm every k bars up to a ceiling; "I slipped" takes it back.
    · A circle lens: the bar as a clock face, for symmetry and for seeing a grouping (Groove Pizza).
    · Haptics only reinforce (one strike on the one, if asked); the click and the lamp carry the time. */
(() => {
'use strict';
const H = window.IVHost, G = window.IntervalGroove, R = window.IntervalRhythm;
const el = H.el, btn = H.button, seg = H.segmented;
const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.dataset.motion === 'reduce';
const haptic = (k, v) => { try { window.IntervalFeel && window.IntervalFeel.haptic(k, v); } catch (e) {} };
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const METRES = ['2/4', '3/4', '4/4', '5/4', '6/8', '7/8', '9/8', '12/8'];
const GROUPINGS = { '5/4': [[3, 2], [2, 3]], '7/8': [[2, 2, 3], [3, 2, 2], [2, 3, 2]], '9/8': [[2, 2, 2, 3], [3, 3, 3]], '5/8': [[3, 2], [2, 3]] };
const VOICES = [{ value: 'W', label: 'Woodblock' }, { value: 'V', label: 'Claves' }, { value: 'X', label: 'Side stick' }, { value: 'H', label: 'Hi-hat' }, { value: 'B', label: 'Bell' }];
const THINS = [
  { value: 'none', label: 'Every beat' }, { value: 'bars', label: 'Silent bars' }, { value: 'two-four', label: '2 and 4' },
  { value: 'one', label: 'One a bar' }, { value: 'off', label: 'Off-beats' }, { value: 'ramp', label: 'Fade out' },
];
const THIN_WORDS = {
  none: 'A click on every beat.', bars: 'Bars of clicks, then bars of silence: keep the time yourself, and see if you land with it when it comes back.',
  'two-four': 'Only 2 and 4, where a drummer’s snare would be. You supply 1 and 3.', one: 'One click a bar, on the one. The rest is yours.',
  off: 'Only the and of each beat: the click pulls against you until you feel where the beat really is.', ramp: 'Starts on every beat and thins, bar by bar, to one a bar, then to silent bars.',
};
const SWINGS = [{ value: '0', label: 'Straight' }, { value: '0.35', label: 'Light' }, { value: '0.65', label: 'Jazz' }, { value: '0.85', label: 'Shuffle' }];
const STRENGTH = [1, 0.5, 0, -1]; // accent, medium, plain, silent

const S = { countEls: [], dlg: null, ui: null, playing: false, raf: 0, pass: 0, trainer: null, trainerKey: '', gen: 0, taps: [], tapTimer: 0, tapEma: null, lastBar: -1, hand: null, editingBpm: false, keyBound: false,
  pocketOn: false, pocketStartedMic: false, pocketUnsub: null, pocketHits: [], pocketLast: null, pocketStatus: '' };
const P = () => R.pulse;
const meter = () => {
  const m = G.meterOf(P().meter);
  // The plan thins clicks against the metre's groups. Keep these in sync
  // with the player's chosen grouping, including 7/8 in 3 + 2 + 2.
  const selected = GROUPINGS[P().meter]?.find(g => g.join() === String(P().groups));
  if (selected) m.groups = selected;
  return m;
};
const groups = () => G.groupsOf(meter());
const accents = () => { const M = meter(), a = P().accents; if (a && a.length === M.beats) return a; const st = new Set(); let x = 0; for (const g of groups()) { st.add(x); x += g; } return Array.from({ length: M.beats }, (_, i) => (i === 0 ? 1 : st.has(i) && groups().length < M.beats ? 0.5 : 0)); };
const subs = () => { const M = meter(), s = P().sub; return Array.isArray(s) && s.length === M.beats ? s : Array.from({ length: M.beats }, () => (typeof s === 'number' ? s : 1)); };
const swingAmt = () => Math.max(0, Math.min(1, Number(P().swing) || 0));
const countInBars = () => (P().countIn === false ? 0 : 1);
const doc = () => G.metronome({ meter: meter(), accents: accents(), sub: subs(), swing: swingAmt() });

// ── the tempo in force: a playing song's own, otherwise the player's ──
function tempoNow() { return R.tempo(); }
function setTempo(bpm, from) {
  bpm = clamp(Math.round(bpm), 30, 300);
  const t = tempoNow();
  if (t.owner) { try { R.owner.set(bpm); } catch (e) {} }
  else if (t.song) { try { window.IntervalBand.updateLoop({ tempo: bpm }); } catch (e) {} }
  else R.setPulse({ bpm });
  if (from !== 'dial') paintDial(); paintTempo();
}

// ── playing: the band's transport plays one bar a pass, so every change lands at the next bar ──
async function play() {
  const B = window.IntervalBand; if (!B || !B.playPlan) return;
  try { B.unlock(); } catch (e) {}
  const gen = ++S.gen;
  S.pass = 0; S.lastBar = -1; S.trainer = null; S.trainerKey = '';
  const syncTrainer = () => {
    const tr = P().trainer;
    if (!tr || !tr.on) { S.trainer = null; S.trainerKey = ''; return null; }
    const key = `${tr.to || ''}:${tr.step || 4}:${tr.every || 4}`;
    if (!S.trainer || S.trainerKey !== key) {
      S.trainer = G.trainer({ from: P().bpm, to: tr.to || P().bpm + 40, step: tr.step || 4, every: tr.every || 4 });
      S.trainerKey = key;
    }
    return S.trainer;
  };
  syncTrainer();
  const planFn = (pass) => {
    // QC:A2: read trainer state live on every pass so toggling it mid-loop takes effect
    const activeTr = syncTrainer();
    const bpm = activeTr && pass > 0 ? activeTr.bar(true) : P().bpm;
    if (activeTr && bpm !== P().bpm) { R.setPulse({ bpm }); queueMicrotask(() => { paintDial(); paintTempo(); }); }
    return G.metronomePlan(doc(), { bpm, pass, countIn: countInBars(), thin: P().thin, voice: P().voice, swing: swingAmt() });
  };
  S.playing = true; paintGo(); S.clk = null;
  loop(); // pulse fix: the display runs from the press, not from whenever the audio's start resolves
  try { await B.playPlan(planFn, { clickVol: P().vol, tempo: P().bpm }); } catch (e) { if (gen === S.gen) { S.playing = false; paintGo(); } return; }
  // QC:A1: if Stop (or a newer Play) fired while playPlan was awaiting, cancel immediately
  // ...but only if the transport is still playing this press's plan: a newer press may already own it (12 Dec audit)
  if (gen !== S.gen) { try { if (B.transport.opts && B.transport.opts.plan === planFn) B.stop(); } catch (e) {} return; }
  const unsub = B.transport.on(() => { if (!B.transport.playing || !(B.transport.opts && B.transport.opts.plan)) { if (gen === S.gen) { S.playing = false; paintGo(); } unsub(); } });
}
// ── Pocket Meter (listen-worklet.js onset offset vs active beat grid) ──
function measurePocketOffset(posSec, gridStepSec) {
  if (!Number.isFinite(posSec) || !Number.isFinite(gridStepSec) || gridStepSec <= 0) return 0;
  const rem = ((posSec % gridStepSec) + gridStepSec) % gridStepSec;
  const errSec = rem > gridStepSec * 0.5 ? rem - gridStepSec : rem;
  return Math.round(errSec * 1000);
}

function summarizePocket(hits) {
  if (!hits.length) return { count: 0, lastMs: null, meanMs: 0, spreadMs: 0 };
  const lastMs = hits[hits.length - 1];
  const meanMs = Math.round(hits.reduce((a, b) => a + b, 0) / hits.length);
  const spreadMs = Math.round(hits.reduce((a, b) => a + Math.abs(b - meanMs), 0) / hits.length);
  return { count: hits.length, lastMs, meanMs, spreadMs };
}

function paintPocket() {
  const ui = S.ui;
  if (!ui || !ui.pocketRead || !ui.pocketBoard) return;
  const stats = summarizePocket(S.pocketHits);
  const boardEl = ui.pocketBoard.host;
  const svg = ui.pocketBoard.svg;
  const hitsLayer = ui.pocketBoard.hits;
  const stone = ui.pocketStone;
  const stoneShape = ui.pocketStoneShape;
  const stoneLab = ui.pocketStoneLab;
  const setStone = (shape, cls, meta, x, txt, lift, glow) => {
    if (!stone || !stoneShape || !stoneLab) return;
    stone.__n = { kind: 'note', shape, ...meta };
    if (stone.dataset.toneKey !== cls) {
      stone.dataset.toneKey = cls;
      const lit = stone.classList.contains('fo-lit');
      stone.setAttribute('class', lit ? cls + ' fo-lit' : cls);
    }
    const nextD = markPath(shape, 12);
    if (stoneShape.getAttribute('d') !== nextD) stoneShape.setAttribute('d', nextD);
    if (stoneLab.textContent !== txt) stoneLab.textContent = txt;
    const fz = txt.length >= 3 ? '8' : '9';
    if (stoneLab.getAttribute('font-size') !== fz) stoneLab.setAttribute('font-size', fz);
    const pose = { x, y: 44, lift, glow };
    if (!window.IntervalLight?.pose?.(boardEl, 'visit:pocket-stone', pose)) {
      stone.setAttribute('transform', `translate(${x.toFixed(2)},44)`);
    }
  };
  if (hitsLayer) {
    hitsLayer.replaceChildren();
    if (S.pocketOn && S.pocketHits.length) {
      const start = Math.max(0, S.pocketHits.length - 12);
      for (let i = start; i < S.pocketHits.length; i++) {
        const ms = S.pocketHits[i];
        const hx = clamp(160 + (ms / 50) * 132, 24, 296);
        const recent = i === S.pocketHits.length - 1;
        hitsLayer.append(sv('line', {
          class: Math.abs(ms) <= 12 ? 'is-move' : 'is-heavy',
          x1: hx.toFixed(1), x2: hx.toFixed(1),
          y1: recent ? 25 : 32, y2: recent ? 63 : 56,
          'stroke-opacity': recent ? '0.85' : '0.45'
        }));
      }
    }
  }
  if (!S.pocketOn) {
    ui.pocketRead.textContent = S.pocketStatus || 'Off · tap Listen to measure how early or laid back each note lands.';
    setStone('circle', 'udf-n k-note', {}, 160, '', 0, 0);
    return;
  }
  if (!stats.count) {
    ui.pocketRead.textContent = S.playing ? 'Listening… play along with the click' : 'Press Start, then play notes along with the beat';
    setStone('circle', 'udf-n k-note', {}, 160, '0', 0, 0);
    return;
  }
  const ms = stats.lastMs;
  const x = clamp(160 + (ms / 50) * 132, 28, 292);
  if (Math.abs(ms) <= 12) {
    setStone('hex', 'udf-n k-note s-hex p-a', { tone: 'b' }, x, ms === 0 ? '0' : (ms > 0 ? '+' + ms : String(ms)), -0.35, 0.72);
  } else if (ms < 0) {
    setStone('square', 'udf-n k-tonic s-sq', { kind: 'tonic' }, x, String(ms), 0.9, 0.16);
  } else {
    setStone('diamond', 'udf-n k-note s-dia', {}, x, '+' + ms, 0.9, 0.16);
  }
  const feel = Math.abs(ms) <= 6 ? 'On the beat' : ms < 0 ? `${Math.abs(ms)} ms early` : `${ms} ms laid back`;
  const bias = stats.meanMs === 0 ? '0 ms' : (stats.meanMs > 0 ? `+${stats.meanMs}` : String(stats.meanMs)) + ' ms';
  ui.pocketRead.textContent = `${feel} · avg ${bias} · ±${stats.spreadMs} ms (${stats.count} hit${stats.count === 1 ? '' : 's'})`;
  if (svg) svg.dataset.pocketCount = String(stats.count);
}

function recordPocketHit(posSec, gridStepSec) {
  const ms = measurePocketOffset(posSec, gridStepSec);
  S.pocketLast = ms;
  S.pocketHits.push(ms);
  if (S.pocketHits.length > 16) S.pocketHits.shift();
  paintPocket();
  return ms;
}

function stopPocket() {
  S.pocketOn = false;
  if (S.pocketUnsub) { try { S.pocketUnsub(); } catch (e) {} S.pocketUnsub = null; }
  if (S.pocketStartedMic) {
    S.pocketStartedMic = false;
    try { window.IntervalListen?.stop?.(); } catch (e) {}
  }
  paintPocket();
}

let listenPromise = null;
function ensureListen() {
  if (window.IntervalListen) return Promise.resolve(window.IntervalListen);
  if (typeof document === 'undefined') return Promise.resolve(null);
  if (listenPromise) return listenPromise;
  listenPromise = new Promise((ok) => {
    const s = document.createElement('script');
    s.src = 'listen-worklet.js';
    s.onload = () => ok(window.IntervalListen || null);
    s.onerror = () => { listenPromise = null; ok(null); };
    document.head.appendChild(s);
  });
  return listenPromise;
}

async function startPocket() {
  const L = await ensureListen();
  if (!L) { S.pocketStatus = 'Listener module unavailable.'; paintPocket(); return false; }
  if (S.pocketOn) return true;
  S.pocketOn = true;
  S.pocketStatus = '';
  if (S.pocketUnsub) { try { S.pocketUnsub(); } catch (e) {} }
  S.pocketUnsub = L.subscribe((ev) => {
    if (!S.pocketOn || !ev || ev.type !== 'noteOn') return;
    let posSec = ev.posSec;
    let spb = ev.gridSec;
    if (!Number.isFinite(posSec) || !Number.isFinite(spb)) {
      let pos = null;
      try { pos = window.IntervalBand.clock.position(); } catch (e) {}
      if (!pos || !pos.arr || !S.playing) return;
      posSec = Math.max(0, pos.sec);
      const subNow = Math.max(1, subs()[Math.min(subs().length - 1, Math.floor(posSec / pos.arr.secPerBeat))] || 1);
      spb = pos.arr.secPerBeat / subNow;
    }
    recordPocketHit(posSec, spb);
  });
  if (!L.getState?.().active && L.connect) {
    try {
      const ok = await L.connect('mic', window.IntervalBand?.clock?.ctx || null);
      if (ok && S.pocketOn) S.pocketStartedMic = true;
    } catch (e) {
      // Keep passive subscription active for Web MIDI or injected note events
    }
  }
  paintPocket();
  return true;
}

function stop() { S.gen++; try { window.IntervalBand.stop(); } catch (e) {} S.playing = false; paintGo(); }

// ── the bead: read from the shared clock (frames leaving the speaker), never from a timer ──
function loop() {
  cancelAnimationFrame(S.raf);
  const tick = () => {
    const ui = S.ui; if (!ui || !S.dlg || !S.dlg.open) { S.raf = 0; return; }
    let pos = null; try { pos = window.IntervalBand.clock.position(); } catch (e) {}
    if (pos && pos.arr && S.playing) pos = { ...pos, sec: keepTime(pos.sec, pos.arr.length) };
    debugLine(pos);
    if (pos && pos.arr && S.playing) {
      const beatF = Math.max(0, pos.sec) / pos.arr.secPerBeat, M = meter();
      const b = Math.min(M.beats - 1e-6, beatF);
      const bar = pos.arr; const silent = bar.thin && bar.thin.silent;
      drawBead(b, silent);
      const k = Math.floor(b);
      if (k !== S.lastBeat) {
        S.lastBeat = k;
        ui.counts.forEach((c, i) => c.classList.toggle('is-now', i === k));
        if (k === 0 && P().haptic && !silent) haptic('strike', 0.6);
        if (k === 0) { S.pass++; paintBarInfo(bar); }
      }
    }
    S.raf = requestAnimationFrame(tick);
  };
  S.raf = requestAnimationFrame(tick);
}

// pulse fix (6 Dec 2026): the display can never stand still while playing. The audio clock leads while it moves; if
// it stops moving for 250 ms the display carries on from the screen's clock, and rejoins the audio clock at the next
// beat once it moves again. If the audio context itself has stopped, the sheet says sound isn't reaching the speaker.
function keepTime(sec, len) {
  const now = performance.now(), c = S.clk || (S.clk = { sec, at: now, shown: sec, shownAt: now, held: false });
  const ctx = window.IntervalBand.clock.ctx, ct = ctx ? ctx.currentTime : 0;
  if (sec !== c.sec) { c.sec = sec; c.at = now; }
  const stalled = now - c.at > 250;
  let out = sec;
  if (stalled) out = c.shown + (now - c.shownAt) / 1000;
  else if (c.held) { const spb = window.IntervalBand.clock.position()?.arr?.secPerBeat || 0.5; if (Math.floor(c.shown / spb) !== Math.floor(sec / spb)) c.held = false; else out = c.shown + (now - c.shownAt) / 1000; }
  c.held = stalled || c.held;
  if (len > 0 && out >= len) out %= len; // carried past the bar's end: the next bar, as the audio would be
  c.shown = out; c.shownAt = now;
  // the context's own time: if it is not moving either, no sound is leaving
  if (c.ct !== ct) { c.ct = ct; c.ctAt = now; }
  soundNotice(S.playing && now - (c.ctAt || now) > 400);
  return out;
}
function soundNotice(on) {
  if (!S.dlg) return;
  let n = S.dlg.querySelector('.ivp-nosound');
  if (!on) { if (n) n.hidden = true; return; }
  if (!n) {
    n = document.createElement('p'); n.className = 'ivp-nosound'; n.setAttribute('role', 'status');
    n.append('Sound isn\u2019t reaching the speaker. ');
    const b = document.createElement('button'); b.type = 'button'; b.className = 'ivp-retry'; b.textContent = 'Try again';
    b.onclick = () => { try { window.IntervalBand.clock.ctx.resume(); } catch (e) {} };
    n.append(b); (S.dlg.querySelector('.iv-sheet-body') || S.dlg).prepend(n);
  }
  n.hidden = false;
}
// a readout for a phone's screenshot (#/fretboard?pulse=debug): the clocks the display reads
function debugLine(pos) {
  if (!/pulse=debug/.test(location.href) || !S.dlg) return;
  let d = S.dlg.querySelector('.ivp-debug');
  if (!d) { d = document.createElement('pre'); d.className = 'ivp-debug'; (S.dlg.querySelector('.iv-sheet-body') || S.dlg).append(d); }
  const ctx = window.IntervalBand.clock.ctx, ts = ctx && ctx.getOutputTimestamp ? ctx.getOutputTimestamp() : {};
  d.textContent = `state ${ctx ? ctx.state : '-'} current ${ctx ? ctx.currentTime.toFixed(3) : '-'} out.ctx ${ts.contextTime != null ? ts.contextTime.toFixed(3) : '-'} out.perf ${ts.performanceTime != null ? (ts.performanceTime / 1000).toFixed(3) : '-'} perf ${(performance.now() / 1000).toFixed(3)}\nlatency ${ctx ? (ctx.outputLatency || 0).toFixed(3) + ' / ' + (ctx.baseLatency || 0).toFixed(3) : '-'} pos ${pos ? pos.sec.toFixed(3) : 'none'} playing ${S.playing} held ${S.clk ? !!S.clk.held : '-'}`;
}

// ── drawing (shared Folio WebGL paper, porcelain pieces & 12 Hz ink clock) ──
const NS = 'http://www.w3.org/2000/svg';
const sv = (tag, attrs = {}) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); return e; };
function markPath(shape, M) {
  if (typeof window !== 'undefined' && window.IntervalMarks?.path) return window.IntervalMarks.path(shape, M);
  const f = (n) => n.toFixed(2);
  if (shape === 'diamond') { const r = M * 0.95; return `M0,${f(-r)}L${f(r)},0L0,${f(r)}L${f(-r)},0Z`; }
  if (shape === 'square') { const a = M * 0.85; return `M${f(-a)},${f(-a)}H${f(a)}V${f(a)}H${f(-a)}Z`; }
  if (shape === 'hex') {
    let d = '';
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3;
      d += (i ? 'L' : 'M') + f(M * 0.95 * Math.cos(a)) + ',' + f(M * 0.95 * Math.sin(a));
    }
    return d + 'Z';
  }
  return `M${f(-M)},0 A${f(M)},${f(M)} 0 1,0 ${f(M)},0 A${f(M)},${f(M)} 0 1,0 ${f(-M)},0 Z`;
}
function makeStone(id, shape, r, x, y, cls, label, meta = {}) {
  const g = sv('g', { class: cls, 'data-id': id, transform: `translate(${x.toFixed(2)},${y.toFixed(2)})` });
  g.__n = { kind: 'note', shape, ...meta };
  g.append(sv('path', { class: 'udf-n-shape', d: markPath(shape, r), 'data-radius': r }));
  if (label != null && label !== '') {
    const t = sv('text', { class: 'udf-n-label', 'font-size': Math.round(r * 0.88), y: (r * 0.32).toFixed(1), 'text-anchor': 'middle' });
    t.textContent = label;
    g.append(t);
  } else {
    const t = sv('text', { class: 'udf-n-label', 'font-size': Math.round(r * 0.82), y: (r * 0.30).toFixed(1), 'text-anchor': 'middle' });
    g.append(t);
  }
  return g;
}
function createBoard(diagramName, cls, viewBox) {
  const links = sv('g', { class: 'udf-l-links' });
  const annos = sv('g', { class: 'udf-l-annos' });
  const notes = sv('g', { class: 'udf-l-notes' });
  const svg = sv('svg', { class: 'udf-neck', viewBox, 'aria-hidden': 'true' });
  svg.append(links, annos, notes);
  const host = el('div', { class: `udf-board iv-diagram-sheet ${cls}`, 'data-diagram': diagramName },
    el('div', { class: 'udf-scroller' }, svg));
  return { host, svg, links, annos, notes };
}
function rail(board) {
  const M = meter(), W = 320, x0 = 24, x1 = W - 24;
  board.host.classList.remove('is-circle');
  board.svg.setAttribute('viewBox', `0 0 ${W} 112`);
  board.svg.setAttribute('aria-label', `${M.beats} beats a bar`);
  board.links.replaceChildren();
  board.annos.replaceChildren();
  board.notes.replaceChildren();
  const step = (x1 - x0) / M.beats;
  board.links.append(sv('line', { class: 'ivp-rule', x1: x0, y1: 74, x2: x1, y2: 74 }));
  const sweep = sv('path', { class: 'is-ink-sweep', d: `M${x0},74 L${x0},74` });
  board.links.append(sweep);
  const starts = new Set(); { let a = 0; for (const g of groups()) { starts.add(a); a += g; } }
  const acc = accents(), stones = [], countsText = G.counts(M, 1);
  for (let b = 0; b <= M.beats; b++) {
    const x = x0 + b * step, heavy = b === 0 || b === M.beats || starts.has(b);
    board.links.append(sv('line', { class: heavy ? 'is-heavy' : 'ivp-tick', x1: x, y1: heavy ? 64 : 68, x2: x, y2: 82 }));
    if (b < M.beats) {
      const n = subs()[b];
      for (let k = 1; k < n; k++) { const xs = x + (k * step) / n; board.links.append(sv('line', { class: 'is-sub', x1: xs, y1: 70, x2: xs, y2: 78 })); }
      if (acc[b] >= 1) board.links.append(sv('path', { class: 'is-accent-w', d: `M${x - 4} 16 L${x + 4} 18.5 L${x - 4} 21` }));
      else if (acc[b] >= 0.5) board.links.append(sv('line', { class: 'ivp-med', x1: x - 3, y1: 18.5, x2: x + 3, y2: 18.5 }));
      const isMed = (groups().length < M.beats && starts.has(b)) || (acc[b] >= 0.5 && acc[b] < 1);
      const shape = acc[b] < 0 ? 'circle' : (acc[b] >= 1 || b === 0) ? 'diamond' : isMed ? 'square' : 'circle';
      const scls = acc[b] < 0 ? 'udf-n k-scale is-dim-rest' : shape === 'diamond' ? 'udf-n k-note s-dia' : shape === 'square' ? 'udf-n k-tonic s-sq' : 'udf-n k-note';
      const smeta = acc[b] < 0 ? { kind: 'ghost', dim: true } : shape === 'square' ? { kind: 'tonic' } : {};
      const st = makeStone(`beat-${b}`, shape, shape === 'diamond' ? 11.5 : 10.5, x, 38, scls, countsText[b], smeta);
      stones.push({ id: `beat-${b}`, el: st, x, y: 38 });
      board.notes.append(st);
      const c = sv('text', { class: 'ivp-count', x, y: 101, 'text-anchor': 'middle' });
      c.textContent = countsText[b];
      board.annos.append(c);
      S.countEls.push(c);
    }
  }
  const pendulum = makeStone('visit:pendulum', 'circle', 8.8, x0, 74, 'udf-n k-note', '');
  board.notes.append(pendulum);
  return { board, pendulum, sweep, stones, x0, step, litIdx: -1 };
}
function circle(board) {
  const M = meter(), W = 204, cx = 102, cy = 102, Rr = 62;
  board.host.classList.add('is-circle');
  board.svg.setAttribute('viewBox', `0 0 ${W} ${W}`);
  board.svg.setAttribute('aria-label', 'The bar as a circle');
  board.links.replaceChildren();
  board.annos.replaceChildren();
  board.notes.replaceChildren();
  board.links.append(sv('circle', { class: 'ivp-rule', cx, cy, r: Rr }));
  const sweep = sv('path', { class: 'is-ink-sweep', d: '' });
  board.links.append(sweep);
  const starts = new Set(); { let a = 0; for (const g of groups()) { starts.add(a); a += g; } }
  const acc = accents(), pts = [], stones = [], countsText = G.counts(M, 1);
  for (let b = 0; b < M.beats; b++) {
    const a = (b / M.beats) * 2 * Math.PI - Math.PI / 2, x = cx + Rr * Math.cos(a), y = cy + Rr * Math.sin(a);
    const lx = cx + (Rr + 22) * Math.cos(a), ly = cy + (Rr + 22) * Math.sin(a) + 4;
    pts.push([x, y]);
    const isMed = (groups().length < M.beats && starts.has(b)) || (acc[b] >= 0.5 && acc[b] < 1);
    const shape = acc[b] < 0 ? 'circle' : (acc[b] >= 1 || b === 0) ? 'diamond' : isMed ? 'square' : 'circle';
    const scls = acc[b] < 0 ? 'udf-n k-scale is-dim-rest' : shape === 'diamond' ? 'udf-n k-note s-dia' : shape === 'square' ? 'udf-n k-tonic s-sq' : 'udf-n k-note';
    const smeta = acc[b] < 0 ? { kind: 'ghost', dim: true } : shape === 'square' ? { kind: 'tonic' } : {};
    const st = makeStone(`beat-${b}`, shape, shape === 'diamond' ? 11.5 : 10.5, x, y, scls, countsText[b], smeta);
    stones.push({ id: `beat-${b}`, el: st, x, y });
    board.notes.append(st);
    const c = sv('text', { class: 'ivp-count', x: lx.toFixed(1), y: ly.toFixed(1), 'text-anchor': 'middle' });
    c.textContent = countsText[b];
    board.annos.append(c);
    S.countEls.push(c);
  }
  const gp = [...starts].map((b) => pts[b]);
  if (gp.length >= 2) board.links.append(sv('polygon', { class: 'is-dash', points: gp.map((p) => p.map(v => v.toFixed(1)).join(',')).join(' ') }));
  board.links.append(
    sv('line', { class: 'is-sub', x1: cx - Rr + 10, y1: cy, x2: cx + Rr - 10, y2: cy }),
    sv('line', { class: 'is-sub', x1: cx, y1: cy - Rr + 10, x2: cx, y2: cy + Rr - 10 }),
    sv('circle', { class: 'is-cradle', cx, cy, r: 4 })
  );
  const pendulum = makeStone('visit:pendulum', 'circle', 8.2, cx, cy - Rr + 19, 'udf-n k-note', '');
  board.notes.append(pendulum);
  return { board, pendulum, sweep, stones, cx, cy, Rr, litIdx: -1 };
}
function pocketStage(board) {
  board.svg.setAttribute('viewBox', '0 0 320 84');
  board.links.replaceChildren();
  board.annos.replaceChildren();
  board.notes.replaceChildren();
  board.links.append(sv('line', { class: 'ivp-rule', x1: 24, y1: 44, x2: 296, y2: 44 }));
  const marks = [-50, -25, -12, 0, 12, 25, 50];
  for (const m of marks) {
    const x = 160 + (m / 50) * 132;
    const isZero = m === 0, isEdge = Math.abs(m) === 12;
    board.links.append(sv('line', {
      class: isZero ? 'is-heavy' : isEdge ? 'is-cradle' : 'is-sub',
      x1: x.toFixed(1), x2: x.toFixed(1),
      y1: isZero ? 20 : isEdge ? 26 : 36, y2: isZero ? 68 : isEdge ? 62 : 52,
    }));
    if (m === -50 || m === -25 || m === 0 || m === 25 || m === 50) {
      const lbl = sv('text', { class: 'ivp-count', x: x.toFixed(1), y: 77, 'text-anchor': 'middle' });
      lbl.textContent = m === 0 ? '0 ms' : (m > 0 ? `+${m}` : `−${-m}`);
      board.annos.append(lbl);
    }
  }
  // ±12 ms target pocket bracket on top and bottom
  const bx0 = 160 - (12 / 50) * 132, bx1 = 160 + (12 / 50) * 132;
  board.links.append(sv('path', { class: 'is-cradle', d: `M${bx0.toFixed(1)},26 H${bx1.toFixed(1)} M${bx0.toFixed(1)},62 H${bx1.toFixed(1)}` }));
  const hits = sv('g', { class: 'ivp-pocket-hits' });
  board.links.append(hits);
  board.hits = hits;
  const stone = makeStone('visit:pocket-stone', 'circle', 12, 160, 44, 'udf-n k-note', '');
  board.notes.append(stone);
  S.ui.pocketStone = stone;
  S.ui.pocketStoneShape = stone.querySelector('.udf-n-shape');
  S.ui.pocketStoneLab = stone.querySelector('.udf-n-label');
}
function drawBead(b, silent, preview) {
  const ui = S.ui; if (!ui) return;
  const still = reduced();
  const M = meter();
  const activeBeat = Math.floor(clamp(b, 0, M.beats - 1e-6));
  const active = (S.playing || preview) && !silent;
  const L = window.IntervalLight;
  if (P().view === 'circle' && ui.circ) {
    const C = ui.circ, f = (still ? activeBeat : b) / M.beats, a = f * 2 * Math.PI - Math.PI / 2;
    const x = C.cx + (C.Rr - 19) * Math.cos(a), y = C.cy + (C.Rr - 19) * Math.sin(a);
    const lift = still ? 0 : active ? 1.1 : 0;
    const glow = 0;
    const posed = L?.pose?.(C.board.host, 'visit:pendulum', { x, y, lift, glow, moving: !still && active });
    if (!posed) {
      C.pendulum.setAttribute('transform', `translate(${x.toFixed(2)},${y.toFixed(2)})`);
      C.pendulum.classList.toggle('is-sounding', active);
    }
    if (C.stones) {
      if (active) {
        if (C.litIdx !== activeBeat) {
          if (C.litIdx >= 0 && C.stones[C.litIdx]) {
            const old = C.stones[C.litIdx];
            if (!L?.pose?.(C.board.host, old.id, null)) old.el.classList.remove('is-sounding');
          }
          const st = C.stones[activeBeat];
          if (st && !L?.pose?.(C.board.host, st.id, { x: st.x, y: st.y, lift: -0.35, glow: 0.72 })) st.el.classList.add('is-sounding');
          C.litIdx = activeBeat;
        }
      } else if (C.litIdx >= 0) {
        const old = C.stones[C.litIdx];
        if (old && !L?.pose?.(C.board.host, old.id, null)) old.el.classList.remove('is-sounding');
        C.litIdx = -1;
      }
    }
    return;
  }
  const r = ui.rail; if (!r) return;
  const f = b - activeBeat;
  const x = r.x0 + (still ? activeBeat : b) * r.step;
  const h = still ? 0 : Math.sin(Math.PI * f);
  const y = 74 - 12 * h;
  const lift = still ? 0 : 2.6 * h;
  const glow = 0;
  const posed = L?.pose?.(r.board.host, 'visit:pendulum', { x, y, lift, glow, moving: !still && active });
  if (!posed) {
    r.pendulum.setAttribute('transform', `translate(${x.toFixed(2)},${y.toFixed(2)})`);
    r.pendulum.classList.toggle('is-sounding', active);
  }
  if (r.stones) {
    if (active) {
      if (r.litIdx !== activeBeat) {
        if (r.litIdx >= 0 && r.stones[r.litIdx]) {
          const old = r.stones[r.litIdx];
          if (!L?.pose?.(r.board.host, old.id, null)) old.el.classList.remove('is-sounding');
        }
        const st = r.stones[activeBeat];
        if (st && !L?.pose?.(r.board.host, st.id, { x: st.x, y: st.y, lift: -0.35, glow: 0.72 })) st.el.classList.add('is-sounding');
        r.litIdx = activeBeat;
      }
    } else if (r.litIdx >= 0) {
      const old = r.stones[r.litIdx];
      if (old && !L?.pose?.(r.board.host, old.id, null)) old.el.classList.remove('is-sounding');
      r.litIdx = -1;
    }
  }
}

// ── the dial: a raised card control, a detent every bpm, wheel scroll and tap-to-type ──
function dial() {
  const wrap = el('div', { class: 'ivp-dial', role: 'slider', tabindex: '0', 'aria-label': 'Tempo', 'aria-valuemin': '30', 'aria-valuemax': '300', 'data-k': 'pulse-dial' });
  const face = el('div', { class: 'ivp-dial-face' }), mark = el('span', { class: 'ivp-dial-mark', 'aria-hidden': 'true' });
  const num = el('output', { class: 'ivp-dial-bpm' });
  const bpmBtn = el('button', { type: 'button', class: 'ivp-dial-bpm-btn', 'data-k': 'pulse-bpm-edit', title: 'Tap to type tempo', 'aria-label': 'Type tempo in BPM' }, num);
  const unit = el('span', { class: 'ivp-dial-unit' }, 'bpm');
  const read = el('div', { class: 'ivp-dial-read' }, bpmBtn, unit);
  face.append(mark, read);
  wrap.append(face);
  const openEditor = () => {
    if (S.editingBpm) return;
    S.editingBpm = true;
    const inp = el('input', { type: 'text', inputmode: 'numeric', pattern: '[0-9]*', class: 'ivp-dial-input', value: String(tempoNow().bpm), 'aria-label': 'Enter tempo BPM' });
    bpmBtn.hidden = true;
    read.prepend(inp);
    inp.focus(); inp.select();
    const finish = (commit) => {
      if (!S.editingBpm) return;
      S.editingBpm = false;
      const val = parseInt(inp.value, 10);
      inp.remove();
      bpmBtn.hidden = false;
      if (commit && Number.isFinite(val)) { setTempo(val); haptic('snap', 0.6); }
    };
    inp.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') { e.preventDefault(); finish(true); }
      else if (e.key === 'Escape') { e.preventDefault(); finish(false); }
    });
    inp.addEventListener('blur', () => finish(true));
  };
  bpmBtn.addEventListener('click', (e) => { e.stopPropagation(); openEditor(); });
  let drag = null;
  const angleOf = (e) => { const r = wrap.getBoundingClientRect(); return Math.atan2(e.clientY - (r.top + r.height / 2), e.clientX - (r.left + r.width / 2)); };
  wrap.addEventListener('pointerdown', (e) => {
    if (e.target.closest('input, .ivp-dial-bpm-btn')) return;
    wrap.setPointerCapture(e.pointerId); drag = { a: angleOf(e), acc: 0 };
  });
  wrap.addEventListener('pointermove', (e) => {
    if (!drag) return;
    let a = angleOf(e), d = a - drag.a; if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI;
    drag.a = a; drag.acc += d;
    const per = (2 * Math.PI) / 60; // a full turn is 60 bpm
    while (Math.abs(drag.acc) >= per) {
      const s = Math.sign(drag.acc); drag.acc -= s * per;
      const bpm = tempoNow().bpm + s;
      if (bpm < 30 || bpm > 300) { haptic('boundary'); drag.acc = 0; break; }
      haptic(bpm % 10 === 0 ? 'snap' : 'detent', bpm % 10 === 0 ? 0.8 : 0.4);
      setTempo(bpm, 'dial');
    }
    paintDial();
  });
  const end = () => { drag = null; };
  wrap.addEventListener('pointerup', end); wrap.addEventListener('pointercancel', end);
  wrap.addEventListener('wheel', (e) => {
    e.preventDefault();
    setTempo(tempoNow().bpm + (e.deltaY < 0 ? 1 : -1) * (e.shiftKey ? 5 : 1));
    haptic('detent', 0.35);
  }, { passive: false });
  wrap.addEventListener('keydown', (e) => {
    if (e.target.closest('input')) return;
    const mult = e.shiftKey ? 5 : 1;
    const d = { ArrowUp: mult, ArrowRight: mult, ArrowDown: -mult, ArrowLeft: -mult, PageUp: 10, PageDown: -10 }[e.key];
    if (!d) return; e.preventDefault(); setTempo(tempoNow().bpm + d); haptic('detent', 0.4);
  });
  return { el: wrap, num, mark };
}
function paintDial() {
  const ui = S.ui; if (!ui) return;
  const t = tempoNow();
  ui.dial.num.textContent = String(t.bpm);
  ui.dial.el.setAttribute('aria-valuenow', String(t.bpm));
  ui.dial.mark.style.transform = `rotate(${((t.bpm % 60) / 60) * 360}deg)`;
}
function paintTempo() {
  const ui = S.ui; if (!ui) return;
  const t = tempoNow();
  ui.whose.textContent = t.owner ? 'This is the backing track’s tempo. Your own comes back outside Jam.' : t.song ? 'The song playing keeps its own tempo; this changes it while it plays. Yours comes back when it stops.' : '';
  ui.whose.hidden = !t.song;
}
function paintGo() {
  const ui = S.ui; if (!ui) return;
  ui.go.replaceChildren(btn({ k: 'pulse-go', label: S.playing ? 'Stop' : 'Start', icon: S.playing ? 'stop' : 'play', kind: S.playing ? '' : 'is-primary', onClick: () => (S.playing ? stop() : play()) }));
}
function paintBarInfo(arr) {
  const ui = S.ui; if (!ui) return;
  const tr = S.trainer ? ` · Trainer: ${S.trainer.bpm} of ${S.trainer.state().to} bpm` : '';
  ui.barinfo.textContent = arr.counting ? 'Count-in' : arr.thin && arr.thin.silent ? 'Silent bar: keep it going' : tr ? tr.slice(3) : '';
}

// ── hold-to-ramp step buttons (single click stays ±1, Shift ±5, hold repeats) ──
function stepKey(dir, label, kName, aria) {
  const b = el('button', { type: 'button', class: 'ivp-step', 'data-k': kName, title: aria, 'aria-label': aria }, label);
  let holdT = 0, repT = 0, startedAt = 0, didHold = false;
  const clear = () => { clearTimeout(holdT); clearInterval(repT); holdT = 0; repT = 0; };
  b.addEventListener('pointerdown', (e) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    didHold = false; startedAt = performance.now();
    holdT = setTimeout(() => {
      didHold = true;
      repT = setInterval(() => {
        const step = performance.now() - startedAt > 1200 ? 5 : 1;
        setTempo(tempoNow().bpm + dir * step);
        haptic('detent', 0.35);
      }, 90);
    }, 360);
  });
  b.addEventListener('pointerup', clear);
  b.addEventListener('pointercancel', clear);
  b.addEventListener('pointerleave', clear);
  b.addEventListener('click', (e) => {
    if (didHold) { didHold = false; return; }
    setTempo(tempoNow().bpm + dir * (e.shiftKey ? 5 : 1));
    haptic('detent', 0.4);
  });
  return b;
}

// ── tap tempo with bounce rejection, tap-2 preview and trimmed median + EMA ──
function tap() {
  const now = performance.now();
  const prev = S.taps[S.taps.length - 1];
  if (prev != null && now - prev > 2500) { S.taps = []; S.tapEma = null; }
  else if (prev != null && now - prev < 120) return;
  S.taps.push(now);
  if (S.taps.length > 8) S.taps.shift();
  haptic('strike', 0.5);
  clearTimeout(S.tapTimer);
  S.tapTimer = setTimeout(() => { S.taps = []; S.tapEma = null; }, 2500);
  if (S.taps.length >= 2) {
    const d = [];
    for (let i = 1; i < S.taps.length; i++) d.push(S.taps[i] - S.taps[i - 1]);
    d.sort((a, b) => a - b);
    const med = d.length >= 4
      ? d.slice(1, d.length - 1).reduce((a, b) => a + b, 0) / (d.length - 2)
      : d[Math.floor(d.length / 2)];
    const raw = (60000 / med) * (meter().scale || 1);
    S.tapEma = S.taps.length <= 2 || S.tapEma == null ? raw : 0.35 * raw + 0.65 * S.tapEma;
    setTempo(S.tapEma);
  }
}

// ── the sheet ──
function build() {
  const M = meter();
  const go = el('div', { class: 'ivp-go' });
  const d = dial();
  const whose = el('p', { class: 'ivp-whose', hidden: true });
  const barinfo = el('p', { class: 'ivp-barinfo', 'aria-live': 'polite' });
  const lensBoard = S.lensBoard || (S.lensBoard = createBoard('pulse', 'ivp-board', '0 0 320 112'));
  const pocketBoard = S.pocketBoard || (S.pocketBoard = createBoard('pocket', 'ivp-pocket-board', '0 0 320 84'));
  const lens = el('div', { class: 'ivp-lens' }, lensBoard.host);
  S.countEls = [];
  S.ui = { go, dial: d, whose, barinfo, counts: S.countEls, rail: null, circ: null, lensBoard, pocketBoard, pocketRead: null, pocketStone: null, pocketStoneShape: null, pocketStoneLab: null };
  if (P().view === 'circle') S.ui.circ = circle(lensBoard);
  else S.ui.rail = rail(lensBoard);
  // the beats: tap one to cycle its strength; its subdivision beneath
  const acc = accents(), sb = subs();
  const beats = el('div', { class: 'ivp-beats', style: `grid-template-columns:repeat(${M.beats},1fr)` });
  for (let b = 0; b < M.beats; b++) {
    const word = acc[b] >= 1 ? 'Accent' : acc[b] >= 0.5 ? 'Medium' : acc[b] < 0 ? 'Silent' : 'Click';
    beats.append(el('div', { class: 'ivp-beat' },
      el('button', { type: 'button', class: 'ivp-beat-s is-' + word.toLowerCase(), 'data-k': `pulse-b${b}`, 'aria-label': `Beat ${b + 1}: ${word}. Tap to change`, onclick: () => { const a = accents().slice(); a[b] = STRENGTH[(STRENGTH.indexOf(a[b] >= 1 ? 1 : a[b] >= 0.5 ? 0.5 : a[b] < 0 ? -1 : 0) + 1) % 4]; R.setPulse({ accents: a }); haptic('detent', 0.4); render(); } }, String(b + 1)),
      el('button', { type: 'button', class: 'ivp-beat-sub', 'data-k': `pulse-s${b}`, 'aria-label': `Beat ${b + 1} divided in ${sb[b]}. Tap to change`, onclick: () => { const s = subs().slice(); s[b] = (s[b] % 4) + 1; R.setPulse({ sub: s }); haptic('detent', 0.4); render(); } }, ['·', '♪♪', '3', '4'][sb[b] - 1] || String(sb[b]))));
  }
  const isBackbeat = ((P().thin && P().thin.kind) || 'none') === 'two-four';
  const kept = G.thinBar({ kind: 'two-four' }, 0, M).keep.map(i => i + 1);
  const beatLabel = kept.length === 1 ? 'Beat ' + kept[0] : kept.join(kept.length === 2 ? ' and ' : ', ');
  const backbeat = M.beats === 4 ? 'Backbeat (2 & 4)' : M.groups ? 'Between accents' : beatLabel + ' only';
  const hint = M.beats === 4 ? THIN_WORDS['two-four'] : M.groups ? 'Click on counts ' + beatLabel + '.' :
    kept.length === 1 ? 'Click on beat 2. Supply beat 1 yourself.' : 'Click on beats ' + beatLabel + '.';
  const thins = M.beats === 4 ? THINS : THINS.map(o => o.value === 'two-four' ? { ...o, label: beatLabel } : o);
  const toggleBackbeat = () => {
    const next = isBackbeat ? { kind: 'none' } : { kind: 'two-four' };
    R.setPulse({ thin: next });
    haptic('snap', 0.6);
    render();
  };
  const gopts = GROUPINGS[P().meter];
  const sec = (title, ...kids) => el('section', { class: 'iv-sheet-sec' }, el('h3', {}, title), ...kids);
  const pocketRead = el('p', { class: 'iv-note ivp-pocket-read', 'data-k': 'pulse-pocket-read', 'aria-live': 'polite' });
  pocketStage(pocketBoard);
  const curSwingVal = SWINGS.reduce((best, s) => Math.abs(+s.value - swingAmt()) < Math.abs(+best.value - swingAmt()) ? s : best, SWINGS[0]).value;
  const volPct = Math.round((P().vol ?? 0.7) * 100);
  const volVal = el('span', { class: 'ivp-vol-v' }, `${volPct}%`);
  const volSlider = el('input', {
    type: 'range', min: '0', max: '100', step: '5', value: String(volPct),
    class: 'ivp-vol', 'data-k': 'pulse-vol', 'aria-label': 'Click level',
    oninput: (e) => {
      const v = clamp(Number(e.target.value) / 100, 0, 1);
      volVal.textContent = `${Math.round(v * 100)}%`;
      R.setPulse({ vol: v });
      try {
        const B = window.IntervalBand;
        if (B && B.transport && B.transport.playing && B.transport.opts && B.transport.opts.plan && B.transport.song) {
          B.transport.song.clickVol = v;
          B.transport.configure(B.transport.song);
        }
      } catch (err) {}
    },
  });
  const body = el('div', { class: 'ivp' },
    el('div', { class: 'ivp-top' }, lens, barinfo),
    el('div', { class: 'ivp-tempo' },
      stepKey(-1, '−', 'pulse-minus', 'Slower'),
      d.el,
      stepKey(1, '+', 'pulse-plus', 'Faster')),
    el('div', { class: 'ivp-row' },
      el('button', { type: 'button', class: 'ivp-tap', 'data-k': 'pulse-tap', onpointerdown: (e) => { e.preventDefault(); tap(); } }, 'Tap'),
      go,
      btn({ k: 'pulse-backbeat', label: backbeat, pressed: isBackbeat, kind: 'is-small ivp-backbeat', title: hint, onClick: toggleBackbeat })),
    M.sub === 3 || isBackbeat ? el('p', { class: 'iv-note ivp-bbnote' }, [
      M.sub === 3 ? (M.beats === 2 ? 'Two' : 'Four') + ' beats per bar, three eighth notes per beat.' : '',
      isBackbeat ? hint : ''
    ].filter(Boolean).join(' ')) : null,
    whose,
    sec('Metre',
      seg({ k: 'pulse-metre', label: 'Metre', value: P().meter, options: METRES.map((m) => ({ value: m, label: m })), onChange: (v) => { R.setPulse({ meter: v, groups: null, accents: null, sub: 1 }); render(); } }),
      gopts ? el('div', { class: 'ivp-groups' }, seg({ k: 'pulse-groups', label: 'Grouping', value: groups().join('+'), options: gopts.map((g) => ({ value: g.join('+'), label: g.join('+') })), onChange: (v) => { R.setPulse({ groups: v.split('+').map(Number), accents: null }); render(); } })) : null),
    sec('Beats', el('p', { class: 'iv-note' }, 'Tap a beat for accent, medium, plain or silent; tap beneath it to divide it in 2, 3 or 4.'), beats),
    sec('Thin the click',
      seg({ k: 'pulse-thin', label: 'Thin the click', value: (P().thin && P().thin.kind) || 'none', options: thins, onChange: (v) => { R.setPulse({ thin: v === 'bars' ? { kind: 'bars', on: 2, off: 2 } : v === 'ramp' ? { kind: 'ramp', over: 16 } : { kind: v } }); render(); } }),
      el('p', { class: 'iv-note' }, isBackbeat ? hint : THIN_WORDS[(P().thin && P().thin.kind) || 'none'])),
    sec('Tempo trainer',
      seg({ k: 'pulse-trainer', label: 'Tempo trainer', value: P().trainer && P().trainer.on ? 'on' : 'off', options: [{ value: 'off', label: 'Off' }, { value: 'on', label: '+4 every 4 bars' }], onChange: (v) => { R.setPulse({ trainer: v === 'on' ? { on: true, step: 4, every: 4, to: Math.min(300, P().bpm + 40) } : null }); render(); } }),
      P().trainer && P().trainer.on ? el('p', { class: 'iv-note' }, `Climbs from where you start to ${P().trainer.to} bpm. Slipped? `, btn({ k: 'pulse-slip', label: 'Back a step', kind: 'is-link', onClick: () => { if (S.trainer) { S.trainer.bar(false); R.setPulse({ bpm: S.trainer.bpm }); paintDial(); } } })) : null),
    sec('Pocket meter',
      el('div', { class: 'ivp-row' },
        btn({ k: 'pulse-pocket', label: S.pocketOn ? 'Listening' : 'Listen', pressed: S.pocketOn, kind: S.pocketOn ? 'is-small is-primary' : 'is-small', onClick: () => Promise.resolve(S.pocketOn ? stopPocket() : startPocket()).then(() => render()) }),
        btn({ k: 'pulse-pocket-reset', label: 'Reset', kind: 'is-small is-quiet', onClick: () => { S.pocketHits = []; S.pocketLast = null; paintPocket(); } })),
      pocketBoard.host,
      pocketRead),
    sec('Sound & feel',
      seg({ k: 'pulse-voice', label: 'Click', value: P().voice, options: VOICES, onChange: (v) => { R.setPulse({ voice: v }); try { window.IntervalBand.drum('accent', 0, Math.max(0.25, P().vol ?? 0.7)); } catch (e) {} } }),
      seg({ k: 'pulse-swing', label: 'Swing', value: curSwingVal, options: SWINGS, onChange: (v) => {
        const amt = Number(v) || 0;
        const patch = { swing: amt };
        if (amt > 0 && subs().every((n) => n === 1) && ((P().thin && P().thin.kind) || 'none') !== 'off') patch.sub = 2;
        R.setPulse(patch); haptic('snap', 0.45); render();
      } }),
      el('div', { class: 'ivp-row ivp-vol-row' },
        el('span', { class: 'iv-note' }, 'Level'), volSlider, volVal),
      el('div', { class: 'ivp-row' },
        seg({ k: 'pulse-countin', label: 'Count-in', value: countInBars() ? '1' : '0', options: [{ value: '1', label: '1 bar count-in' }, { value: '0', label: 'No count-in' }], onChange: (v) => { R.setPulse({ countIn: v === '1' }); render(); } }),
        seg({ k: 'pulse-view', label: 'View', value: P().view || 'rail', options: [{ value: 'rail', label: 'Rail' }, { value: 'circle', label: 'Circle' }], onChange: (v) => { R.setPulse({ view: v }); render(); } }),
        seg({ k: 'pulse-haptic', label: 'Buzz on the one', value: P().haptic ? 'on' : 'off', options: [{ value: 'off', label: 'No buzz' }, { value: 'on', label: 'Buzz on the one' }], onChange: (v) => R.setPulse({ haptic: v === 'on' }) }))));
  return body;
}
function render() {
  if (!S.dlg) return;
  const body = S.dlg.querySelector('.iv-sheet-body');
  H.setChildren(body, build());
  S.ui.pocketRead = body.querySelector('[data-k="pulse-pocket-read"]');
  paintDial(); paintTempo(); paintGo(); paintPocket();
  if (S.playing) loop(); else drawBead(0, false);
}
function onKey(e) {
  if (!S.dlg || !S.dlg.open) return;
  const t = e.target;
  if (t && (t.isContentEditable || /^(input|textarea|select)$/i.test(t.tagName))) return;
  if (e.metaKey || e.ctrlKey || e.altKey) return;
  if (e.key === ' ') {
    e.preventDefault();
    if (S.playing) stop(); else play();
  } else if (e.key === 't' || e.key === 'T') {
    e.preventDefault(); tap();
  } else if (e.key === '[' || e.key === ']') {
    e.preventDefault();
    setTempo(tempoNow().bpm + (e.key === ']' ? 1 : -1) * (e.shiftKey ? 5 : 1));
    haptic('detent', 0.4);
  } else if (e.key === 'v' || e.key === 'V') {
    e.preventDefault();
    R.setPulse({ view: P().view === 'circle' ? 'rail' : 'circle' });
    render();
  } else if (e.key === 'b' || e.key === 'B') {
    e.preventDefault();
    const isBb = ((P().thin && P().thin.kind) || 'none') === 'two-four';
    R.setPulse({ thin: isBb ? { kind: 'none' } : { kind: 'two-four' } });
    haptic('snap', 0.5);
    render();
  } else if (e.key === 'Backspace' && S.playing && S.trainer) {
    e.preventDefault();
    S.trainer.bar(false); R.setPulse({ bpm: S.trainer.bpm }); paintDial();
    haptic('snap', 0.6);
  }
}
function open(opts) {
  if (opts && typeof opts === 'object') {
    const patch = {};
    if (opts.bpm != null && Number.isFinite(+opts.bpm)) patch.bpm = clamp(Math.round(+opts.bpm), 30, 300);
    if (opts.meter && G.METERS && G.METERS[opts.meter]) {
      patch.meter = opts.meter; patch.groups = null; patch.accents = null;
      patch.sub = G.meterOf(opts.meter).sub || 1;
    }
    if (opts.view === 'rail' || opts.view === 'circle') patch.view = opts.view;
    if (opts.thin && typeof opts.thin === 'object') patch.thin = opts.thin;
    if (opts.swing != null && Number.isFinite(+opts.swing)) patch.swing = clamp(+opts.swing, 0, 1);
    if (Object.keys(patch).length) R.setPulse(patch);
  }
  if (!S.dlg) {
    const root = document.querySelector('.iv') || document.body;
    const close = btn({ k: 'pulse-close', title: 'Close', icon: 'close', kind: 'is-quiet', onClick: () => S.dlg.close() });
    S.dlg = el('dialog', { class: 'iv-sheet ivp-sheet', 'aria-labelledby': 'pulse-t', 'data-sheet': 'pulse' },
      el('div', { class: 'iv-sheet-in' }, el('header', { class: 'iv-sheet-head' }, el('h2', { id: 'pulse-t' }, 'Pulse'), close), el('div', { class: 'iv-sheet-body' })));
    S.dlg.addEventListener('click', (e) => { if (e.target === S.dlg) S.dlg.close(); });
    S.dlg.addEventListener('close', () => { cancelAnimationFrame(S.raf); S.raf = 0; clearTimeout(S.tapTimer); stopPocket(); });
    if (!S.keyBound) { S.dlg.addEventListener('keydown', onKey); S.keyBound = true; }
    root.append(S.dlg);
    const st = document.createElement('style'); st.textContent = '@layer components{' + CSS + '}'; document.head.append(st);
    R.subscribe(() => { if (S.dlg && S.dlg.open) { paintDial(); paintTempo(); } });
  }
  try { window.IntervalBand && window.IntervalBand.refreshVoice && window.IntervalBand.refreshVoice(); } catch (e) {}
  render();
  if (!S.dlg.open && !window.IVRoom?.dock(S.dlg, 'pulse')) S.dlg.showModal();
  if (S.playing) loop();
}

const CSS = `
.iv .ivp{display:grid;gap:12px;padding-top:10px}
.iv .ivp-top{display:grid;gap:4px;justify-items:center}
.iv .ivp-lens{width:100%;max-width:440px;display:grid;justify-items:center}
.iv .ivp-board{--iv-diag-h:112px;width:100%}
.iv .ivp-board.is-circle{--iv-diag-h:204px;max-width:204px}
.iv .ivp-pocket-board{--iv-diag-h:84px;width:100%;max-width:440px;margin:4px auto 0}
.iv .ivp-rule{stroke:var(--udf-ink-2,var(--iv-ink-2));stroke-width:1.2}
.iv .ivp-tick{stroke:var(--udf-ink-3,var(--iv-ink-3));stroke-width:1}
.iv .ivp-med{stroke:var(--udf-ink-2,var(--iv-ink-2));stroke-width:1.4}
.iv .ivp-nosound{margin:0 0 10px;color:var(--iv-ink)}.iv .ivp-retry{font:inherit;text-decoration:underline;background:none;border:0;color:inherit;padding:0 4px;min-height:44px}.iv .ivp-debug{font:12px/1.4 var(--fw-num,monospace);white-space:pre-wrap;color:var(--iv-ink-3)}
.iv .ivp-count{font-family:var(--fw-num);font-size:11px;fill:var(--udf-ink-3,var(--iv-ink-3))}
.iv .ivp-count.is-now{fill:var(--udf-ink,var(--iv-ink));font-weight:700}
.iv .ivp-barinfo{min-height:1.4em;margin:0;color:var(--iv-ink-2);font-size:var(--iv-t-s)}
.iv .ivp-tempo{display:flex;align-items:center;justify-content:center;gap:14px}
.iv .ivp-dial{width:148px;height:148px;border-radius:50%;background:var(--iv-raised);box-shadow:var(--iv-shadow);display:grid;place-items:center;touch-action:none;cursor:grab;position:relative}
.iv .ivp-dial:active{cursor:grabbing}
.iv .ivp-dial-face{width:124px;height:124px;border-radius:50%;border:1px solid var(--iv-rule);display:grid;place-items:center;position:relative;background:var(--iv-surface)}
.iv .ivp-dial-mark{position:absolute;inset:6px;border-radius:50%;pointer-events:none}
.iv .ivp-dial-mark::before{content:'';position:absolute;left:50%;top:0;width:2px;height:12px;margin-left:-1px;background:var(--iv-accent);border-radius:1px}
.iv .ivp-dial-read{display:grid;justify-items:center;line-height:1}
.iv .ivp-dial-bpm-btn{border:0;background:transparent;padding:2px 6px;margin:0;cursor:text;color:inherit;font:inherit;border-radius:6px}
.iv .ivp-dial-bpm-btn:hover{background:var(--iv-sunken)}
.iv .ivp-dial-input{width:68px;text-align:center;font-family:var(--fw-num);font-size:var(--iv-t-l);font-weight:650;color:var(--iv-ink);background:var(--iv-surface);border:1px solid var(--iv-accent);border-radius:6px;padding:2px 4px}
.iv .ivp-dial-bpm{font-family:var(--fw-num);font-size:var(--iv-t-xl);font-weight:650;color:var(--iv-ink)}
.iv .ivp-dial-unit{font-size:var(--iv-t-xs);color:var(--iv-ink-3);letter-spacing:.08em;text-transform:uppercase}
.iv .ivp-vol-row{justify-content:center;gap:10px}
.iv .ivp-vol{width:140px;accent-color:var(--iv-accent)}
.iv .ivp-vol-v{font-family:var(--fw-num);font-size:var(--iv-t-s);color:var(--iv-ink-2);min-width:36px}
.iv .ivp-row{display:flex;flex-wrap:wrap;gap:10px;align-items:center;justify-content:center}
.iv .ivp-step{width:48px;height:48px;border-radius:50%;border:1px solid var(--iv-line);background:var(--iv-raised);color:var(--iv-ink);font:inherit;font-size:var(--iv-t-l);font-weight:600;box-shadow:var(--iv-shadow);touch-action:manipulation}
.iv .ivp-step:active{transform:translateY(1px);box-shadow:none}
.iv .ivp-tap{min-width:96px;min-height:48px;border:1px solid var(--iv-line);border-radius:12px;background:var(--iv-raised);color:var(--iv-ink);font:inherit;font-weight:650;box-shadow:var(--iv-shadow);touch-action:manipulation}
.iv .ivp-tap:active{transform:translateY(1px);box-shadow:none}
.iv .ivp-whose{margin:0;text-align:center;color:var(--iv-ink-2);font-size:var(--iv-t-s)}
.iv .ivp-beats{display:grid;gap:6px}
.iv .ivp-beat{display:grid;gap:4px;justify-items:center}
.iv .ivp-beat-s{width:40px;height:40px;border-radius:50%;border:1px solid var(--iv-line);background:var(--iv-surface);color:var(--iv-ink-2);font-family:var(--fw-num);font-weight:600}
.iv .ivp-beat-s.is-accent{background:var(--iv-ink);color:var(--iv-paper);border-color:var(--iv-ink)}
.iv .ivp-beat-s.is-medium{border:2px solid var(--iv-ink);color:var(--iv-ink)}
.iv .ivp-beat-s.is-silent{border-style:dashed;color:var(--iv-ink-3)}
.iv .ivp-beat-sub{min-width:40px;min-height:32px;border:0;background:transparent;color:var(--iv-ink-3);font:inherit;font-size:var(--iv-t-s)}
.iv .ivp-groups{margin-top:8px}
.iv .ivp-pocket-read{text-align:center;margin:2px 0 0;min-height:1.4em}
.iv .ivp-sheet .iv-seg{flex-wrap:wrap}
:root[data-short] .iv .ivp{gap:8px;padding-top:4px}
:root[data-short] .iv .ivp-board{--iv-diag-h:96px}
:root[data-short] .iv .ivp-dial{width:124px;height:124px}
:root[data-short] .iv .ivp-dial-face{width:104px;height:104px}
:root[data-short] .iv .ivp-groups{margin-top:2px}
@media (prefers-reduced-motion: reduce) {.iv .ivp-shadow{opacity:.35}.iv .ivp-pocket-needle{transition:none}}
`;

window.IntervalPulse = { open, play, stop, measurePocketOffset, summarizePocket, recordPocketHit, previewBeat(b, silent) { drawBead(b, silent, true); }, get playing() { return S.playing; } };
})();
