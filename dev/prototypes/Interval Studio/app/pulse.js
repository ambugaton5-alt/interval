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
const STRENGTH = [1, 0.5, 0, -1]; // accent, medium, plain, silent

const S = { countEls: [], dlg: null, ui: null, playing: false, raf: 0, pass: 0, trainer: null, trainerKey: '', gen: 0, taps: [], lastBar: -1, hand: null };
const P = () => R.pulse;
const meter = () => G.meterOf(P().meter);
const groups = () => P().groups && P().groups.reduce((a, b) => a + b, 0) === meter().beats ? P().groups : G.groupsOf(meter());
const accents = () => { const M = meter(), a = P().accents; if (a && a.length === M.beats) return a; const st = new Set(); let x = 0; for (const g of groups()) { st.add(x); x += g; } return Array.from({ length: M.beats }, (_, i) => (i === 0 ? 1 : st.has(i) && groups().length < M.beats ? 0.5 : 0)); };
const subs = () => { const M = meter(), s = P().sub; return Array.isArray(s) && s.length === M.beats ? s : Array.from({ length: M.beats }, () => (typeof s === 'number' ? s : 1)); };
const doc = () => G.metronome({ meter: P().meter, groups: groups(), accents: accents(), sub: subs() });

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
    return G.metronomePlan(doc(), { bpm, pass, countIn: 1, thin: P().thin, voice: P().voice });
  };
  S.playing = true; paintGo(); S.clk = null;
  loop(); // pulse fix: the display runs from the press, not from whenever the audio's start resolves
  try { await B.playPlan(planFn, { clickVol: P().vol, tempo: P().bpm }); } catch (e) { if (gen === S.gen) { S.playing = false; paintGo(); } return; }
  // QC:A1: if Stop (or a newer Play) fired while playPlan was awaiting, cancel immediately
  // ...but only if the transport is still playing this press's plan: a newer press may already own it (12 Dec audit)
  if (gen !== S.gen) { try { if (B.transport.opts && B.transport.opts.plan === planFn) B.stop(); } catch (e) {} return; }
  const unsub = B.transport.on(() => { if (!B.transport.playing || !(B.transport.opts && B.transport.opts.plan)) { if (gen === S.gen) { S.playing = false; paintGo(); } unsub(); } });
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

