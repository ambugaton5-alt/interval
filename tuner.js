/* =====================================================================
   Interval · the tuner (canon: dev/design/TUNER.md)
   Part 1, the core: pitch detection and string matching. Pure functions, no DOM, so Node can test them
   (dev/tests/tuner_core.mjs). Part 2, the sheet, runs only in a browser and loads on first use.
   ===================================================================== */
(function (root) {
  'use strict';

  // ------------------------------------------------------------------ FFT (iterative radix-2, complex, in place)
  const twiddles = new Map();
  function tw(n) {
    let t = twiddles.get(n);
    if (!t) {
      t = { cos: new Float64Array(n / 2), sin: new Float64Array(n / 2), rev: new Uint32Array(n) };
      for (let i = 0; i < n / 2; i++) { t.cos[i] = Math.cos((2 * Math.PI * i) / n); t.sin[i] = Math.sin((2 * Math.PI * i) / n); }
      const bits = Math.log2(n);
      for (let i = 0; i < n; i++) { let r = 0; for (let b = 0; b < bits; b++) r |= ((i >> b) & 1) << (bits - 1 - b); t.rev[i] = r; }
      twiddles.set(n, t);
    }
    return t;
  }
  function fft(re, im, inverse) {
    const n = re.length, t = tw(n);
    for (let i = 0; i < n; i++) {
      const j = t.rev[i];
      if (j > i) { let x = re[i]; re[i] = re[j]; re[j] = x; x = im[i]; im[i] = im[j]; im[j] = x; }
    }
    for (let size = 2; size <= n; size <<= 1) {
      const half = size >> 1, step = n / size;
      for (let start = 0; start < n; start += size) {
        for (let k = 0; k < half; k++) {
          const c = t.cos[k * step], s = inverse ? t.sin[k * step] : -t.sin[k * step];
          const a = start + k, b = a + half;
          const xr = re[b] * c - im[b] * s, xi = re[b] * s + im[b] * c;
          re[b] = re[a] - xr; im[b] = im[a] - xi; re[a] += xr; im[a] += xi;
        }
      }
    }
    if (inverse) for (let i = 0; i < n; i++) { re[i] /= n; im[i] /= n; }
  }
  const pow2 = (n) => 1 << Math.ceil(Math.log2(n));

  // ------------------------------------------------------------------ YIN, by FFT
  // de Cheveigné & Kawahara (2002): difference function, cumulative mean normalisation, absolute threshold,
  // parabolic interpolation. The difference is built from the autocorrelation, computed by FFT, so a 4096-sample
  // frame costs about a millisecond. Returns { f, conf, tau } or null when the frame has no clear period.
  const buffers = new Map();
  function scratch(m) {
    let b = buffers.get(m);
    if (!b) { b = { ar: new Float64Array(m), ai: new Float64Array(m), br: new Float64Array(m), bi: new Float64Array(m) }; buffers.set(m, b); }
    return b;
  }
  const works = new Map();
  function work(N, tauMax) {
    const k = N + ':' + tauMax;
    let w = works.get(k);
    if (!w) { w = { ps: new Float64Array(N + 1), d: new Float64Array(tauMax + 2), cm: new Float64Array(tauMax + 2) }; works.set(k, w); }
    return w;
  }
  function yin(x, sr, { fmin = 60, fmax = 1400, threshold = 0.12 } = {}) {
    const N = x.length;
    const tauMax = Math.min(Math.floor(sr / fmin), Math.floor(N / 2) - 1);
    const tauMin = Math.max(2, Math.floor(sr / fmax));
    const W = N - tauMax;
    if (tauMax <= tauMin + 2 || W < tauMax) return null;
    const S = work(N, tauMax), ps = S.ps;
    for (let i = 0; i < N; i++) ps[i + 1] = ps[i] + x[i] * x[i];
    if (ps[N] / N < 1e-10) return null;
    const M = pow2(N + W), B = scratch(M);
    B.ar.fill(0); B.ai.fill(0); B.br.fill(0); B.bi.fill(0);
    for (let i = 0; i < N; i++) B.ar[i] = x[i];
    for (let i = 0; i < W; i++) B.br[i] = x[i];
    fft(B.ar, B.ai, false); fft(B.br, B.bi, false);
    for (let i = 0; i < M; i++) { // conj(B) * A
      const r = B.br[i] * B.ar[i] + B.bi[i] * B.ai[i], im = B.br[i] * B.ai[i] - B.bi[i] * B.ar[i];
      B.ar[i] = r; B.ai[i] = im;
    }
    fft(B.ar, B.ai, true);
    const d = S.d, cm = S.cm;
    const e0 = ps[W];
    for (let t = 0; t <= tauMax + 1 && t + W <= N; t++) d[t] = Math.max(0, e0 + (ps[t + W] - ps[t]) - 2 * B.ar[t]);
    cm[0] = 1;
    let run = 0;
    for (let t = 1; t <= tauMax + 1; t++) { run += d[t]; cm[t] = run > 0 ? (d[t] * t) / run : 1; }
    // first dip under the threshold, walked down to its bottom
    let tau = -1;
    for (let t = tauMin; t <= tauMax; t++) {
      if (cm[t] < threshold) { while (t + 1 <= tauMax && cm[t + 1] < cm[t]) t++; tau = t; break; }
    }
    if (tau < 0) { // no dip under the threshold: the deepest one, if it is still clearly periodic
      let best = tauMin;
      for (let t = tauMin + 1; t <= tauMax; t++) if (cm[t] < cm[best]) best = t;
      if (cm[best] > 0.35) return null;
      tau = best;
    }
    // octave guard: when the fundamental is weak (a phone microphone under 100 Hz) the dip at half the period can
    // pass the threshold first. A clearly deeper dip at twice the lag is the real period.
    const t2 = 2 * tau;
    if (t2 + 2 <= tauMax) {
      let b2 = t2;
      for (let t = Math.max(tauMin, Math.floor(t2 * 0.97)); t <= Math.min(tauMax, Math.ceil(t2 * 1.03)); t++) if (cm[t] < cm[b2]) b2 = t;
      if (cm[b2] < cm[tau] * 0.55 && cm[tau] > 0.04) tau = b2;
    }
    // parabolic interpolation on the raw difference (sharper minimum than the normalised curve)
    let shift = 0;
    if (tau > 1 && tau < tauMax) {
      const a = d[tau - 1], b = d[tau], c = d[tau + 1], den = a - 2 * b + c;
      if (den > 0) shift = Math.max(-0.5, Math.min(0.5, (0.5 * (a - c)) / den));
    }
    return { f: sr / (tau + shift), conf: Math.max(0, Math.min(1, 1 - cm[tau])), tau: tau + shift };
  }

  // ------------------------------------------------------------------ notes and cents
  const NAMES = ['C', 'C♯', 'D', 'E♭', 'E', 'F', 'F♯', 'G', 'A♭', 'A', 'B♭', 'B'];
  const midiFloat = (f, a4 = 440) => 69 + 12 * Math.log2(f / a4);
  const hz = (midi, a4 = 440) => a4 * Math.pow(2, (midi - 69) / 12);
  const pcName = (m) => NAMES[((Math.round(m) % 12) + 12) % 12];
  const octave = (m) => Math.floor(Math.round(m) / 12) - 1;

  // Which string is this? In Strings mode the tuning is the prior: every string is a candidate at its own pitch
  // and at its 12th-fret harmonic (an octave up, a small penalty so the plain string wins a tie). A locked string
  // keeps both of its candidates only. In Any note mode the target is the nearest semitone.
  function match(mf, strings, { mode = 'strings', lock = null } = {}) {
    if (mode === 'chromatic' || !strings || !strings.length) {
      const t = Math.round(mf);
      return { string: null, midi: t, cents: (mf - t) * 100, harmonic: false };
    }
    const idx = lock != null ? [lock] : strings.map((_, i) => i);
    let best = null;
    for (const i of idx) {
      const m = strings[i];
      for (const h of [0, 12]) {
        const c = (mf - (m + h)) * 100;
        const score = Math.abs(c) + (h ? 80 : 0);
        if (lock != null && h && Math.abs(c) > 60) continue; // a locked string reads its harmonic only when it clearly is one
        if (!best || score < best.score) best = { string: i, midi: m, cents: c, harmonic: !!h, score };
      }
    }
    return best;
  }

  // ------------------------------------------------------------------ the reading: from frames to a steady value
  // Feed one analysis frame at a time. Tracks the noise floor, ignores the sharp attack after each onset, and
  // reports the median of the last steady frames. Hysteresis on "in tune" so the state never flickers.
  function Reader({ inTune = 3, leave = 5, holdMs = 200, attackMs = 70, keep = 5 } = {}) {
    let floor = -70, lastDb = -120, onsetAt = -1e9, hist = [], tunedSince = null, inTuneNow = false, lastVoiced = -1e9, last = null;
    return {
      push(frame, t, { strings, mode, lock, a4 = 440 }) {
        // frame: { rmsDb, est } where est is yin() output or null
        const { rmsDb, est } = frame;
        if (rmsDb - lastDb > 8 && rmsDb > floor + 10) { onsetAt = t; hist = []; }
        lastDb = rmsDb;
        const gate = Math.max(-62, floor + 12);
        const voiced = !!est && rmsDb > gate && est.conf > 0.82;
        if (!voiced) floor = floor + (Math.min(rmsDb, floor + 30) - floor) * (rmsDb < floor ? 0.3 : 0.01);
        if (voiced && t - onsetAt >= attackMs) {
          const mf = midiFloat(est.f, a4);
          const m = match(mf, strings, { mode, lock });
          // a different target than the steady frames are about: start over
          if (hist.length && (hist[hist.length - 1].string !== m.string || hist[hist.length - 1].midi !== m.midi)) hist = [];
          hist.push({ ...m, f: est.f, mf, t });
          if (hist.length > keep) hist.shift();
          lastVoiced = t;
        }
        hist = hist.filter((h) => t - h.t < 400);
        if (!hist.length) { tunedSince = null; inTuneNow = false; last = last && t - lastVoiced < 2000 ? { ...last, live: false } : null; return last; }
        const cs = hist.map((h) => h.cents).sort((a, b) => a - b), mid = cs[cs.length >> 1];
        const h = hist[hist.length - 1];
        const steady = hist.length >= 3;
        const near = Math.abs(mid) <= (inTuneNow ? leave : inTune);
        if (steady && near) { tunedSince = tunedSince ?? t; } else tunedSince = null;
        const was = inTuneNow;
        inTuneNow = tunedSince != null && t - tunedSince >= holdMs ? true : near && inTuneNow;
        last = { live: true, string: h.string, midi: h.midi, cents: mid, harmonic: h.harmonic, f: h.f, mf: h.mf, inTune: inTuneNow, landed: inTuneNow && !was, steady };
        return last;
      },
      reset() { hist = []; tunedSince = null; inTuneNow = false; last = null; },
    };
  }

  const rmsDb = (x) => { let s = 0; for (let i = 0; i < x.length; i++) s += x[i] * x[i]; return 10 * Math.log10(s / x.length + 1e-12); };

  // ------------------------------------------------------------------ the plan: range, decimation, window
  // The audio graph low-passes at `lp` (two biquads, a 4th-order anti-alias filter), and the frame is decimated by
  // `D` before YIN, so a 48 kHz microphone costs a half or a quarter of the work. D keeps the shortest period at 20
  // samples or more, which keeps parabolic interpolation inside half a cent (tuner_core.mjs measures it). The window
  // holds 2.6 of the longest periods.
  function plan(strings, { mode = 'strings', sr = 48000 } = {}) {
    const lo = strings && strings.length ? hz(Math.min(...strings)) : 65, hi = strings && strings.length ? hz(Math.max(...strings)) : 1000;
    const fmin = mode === 'chromatic' ? Math.min(lo * 0.6, 50) : Math.max(18, lo * 0.6);
    const fmax = mode === 'chromatic' ? 1600 : Math.min(1600, hi * 2.3);
    let D = 1;
    while (D < 4 && sr / (D * 2) / fmax >= 20) D *= 2;
    const rate = sr / D, N = pow2(Math.ceil((2.6 * rate) / fmin));
    return { fmin, fmax, D, rate, N: Math.max(512, N), raw: Math.max(512, N) * D, lp: Math.min(0.38 * rate, Math.max(1200, fmax * 3)) };
  }
  function analyze(raw, p) {
    const N = p.N, D = p.D, x = new Float32Array(N), off = raw.length - N * D;
    for (let i = 0; i < N; i++) x[i] = raw[off + i * D];
    return { rmsDb: rmsDb(x), est: yin(x, p.rate, { fmin: p.fmin, fmax: p.fmax }) };
  }
  const Core = { fft, yin, match, Reader, plan, analyze, midiFloat, hz, pcName, octave, rmsDb, NAMES };
  root.IntervalTunerCore = Core;
  if (typeof module !== 'undefined' && module.exports) module.exports = Core;
  if (typeof document === 'undefined') return;

  // ===================================================================== Part 2: the sheet (browser only)
  const STORE = 'interval.tuner.v1';
  const load = () => { try { return JSON.parse(IntervalStore.get(STORE) || '{}') || {}; } catch (e) { return {}; } };
  const prefs = Object.assign({ mode: 'listen', a4: 440, target: 'strings', deviceId: '', deviceLabel: '', channel: 'auto' }, load());
  const save = () => { try { IntervalStore.set(STORE, JSON.stringify(prefs)); } catch (e) {} };
  const H = () => window.IVHost || {};
  const app = () => window.interval || {};
  const haptic = (k, v) => { try { window.IntervalFeel && window.IntervalFeel.haptic && window.IntervalFeel.haptic(k, v); } catch (e) {} };
  const reduced = () => {
    const r = document.querySelector('.iv');
    const m = r && r.dataset.motion;
    return m === 'reduce' || (m !== 'full' && matchMedia('(prefers-reduced-motion: reduce)').matches);
  };
  const el = (tag, attrs, ...kids) => {
    const n = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs || {})) {
      if (v == null || v === false) continue;
      if (k === 'class') n.className = v;
      else if (k === 'text') n.textContent = v;
      else if (k.startsWith('on')) n.addEventListener(k.slice(2), v);
      else n.setAttribute(k, v === true ? '' : v);
    }
    for (const c of kids.flat()) if (c != null && c !== false) n.append(c.nodeType ? c : document.createTextNode(String(c)));
    return n;
  };
  const icon = (name) => {
    try { if (H().icon) return H().icon(name); } catch (e) {}
    const s = el('span', { class: 'iv-ico', 'aria-hidden': 'true' });
    s.innerHTML = (window.IntervalIcons && window.IntervalIcons.app[name]) || '';
    return s;
  };
  const key = (label, attrs = {}, ico) => el('button', Object.assign({ type: 'button', class: 'iv-btn ' + (attrs.kind || '') }, attrs, { kind: null }), ico ? icon(ico) : null, label != null ? el('span', { class: 'iv-btn-t' }, label) : null);
  const seg = (name, value, options, onChange) => {
    const g = el('div', { class: 'iv-seg is-small', role: 'radiogroup', 'aria-label': name });
    const paint = (v) => [...g.children].forEach((b) => { const on = b.dataset.v === String(v); b.setAttribute('aria-checked', String(on)); b.classList.toggle('is-on', on); b.tabIndex = on ? 0 : -1; });
    for (const o of options) g.append(el('button', { type: 'button', role: 'radio', 'data-v': String(o.value), onclick: () => { paint(o.value); onChange(o.value); } }, o.label));
    paint(value);
    g.set = paint;
    return g;
  };

  // ------------------------------------------------------------------ names
  const SUP = (m) => ({ name: Core.pcName(m), oct: Core.octave(m) });
  const noteText = (m) => Core.pcName(m) + Core.octave(m);
  const centsWord = (c) => { const a = Math.round(Math.abs(c)); return a === 0 ? 'on the note' : `${a} ${a === 1 ? 'cent' : 'cents'} ${c < 0 ? 'flat' : 'sharp'}`; };
  // device labels arrive as "Default - MiniFuse 2 (1c75:0288)"; keep the name
  const cleanLabel = (s) => (s || '').replace(/^(Default|Communications)\s*-\s*/i, '').replace(/\s*\([0-9a-f]{4}:[0-9a-f]{4}\)\s*$/i, '').trim();
  const INTERFACE = /minifuse|arturia|scarlett|focusrite|clarett|audient|\bevo\b|\bid\d+\b|motu|\bm[24]\b|steinberg|\bur\d|presonus|audiobox|studio ?\d|\bumc|behringer|\bssl\b|apollo|universal audio|\bvolt\b|irig|line ?6|helix|pod go|katana|zoom|tascam|roland|rubix|komplete audio|mackie|onyx|\bag0\d|apogee|duet|quartet|interface|usb audio codec/i;
  const NOT_INTERFACE = /built-?in|macbook|imac|iphone|ipad|airpods|headset|hands-?free|webcam|camera|array|realtek|default/i;
  const looksLikeInterface = (label) => INTERFACE.test(label) && !NOT_INTERFACE.test(cleanLabel(label));

  // ------------------------------------------------------------------ state
  const S = {
    built: false, open: false, dlg: null, ui: {},
    inst: null, strings: [], names: [], tuned: new Set(), tunedFor: '', lock: null,
    mic: 'off',            // off | starting | live | paused | blocked | denied | nomic | busy | unsupported | error
    audio: null,           // { ctx, stream, src, split, chain, an, lvls, nch, ch, own }
    plan: null, reader: Core.Reader(), raw: null, lastAt: 0, reading: null,
    ptr: { x: 0.5, v: 0, live: false, seated: false }, raf: 0, ring: 0, ringIdx: 0, devices: [], note: '',
    lastSay: '', lastSayAt: 0, peak: [], lvlDb: [],
  };

  // ------------------------------------------------------------------ the instrument in the player's hands
  function readInstrument() {
    let cur = null;
    try { cur = window.IntervalInstruments.current(); } catch (e) {}
    if (!cur) return;
    S.inst = cur;
    S.strings = cur.open.slice();
    const notes = cur.tuning && cur.tuning.notes;
    S.names = S.strings.map((m, i) => (notes && notes[i] && !cur.starts[i] ? notes[i] : noteText(m)));
    const id = cur.tuning.id;
    if (S.tunedFor !== id) { S.tuned = new Set(); S.tunedFor = id; S.lock = null; S.ringIdx = 0; }
    if (S.lock != null && S.lock >= S.strings.length) S.lock = null;
    S.plan = null;
  }
  const strNum = (i) => S.strings.length - i;
  const M = () => (S.forcedEar ? 'ear' : prefs.mode);
  const nextUntuned = (from) => {
    for (let k = 1; k <= S.strings.length; k++) { const i = (from + k) % S.strings.length; if (!S.tuned.has(i)) return i; }
    return null;
  };

  // ------------------------------------------------------------------ microphone and audio interfaces
  function constraints(id) {
    return { audio: { deviceId: id ? { exact: id } : undefined, echoCancellation: false, noiseSuppression: false, autoGainControl: false, channelCount: { ideal: 2 } } };
  }
  function bandContext() {
    try { window.IntervalBand && window.IntervalBand.unlock(); const c = window.IntervalBand && window.IntervalBand.transport && window.IntervalBand.transport.ctx; if (c) return { ctx: c, own: false }; } catch (e) {}
    const K = window.AudioContext || window.webkitAudioContext;
    return K ? { ctx: new K({ latencyHint: 'interactive' }), own: true } : null;
  }
  async function listDevices() {
    try {
      const all = await navigator.mediaDevices.enumerateDevices();
      S.devices = all.filter((d) => d.kind === 'audioinput' && d.deviceId !== 'communications');
    } catch (e) { S.devices = []; }
    return S.devices;
  }
  async function start(deviceId) {
    if (S.mic === 'starting') return;
    const my = (S.gen = (S.gen || 0) + 1);
    // in a lesson the figures and the band share the page: the microphone would hear them and call them in tune
    if (S.inline) try { app().audio && app().audio.stopAll && app().audio.stopAll(); } catch (e) {}
    stopAudio(true);
    const md = navigator.mediaDevices;
    if (!md || !md.getUserMedia) return setMic('unsupported');
    try { if (document.featurePolicy && document.featurePolicy.allowsFeature && !document.featurePolicy.allowsFeature('microphone')) return setMic('blocked'); } catch (e) {}
    setMic('starting');
    const want = deviceId !== undefined ? deviceId : prefs.deviceId;
    let stream;
    try {
      stream = await md.getUserMedia(constraints(want));
    } catch (e) {
      if (my !== S.gen || !S.open) return;
      if (want && (e.name === 'OverconstrainedError' || e.name === 'NotFoundError')) { // the saved interface is unplugged
        S.note = `${prefs.deviceLabel || 'The saved input'} isn't connected, so Interval is using the default input.`;
        S.mic = 'off';
        return start('');
      }
      const inFrame = (() => { try { return window.self !== window.top; } catch (x) { return true; } })();
      return setMic(e.name === 'NotAllowedError' || e.name === 'SecurityError' ? (inFrame ? 'blocked' : 'denied') : e.name === 'NotFoundError' ? 'nomic' : e.name === 'NotReadableError' ? 'busy' : 'error');
    }
    if (my !== S.gen || !S.open) { stream.getTracks().forEach((t) => t.stop()); return; }
    const B = bandContext();
    if (!B) { stream.getTracks().forEach((t) => t.stop()); return setMic('unsupported'); }
    const { ctx } = B;
    try { if (ctx.state !== 'running') await ctx.resume(); } catch (e) {}
    if (my !== S.gen || !S.open) { stream.getTracks().forEach((t) => t.stop()); if (B.own) try { ctx.close(); } catch (e) {} return; }
    const track = stream.getAudioTracks()[0];
    const set = (track && track.getSettings && track.getSettings()) || {};
    const src = ctx.createMediaStreamSource(stream);
    const nch = Math.max(1, Math.min(8, set.channelCount || src.channelCount || 1));
    const split = ctx.createChannelSplitter(nch);
    src.connect(split);
    const lvls = [];
    for (let c = 0; c < nch; c++) { const a = ctx.createAnalyser(); a.fftSize = 1024; split.connect(a, c); lvls.push(a); }
    S.audio = { ctx, own: B.own, stream, src, split, lvls, nch, ch: 0, chain: null, an: null, sr: ctx.sampleRate, deviceId: set.deviceId || want || '' };
    S.lvlDb = new Array(nch).fill(-120); S.peak = new Array(nch).fill(0);
    track && track.addEventListener('ended', () => { if (S.open && S.mic === 'live') start(''); });
    buildChain();
    pickChannel(true);
    setMic('live');
    // labels are only visible once access is granted: name the input, and prefer an audio interface the first time
    const devs = await listDevices();
    if (my !== S.gen || !S.open || !S.audio) return;
    const cur = devs.find((d) => d.deviceId === S.audio.deviceId) || devs.find((d) => d.deviceId === 'default') || devs[0];
    if (!prefs.deviceId) {
      const iface = devs.find((d) => looksLikeInterface(d.label));
      if (iface && (!cur || iface.deviceId !== cur.deviceId) && iface.groupId !== (cur && cur.groupId)) {
        prefs.deviceId = iface.deviceId; prefs.deviceLabel = cleanLabel(iface.label); save();
        S.note = `Using ${prefs.deviceLabel}. Plug your instrument into an instrument input.`;
        return start(iface.deviceId);
      }
    }
    S.audio.label = cleanLabel(cur ? cur.label : '') || 'Microphone';
    renderInput();
  }
  function buildChain() {
    const A = S.audio;
    if (!A) return;
    if (!S.plan) S.plan = Core.plan(S.strings, { mode: prefs.target, sr: A.sr });
    const P = S.plan;
    try { A.chain && A.chain.forEach((n) => n.disconnect()); } catch (e) {}
    const hp = A.ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = Math.max(15, P.fmin * 0.5); hp.Q.value = 0.707;
    const lp1 = A.ctx.createBiquadFilter(); lp1.type = 'lowpass'; lp1.frequency.value = P.lp; lp1.Q.value = 0.707;
    const lp2 = A.ctx.createBiquadFilter(); lp2.type = 'lowpass'; lp2.frequency.value = P.lp; lp2.Q.value = 0.707;
    const an = A.ctx.createAnalyser(); an.fftSize = Math.min(32768, P.raw); an.smoothingTimeConstant = 0;
    hp.connect(lp1).connect(lp2).connect(an);
    A.chain = [hp, lp1, lp2, an]; A.an = an;
    S.raw = new Float32Array(an.fftSize);
    try { A.split.connect(hp, A.ch); } catch (e) {}
    S.reader.reset();
  }
  // which input the guitar is on: the one the player chose, or (Auto) the loudest, with 8 dB of hysteresis
  function pickChannel(force) {
    const A = S.audio;
    if (!A) return;
    let want = A.ch;
    if (prefs.channel !== 'auto' && +prefs.channel < A.nch) want = +prefs.channel;
    else if (A.nch > 1) {
      let best = A.ch;
      for (let c = 0; c < A.nch; c++) if (S.lvlDb[c] > S.lvlDb[best] + 8 && S.lvlDb[c] > -60) best = c;
      want = best;
    } else want = 0;
    if (want === A.ch && !force) return;
    try { A.split.disconnect(A.chain[0]); } catch (e) {}
    A.ch = want;
    try { A.split.connect(A.chain[0], want); } catch (e) {}
    S.reader.reset();
    renderInput();
  }
  function stopAudio(keepGen) {
    if (!keepGen) S.gen = (S.gen || 0) + 1;
    const A = S.audio;
    S.audio = null;
    if (!A) return;
    try { A.stream.getTracks().forEach((t) => t.stop()); } catch (e) {}
    try { A.src.disconnect(); A.split.disconnect(); A.chain && A.chain.forEach((n) => n.disconnect()); A.lvls.forEach((n) => n.disconnect()); } catch (e) {}
    if (A.own) try { A.ctx.close(); } catch (e) {}
    S.reader.reset(); S.reading = null;
  }
  function setMic(state) {
    S.mic = state;
    if (state === 'blocked' || state === 'unsupported') { S.forcedEar = true; renderStrings(); }
    render(); renderInput();
  }

  // ------------------------------------------------------------------ reference notes (By ear)
  function ring(i, { quiet } = {}) {
    const m = S.strings[i];
    if (m == null) return;
    S.ringIdx = i;
    try { app().audio && app().audio.audition([m], { src: 'tuner', a4: prefs.a4 }); } catch (e) {}
    const k = S.ui.keys && S.ui.keys[i];
    if (k) { k.classList.add('is-ringing'); clearTimeout(k._t); k._t = setTimeout(() => k.classList.remove('is-ringing'), 1500); }
    if (!quiet) render();
  }
  function keepRinging(on) {
    clearInterval(S.ring); S.ring = 0;
    if (S.ui.keep) S.ui.keep.setAttribute('aria-pressed', String(!!on));
    if (on) { ring(S.ringIdx); S.ring = setInterval(() => S.open && M() === 'ear' ? ring(S.ringIdx, { quiet: true }) : keepRinging(false), 2600); }
  }
  const soundOff = () => { try { return app().context && app().context.prefs && app().context.prefs().sound === false; } catch (e) { return false; } };

  // ------------------------------------------------------------------ the meter (Folio cents vernier & seated stone)
  // position = pitch: flat left, sharp right; the scale opens out near the centre, where precision matters
  const pos = (c) => { const a = Math.min(Math.abs(c), 50) / 50; return 0.5 + 0.5 * Math.sign(c) * Math.pow(a, 0.7); };
  function markPath(shape, M) {
    if (window.IntervalMarks?.path) return window.IntervalMarks.path(shape, M);
    const f = (n) => n.toFixed(2);
    if (shape === 'diamond') { const r = M * 0.95; return `M0,${f(-r)}L${f(r)},0L0,${f(r)}L${f(-r)},0Z`; }
    if (shape === 'square') { const a = M * 0.85; return `M${f(-a)},${f(-a)}H${f(a)}V${f(a)}H${f(-a)}Z`; }
    if (shape === 'hex') {
      let d = '';
      for (let i = 0; i < 6; i++) { const a = (i * Math.PI) / 3; d += (i ? 'L' : 'M') + f(M * 0.95 * Math.cos(a)) + ',' + f(M * 0.95 * Math.sin(a)); }
      return d + 'Z';
    }
    return `M${f(-M)},0 A${f(M)},${f(M)} 0 1,0 ${f(M)},0 A${f(M)},${f(M)} 0 1,0 ${f(-M)},0 Z`;
  }
  function buildScale() {
    const NS = 'http://www.w3.org/2000/svg', sv = (tag, attrs) => { const n = document.createElementNS(NS, tag); for (const [k, v] of Object.entries(attrs || {})) n.setAttribute(k, v); return n; };
    const xOf = (p) => 24 + p * 312;
    const links = sv('g', { class: 'udf-l-links' });
    const annos = sv('g', { class: 'udf-l-annos' });
    const notes = sv('g', { class: 'udf-l-notes' });
    links.append(sv('line', { x1: 24, y1: 50, x2: 336, y2: 50 }));
    const cl = xOf(pos(-5)), cr = xOf(pos(5));
    links.append(sv('path', { class: 'is-cradle', d: `M${cl.toFixed(1)},32 H${cr.toFixed(1)} M${cl.toFixed(1)},68 H${cr.toFixed(1)}` }));
    for (let c = -50; c <= 50; c += 5) {
      const x = xOf(pos(c)), major = c === 0 || Math.abs(c) === 10 || Math.abs(c) === 25 || Math.abs(c) === 50;
      links.append(sv('line', { class: c === 0 ? 'is-heavy' : major ? '' : 'is-sub', x1: x.toFixed(1), x2: x.toFixed(1), y1: c === 0 ? 28 : major ? 34 : 42, y2: c === 0 ? 72 : major ? 66 : 58 }));
    }
    const sweep = sv('line', { class: 'is-ink-sweep', x1: 180, y1: 50, x2: 180, y2: 50 });
    links.append(sweep);
    for (const c of [-50, -25, -10, 0, 10, 25, 50]) {
      const t = sv('text', { x: xOf(pos(c)).toFixed(1), y: 82, 'font-size': 10, 'text-anchor': 'middle' });
      t.textContent = c === 0 ? '0' : (c > 0 ? '+' + c : '−' + -c);
      annos.append(t);
    }
    const fl = sv('text', { x: 10, y: 54, 'font-size': 15, 'text-anchor': 'middle' }); fl.textContent = '♭';
    const sh = sv('text', { x: 350, y: 54, 'font-size': 15, 'text-anchor': 'middle' }); sh.textContent = '♯';
    annos.append(fl, sh);
    const stone = sv('g', { class: 'udf-n k-note', 'data-id': 'visit:tuner-stone', transform: 'translate(180,50)' });
    stone.__n = { kind: 'note', shape: 'circle' };
    const stoneShape = sv('path', { class: 'udf-n-shape', d: markPath('circle', 13), 'data-radius': 13 });
    const stoneLab = sv('text', { class: 'udf-n-label', 'font-size': 10, y: 3.5, 'text-anchor': 'middle' });
    stone.append(stoneShape, stoneLab);
    notes.append(stone);
    const svg = sv('svg', { class: 'udf-neck', viewBox: '0 0 360 88', 'aria-hidden': 'true' });
    svg.append(links, annos, notes);
    const board = el('div', { class: 'udf-board iv-diagram-sheet ivtn-folio-board', 'data-diagram': 'tuner' },
      el('div', { class: 'udf-scroller' }, svg));
    return { board, sweep, stone, stoneShape, stoneLab, xOf };
  }

  // ------------------------------------------------------------------ build
  function build() {
    const root = document.querySelector('.iv') || document.body;
    injectCss();
    const close = key(null, { kind: 'is-quiet', title: 'Close', 'aria-label': 'Close tuner', onclick: () => S.dlg.close() }, 'close');
    const u = S.ui;
    u.tuningKey = key('', { kind: 'ivtn-tuning', 'aria-expanded': 'false', 'aria-controls': 'ivtn-tunings', onclick: () => toggleTunings() }, null);
    u.tuningKey.append(icon('down'));
    u.mode = seg('Tuner mode', prefs.mode, [{ value: 'listen', label: 'Listen' }, { value: 'ear', label: 'By ear' }], (v) => setMode(v));
    u.tunings = el('div', { class: 'ivtn-tunings', id: 'ivtn-tunings', hidden: true });
    u.notice = el('p', { class: 'ivtn-notice', role: 'status', hidden: true });
    u.over = el('p', { class: 'ivtn-over' });
    u.name = el('span', { class: 'ivtn-name' });
    u.oct = el('span', { class: 'ivtn-oct' });
    u.big = el('div', { class: 'ivtn-big', 'aria-hidden': 'true' }, u.name, u.oct);
    u.cap = el('p', { class: 'ivtn-cap' });
    const meterRig = buildScale();
    u.meterBoard = meterRig.board;
    u.ptr = meterRig.stone;
    u.ptrShape = meterRig.stoneShape;
    u.ptrLab = meterRig.stoneLab;
    u.ptrSweep = meterRig.sweep;
    u.xOf = meterRig.xOf;
    u.meter = el('div', { class: 'ivtn-meter', role: 'meter', 'aria-label': 'Tuning, in cents', 'aria-valuemin': '-50', 'aria-valuemax': '50', 'aria-valuenow': '0' }, meterRig.board);
    u.play = key('Play', { kind: 'ivtn-play', onclick: () => ring(S.ringIdx) }, 'play');
    u.prev = key(null, { title: 'Previous string', 'aria-label': 'Previous string', 'data-k': 'tuner-str-prev', onclick: () => ring((S.ringIdx + S.strings.length - 1) % S.strings.length) }, 'prev');
    u.next = key(null, { title: 'Next string', 'aria-label': 'Next string', 'data-k': 'tuner-str-next', onclick: () => ring((S.ringIdx + 1) % S.strings.length) }, 'next');
    u.keep = key('Keep ringing', { kind: 'ivtn-keep', 'aria-pressed': 'false', title: 'Play the note again every few seconds while you turn the peg', onclick: () => keepRinging(!S.ring) }, 'loop');
    u.ref = el('div', { class: 'ivtn-ref' }, el('div', { class: 'ivtn-ref-row' }, u.prev, u.play, u.next), u.keep);
    u.start = key('Start listening', { kind: 'is-primary ivtn-start', onclick: () => start() }, 'ear');
    u.say = el('p', { class: 'ivtn-say', 'aria-live': 'polite' });
    u.det = el('p', { class: 'ivtn-det' });
    u.read = el('section', { class: 'ivtn-read', 'aria-label': 'Reading' }, u.over, u.big, u.cap, u.meter, u.ref, u.start, u.say, u.det);
    u.strs = el('div', { class: 'ivtn-strings', role: 'group', 'aria-label': 'Strings', onkeydown: (e) => {
      const ks = [...u.strs.querySelectorAll('button')], i = ks.indexOf(document.activeElement);
      if (i < 0 || !/Arrow(Left|Right)/.test(e.key)) return;
      e.preventDefault(); ks[(i + (e.key === 'ArrowRight' ? 1 : ks.length - 1)) % ks.length].focus();
    } });
    // input: device, its inputs, levels (Listen only)
    u.devKey = key('', { kind: 'ivtn-dev', 'aria-expanded': 'false', 'aria-controls': 'ivtn-devs', onclick: () => toggleDevices() });
    u.devs = el('div', { class: 'ivtn-devs', id: 'ivtn-devs', hidden: true });
    u.chans = el('div', { class: 'ivtn-chans' });
    u.lvl = el('div', { class: 'ivtn-lvls', 'aria-hidden': 'true' });
    u.inNote = el('p', { class: 'ivtn-innote' });
    u.input = el('section', { class: 'ivtn-input', 'aria-label': 'Input' }, el('div', { class: 'ivtn-row' }, el('span', { class: 'ivtn-label' }, 'Input'), u.devKey), u.devs, el('div', { class: 'ivtn-row' }, u.chans, u.lvl), u.inNote);
    // options
    u.a4v = el('output', { class: 'ivtn-a4v' });
    const step = (d) => {
      const v = Math.max(430, Math.min(450, prefs.a4 + d));
      if (v === prefs.a4) return;
      prefs.a4 = v; save(); S.reader.reset(); renderOptions(); render(); // the detent is haptics.js's: data-k ends in -prev / -next
    };
    u.a4 = el('div', { class: 'ivtn-a4', role: 'group', 'aria-label': 'Reference pitch' }, key(null, { title: 'Lower A4', 'aria-label': 'Lower A4', 'data-k': 'tuner-a4-prev', onclick: () => step(-1) }, 'minus'), u.a4v, key(null, { title: 'Raise A4', 'aria-label': 'Raise A4', 'data-k': 'tuner-a4-next', onclick: () => step(1) }, 'plus'));
    u.target = seg('Notes to tune to', prefs.target, [{ value: 'strings', label: 'Strings' }, { value: 'chromatic', label: 'Any note' }], (v) => { prefs.target = v; save(); S.plan = null; S.lock = null; if (S.audio) buildChain(); render(); renderStrings(); });
    u.a4note = el('p', { class: 'ivtn-small' });
    const more = el('details', { class: 'ivtn-more' }, el('summary', {}, 'Options', icon('down')),
      el('div', { class: 'ivtn-row' }, el('span', { class: 'ivtn-label' }, 'A4'), u.a4),
      u.a4note,
      el('div', { class: 'ivtn-row' }, el('span', { class: 'ivtn-label' }, 'Tune to'), u.target));
    const tips = el('details', { class: 'ivtn-more' }, el('summary', {}, 'How to tune well', icon('down')),
      el('ol', { class: 'ivtn-tips' },
        el('li', {}, el('strong', {}, 'Tune up to the note. '), 'If you are sharp, loosen past it and come back up: the string holds its pitch better.'),
        el('li', {}, el('strong', {}, 'Read the ring, not the pluck. '), 'Every string starts a little sharp. Pluck gently and watch once it settles.'),
        el('li', {}, el('strong', {}, 'Turn while it rings. '), 'If the note moves the wrong way, turn the other way. That works on every headstock.'),
        el('li', {}, el('strong', {}, 'Low strings on a phone: '), 'touch the string lightly over the 12th fret as you pluck (a harmonic). The tuner knows it is the same string, and a phone hears it far better.'),
        el('li', {}, el('strong', {}, 'With an audio interface: '), 'plug into an instrument (Hi-Z) input, set its gain so the level reaches about halfway, and pick the input above.')));
    u.body = el('div', { class: 'iv-sheet-body ivtn-body' },
      el('div', { class: 'ivtn-top' }, u.tuningKey, u.mode), u.tunings, u.notice, u.read, u.strs, u.input, more, tips);
    S.dlg = el('dialog', { class: 'iv-sheet ivtn', 'data-sheet': 'tuner', 'aria-labelledby': 'ivtn-t' },
      el('div', { class: 'iv-sheet-in' }, el('header', { class: 'iv-sheet-head' }, el('h2', { id: 'ivtn-t' }, 'Tuner'), close), u.body));
    S.dlg.addEventListener('click', (e) => e.target === S.dlg && S.dlg.close());
    S.dlg.addEventListener('close', onClose);
    root.append(S.dlg);
    try { app().context && app().context.subscribe((e) => { if (e && /context/.test(e.kind)) { readInstrument(); if (S.audio) buildChain(); renderAll(); } }); } catch (e) {}
    navigator.mediaDevices && navigator.mediaDevices.addEventListener && navigator.mediaDevices.addEventListener('devicechange', async () => {
      if (!S.open) return;
      const devs = await listDevices();
      if (S.audio && S.audio.deviceId && S.audio.deviceId !== 'default' && !devs.some((d) => d.deviceId === S.audio.deviceId)) {
        S.note = `${S.audio.label || 'The input'} was unplugged, so Interval switched to the default input.`;
        return start('');
      }
      if (S.mic === 'live' && !prefs.deviceId && devs.some((d) => looksLikeInterface(d.label))) {
        const iface = devs.find((d) => looksLikeInterface(d.label));
        prefs.deviceId = iface.deviceId; prefs.deviceLabel = cleanLabel(iface.label); save();
        S.note = `${prefs.deviceLabel} connected. Plug your instrument into an instrument input.`;
        return start(iface.deviceId);
      }
      renderInput();
    });
    document.addEventListener('visibilitychange', () => {
      if (!S.open) return;
      if (document.hidden) { if (S.mic === 'live') { stopAudio(); S.mic = 'paused'; } keepRinging(false); }
      else if (S.mic === 'paused' && M() === 'listen') start();
    });
    S.built = true;
  }

  // ------------------------------------------------------------------ menus
  function toggleTunings(force) {
    const u = S.ui, show = force != null ? force : u.tunings.hidden;
    u.tunings.hidden = !show; u.tuningKey.setAttribute('aria-expanded', String(show));
    if (!show) return;
    u.tunings.replaceChildren();
    const I = window.IntervalInstruments, inst = S.inst && S.inst.instrument;
    if (!I || !inst) return;
    for (const id of inst.tunings) {
      const t = I.tuning(id); if (!t) continue;
      const on = S.inst.tuning.id === id;
      const letters = t.notes.map((n) => n.replace(/-?\d+$/, '')).join(' ');
      u.tunings.append(key(null, { kind: 'ivtn-tun' + (on ? ' is-on' : ''), 'aria-current': on ? 'true' : null, onclick: () => {
        try { app().context.set({ instrument: inst.id, tuning: id }, { why: 'tuner' }); } catch (e) {}
        toggleTunings(false); u.tuningKey.focus();
      } }));
      const b = u.tunings.lastChild;
      b.append(el('span', { class: 'ivtn-tun-n' }, t.name), el('span', { class: 'ivtn-tun-l' }, letters));
    }
    u.tunings.append(key('Another instrument…', { kind: 'is-link ivtn-other', onclick: () => {
      try { app().api.openContext({ expand: 'inst' }); } catch (e) {}
    } }));
  }
  function toggleDevices(force) {
    const u = S.ui, show = force != null ? force : u.devs.hidden;
    u.devs.hidden = !show; u.devKey.setAttribute('aria-expanded', String(show));
    if (!show) return;
    u.devs.replaceChildren();
    const cur = S.audio && S.audio.deviceId;
    const list = S.devices.filter((d) => d.deviceId !== 'default' || S.devices.length === 1);
    if (!list.length) u.devs.append(el('p', { class: 'ivtn-small' }, 'No inputs found. Connect a microphone or an audio interface.'));
    for (const d of list) {
      const on = d.deviceId === cur;
      u.devs.append(key(cleanLabel(d.label) || 'Input', { kind: 'ivtn-devopt' + (on ? ' is-on' : ''), 'aria-current': on ? 'true' : null, onclick: () => {
        prefs.deviceId = d.deviceId; prefs.deviceLabel = cleanLabel(d.label); prefs.channel = 'auto'; save();
        toggleDevices(false); S.note = ''; start(d.deviceId);
      } }, looksLikeInterface(d.label) ? 'fretboard' : 'ear'));
    }
  }

  // ------------------------------------------------------------------ render
  function renderAll() { render(); renderStrings(); renderInput(); renderOptions(); }
  function renderOptions() {
    const u = S.ui;
    u.a4v.textContent = prefs.a4 + ' Hz';
    u.a4note.textContent = prefs.a4 === 440 ? 'Concert pitch. Change it only to match a piano or a recording tuned elsewhere.' : 'Listen and By ear both tune to A4 = ' + prefs.a4 + ' Hz.';
    u.target.set(prefs.target);
  }
  function renderStrings() {
    const u = S.ui;
    u.strs.replaceChildren();
    u.keys = [];
    const listen = M() === 'listen', chrom = prefs.target === 'chromatic' && listen;
    u.strs.hidden = chrom;
    S.strings.forEach((m, i) => {
      const name = S.names[i], letter = name.replace(/-?\d+$/, ''), on = listen ? S.lock === i : S.ringIdx === i;
      const b = key(null, {
        kind: 'ivtn-key' + (on ? ' is-target' : '') + (S.tuned.has(i) ? ' is-tuned' : ''),
        'aria-label': `String ${strNum(i)}, ${name}` + (S.tuned.has(i) ? ', in tune' : '') + (on ? (listen ? ', target' : ', playing') : ''),
        'aria-current': on ? 'true' : null,
        onclick: () => {
          if (M() === 'ear') { ring(i); renderStrings(); return; }
          S.lock = S.lock === i ? null : i; S.reader.reset(); renderStrings(); render();
        },
      });
      b.append(el('span', { class: 'ivtn-key-l' }, letter), el('span', { class: 'ivtn-key-o' }, String(Core.octave(m))));
      if (S.tuned.has(i)) b.append(el('span', { class: 'ivtn-tick', 'aria-hidden': 'true' }, icon('check')));
      u.keys.push(b);
      u.strs.append(el('div', { class: 'ivtn-s' }, el('span', { class: 'ivtn-snum', 'aria-hidden': 'true' }, String(strNum(i))), b));
    });
    if (listen) {
      const auto = key('Auto', { kind: 'ivtn-auto' + (S.lock == null ? ' is-target' : ''), 'aria-current': S.lock == null ? 'true' : null, title: 'Find the string by ear', onclick: () => { S.lock = null; S.reader.reset(); renderStrings(); render(); } });
      u.strs.append(el('div', { class: 'ivtn-s ivtn-s-auto' }, el('span', { class: 'ivtn-snum', 'aria-hidden': 'true' }, ' '), auto));
    }
  }
  function renderInput() {
    const u = S.ui;
    if (!u.input) return;
    const listen = M() === 'listen';
    u.input.hidden = !listen || !(S.mic === 'live' || S.mic === 'starting');
    const A = S.audio;
    u.devKey.querySelector('.iv-btn-t') ? (u.devKey.querySelector('.iv-btn-t').textContent = (A && A.label) || (S.mic === 'starting' ? 'Starting…' : 'Microphone')) : u.devKey.append(el('span', { class: 'iv-btn-t' }, (A && A.label) || 'Microphone'));
    if (!u.devKey.querySelector('.iv-ico')) u.devKey.append(icon('down'));
    u.chans.replaceChildren();
    u.lvl.replaceChildren();
    const n = A ? A.nch : 1;
    if (A && n > 1) {
      const opts = [{ value: 'auto', label: 'Auto' }].concat(Array.from({ length: n }, (_, c) => ({ value: String(c), label: 'In ' + (c + 1) })));
      u.chans.append(seg('Which input', String(prefs.channel), opts, (v) => { prefs.channel = v; save(); pickChannel(true); }));
    }
    for (let c = 0; c < n; c++) u.lvl.append(el('div', { class: 'ivtn-lvl' + (A && A.ch === c ? ' is-on' : '') }, n > 1 ? el('span', { class: 'ivtn-lvl-n' }, String(c + 1)) : null, el('div', { class: 'ivtn-lvl-w' }, el('i', {}))));
    u.inNote.textContent = S.note || (A && n > 1 && prefs.channel === 'auto' ? `Listening to input ${A.ch + 1}, the one with your instrument.` : '');
  }

  const say = (big, small) => {
    const u = S.ui;
    if (u.say.textContent !== big) u.say.textContent = big;
    if (u.det.textContent !== small) u.det.textContent = small || '';
  };
  function render() {
    const u = S.ui;
    if (!u.read) return;
    const listen = M() === 'listen', chrom = listen && prefs.target === 'chromatic';
    const inst = S.inst;
    u.tuningKey.querySelector('.iv-btn-t') || u.tuningKey.prepend(el('span', { class: 'iv-btn-t' }));
    u.tuningKey.querySelector('.iv-btn-t').textContent = inst ? `${inst.instrument.short || inst.instrument.name} · ${inst.tuning.name}` : 'Tuning';
    u.mode.set(M());
    u.body.dataset.mode = M();
    // the notice: why Listen is not listening
    const why = {
      blocked: 'The microphone isn’t available here: Interval is running inside another page, which doesn’t pass the microphone (or an audio interface) through. Tune by ear for now; Listen works when Interval runs as its own web app.',
      denied: 'Microphone access was declined. To use Listen, allow the microphone for this site in your browser’s settings, then tap Start listening.',
      nomic: 'No microphone or audio interface was found. Connect one, then tap Start listening.',
      busy: 'Another app is using the microphone or interface. Close it, then tap Start listening.',
      unsupported: 'This browser can’t listen to a microphone. Tune by ear instead.',
      error: 'The microphone didn’t start. Tap Start listening to try again.',
    }[S.mic];
    u.notice.hidden = !(why && (listen || S.forcedEar));
    if (why) u.notice.textContent = why;
    const live = listen && S.mic === 'live';
    u.meter.hidden = !listen;
    u.ref.hidden = listen;
    u.start.hidden = !(listen && /off|paused|denied|nomic|busy|error/.test(S.mic));
    const r = live ? S.reading : null;
    u.read.classList.toggle('has-reading', !!(r && r.live));
    // target and big note
    let target = null, idx = null;
    if (!listen) idx = S.ringIdx;
    else if (r && !chrom) idx = r.string;
    else if (S.lock != null) idx = S.lock;
    if (idx != null && S.strings[idx] != null) target = S.strings[idx];
    if (chrom && r) target = r.midi;
    const hint = idx == null && !chrom ? nextUntuned(-1) : null;
    const shown = target != null ? target : hint != null ? S.strings[hint] : null;
    u.big.classList.toggle('is-quiet', target == null || (listen && !(r && r.live)));
    if (shown != null) { const n = SUP(shown); u.name.textContent = n.name; u.oct.textContent = n.oct; }
    else { u.name.textContent = '–'; u.oct.textContent = ''; }
    const targetName = chrom ? 'Any note' : idx != null ? `String ${strNum(idx)}${r && r.harmonic ? ' · 12th-fret harmonic' : ''}` : 'Auto · any string';
    u.over.textContent = `${targetName} · A4 = ${prefs.a4} Hz`;
    // the readout
    if (!listen) {
      u.cap.textContent = `${Core.hz(S.strings[S.ringIdx] || 69, prefs.a4).toFixed(1)} Hz`;
      u.play.querySelector('.iv-btn-t').textContent = 'Play ' + (S.names[S.ringIdx] || '');
      say('Play your string with it', soundOff() ? 'Sound is off in Settings, so the reference note is silent.' : 'Turn the peg slowly. The wobble between the two notes slows as they meet; when it stops, move on.');
      return;
    }
    if (!live) {
      u.cap.textContent = '';
      setPtr(null);
      if (S.mic === 'starting') say('Starting…', 'Allow the microphone if your browser asks.');
      else if (S.mic === 'paused') say('Paused', 'Listening stops while Interval is in the background.');
      else say('', '');
      return;
    }
    if (!r) {
      u.cap.textContent = '';
      setPtr(null);
      const low = S.strings.length && Core.hz(Math.min(...S.strings)) < 90;
      say(S.lock != null ? `Pluck string ${strNum(S.lock)}` : 'Pluck a string', low && S.audio && !looksLikeInterface(S.audio.label || '') ? 'Low strings: a 12th-fret harmonic reads more steadily on a phone.' : '');
      return;
    }
    const c = r.cents, a = Math.abs(c), now = performance.now();
    u.meter.setAttribute('aria-valuenow', String(Math.round(Math.max(-50, Math.min(50, c)))));
    u.meter.setAttribute('aria-valuetext', centsWord(c));
    setPtr(c, r.live, r.inTune);
    if (now - (u._capAt || 0) > 90 || !r.live) {
      u._capAt = now;
      const semis = Math.round(a / 100);
      u.cap.textContent = a >= 60 ? `Hearing ${noteText(Math.round(r.mf))} · ${semis < 1 ? 'about a semitone' : `about ${semis} semitone${semis > 1 ? 's' : ''}`} ${c < 0 ? 'low' : 'high'}` : centsWord(c);
    }
    if (!r.live) return say('Pluck again', 'Holding the last reading.');
    if (r.inTune) {
      const nx = !chrom && idx != null ? nextUntuned(idx) : null;
      say('In tune', chrom ? noteText(target) + ', right on.' : nx == null ? `Every string is in tune.` : `Next: string ${strNum(nx)} · ${S.names[nx]}.`);
    } else if (a >= 60) say(c < 0 ? 'Tune up' : 'Tune down', c < 0 ? 'Tighten steadily and keep plucking.' : 'Loosen past it, then come back up to the note.');
    else if (c < 0) say('Tune up', a <= 8 ? 'Nearly there. Tighten a touch.' : 'Tighten the string.');
    else say('Tune down', a <= 8 ? 'Nearly there. Loosen a touch past it, then back up.' : 'Loosen past it, then come back up to the note.');
  }
  function setPtr(c, live, seated) {
    const p = S.ptr;
    const setStone = (shape, cls, meta, txt, lift, glow) => {
      S.ptrPose = { lift, glow };
      if (!S.ui.ptr || !S.ui.ptrShape) return;
      S.ui.ptr.__n = { kind: 'note', shape, ...meta };
      if (S.ui.ptr.dataset.toneKey !== cls) {
        S.ui.ptr.dataset.toneKey = cls;
        const lit = S.ui.ptr.classList.contains('fo-lit');
        S.ui.ptr.setAttribute('class', lit ? cls + ' fo-lit' : cls);
      }
      const nextD = markPath(shape, 13);
      if (S.ui.ptrShape.getAttribute('d') !== nextD) S.ui.ptrShape.setAttribute('d', nextD);
      if (S.ui.ptrLab && S.ui.ptrLab.textContent !== txt) S.ui.ptrLab.textContent = txt;
      const x = S.ui.xOf ? S.ui.xOf(p.x ?? 0.5) : 180;
      if (!window.IntervalLight?.pose?.(S.ui.meterBoard, 'visit:tuner-stone', { x, y: 50, lift, glow })) {
        S.ui.ptr.setAttribute('transform', `translate(${x.toFixed(2)},50)`);
      }
    };
    if (c == null) {
      p.live = false; p.seated = false; p.target = p.target ?? 0.5;
      setStone('circle', 'udf-n k-note', {}, '', 0, 0);
      return;
    }
    p.target = pos(c); p.live = !!live; p.seated = !!seated;
    if (!live) {
      setStone('circle', 'udf-n k-note', {}, '', 0.4, 0);
    } else if (seated) {
      setStone('hex', 'udf-n k-note s-hex p-a', { tone: 'b' }, '0', -0.35, 0.78);
    } else if (c < 0) {
      setStone('square', 'udf-n k-tonic s-sq', { kind: 'tonic' }, '♭', 1.1, 0.18);
    } else {
      setStone('diamond', 'udf-n k-note s-dia', {}, '♯', 1.1, 0.18);
    }
  }

  // ------------------------------------------------------------------ the loop: analyse at 25 Hz, draw every frame
  function frame(t) {
    S.raf = S.open ? requestAnimationFrame(frame) : 0;
    if (S.inline && !(E.host && E.host.isConnected)) { inline(false); return; } // the lesson closed under it
    const A = S.audio;
    if (A && S.mic === 'live' && A.an) {
      // levels, every frame (cheap): peak per input for the meters, RMS for Auto
      for (let c = 0; c < A.nch; c++) {
        const buf = S._lb || (S._lb = new Float32Array(1024));
        A.lvls[c].getFloatTimeDomainData(buf);
        let s = 0, pk = 0;
        for (let i = 0; i < buf.length; i++) { s += buf[i] * buf[i]; pk = Math.max(pk, Math.abs(buf[i])); }
        const db = 10 * Math.log10(s / buf.length + 1e-12);
        S.lvlDb[c] = Math.max(db, S.lvlDb[c] - 1.2);
        S.peak[c] = pk > 0.98 ? t : S.peak[c];
        const bar = S.ui.lvl.children[c] && S.ui.lvl.children[c].querySelector('i');
        if (bar) { const w = Math.max(0, Math.min(1, (S.lvlDb[c] + 60) / 60)); bar.style.transform = `scaleX(${w.toFixed(3)})`; }
      }
      if (t - (S._pickAt || 0) > 300) { S._pickAt = t; if (prefs.channel === 'auto') pickChannel(false); const clip = S.peak.findIndex((p) => t - p < 1500); const msg = clip >= 0 ? `Input ${clip + 1} is clipping: turn its gain down a little.` : ''; if (msg !== S._clip) { S._clip = msg; S.ui.inNote.textContent = msg || S.note || ''; } }
      if (t - S.lastAt >= 40) {
        S.lastAt = t;
        if (!S.plan) buildChain();
        A.an.getFloatTimeDomainData(S.raw);
        const a = Core.analyze(S.raw, S.plan);
        const r = S.reader.push(a, t, { strings: S.strings, mode: prefs.target, lock: S.lock, a4: prefs.a4 });
        S.reading = r;
        // no haptic here: the hands are on the guitar, and haptics answer the finger (haptics v2)
        if (r && r.landed && r.string != null && prefs.target === 'strings' && !S.tuned.has(r.string)) {
          S.tuned.add(r.string);
          renderStrings();
          const allTuned = S.lock != null ? S.tuned.has(S.lock) : (S.strings.length > 0 && S.tuned.size >= S.strings.length);
          const fork = document.querySelector('[data-k="tuner"]');
          if (fork) { if (allTuned) fork.setAttribute('data-tuned', '1'); else fork.removeAttribute('data-tuned'); }
        }
        if (r && r.live && S.note && t - (S._noteAt || (S._noteAt = t)) > 6000) { S.note = ''; renderInput(); }
        render();
      }
    }
    // the pointer: a critically damped spring (no overshoot); reduced motion jumps
    const p = S.ptr, target = p.target ?? 0.5;
    if (reduced()) { p.x = target; p.v = 0; }
    else { const w = 2 * Math.PI / 0.22, dt = Math.min(0.05, (t - (S._ft || t)) / 1000); const a = -w * w * (p.x - target) - 2 * w * p.v; p.v += a * dt; p.x += p.v * dt; }
    S._ft = t;
    const x = S.ui.xOf ? S.ui.xOf(p.x) : 180;
    const moved = Math.abs((S._px ?? -999) - x) > 0.25;
    if (moved && S.ui.ptr) {
      S._px = x;
      const pz = S.ptrPose || { lift: 0, glow: 0 };
      if (!window.IntervalLight?.pose?.(S.ui.meterBoard, 'visit:tuner-stone', { x, y: 50, lift: pz.lift, glow: pz.glow, moving: Math.abs(p.target - p.x) > 0.002 })) {
        S.ui.ptr.setAttribute('transform', `translate(${x.toFixed(2)},50)`);
      }
    }
  }

  // ------------------------------------------------------------------ open and close
  function setMode(m) {
    prefs.mode = m; save(); S.forcedEar = false;
    keepRinging(false);
    toggleDevices(false);
    if (m === 'listen') start(); else { stopAudio(); if (!/blocked|denied|unsupported|nomic/.test(S.mic)) S.mic = 'off'; }
    renderAll();
  }
  function open(opts = {}) {
    if (!S.built) build();
    readInstrument();
    try { app().audio && app().audio.stopAll && app().audio.stopAll(); } catch (e) {} // the microphone would hear the band
    if (opts.mode) prefs.mode = opts.mode;
    // reading tools v1: a tuner already listening in the lesson carries on in the sheet
    const was = S.inline && S.mic === 'live';
    S.inline = false;
    if (S.ui.body.parentNode !== sheetIn()) sheetIn().append(S.ui.body);
    S.open = true; S.note = '';
    if (!S.dlg.open && !window.IVRoom?.dock(S.dlg, 'tuner')) S.dlg.showModal();
    S.ui.read.scrollIntoView && sheetIn().scrollTo(0, 0);
    S.forcedEar = S.mic === 'blocked' || S.mic === 'unsupported';
    renderAll();
    if (M() === 'listen' && !was) start();
    if (!S.raf) S.raf = requestAnimationFrame(frame);
  }
  function onClose() {
    S.open = false;
    keepRinging(false); toggleTunings(false); toggleDevices(false);
    stopAudio();
    if (S.mic === 'live' || S.mic === 'starting' || S.mic === 'paused') S.mic = 'off';
    cancelAnimationFrame(S.raf); S.raf = 0;
    // reading tools v1: back to the lesson it came from, if the lesson is still open
    if (E.host && E.host.isConnected) { E.host.append(S.ui.body); renderAll(); if (E.vis) inline(true); return; }
    // Native dialog close restores the opener. Only fall back to the fork
    // if that control vanished and nothing else took focus in the meantime.
    if (document.activeElement === document.body) document.querySelector('[data-k="tuner"]')?.focus();
  }

  // ------------------------------------------------------------------ in a lesson (reading tools v1, dev/design/READING_TOOLS.md)
  // One tuner, two homes. A lesson that teaches tuning holds the tuner's own body on its page, so the student tunes
  // without leaving the lesson; the fork in the bar, T and Find still open the sheet, and the body moves into the sheet
  // while it is open and back when it closes. On the page the tuner is live only while it is on screen. It never starts
  // the microphone by itself there (a lesson is read before it is played): Listen waits for Start listening, and the
  // microphone stops when the tuner scrolls away or the lesson closes. Where the browser refuses the microphone
  // (inside Claude), it opens straight on By ear and says why, without asking.
  const E = { host: null, io: null, vis: false };
  const sheetIn = () => S.dlg.querySelector('.iv-sheet-in');
  const micRefused = () => {
    try { return !!(document.featurePolicy && document.featurePolicy.allowsFeature && !document.featurePolicy.allowsFeature('microphone')); } catch (e) { return false; }
  };
  function embed(host) {
    if (!S.built) build();
    if (!host) return false;
    if (E.host && E.host !== host && E.host.isConnected) return false; // one tuner: the first in a lesson holds it
    if (E.io) E.io.disconnect();
    E.host = host; E.vis = false;
    host.classList.add('ivtn', 'ivtn-inline');
    readInstrument();
    if (!S.dlg.open) host.append(S.ui.body);
    if ('IntersectionObserver' in window) {
      E.io = new IntersectionObserver((es) => { E.vis = es.some((e) => e.isIntersecting); inline(E.vis); }, { rootMargin: '-8% 0px -8% 0px' });
      E.io.observe(host);
    } else { E.vis = true; inline(true); }
    renderAll();
    return true;
  }
  function inline(on) {
    if (!E.host || (S.dlg && S.dlg.open)) return;
    if (on && E.host.isConnected) {
      if (S.inline) return;
      S.inline = true; S.open = true; S.note = '';
      readInstrument();
      if (prefs.mode === 'listen' && S.mic === 'off' && micRefused()) S.mic = 'blocked';
      S.forcedEar = S.mic === 'blocked' || S.mic === 'unsupported';
      renderAll();
      if (!S.raf) S.raf = requestAnimationFrame(frame);
      return;
    }
    if (!S.inline) return;
    S.inline = false; S.open = false;
    keepRinging(false); toggleTunings(false); toggleDevices(false);
    stopAudio();
    if (S.mic === 'live' || S.mic === 'starting' || S.mic === 'paused') S.mic = 'off';
    cancelAnimationFrame(S.raf); S.raf = 0;
    if (!E.host.isConnected) { if (E.io) E.io.disconnect(); E.io = null; E.host = null; E.vis = false; return; }
    renderAll();
  }

  // ------------------------------------------------------------------ styles (Cut paper; tokens from dev/design/CUT_PAPER.md)
  function injectCss() {
    if (document.getElementById('ivtn-css')) return;
    const css = `@layer theme.chrome{.iv .ivtn [hidden]{display:none}.iv .ivtn .ivtn-body{padding-top:2px}.iv .ivtn-top{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px 12px;margin:14px 0 2px}.iv .ivtn-top .iv-seg{flex:0 0 auto}.iv .ivtn .ivtn-tuning{display:inline-flex;align-items:center;gap:6px;min-height:44px;padding:0 12px 0 14px;font-weight:600}.iv .ivtn .ivtn-tuning .iv-ico{width:18px;height:18px;opacity:.7}.iv .ivtn-tunings{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:10px;margin:12px 0 4px}.iv .ivtn .ivtn-tun{display:flex;flex-direction:column;align-items:flex-start;gap:2px;min-height:56px;padding:8px 12px;text-align:left}.iv .ivtn-tun-n{font-weight:600;font-size:var(--iv-t-m, 15px)}.iv .ivtn-tun-l{font-size:var(--iv-t-s, 13px);color:var(--c-ink-2);letter-spacing:.04em;font-variant-numeric:tabular-nums}.iv .ivtn .ivtn-tun.is-on{outline:2px solid var(--c-ink);outline-offset:2px}.iv .ivtn .ivtn-other{justify-self:start;align-self:center;min-height:44px}.iv .ivtn-notice{margin:16px 0 0;padding:2px 0 2px 14px;border-left:2px solid var(--c-line,var(--iv-line));color:var(--c-ink-2);font-size:var(--iv-t-k, 14px);line-height:1.5}.iv .ivtn-read{text-align:center;margin:18px 0 0}.iv .ivtn-over{margin:0;min-height:18px;font-size:var(--iv-t-xs, 11px);font-weight:650;letter-spacing:.07em;text-transform:uppercase;color:var(--c-ink-3)}.iv .ivtn-big{display:inline-flex;align-items:baseline;justify-content:center;margin:2px 0 0;font-size:clamp(84px,calc(25*var(--iv-vw,1vw)),112px);line-height:1;font-weight:600;letter-spacing:-.025em;color:var(--c-ink);transition:color var(--cp-dur-out,180ms)}.iv .ivtn-big.is-quiet{color:var(--c-ink-3)}.iv .ivtn-oct{font-size:.32em;font-weight:550;letter-spacing:0;margin-left:.06em;color:var(--c-ink-2);font-variant-numeric:tabular-nums}.iv .ivtn-big.is-quiet .ivtn-oct{color:var(--c-ink-3)}.iv .ivtn-cap{margin:6px 0 0;min-height:22px;font-size:var(--iv-t-m, 15px);color:var(--c-ink-2);font-variant-numeric:tabular-nums}.iv .ivtn-meter{margin:14px auto 0;padding:0;max-width:440px}.iv .ivtn-folio-board{--iv-diag-h:88px;width:100%}.iv .ivtn-say{margin:16px 0 0;min-height:32px;font-size:26px;line-height:1.2;font-weight:600;letter-spacing:-.012em}.iv .ivtn-det{margin:4px auto 0;max-width:34ch;min-height:22px;font-size:var(--iv-t-m, 15px);line-height:1.45;color:var(--c-ink-2)}.iv .ivtn .ivtn-start{margin:20px auto 2px;min-height:48px;padding:0 20px;display:inline-flex;gap:8px;align-items:center}.iv .ivtn-ref{display:grid;justify-items:center;gap:12px;margin:18px 0 0}.iv .ivtn-ref-row{display:flex;gap:10px;align-items:center}.iv .ivtn .ivtn-ref-row .iv-btn{min-width:48px;min-height:52px}.iv .ivtn .ivtn-play{min-width:160px;display:inline-flex;gap:8px;justify-content:center;align-items:center;font-weight:600;font-size:var(--iv-t-m, 15px)}.iv .ivtn .ivtn-keep{min-height:44px;display:inline-flex;gap:6px;align-items:center}.iv .ivtn .ivtn-keep[aria-pressed=true]{border-image:none;box-shadow:var(--cp-edge),var(--cp-press);transform:translate(.35px,.45px);background-color:var(--c-sunken)}.iv .ivtn-strings{display:flex;justify-content:center;gap:6px;margin:24px 0 6px}.iv .ivtn-s{display:flex;flex-direction:column;align-items:center;gap:5px;flex:0 1 54px;min-width:0}.iv .ivtn-s-auto{flex:0 0 auto;margin-left:6px}.iv .ivtn-snum{font-size:var(--iv-t-xs, 11px);line-height:1;color:var(--c-ink-3);font-variant-numeric:tabular-nums;min-height:12px}.iv .ivtn .ivtn-key{position:relative;width:100%;min-width:40px;height:54px;padding:0;display:flex;align-items:baseline;justify-content:center;gap:1px;padding-top:15px;font-size:var(--iv-t-h3, 20px);font-weight:600}.iv .ivtn-key-o{font-size:var(--iv-t-xs, 11px);font-weight:550;color:var(--c-ink-2);font-variant-numeric:tabular-nums}.iv .ivtn .ivtn-auto{height:54px;padding:0 12px;font-size:var(--iv-t-k, 14px);font-weight:600}.iv .ivtn :is(.ivtn-key,.ivtn-auto).is-target{outline:2px solid var(--c-ink);outline-offset:2px}.iv .ivtn :is(.ivtn-key.is-tuned,.ivtn-key.is-ringing){border-image:none;box-shadow:var(--cp-edge),var(--cp-press);transform:translate(.35px,.45px);background-color:var(--c-sunken);transition-duration:var(--cp-dur-in,70ms)}.iv .ivtn-tick{position:absolute;top:4px;right:4px;width:14px;height:14px;line-height:0}.iv .ivtn-tick .iv-ico,.iv .ivtn-tick svg{width:14px;height:14px}.iv .ivtn-tick svg{stroke-width:2.4}.iv .ivtn-input{margin:22px 0 0;padding:6px 0 4px;border-top:1px solid var(--iv-rule)}.iv .ivtn-row{display:flex;flex-wrap:wrap;align-items:center;gap:10px 12px;margin:10px 0}.iv .ivtn-label{min-width:58px;font-size:var(--iv-t-xs, 11px);font-weight:650;letter-spacing:.07em;text-transform:uppercase;color:var(--c-ink-3)}.iv .ivtn .ivtn-dev{flex:1 1 200px;max-width:340px;min-height:44px;display:inline-flex;align-items:center;justify-content:space-between;gap:8px;padding:0 10px 0 14px;font-weight:600}.iv .ivtn .ivtn-dev .iv-btn-t{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.iv .ivtn .ivtn-dev .iv-ico{width:18px;height:18px;opacity:.7;flex:none}.iv .ivtn-devs{display:grid;gap:8px;margin:4px 0 10px}.iv .ivtn .ivtn-devopt{display:flex;align-items:center;gap:10px;min-height:48px;padding:0 14px;justify-content:flex-start;text-align:left}.iv .ivtn .ivtn-devopt.is-on{outline:2px solid var(--c-ink);outline-offset:2px}.iv .ivtn-chans{flex:0 0 auto}.iv .ivtn-lvls{flex:1 1 140px;display:grid;gap:7px;min-width:120px}.iv .ivtn-lvl{display:flex;align-items:center;gap:7px}.iv .ivtn-lvl-n{width:9px;font-size:var(--iv-t-xs, 11px);color:var(--c-ink-3);font-variant-numeric:tabular-nums}.iv .ivtn-lvl-w{flex:1;height:8px;border-radius:4px;background:var(--c-sunken);box-shadow:var(--cp-well);overflow:hidden}.iv .ivtn-lvl-w i{display:block;height:100%;background:var(--c-ink-3);transform-origin:left center;transform:scaleX(0)}.iv .ivtn-lvl.is-on .ivtn-lvl-w i{background:var(--c-ink)}.iv .ivtn-innote{margin:2px 0 6px;font-size:var(--iv-t-s, 13px);line-height:1.45;color:var(--c-ink-2)}.iv .ivtn-innote:empty{display:none}.iv .ivtn-more{border-top:1px solid var(--iv-rule)}.iv .ivtn-more:first-of-type{margin-top:18px}.iv .ivtn-more>summary{list-style:none;display:flex;align-items:center;justify-content:space-between;min-height:50px;font-weight:600;font-size:var(--iv-t-m, 15px);cursor:pointer}.iv .ivtn-more>summary::-webkit-details-marker{display:none}.iv .ivtn-more>summary .iv-ico{width:18px;height:18px;opacity:.7;transition:transform var(--cp-dur-out,180ms)}.iv .ivtn-more[open]>summary .iv-ico{transform:rotate(180deg)}.iv .ivtn-a4{display:flex;align-items:center;gap:8px}.iv .ivtn .ivtn-a4 .iv-btn{min-width:44px;min-height:44px}.iv .ivtn-a4v{min-width:86px;padding:11px 10px;text-align:center;border-radius:10px;background:var(--c-sunken);box-shadow:var(--cp-well);font-weight:600;font-variant-numeric:tabular-nums}.iv .ivtn-small{margin:2px 0 8px;font-size:var(--iv-t-s, 13px);line-height:1.45;color:var(--c-ink-2)}.iv .ivtn-tips{margin:0 0 14px;padding-left:20px;font-size:var(--iv-t-m, 15px);line-height:1.5;color:var(--c-ink-2)}.iv .ivtn-tips li{margin:0 0 10px}.iv .ivtn-tips strong{color:var(--c-ink);font-weight:600}@media(orientation:landscape)and (max-height:520px){.iv .ivtn .ivtn-body{display:grid;grid-template-columns:minmax(0,1.1fr) minmax(0,1fr);column-gap:22px;align-items:start}.iv .ivtn .ivtn-body>*{grid-column:2}.iv .ivtn .ivtn-body>.ivtn-read{grid-column:1;grid-row:1 / span 8;margin-top:8px}.iv .ivtn-big{font-size:76px}.iv .ivtn-say{font-size:var(--iv-t-xl, 23px);margin-top:10px}.iv .ivtn-strings{margin-top:14px}}@media(min-width:900px){.iv .ivtn-big{font-size:112px}}:root[data-short] .iv .ivtn-top{margin:6px 0 0}:root[data-short] .iv .ivtn-read{margin:10px 0 0}:root[data-short] .iv .ivtn-big{font-size:88px}:root[data-short] .iv .ivtn-meter{margin:8px auto 0}:root[data-short] .iv .ivtn-say{margin:10px 0 0;min-height:28px;font-size:23px}:root[data-short] .iv .ivtn .ivtn-start{margin:12px auto 0;min-height:44px}:root[data-short] .iv .ivtn-strings{margin:14px 0 4px}.iv .ivtn-inline{display:block;margin:0;padding:0 0 6px}.iv .ivtn-inline .ivtn-top{margin-top:10px}.iv .ivtn-inline .ivtn-read{margin-top:10px}.iv .ivtn-inline .ivtn-big{font-size:clamp(var(--iv-t-xl, 23px),calc(17*var(--iv-vw,1vw)),calc(var(--iv-t-xl, 23px) * 3.4))}.iv .ivtn-inline .ivtn-meter{margin-top:12px}.iv .ivtn-inline .ivtn-strings{margin-top:14px}.iv .ivtn-inline .ivtn-more{margin-top:10px}}`;
    document.head.append(el('style', { id: 'ivtn-css' }, css));
  }

  function previewCents(cents, seated = false) {
    if (!S.built) return false;
    S.ptr.target = cents == null ? 0.5 : pos(cents);
    S.ptr.x = S.ptr.target;
    S.ptr.v = 0;
    S._px = -999;
    if (S.ui.meter) {
      S.ui.meter.setAttribute('aria-valuenow', String(Math.round(Math.max(-50, Math.min(50, cents || 0)))));
    }
    if (S.ui.read) S.ui.read.classList.toggle('has-reading', cents != null);
    setPtr(cents, cents != null, seated);
    if (cents != null && S.ui.cap && S.ui.say) {
      S.ui.cap.textContent = seated ? 'on the note' : centsWord(cents);
      S.ui.say.textContent = seated ? 'In tune' : cents < 0 ? 'Tune up' : 'Tune down';
    }
    return true;
  }

  root.IntervalTuner = { open, embed, previewCents, close: () => S.dlg && S.dlg.close(), state: () => ({ mic: S.mic, mode: prefs.mode, inline: !!S.inline, home: S.dlg && S.dlg.open ? 'sheet' : E.host && E.host.isConnected ? 'lesson' : 'sheet', reading: S.reading, lock: S.lock, tuned: [...S.tuned], input: S.audio && { label: S.audio.label, nch: S.audio.nch, ch: S.audio.ch }, strings: S.strings.slice() }), prefs };
})(typeof window !== 'undefined' ? window : globalThis);
