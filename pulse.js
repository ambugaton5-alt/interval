/* Interval · the metronome (rhythm engine v1, redesigned Dec 2026). Not built: edit it in place; its CSS is inside.
   Loaded on first use by blocks/67-iv-rhythm-hook.js (the pulse chip), with the score (groove.js). Canon:
   dev/design/RHYTHM.md, dev/design/CUT_PAPER.md, dev/design/FOLIO.md.
   Played by the band's worklet on exact frames (IntervalBand.playPlan), a bar at a time, so every change lands at the next bar.
   Design & research foundations:
    · Gravitational bounce: uniform downward acceleration (4f(1-f)) with a tightening contact shadow and --iv-pool lamp
      bloom at impact (Hove et al. 2013; Iversen et al. 2015; Gan et al. 2015). Reduced motion: clean step, no flight.
    · Unified stage: beat strength (ink / raised / flat / dashed) and per-beat subdivision live on the stage itself.
    · Vernier dial: hybrid vertical + rim rotary scrub, scroll wheel, tap-to-type BPM, hold-to-ramp -/+, 1/2x and 2x.
    · Robust tap tempo: bounce filter, tap-2 preview, trimmed median + light EMA, 4 accumulation pips, 2.5 s idle reset.
    · Progressive disclosure: Thin the click (configurable bar ratios), Tempo trainer (live mid-take Slipped button),
      and Sound & feel (live click level, count-in, voice, haptics). */
(() => {
'use strict';
const H = window.IVHost, G = window.IntervalGroove, R = window.IntervalRhythm;
const el = H.el, btn = H.button, seg = H.segmented;
const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.dataset.motion === 'reduce';
const haptic = (k, v) => { try { window.IntervalFeel && window.IntervalFeel.haptic(k, v); } catch (e) {} };
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));

const METRES_CORE = ['2/4', '3/4', '4/4', '5/4', '6/8', '7/8', '9/8', '12/8'];
const METRES_MORE = ['5/8', '6/4', '7/4', '8/8', '10/8', '11/8'];
const GROUPINGS = {
  '5/4': [[3, 2], [2, 3]],
  '5/8': [[3, 2], [2, 3]],
  '6/4': [[3, 3], [2, 2, 2]],
  '7/4': [[4, 3], [3, 4], [2, 2, 3]],
  '7/8': [[2, 2, 3], [3, 2, 2], [2, 3, 2]],
  '8/8': [[3, 3, 2], [3, 2, 3], [2, 3, 3]],
  '9/8': [[2, 2, 2, 3], [3, 3, 3], [2, 3, 2, 2]],
  '10/8': [[3, 3, 2, 2], [3, 2, 3, 2]],
  '11/8': [[3, 3, 3, 2], [2, 2, 3, 2, 2]],
};
const VOICES = [
  { value: 'W', label: 'Woodblock' },
  { value: 'V', label: 'Claves' },
  { value: 'X', label: 'Side stick' },
  { value: 'H', label: 'Hi-hat' },
  { value: 'B', label: 'Bell' },
];
const BAR_RATIOS = [
  { value: '3/1', label: '3 / 1', on: 3, off: 1 },
  { value: '2/2', label: '2 / 2', on: 2, off: 2 },
  { value: '1/1', label: '1 / 1', on: 1, off: 1 },
  { value: '4/4', label: '4 / 4', on: 4, off: 4 },
  { value: '1/3', label: '1 / 3', on: 1, off: 3 },
];
const RAMP_LENGTHS = [
  { value: '8', label: '8 bars' },
  { value: '16', label: '16 bars' },
  { value: '24', label: '24 bars' },
];
const THIN_WORDS = {
  none: 'A click on every beat.',
  bars: 'Bars of clicks, then silent bars: keep the time yourself and check if you land on the one when it returns.',
  'two-four': 'Only 2 and 4, where a drummer\u2019s snare sits (or off-accents in odd metres). You supply 1 and 3.',
  one: 'One click a bar, on the one. The rest is yours.',
  off: 'Only the \u201cand\u201d of each beat: let the click pull against your foot until the pulse steadies.',
  ramp: 'Starts on every beat and thins, bar by bar, to one a bar, then silent bars.',
};
const STRENGTH = [1, 0.5, 0, -1]; // accent, medium, plain, silent

function subPipSvg(n) {
  const svg = sv('svg', { class: 'ivp-sub-svg', viewBox: '0 0 28 12', 'aria-hidden': 'true' });
  if (n === 1) {
    svg.append(sv('line', { class: 'ivp-sub-notch', x1: '10.5', y1: '6', x2: '17.5', y2: '6' }));
  } else if (n === 2) {
    svg.append(
      sv('line', { class: 'ivp-sub-beam', x1: '9.5', y1: '2.8', x2: '18.5', y2: '2.8' }),
      sv('circle', { class: 'ivp-sub-dot', cx: '9.5', cy: '7.5', r: '1.7' }),
      sv('circle', { class: 'ivp-sub-dot', cx: '18.5', cy: '7.5', r: '1.7' })
    );
  } else if (n === 3) {
    svg.append(
      sv('path', { class: 'ivp-sub-beam', d: 'M5.5 4.2V2.6H22.5V4.2' }),
      sv('circle', { class: 'ivp-sub-dot', cx: '6.5', cy: '8', r: '1.6' }),
      sv('circle', { class: 'ivp-sub-dot', cx: '14', cy: '8', r: '1.6' }),
      sv('circle', { class: 'ivp-sub-dot', cx: '21.5', cy: '8', r: '1.6' })
    );
  } else {
    svg.append(
      sv('line', { class: 'ivp-sub-beam', x1: '5', y1: '2', x2: '23', y2: '2' }),
      sv('line', { class: 'ivp-sub-beam', x1: '5', y1: '4.4', x2: '23', y2: '4.4' }),
      sv('circle', { class: 'ivp-sub-dot', cx: '5.5', cy: '8.5', r: '1.45' }),
      sv('circle', { class: 'ivp-sub-dot', cx: '11.2', cy: '8.5', r: '1.45' }),
      sv('circle', { class: 'ivp-sub-dot', cx: '16.8', cy: '8.5', r: '1.45' }),
      sv('circle', { class: 'ivp-sub-dot', cx: '22.5', cy: '8.5', r: '1.45' })
    );
  }
  return svg;
}

const S = {
  countEls: [], beatBtns: [], lampEls: [], cNodes: [], cNums: [],
  dlg: null, ui: null, playing: false, raf: 0,
  pass: 0, lastBeat: -1, lastBar: -1, lastArr: null, hitUntil: 0,
  trainer: null, trainerKey: '', gen: 0,
  taps: [], tapTimer: 0, tapEma: null,
  clk: null, editingBpm: false, keyBound: false,
  moreMetres: false,
  openSec: { thin: false, trainer: false, sound: false },
};

const P = () => R.pulse;
const meter = () => G.meterOf(P().meter);
const groups = () => (P().groups && P().groups.reduce((a, b) => a + b, 0) === meter().beats ? P().groups : G.groupsOf(meter()));
const accents = () => {
  const M = meter(), a = P().accents;
  if (a && a.length === M.beats) return a;
  const st = new Set(); let x = 0; for (const g of groups()) { st.add(x); x += g; }
  return Array.from({ length: M.beats }, (_, i) => (i === 0 ? 1 : st.has(i) && groups().length < M.beats ? 0.5 : 0));
};
const subs = () => {
  const M = meter(), s = P().sub;
  if (Array.isArray(s) && s.length === M.beats) return s;
  const v = typeof s === 'number' && s >= 1 ? s : (M.sub || 1);
  return Array.from({ length: M.beats }, () => v);
};
const swingAmt = () => Math.max(0, Math.min(1, Number(P().swing) || 0));
const countInBars = () => (P().countIn === false ? 0 : 1);
const doc = () => G.metronome({ meter: P().meter, groups: groups(), accents: accents(), sub: subs(), swing: swingAmt() });

function tempoWord(bpm) {
  if (bpm < 56) return 'Largo';
  if (bpm < 72) return 'Adagio';
  if (bpm < 84) return 'Andante';
  if (bpm < 108) return 'Moderato';
  if (bpm < 132) return 'Allegro';
  if (bpm < 168) return 'Vivace';
  return 'Presto';
}

function thinSummary(M) {
  const th = P().thin || { kind: 'none' }, k = th.kind || 'none';
  if (k === 'none') return 'Every beat';
  if (k === 'bars') return `${th.on || 2} on \u00B7 ${th.off ?? 2} off`;
  if (k === 'two-four') return (M || meter()).beats === 4 ? '2 & 4' : 'Off-accents';
  if (k === 'one') return 'One a bar';
  if (k === 'off') return 'Off-beats';
  if (k === 'ramp') return `Fade out (${th.over || 16})`;
  return 'Every beat';
}

function trainerSummary() {
  const tr = P().trainer;
  if (!tr || !tr.on) return 'Off';
  return `${P().bpm} \u2192 ${tr.to || Math.min(300, P().bpm + 40)} (+${tr.step || 4}/${tr.every || 4})`;
}

function soundSummary() {
  const v = VOICES.find((x) => x.value === (P().voice || 'W')) || VOICES[0];
  const pct = Math.round((P().vol ?? 0.7) * 100);
  return `${v.label} \u00B7 ${pct}%`;
}

// ── the tempo in force: a playing song's own, otherwise the player's ──
function tempoNow() { return R.tempo(); }
function setTempo(bpm, from) {
  bpm = clamp(Math.round(bpm), 30, 300);
  const t = tempoNow();
  if (t.owner) { try { R.owner.set(bpm); } catch (e) {} }
  else if (t.song) { try { window.IntervalBand.updateLoop({ tempo: bpm }); } catch (e) {} }
  else R.setPulse({ bpm });
  if (from !== 'dial') paintDial();
  paintTempo();
  paintTrainerBar();
}