// ── drawing ──
const NS = 'http://www.w3.org/2000/svg';
const sv = (tag, attrs = {}) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); return e; };
function rail() {
  const M = meter(), W = 320, x0 = 16, x1 = W - 16, Hh = 72;
  const svg = sv('svg', { class: 'ivp-rail', viewBox: `0 0 ${W} ${Hh}`, role: 'img', 'aria-label': `${M.beats} beats a bar` });
  const step = (x1 - x0) / M.beats;
  svg.append(sv('line', { class: 'ivp-rule', x1: x0, y1: 44, x2: x1, y2: 44 }));
  const starts = new Set(); { let a = 0; for (const g of groups()) { starts.add(a); a += g; } }
  const acc = accents();
  for (let b = 0; b <= M.beats; b++) {
    const x = x0 + b * step, heavy = b === 0 || b === M.beats || starts.has(b);
    svg.append(sv('line', { class: 'ivp-tick' + (heavy ? ' is-group' : ''), x1: x, y1: heavy ? 34 : 38, x2: x, y2: 50 }));
    if (b < M.beats) {
      const n = subs()[b];
      for (let k = 1; k < n; k++) { const xs = x + (k * step) / n; svg.append(sv('line', { class: 'ivp-sub', x1: xs, y1: 41, x2: xs, y2: 47 })); }
      // the beat's printed strength: a wedge for an accent, a short bar for medium, nothing for a rest
      if (acc[b] >= 1) svg.append(sv('path', { class: 'ivp-acc', d: `M${x - 4} 27 L${x + 4} 29.5 L${x - 4} 32` }));
      else if (acc[b] >= 0.5) svg.append(sv('line', { class: 'ivp-med', x1: x - 3, y1: 29.5, x2: x + 3, y2: 29.5 }));
      else if (acc[b] < 0) svg.append(sv('circle', { class: 'ivp-rest', cx: x, cy: 29.5, r: 2.2 }));
      // the count, printed under its beat (Tess's counting: grouped eighths in odd metres)
      const c = sv('text', { class: 'ivp-count', x, y: 66, 'text-anchor': 'middle' }); c.textContent = G.counts(M, 1)[b]; svg.append(c); S.countEls.push(c);
    }
  }
  const shadow = sv('ellipse', { class: 'ivp-shadow', cx: x0, cy: 45, rx: 8, ry: 2.2 });
  const bead = sv('circle', { class: 'ivp-bead', cx: x0, cy: 22, r: 6 });
  svg.append(shadow, bead);
  return { svg, bead, shadow, x0, step };
}
function circle() {
  const M = meter(), Rr = 52, cx = 70, cy = 70;
  const svg = sv('svg', { class: 'ivp-circle', viewBox: '0 0 140 140', role: 'img', 'aria-label': 'The bar as a circle' });
  svg.append(sv('circle', { class: 'ivp-rule', cx, cy, r: Rr, fill: 'none' }));
  const starts = new Set(); { let a = 0; for (const g of groups()) { starts.add(a); a += g; } }
  const acc = accents(), pts = [];
  for (let b = 0; b < M.beats; b++) {
    const a = (b / M.beats) * 2 * Math.PI - Math.PI / 2, x = cx + Rr * Math.cos(a), y = cy + Rr * Math.sin(a);
    pts.push([x, y]);
    svg.append(sv('circle', { class: 'ivp-dot' + (acc[b] >= 1 ? ' is-acc' : acc[b] >= 0.5 ? ' is-med' : acc[b] < 0 ? ' is-rest' : ''), cx: x, cy: y, r: starts.has(b) ? 5 : 3.6 }));
  }
  // the grouping drawn as a polygon through the group starts (2+2+3 is a lopsided triangle)
  const gp = [...starts].map((b) => pts[b]);
  if (gp.length >= 2) svg.append(sv('polygon', { class: 'ivp-shape', points: gp.map((p) => p.join(',')).join(' ') }));
  const hand = sv('line', { class: 'ivp-hand', x1: cx, y1: cy, x2: cx, y2: cy - Rr + 8 });
  const bead = sv('circle', { class: 'ivp-bead', cx, cy: cy - Rr, r: 5 });
  svg.append(hand, bead);
  return { svg, bead, hand, cx, cy, Rr };
}
function drawBead(b, silent) {
  const ui = S.ui; if (!ui) return;
  const still = reduced();
  if (P().view === 'circle' && ui.circ) {
    const M = meter(), f = (still ? Math.floor(b) : b) / M.beats, a = f * 2 * Math.PI - Math.PI / 2, C = ui.circ;
    C.bead.setAttribute('cx', C.cx + C.Rr * Math.cos(a)); C.bead.setAttribute('cy', C.cy + C.Rr * Math.sin(a));
    C.hand.setAttribute('x2', C.cx + (C.Rr - 8) * Math.cos(a)); C.hand.setAttribute('y2', C.cy + (C.Rr - 8) * Math.sin(a));
    C.svg.classList.toggle('is-silent', !!silent);
    return;
  }
  const r = ui.rail; if (!r) return;
  const k = Math.floor(b), f = b - k;
  // a bounce: up between beats, down on each one; the shadow tightens and darkens as the bead lands
  const x = r.x0 + (still ? k : b) * r.step;
  const h = still ? 0 : Math.sin(Math.PI * f), y = 39 - 22 * h;
  r.bead.setAttribute('cx', x.toFixed(2)); r.bead.setAttribute('cy', y.toFixed(2));
  r.shadow.setAttribute('cx', x.toFixed(2)); r.shadow.setAttribute('rx', (4 + 7 * h).toFixed(2));
  r.shadow.style.opacity = String((0.55 - 0.4 * h).toFixed(3));
  r.svg.classList.toggle('is-silent', !!silent);
}

