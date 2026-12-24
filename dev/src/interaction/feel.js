/* Interval · Feel spine (Feel layer, Phase 1)
   One path for every note, one clock for every light, one set of numbers for every feel decision.
   - bus: every sounding note becomes one event, whoever played it (touch, band, score, lesson)
   - clock: audio time → the moment it leaves the speaker, on the screen's clock
   - scheduler: visuals that must land with sound go through at()/atAudio(), so lateness is measured
   - live margin: how far ahead a live note is scheduled in the band engine (was a fixed 30 ms)
   - tokens: the Feel numbers (springs, light, sound, haptics, gestures) as JS and CSS variables
   - envelopes: how long each guitar note actually rings, measured from the band engine itself
   - diagnostics: tap-to-sound, sync and timing health, behind the command palette ("Feel diagnostics")
   Additive: nothing here changes how a note sounds; it changes when, and makes it measurable. */
(() => {
  'use strict';
  const F = (window.IntervalFeel = window.IntervalFeel || {});
  if (F.spine) return;
  const STORE = 'interval.feel.v1';
  const read = () => { try { return JSON.parse(IntervalStore.get(STORE) || '{}') || {}; } catch (e) { return {}; } };
  let saved = read();
  const save = (patch) => { saved = { ...saved, ...patch }; try { IntervalStore.set(STORE, JSON.stringify(saved)); } catch (e) {} };
  const now = () => performance.now();
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const median = (a) => { if (!a.length) return null; const s = [...a].sort((x, y) => x - y); const m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
  const pct = (a, p) => { if (!a.length) return null; const s = [...a].sort((x, y) => x - y); return s[clamp(Math.round((s.length - 1) * p), 0, s.length - 1)]; };
  const ring = (n) => { const a = []; a.push = function (x) { Array.prototype.push.call(this, x); if (this.length > n) this.splice(0, this.length - n); return this.length; }; return a; };

  // ------------------------------------------------------------------ tokens
  const TOKENS = {
    spring: { default: { response: 0.3, bounce: 0 }, small: { response: 0.2, bounce: 0 }, heavy: { response: 0.42, bounce: 0 }, landing: { response: 0.28, bounce: 0.05 } },
    light: { contactMs: 0, ringPeakTolMs: 10, registerScale: 0.12 },
    sound: { uiLevelDb: -18, uiMaxMs: 150, uiRateMs: 80, uiVariants: 4 },
    haptic: { kinds: ['detent', 'snap', 'boundary', 'strike', 'lift'], perNote: false, gapMs: 30, detentGapMs: 40, handMs: 450 }, // haptics v2
    gesture: { slopPx: 8, strumMinSpeed: 0.6, staggerMs: [10, 30] },
    audio: { liveMargin: 0.006, legacyMargin: 0.03, targetMs: 10, acceptMs: 20, bugMs: 30, jitterMs: 2 },
  };
  F.tokens = TOKENS;
  (() => {
    const s = document.documentElement.style;
    for (const [k, v] of Object.entries(TOKENS.spring)) { s.setProperty(`--feel-spring-${k}`, v.response + 's'); s.setProperty(`--feel-bounce-${k}`, String(v.bounce)); }
    s.setProperty('--feel-ui-max', TOKENS.sound.uiMaxMs + 'ms');
  })();

  // ------------------------------------------------------------------ audio contexts: know every one, keep them awake
  const contexts = [];
  F.audio = { contexts };
  try {
    const Native = window.AudioContext;
    if (Native && !Native.__feel) {
      const Tracked = class extends Native { constructor(...a) { super(...a); try { contexts.push({ ctx: this, born: now(), hint: (a[0] && a[0].latencyHint) || 'default' }); } catch (e) {} } };
      Tracked.__feel = true;
      window.AudioContext = Tracked;
    }
  } catch (e) {}
  const label = (c) => {
    try { if (window.IntervalBand && window.IntervalBand.transport && window.IntervalBand.transport.ctx === c) return 'band engine'; } catch (e) {}
    const i = contexts.findIndex((x) => x.ctx === c);
    return i >= 0 ? `context ${i + 1}` : 'context';
  };
  const bandCtx = () => { try { return window.IntervalBand.transport.ctx || null; } catch (e) { return null; } };
  function wake() { for (const { ctx } of contexts) { try { if (ctx.state === 'suspended' || ctx.state === 'interrupted') ctx.resume().catch(() => {}); } catch (e) {} } }
  document.addEventListener('visibilitychange', () => { if (!document.hidden) wake(); });
  addEventListener('pageshow', wake);

  // ------------------------------------------------------------------ the clock
  const latOf = (c) => (c && c.state !== 'closed' ? clamp((c.outputLatency || 0) || (c.baseLatency || 0), 0, 0.3) : 0);
  const lightOffset = () => clamp(+saved.lightOffset || 0, -150, 250);
  /** The screen time (performance.now ms) at which audio time t on ctx leaves the speaker. */
  function heardAt(ctx, t) {
    if (!ctx) return now();
    try {
      const ts = ctx.getOutputTimestamp ? ctx.getOutputTimestamp() : null;
      if (ts && ts.performanceTime > 0 && ts.contextTime > 0 && Math.abs(ts.contextTime - ctx.currentTime) < 0.5) {
        return ts.performanceTime + (t - ts.contextTime) * 1000;
      }
    } catch (e) {}
    return now() + (t - ctx.currentTime + latOf(ctx)) * 1000;
  }
  const liveMargin = () => (saved.legacyMargin ? TOKENS.audio.legacyMargin : TOKENS.audio.liveMargin);
  F.liveMargin = liveMargin;
  F.clock = { heardAt, latency: latOf, lightOffset, band: bandCtx };

  // ------------------------------------------------------------------ the scheduler (visuals that land with sound)
  const lateness = ring(240);
  /** Run fn in ms milliseconds, recording how late it actually ran. Returns a timer id clearTimeout() understands. */
  function at(ms, fn, tag) {
    const due = now() + Math.max(0, ms);
    return setTimeout(() => { lateness.push({ tag: tag || '', late: now() - due, at: due }); try { fn(); } catch (e) { setTimeout(() => { throw e; }); } }, Math.max(0, ms));
  }
  /** Run fn when audio time t on ctx is heard. A note on another context that the band engine plays
   *  lands one live margin later, through the band's own output. */
  function atAudio(ctx, t, fn, tag) {
    const band = bandCtx();
    let due;
    if (!ctx || ctx === band) due = heardAt(band || ctx, t);
    else if (band && band.state === 'running' && window.IntervalBand && window.IntervalBand.playing === false) due = now() + (t - ctx.currentTime + liveMargin() + latOf(band)) * 1000;
    else due = heardAt(ctx, t);
    return at(due + lightOffset() - now(), fn, tag || 'audio');
  }
  F.at = at;
  F.atAudio = atAudio;

  // ------------------------------------------------------------------ musical context
  const TON = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  function context() {
    let c = {};
    try { c = (window.interval && window.interval.context && window.interval.context.get()) || {}; } catch (e) {}
    const t = c.tonic || {};
    const L = typeof t.letter === 'number' ? 'CDEFGAB'[((t.letter % 7) + 7) % 7] : String(t.letter || 'C').toUpperCase();
    const tonicPc = (((TON[L] || 0) + (+t.acc || 0)) % 12 + 12) % 12;
    let playing = false, tempo = c.tempo || 92;
    try { const IB = window.IntervalBand; playing = !!(IB && IB.playing); const p = playing && IB.position && IB.position(); if (p && p.tempo) tempo = p.tempo; } catch (e) {}
    let audioPlaying = false;
    try { audioPlaying = !!(window.IntervalAudio && window.IntervalAudio.isPlaying()); } catch (e) {}
    return { ...c, tonicPc, tempo, transport: playing || audioPlaying ? 'running' : 'stopped', micListening: !!F.micListening };
  }
  F.context = context;
  F.onContext = (fn) => { try { return window.interval.context.subscribe(fn); } catch (e) { return () => {}; } };

  // ------------------------------------------------------------------ envelopes: how long each guitar note rings
  // Measured by rendering the band engine's live guitar (acoustic waveguide, vel 0.77) for MIDI 36–88:
  // [ms to peak, ms to −6 dB, ms to −20 dB, ms to −40 dB (0 = still above at 4 s)]
  const ENV0 = 36, ENV = [[0,100,1995,0],[15,165,2200,0],[15,210,2280,0],[15,275,2215,0],[10,380,2175,0],[20,370,2305,0],[55,630,2435,0],[80,810,2585,0],[35,605,2260,0],[20,425,2000,0],[10,410,2005,0],[10,340,1935,0],[10,380,1910,0],[30,360,1925,0],[0,380,1810,3770],[0,320,1720,3505],[5,295,1690,3540],[5,295,1555,3220],[20,365,1635,3375],[45,520,1595,3125],[10,410,1500,3035],[5,305,1435,3030],[10,365,1350,2640],[25,400,1355,2730],[5,355,1390,2730],[5,295,1280,2595],[5,315,1235,2490],[5,205,920,2245],[5,215,905,2110],[5,200,865,1940],[10,230,935,2010],[10,295,890,1875],[5,290,935,1865],[5,250,810,1715],[5,185,735,1565],[5,310,785,1540],[5,175,715,1450],[10,255,760,1385],[5,245,745,1445],[5,190,640,1205],[5,185,675,1355],[5,145,645,1325],[5,160,585,1175],[5,200,550,940],[5,150,490,845],[5,205,510,925],[5,115,425,690],[5,105,435,835],[5,90,375,720],[5,105,380,580],[0,100,355,650],[0,75,340,645],[0,55,275,450]];
  function envelope(midi, vel = 0.7) {
    const r = ENV[clamp(Math.round(midi) - ENV0, 0, ENV.length - 1)];
    const t20 = r[2] / 1000, t40 = (r[3] || r[2] * 2) / 1000;
    return { peak: r[0] / 1000, t6: r[1] / 1000, t20, t40, tau: t20 / Math.LN10, gain: clamp(vel / 0.77, 0, 1.4) };
  }
  F.envelope = envelope;

  // ------------------------------------------------------------------ inputs (for tap-to-sound)
  const downs = ring(16);
  addEventListener('pointerdown', (ev) => {
    if (ev.button > 0) return;
    const t = ev.timeStamp && ev.timeStamp > 1e3 && ev.timeStamp <= now() + 5 ? ev.timeStamp : now();
    downs.push({ t, used: false, kind: ev.pointerType || 'touch' });
  }, { capture: true, passive: true });
  let touchInfo = null;
  F.lastTouch = (info) => { touchInfo = { ...info, at: now() }; };

  // ------------------------------------------------------------------ the bus
  const subs = new Set();
  const log = ring(64);
  const samples = ring(40); // tap-to-sound
  const scheduled = ring(32); // live notes the band engine accepted, with their exact audio time
  let seq = 0;
  function emit(ev) {
    const e = { id: ++seq, firedAt: now(), ...ev };
    if (!e.midis && e.midi != null) e.midis = [e.midi];
    if (e.midi == null && e.midis && e.midis.length) e.midi = e.midis[0];
    try { const c = context(); e.degree = e.midi != null ? (((e.midi - c.tonicPc) % 12) + 12) % 12 : null; } catch (er) {}
    log.push(e);
    for (const f of subs) { try { f(e); } catch (er) { setTimeout(() => { throw er; }); } }
    return e;
  }
  F.bus = { on(fn) { subs.add(fn); return () => subs.delete(fn); }, emit, recent: () => [...log] };

  /** Called by the band bridge for every note it schedules. Live notes are matched to the touch that caused them. */
  F.noteScheduled = ({ ctx, frame, sr, midi, vel, inst }) => {
    try {
      const t = frame / sr, lead = t - ctx.currentTime;
      const heard = heardAt(ctx, t);
      const rec = { midi, vel, inst, t, heard, lead, at: now() };
      scheduled.push(rec);
      if (lead > 0.08) return; // scheduled ahead (a score or a pattern), not a press
      const d = [...downs].reverse().find((x) => !x.used && now() - x.t < 450);
      if (!d) return;
      d.used = true;
      const s = { total: heard - d.t, input: rec.at - d.t, margin: lead * 1000, output: heard - (rec.at + lead * 1000), kind: d.kind, src: touchInfo && now() - touchInfo.at < 60 ? 'neck' : 'other', legacy: !!saved.legacyMargin, at: now() };
      samples.push(s);
      if (diag) diag.refresh();
    } catch (e) {}
  };

  // every existing note event becomes a bus event: audition events fire at the press, the rest when heard
  addEventListener('ivl-notes', (ev) => {
    const d = ev.detail || {};
    if (!d.midis || !d.midis.length) return;
    const t = now();
    let heard = t, source = d.src || 'playback';
    if (source === 'audition') {
      const m = [...scheduled].reverse().find((x) => t - x.at < 40 && d.midis.includes(x.midi));
      heard = m ? m.heard : t + (liveMargin() + latOf(bandCtx())) * 1000;
      if (touchInfo && t - touchInfo.at < 60) source = 'touch';
    }
    const tt = source === 'touch' && touchInfo ? touchInfo : null;
    emit({ source, midis: d.midis.map(Number), vel: d.vel ?? 0.7, dur: d.dur ?? 1, heardAt: heard + lightOffset(), string: tt ? tt.s : undefined, fret: tt ? tt.f : undefined });
  }, true);

  // ------------------------------------------------------------------ frame health (sampled only while diagnostics are open)
  const frames = ring(600);
  let rafOn = false, lastFrame = 0;
  function frameLoop(ts) { if (!rafOn) return; if (lastFrame) frames.push(ts - lastFrame); lastFrame = ts; requestAnimationFrame(frameLoop); }

  // ------------------------------------------------------------------ diagnostics
  let diag = null;
  const css = `
.fx-scrim{position:fixed;inset:0;z-index:2147483000;background:color-mix(in srgb,var(--iv-ink,#252622) 28%,transparent);display:flex;align-items:flex-end;justify-content:center}
.fx-sheet{width:min(560px,100%);max-height:88vh;overflow:auto;-webkit-overflow-scrolling:touch;background:var(--iv-surface,#fbf8f1);color:var(--iv-ink,#252622);border-radius:var(--iv-radius,14px) var(--iv-radius,14px) 0 0;box-shadow:var(--iv-shadow-lg,0 -8px 30px rgba(0,0,0,.18));padding:18px 18px calc(24px + env(safe-area-inset-bottom));font-family:var(--iv-sans,system-ui,sans-serif);font-size:15px;line-height:1.4}
.fx-head{display:flex;align-items:baseline;justify-content:space-between;gap:12px;margin-bottom:4px}
.fx-title{font-family:var(--iv-serif,Georgia,serif);font-size:22px;font-weight:600;margin:0}
.fx-x{border:0;background:none;color:inherit;font-size:22px;min-width:44px;min-height:44px;cursor:pointer;border-radius:10px}
.fx-x:hover{background:var(--iv-sunken,#eee9dd)}
.fx-lead{color:var(--iv-ink-2,#585950);margin:0 0 14px}
.fx-sec{border-top:1px solid var(--iv-rule,#dcd5c6);padding:14px 0 6px}
.fx-sec h3{font-family:var(--iv-serif,Georgia,serif);font-size:17px;margin:0 0 6px}
.fx-note{color:var(--iv-ink-3,#7a7b70);font-size:13px;margin:4px 0 10px}
.fx-big{font-family:var(--fw-mono,ui-monospace,monospace);font-size:30px;font-weight:600;letter-spacing:-.02em}
.fx-row{display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin:6px 0}
.fx-kv{display:grid;grid-template-columns:auto 1fr;gap:3px 14px;font-size:14px}
.fx-kv dt{color:var(--iv-ink-2,#585950)}
.fx-kv dd{margin:0;font-family:var(--fw-mono,ui-monospace,monospace)}
.fx-btn{border:1px solid var(--iv-line,#cfc8b8);background:var(--iv-raised,#fff);color:inherit;border-radius:10px;min-height:44px;padding:0 14px;font:inherit;cursor:pointer}
.fx-btn:active{transform:translateY(1px)}
.fx-btn[aria-pressed=true]{background:var(--iv-ink,#252622);color:var(--iv-paper,#f5f1e8);border-color:transparent}
.fx-pad{display:flex;align-items:center;justify-content:center;width:100%;min-height:120px;border-radius:14px;border:1px solid var(--iv-line,#cfc8b8);background:var(--iv-sunken,#eee9dd);font:inherit;font-weight:600;color:inherit;touch-action:manipulation;user-select:none;-webkit-user-select:none;cursor:pointer}
.fx-pad:active{background:var(--iv-rule,#dcd5c6)}
.fx-ok{color:var(--iv-ok,#2f6b3a)}.fx-warn{color:var(--iv-accent,#97450f)}
.fx-dot{width:26px;height:26px;border-radius:50%;background:var(--iv-accent,#97450f);opacity:.12;transition:none}
.fx-dot.is-on{opacity:1}
.fx-log{font-family:var(--fw-mono,ui-monospace,monospace);font-size:12px;white-space:pre;overflow:auto;background:var(--iv-sunken,#eee9dd);border-radius:10px;padding:8px;max-height:180px}
.fx-range{width:100%}
`;
  function el(tag, attrs, ...kids) {
    const e = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs || {})) { if (v == null || v === false) continue; if (k === 'on') for (const [ev, f] of Object.entries(v)) e.addEventListener(ev, f); else if (k === 'class') e.className = v; else e.setAttribute(k, v === true ? '' : v); }
    for (const k of kids.flat()) if (k != null && k !== false) e.append(k instanceof Node ? k : document.createTextNode(String(k)));
    return e;
  }
  const ms = (v, d = 0) => (v == null || !isFinite(v) ? '–' : `${v.toFixed(d)} ms`);
  const verdict = (v) => (v == null ? '' : v <= TOKENS.audio.targetMs ? 'instrument-grade' : v <= TOKENS.audio.acceptMs ? 'acceptable' : v < TOKENS.audio.bugMs ? 'noticeable' : 'too slow');

  function open() {
    if (diag) return;
    if (!document.getElementById('fx-css')) document.head.append(el('style', { id: 'fx-css' }, css));
    const prevFocus = document.activeElement;
    rafOn = true; lastFrame = 0; frames.length = 0; requestAnimationFrame(frameLoop);
    let syncTimer = null, tapRun = null;
    const big = el('div', { class: 'fx-big', 'aria-live': 'polite' }, '–');
    const tapVerdict = el('div', { class: 'fx-note' }, 'Tap the pad ten times at a relaxed pace.');
    const tapKV = el('dl', { class: 'fx-kv' });
    const pad = el('button', { class: 'fx-pad', type: 'button', on: { pointerdown: (e) => { e.preventDefault(); if (tapRun) { tapRun.tap(e); return; } try { window.IntervalAudio && window.IntervalAudio.unlock(); } catch (er) {} try { window.IntervalAudio.audition(64, { src: 'feel-test' }); } catch (er) {} } } }, 'Tap');
    const legacy = el('button', { class: 'fx-btn', type: 'button', 'aria-pressed': String(!!saved.legacyMargin), on: { click: () => { save({ legacyMargin: !saved.legacyMargin }); legacy.setAttribute('aria-pressed', String(!!saved.legacyMargin)); legacy.textContent = saved.legacyMargin ? 'Old 30 ms margin (on)' : 'Old 30 ms margin (off)'; } } }, saved.legacyMargin ? 'Old 30 ms margin (on)' : 'Old 30 ms margin (off)');

    // sync: a click and a flash, the flash moved until they land together
    const dot = el('div', { class: 'fx-dot', 'aria-hidden': 'true' });
    const offOut = el('span', { class: 'fx-big', style: 'font-size:20px' }, `${lightOffset()} ms`);
    const range = el('input', { class: 'fx-range', type: 'range', min: '-120', max: '200', step: '5', value: String(lightOffset()), 'aria-label': 'Light offset in milliseconds', on: { input: () => { save({ lightOffset: +range.value }); offOut.textContent = `${range.value} ms`; } } });
    const syncBtn = el('button', { class: 'fx-btn', type: 'button', 'aria-pressed': 'false', on: { click: () => (syncTimer ? stopSync() : startSync()) } }, 'Start click and flash');
    function startSync() {
      try { window.IntervalAudio && window.IntervalAudio.unlock(); window.IntervalBand && window.IntervalBand.unlock(); } catch (e) {}
      syncBtn.setAttribute('aria-pressed', 'true'); syncBtn.textContent = 'Stop';
      const beat = () => {
        const band = bandCtx();
        const lead = 0.12;
        let ok = false;
        try { ok = window.IntervalBand.drum('accent', lead, 0.9); } catch (e) {}
        if (!ok || !band) return;
        const t = band.currentTime + liveMargin() + lead;
        at(heardAt(band, t) + lightOffset() - now(), () => { dot.classList.add('is-on'); at(90, () => dot.classList.remove('is-on'), 'sync-off'); }, 'sync');
      };
      beat(); syncTimer = setInterval(beat, 800);
    }
    function stopSync() { clearInterval(syncTimer); syncTimer = null; syncBtn.setAttribute('aria-pressed', 'false'); syncBtn.textContent = 'Start click and flash'; }

    // tap along: twelve clicks, the last eight scored
    const alongOut = el('div', { class: 'fx-note' }, saved.tapOffset != null ? `Saved: you tap ${Math.round(saved.tapOffset)} ms after the click as the device reports it.` : 'Twelve clicks. Tap the pad on each one; the last eight count.');
    const alongBtn = el('button', { class: 'fx-btn', type: 'button', on: { click: () => startAlong() } }, 'Start tap-along');
    function startAlong() {
      try { window.IntervalAudio && window.IntervalAudio.unlock(); window.IntervalBand && window.IntervalBand.unlock(); } catch (e) {}
      const band = bandCtx(); if (!band) { alongOut.textContent = 'Sound engine not ready yet. Tap the pad once, then try again.'; return; }
      const spb = 0.6, start = 0.3, heards = [], taps = [];
      for (let i = 0; i < 12; i++) { try { window.IntervalBand.drum(i % 4 ? 'click' : 'accent', start + i * spb, 0.9); } catch (e) {} heards.push(heardAt(band, band.currentTime + liveMargin() + start + i * spb)); }
      alongOut.textContent = 'Listening…';
      tapRun = { tap: (e) => taps.push(e.timeStamp > 1e3 ? e.timeStamp : now()) };
      at(start * 1000 + 12 * spb * 1000 + 400, () => {
        tapRun = null;
        const offs = taps.map((t) => { let best = null; for (const h of heards.slice(4)) if (best == null || Math.abs(t - h) < Math.abs(best)) best = t - h; return best; }).filter((v) => v != null && Math.abs(v) < spb * 500);
        if (offs.length < 5) { alongOut.textContent = `Only ${offs.length} taps landed near a click. Try again.`; return; }
        const m = median(offs);
        save({ tapOffset: m });
        alongOut.textContent = `You tap ${Math.round(m)} ms ${m >= 0 ? 'after' : 'before'} the click as the device reports it (spread ${Math.round(pct(offs, 0.9) - pct(offs, 0.1))} ms). Saved for grading taps.`;
      }, 'along');
    }

    // haptics v2: the bench
    const HP = window.IntervalHaptics;
    const hapWhat = el('p', { class: 'fx-note' }, HP ? HP.describe() : 'The haptics engine is not loaded.');
    const hapKV = el('dl', { class: 'fx-kv' });
    const hapLog = el('div', { class: 'fx-log', 'aria-label': 'Recent haptic requests' });
    const hapBtn = (label, kind, v) => el('button', { class: 'fx-btn fx-hap', type: 'button', 'data-k': `fx-hap-${label.toLowerCase().replace(/\W+/g, '-')}`, on: { click: () => { try { window.IntervalFeel.haptic(kind, v); } catch (e) {} } } }, label);
    const hapRange = el('input', { class: 'fx-range', type: 'range', min: '0', max: '24', step: '1', value: '12', 'aria-label': 'Drag for detents' });
    const unwatch = HP && HP.watch ? HP.watch(() => { if (diag) diag.refresh(); }) : null;
    const audioKV = el('dl', { class: 'fx-kv' });
    const timingKV = el('dl', { class: 'fx-kv' });
    const logBox = el('div', { class: 'fx-log', 'aria-label': 'Recent note events' });
    const copyBtn = el('button', { class: 'fx-btn', type: 'button', on: { click: async () => { const r = JSON.stringify(report(), null, 1); try { await navigator.clipboard.writeText(r); copyBtn.textContent = 'Copied'; } catch (e) { logBox.textContent = r; copyBtn.textContent = 'Shown below'; } setTimeout(() => (copyBtn.textContent = 'Copy report'), 1600); } } }, 'Copy report');
    const resetBtn = el('button', { class: 'fx-btn', type: 'button', on: { click: () => { samples.length = 0; lateness.length = 0; frames.length = 0; try { window.IntervalLitMeter && window.IntervalLitMeter.clear(); } catch (e) {} refresh(); } } }, 'Clear samples');
    const litOff = (() => { try { return IntervalStore.get('interval.lit') === 'off'; } catch (e) { return false; } })();
    const litBtn = el('button', { class: 'fx-btn', type: 'button', on: { click: () => { try { litOff ? IntervalStore.remove('interval.lit') : IntervalStore.set('interval.lit', 'off'); } catch (e) {} location.reload(); } } }, litOff ? 'Turn lit paper back on (reloads)' : 'Turn lit paper off (reloads)');

    const close = () => {
      stopSync(); tapRun = null; rafOn = false; clearInterval(tick); scrim.remove(); diag = null; if (unwatch) unwatch();
      document.removeEventListener('keydown', onKey, true);
      try { prevFocus && prevFocus.focus && prevFocus.focus({ preventScroll: true }); } catch (e) {}
    };
    const onKey = (e) => { if (e.key === 'Escape') { e.stopPropagation(); close(); } };
    const xBtn = el('button', { class: 'fx-x', type: 'button', 'aria-label': 'Close Feel diagnostics', on: { click: close } }, '');
    xBtn.innerHTML = window.IntervalIcons.render('close',18);
    const sheet = el('div', { class: 'fx-sheet', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'fx-title' },
      el('div', { class: 'fx-head' }, el('h2', { class: 'fx-title', id: 'fx-title' }, 'Feel diagnostics'), xBtn),
      el('p', { class: 'fx-lead' }, 'How quickly and how steadily Interval answers your hands, measured on this device.'),
      el('section', { class: 'fx-sec' }, el('h3', {}, 'Tap to sound'), big, tapVerdict, pad, tapKV,
        el('p', { class: 'fx-note' }, 'Measured from the moment the screen reports your touch to the moment the sound leaves the speaker, as the device reports it. The screen\'s own touch delay (often 20–50 ms) comes on top; film it at 240 fps to see the whole chain.'),
        el('div', { class: 'fx-row' }, legacy), el('p', { class: 'fx-note' }, 'Compare with the margin the band engine used before the Feel layer.')),
      el('section', { class: 'fx-sec' }, el('h3', {}, 'Light and sound in sync'),
        el('p', { class: 'fx-note' }, 'Start the click, then slide until the flash and the click land together. Useful with Bluetooth headphones, which report less delay than they add.'),
        el('div', { class: 'fx-row' }, syncBtn, dot, offOut), range),
      el('section', { class: 'fx-sec' }, el('h3', {}, 'Tap along'), alongOut, el('div', { class: 'fx-row' }, alongBtn)),
      el('section', { class: 'fx-sec' }, el('h3', {}, 'Haptics'), hapWhat, hapKV,
        el('div', { class: 'fx-row' }, hapBtn('Detent', 'detent', 0.5), hapBtn('Snap', 'snap'), hapBtn('Boundary', 'boundary'), hapBtn('Lift', 'lift')),
        el('div', { class: 'fx-row' }, hapBtn('Strike soft', 'strike', 0.25), hapBtn('Strike hard', 'strike', 1)),
        el('p', { class: 'fx-note' }, 'Drag for a train of detents, an edge at either end:'), hapRange,
        el('p', { class: 'fx-note' }, 'Every request, and what became of it:'), hapLog),
      el('section', { class: 'fx-sec' }, el('h3', {}, 'Timing health'), timingKV,
        el('p', { class: 'fx-note' }, 'Lit paper redraws the neck every frame while notes glow. If taps feel late, compare tap to sound with it off.'),
        el('div', { class: 'fx-row' }, litBtn)),
      el('section', { class: 'fx-sec' }, el('h3', {}, 'Audio'), audioKV),
      el('section', { class: 'fx-sec' }, el('h3', {}, 'Recent notes'), logBox, el('div', { class: 'fx-row' }, copyBtn, resetBtn)));
    const scrim = el('div', { class: 'fx-scrim', on: { pointerdown: (e) => { if (e.target === scrim) close(); } } }, sheet);
    document.body.append(scrim);
    document.addEventListener('keydown', onKey, true);
    xBtn.focus({ preventScroll: true });

    const kv = (dl, rows) => { dl.replaceChildren(...rows.flatMap(([k, v]) => [el('dt', {}, k), el('dd', {}, v)])); };
    function refresh() {
      const tot = samples.map((s) => s.total);
      const last = samples[samples.length - 1];
      big.textContent = last ? ms(median(tot.slice(-10))) : '–';
      big.className = 'fx-big ' + (last ? (median(tot.slice(-10)) <= TOKENS.audio.acceptMs ? 'fx-ok' : 'fx-warn') : '');
      tapVerdict.textContent = last ? `Median of the last ${Math.min(10, tot.length)} taps: ${verdict(median(tot.slice(-10)))}. Target ${TOKENS.audio.targetMs} ms, acceptable ${TOKENS.audio.acceptMs} ms.` : 'Tap the pad ten times at a relaxed pace, or play the neck: every live note is measured.';
      kv(tapKV, last ? [
        ['Last tap', ms(last.total, 1)], ['Spread (10–90%)', ms(tot.length > 2 ? pct(tot, 0.9) - pct(tot, 0.1) : null, 1)],
        ['Touch to scheduled', ms(median(samples.map((s) => s.input)), 1)], ['Engine margin', ms(median(samples.map((s) => s.margin)), 1)],
        ['Output (reported)', ms(median(samples.map((s) => s.output)), 1)], ['Samples', `${samples.length} (${samples.filter((s) => s.src === 'neck').length} from the neck)`],
      ] : []);
      const fr = [...frames], med = median(fr) || 16.7, dropped = fr.filter((d) => d > med * 1.5).length;
      const late = lateness.map((x) => x.late);
      kv(timingKV, [
        ['Frames', fr.length ? `${(1000 / med).toFixed(0)} fps, ${dropped} dropped of ${fr.length}` : '–'],
        ['Worst frame', fr.length ? ms(Math.max(...fr), 1) : '–'],
        ['Visual cues late by', late.length ? `${ms(median(late), 1)} typical, ${ms(pct(late, 0.9), 1)} at worst 10%` : '–'],
        ['Light offset', `${lightOffset()} ms`], ['Live margin', `${(liveMargin() * 1000).toFixed(0)} ms`],
        ['Lit paper', (window.IntervalLit && window.IntervalLit.label) || '–'],
        // lit-meter v1
        ['Lighting per lit frame', (() => { const m = window.IntervalLitMeter && window.IntervalLitMeter.stats(); return m ? `${ms(m.median, 1)} typical, ${ms(m.p95, 1)} at worst 5% (${m.frames} frames, ${m.mpx.toFixed(2)} Mpx)` : 'play a note to measure'; })()],
      ]);
      const ctxRows = contexts.filter((x) => x.ctx.state !== 'closed').map(({ ctx }) => [label(ctx), `${ctx.state}, ${ctx.sampleRate} Hz, base ${ms((ctx.baseLatency || 0) * 1000, 1)}, output ${ms((ctx.outputLatency || 0) * 1000, 1)}`]);
      kv(audioKV, ctxRows.length ? [['Audio contexts', String(ctxRows.length)], ...ctxRows] : [['Audio', 'not started yet: tap the pad']]);
      if (HP) {
        const lvl = HP.level();
        kv(hapKV, [['Engine', { native: 'app bridge', standard: 'Web Haptics', vibrate: 'vibration motor', tap: 'iPhone tap tick', none: 'none' }[HP.backend()] || HP.backend()],
          ['Setting', lvl === 'light' ? 'Light (taps only)' : lvl === 'off' ? 'Off' : 'On']]);
        const hl = HP.log().slice(-10).reverse();
        hapLog.textContent = hl.length ? hl.map((h) => `${(h.t / 1000).toFixed(2).padStart(8)}s  ${h.kind.padEnd(9)}${h.v == null ? '     ' : ('v' + h.v.toFixed(2)).padEnd(6)} ${h.outcome}${h.detail ? ' · ' + h.detail : ''}`).join('\n') : 'No haptic requests yet.';
      }
      const ev = log.slice(-10).reverse();
      logBox.textContent = ev.length ? ev.map((e) => `${(e.firedAt / 1000).toFixed(2).padStart(8)}s  ${String(e.source).padEnd(9)} ${e.midis.join(',').padEnd(14)} v${(+e.vel).toFixed(2)}  heard ${e.heardAt >= e.firedAt ? '+' : ''}${(e.heardAt - e.firedAt).toFixed(0)} ms`).join('\n') : 'No notes yet.';
    }
    const tick = setInterval(refresh, 500);
    diag = { refresh, close };
    refresh();
  }
  function report() {
    const tot = samples.map((s) => s.total), late = lateness.map((x) => x.late), fr = [...frames];
    return {
      at: new Date().toISOString(), ua: navigator.userAgent, lit: (window.IntervalLit && window.IntervalLit.state) || null, legacyMargin: !!saved.legacyMargin, liveMarginMs: liveMargin() * 1000, lightOffset: lightOffset(), tapOffset: saved.tapOffset ?? null,
      tapToSound: { n: tot.length, median: median(tot), p10: pct(tot, 0.1), p90: pct(tot, 0.9), input: median(samples.map((s) => s.input)), margin: median(samples.map((s) => s.margin)), output: median(samples.map((s) => s.output)) },
      visualLateness: { n: late.length, median: median(late), p90: pct(late, 0.9), max: late.length ? Math.max(...late) : null },
      frames: { n: fr.length, median: median(fr), worst: fr.length ? Math.max(...fr) : null },
      lighting: (window.IntervalLitMeter && window.IntervalLitMeter.stats()) || null, // lit-meter v1
      contexts: contexts.map(({ ctx, hint }) => ({ label: label(ctx), state: ctx.state, sr: ctx.sampleRate, hint, base: ctx.baseLatency, output: ctx.outputLatency })),
      events: log.slice(-20).map((e) => ({ s: e.source, m: e.midis, heard: Math.round(e.heardAt - e.firedAt) })),
    };
  }
  F.diagnostics = { open, report, get samples() { return [...samples]; } };
  F.spine = '1.0';
})();