// ── playing: the band's transport plays one bar a pass, so every change lands at the next bar ──
async function play() {
  const B = window.IntervalBand; if (!B || !B.playPlan) return;
  try { B.unlock(); } catch (e) {}
  const gen = ++S.gen;
  S.pass = 0; S.lastBeat = -1; S.lastBar = -1; S.lastArr = null; S.trainer = null; S.trainerKey = '';
  const syncTrainer = () => {
    const tr = P().trainer;
    if (!tr || !tr.on) { S.trainer = null; S.trainerKey = ''; return null; }
    const key = `${tr.to || ''}:${tr.step || 4}:${tr.every || 4}`;
    if (!S.trainer || S.trainerKey !== key) {
      S.trainer = G.trainer({ from: P().bpm, to: tr.to || Math.min(300, P().bpm + 40), step: tr.step || 4, every: tr.every || 4 });
      S.trainerKey = key;
    }
    return S.trainer;
  };
  syncTrainer();
  const planFn = (pass) => {
    // QC:A2: read trainer state live on every pass so toggling it mid-loop takes effect
    const activeTr = syncTrainer();
    const bpm = activeTr && pass > 0 ? activeTr.bar(true) : P().bpm;
    if (activeTr && bpm !== P().bpm) {
      R.setPulse({ bpm });
      queueMicrotask(() => { paintDial(); paintTempo(); paintTrainerBar(); paintDrawerSummaries(); });
    } else if (activeTr) {
      queueMicrotask(() => paintTrainerBar());
    }
    return G.metronomePlan(doc(), { bpm, pass, countIn: countInBars(), thin: P().thin, voice: P().voice, swing: swingAmt() });
  };
  S.playing = true; paintGo(); S.clk = null;
  paintTrainerBar();
  loop(); // pulse fix: the display runs from the press, not from whenever the audio's start resolves
  try { await B.playPlan(planFn, { clickVol: P().vol ?? 0.7, tempo: P().bpm }); } catch (e) { if (gen === S.gen) { S.playing = false; paintGo(); paintTrainerBar(); } return; }
  // QC:A1: if Stop (or a newer Play) fired while playPlan was awaiting, cancel immediately
  // ...but only if the transport is still playing this press's plan: a newer press may already own it (12 Dec audit)
  if (gen !== S.gen) { try { if (B.transport.opts && B.transport.opts.plan === planFn) B.stop(); } catch (e) {} return; }
  const unsub = B.transport.on(() => {
    if (!B.transport.playing || !(B.transport.opts && B.transport.opts.plan)) {
      if (gen === S.gen) {
        S.playing = false; S.lastBeat = -1; S.lastArr = null;
        clearBeatStates(); paintGo(); paintBarInfo(null); paintTrainerBar();
      }
      unsub();
    }
  });
}
function stop() {
  S.gen++;
  try { window.IntervalBand.stop(); } catch (e) {}
  S.playing = false; S.lastBeat = -1; S.lastArr = null;
  clearBeatStates();
  paintGo();
  drawBead(0, false, null);
  paintBarInfo(null);
  paintTrainerBar();
}

function clearBeatStates() {
  const ui = S.ui; if (!ui) return;
  S.hitUntil = 0;
  for (const b of ui.beatBtns) b.classList.remove('is-now');
  for (const l of ui.lamps) delete l.dataset.pulse;
  for (const n of ui.cNodes) n.classList.remove('is-now');
  for (const t of ui.cNums) t.classList.remove('is-now');
  if (ui.rail && ui.rail.bead) ui.rail.bead.classList.remove('is-hit');
  if (ui.circ && ui.circ.bead) ui.circ.bead.classList.remove('is-hit');
  if (ui.circ && ui.circ.num) { ui.circ.num.textContent = P().meter; ui.circ.sub.textContent = groups().length < meter().beats ? groups().join('+') : 'METRE'; }
}

function isBeatAudible(k, arr) {
  const acc = accents();
  if (arr && arr.counting) return acc[k] >= 0;
  const th = arr && arr.thin;
  if (th) {
    if (th.silent) return false;
    if (th.offbeats) return false;
    if (Array.isArray(th.keep)) return th.keep.includes(k) && acc[k] >= 0;
  }
  return acc[k] >= 0;
}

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
      const bar = pos.arr; const silent = !!(bar.thin && bar.thin.silent);
      S.lastArr = bar;
      drawBead(b, silent, bar);
      const k = Math.floor(b);
      if (k !== S.lastBeat || bar !== S.lastBarArr) {
        if (k === 0 && bar !== S.lastBarArr) { S.pass++; paintBarInfo(bar); paintTrainerBar(); }
        S.lastBarArr = bar;
        S.lastBeat = k;
        ui.beatBtns.forEach((btnEl, i) => btnEl.classList.toggle('is-now', i === k));
        ui.cNodes.forEach((node, i) => node.classList.toggle('is-now', i === k));
        ui.cNums.forEach((txt, i) => txt.classList.toggle('is-now', i === k));
        if (ui.circ && ui.circ.num) {
          ui.circ.num.textContent = G.counts(M, 1)[k];
          ui.circ.sub.textContent = bar.counting ? 'COUNT IN' : silent ? 'SILENT' : 'BEAT';
        }
        if (isBeatAudible(k, bar)) {
          if (ui.lamps[k]) ui.lamps[k].dataset.pulse = ui.lamps[k].dataset.pulse === 'a' ? 'b' : 'a';
          S.hitUntil = performance.now() + 135;
        }
        const activeBead = ui.rail ? ui.rail.bead : ui.circ ? ui.circ.bead : null;
        if (activeBead) activeBead.classList.toggle('is-hit', performance.now() < S.hitUntil && !silent);
        if (k === 0 && P().haptic && !silent) haptic('strike', 0.6);
      } else {
        const activeBead = ui.rail ? ui.rail.bead : ui.circ ? ui.circ.bead : null;
        if (activeBead) activeBead.classList.toggle('is-hit', performance.now() < S.hitUntil && !silent);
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
  if (len > 0 && out >= len) out %= len;
  c.shown = out; c.shownAt = now;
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

// ── drawing: rail and circle lenses ──
const NS = 'http://www.w3.org/2000/svg';
const sv = (tag, attrs = {}) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); return e; };

function puckDefs(includeArc) {
  const defs = sv('defs');
  const g1 = sv('radialGradient', { id: 'ivp-puck-grad', cx: '50%', cy: '50%', r: '55%', fx: '34%', fy: '28%' });
  g1.append(
    sv('stop', { offset: '0%', 'stop-color': 'var(--c-ink-2,var(--iv-ink-2))' }),
    sv('stop', { offset: '62%', 'stop-color': 'var(--c-ink,var(--iv-ink))' }),
    sv('stop', { offset: '100%', 'stop-color': 'var(--c-ink,var(--iv-ink))' })
  );
  const g2 = sv('radialGradient', { id: 'ivp-puck-hit', cx: '50%', cy: '50%', r: '55%', fx: '34%', fy: '28%' });
  g2.append(
    sv('stop', { offset: '0%', 'stop-color': 'var(--lamp-face0,#FFF9EC)' }),
    sv('stop', { offset: '55%', 'stop-color': 'var(--lamp,#EB9F37)' }),
    sv('stop', { offset: '100%', 'stop-color': 'var(--c-ink,var(--iv-ink))' })
  );
  defs.append(g1, g2);
  let arcGrad = null;
  if (includeArc) {
    arcGrad = sv('linearGradient', { id: 'ivp-arc-grad', gradientUnits: 'userSpaceOnUse', x1: '0', y1: '0', x2: '100', y2: '0' });
    arcGrad.append(
      sv('stop', { offset: '0%', 'stop-color': 'var(--c-ink-3,var(--iv-ink-3))', 'stop-opacity': '0' }),
      sv('stop', { offset: '100%', 'stop-color': 'var(--c-ink-2,var(--iv-ink-2))', 'stop-opacity': '0.32' })
    );
    defs.append(arcGrad);
  }
  return { defs, arcGrad };
}

function rail() {
  const M = meter(), W = 360, Hh = 64, colW = W / M.beats;
  const cxAt = (b) => (b + 0.5) * colW;
  const svg = sv('svg', { class: 'ivp-rail', viewBox: `0 0 ${W} ${Hh}`, role: 'img', 'aria-label': `${M.beats} beats a bar` });
  const { defs, arcGrad } = puckDefs(true);
  svg.append(defs);
  const xFirst = cxAt(0), xLast = cxAt(M.beats - 1);
  if (M.beats > 1) {
    svg.append(sv('rect', {
      class: 'ivp-slot', x: (xFirst - 6).toFixed(1), y: '43.5',
      width: (xLast - xFirst + 12).toFixed(1), height: '5', rx: '2.5',
    }));
  }
  const starts = new Set(); { let a = 0; for (const g of groups()) { starts.add(a); a += g; } }
  const sb = subs();
  for (let b = 0; b < M.beats; b++) {
    const x = cxAt(b), heavy = b === 0 || starts.has(b);
    svg.append(sv('line', { class: 'ivp-tick' + (heavy ? ' is-group' : ''), x1: x, y1: heavy ? 39 : 41, x2: x, y2: heavy ? 52 : 50 }));
    if (b === 0) svg.append(sv('line', { class: 'ivp-tick-one', x1: x, y1: 52, x2: x, y2: 56 }));
    if (b < M.beats - 1) {
      const n = sb[b];
      for (let k = 1; k < n; k++) {
        const xs = x + (k * colW) / n;
        svg.append(sv('line', { class: 'ivp-sub', x1: xs, y1: 44, x2: xs, y2: 48 }));
      }
    }
  }
  const grp = groups();
  if (grp.length < M.beats) {
    let idx = 0;
    for (const g of grp) {
      const gx0 = cxAt(idx) - Math.min(10, colW * 0.24), gx1 = cxAt(idx + g - 1) + Math.min(10, colW * 0.24);
      svg.append(sv('path', { class: 'ivp-grp-br', d: `M${gx0.toFixed(1)} 57 L${gx0.toFixed(1)} 60 L${gx1.toFixed(1)} 60 L${gx1.toFixed(1)} 57` }));
      idx += g;
    }
  }
  const arc = sv('path', { class: 'ivp-arc', d: '', stroke: 'url(#ivp-arc-grad)' });
  arc.style.opacity = '0';
  const shadow = sv('ellipse', { class: 'ivp-shadow', cx: xFirst, cy: 46, rx: 3.4, ry: 1.1 });
  const bead = sv('circle', { class: 'ivp-bead', cx: xFirst, cy: 40.5, r: 5.1 });
  svg.append(arc, shadow, bead);
  return { svg, arc, arcGrad, shadow, bead, cxAt, beats: M.beats };
}