// ── the dial: a raised card control, a detent every bpm, a firmer one every ten ──
function dial() {
  const wrap = el('div', { class: 'ivp-dial', role: 'slider', tabindex: '0', 'aria-label': 'Tempo', 'aria-valuemin': '30', 'aria-valuemax': '300', 'data-k': 'pulse-dial' });
  const face = el('div', { class: 'ivp-dial-face' }), mark = el('span', { class: 'ivp-dial-mark', 'aria-hidden': 'true' });
  const num = el('output', { class: 'ivp-dial-bpm' }), unit = el('span', { class: 'ivp-dial-unit' }, 'bpm');
  face.append(mark, el('div', { class: 'ivp-dial-read' }, num, unit));
  wrap.append(face);
  let drag = null;
  const angleOf = (e) => { const r = wrap.getBoundingClientRect(); return Math.atan2(e.clientY - (r.top + r.height / 2), e.clientX - (r.left + r.width / 2)); };
  wrap.addEventListener('pointerdown', (e) => { wrap.setPointerCapture(e.pointerId); drag = { a: angleOf(e), acc: 0 }; });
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
  wrap.addEventListener('keydown', (e) => {
    const d = { ArrowUp: 1, ArrowRight: 1, ArrowDown: -1, ArrowLeft: -1, PageUp: 10, PageDown: -10 }[e.key];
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

// ── tap tempo ──
function tap() {
  const now = performance.now();
  S.taps = S.taps.filter((t) => now - t < 2500); S.taps.push(now);
  haptic('strike', 0.5);
  if (S.taps.length >= 3) {
    const d = []; for (let i = 1; i < S.taps.length; i++) d.push(S.taps[i] - S.taps[i - 1]);
    d.sort((a, b) => a - b);
    const med = d[Math.floor(d.length / 2)];
    setTempo((60000 / med) * (meter().scale || 1));
  }
}

// ── the sheet ──
function build() {
  const M = meter();
  const go = el('div', { class: 'ivp-go' });
  const d = dial();
  const whose = el('p', { class: 'ivp-whose', hidden: true });
  const barinfo = el('p', { class: 'ivp-barinfo', 'aria-live': 'polite' });
  const lens = el('div', { class: 'ivp-lens' });
  S.countEls = [];
  S.ui = { go, dial: d, whose, barinfo, counts: S.countEls, rail: null, circ: null };
  if (P().view === 'circle') { const c = circle(); S.ui.circ = c; lens.append(c.svg); }
  else { const r = rail(); S.ui.rail = r; lens.append(r.svg); }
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
  const toggleBackbeat = () => {
    const next = isBackbeat ? { kind: 'none' } : { kind: 'two-four' };
    const patch = { thin: next };
    if (!isBackbeat && M.beats < 4) { patch.meter = '4/4'; patch.groups = null; patch.accents = null; }
    R.setPulse(patch);
    haptic('snap', 0.6);
    render();
  };
  const gopts = GROUPINGS[P().meter];
  const sec = (title, ...kids) => el('section', { class: 'iv-sheet-sec' }, el('h3', {}, title), ...kids);
  const body = el('div', { class: 'ivp' },
    el('div', { class: 'ivp-top' }, lens, barinfo),
    el('div', { class: 'ivp-tempo' },
      el('button', { type: 'button', class: 'ivp-step', 'data-k': 'pulse-minus', title: 'Slower', 'aria-label': 'Slower', onclick: () => { setTempo(tempoNow().bpm - 1); haptic('detent', 0.4); } }, '−'),
      d.el,
      el('button', { type: 'button', class: 'ivp-step', 'data-k': 'pulse-plus', title: 'Faster', 'aria-label': 'Faster', onclick: () => { setTempo(tempoNow().bpm + 1); haptic('detent', 0.4); } }, '+')),
    el('div', { class: 'ivp-row' },
      el('button', { type: 'button', class: 'ivp-tap', 'data-k': 'pulse-tap', onpointerdown: (e) => { e.preventDefault(); tap(); } }, 'Tap'),
      go,
      btn({ k: 'pulse-backbeat', label: 'Backbeat (2 & 4)', pressed: isBackbeat, kind: 'is-small ivp-backbeat', title: '1-tap groove preset: click only on beats 2 and 4 like a snare backbeat while you supply 1 and 3', onClick: toggleBackbeat })),
    isBackbeat ? el('p', { class: 'iv-note ivp-bbnote' }, 'Backbeat (2 & 4) active — clicks land where a drummer’s snare sits; feel beats 1 & 3 internally.') : null,
    whose,
    sec('Metre',
      seg({ k: 'pulse-metre', label: 'Metre', value: P().meter, options: METRES.map((m) => ({ value: m, label: m })), onChange: (v) => { R.setPulse({ meter: v, groups: null, accents: null, sub: 1 }); render(); } }),
      gopts ? el('div', { class: 'ivp-groups' }, seg({ k: 'pulse-groups', label: 'Grouping', value: groups().join('+'), options: gopts.map((g) => ({ value: g.join('+'), label: g.join('+') })), onChange: (v) => { R.setPulse({ groups: v.split('+').map(Number), accents: null }); render(); } })) : null),
    sec('Beats', el('p', { class: 'iv-note' }, 'Tap a beat for accent, medium, plain or silent; tap beneath it to divide it in 2, 3 or 4.'), beats),
    sec('Thin the click',
      seg({ k: 'pulse-thin', label: 'Thin the click', value: (P().thin && P().thin.kind) || 'none', options: THINS, onChange: (v) => { R.setPulse({ thin: v === 'bars' ? { kind: 'bars', on: 2, off: 2 } : v === 'ramp' ? { kind: 'ramp', over: 16 } : { kind: v } }); render(); } }),
      el('p', { class: 'iv-note' }, THIN_WORDS[(P().thin && P().thin.kind) || 'none'])),
    sec('Tempo trainer',
      seg({ k: 'pulse-trainer', label: 'Tempo trainer', value: P().trainer && P().trainer.on ? 'on' : 'off', options: [{ value: 'off', label: 'Off' }, { value: 'on', label: '+4 every 4 bars' }], onChange: (v) => { R.setPulse({ trainer: v === 'on' ? { on: true, step: 4, every: 4, to: Math.min(300, P().bpm + 40) } : null }); render(); } }),
      P().trainer && P().trainer.on ? el('p', { class: 'iv-note' }, `Climbs from where you start to ${P().trainer.to} bpm. Slipped? `, btn({ k: 'pulse-slip', label: 'Back a step', kind: 'is-link', onClick: () => { if (S.trainer) { S.trainer.bar(false); R.setPulse({ bpm: S.trainer.bpm }); paintDial(); } } })) : null),
    sec('Sound',
      seg({ k: 'pulse-voice', label: 'Click', value: P().voice, options: VOICES, onChange: (v) => { R.setPulse({ voice: v }); try { window.IntervalBand.drum('accent', 0, 0.9); } catch (e) {} } }),
      el('div', { class: 'ivp-row' },
        seg({ k: 'pulse-view', label: 'View', value: P().view || 'rail', options: [{ value: 'rail', label: 'Rail' }, { value: 'circle', label: 'Circle' }], onChange: (v) => { R.setPulse({ view: v }); render(); } }),
        seg({ k: 'pulse-haptic', label: 'Buzz on the one', value: P().haptic ? 'on' : 'off', options: [{ value: 'off', label: 'No buzz' }, { value: 'on', label: 'Buzz on the one' }], onChange: (v) => R.setPulse({ haptic: v === 'on' }) }))));
  return body;
}
function render() {
  if (!S.dlg) return;
  const body = S.dlg.querySelector('.iv-sheet-body');
  H.setChildren(body, build());
  paintDial(); paintTempo(); paintGo();
  if (S.playing) loop(); else drawBead(0, false);
}
function open() {
  if (!S.dlg) {
    const root = document.querySelector('.iv') || document.body;
    const close = btn({ k: 'pulse-close', title: 'Close', icon: 'close', kind: 'is-quiet', onClick: () => S.dlg.close() });
    S.dlg = el('dialog', { class: 'iv-sheet ivp-sheet', 'aria-labelledby': 'pulse-t', 'data-sheet': 'pulse' },
      el('div', { class: 'iv-sheet-in' }, el('header', { class: 'iv-sheet-head' }, el('h2', { id: 'pulse-t' }, 'Pulse'), close), el('div', { class: 'iv-sheet-body' })));
    S.dlg.addEventListener('click', (e) => { if (e.target === S.dlg) S.dlg.close(); });
    S.dlg.addEventListener('close', () => { cancelAnimationFrame(S.raf); S.raf = 0; });
    root.append(S.dlg);
    const st = document.createElement('style'); st.textContent = '@layer components{' + CSS + '}'; document.head.append(st);
    R.subscribe(() => { if (S.dlg && S.dlg.open) { paintDial(); paintTempo(); } });
  }
  try { window.IntervalBand && window.IntervalBand.refreshVoice && window.IntervalBand.refreshVoice(); } catch (e) {}
  render();
  if (!S.dlg.open) S.dlg.showModal();
  if (S.playing) loop();
}

const CSS = `
.iv .ivp{display:grid;gap:12px;padding-top:10px}
.iv .ivp-top{display:grid;gap:4px;justify-items:center}
.iv .ivp-lens{width:100%;max-width:420px;display:grid;justify-items:center}
.iv .ivp-rail{width:100%;height:auto;overflow:visible}
.iv .ivp-rule{stroke:var(--iv-ink-2);stroke-width:1.2}
.iv .ivp-tick{stroke:var(--iv-ink-3);stroke-width:1}
.iv .ivp-tick.is-group{stroke:var(--iv-ink);stroke-width:2.2}
.iv .ivp-sub{stroke:var(--iv-line);stroke-width:1}
.iv .ivp-acc{fill:none;stroke:var(--iv-ink);stroke-width:1.4;stroke-linejoin:round}
.iv .ivp-med{stroke:var(--iv-ink-2);stroke-width:1.4}
.iv .ivp-rest{fill:none;stroke:var(--iv-ink-3);stroke-width:1}
.iv .ivp-nosound{margin:0 0 10px;color:var(--iv-ink)}.iv .ivp-retry{font:inherit;text-decoration:underline;background:none;border:0;color:inherit;padding:0 4px;min-height:44px}.iv .ivp-debug{font:12px/1.4 var(--fw-num,monospace);white-space:pre-wrap;color:var(--iv-ink-3)}
.iv .ivp-bead{fill:var(--fw-live);stroke:var(--iv-ink);stroke-width:.6}
.iv .ivp-shadow{fill:var(--iv-ink)}
.iv .ivp-rail.is-silent .ivp-bead,.iv .ivp-circle.is-silent .ivp-bead{fill:var(--iv-surface)}
.iv .ivp-circle{width:180px;height:180px}
.iv .ivp-dot{fill:var(--iv-ink-3)}.iv .ivp-dot.is-acc{fill:var(--iv-ink)}.iv .ivp-dot.is-med{fill:var(--iv-ink-2)}.iv .ivp-dot.is-rest{fill:none;stroke:var(--iv-ink-3)}
.iv .ivp-shape{fill:none;stroke:var(--iv-line);stroke-width:1;stroke-dasharray:3 3}
.iv .ivp-hand{stroke:var(--iv-ink-2);stroke-width:1.2;stroke-linecap:round}
.iv .ivp-count{font-family:var(--fw-num);font-size:11px;fill:var(--iv-ink-3)}
.iv .ivp-count.is-now{fill:var(--iv-ink);font-weight:700}
.iv .ivp-barinfo{min-height:1.4em;margin:0;color:var(--iv-ink-2);font-size:var(--iv-t-s)}
.iv .ivp-tempo{display:flex;align-items:center;justify-content:center;gap:14px}
.iv .ivp-dial{width:148px;height:148px;border-radius:50%;background:var(--iv-raised);box-shadow:var(--iv-shadow);display:grid;place-items:center;touch-action:none;cursor:grab;position:relative}
.iv .ivp-dial:active{cursor:grabbing}
.iv .ivp-dial-face{width:124px;height:124px;border-radius:50%;border:1px solid var(--iv-rule);display:grid;place-items:center;position:relative;background:var(--iv-surface)}
.iv .ivp-dial-mark{position:absolute;inset:6px;border-radius:50%;pointer-events:none}
.iv .ivp-dial-mark::before{content:'';position:absolute;left:50%;top:0;width:2px;height:12px;margin-left:-1px;background:var(--iv-accent);border-radius:1px}
.iv .ivp-dial-read{display:grid;justify-items:center;line-height:1}
.iv .ivp-dial-bpm{font-family:var(--fw-num);font-size:var(--iv-t-xl);font-weight:650;color:var(--iv-ink)}
.iv .ivp-dial-unit{font-size:var(--iv-t-xs);color:var(--iv-ink-3);letter-spacing:.08em;text-transform:uppercase}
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
.iv .ivp-sheet .iv-seg{flex-wrap:wrap}
@media (prefers-reduced-motion: reduce) {.iv .ivp-shadow{opacity:.35}}
`;

window.IntervalPulse = { open, play, stop, get playing() { return S.playing; } };
})();
