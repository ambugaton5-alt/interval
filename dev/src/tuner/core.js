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

  /* @@SHEET@@ */
})(typeof window !== 'undefined' ? window : globalThis);