function circle(onBeatCycle) {
  const M = meter(), Rr = 72, Rb = 85, Rnum = 97, cx = 110, cy = 110;
  const svg = sv('svg', { class: 'ivp-circle', viewBox: '0 0 220 220', role: 'img', 'aria-label': 'The bar as a circle' });
  svg.append(puckDefs(false).defs);
  svg.append(sv('circle', { class: 'ivp-bezel', cx, cy, r: Rb, fill: 'none' }));
  svg.append(sv('circle', { class: 'ivp-rule', cx, cy, r: Rr, fill: 'none' }));
  const starts = new Set(); { let a = 0; for (const g of groups()) { starts.add(a); a += g; } }
  const acc = accents(), sb = subs(), pts = [];
  const grp = groups();
  if (grp.length < M.beats) {
    let idx = 0;
    for (const g of grp) {
      const a0 = (idx / M.beats) * 2 * Math.PI - Math.PI / 2 + 0.05;
      const a1 = ((idx + g) / M.beats) * 2 * Math.PI - Math.PI / 2 - 0.05;
      if (a1 > a0) {
        const x0 = cx + Rb * Math.cos(a0), y0 = cy + Rb * Math.sin(a0);
        const x1 = cx + Rb * Math.cos(a1), y1 = cy + Rb * Math.sin(a1);
        const large = a1 - a0 > Math.PI ? 1 : 0;
        svg.append(sv('path', { class: 'ivp-carc', d: `M${x0.toFixed(1)} ${y0.toFixed(1)} A${Rb} ${Rb} 0 ${large} 1 ${x1.toFixed(1)} ${y1.toFixed(1)}` }));
      }
      idx += g;
    }
  }
  for (let b = 0; b < M.beats; b++) {
    const n = sb[b];
    for (let k = 1; k < n; k++) {
      const sa = ((b + k / n) / M.beats) * 2 * Math.PI - Math.PI / 2;
      svg.append(sv('line', {
        class: 'ivp-csub-tick',
        x1: (cx + (Rr - 2.5) * Math.cos(sa)).toFixed(2), y1: (cy + (Rr - 2.5) * Math.sin(sa)).toFixed(2),
        x2: (cx + (Rr + 2.5) * Math.cos(sa)).toFixed(2), y2: (cy + (Rr + 2.5) * Math.sin(sa)).toFixed(2),
      }));
    }
  }
  for (let b = 0; b < M.beats; b++) {
    const a = (b / M.beats) * 2 * Math.PI - Math.PI / 2, x = cx + Rr * Math.cos(a), y = cy + Rr * Math.sin(a);
    pts.push([x, y]);
  }
  svg.append(sv('line', { class: 'ivp-cindex', x1: cx, y1: cy - Rb + 3.5, x2: cx, y2: cy - Rb - 3.5 }));
  const gp = [...starts].map((b) => pts[b]);
  if (gp.length >= 2) svg.append(sv('polygon', { class: 'ivp-shape', points: gp.map((p) => p.map((v) => v.toFixed(1)).join(',')).join(' ') }));
  const hand = sv('line', { class: 'ivp-hand', x1: cx, y1: cy + 14, x2: cx, y2: cy - Rr + 6 });
  svg.append(hand);
  const cNodes = [], cNums = [], counts = G.counts(M, 1);
  for (let b = 0; b < M.beats; b++) {
    const a = (b / M.beats) * 2 * Math.PI - Math.PI / 2;
    const [x, y] = pts[b];
    const cls = acc[b] >= 1 ? 'is-acc' : acc[b] >= 0.5 ? 'is-med' : acc[b] < 0 ? 'is-rest' : '';
    const rNode = acc[b] >= 1 ? 5.2 : acc[b] >= 0.5 ? 4.8 : 3.4;
    const node = sv('circle', {
      class: 'ivp-dot ivp-cnode ' + cls, cx: x.toFixed(2), cy: y.toFixed(2),
      r: rNode, role: 'button', tabindex: '0', 'aria-label': `Beat ${b + 1}`,
    });
    node.addEventListener('click', () => onBeatCycle(b));
    node.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onBeatCycle(b); } });
    svg.append(node);
    cNodes.push(node);
    const nx = cx + Rnum * Math.cos(a), ny = cy + Rnum * Math.sin(a) + 3.5;
    const tEl = sv('text', { class: 'ivp-cbnum' + (b === 0 ? ' is-one' : ''), x: nx.toFixed(1), y: ny.toFixed(1), 'text-anchor': 'middle' });
    tEl.textContent = counts[b];
    svg.append(tEl);
    cNums.push(tEl);
  }
  const plate = sv('circle', { class: 'ivp-cplate', cx, cy, r: 32 });
  const num = sv('text', { class: 'ivp-cnum', x: cx, y: cy + 5, 'text-anchor': 'middle' });
  num.textContent = P().meter;
  const sub = sv('text', { class: 'ivp-csub', x: cx, y: cy + 20, 'text-anchor': 'middle' });
  sub.textContent = grp.length < M.beats ? grp.join('+') : 'METRE';
  const bead = sv('circle', { class: 'ivp-bead', cx, cy: cy - Rr, r: 4.5 });
  svg.append(plate, num, sub, bead);
  return { svg, bead, hand, num, sub, cNodes, cNums, cx, cy, Rr };
}

function drawBead(b, silent) {
  const ui = S.ui; if (!ui) return;
  const still = reduced();
  if (P().view === 'circle' && ui.circ) {
    const M = meter(), f = (still ? Math.floor(b) : b) / M.beats, a = f * 2 * Math.PI - Math.PI / 2, C = ui.circ;
    const bx = (C.cx + C.Rr * Math.cos(a)).toFixed(2), by = (C.cy + C.Rr * Math.sin(a)).toFixed(2);
    C.bead.setAttribute('cx', bx); C.bead.setAttribute('cy', by);
    C.hand.setAttribute('x1', (C.cx - 14 * Math.cos(a)).toFixed(2));
    C.hand.setAttribute('y1', (C.cy - 14 * Math.sin(a)).toFixed(2));
    C.hand.setAttribute('x2', (C.cx + (C.Rr - 6) * Math.cos(a)).toFixed(2));
    C.hand.setAttribute('y2', (C.cy + (C.Rr - 6) * Math.sin(a)).toFixed(2));
    C.svg.classList.toggle('is-silent', !!silent);
    return;
  }
  const r = ui.rail; if (!r) return;
  const N = r.beats, k = Math.min(N - 1, Math.max(0, Math.floor(b))), f = b - k, next = (k + 1) % N;
  const xFrom = r.cxAt(k), xTo = r.cxAt(next);
  if (still || !S.playing) {
    const xIdle = xFrom.toFixed(2);
    r.bead.setAttribute('cx', xIdle);
    r.bead.setAttribute('cy', '40.5');
    r.shadow.setAttribute('cx', xIdle);
    r.shadow.setAttribute('rx', '3.4');
    r.shadow.setAttribute('ry', '1.1');
    r.shadow.style.opacity = still ? '0.32' : '0.38';
    r.arc.style.opacity = '0';
    r.svg.classList.toggle('is-silent', !!silent);
    return;
  }
  const acc = accents(), targetAcc = acc[next] ?? 0;
  const h = 4 * f * (1 - f);
  const baseApex = targetAcc >= 1 ? 26 : targetAcc >= 0.5 ? 21 : targetAcc < 0 ? 10 : 16;
  const apex = next === 0 && N > 1 ? Math.min(29, baseApex + 3) : baseApex;
  const x = N === 1 ? xFrom : xFrom + (xTo - xFrom) * f;
  const y = 40.5 - apex * h;
  r.bead.setAttribute('cx', x.toFixed(2));
  r.bead.setAttribute('cy', y.toFixed(2));
  r.shadow.setAttribute('cx', x.toFixed(2));
  r.shadow.setAttribute('rx', (3.2 + 6.2 * h).toFixed(2));
  r.shadow.setAttribute('ry', (1.1 + 0.9 * h).toFixed(2));
  r.shadow.style.opacity = String((0.46 - 0.36 * h).toFixed(3));
  if (N > 1) {
    const xm = ((xFrom + xTo) / 2).toFixed(2), yc = (40.5 - 2 * apex).toFixed(2);
    r.arc.setAttribute('d', `M${xFrom.toFixed(2)} 40.5 Q${xm} ${yc} ${xTo.toFixed(2)} 40.5`);
    if (r.arcGrad) {
      r.arcGrad.setAttribute('x1', xFrom.toFixed(1));
      r.arcGrad.setAttribute('y1', '40.5');
      r.arcGrad.setAttribute('x2', x.toFixed(1));
      r.arcGrad.setAttribute('y2', '40.5');
    }
    r.arc.style.opacity = silent ? '0.28' : '0.85';
  } else {
    r.arc.style.opacity = '0';
  }
  r.svg.classList.toggle('is-silent', !!silent);
}

// ── the calibrated vernier dial: vertical drag, outer-rim rotary scrub, wheel, and tap-to-type ──
function dialTicksSvg() {
  const svg = sv('svg', { class: 'ivp-dial-ticks', viewBox: '0 0 140 140', 'aria-hidden': 'true' });
  const cx = 70, cy = 70;
  svg.append(sv('circle', { class: 'ivp-dial-inner', cx, cy, r: '50.5', fill: 'none' }));
  for (let i = 0; i < 60; i++) {
    const a = (i / 60) * 2 * Math.PI - Math.PI / 2;
    const maj = i % 10 === 0, mid = !maj && i % 5 === 0;
    const r0 = maj ? 56.5 : mid ? 59 : 61, r1 = 66;
    svg.append(sv('line', {
      class: maj ? 'is-maj' : mid ? 'is-mid' : '',
      x1: (cx + r0 * Math.cos(a)).toFixed(2), y1: (cy + r0 * Math.sin(a)).toFixed(2),
      x2: (cx + r1 * Math.cos(a)).toFixed(2), y2: (cy + r1 * Math.sin(a)).toFixed(2),
    }));
  }
  return svg;
}

function dial() {
  const wrap = el('div', { class: 'ivp-dial', role: 'slider', tabindex: '0', 'aria-label': 'Tempo', 'aria-valuemin': '30', 'aria-valuemax': '300', 'data-k': 'pulse-dial' });
  const face = el('div', { class: 'ivp-dial-face' });
  const mark = el('span', { class: 'ivp-dial-mark', 'aria-hidden': 'true' });
  const num = el('output', { class: 'ivp-dial-bpm' });
  const bpmBtn = el('button', { type: 'button', class: 'ivp-dial-bpm-btn', 'data-k': 'pulse-bpm-edit', title: 'Tap to type tempo', 'aria-label': 'Type tempo in BPM' }, num);
  const unit = el('span', { class: 'ivp-dial-unit' }, 'BPM');
  const word = el('span', { class: 'ivp-dial-word' });
  const read = el('div', { class: 'ivp-dial-read' }, unit, bpmBtn, word);
  face.append(dialTicksSvg(), mark, read);
  wrap.append(face);

  const openEditor = () => {
    if (S.editingBpm) return;
    S.editingBpm = true;
    const cur = tempoNow().bpm;
    const inp = el('input', { type: 'text', inputmode: 'numeric', pattern: '[0-9]*', class: 'ivp-dial-input', value: String(cur), 'aria-label': 'Enter tempo BPM' });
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
  const center = () => { const r = wrap.getBoundingClientRect(); return { cx: r.left + r.width / 2, cy: r.top + r.height / 2 }; };
  const angleOf = (e, c) => Math.atan2(e.clientY - c.cy, e.clientX - c.cx);

  wrap.addEventListener('pointerdown', (e) => {
    if (e.target.closest('input')) return;
    const c = center(), dist = Math.hypot(e.clientX - c.cx, e.clientY - c.cy);
    drag = {
      id: e.pointerId, x0: e.clientX, y0: e.clientY, lastY: e.clientY,
      lastA: angleOf(e, c), rim: dist > 42 && !e.target.closest('.ivp-dial-bpm-btn'),
      active: false, acc: 0,
    };
  });
  wrap.addEventListener('pointermove', (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    if (!drag.active) {
      if (Math.hypot(e.clientX - drag.x0, e.clientY - drag.y0) < 6) return;
      drag.active = true;
      try { wrap.setPointerCapture(e.pointerId); } catch (err) {}
    }
    const fine = e.shiftKey ? 0.25 : 1;
    if (drag.rim) {
      const c = center(), a = angleOf(e, c);
      let da = a - drag.lastA;
      if (da > Math.PI) da -= 2 * Math.PI;
      if (da < -Math.PI) da += 2 * Math.PI;
      drag.lastA = a;
      drag.acc += (da / ((2 * Math.PI) / 60)) * fine;
    } else {
      const dy = drag.lastY - e.clientY;
      drag.lastY = e.clientY;
      drag.acc += (dy / 4.5) * fine;
    }
    while (Math.abs(drag.acc) >= 1) {
      const s = Math.sign(drag.acc); drag.acc -= s;
      const bpm = tempoNow().bpm + s;
      if (bpm < 30 || bpm > 300) { haptic('boundary'); drag.acc = 0; break; }
      haptic(bpm % 10 === 0 ? 'snap' : 'detent', bpm % 10 === 0 ? 0.8 : 0.4);
      setTempo(bpm, 'dial');
    }
    paintDial();
  });
  const endDrag = (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    drag = null;
  };
  wrap.addEventListener('pointerup', endDrag);
  wrap.addEventListener('pointercancel', endDrag);
  wrap.addEventListener('wheel', (e) => {
    e.preventDefault();
    const step = e.shiftKey ? 5 : 1;
    const dir = e.deltaY < 0 ? 1 : -1;
    setTempo(tempoNow().bpm + dir * step);
    haptic('detent', 0.35);
  }, { passive: false });
  wrap.addEventListener('keydown', (e) => {
    if (e.target.closest('input')) return;
    const mult = e.shiftKey ? 5 : 1;
    const d = { ArrowUp: mult, ArrowRight: mult, ArrowDown: -mult, ArrowLeft: -mult, PageUp: 10, PageDown: -10 }[e.key];
    if (!d) return;
    e.preventDefault();
    setTempo(tempoNow().bpm + d);
    haptic('detent', 0.4);
  });
  return { el: wrap, num, unit, word, mark, bpmBtn };
}

function paintDial() {
  const ui = S.ui; if (!ui) return;
  const t = tempoNow();
  ui.dial.num.textContent = String(t.bpm);
  ui.dial.el.setAttribute('aria-valuenow', String(t.bpm));
  ui.dial.mark.style.transform = `rotate(${((t.bpm % 60) / 60) * 360}deg)`;
  ui.dial.word.textContent = t.owner ? 'Track' : t.song ? 'Song' : tempoWord(t.bpm);
}

function paintTempo() {
  const ui = S.ui; if (!ui) return;
  const t = tempoNow();
  ui.whose.textContent = t.owner
    ? 'This is the backing track\u2019s tempo. Your own returns outside Jam.'
    : t.song ? 'The song keeps its own tempo; changing it here adjusts the song while it plays.' : '';
  ui.whose.hidden = !t.song;
}

function paintGo() {
  const ui = S.ui; if (!ui) return;
  ui.go.replaceChildren(btn({
    k: 'pulse-go',
    label: S.playing ? 'Stop' : 'Start',
    icon: S.playing ? 'stop' : 'play',
    kind: S.playing ? 'ivp-stop' : 'is-primary ivp-start',
    onClick: () => (S.playing ? stop() : play()),
  }));
}

function paintBarInfo(arr) {
  const ui = S.ui; if (!ui) return;
  const M = meter();
  if (!arr || !S.playing) {
    const grpTxt = groups().length < M.beats ? ` \u00B7 ${groups().join('+')}` : '';
    const thTxt = P().thin && P().thin.kind && P().thin.kind !== 'none' ? ` \u00B7 ${thinSummary(M)}` : '';
    ui.barinfo.textContent = `${P().meter}${grpTxt}${thTxt}`;
    return;
  }
  const tr = S.trainer ? ` \u00B7 Trainer ${S.trainer.bpm}\u2192${S.trainer.state().to}` : '';
  ui.barinfo.textContent = arr.counting
    ? 'Count-in'
    : arr.thin && arr.thin.silent
      ? 'Silent bar \u2014 keep it going'
      : `${P().meter} \u00B7 Bar ${S.pass}${tr}`;
}

function paintTrainerBar() {
  const ui = S.ui; if (!ui || !ui.trBar) return;
  const active = !!(S.playing && P().trainer && P().trainer.on && S.trainer);
  ui.trBar.hidden = !active;
  if (!active) return;
  const st = S.trainer.state(), left = Math.max(1, st.every - st.clean);
  ui.trMsg.textContent = `${st.bpm} \u2192 ${st.to} bpm \u00B7 ${left} ${left === 1 ? 'bar' : 'bars'} to +${st.step}`;
  ui.trSlip.textContent = `Slipped \u00B7 \u2212${st.back}`;
}

function paintDrawerSummaries() {
  const ui = S.ui; if (!ui || !ui.sums) return;
  if (ui.sums.thin) ui.sums.thin.textContent = thinSummary();
  if (ui.sums.trainer) ui.sums.trainer.textContent = trainerSummary();
  if (ui.sums.sound) ui.sums.sound.textContent = soundSummary();
}

// ── hold-to-ramp step buttons ──
function stepKey(dir, label, kName, aria) {
  const b = el('button', { type: 'button', class: 'iv-btn ivp-step', 'data-k': kName, title: aria, 'aria-label': aria }, label);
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
    const step = e.shiftKey ? 5 : 1;
    setTempo(tempoNow().bpm + dir * step);
    haptic('detent', 0.4);
  });
  return b;
}

// ── tap tempo with bounce rejection, tap-2 preview, trimmed median + EMA, and 4 pips ──
function paintTapPips(count) {
  const ui = S.ui; if (!ui || !ui.tapPips) return;
  ui.tapPips.forEach((p, i) => p.classList.toggle('is-lit', i < count));
}

function tap() {
  const now = performance.now();
  const prev = S.taps[S.taps.length - 1];
  if (prev != null && now - prev > 2500) { S.taps = []; S.tapEma = null; }
  else if (prev != null && now - prev < 120) return; // debounce accidental double-tap > 500 BPM
  S.taps.push(now);
  if (S.taps.length > 8) S.taps.shift();
  haptic('strike', 0.5);
  clearTimeout(S.tapTimer);
  S.tapTimer = setTimeout(() => { S.taps = []; S.tapEma = null; paintTapPips(0); }, 2500);
  paintTapPips(Math.min(4, S.taps.length));
  if (S.taps.length >= 2) {
    const d = [];
    for (let i = 1; i < S.taps.length; i++) d.push(S.taps[i] - S.taps[i - 1]);
    d.sort((a, b) => a - b);
    let med;
    if (d.length >= 4) {
      const trimmed = d.slice(1, d.length - 1);
      med = trimmed.reduce((a, b) => a + b, 0) / trimmed.length;
    } else {
      med = d[Math.floor(d.length / 2)];
    }
    const raw = (60000 / med) * (meter().scale || 1);
    S.tapEma = S.taps.length <= 2 || S.tapEma == null ? raw : 0.35 * raw + 0.65 * S.tapEma;
    setTempo(S.tapEma);
  }
}

function cycleBeatStrength(b) {
  const a = accents().slice();
  const cur = a[b] >= 1 ? 1 : a[b] >= 0.5 ? 0.5 : a[b] < 0 ? -1 : 0;
  a[b] = STRENGTH[(STRENGTH.indexOf(cur) + 1) % 4];
  R.setPulse({ accents: a });
  haptic('detent', 0.4);
  render();
}

function cycleBeatSub(b) {
  const s = subs().slice();
  s[b] = (s[b] % 4) + 1;
  R.setPulse({ sub: s });
  haptic('detent', 0.4);
  render();
}

// ── the sheet ──
function build() {
  const M = meter();
  const acc = accents(), sb = subs();
  const counts = G.counts(M, 1);
  const thin = P().thin || { kind: 'none' }, thinKind = thin.kind || 'none';
  const isBackbeat = thinKind === 'two-four';
  const thKeep = (() => {
    if (thinKind === 'two-four') return new Set(M.beats === 4 ? [1, 3] : Array.from({ length: M.beats }, (_, i) => i).filter((i) => !new Set(groups().reduce((o, g) => { o.a.push(o.s); o.s += g; return o; }, { a: [], s: 0 }).a).has(i)));
    if (thinKind === 'one') return new Set([0]);
    if (thinKind === 'off') return new Set();
    return null;
  })();

  const go = el('div', { class: 'ivp-go' });
  const d = dial();
  const whose = el('p', { class: 'ivp-whose', hidden: true });
  const barinfo = el('p', { class: 'ivp-barinfo', 'aria-live': 'polite' });
  const lens = el('div', { class: 'ivp-lens' });
  S.countEls = []; S.beatBtns = []; S.lampEls = []; S.cNodes = []; S.cNums = [];
  const trMsg = el('span', { class: 'ivp-trbar-msg' });
  const trSlip = el('button', {
    type: 'button', class: 'iv-btn is-small ivp-slipbtn', 'data-k': 'pulse-slip',
    onclick: () => { if (S.trainer) { S.trainer.bar(false); R.setPulse({ bpm: S.trainer.bpm }); paintDial(); paintTrainerBar(); paintDrawerSummaries(); haptic('snap', 0.6); } },
  }, 'Slipped');
  const trBar = el('div', { class: 'ivp-trbar', hidden: true }, trMsg, trSlip);

  const tapPips = Array.from({ length: 4 }, () => el('i', { class: 'ivp-tap-pip' }));
  const sums = {};
  S.ui = { go, dial: d, whose, barinfo, counts: S.countEls, beatBtns: S.beatBtns, lamps: S.lampEls, cNodes: S.cNodes, cNums: S.cNums, rail: null, circ: null, trBar, trMsg, trSlip, tapPips, sums };

  if (P().view === 'circle') {
    const c = circle(cycleBeatStrength);
    S.ui.circ = c;
    S.ui.cNodes = S.cNodes = c.cNodes;
    S.ui.cNums = S.cNums = c.cNums;
    lens.append(c.svg);
  } else {
    const r = rail();
    S.ui.rail = r;
    lens.append(r.svg);
  }

  // unified interactive beats strip aligned with the rail (also accessible below circle lens)
  const beats = el('div', { class: 'ivp-beats', style: `grid-template-columns:repeat(${M.beats},minmax(0,1fr))` });
  for (let b = 0; b < M.beats; b++) {
    const word = acc[b] >= 1 ? 'Accent' : acc[b] >= 0.5 ? 'Medium' : acc[b] < 0 ? 'Silent' : 'Click';
    const thinned = thKeep ? !thKeep.has(b) : false;
    const lamp = el('span', { class: 'ivp-lamp' + (b === 0 ? ' is-one' : ''), 'aria-hidden': 'true' });
    const sBtn = el('button', {
      type: 'button',
      class: `ivp-beat-s is-${word.toLowerCase()}${b === 0 ? ' is-one' : ''}${thinned ? ' is-thinned' : ''}`,
      'data-k': `pulse-b${b}`,
      'aria-label': `Beat ${b + 1}: ${word}. Tap to change`,
      onclick: () => cycleBeatStrength(b),
    }, counts[b]);
    const subBtn = el('button', {
      type: 'button', class: 'ivp-beat-sub', 'data-k': `pulse-s${b}`, 'data-sub': String(sb[b]),
      'aria-label': `Beat ${b + 1} divided in ${sb[b]}. Tap to change`,
      onclick: () => cycleBeatSub(b),
    }, subPipSvg(sb[b]));
    S.lampEls.push(lamp);
    S.beatBtns.push(sBtn);
    S.countEls.push(sBtn);
    beats.append(el('div', { class: 'ivp-beat' }, lamp, sBtn, subBtn));
  }

  const stage = el('div', { class: 'ivp-stage' },
    el('div', { class: 'ivp-stage-head' },
      barinfo,
      seg({ k: 'pulse-view', label: 'View', size: 'is-small', value: P().view || 'rail', options: [{ value: 'rail', label: 'Rail' }, { value: 'circle', label: 'Circle' }], onChange: (v) => { R.setPulse({ view: v }); render(); } })),
    el('div', { class: 'ivp-stage-track' }, lens, beats),
    trBar);

  const toggleBackbeat = () => {
    const next = isBackbeat ? { kind: 'none' } : { kind: 'two-four' };
    R.setPulse({ thin: next });
    haptic('snap', 0.6);
    render();
  };

  const scaleTempo = (mult, kName, label, title) => el('button', {
    type: 'button', class: 'iv-btn is-small ivp-scale', 'data-k': kName, title,
    onclick: () => { setTempo(tempoNow().bpm * mult); haptic('snap', 0.5); },
  }, label);

  const tempoRow = el('div', { class: 'ivp-tempo' },
    el('div', { class: 'ivp-step-col' },
      stepKey(-1, '\u2212', 'pulse-minus', 'Slower'),
      scaleTempo(0.5, 'pulse-half', '\u00BD\u00D7', 'Half tempo')),
    el('div', { class: 'ivp-dial-well' }, d.el),
    el('div', { class: 'ivp-step-col' },
      stepKey(1, '+', 'pulse-plus', 'Faster'),
      scaleTempo(2, 'pulse-double', '2\u00D7', 'Double tempo')));

  const tapBtn = el('button', {
    type: 'button', class: 'iv-btn ivp-tap', 'data-k': 'pulse-tap',
    onpointerdown: (e) => { e.preventDefault(); tap(); },
  },
    el('span', { class: 'iv-btn-t' }, 'Tap'),
    el('span', { class: 'ivp-tap-pips', 'aria-hidden': 'true' }, ...tapPips));

  const bbLabel = M.beats === 4 ? '2 & 4' : 'Off-accents';
  const actionsRow = el('div', { class: 'ivp-actions' },
    tapBtn,
    go,
    btn({
      k: 'pulse-backbeat', label: bbLabel, pressed: isBackbeat, kind: 'ivp-backbeat',
      title: '1-tap pocket toggle: click only between main accents', onClick: toggleBackbeat,
    }));

  // ── Metre, grouping & quick subdivisions ──
  const showMore = S.moreMetres || METRES_MORE.includes(P().meter);
  const metreList = showMore ? [...METRES_CORE, ...METRES_MORE] : METRES_CORE;
  const gopts = GROUPINGS[P().meter];
  const uniformSub = sb.every((v) => v === sb[0]) ? String(sb[0]) : '';
  const canSwing = sb.some((v) => v === 2) || thinKind === 'off';

  const metreSec = el('section', { class: 'ivp-metre-sec' },
    el('div', { class: 'ivp-metre-head' },
      el('h3', { class: 'ivp-overline' }, 'Metre'),
      el('button', {
        type: 'button', class: 'iv-btn is-quiet is-small ivp-more-metres', 'data-k': 'pulse-more-metres',
        onclick: () => { S.moreMetres = !showMore; render(); },
      }, showMore ? 'Fewer metres' : '+ More metres')),
    seg({
      k: 'pulse-metre', label: 'Metre', value: P().meter,
      options: metreList.map((m) => ({ value: m, label: m })),
      onChange: (v) => { const mDef = G.meterOf(v); R.setPulse({ meter: v, groups: null, accents: null, sub: mDef.sub || 1 }); render(); },
    }),
    el('div', { class: 'ivp-subrow' },
      gopts ? seg({
        k: 'pulse-groups', label: 'Grouping', size: 'is-small', value: groups().join('+'),
        options: gopts.map((g) => ({ value: g.join('+'), label: g.join('+') })),
        onChange: (v) => { R.setPulse({ groups: v.split('+').map(Number), accents: null }); render(); },
      }) : null,
      el('div', { class: 'ivp-sub-controls' },
        seg({
          k: 'pulse-sub-all', label: 'Subdivision', size: 'is-small', value: uniformSub,
          options: [
            { value: '1', label: '\u2669', title: 'Quarter / main beat' },
            { value: '2', label: '\u266A\u266A', title: 'Eighths' },
            { value: '3', label: '3', title: 'Triplets' },
            { value: '4', label: '4', title: 'Sixteenths' },
          ],
          onChange: (v) => { R.setPulse({ sub: Number(v) }); haptic('detent', 0.4); render(); },
        }),
        btn({
          k: 'pulse-swing', label: 'Swing', pressed: swingAmt() > 0, kind: 'is-small ivp-swing',
          disabled: !canSwing, title: canSwing ? 'Swing eighth subdivisions using the tempo swing curve' : 'Available with eighth subdivisions or off-beats',
          onClick: () => { R.setPulse({ swing: swingAmt() > 0 ? 0 : 0.85 }); haptic('snap', 0.5); render(); },
        }))));

  // ── Progressive disclosure drawers ──
  const drawer = (key, title, sumTxt, ...kids) => {
    const sumEl = el('span', { class: 'ivp-sum-val' }, sumTxt);
    sums[key] = sumEl;
    const det = el('details', { class: 'ivp-more', open: !!S.openSec[key] },
      el('summary', {},
        el('span', { class: 'ivp-sum-t' }, title),
        el('span', { class: 'ivp-sum-r' }, sumEl, H.icon('chevron'))),
      el('div', { class: 'ivp-more-body' }, ...kids));
    det.addEventListener('toggle', () => { S.openSec[key] = det.open; });
    return det;
  };

  const thOptions = [
    { value: 'none', label: 'Every beat' },
    { value: 'bars', label: 'Silent bars' },
    { value: 'two-four', label: bbLabel },
    { value: 'one', label: 'One a bar' },
    { value: 'off', label: 'Off-beats' },
    { value: 'ramp', label: 'Fade out' },
  ];
  const curRatio = `${thin.on || 2}/${thin.off ?? 2}`;
  const thinDrawer = drawer('thin', 'Thin the click', thinSummary(M),
    seg({
      k: 'pulse-thin', label: 'Thin the click', value: thinKind, options: thOptions,
      onChange: (v) => {
        R.setPulse({ thin: v === 'bars' ? { kind: 'bars', on: thin.on || 2, off: thin.off ?? 2 } : v === 'ramp' ? { kind: 'ramp', over: thin.over || 16 } : { kind: v } });
        render();
      },
    }),
    thinKind === 'bars' ? el('div', { class: 'ivp-field-row' },
      el('span', { class: 'ivp-field-k' }, 'Play / silent'),
      seg({
        k: 'pulse-bars-ratio', label: 'Play and silent bars', size: 'is-small', value: curRatio,
        options: BAR_RATIOS,
        onChange: (v) => { const r = BAR_RATIOS.find((x) => x.value === v); if (r) { R.setPulse({ thin: { kind: 'bars', on: r.on, off: r.off } }); render(); } },
      })) : null,
    thinKind === 'ramp' ? el('div', { class: 'ivp-field-row' },
      el('span', { class: 'ivp-field-k' }, 'Ramp'),
      seg({
        k: 'pulse-ramp-len', label: 'Ramp length', size: 'is-small', value: String(thin.over || 16),
        options: RAMP_LENGTHS,
        onChange: (v) => { R.setPulse({ thin: { kind: 'ramp', over: Number(v) } }); render(); },
      })) : null,
    el('p', { class: 'iv-note' }, THIN_WORDS[thinKind]));

  const tr = P().trainer;
  const trOn = !!(tr && tr.on);
  const trStep = (tr && tr.step) || 4, trEvery = (tr && tr.every) || 4, trTo = (tr && tr.to) || Math.min(300, P().bpm + 40);
  const trainerDrawer = drawer('trainer', 'Tempo trainer', trainerSummary(),
    seg({
      k: 'pulse-trainer', label: 'Tempo trainer', value: trOn ? 'on' : 'off',
      options: [{ value: 'off', label: 'Off' }, { value: 'on', label: 'On' }],
      onChange: (v) => {
        R.setPulse({ trainer: v === 'on' ? { on: true, step: trStep, every: trEvery, to: Math.min(300, Math.max(P().bpm + 10, trTo)) } : null });
        render();
      },
    }),
    trOn ? el('div', { class: 'ivp-trainer-grid' },
      el('div', { class: 'ivp-field-row' },
        el('span', { class: 'ivp-field-k' }, 'Step'),
        seg({
          k: 'pulse-tr-step', label: 'Step BPM', size: 'is-small', value: String(trStep),
          options: [2, 4, 5, 10].map((n) => ({ value: String(n), label: `+${n}` })),
          onChange: (v) => { R.setPulse({ trainer: { ...tr, on: true, step: Number(v) } }); render(); },
        })),
      el('div', { class: 'ivp-field-row' },
        el('span', { class: 'ivp-field-k' }, 'Every'),
        seg({
          k: 'pulse-tr-every', label: 'Every N bars', size: 'is-small', value: String(trEvery),
          options: [2, 4, 8, 16].map((n) => ({ value: String(n), label: `${n} bars` })),
          onChange: (v) => { R.setPulse({ trainer: { ...tr, on: true, every: Number(v) } }); render(); },
        })),
      el('div', { class: 'ivp-field-row' },
        el('span', { class: 'ivp-field-k' }, 'Ceiling'),
        el('div', { class: 'ivp-ceil' },
          el('button', { type: 'button', class: 'iv-btn is-small', 'data-k': 'pulse-tr-down', onclick: () => { R.setPulse({ trainer: { ...tr, on: true, to: clamp(trTo - 5, Math.min(300, P().bpm + 5), 300) } }); render(); } }, '\u22125'),
          el('span', { class: 'ivp-ceil-v' }, `${trTo} bpm`),
          el('button', { type: 'button', class: 'iv-btn is-small', 'data-k': 'pulse-tr-up', onclick: () => { R.setPulse({ trainer: { ...tr, on: true, to: clamp(trTo + 5, Math.min(300, P().bpm + 5), 300) } }); render(); } }, '+5'))),
      el('p', { class: 'iv-note' }, `Climbs from where you start to ${trTo} bpm. Missed a phrase? `,
        btn({ k: 'pulse-slip-note', label: 'Back a step', kind: 'is-link', onClick: () => { if (S.trainer) { S.trainer.bar(false); R.setPulse({ bpm: S.trainer.bpm }); paintDial(); paintTrainerBar(); paintDrawerSummaries(); } } }))) : null);

  const volPct = Math.round((P().vol ?? 0.7) * 100);
  const volVal = el('span', { class: 'ivp-vol-v' }, `${volPct}%`);
  const volSlider = el('input', {
    type: 'range', min: '0', max: '100', step: '5', value: String(volPct),
    class: 'ivp-vol', 'data-k': 'pulse-vol', 'aria-label': 'Click level',
    oninput: (e) => {
      const v = clamp(Number(e.target.value) / 100, 0, 1);
      volVal.textContent = `${Math.round(v * 100)}%`;
      R.setPulse({ vol: v });
      paintDrawerSummaries();
      try {
        const B = window.IntervalBand;
        if (B && B.transport && B.transport.playing && B.transport.opts && B.transport.opts.plan && B.transport.song) {
          B.transport.song.clickVol = v;
          B.transport.configure(B.transport.song);
        }
      } catch (err) {}
    },
  });

  const soundDrawer = drawer('sound', 'Sound & feel', soundSummary(),
    seg({
      k: 'pulse-voice', label: 'Click', value: P().voice || 'W', options: VOICES,
      onChange: (v) => {
        R.setPulse({ voice: v });
        paintDrawerSummaries();
        try { window.IntervalBand.drum('accent', 0, Math.max(0.25, P().vol ?? 0.7)); } catch (e) {}
      },
    }),
    el('div', { class: 'ivp-field-row' },
      el('span', { class: 'ivp-field-k' }, 'Level'),
      el('div', { class: 'ivp-vol-wrap' }, volSlider, volVal)),
    el('div', { class: 'ivp-field-row' },
      el('span', { class: 'ivp-field-k' }, 'Count-in'),
      seg({
        k: 'pulse-countin', label: 'Count-in', size: 'is-small', value: countInBars() ? '1' : '0',
        options: [{ value: '1', label: '1 bar' }, { value: '0', label: 'Off' }],
        onChange: (v) => { R.setPulse({ countIn: v === '1' }); render(); },
      })),
    el('div', { class: 'ivp-field-row' },
      el('span', { class: 'ivp-field-k' }, 'Haptics'),
      seg({
        k: 'pulse-haptic', label: 'Buzz on the one', size: 'is-small', value: P().haptic ? 'on' : 'off',
        options: [{ value: 'off', label: 'Off' }, { value: 'on', label: 'On the one' }],
        onChange: (v) => R.setPulse({ haptic: v === 'on' }),
      })),
    el('p', { class: 'iv-note' }, 'When holding your phone, adds a light tap on beat 1.'));

  return el('div', { class: 'ivp' },
    el('div', { class: 'ivp-col-a' }, stage, actionsRow),
    el('div', { class: 'ivp-col-b' }, tempoRow, whose, metreSec, el('div', { class: 'ivp-drawers' }, thinDrawer, trainerDrawer, soundDrawer)));
}

function render() {
  if (!S.dlg) return;
  const body = S.dlg.querySelector('.iv-sheet-body');
  H.setChildren(body, build());
  paintDial(); paintTempo(); paintGo(); paintBarInfo(S.lastArr); paintTrainerBar(); paintDrawerSummaries();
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
  } else if (e.key === '[' || e.key === ']' || e.key === 'ArrowUp' || e.key === 'ArrowDown' || e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
    if (t && t.closest('.ivp-dial')) return; // dial handles its own arrow keys
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') return; // let segmented radiogroups use left/right
    e.preventDefault();
    const step = e.shiftKey ? 5 : 1;
    const dir = (e.key === ']' || e.key === 'ArrowUp') ? 1 : -1;
    setTempo(tempoNow().bpm + dir * step);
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
    S.trainer.bar(false);
    R.setPulse({ bpm: S.trainer.bpm });
    paintDial(); paintTrainerBar(); paintDrawerSummaries();
    haptic('snap', 0.6);
  }
}

function open(opts) {
  if (opts && typeof opts === 'object') {
    const patch = {};
    if (opts.bpm != null && Number.isFinite(+opts.bpm)) patch.bpm = clamp(Math.round(+opts.bpm), 30, 300);
    if (opts.meter && G.METERS[opts.meter]) {
      patch.meter = opts.meter; patch.groups = null; patch.accents = null;
      patch.sub = G.meterOf(opts.meter).sub || 1;
    }
    if (opts.view === 'rail' || opts.view === 'circle') patch.view = opts.view;
    if (opts.thin && typeof opts.thin === 'object') patch.thin = opts.thin;
    if (Object.keys(patch).length) R.setPulse(patch);
  }
  if (!S.dlg) {
    const root = document.querySelector('.iv') || document.body;
    const close = btn({ k: 'pulse-close', title: 'Close', icon: 'close', kind: 'is-quiet', onClick: () => S.dlg.close() });
    S.dlg = el('dialog', { class: 'iv-sheet ivp-sheet', 'aria-labelledby': 'pulse-t', 'data-sheet': 'pulse' },
      el('div', { class: 'iv-sheet-in' },
        el('header', { class: 'iv-sheet-head' }, el('h2', { id: 'pulse-t' }, 'Pulse'), close),
        el('div', { class: 'iv-sheet-body' })));
    S.dlg.addEventListener('click', (e) => { if (e.target === S.dlg) S.dlg.close(); });
    S.dlg.addEventListener('close', () => { cancelAnimationFrame(S.raf); S.raf = 0; clearTimeout(S.tapTimer); });
    if (!S.keyBound) { S.dlg.addEventListener('keydown', onKey); S.keyBound = true; }
    root.append(S.dlg);
    const st = document.createElement('style');
    st.textContent = '@layer theme.chrome{' + CSS + '}';
    document.head.append(st);
    R.subscribe(() => { if (S.dlg && S.dlg.open) { paintDial(); paintTempo(); } });
  }
  try { window.IntervalBand && window.IntervalBand.refreshVoice && window.IntervalBand.refreshVoice(); } catch (e) {}
  render();
  if (!S.dlg.open) S.dlg.showModal();
  if (S.playing) loop();
}

const CSS = `
.iv .ivp{display:grid;gap:11px;padding-top:8px}
.iv .ivp-col-a,.iv .ivp-col-b{display:grid;gap:10px;align-content:start}
.iv .ivp-nosound{margin:0 0 8px;color:var(--c-ink,var(--iv-ink));font-size:var(--iv-t-s)}
.iv .ivp-retry{font:inherit;text-decoration:underline;background:none;border:0;color:inherit;padding:0 4px;min-height:44px;cursor:pointer}
.iv .ivp-debug{font:12px/1.4 var(--fw-num,monospace);white-space:pre-wrap;color:var(--c-ink-3,var(--iv-ink-3))}

/* ── Unified Stage (Flush on Sheet Paper, matching Tuner) ── */
.iv .ivp-stage{display:grid;gap:8px;padding:2px 0 4px}
.iv .ivp-stage-head{display:flex;align-items:center;justify-content:space-between;gap:8px;min-height:36px}
.iv .ivp-barinfo{margin:0;min-height:1.3em;font-size:var(--iv-t-s);font-weight:550;color:var(--c-ink-2,var(--iv-ink-2));font-variant-numeric:tabular-nums}
.iv .ivp-stage-track{display:grid;gap:2px;width:100%}
.iv .ivp-lens{width:100%;display:grid;justify-items:center}

/* ── Rail Lens (Recessed Calibration Channel + 141°-lit Folio Puck) ── */
.iv .ivp-rail{width:100%;height:auto;overflow:visible;display:block}
.iv .ivp-slot{fill:var(--c-sunken,var(--iv-sunken));stroke:var(--c-rule,var(--iv-rule));stroke-width:.8}
.iv .ivp-tick{stroke:var(--c-ink-3,var(--iv-ink-3));stroke-width:1}
.iv .ivp-tick.is-group{stroke:var(--c-ink,var(--iv-ink));stroke-width:1.9}
.iv .ivp-tick-one{stroke:var(--c-root,#C9452B);stroke-width:2;stroke-linecap:round}
.iv .ivp-sub{stroke:var(--c-line,var(--iv-line));stroke-width:1;opacity:.55}
.iv .ivp-grp-br{fill:none;stroke:var(--c-ink-3,var(--iv-ink-3));stroke-width:1;opacity:.6}
.iv .ivp-arc{fill:none;stroke-width:1.15;transition:opacity 120ms ease}
.iv .ivp-bead{fill:url(#ivp-puck-grad);stroke:none}
.iv .ivp-bead.is-hit{fill:url(#ivp-puck-hit)}
.iv .ivp-shadow{fill:var(--c-ink,var(--iv-ink))}
.iv .ivp-rail.is-silent .ivp-bead,.iv .ivp-circle.is-silent .ivp-bead{fill:var(--c-sunken,var(--iv-sunken));stroke:var(--c-ink-2,var(--iv-ink-2));stroke-width:1.4}

/* ── Circle Lens (Cut Paper Chronometer Plate) ── */
.iv .ivp-circle{width:208px;height:208px;padding:4px;border-radius:50%;background-color:var(--c-surface,var(--iv-surface));background-image:var(--cp-tooth);background-blend-mode:soft-light;background-size:240px 240px;border:1px solid var(--c-rule,var(--iv-rule));box-shadow:var(--cp-edge),var(--cp-laid);overflow:visible;display:block}
.iv .ivp-bezel{stroke:var(--c-rule,var(--iv-rule));stroke-width:.9}
.iv .ivp-carc{fill:none;stroke:var(--c-ink-3,var(--iv-ink-3));stroke-width:1.4;opacity:.65}
.iv .ivp-cindex{stroke:var(--c-root,#C9452B);stroke-width:2;stroke-linecap:round}
.iv .ivp-csub-tick{stroke:var(--c-line,var(--iv-line));stroke-width:1;opacity:.65}
.iv .ivp-shape{fill:color-mix(in srgb,var(--c-ink,var(--iv-ink)) 3.5%,transparent);stroke:var(--c-ink-3,var(--iv-ink-3));stroke-width:.9;opacity:.55}
.iv .ivp-hand{stroke:var(--c-ink,var(--iv-ink));stroke-width:1.35;stroke-linecap:round}
.iv .ivp-dot{fill:var(--c-surface,var(--iv-surface));stroke:var(--c-ink-3,var(--iv-ink-3));stroke-width:1.2;cursor:pointer;transition:transform 70ms ease}
.iv .ivp-dot.is-acc{fill:var(--c-ink,var(--iv-ink));stroke:var(--c-ink,var(--iv-ink))}
.iv .ivp-dot.is-med{fill:var(--c-raised,var(--iv-raised));stroke:var(--c-ink,var(--iv-ink));stroke-width:1.8}
.iv .ivp-dot.is-rest{fill:var(--c-sunken,var(--iv-sunken));stroke:var(--c-line,var(--iv-line));stroke-dasharray:2 2}
.iv .ivp-dot.is-now{stroke:var(--c-root,#C9452B);stroke-width:2.2}
.iv .ivp-cbnum{font-family:var(--fw-num);font-size:10px;font-weight:500;fill:var(--c-ink-3,var(--iv-ink-3));pointer-events:none}
.iv .ivp-cbnum.is-one{fill:var(--c-ink-2,var(--iv-ink-2));font-weight:650}
.iv .ivp-cbnum.is-now{fill:var(--c-ink,var(--iv-ink));font-weight:700}
.iv .ivp-cplate{fill:var(--c-sunken,var(--iv-sunken));stroke:var(--c-rule,var(--iv-rule));stroke-width:.8}
.iv .ivp-cnum{font-family:var(--fw-num);font-size:26px;font-weight:650;fill:var(--c-ink,var(--iv-ink))}
.iv .ivp-csub{font-size:9.5px;font-weight:600;letter-spacing:.1em;fill:var(--c-ink-3,var(--iv-ink-3))}

/* ── Unified Interactive Beats (Flush on Sheet Paper) ── */
.iv .ivp-beats{display:grid;gap:0;width:100%;align-items:start;margin-top:2px}
.iv .ivp-beat{position:relative;display:grid;justify-items:center;gap:3px;min-width:0;padding-inline:2px}
.iv .ivp-lamp{position:absolute;left:50%;top:-12px;width:68px;height:68px;margin-left:-34px;border-radius:50%;background:var(--iv-pool);opacity:0;pointer-events:none;mix-blend-mode:multiply;z-index:0}
.iv[data-theme=dark] .ivp-lamp{mix-blend-mode:screen}
.iv .ivp-lamp.is-one{filter:sepia(.18) saturate(1.25)}
.iv .ivp-lamp[data-pulse=a]{animation:ivp-lamp-a 220ms ease-out forwards}
.iv .ivp-lamp[data-pulse=b]{animation:ivp-lamp-b 220ms ease-out forwards}
@keyframes ivp-lamp-a{0%{opacity:.9;transform:scale(.82)}100%{opacity:0;transform:scale(1.14)}}
@keyframes ivp-lamp-b{0%{opacity:.9;transform:scale(.82)}100%{opacity:0;transform:scale(1.14)}}
.iv .ivp-beat-s{position:relative;z-index:1;width:100%;max-width:44px;min-height:40px;padding:0;border-radius:8px;border:1px solid var(--c-rule,var(--iv-rule));background:var(--c-surface,var(--iv-surface));color:var(--c-ink-2,var(--iv-ink-2));font-family:var(--fw-num);font-size:var(--iv-t-k);font-weight:600;cursor:pointer;touch-action:manipulation;transition:transform 70ms ease,box-shadow 120ms ease,background-color 120ms ease}
.iv .ivp-beat-s.is-accent{background:var(--c-ink,var(--iv-ink));color:var(--c-paper,var(--iv-paper));border-color:transparent;box-shadow:var(--cp-edge-ink),var(--cp-laid)}
.iv .ivp-beat-s.is-accent::after{content:'';position:absolute;top:5px;right:5px;width:3.5px;height:3.5px;border-radius:1px;background:var(--c-paper,var(--iv-paper));opacity:.7}
.iv .ivp-beat-s.is-accent.is-one{box-shadow:var(--cp-edge-ink),var(--cp-laid),inset 0 2.5px 0 var(--c-root,#C9452B)}
.iv .ivp-beat-s.is-accent.is-one::after{background:var(--c-root,#C9452B);opacity:1}
.iv .ivp-beat-s.is-medium{background:var(--c-raised,var(--iv-raised));color:var(--c-ink,var(--iv-ink));border:1px solid var(--c-rule,var(--iv-rule));box-shadow:var(--cp-edge),var(--cp-laid),inset 0 2.5px 0 var(--c-ink,var(--iv-ink))}
.iv .ivp-beat-s.is-silent{background:var(--c-sunken,var(--iv-sunken));color:var(--c-ink-3,var(--iv-ink-3));border:1px dashed var(--c-line,var(--iv-line))}
.iv .ivp-beat-s.is-thinned{opacity:.42}
.iv .ivp-beat-s.is-now{transform:translate(.35px,.45px);box-shadow:var(--cp-press),0 0 0 2px var(--c-ink,var(--iv-ink))}
.iv .ivp-beat-s.is-accent.is-now{box-shadow:var(--cp-edge-ink),var(--cp-press),0 0 0 2px var(--c-root,#C9452B)}
.iv .ivp-beat-sub{position:relative;z-index:1;width:100%;max-width:44px;min-height:30px;padding:0;display:grid;place-items:center;border:0;border-radius:6px;background:transparent;color:var(--c-ink-2,var(--iv-ink-2));cursor:pointer;touch-action:manipulation}
.iv .ivp-beat-sub:hover{color:var(--c-ink,var(--iv-ink));background:color-mix(in srgb,var(--c-ink,var(--iv-ink)) 6%,transparent)}
.iv .ivp-sub-svg{width:26px;height:12px;display:block;overflow:visible}
.iv .ivp-sub-dot{fill:currentColor}
.iv .ivp-sub-notch{stroke:currentColor;stroke-width:1.4;stroke-linecap:round;opacity:.38}
.iv .ivp-beat-sub:hover .ivp-sub-notch{opacity:.85}
.iv .ivp-sub-beam{fill:none;stroke:currentColor;stroke-width:1.25;stroke-linecap:round}

/* ── Live Trainer Recovery Bar ── */
.iv .ivp-trbar{display:flex;align-items:center;justify-content:space-between;gap:10px;padding-top:6px;border-top:1px solid var(--c-rule,var(--iv-rule))}
.iv .ivp-trbar[hidden]{display:none}
.iv .ivp-trbar-msg{font-family:var(--fw-num);font-size:var(--iv-t-s);font-weight:550;color:var(--c-ink-2,var(--iv-ink-2))}
.iv .ivp-slipbtn{min-height:44px;flex:none}

/* ── Actions Row: Tap · Start · 2 & 4 ── */
.iv .ivp-actions{display:grid;grid-template-columns:1fr 1.35fr 1fr;gap:8px;align-items:stretch}
.iv .ivp-tap{min-height:48px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;padding:6px 10px;touch-action:manipulation}
.iv .ivp-tap-pips{display:inline-flex;gap:4px}
.iv .ivp-tap-pip{width:5px;height:5px;border-radius:50%;background:var(--c-line,var(--iv-line));transition:background-color 80ms ease}
.iv .ivp-tap-pip.is-lit{background:var(--c-ink,var(--iv-ink))}
.iv .ivp-go{display:flex}
.iv .ivp-go .iv-btn{width:100%;min-height:48px;justify-content:center;font-size:var(--iv-t-m)}
.iv .ivp-backbeat{min-height:48px;justify-content:center;padding-inline:8px}
.iv .ivp-backbeat[aria-pressed=true],.iv .ivp-swing[aria-pressed=true]{box-shadow:var(--cp-edge),var(--cp-press),inset 0 2px 0 var(--c-ink,var(--iv-ink))}

/* ── Vernier Tempo Dial & Flanking Keys ── */
.iv .ivp-tempo{display:flex;align-items:center;justify-content:center;gap:14px}
.iv .ivp-step-col{display:grid;gap:8px;justify-items:center}
.iv .ivp-step{width:48px;height:48px;min-width:48px;min-height:48px;padding:0;display:grid;place-items:center;font-size:var(--iv-t-l);font-weight:600;touch-action:manipulation}
.iv .ivp-scale{min-width:48px;min-height:36px;padding:0 8px;font-family:var(--fw-num);font-size:var(--iv-t-s);font-weight:600}
.iv .ivp-dial-well{padding:4px;border-radius:50%;background:var(--c-sunken,var(--iv-sunken));box-shadow:var(--cp-well)}
.iv .ivp-dial{width:136px;height:136px;border-radius:50%;background-color:var(--c-surface,var(--iv-surface));background-image:var(--cp-tooth);background-blend-mode:soft-light;background-size:240px 240px;border:1px solid var(--c-rule,var(--iv-rule));box-shadow:var(--cp-edge),var(--cp-laid);display:grid;place-items:center;touch-action:none;cursor:ns-resize;position:relative;user-select:none}
.iv .ivp-dial:focus-visible{outline:2px solid var(--c-ink,var(--iv-ink));outline-offset:3px}
.iv .ivp-dial-face{width:100%;height:100%;border-radius:50%;display:grid;place-items:center;position:relative}
.iv .ivp-dial-ticks{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
.iv .ivp-dial-inner{stroke:var(--c-rule,var(--iv-rule));stroke-width:.8}
.iv .ivp-dial-ticks line{stroke:var(--c-line,var(--iv-line));stroke-width:1}
.iv .ivp-dial-ticks line.is-mid{stroke:var(--c-ink-3,var(--iv-ink-3));stroke-width:1.1}
.iv .ivp-dial-ticks line.is-maj{stroke:var(--c-ink-2,var(--iv-ink-2));stroke-width:1.5}
.iv .ivp-dial-mark{position:absolute;inset:3px;border-radius:50%;pointer-events:none}
.iv .ivp-dial-mark::before{content:'';position:absolute;left:50%;top:0;width:2px;height:9px;margin-left:-1px;background:var(--c-root,#C9452B);border-radius:1px}
.iv .ivp-dial-read{display:grid;justify-items:center;gap:1px;line-height:1;z-index:1}
.iv .ivp-dial-unit{font-size:9px;font-weight:650;color:var(--c-ink-3,var(--iv-ink-3));letter-spacing:.12em}
.iv .ivp-dial-word{font-size:11px;font-weight:500;color:var(--c-ink-2,var(--iv-ink-2));letter-spacing:.01em}
.iv .ivp-dial-bpm-btn{background:transparent;border:0;padding:2px 8px;border-radius:8px;cursor:text;color:inherit;display:grid;place-items:center}
.iv .ivp-dial-bpm-btn[hidden]{display:none}
.iv .ivp-dial-bpm-btn:hover{background:color-mix(in srgb,var(--c-ink,var(--iv-ink)) 6%,transparent)}
.iv .ivp-dial-bpm{font-family:var(--fw-num);font-size:clamp(32px,8.5vw,38px);font-weight:650;letter-spacing:-.02em;color:var(--c-ink,var(--iv-ink));font-variant-numeric:tabular-nums}
.iv .ivp-dial-input{width:72px;height:36px;text-align:center;font-family:var(--fw-num);font-size:28px;font-weight:650;border-radius:8px;border:1.5px solid var(--c-ink,var(--iv-ink));background:var(--c-raised,var(--iv-raised));color:var(--c-ink,var(--iv-ink));padding:0}
.iv .ivp-whose{margin:0;text-align:center;color:var(--c-ink-2,var(--iv-ink-2));font-size:var(--iv-t-s)}
.iv .ivp-whose[hidden]{display:none}

/* ── Metre & Subdivision Row ── */
.iv .ivp-metre-sec{display:grid;gap:8px;padding-top:12px;border-top:1px solid var(--c-rule,var(--iv-rule))}
.iv .ivp-metre-head{display:flex;align-items:center;justify-content:space-between;gap:8px}
.iv .ivp-overline{margin:0;font-size:var(--iv-t-xs);font-weight:650;letter-spacing:.07em;text-transform:uppercase;color:var(--c-ink-3,var(--iv-ink-3))}
.iv .ivp-more-metres{min-height:36px;padding:0 6px;font-size:var(--iv-t-s)}
.iv .ivp-sheet .iv-seg{flex-wrap:wrap;max-width:100%}
.iv .ivp-metre-sec .iv-seg[aria-label="Metre"]{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));width:100%}
.iv .ivp-metre-sec .iv-seg[aria-label="Metre"]>button{justify-content:center;padding-inline:6px}
@media (min-width:520px){
  .iv .ivp-dial{width:142px;height:142px}
  .iv .ivp-metre-sec .iv-seg[aria-label="Metre"]{display:inline-flex;width:auto}
  .iv .ivp-metre-sec .iv-seg[aria-label="Metre"]>button{padding-inline:11px}
}
.iv .ivp-subrow{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px}
.iv .ivp-sub-controls{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.iv .ivp-swing{min-height:38px}

/* ── Progressive Disclosure Drawers (Tuner pattern) ── */
.iv .ivp-drawers{display:grid;margin-top:2px}
.iv .ivp-more{border-top:1px solid var(--c-rule,var(--iv-rule))}
.iv .ivp-more>summary{list-style:none;display:flex;align-items:center;justify-content:space-between;gap:10px;min-height:48px;cursor:pointer;font-size:var(--iv-t-m);font-weight:600;color:var(--c-ink,var(--iv-ink))}
.iv .ivp-more>summary::-webkit-details-marker{display:none}
.iv .ivp-sum-r{display:inline-flex;align-items:center;gap:8px;color:var(--c-ink-2,var(--iv-ink-2));font-size:var(--iv-t-s);font-weight:500}
.iv .ivp-more>summary .iv-ico{width:18px;height:18px;opacity:.7;transition:transform var(--cp-dur-out,180ms)}
.iv .ivp-more[open]>summary .iv-ico{transform:rotate(180deg)}
.iv .ivp-more-body{display:grid;gap:10px;padding:2px 0 14px}
.iv .ivp-field-row{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px 12px}
.iv .ivp-field-k{font-size:var(--iv-t-xs);font-weight:650;letter-spacing:.07em;text-transform:uppercase;color:var(--c-ink-3,var(--iv-ink-3))}
.iv .ivp-trainer-grid{display:grid;gap:8px}
.iv .ivp-ceil{display:inline-flex;align-items:center;gap:8px}
.iv .ivp-ceil-v{min-width:74px;text-align:center;font-family:var(--fw-num);font-size:var(--iv-t-s);font-weight:600;color:var(--c-ink,var(--iv-ink))}
.iv .ivp-vol-wrap{display:flex;align-items:center;gap:10px;flex:1 1 180px;max-width:260px}
.iv .ivp-vol{width:100%;accent-color:var(--c-ink,var(--iv-ink));cursor:pointer}
.iv .ivp-vol-v{min-width:40px;text-align:right;font-family:var(--fw-num);font-size:var(--iv-t-s);font-weight:600;color:var(--c-ink-2,var(--iv-ink-2))}

/* ── Landscape Phone 2-Column Split ── */
@media (orientation: landscape) and (max-height: 520px){
  .iv .ivp-sheet{width:min(92vw,760px);max-width:92vw}
  .iv .ivp{grid-template-columns:minmax(0,1.05fr) minmax(0,1fr);gap:14px 18px;align-items:start}
  .iv .ivp-dial{width:124px;height:124px}
}
@media (prefers-reduced-motion: reduce){
  .iv .ivp-shadow{opacity:.35}
  .iv .ivp-lamp[data-pulse]{animation:none;opacity:0}
}
.iv[data-motion=reduce] .ivp-lamp[data-pulse]{animation:none;opacity:0}
`;

window.IntervalPulse = { open, play, stop, get playing() { return S.playing; } };
})();
