/* Interval synth engine (IVSynth), the band's synths: loaded on demand as synth.js (built from this file by
 * dev/tools/page.py.txt), the first time a song, the drum machine or the partner needs one of its sounds, so the first
 * page load does not carry it. In the audio thread it is a second AudioWorklet module beside the band engine: the
 * engine finds it as globalThis.IVSynth, and the partner plays it as the 'iv-synth' processor. On the main-thread
 * fallback, in the WAV-export worker and in Node, the engine makes it from __makeIVSynth at its own sample rate. */
globalThis.__makeIVSynth = function (sampleRate) {
/* IVSYNTH:BEGIN */
/* Interval synth engine v1 (29 Nov 2026). One fixed architecture: an analog family (polyBLEP oscillators, a supersaw,
 * unison), a 4-operator FM family, a chip family (pulse, 4-bit triangle, LFSR noise, 4-bit wave), a wavetable family
 * and a tonewheel organ, all through shared zero-delay-feedback filters (transistor ladder, acid diode-style ladder,
 * OTA cascade, state-variable), envelopes and LFO, a seeded analog character layer, and a per-part effects chain
 * (drive, bucket-brigade chorus, ensemble, phaser, tempo delay, tape, crusher, rotary speaker, kick-locked pump).
 * Plus synthesized drum-machine kits. Self-contained (no outside names): it runs inside the band engine and, alone,
 * as the partner's 'iv-synth' worklet. Every random value comes from a seed, so renders are reproducible.
 * Design: "Interval Synth Engine — Design Spec v1". */
const IVSynth = (() => {
'use strict';
const SR = typeof sampleRate !== 'undefined' ? sampleRate : 48000;
const TAU = Math.PI * 2, INV = 1 / SR;
const CTL = 16; // control period (samples): pitch, filter cutoff, slow envelopes, LFO
const clamp = (x, a, b) => (x < a ? a : x > b ? b : x);
const mtof = (m) => 440 * Math.pow(2, (m - 69) / 12);
const dbg = (db) => Math.pow(10, db / 20);

class Rng {
  constructor(s) { this.s = (s >>> 0) || 0x2545f491; }
  next() { let x = this.s; x ^= x << 13; x ^= x >>> 17; x ^= x << 5; this.s = x >>> 0; return this.s / 4294967296; }
  bi() { return this.next() * 2 - 1; }
}

// ───────── tables and shapes ─────────
const TL = 2048;
const SIN = new Float32Array(TL + 1);
for (let i = 0; i <= TL; i++) SIN[i] = Math.sin((TAU * i) / TL);
/** Sine of a phase in cycles (linear-interpolated table, error below -120 dB). */
function sin1(p) { p -= Math.floor(p); const x = p * TL, i = x | 0; return SIN[i] + (SIN[i + 1] - SIN[i]) * (x - i); }
/** A smooth saturator (rational tanh fit): unity slope at 0, flat at ±1 beyond ±3. */
function sat(x) { if (x > 3) return 1; if (x < -3) return -1; const x2 = x * x; return (x * (27 + x2)) / (27 + 9 * x2); }
/** Polynomial band-limited step (Välimäki et al.): the correction around a discontinuity at phase 0. */
function blep(t, dt) {
  if (t < dt) { t /= dt; return t + t - t * t - 1; }
  if (t > 1 - dt) { t = (t - 1) / dt; return t * t + t + t + 1; }
  return 0;
}
/** tan() prewarp for zero-delay-feedback filters. */
const warp = (fc) => Math.tan((Math.PI * clamp(fc, 16, SR * 0.46)) / SR);

// ───────── envelopes ─────────
/** ADSR with RC curves: the attack aims past the top (as an analog envelope's capacitor does), decay and release are
 *  exponential. tick() is per sample; step() advances one control period at once. */
class Env {
  constructor() { this.st = 0; this.v = 0; this.s = 1; }
  set(a, d, s, r, scale = 1) {
    const k = (t, n) => 1 - Math.exp(-n / (Math.max(0.0004, t * scale) * SR));
    this.ka = k(a, 1.609); this.kd = k(d, 5); this.kr = k(r, 5); this.s = s;
    this.fa = Math.pow(1 - this.ka, CTL); this.fd = Math.pow(1 - this.kd, CTL); this.fr = Math.pow(1 - this.kr, CTL);
    return this;
  }
  gate(hard) { this.st = 1; if (hard) this.v = 0; }
  off() { if (this.st) this.st = 3; }
  tick() {
    switch (this.st) {
      case 1: this.v += (1.25 - this.v) * this.ka; if (this.v >= 1) { this.v = 1; this.st = 2; } break;
      case 2: this.v += (this.s - this.v) * this.kd; break;
      case 3: this.v -= this.v * this.kr; if (this.v < 1e-5) { this.v = 0; this.st = 0; } break;
    }
    return this.v;
  }
  step() {
    switch (this.st) {
      case 1: this.v = 1.25 - (1.25 - this.v) * this.fa; if (this.v >= 1) { this.v = 1; this.st = 2; } break;
      case 2: this.v = this.s + (this.v - this.s) * this.fd; break;
      case 3: this.v *= this.fr; if (this.v < 1e-5) { this.v = 0; this.st = 0; } break;
    }
    return this.v;
  }
}

// ───────── filters (topology-preserving transform, Zavalishin) ─────────
/** Four one-pole stages in a feedback loop, solved without a unit delay. Modes: 'lad' transistor ladder (saturation in
 *  the loop, loses bass as resonance rises), 'ota' cascade (cleaner, saturation at the input), 'acid' (high-passed
 *  feedback and saturating stages: the rubbery diode-ladder squelch). */
class Ladder {
  constructor() { this.s1 = this.s2 = this.s3 = this.s4 = 0; this.hp = 0; this.G = 0.1; this.k = 0; this.mode = 'lad'; this.comp = 0.5; this.pole = 4; }
  set(g, res) { this.G = g / (1 + g); this.k = res * (this.mode === 'acid' ? 3.7 : 4.1); }
  run(x) {
    const G = this.G, b = 1 - G, k = this.k;
    const S1 = this.s1 * b, S2 = this.s2 * b, S3 = this.s3 * b, S4 = this.s4 * b;
    const G2 = G * G;
    const sig = G2 * G * S1 + G2 * S2 + G * S3 + S4;
    let u;
    if (this.mode === 'ota') u = (sat(x) - k * sig) / (1 + k * G2 * G2);
    else u = sat((x - k * sig) / (1 + k * G2 * G2));
    let v = (u - this.s1) * G; const y1 = v + this.s1; this.s1 = y1 + v;
    if (this.mode === 'acid') {
      v = (sat(y1) - this.s2) * G; const y2 = v + this.s2; this.s2 = y2 + v;
      v = (sat(y2) - this.s3) * G; const y3 = v + this.s3; this.s3 = y3 + v;
      v = (sat(y3) - this.s4) * G; const y4 = v + this.s4; this.s4 = y4 + v;
      // feedback leaves through a gentle high-pass: the bass stays when the resonance is up
      this.hp += (y4 - this.hp) * 0.012;
      this.s4 -= this.hp * 0.02;
      return y4 * (1 + k * 0.32);
    }
    v = (y1 - this.s2) * G; const y2 = v + this.s2; this.s2 = y2 + v;
    if (this.pole === 2) { this.s3 = this.s4 = y2; return y2 * (1 + k * this.comp * 0.25); }
    v = (y2 - this.s3) * G; const y3 = v + this.s3; this.s3 = y3 + v;
    v = (y3 - this.s4) * G; const y4 = v + this.s4; this.s4 = y4 + v;
    return y4 * (1 + k * this.comp * 0.25);
  }
  reset() { this.s1 = this.s2 = this.s3 = this.s4 = this.hp = 0; }
}
/** State-variable filter (Simper's TPT form): low, band and high outputs from one solve. */
class Svf {
  constructor() { this.ic1 = this.ic2 = 0; this.kind = 0; }
  set(g, res) { const k = 2 - 1.96 * clamp(res, 0, 1); this.k = k; this.a1 = 1 / (1 + g * (g + k)); this.a2 = g * this.a1; this.a3 = g * this.a2; }
  run(x) {
    const v3 = x - this.ic2, v1 = this.a1 * this.ic1 + this.a2 * v3, v2 = this.ic2 + this.a2 * this.ic1 + this.a3 * v3;
    this.ic1 = 2 * v1 - this.ic1; this.ic2 = 2 * v2 - this.ic2;
    return this.kind === 0 ? v2 : this.kind === 1 ? v1 * this.k : x - this.k * v1 - v2;
  }
  reset() { this.ic1 = this.ic2 = 0; }
}
/** One-pole TPT high- or low-pass (the supersaw's pitch-tracked high-pass, tone controls). */
class OneP {
  constructor() { this.s = 0; this.G = 0.5; }
  set(fc) { const g = warp(fc); this.G = g / (1 + g); return this; }
  lp(x) { const v = (x - this.s) * this.G, y = v + this.s; this.s = y + v; return y; }
  hp(x) { return x - this.lp(x); }
}

// ───────── wavetables, built on demand from additive recipes (no audio assets) ─────────
const WN = 1024, WM = 8; // samples per cycle, mip levels (harmonics 511, 256, ... 4)
function fftInPlace(re, im) {
  const n = re.length;
  for (let i = 1, j = 0; i < n; i++) { let bit = n >> 1; for (; j & bit; bit >>= 1) j ^= bit; j ^= bit; if (i < j) { let t = re[i]; re[i] = re[j]; re[j] = t; t = im[i]; im[i] = im[j]; im[j] = t; } }
  for (let len = 2; len <= n; len <<= 1) {
    const ang = -TAU / len, wr = Math.cos(ang), wi = Math.sin(ang);
    for (let i = 0; i < n; i += len) {
      let cr = 1, ci = 0;
      for (let j = 0; j < len / 2; j++) {
        const ar = re[i + j], ai = im[i + j], br = re[i + j + len / 2] * cr - im[i + j + len / 2] * ci, bi = re[i + j + len / 2] * ci + im[i + j + len / 2] * cr;
        re[i + j] = ar + br; im[i + j] = ai + bi; re[i + j + len / 2] = ar - br; im[i + j + len / 2] = ai - bi;
        const t = cr * wr - ci * wi; ci = cr * wi + ci * wr; cr = t;
      }
    }
  }
}
/** One cycle from harmonic amplitudes amp[h] (sine phase), keeping harmonics up to maxH. */
function cycle(amp, maxH) {
  const re = new Float64Array(WN), im = new Float64Array(WN);
  for (let h = 1; h < Math.min(amp.length, maxH + 1, WN / 2); h++) { im[h] = amp[h] * 0.5; im[WN - h] = -amp[h] * 0.5; }
  fftInPlace(re, im); // a forward transform of the conjugate-symmetric spectrum gives sum(amp sin) (sign folded into im)
  const out = new Float32Array(WN + 1);
  for (let i = 0; i < WN; i++) out[i] = re[i] !== re[i] ? 0 : -im[i] * 0 + re[i];
  out[WN] = out[0];
  return out;
}
const WT_RECIPES = {
  // band-limited pulse widths from square to a thin pulse
  pwm: (f, h) => { const d = 0.5 - 0.42 * f; return (2 / (h * Math.PI)) * Math.sin(Math.PI * h * d); },
  // a saw that hollows into a square (even harmonics fade)
  sawsq: (f, h) => (h % 2 ? 1 : 1 - f) / h,
  // glassy: odd partials with a spectral tilt that opens up
  glass: (f, h) => (h % 2 ? 1 : 0.18 + 0.5 * f) * Math.pow(h, -1.9 + 1.1 * f) * (h > 2 + 40 * f * f ? 0.35 : 1),
  // vowels: a saw through three formants, from "oo" to "ah" to "ee" (formants for a 220 Hz voice, Peterson & Barney)
  vocal: (f, h) => {
    const V = [[300, 870, 2240], [570, 840, 2410], [730, 1090, 2440], [530, 1840, 2480], [270, 2290, 3010]];
    const x = f * (V.length - 1), i = Math.min(V.length - 2, Math.floor(x)), u = x - i;
    const F = V[i].map((v, k) => v + (V[i + 1][k] - v) * u), hz = 220 * h;
    let a = 0; for (let k = 0; k < 3; k++) a += Math.exp(-Math.pow((hz - F[k]) / (90 + 40 * k), 2)) * [1, 0.7, 0.4][k];
    return (a + 0.02) / Math.sqrt(h);
  },
  // digital clusters that climb (a PPG-style sweep)
  digital: (f, h) => { const c = 2 + f * 30; return Math.exp(-Math.pow((h - c) / (2 + f * 3), 2)) + (h === 1 ? 0.6 : 0) + (h % 7 === 0 ? 0.15 * f : 0); },
  // a soft bass shape: sine with a little second and third (for subs and plucks)
  soft: (f, h) => (h === 1 ? 1 : h === 2 ? 0.35 * f : h === 3 ? 0.18 * f : h < 9 ? 0.04 * f / h : 0),
};
const WT = {};
function wavetable(id) {
  if (WT[id]) return WT[id];
  const rec = WT_RECIPES[id] || WT_RECIPES.sawsq, F = 8;
  const data = [];
  for (let fr = 0; fr < F; fr++) {
    const amp = new Float64Array(512);
    for (let h = 1; h < 512; h++) amp[h] = rec(fr / (F - 1), h);
    const mips = [];
    for (let m = 0; m < WM; m++) mips.push(cycle(amp, 511 >> m));
    let pk = 0; for (let i = 0; i < WN; i++) pk = Math.max(pk, Math.abs(mips[0][i]));
    const g = pk > 0 ? 1 / pk : 1;
    for (const c of mips) for (let i = 0; i <= WN; i++) c[i] *= g;
    data.push(mips);
  }
  return (WT[id] = { F, data });
}

// ───────── FM: four operators, eight routings (the DX21/OPM/OPN set), feedback on the top operator ─────────
// mod[i]: the operators that modulate operator i; car: the carriers. Operator 3 is the top of the stack.
const FM_ALG = [
  { mod: [[1], [2], [3], []], car: [0] },          // 0: 3→2→1→0
  { mod: [[1], [2, 3], [], []], car: [0] },        // 1: (2+3)→1→0
  { mod: [[1, 3], [2], [], []], car: [0] },        // 2: 2→1→0, 3→0
  { mod: [[1, 2], [], [3], []], car: [0] },        // 3: 1→0, 3→2→0
  { mod: [[1], [], [3], []], car: [0, 2] },        // 4: two pairs (1→0) + (3→2)
  { mod: [[3], [3], [3], []], car: [0, 1, 2] },    // 5: 3 → 0, 1, 2
  { mod: [[1], [], [], []], car: [0, 2, 3] },      // 6: 1→0, plus 2 and 3
  { mod: [[], [], [], []], car: [0, 1, 2, 3] },    // 7: four sines
];

// ───────── tonewheel organ ─────────
// organ v2 (6 Dec 2026). Drawbar footages (16', 5⅓', 8', 4', 2⅔', 2', 1⅗', 1⅓', 1') as semitones above the key: a
// tonewheel organ takes every drawbar from the wheel of a tempered note, so its fifth and third harmonics are the
// tempered fifth and third (2.997 and 5.040 times the 8', not 3 and 5) and beat slowly against the rest, the organ's
// own shimmer. Each step of a drawbar is about 3 dB. The generator's 91 wheels run from 32.7 Hz to 5.9 kHz: a footage
// above the top wheel folds back an octave (foldback), one below the bottom folds up.
const DB_SEMI = [-12, 7, 0, 12, 19, 24, 28, 31, 36];
const DB_HARM = DB_SEMI.map((x) => Math.pow(2, x / 12));
const WHEEL_TOP = 5920, WHEEL_LOW = 32.7;

const NES_TRI = new Float32Array(32);
for (let i = 0; i < 32; i++) NES_TRI[i] = ((i < 16 ? 15 - i : i - 16) - 7.5) / 7.5;

/** One synth voice. All per-note state lives here; the patch (P) is shared and read-only. */
class Voice {
  constructor(slot, seed) {
    this.slot = slot; this.active = false; this.t = 0;
    this.ph = new Float64Array(9); this.inc = new Float64Array(9);
    this.gl = new Float32Array(9); this.gr = new Float32Array(9);
    this.amp = new Env(); this.fenv = new Env(); this.menv = new Env();
    this.op = [new Env(), new Env(), new Env(), new Env()]; this.opOut = new Float64Array(4); this.fb = [0, 0];
    this.fL = new Ladder(); this.fR = new Ladder(); this.sL = new Svf(); this.sR = new Svf();
    this.hpL = new OneP(); this.hpR = new OneP();
    this.rng = new Rng(seed);
    // the voice card's own trims: this slot is always a touch sharp or flat, darker or brighter, slower or faster
    const r = new Rng(seed * 7 + 3);
    this.trim = { tune: r.bi(), cut: r.bi(), env: r.bi(), pan: r.bi() };
    this.drift = 0; this.lfoPh = 0; this.sh = 0;
    // organ: the wheel each drawbar takes (shared by every key that uses that wheel), and the key's nine contacts
    this.wheel = new Int16Array(9); this.ct = new Int32Array(9); this.op9 = new Int32Array(9); this.kt = 0; this.ctEnd = 0; this.opening = false;
  }
  start(P, n, vel, o) {
    const legato = o && o.legato && this.active && !this.rel;
    // a voice re-struck while it still sounds keeps its oscillators and filters running (no click), as hardware does
    const sounding = this.active && this.P === P && !this.fadeStep;
    this.P = P; this.n = n; this.vel = vel; this.active = true; this.rel = false; this.fade = 1; this.fadeStep = 0;
    this.accent = !!(o && o.accent);
    if (!legato) {
      this.t = 0; this.age = 0; this.cc = 0;
      this.pitch = o && o.from != null ? o.from : n;
      const ch = P.char;
      const es = 1 + this.trim.env * 0.05 * ch;
      const A = P.aenv, F = P.fenv;
      this.amp.set(A[0], A[1], A[2], A[3], es).gate(P.hard);
      this.fenv.set(F[0], F[1], F[2], F[3], es).gate(false); if (!sounding) this.fenv.v = 0;
      if (P.penv) { this.menv.set(0.0005, P.penv.d, 0, 0.05).gate(true); this.menv.v = 0; }
      // free-running oscillators start wherever the seed puts them; digital ones start at zero
      if (!sounding) for (let i = 0; i < 9; i++) this.ph[i] = P.free ? this.rng.next() : 0;
      if (P.eng === 'fm') {
        for (let i = 0; i < 4; i++) { const q = P.ops[i]; this.op[i].set(q.a, q.d, q.s, q.r, Math.pow(261.6 / mtof(n), q.ks || 0)).gate(false); if (!sounding) this.op[i].v = 0; }
        if (!sounding) this.fb[0] = this.fb[1] = 0;
      }
      if (P.eng === 'organ') this.organKey(P, n, o);
      if (P.eng === 'chip') { this.lfsr = 1; this.nacc = 0; this.nout = 1; }
      this.fL.mode = this.fR.mode = P.fm; this.fL.pole = this.fR.pole = P.fpole;
      if (!sounding) { this.fL.reset(); this.fR.reset(); this.sL.reset(); this.sR.reset(); this.amp.v = 0; }
      this.sL.kind = this.sR.kind = P.svfKind;
      if (P.lfo && !P.lfo.free) this.lfoPh = 0;
      this.lfoT = 0;
    } else {
      // legato: the envelopes keep going; only the pitch moves (a slide)
      if (P.retrigFilter) this.fenv.gate(false);
    }
    this.target = n;
    this.glideK = o && o.glide != null ? o.glide : legato || (o && o.slide) ? P.glideK || 0.35 : P.glideAll ? P.glideK : 1;
    if (!legato && this.glideK >= 1) this.pitch = n;
    this.bend = o && o.bend ? o.bend : 0;
    this.velG = 1 - P.velAmp + P.velAmp * vel * (this.accent ? 1.25 : 1);
    this.ctl();
  }
  release() {
    if (!this.active) return;
    this.rel = true; this.amp.off(); this.fenv.off(); for (const e of this.op) e.off();
    // a tonewheel key lets go contact by contact, each opening a fraction of a millisecond apart (the release click)
    if (this.P.eng === 'organ' && this.P.contacts) {
      const sp = (0.0003 + 0.001 * this.P.clickLv) * SR;
      for (let k = 0; k < 9; k++) this.op9[k] = this.kt + Math.round(this.rng.next() * sp);
      this.opening = true;
    }
  }
  /** Organ key down: the nine busbar contacts close one after another over 1 to 3 ms and bounce as they close, each
   *  drawbar's wheel cutting in wherever it happens to be in its cycle. That staggered, chattering onset is the key
   *  click, not a noise burst laid on top. A wheel another key is already sounding is the same wheel: it is joined
   *  in phase, so octaves and shared harmonics add up as they do in the generator. */
  organKey(P, n, o) {
    this.perc = o && o.perc ? 1 : 0;
    this.kt = 0; this.opening = false;
    const f0 = 440 * Math.pow(2, (n - 69) / 12);
    let end = 0;
    const sp = (0.0006 + 0.0022 * P.clickLv) * SR, bl = Math.round(0.00045 * P.clickLv * SR);
    for (let k = 0; k < 9; k++) {
      let w = n + DB_SEMI[k], h = f0 * DB_HARM[k];
      while (h > WHEEL_TOP) { h *= 0.5; w -= 12; }
      while (h < WHEEL_LOW) { h *= 2; w += 12; }
      this.wheel[k] = w;
      this.ct[k] = P.contacts ? Math.round(this.rng.next() * sp) : 0;
      end = Math.max(end, this.ct[k] + bl);
    }
    this.ctEnd = P.contacts ? end : 0; this.bounce = bl;
    this.click = P.contacts ? 0 : Math.round(0.0025 * SR);
  }
  kill(ms = 8) { this.fadeStep = 1 / Math.max(1, (ms / 1000) * SR); }
  /** Control rate: pitch (glide, envelope, vibrato, drift, bend), LFO, filter cutoff, oscillator increments. */
  ctl() {
    const P = this.P;
    this.cc = CTL;
    // glide toward the target note
    this.pitch += (this.target - this.pitch) * this.glideK;
    // LFO (shared shapes; delay then fade in)
    let lfo = 0, lf = P.lfo;
    if (lf) {
      this.lfoT += CTL * INV;
      const fadeIn = lf.delay ? clamp((this.lfoT - lf.delay) / Math.max(0.05, lf.fade || 0.3), 0, 1) : 1;
      this.lfoPh += lf.rate * CTL * INV;
      if (this.lfoPh >= 1) { this.lfoPh -= Math.floor(this.lfoPh); this.sh = this.rng.bi(); }
      const p = this.lfoPh;
      lfo = (lf.w === 'sine' ? sin1(p) : lf.w === 'sq' ? (p < 0.5 ? 1 : -1) : lf.w === 'saw' ? 1 - 2 * p : lf.w === 'sh' ? this.sh : 1 - 4 * Math.abs(p - 0.5)) * fadeIn;
    }
    this.lfo = lfo;
    // drift: a slow random walk, scaled by the patch's character
    this.drift += (this.rng.bi() * 0.06 - this.drift * 0.004);
    const fe = this.fenv.step(), me = P.penv ? this.menv.step() : 0;
    this.fe = fe;
    const semis = this.pitch - 69 + this.bend + (lf ? lf.pitch * lfo : 0) + me * (P.penv ? P.penv.amt : 0)
      + P.char * (0.02 * this.trim.tune + 0.012 * this.drift);
    const f = 440 * Math.pow(2, semis / 12);
    this.f = f;
    const eng = P.eng;
    if (eng === 'va' || eng === 'wt') {
      const nu = P.uni;
      for (let u = 0; u < nu; u++) this.inc[u] = (f * P.uniMul[u] * P.o1mul) * INV;
      if (P.o2) this.inc[7] = f * P.o2mul * INV;
      this.inc[8] = f * 0.5 * INV;
      if (eng === 'wt') {
        if (!this.tab) this.tab = wavetable(P.wt.id);
        const pos = clamp(P.wt.pos + P.wt.env * fe + (lf ? P.wt.lfo * lfo : 0), 0, 1);
        this.wpos = pos * (this.tab.F - 1);
        const H = (0.45 * SR) / Math.max(20, f * P.uniMax);
        this.mip = clamp(Math.ceil(Math.log2(511 / H)), 0, WM - 1);
      }
      if (P.o1.w === 'pulse' || (P.o2 && P.o2.w === 'pulse')) this.pw = clamp(P.pw + (lf ? P.lfo.pwm * lfo : 0) + P.pwEnv * fe, 0.04, 0.96);
    } else if (eng === 'fm') {
      for (let i = 0; i < 4; i++) { const q = P.ops[i]; this.inc[i] = (q.fixed ? q.fixed : f * q.ratio * q.dm) * INV; }
    } else if (eng === 'organ') {
      for (let i = 0; i < 9; i++) { let h = f * DB_HARM[i]; while (h > WHEEL_TOP) h *= 0.5; while (h < WHEEL_LOW) h *= 2; this.inc[i] = h * INV; }
    } else if (eng === 'chip') {
      this.inc[0] = f * INV;
      this.pw = P.chip.duty;
    }
    // filter cutoff
    if (P.flt) {
      const F = P.flt;
      let oct = F.env * fe + F.key * (this.pitch - 60) / 12 + F.vel * (this.vel - 0.7) + (lf ? lf.cut * lfo : 0) + P.char * 0.06 * this.trim.cut;
      if (this.accent) oct += F.acc * (0.6 + fe);
      const fc = clamp(F.fc * Math.pow(2, oct), 20, SR * 0.45);
      const g = warp(fc);
      if (P.svf) { this.sL.set(g, F.res); this.sR.set(g, F.res); }
      else { this.fL.set(g, F.res); this.fR.set(g, F.res); }
    }
    if (P.hpTrack) { this.hpL.set(f * 0.95); this.hpR.G = this.hpL.G; }
    this.tremolo = lf && lf.amp ? 1 - lf.amp * (0.5 + 0.5 * lfo) : 1;
  }
  render(L, R, a, b) {
    const P = this.P;
    switch (P.eng) {
      case 'va': return this.renderVA(L, R, a, b, P);
      case 'wt': return this.renderVA(L, R, a, b, P);
      case 'fm': return this.renderFM(L, R, a, b, P);
      case 'organ': return this.renderOrgan(L, R, a, b, P);
      case 'chip': return this.renderChip(L, R, a, b, P);
    }
  }
  /** The end of each sample: amplitude, release, fade; false when the voice is done. */
  out(L, R, i, xl, xr) {
    let g = this.amp.tick() * this.velG * this.tremolo;
    if (this.fadeStep) { this.fade -= this.fadeStep; if (this.fade <= 0) { this.fade = 0; this.active = false; } g *= this.fade; }
    L[i] += xl * g; R[i] += xr * g;
    if (this.amp.st === 0) { this.active = false; }
    return this.active;
  }
  // The analog and wavetable loop. Hot: everything it reads per sample is a local; the amplitude envelope is inlined.
  renderVA(L, R, a, b, P) {
    const ph = this.ph, inc = this.inc, nu = P.uni, gl = P.uniL, gr = P.uniR, w1 = P.w1, wt = P.eng === 'wt';
    const o2 = P.o2, w2 = P.w2, l2 = o2 ? o2.lv : 0, l1 = P.o1.lv, sub = P.sub, subSine = P.subW === 'sine', nz = P.noise, stereo = P.stereo;
    const rng = this.rng, flt = !!P.flt, svf = P.svf, hpT = P.hpTrack, ring = P.ring, drive = P.drive, panL = P.panL, panR = P.panR;
    const fL = this.fL, fR = this.fR, sL = this.sL, sR = this.sR, hpL = this.hpL, hpR = this.hpR;
    const amp = this.amp, ka = amp.ka, kd = amp.kd, kr = amp.kr, as = amp.s;
    let av = amp.v, ast = amp.st, cc = this.cc, fade = this.fade;
    const fstep = this.fadeStep;
    let tab = null; if (wt) tab = this.tab || (this.tab = wavetable(P.wt.id));
    let pw = this.pw, g0 = this.velG * this.tremolo, wpos = this.wpos, mip = this.mip;
    let done = false;
    for (let i = a; i < b; i++) {
      if (--cc <= 0) { this.ctl(); cc = this.cc; pw = this.pw; g0 = this.velG * this.tremolo; wpos = this.wpos; mip = this.mip; }
      let xl = 0, xr = 0;
      for (let u = 0; u < nu; u++) {
        const dt = inc[u];
        let p = ph[u] + dt; if (p >= 1) p -= 1; ph[u] = p;
        let y;
        if (wt) {
          const f0 = wpos | 0, f1 = f0 + 1 < tab.F ? f0 + 1 : f0, fu = wpos - f0;
          const A = tab.data[f0][mip], B = tab.data[f1][mip];
          const x = p * WN, k = x | 0, d = x - k;
          const ya = A[k] + (A[k + 1] - A[k]) * d, yb = B[k] + (B[k + 1] - B[k]) * d;
          y = ya + (yb - ya) * fu;
        } else if (w1 === 0) y = 2 * p - 1 - blep(p, dt);
        else if (w1 === 1) { let q = p - pw; if (q < 0) q += 1; y = (p < pw ? 1 : -1) + blep(p, dt) - blep(q, dt); }
        else if (w1 === 2) y = 4 * (p < 0.5 ? p : 1 - p) - 1;
        else y = sin1(p);
        xl += y * gl[u]; xr += y * gr[u];
      }
      xl *= l1; xr *= l1;
      if (o2) {
        const dt = inc[7];
        let p = ph[7] + dt; if (p >= 1) p -= 1; ph[7] = p;
        let y;
        if (w2 === 0) y = 2 * p - 1 - blep(p, dt);
        else if (w2 === 1) { let q = p - pw; if (q < 0) q += 1; y = (p < pw ? 1 : -1) + blep(p, dt) - blep(q, dt); }
        else if (w2 === 2) y = 4 * (p < 0.5 ? p : 1 - p) - 1;
        else y = sin1(p);
        if (ring) y *= (xl + xr) * 0.5;
        xl += y * l2; xr += y * l2;
      }
      if (sub) {
        const dt = inc[8];
        let p = ph[8] + dt; if (p >= 1) p -= 1; ph[8] = p;
        const y = subSine ? sin1(p) : (p < 0.5 ? 1 : -1) + blep(p, dt) - blep(p < 0.5 ? p + 0.5 : p - 0.5, dt);
        xl += y * sub; xr += y * sub;
      }
      if (nz) { const y = rng.bi() * nz; xl += y; xr += y; }
      if (hpT) { xl = hpL.hp(xl); xr = stereo ? hpR.hp(xr) : xl; }
      if (flt) {
        if (svf) { xl = sL.run(xl); xr = stereo ? sR.run(xr) : xl; }
        else { xl = fL.run(xl * drive); xr = stereo ? fR.run(xr * drive) : xl; }
      }
      if (!stereo) xr = xl;
      // amplitude envelope (inlined Env.tick)
      if (ast === 1) { av += (1.25 - av) * ka; if (av >= 1) { av = 1; ast = 2; } }
      else if (ast === 2) av += (as - av) * kd;
      else if (ast === 3) { av -= av * kr; if (av < 1e-5) { av = 0; ast = 0; } }
      let g = av * g0;
      if (fstep) { fade -= fstep; if (fade <= 0) { fade = 0; done = true; } g *= fade; }
      L[i] += xl * g * panL; R[i] += xr * g * panR;
      if (ast === 0 || done) { done = true; break; }
    }
    amp.v = av; amp.st = ast; this.cc = cc; this.fade = fade;
    if (done) this.active = false;
  }
  renderFM(L, R, a, b, P) {
    const ph = this.ph, inc = this.inc, ops = P.ops, alg = FM_ALG[P.alg], o = this.opOut, env = this.op, fbAmt = P.fb;
    const ncar = alg.car.length, cg = 1 / Math.sqrt(ncar);
    const vel = this.vel;
    for (let i = a; i < b; i++) {
      if (--this.cc <= 0) {
        this.ctl();
        let live = false; for (let j = 0; j < ncar; j++) { const e = env[alg.car[j]]; if (e.st === 1 || e.v > 2e-4) live = true; }
        if (!live) { this.active = false; break; }
      }
      // top-down: operator 3 (with feedback) first
      for (let k = 3; k >= 0; k--) {
        const q = ops[k];
        let m = 0;
        const mods = alg.mod[k];
        for (let j = 0; j < mods.length; j++) m += o[mods[j]];
        if (k === 3 && fbAmt) m += (this.fb[0] + this.fb[1]) * 0.5 * fbAmt;
        let p = ph[k] + inc[k]; if (p >= 1) p -= 1; ph[k] = p;
        const lv = q.lv * (1 - q.vel + q.vel * vel) * env[k].tick();
        o[k] = sin1(p + m) * lv;
        if (k === 3) { this.fb[1] = this.fb[0]; this.fb[0] = o[k]; }
      }
      let y = 0; for (let j = 0; j < ncar; j++) y += o[alg.car[j]];
      y *= cg;
      if (P.flt) y = P.svf ? this.sL.run(y) : this.fL.run(y);
      // carriers carry their own envelopes; the amp envelope is a gate (or a slow swell for pads)
      if (!this.out(L, R, i, y * P.panL, y * P.panR)) break;
      if (this.rel && env[alg.car[0]].st === 0) { this.active = false; break; }
    }
  }
  renderOrgan(L, R, a, b, P) {
    const ph = this.ph, inc = this.inc, lv = P.lvNow, rng = this.rng, panL = P.panL, panR = P.panR, clickLv = P.clickLv;
    const pc = P.perc, ph3 = pc ? (pc.h === 3 ? 4 : 3) : 0; // percussion: the 4' (2nd) or 2⅔' (3rd) drawbar's wheel
    const amp = this.amp, ka = amp.ka, kd = amp.kd, kr = amp.kr, as = amp.s;
    let av = amp.v, ast = amp.st, cc = this.cc, fade = this.fade, g0 = this.velG * this.tremolo, done = false;
    const fstep = this.fadeStep, ct = this.ct, op = this.op9, ce = this.ctEnd, bl = this.bounce;
    let kt = this.kt, opening = this.opening;
    for (let i = a; i < b; i++) {
      if (--cc <= 0) { this.ctl(); cc = this.cc; g0 = this.velG * this.tremolo; if (pc && this.perc) this.perc *= pc.k; }
      let y = 0, gp = 1;
      if (kt >= ce && !opening) {
        for (let k = 0; k < 9; k++) { let p = ph[k] + inc[k]; if (p >= 1) p -= 1; ph[k] = p; y += sin1(p) * lv[k]; }
      } else {
        // contacts closing (and bouncing) or opening: each drawbar's wheel is in or out on its own
        let open = 0;
        for (let k = 0; k < 9; k++) {
          let p = ph[k] + inc[k]; if (p >= 1) p -= 1; ph[k] = p;
          const c = ct[k];
          let on = kt < c ? 0 : kt < c + bl ? (rng.next() < 0.6 ? 1 : 0) : 1;
          if (opening && kt >= op[k]) { on = 0; open++; }
          if (k === ph3) gp = on;
          if (on) y += sin1(p) * lv[k];
        }
        if (open === 9) { done = true; }
      }
      if (pc && this.perc > 1e-4) y += sin1(ph[ph3]) * this.perc * pc.lv * gp;
      if (this.click > 0) { y += rng.bi() * 0.09 * clickLv * (this.click / (0.0025 * SR)); this.click--; }
      kt++;
      if (ast === 1) { av += (1.25 - av) * ka; if (av >= 1) { av = 1; ast = 2; } }
      else if (ast === 2) av += (as - av) * kd;
      else if (ast === 3) { av -= av * kr; if (av < 1e-5) { av = 0; ast = 0; } }
      let g = av * g0;
      if (fstep) { fade -= fstep; if (fade <= 0) { fade = 0; done = true; } g *= fade; }
      L[i] += y * g * panL; R[i] += y * g * panR;
      if (ast === 0 || done) { done = true; break; }
    }
    amp.v = av; amp.st = ast; this.cc = cc; this.fade = fade; this.kt = kt;
    if (done) this.active = false;
  }
  renderChip(L, R, a, b, P) {
    const ph = this.ph, C = P.chip, rng = this.rng;
    for (let i = a; i < b; i++) {
      if (--this.cc <= 0) this.ctl();
      const dt = this.inc[0];
      let p = ph[0] + dt; if (p >= 1) p -= 1; ph[0] = p;
      let y;
      if (C.w === 'pulse') { const pw = this.pw; let q = p - pw; if (q < 0) q += 1; y = (p < pw ? 1 : -1) + blep(p, dt) - blep(q, dt); }
      else if (C.w === 'tri') y = NES_TRI[(p * 32) | 0];
      else if (C.w === 'wave') y = C.wave[(p * 32) | 0];
      else {
        // LFSR noise, clocked at a rate set by the note (short mode loops 93 steps: the metallic tone)
        this.nacc += dt * 32;
        while (this.nacc >= 1) { this.nacc -= 1; const fbk = ((this.lfsr ^ (this.lfsr >> (C.short ? 6 : 1))) & 1); this.lfsr = (this.lfsr >> 1) | (fbk << 14); this.nout = this.lfsr & 1 ? 1 : -1; }
        y = this.nout;
      }
      // 4-bit volume: the envelope moves in sixteen steps
      const g = Math.round(this.amp.tick() * 15) / 15 * this.velG;
      let gg = g;
      if (this.fadeStep) { this.fade -= this.fadeStep; if (this.fade <= 0) { this.fade = 0; this.active = false; } gg *= this.fade; }
      L[i] += y * gg * P.panL * 0.5; R[i] += y * gg * P.panR * 0.5;
      if (this.amp.st === 0) this.active = false;
      if (!this.active) break;
    }
  }
}

// ───────── effects ─────────
/** A modulated delay line read with linear interpolation (chorus, ensemble, flanger, wow, rotary doppler). */
class Line {
  constructor(sec) { this.n = 1 << Math.ceil(Math.log2(Math.max(64, sec * SR))); this.m = this.n - 1; this.b = new Float32Array(this.n); this.w = 0; }
  push(x) { this.b[this.w] = x; this.w = (this.w + 1) & this.m; }
  read(d) { const p = this.w - 1 - d, i = Math.floor(p), f = p - i, b = this.b, m = this.m; const a = b[i & m]; return a + (b[(i + 1) & m] - a) * f; }
}
/** The bucket-brigade stereo chorus of 80s polysynths: two delay lines swept in opposite directions by one triangle,
 *  each through the BBD's anti-alias filtering, added to the dry signal. Modes as on the Juno-60: I (0.5 Hz), II (0.83 Hz),
 *  I+II (fast, shallow vibrato). */
class Chorus {
  constructor() { this.l = new Line(0.03); this.r = new Line(0.03); this.p = 0; this.fl = new OneP().set(7600); this.fr = new OneP().set(7600); this.set('I'); }
  set(mode, mix = 0.5) {
    const M = { I: [0.513, 1.66, 5.35], II: [0.863, 1.66, 5.35], 'I+II': [9.75, 3.3, 3.7], wide: [0.33, 2.5, 9], slow: [0.18, 3, 7.5] }[mode] || [0.513, 1.66, 5.35];
    this.rate = M[0]; this.lo = M[1] * 0.001 * SR; this.hi = M[2] * 0.001 * SR; this.mix = mix;
  }
  run(L, R, n) {
    const dr = this.rate * INV, lo = this.lo, span = this.hi - this.lo, mx = this.mix, dry = 1 - mx * 0.35;
    const bl = this.l.b, br = this.r.b, m = this.l.m, Gl = this.fl.G, Gr = this.fr.G;
    let w = this.l.w, p = this.p, sl = this.fl.s, sr = this.fr.s;
    for (let i = 0; i < n; i++) {
      p += dr; if (p >= 1) p -= 1;
      const tri = p < 0.5 ? p * 2 : 2 - p * 2;
      const x = (L[i] + R[i]) * 0.5;
      bl[w] = x; br[w] = x; w = (w + 1) & m;
      // read both taps (linear interpolation), then the bucket-brigade's low-pass
      let q = w - 1 - (lo + span * tri), k = Math.floor(q), f = q - k, a0 = bl[k & m];
      const yl = a0 + (bl[(k + 1) & m] - a0) * f;
      q = w - 1 - (lo + span * (1 - tri)); k = Math.floor(q); f = q - k; a0 = br[k & m];
      const yr = a0 + (br[(k + 1) & m] - a0) * f;
      let v = (yl - sl) * Gl; const wl = v + sl; sl = wl + v;
      v = (yr - sr) * Gr; const wr = v + sr; sr = wr + v;
      L[i] = L[i] * dry + wl * mx; R[i] = R[i] * dry + wr * mx;
    }
    this.l.w = w; this.r.w = w; this.p = p; this.fl.s = sl; this.fr.s = sr;
  }
}
/** String-machine ensemble: three delay taps swept by three phases of a slow and a fast LFO. */
class Ensemble {
  constructor() { this.d = new Line(0.03); this.p1 = 0; this.p2 = 0; this.mix = 0.6; }
  run(L, R, n) {
    const a = 0.6 * INV, b = 6.3 * INV, base = 0.006 * SR, mx = this.mix;
    for (let i = 0; i < n; i++) {
      this.p1 += a; if (this.p1 >= 1) this.p1 -= 1; this.p2 += b; if (this.p2 >= 1) this.p2 -= 1;
      this.d.push((L[i] + R[i]) * 0.5);
      let t0 = 0, t1 = 0, t2 = 0;
      for (let k = 0; k < 3; k++) {
        const off = k / 3, d = base * (1 + 0.5 * sin1(this.p1 + off) + 0.08 * sin1(this.p2 + off));
        const y = this.d.read(d);
        if (k === 0) t0 = y; else if (k === 1) t1 = y; else t2 = y;
      }
      L[i] = L[i] * (1 - mx * 0.5) + (t0 + t1 * 0.5) * mx * 0.8; R[i] = R[i] * (1 - mx * 0.5) + (t2 + t1 * 0.5) * mx * 0.8;
    }
  }
}
/** Phaser: six first-order all-pass stages swept between about 200 Hz and 2.4 kHz, with feedback. */
class Phaser {
  constructor() { this.zl = new Float64Array(6); this.zr = new Float64Array(6); this.p = 0; this.fbL = 0; this.fbR = 0; this.rate = 0.35; this.depth = 1; this.fb = 0.45; this.mix = 0.5; this.stages = 6; this.cc = 0; }
  run(L, R, n) {
    for (let i = 0; i < n; i++) {
      if (--this.cc <= 0) {
        this.cc = CTL; this.p += this.rate * CTL * INV; if (this.p >= 1) this.p -= 1;
        const s = 0.5 + 0.5 * sin1(this.p), s2 = 0.5 + 0.5 * sin1(this.p + 0.25);
        const fl = 200 * Math.pow(12, s * this.depth), fr = 200 * Math.pow(12, s2 * this.depth);
        const tl = Math.tan((Math.PI * fl) / SR), tr = Math.tan((Math.PI * fr) / SR);
        this.al = (tl - 1) / (tl + 1); this.ar = (tr - 1) / (tr + 1);
      }
      let x = L[i] + this.fbL * this.fb, y = R[i] + this.fbR * this.fb;
      for (let k = 0; k < this.stages; k++) {
        const ol = this.al * x + this.zl[k]; this.zl[k] = x - this.al * ol; x = ol;
        const or = this.ar * y + this.zr[k]; this.zr[k] = y - this.ar * or; y = or;
      }
      this.fbL = x; this.fbR = y;
      L[i] = L[i] * (1 - this.mix * 0.5) + x * this.mix; R[i] = R[i] * (1 - this.mix * 0.5) + y * this.mix;
    }
  }
}
/** Tempo delay, ping-pong, with a darkening (tape or bucket-brigade) feedback path. */
class Delay {
  constructor() { this.l = new Line(1.6); this.r = new Line(1.6); this.tl = new OneP().set(3600); this.tr = new OneP().set(3600); this.hl = new OneP().set(160); this.hr = new OneP().set(160); this.time = 0.375; this.fb = 0.3; this.mix = 0.2; this.pp = true; this.mod = 0; this.p = 0; }
  run(L, R, n) {
    const d = clamp(this.time, 0.01, 1.5) * SR, fb = this.fb, mx = this.mix;
    for (let i = 0; i < n; i++) {
      this.p += 0.31 * INV; if (this.p >= 1) this.p -= 1;
      const md = d * (1 + this.mod * 0.002 * sin1(this.p));
      const yl = this.l.read(md), yr = this.r.read(md);
      const inL = L[i], inR = R[i];
      const fl = this.hl.hp(this.tl.lp(yl)), fr = this.hr.hp(this.tr.lp(yr));
      if (this.pp) { this.l.push((inL + inR) * 0.5 + fr * fb); this.r.push(fl * fb); }
      else { this.l.push(inL + fl * fb); this.r.push(inR + fr * fb); }
      L[i] = inL + yl * mx; R[i] = inR + yr * mx;
    }
  }
}
/** Tape: wow and flutter, soft saturation and the high end it loses. */
class Tape {
  constructor() { this.l = new Line(0.02); this.r = new Line(0.02); this.p = 0; this.q = 0; this.ll = new OneP().set(9000); this.lr = new OneP().set(9000); this.amt = 0.3; }
  run(L, R, n) {
    const base = 0.004 * SR, a = this.amt;
    for (let i = 0; i < n; i++) {
      this.p += 0.55 * INV; if (this.p >= 1) this.p -= 1; this.q += 6.5 * INV; if (this.q >= 1) this.q -= 1;
      const d = base * (1 + a * (0.5 * sin1(this.p) + 0.08 * sin1(this.q)));
      this.l.push(L[i]); this.r.push(R[i]);
      L[i] = this.ll.lp(sat(this.l.read(d) * (1 + a)) / (1 + a * 0.7));
      R[i] = this.lr.lp(sat(this.r.read(d) * (1 + a)) / (1 + a * 0.7));
    }
  }
}
/** Crusher: sample-and-hold to a lower rate and fewer bits (12-bit drum machines, 8-bit consoles, lo-fi). */
class Crush {
  constructor() { this.bits = 12; this.rate = 26040; this.acc = 0; this.hl = 0; this.hr = 0; }
  run(L, R, n) {
    const step = this.rate * INV, q = Math.pow(2, this.bits - 1);
    for (let i = 0; i < n; i++) {
      this.acc += step;
      if (this.acc >= 1) { this.acc -= Math.floor(this.acc); this.hl = Math.round(L[i] * q) / q; this.hr = Math.round(R[i] * q) / q; }
      L[i] = this.hl; R[i] = this.hr;
    }
  }
}
/** Rotary speaker (organ v2). An 800 Hz crossover splits the tube amp's output between a rotating horn and a woofer
 *  firing into a rotating drum. The horn is the show: about half a millisecond of doppler each way (some 35 cents at
 *  speed), and a beam that turns away from each microphone, so the far side of its turn is quieter and duller, with a
 *  softer second image off the cabinet wall. The drum mostly throbs. Two microphones on the horn, left and right, and
 *  one on the drum, as the records were made. The horn reaches speed in about a second; the heavy drum takes four or
 *  five and coasts longer still, so a change of speed blooms rather than switches. 'stop' is the brake. */
class Rotary {
  constructor() {
    this.h = new Line(0.01); this.d = new Line(0.01); this.ph = 0.13; this.pd = 0.61; this.sh = 0.8; this.sd = 0.67; this.fast = false; this.stop = false;
    this.x1 = new OneP().set(800); this.x2 = new OneP().set(800); this.hc = new OneP().set(6500);
    this.dl = new OneP().set(1400); this.dr = new OneP().set(1400); this.drive = 1.4;
  }
  run(L, R, n) {
    const th = this.stop ? 0 : this.fast ? 6.7 : 0.8, td = this.stop ? 0 : this.fast ? 5.7 : 0.67;
    const up = th > this.sh;
    this.sh += (th - this.sh) * (1 - Math.exp(-n / ((up ? 0.32 : 0.6) * SR)));
    this.sd += (td - this.sd) * (1 - Math.exp(-n / ((td > this.sd ? 1.45 : 2.1) * SR)));
    const D0 = 0.0016 * SR, Dh = 0.00052 * SR, Dd = 0.0003 * SR, W = 0.0013 * SR, mic = 0.04;
    for (let i = 0; i < n; i++) {
      const m = sat((L[i] + R[i]) * 0.5 * this.drive) / this.drive * 1.1;
      const lo = this.x2.lp(this.x1.lp(m)), hi = this.hc.lp(m - lo);
      this.ph += this.sh * INV; if (this.ph >= 1) this.ph -= 1; this.pd += this.sd * INV; if (this.pd >= 1) this.pd -= 1;
      this.h.push(hi); this.d.push(lo);
      // horn, seen from a left and a right microphone close together in front (14 degrees apart each way: wide
      // enough to swirl, narrow enough to hold together on a phone speaker)
      const cl = sin1(this.ph + 0.25 + mic), cr = sin1(this.ph + 0.25 - mic);
      const ql = 0.5 + 0.5 * cl, qr = 0.5 + 0.5 * cr;
      const hl = this.h.read(D0 - Dh * cl), hr = this.h.read(D0 - Dh * cr);
      // the cabinet wall's image: the horn's far side, a little later
      const wl = this.h.read(D0 + W + Dh * cl), wr = this.h.read(D0 + W + Dh * cr);
      const yl = hl * (0.3 + 0.7 * ql) + this.dl.lp(hl) * (1 - ql) * 0.45 + wl * 0.22;
      const yr = hr * (0.3 + 0.7 * qr) + this.dr.lp(hr) * (1 - qr) * 0.45 + wr * 0.22;
      // drum: one microphone in front, a slight spread for size
      const cd = sin1(this.pd + 0.25);
      const yd = this.d.read(D0 - Dd * cd) * (0.78 + 0.22 * cd);
      L[i] = yl * 1.3 + yd * 0.85; R[i] = yr * 1.3 + yd * 0.85;
    }
  }
}
/** The scanner vibrato and chorus of a B-3: a delay line of coils and capacitors swept about seven times a second by a
 *  rotating capacitor. V1 to V3 are the pitch wobble alone, deeper each step; C1 to C3 mix it with the dry signal, and
 *  the beating between the two is the shimmer of a jazz organ (C3 the classic). */
class Scanner {
  constructor() { this.l = new Line(0.004); this.p = 0; this.f = new OneP().set(6200); this.set('C3'); }
  set(mode) { const d = { 1: 0.35, 2: 0.6, 3: 1.0 }[String(mode).slice(1)] || 1; this.depth = d * 0.001 * SR; this.chorus = String(mode)[0] !== 'V'; }
  run(L, R, n) {
    const inc = 6.86 * INV, D = this.depth, c = this.chorus;
    for (let i = 0; i < n; i++) {
      const x = (L[i] + R[i]) * 0.5;
      this.l.push(x);
      this.p += inc; if (this.p >= 1) this.p -= 1;
      const tri = this.p < 0.5 ? this.p * 2 : 2 - this.p * 2;
      const w = this.f.lp(this.l.read(2 + D * tri));
      const y = c ? (x + w) * 0.62 : w;
      L[i] = y; R[i] = y;
    }
  }
}

// ───────── the patch compiler ─────────
const SUPER_DET = [-0.11002313, -0.06288439, -0.01952356, 0, 0.01991221, 0.06216538, 0.10745242];
const DIVS = { '1/4': 1, '1/8': 0.5, '3/16': 0.75, '1/8.': 0.75, '1/16': 0.25, '1/4.': 1.5, '1/8t': 1 / 3, '1/2': 2, '1/4t': 2 / 3 };
/** A registration (drawbars, percussion) as wheel levels. With percussion on, the 1' drawbar is cut (its contact keys
 *  the percussion) and, at normal percussion volume, the drawbars drop about 3 dB, as on a B-3. A drawbar pushed in
 *  still leaks a whisper of its wheel (crosstalk in the generator and the wiring), about 50 dB down. */
function organReg(bars, perc, leak) {
  const b = bars || [8, 8, 8, 0, 0, 0, 0, 0, 0];
  const lv = new Float32Array(9);
  let tot = 0;
  for (let i = 0; i < 9; i++) {
    const on = b[i] && !(perc && i === 8);
    lv[i] = on ? Math.pow(10, (-(8 - b[i]) * 3) / 20) : 0; tot += lv[i];
  }
  const norm = 1 / Math.max(1, Math.sqrt(tot) * 1.2) * (perc && !perc.soft ? 0.79 : 1);
  const lk = (leak ?? 1) * 0.0032;
  for (let i = 0; i < 9; i++) lv[i] = lv[i] ? lv[i] * norm : i ? lk : 0;
  // percussion decays to -60 dB in about 0.5 s (fast) or 1.5 s (slow), stepped once per control period
  const pc = perc ? { h: perc.h || 2, fast: perc.fast !== false, soft: !!perc.soft, lv: (perc.soft ? 0.5 : 1) * norm * 1.2 / (perc && !perc.soft ? 0.79 : 1), k: Math.exp(-CTL / ((perc.fast !== false ? 0.072 : 0.217) * SR)) } : null;
  return { lv, perc: pc, bars: b };
}
/** Turn a preset into the flat, numeric form a voice reads (once per patch change, never in the audio loop). */
function compile(src) {
  const P = { ...src };
  P.eng = src.eng || 'va';
  P.o1 = { w: 'saw', lv: 1, ...(src.o1 || {}) };
  P.o1mul = Math.pow(2, ((P.o1.oct || 0) * 12 + (P.o1.semi || 0)) / 12);
  P.o2 = src.o2 ? { w: 'saw', lv: 0.7, ...src.o2 } : null;
  const WAVE = { saw: 0, pulse: 1, tri: 2, sine: 3 };
  if (P.o2) P.o2mul = Math.pow(2, ((P.o2.oct || 0) * 12 + (P.o2.semi || 0) + (P.o2.det || 0) / 100) / 12);
  P.sub = src.sub || 0; P.subW = src.subW || 'sq'; P.noise = src.noise || 0; P.ring = !!src.ring;
  P.pw = src.pw ?? 0.5; P.pwEnv = src.pwEnv || 0;
  // unison: a supersaw is seven saws on Szabo's detune table, centre louder than the sides as the mix knob sets
  let uni = Math.max(1, Math.min(7, src.uni || 1));
  if (P.o1.w === 'super') { uni = 7; P.o1.w = 'saw'; P.hpTrack = true; }
  P.uni = uni;
  P.w1 = WAVE[P.o1.w] ?? 0; P.w2 = P.o2 ? WAVE[P.o2.w] ?? 0 : -1;
  const det = (src.det ?? (src.o1 && src.o1.w === 'super' ? 0.45 : 0.2)), spread = src.spread ?? (uni > 1 ? 0.8 : 0);
  P.uniMul = new Float64Array(7); P.uniL = new Float32Array(7); P.uniR = new Float32Array(7);
  const mixX = src.superMix ?? 0.6, cG = -0.55366 * mixX + 0.99785, sG = -0.73764 * mixX * mixX + 1.2841 * mixX + 0.044372;
  for (let u = 0; u < uni; u++) {
    const off = uni === 7 ? SUPER_DET[u] : uni === 1 ? 0 : (u / (uni - 1)) * 2 - 1;
    P.uniMul[u] = uni === 7 ? 1 + off * det * 0.9 : Math.pow(2, (off * det * 50) / 1200);
    const pan = uni === 1 ? 0 : (uni === 7 ? off / 0.11 : off) * spread;
    const g = uni === 7 ? (u === 3 ? cG : sG) / 2.2 : 1 / Math.sqrt(uni);
    P.uniL[u] = g * Math.sqrt(0.5 * (1 - clamp(pan, -1, 1))) * 1.414; P.uniR[u] = g * Math.sqrt(0.5 * (1 + clamp(pan, -1, 1))) * 1.414;
  }
  P.uniMax = uni > 1 ? Math.max(...Array.from(P.uniMul.slice(0, uni))) : 1;
  P.stereo = uni > 1 && spread > 0;
  // filter
  if (src.flt) {
    const F = { m: 'lad', fc: 2000, res: 0.1, env: 0, key: 0.3, vel: 0.3, acc: 0, ...src.flt };
    P.flt = F;
    P.svf = /^(lp12|bp|hp)$/.test(F.m); P.svfKind = F.m === 'bp' ? 1 : F.m === 'hp' ? 2 : 0;
    P.fm = F.m === 'acid' ? 'acid' : F.m === 'ota' ? 'ota' : 'lad'; P.fpole = F.m === 'lad12' ? 2 : 4;
  } else P.flt = null;
  P.drive = src.drive ?? 1;
  P.aenv = src.aenv || [0.003, 0.3, 0.8, 0.25];
  P.fenv = src.fenv || [0.003, 0.4, 0.3, 0.3];
  P.penv = src.penv || null;
  P.lfo = src.lfo ? { w: 'tri', rate: 5, delay: 0, fade: 0.3, pitch: 0, cut: 0, pwm: 0, amp: 0, ...src.lfo } : null;
  P.vibCents = 0;
  P.char = src.char ?? 0.3;
  P.free = src.free ?? (P.eng === 'va');
  P.hard = !!src.hard;
  P.velAmp = src.velAmp ?? 0.5;
  P.mono = !!src.mono; P.legato = !!src.legato;
  P.glideK = src.glide ? 1 - Math.exp(-CTL / (src.glide * SR)) : 0.35; P.glideAll = !!src.glideAll;
  P.poly = src.poly || (P.mono ? 1 : 8);
  P.panL = P.panR = 1;
  P.gain = dbg(src.gain || 0);
  P.keepFilter = !!src.keepFilter; P.retrigFilter = !!src.retrigFilter;
  if (P.eng === 'fm') {
    P.alg = src.alg || 0; P.fb = src.fb || 0;
    P.ops = [0, 1, 2, 3].map((i) => {
      const q = { ratio: 1, lv: 0, a: 0.001, d: 0.5, s: 0, r: 0.3, vel: 0.5, ks: 0, det: 0, ...((src.ops || [])[i] || {}) };
      q.dm = Math.pow(2, (q.det || 0) / 1200);
      return q;
    });
  }
  if (P.eng === 'organ') {
    Object.assign(P, organReg(src.bars, src.perc, src.leak));
    P.lvNow = Float32Array.from(P.lv);
    P.clickLv = src.click ?? 1;
    P.contacts = P.clickLv >= 0.5;
    P.aenv = src.aenv || [0.0006, 0.1, 1, 0.012];
    // every key of a manual can sound at once: a held chord, its left hand and a glissandus over it must not steal
    // each other's voices (Owner, 6 Dec: "some clipped notes")
    P.poly = src.poly || 16;
    P.free = true;
    P.char = 0; // the wheels are geared to one motor: no key is ever out of tune with another
  }
  if (P.eng === 'chip') {
    P.chip = { w: 'pulse', duty: 0.25, short: false, ...(src.chip || {}) };
    if (P.chip.w === 'wave') {
      const def = [0, 2, 4, 6, 8, 10, 12, 14, 15, 15, 15, 14, 13, 12, 11, 10, 9, 8, 7, 6, 5, 4, 3, 2, 1, 0, 0, 0, 0, 0, 0, 0];
      P.chip.wave = Float32Array.from(P.chip.table || def, (v) => (v - 7.5) / 7.5);
    }
    P.free = false;
  }
  if (P.eng === 'wt') P.wt = { id: 'sawsq', pos: 0, env: 0, lfo: 0, ...(src.wt || {}) };
  const fx = src.fx || {};
  P.fx = { drive: 0, chorus: null, chorusMix: 0.5, ens: 0, phaser: 0, phRate: 0.3, delay: null, tape: 0, crush: null, rotary: 0, pump: 0, width: 1, lowcut: 0, tone: 0, ...fx };
  if (P.fx.delay) P.fx.delay = { div: '3/16', fb: 0.3, mix: 0.18, pp: true, dark: 3600, ...P.fx.delay };
  return P;
}

// ───────── a part: voices, a patch, its effects ─────────
let STAMP = 0;
class Part {
  constructor(maxVoices = 12, seed = 1) {
    this.voices = Array.from({ length: maxVoices }, (_, i) => new Voice(i, (seed * 131 + i * 977 + 1) >>> 0));
    this.P = null; this.held = new Map(); this.order = []; this.tempo = 120;
    this.chorus = new Chorus(); this.ens = null; this.phaser = null; this.delay = null; this.tape = null; this.crusher = null; this.rot = null;
    this.toneL = new OneP(); this.toneR = new OneP(); this.lowL = new OneP(); this.lowR = new OneP();
    this.duckE = 0; this.tail = 0; this.gain = 1;
  }
  /** Load a patch (a preset id or object). Effects the patch needs are made here, outside the audio loop. */
  setPatch(src) {
    if (typeof src === 'string') src = PRESETS[src];
    if (!src) return false;
    const P = compile(src), same = this.P && this.P.id === P.id;
    this.P = P;
    const f = P.fx;
    if (f.chorus) this.chorus.set(f.chorus, f.chorusMix);
    if (f.ens && !this.ens) this.ens = new Ensemble();
    if (f.ens) this.ens.mix = f.ens;
    if (f.phaser) { this.phaser = this.phaser || new Phaser(); this.phaser.rate = f.phRate; this.phaser.mix = f.phaser; this.phaser.stages = f.phStages || 6; this.phaser.fb = f.phFb ?? 0.45; }
    if (f.delay) { this.delay = this.delay || new Delay(); const d = f.delay; this.delay.fb = d.fb; this.delay.mix = d.mix; this.delay.pp = d.pp; this.delay.tl.set(d.dark); this.delay.tr.set(d.dark); this.delay.mod = d.mod || 0; }
    if (f.tape) { this.tape = this.tape || new Tape(); this.tape.amt = f.tape; }
    if (f.crush) { this.crusher = this.crusher || new Crush(); this.crusher.bits = f.crush.bits || 12; this.crusher.rate = f.crush.rate || 26040; }
    if (f.rotary) { this.rot = this.rot || new Rotary(); if (!same) { this.rot.fast = f.rotary === 'fast'; this.rot.stop = false; } }
    if (f.vib) { this.scan = this.scan || new Scanner(); this.scan.set(f.vib); }
    if (P.eng === 'organ') {
      // the organ's own preamp: the expression pedal (loudness, and the highs falling away first as it comes back),
      // then the tube stage that breaks up harder the further the pedal goes down
      this.ex = this.ex || { v: 0.8, to: 0.8, k: 0, lpL: new OneP(), lpR: new OneP(), dcL: new OneP().set(18), dcR: new OneP().set(18) };
      if (!same) { this.ex.v = this.ex.to = 0.8; this.ex.k = 0; }
    }
    if (f.tone) { this.toneL.set(f.tone); this.toneR.set(f.tone); }
    if (f.lowcut) { this.lowL.set(f.lowcut); this.lowR.set(f.lowcut); }
    if (P.eng === 'wt') { wavetable(P.wt.id); for (const v of this.voices) v.tab = null; }
    this.setTempo(this.tempo);
    if (!same) { for (const v of this.voices) if (v.active) v.kill(25); this.held.clear(); this.order = []; }
    return true;
  }
  setTempo(bpm) {
    this.tempo = bpm || 120;
    const d = this.P && this.P.fx.delay;
    if (d && this.delay) this.delay.time = (60 / this.tempo) * (DIVS[d.div] || 0.75);
  }
  setRotary(fast) { if (this.rot) { this.rot.stop = fast === 'stop'; this.rot.fast = fast === true || fast === 'fast'; } }
  /** Organ: pull the drawbars to a new registration (they move over about a tenth of a second, as hands do) and set
   *  the percussion tab. Voices already sounding follow. */
  setReg(bars, perc, scanner) {
    const P = this.P; if (!P || P.eng !== 'organ') return;
    if (P.fx.vib && this.scan) this.scan.set(scanner || P.fx.vib);
    const r = organReg(bars, perc === undefined ? (P.perc ? { h: P.perc.h, fast: P.perc.fast, soft: P.perc.soft } : null) : perc, P.leak);
    P.lv = r.lv; P.perc = r.perc; P.bars = r.bars;
  }
  /** Organ: the expression pedal, 0 (heel down, about -19 dB) to 1 (toe down), reached over `sec` seconds. */
  setExpr(v, sec = 0.08) { const e = this.ex; if (!e) return; e.to = clamp(v, 0, 1); e.k = 1 - Math.exp(-128 / (Math.max(0.01, sec / 3) * SR)); }
  noteOn(n, v, o = {}) {
    const P = this.P; if (!P) return null;
    this.tail = 0;
    if (P.mono) {
      const vc = this.voices[0];
      const legato = !!((P.legato || o.slide) && vc.active && !vc.rel && this.order.length);
      this.order = this.order.filter((x) => x !== n); this.order.push(n);
      vc.stamp = ++STAMP;
      vc.start(P, n, v, { ...o, legato, from: (legato || P.glideAll) && vc.active ? vc.pitch : null });
      return vc;
    }
    // single-trigger percussion: it sounds only on keys pressed after every key was up (or with them, as a chord)
    if (P.eng === 'organ') { if (this.held.size === 0) this.percBlk = this.blk; o = { ...o, perc: this.blk - (this.percBlk ?? -99) <= 12 }; }
    const old = this.held.get(n);
    if (old && old.active && old.n === n) old.release();
    let vc = null, oldest = null, rel = null;
    const lim = Math.min(P.poly, this.voices.length);
    let count = 0;
    for (let i = 0; i < this.voices.length; i++) { const x = this.voices[i]; if (x.active) count++; }
    for (let i = 0; i < lim; i++) {
      const x = this.voices[i];
      if (!x.active) { vc = x; break; }
      if (x.rel && (!rel || x.stamp < rel.stamp)) rel = x;
      if (!oldest || x.stamp < oldest.stamp) oldest = x;
    }
    if (!vc) { vc = rel || oldest; if (vc.active) vc.kill(4); }
    vc.stamp = ++STAMP;
    vc.start(P, n, v, o);
    if (P.eng === 'organ') this.joinWheels(vc);
    this.held.set(n, vc);
    return vc;
  }
  /** A wheel already turning under another key is the same wheel: the new key joins it in phase. */
  joinWheels(vc) {
    for (let k = 0; k < 9; k++) {
      const w = vc.wheel[k];
      for (const x of this.voices) {
        if (x === vc || !x.active || x.P !== vc.P || x.fadeStep) continue;
        const j = x.wheel.indexOf(w);
        if (j >= 0) { vc.ph[k] = x.ph[j]; break; }
      }
    }
  }
  noteOff(n) {
    const P = this.P; if (!P) return;
    if (P.mono) {
      this.order = this.order.filter((x) => x !== n);
      const vc = this.voices[0];
      if (!vc.active || vc.target !== n) return;
      if (this.order.length && P.legato) vc.start(P, this.order[this.order.length - 1], vc.vel, { legato: true });
      else vc.release();
      return;
    }
    const vc = this.held.get(n);
    if (vc && vc.n === n) vc.release();
    this.held.delete(n);
  }
  allOff(ms = 30) { for (const v of this.voices) if (v.active) v.kill(ms); this.held.clear(); this.order = []; }
  releaseAll() { for (const v of this.voices) if (v.active) v.release(); this.held.clear(); this.order = []; }
  /** Organ: drawbars glide to their registration; scanner; expression pedal; the preamp's asymmetric tube stage. */
  organAmp(L, R, n, f) {
    const P = this.P, lv = P.lv, now = P.lvNow, kb = 1 - Math.exp(-n / (0.035 * SR));
    for (let k = 0; k < 9; k++) now[k] += (lv[k] - now[k]) * kb;
    if (f.vib && this.scan) this.scan.run(L, R, n);
    const e = this.ex;
    if (e.k) { e.v += (e.to - e.v) * e.k; if (Math.abs(e.to - e.v) < 1e-4) { e.v = e.to; e.k = 0; } }
    // the voices arrive hot (a chord of full drawbars peaks near 4): the preamp sees them at a tube's working level
    const ev = e.v, gain = (0.08 + 0.92 * Math.pow(ev, 1.6)) / 0.7238 * 0.7;
    e.lpL.set(2600 + 15000 * ev * ev); e.lpR.G = e.lpL.G;
    const dr = f.drive || 0, g = 1 + dr * 7 * (0.35 + 0.65 * ev), bias = 0.16 * Math.min(1, dr * 3);
    const s0 = sat(bias), k = 0.5 / (sat(g * 0.5 + bias) - s0);
    for (let i = 0; i < n; i++) {
      const l = e.lpL.lp(L[i] * gain), r = e.lpR.lp(R[i] * gain);
      L[i] = e.dcL.hp((sat(g * l + bias) - s0) * k); R[i] = e.dcR.hp((sat(g * r + bias) - s0) * k);
    }
  }
  /** A kick drum just hit: patches with a pump duck under it (the sidechain of dance music). */
  duck() { if (this.P && this.P.fx.pump) this.duckE = 1; }
  /** Pitch bend of every sounding voice (semitones). */
  bend(semi) { for (const v of this.voices) if (v.active) v.bend = semi; }
  busy() { if (this.voices.some((v) => v.active)) return true; return this.tail > 0; }
  render(L, R, a, b) { for (let i = 0; i < this.voices.length; i++) { const v = this.voices[i]; if (v.active) v.render(L, R, a, b); } }
  /** The part's effects, in place on its own stereo buffers. */
  fx(L, R, n) {
    this.blk = (this.blk || 0) + 1;
    const P = this.P; if (!P) return;
    const f = P.fx;
    const live = this.voices.some((v) => v.active);
    if (live) this.tail = Math.round(SR * (f.delay ? 4 : f.rotary || f.ens || f.chorus || f.vib ? 0.6 : 0.2));
    else this.tail = Math.max(0, this.tail - n);
    if (P.eng === 'organ') this.organAmp(L, R, n, f);
    else if (f.drive) { const g = 1 + f.drive * 6, k = 1 / sat(g * 0.5) * 0.5; for (let i = 0; i < n; i++) { L[i] = sat(L[i] * g) * k; R[i] = sat(R[i] * g) * k; } }
    if (f.rotary && this.rot) this.rot.run(L, R, n);
    if (f.ens && this.ens) this.ens.run(L, R, n);
    if (f.chorus) this.chorus.run(L, R, n);
    if (f.phaser && this.phaser) this.phaser.run(L, R, n);
    if (f.tape && this.tape) this.tape.run(L, R, n);
    if (f.crush && this.crusher) this.crusher.run(L, R, n);
    if (f.delay && this.delay) this.delay.run(L, R, n);
    if (f.tone) for (let i = 0; i < n; i++) { L[i] = this.toneL.lp(L[i]); R[i] = this.toneR.lp(R[i]); }
    if (f.lowcut) for (let i = 0; i < n; i++) { L[i] = this.lowL.hp(L[i]); R[i] = this.lowR.hp(R[i]); }
    if (f.width !== 1) { const w = f.width; for (let i = 0; i < n; i++) { const m = (L[i] + R[i]) * 0.5, s = (L[i] - R[i]) * 0.5 * w; L[i] = m + s; R[i] = m - s; } }
    const g = P.gain;
    if (f.pump) {
      // a ducking envelope: down fast, back up over about an eighth note
      const rec = Math.exp(-1 / ((60 / this.tempo) * 0.32 * SR)), depth = f.pump;
      let e = this.duckE;
      for (let i = 0; i < n; i++) { const d = 1 - depth * Math.pow(e, 0.6); L[i] *= g * d; R[i] *= g * d; e *= rec; }
      this.duckE = e;
    } else if (g !== 1) for (let i = 0; i < n; i++) { L[i] *= g; R[i] *= g; }
  }
}

// ───────── drum machines ─────────
class Bq {
  constructor() { this.b0 = 1; this.b1 = this.b2 = this.a1 = this.a2 = this.z1 = this.z2 = 0; }
  set(type, f, q) {
    const w = (TAU * clamp(f, 10, SR * 0.49)) / SR, cw = Math.cos(w), sw = Math.sin(w), al = sw / (2 * q);
    let b0, b1, b2; const a0 = 1 + al, a1 = -2 * cw, a2 = 1 - al;
    if (type === 'lp') { b0 = (1 - cw) / 2; b1 = 1 - cw; b2 = b0; } else if (type === 'hp') { b0 = (1 + cw) / 2; b1 = -(1 + cw); b2 = b0; } else { b0 = al; b1 = 0; b2 = -al; }
    this.b0 = b0 / a0; this.b1 = b1 / a0; this.b2 = b2 / a0; this.a1 = a1 / a0; this.a2 = a2 / a0; return this;
  }
  run(x) { const y = this.b0 * x + this.z1; this.z1 = this.b1 * x - this.a1 * y + this.z2; this.z2 = this.b2 * x - this.a2 * y; return y; }
  reset() { this.z1 = this.z2 = 0; }
}
// the six square-wave oscillators of the TR-808's cymbal and hi-hats (Werner, Abel & Smith 2014), and the cowbell's two
const METAL = [205.3, 304.4, 369.6, 522.7, 540, 800];
const kk = (tau) => Math.exp(-1 / (Math.max(1e-4, tau) * SR));
/** Kit recipes. Lanes: K kick, S snare, X rim, H/O/P hats, C crash, R ride, B bell (cowbell on a machine), T/M/F toms,
 *  L clap, Z second snare, Q tambourine, Y shaker. */
const DKITS = {
  // every decay (d, td, nd) is a time constant in seconds: a sound is about 60 dB down after 7 of them
  e808: { name: '808 drum machine', room: 0.12, K: { f: 49, pf: 1.45, pt: 0.008, d: 0.24, click: 0.22, drive: 1.3, lv: 1.15 }, S: { t: [185, 335], td: [0.045, 0.03], tl: [1.05, 0.675], nd: 0.055, hp: 1900, lp: 11000, nl: 0.93 },
    Z: { t: [240, 410], td: [0.03, 0.022], tl: [0.6, 0.4], nd: 0.035, hp: 2400, lp: 12000, nl: 0.868 }, L: { bursts: 3, gap: 0.011, d: 0.065, bp: 1100, q: 1.4, lv: 1.36 },
    X: { f: 1700, d: 0.012, f2: 500, lv: 0.6 }, H: { d: 0.014, bp: 7600, hp: 6000, lv: 0.91 }, O: { d: 0.09, bp: 7600, hp: 6000, lv: 0.77 }, P: { d: 0.009, bp: 7200, hp: 5600, lv: 0.63 },
    C: { d: 0.42, bp: 3600, hp: 1800, lv: 0.24 }, R: { d: 0.3, bp: 5200, hp: 3600, lv: 0.32 }, B: { bell: true, d: 0.07, lv: 0.32 },
    T: { f: 185, pf: 1.12, d: 0.11, nz: 0.05 }, M: { f: 130, pf: 1.12, d: 0.13, nz: 0.05 }, F: { f: 92, pf: 1.12, d: 0.16, nz: 0.05 },
    Q: { d: 0.035, bp: 9000, hp: 7000, lv: 0.6 }, Y: { d: 0.014, hp: 5500, lv: 0.6 } },
  e909: { name: '909 drum machine', room: 0.15, K: { f: 52, pf: 5, pt: 0.026, d: 0.15, click: 0.6, drive: 2.2, lv: 1.1 }, S: { t: [190, 345], td: [0.04, 0.026], tl: [0.975, 0.525], nd: 0.075, hp: 1400, lp: 13000, nl: 1.275, pf: 1.25 },
    Z: { t: [230, 400], td: [0.03, 0.02], tl: [0.5, 0.3], nd: 0.05, hp: 2000, lp: 14000, nl: 1.12 }, L: { bursts: 4, gap: 0.009, d: 0.07, bp: 1300, q: 1.1, lv: 1.445 },
    X: { f: 1900, d: 0.011, f2: 640, lv: 0.6 }, H: { d: 0.016, bp: 9200, hp: 7600, lv: 0.98, mul: 1.55, bits: 6 }, O: { d: 0.085, bp: 9200, hp: 7600, lv: 0.84, mul: 1.55, bits: 6 }, P: { d: 0.011, bp: 8800, hp: 7000, lv: 0.63, mul: 1.55, bits: 6 },
    C: { d: 0.38, bp: 6200, hp: 3000, lv: 0.22, mul: 1.9, bits: 6, nz: 0.5 }, R: { d: 0.34, bp: 7200, hp: 4200, lv: 0.34, mul: 1.7, bits: 6 }, B: { d: 0.22, bp: 5200, hp: 3200, lv: 0.16, mul: 2.3, bits: 6 },
    T: { f: 160, pf: 1.9, pt: 0.05, d: 0.1, nz: 0.1 }, M: { f: 115, pf: 1.9, pt: 0.05, d: 0.12, nz: 0.1 }, F: { f: 82, pf: 1.9, pt: 0.05, d: 0.14, nz: 0.1 },
    Q: { d: 0.035, bp: 9500, hp: 7000, lv: 0.6, mul: 1.6 }, Y: { d: 0.014, hp: 6000, lv: 0.6 } },
  e80s: { name: '80s drum machine', room: 0.1, K: { f: 58, pf: 2.2, pt: 0.014, d: 0.11, click: 0.5, drive: 1.6, lv: 1.1 }, S: { t: [205, 360], td: [0.035, 0.022], tl: [0.9, 0.45], nd: 0.035, hp: 1100, lp: 9000, nl: 1.08, gate: 0.24, gl: 0.5 },
    Z: { t: [220, 380], td: [0.03, 0.02], tl: [0.5, 0.3], nd: 0.03, hp: 1500, lp: 10000, nl: 0.91, gate: 0.2, gl: 0.42 }, L: { bursts: 4, gap: 0.01, d: 0.045, bp: 1200, q: 1.1, lv: 1.36, gate: 0.22, gl: 0.45 },
    X: { f: 1600, d: 0.013, f2: 520, lv: 0.6 }, H: { d: 0.012, bp: 8400, hp: 6500, lv: 0.84, mul: 1.3 }, O: { d: 0.075, bp: 8400, hp: 6500, lv: 0.7, mul: 1.3 }, P: { d: 0.01, bp: 8000, hp: 6000, lv: 0.595, mul: 1.3 },
    C: { d: 0.4, bp: 5600, hp: 2600, lv: 0.22, mul: 1.7, nz: 0.45 }, R: { d: 0.3, bp: 6400, hp: 3800, lv: 0.32, mul: 1.6 }, B: { bell: true, d: 0.06, lv: 0.28 },
    // Simmons-style toms: a pitch that falls through the whole hit, plus noise
    T: { f: 200, pf: 1.9, pt: 0.16, d: 0.15, nz: 0.16 }, M: { f: 145, pf: 1.9, pt: 0.16, d: 0.17, nz: 0.16 }, F: { f: 100, pf: 1.9, pt: 0.18, d: 0.2, nz: 0.16 },
    Q: { d: 0.035, bp: 9000, hp: 7000, lv: 0.6 }, Y: { d: 0.014, hp: 5500, lv: 0.6 } },
  rbox: { name: 'Rhythm box', room: 0.18, K: { f: 68, pf: 1.2, pt: 0.006, d: 0.05, click: 0.05, drive: 1, lv: 1.05 }, S: { t: [250, 420], td: [0.025, 0.018], tl: [0.825, 0.45], nd: 0.03, hp: 2600, lp: 8000, nl: 0.75 },
    Z: { t: [300, 480], td: [0.02, 0.014], tl: [0.5, 0.3], nd: 0.022, hp: 3000, lp: 8000, nl: 0.63 }, L: { bursts: 2, gap: 0.012, d: 0.03, bp: 1500, q: 1.6, lv: 1.02 },
    X: { f: 1250, d: 0.02, f2: 820, lv: 0.65 }, H: { d: 0.008, bp: 9500, hp: 8000, lv: 0.77, mul: 1.4 }, O: { d: 0.045, bp: 9000, hp: 7000, lv: 0.63, mul: 1.4 }, P: { d: 0.007, bp: 9000, hp: 7000, lv: 0.525, mul: 1.4 },
    C: { d: 0.22, bp: 6000, hp: 3500, lv: 0.18, mul: 1.6 }, R: { d: 0.18, bp: 7000, hp: 4500, lv: 0.3, mul: 1.6 }, B: { bell: true, d: 0.04, lv: 0.28 },
    T: { f: 330, pf: 1.05, d: 0.045, nz: 0.02 }, M: { f: 250, pf: 1.05, d: 0.05, nz: 0.02 }, F: { f: 180, pf: 1.05, d: 0.06, nz: 0.02 },
    Q: { d: 0.028, bp: 8500, hp: 6500, lv: 0.6 }, Y: { d: 0.011, hp: 6000, lv: 0.52 } },
  // an 8-bit console's drums: its triangle channel swept down (kick, toms) and its noise channel (an LFSR clocked at nf;
  // short mode loops 93 steps, a metallic buzz), each with a 16-step volume envelope
  chip: { name: '8-bit console', room: 0.04, chip: true,
    K: { f: 58, pf: 5, pt: 0.018, d: 0.07, tl: 1, lv: 1.2 }, S: { f: 190, pf: 2, pt: 0.012, d: 0.03, tl: 0.5, nf: 22000, nd: 0.07, nl: 0.75, lv: 1.1 },
    Z: { nf: 30000, nd: 0.05, nl: 0.7, lv: 0.9 }, L: { nf: 14000, nd: 0.08, nl: 0.8, lv: 1.05 }, X: { f: 900, pf: 1.5, pt: 0.004, d: 0.012, tl: 0.6, nf: 44000, nd: 0.008, nl: 0.3, lv: 0.9 },
    H: { nf: 60000, short: true, nd: 0.012, nl: 0.5, lv: 0.85 }, O: { nf: 60000, short: true, nd: 0.07, nl: 0.45, lv: 0.75 }, P: { nf: 52000, short: true, nd: 0.009, nl: 0.4, lv: 0.6 },
    C: { nf: 40000, nd: 0.34, nl: 0.42, lv: 0.6 }, R: { nf: 70000, short: true, nd: 0.16, nl: 0.36, lv: 0.6 }, B: { f: 800, pf: 1, pt: 0.01, d: 0.06, tl: 0.6, lv: 0.75 },
    T: { f: 170, pf: 2.2, pt: 0.05, d: 0.09, tl: 1, nf: 9000, nd: 0.015, nl: 0.2, lv: 1 }, M: { f: 125, pf: 2.2, pt: 0.05, d: 0.1, tl: 1, nf: 8000, nd: 0.015, nl: 0.2, lv: 1 }, F: { f: 90, pf: 2.2, pt: 0.05, d: 0.12, tl: 1, nf: 7000, nd: 0.015, nl: 0.2, lv: 1 },
    Q: { nf: 80000, short: true, nd: 0.03, nl: 0.4, lv: 0.6 }, Y: { nf: 90000, nd: 0.014, nl: 0.35, lv: 0.6 } },
};
const DPAN = { K: 0, S: 0.04, Z: -0.1, X: 0.08, H: -0.32, O: -0.32, P: -0.28, R: 0.36, B: 0.3, C: -0.4, T: -0.22, M: 0.08, F: 0.3, L: 0.06, Q: 0.5, Y: -0.5 };
class DrumV {
  constructor() { this.active = false; this.f = [new Bq(), new Bq(), new Bq()]; this.ph = new Float64Array(6); this.t = 0; }
  start(lane, vel, kit, rng, side) {
    const p = kit[lane]; if (!p) { this.active = false; return; }
    this.lane = lane; this.p = p; this.v = vel; this.t = 0; this.i = 0; this.active = true; this.choke = 0; this.rng = rng;
    this.pan = DPAN[lane] || 0; if (lane === 'C' && side) this.pan = 0.38;
    const vr = 1 + (rng.next() - 0.5) * 0.02;
    this.vr = vr;
    for (let k = 0; k < 6; k++) this.ph[k] = rng.next();
    this.ka = kk((p.d || 0.01) * (0.85 + 0.25 * vel)); this.e = 1; this.e2 = 1;
    this.life = Math.round(SR * (Math.max(p.d || 0, p.nd || 0, p.td ? p.td[0] : 0) * 8 + (p.gate || 0) + 0.05));
    this.chip = !!kit.chip;
    if (this.chip) { this.kn = kk(p.nd || 0.01); this.lfsr = 1; this.nacc = 0; return; }
    if (lane === 'K' || 'TMF'.includes(lane)) this.f[0].set('lp', lane === 'K' ? 5200 : 7000, 0.7);
    if ('SZ'.includes(lane)) { this.f[0].set('hp', p.hp, 0.7); this.f[1].set('lp', p.lp, 0.6); this.f[2].set('bp', 1800, 0.8); this.kt = [kk(p.td[0]), kk(p.td[1])]; this.et = [1, 1]; this.kn = kk(p.nd * (0.8 + 0.3 * vel)); }
    if (lane === 'L') { this.f[0].set('bp', p.bp * vr, p.q); this.f[1].set('hp', 700, 0.7); }
    if (lane === 'X') { this.f[0].set('bp', p.f * vr, 7); this.f[1].set('bp', p.f2 * vr, 6); }
    if ('HOPCRQB'.includes(lane)) {
      if (p.bell) { this.f[0].set('bp', 2600, 1.2); }
      else { this.f[0].set('bp', p.bp * vr, 1.1); this.f[1].set('hp', p.hp, 0.7); }
    }
    if (lane === 'Y') { this.f[0].set('hp', p.hp, 0.7); }
  }
  chokeNow() { this.choke = Math.round(0.012 * SR); }
  render(L, R, a, b) {
    const p = this.p, lane = this.lane, rng = this.rng, v = this.v, f = this.f, ph = this.ph;
    const gl = Math.sqrt(0.5 * (1 - this.pan)) * 1.414, gr = Math.sqrt(0.5 * (1 + this.pan)) * 1.414;
    for (let i = a; i < b; i++) {
      const t = this.t; let y = 0;
      if (this.chip) {
        // the console's channels: a 4-bit triangle that sweeps down, and LFSR noise; volume in sixteen steps
        let tone = 0, nz = 0;
        if (p.tl) {
          const fr = p.f * (1 + (p.pf - 1) * Math.exp(-t / (p.pt || 0.01)));
          ph[0] += fr * INV; if (ph[0] >= 1) ph[0] -= 1;
          const tri = ph[0] < 0.5 ? ph[0] * 4 - 1 : 3 - ph[0] * 4;
          tone = (Math.round(tri * 7.5) / 7.5) * (Math.ceil(this.e * 15) / 15) * p.tl;
          this.e *= this.ka;
        }
        if (p.nl) {
          this.nacc += p.nf * INV;
          while (this.nacc >= 1) { this.nacc -= 1; const fb = (this.lfsr ^ (this.lfsr >> (p.short ? 6 : 1))) & 1; this.lfsr = (this.lfsr >> 1) | (fb << 14); }
          nz = (this.lfsr & 1 ? 1 : -1) * (Math.ceil(this.e2 * 15) / 15) * p.nl;
          this.e2 *= this.kn;
        }
        y = (tone + nz) * p.lv * (Math.round((0.4 + 0.6 * v) * 15) / 15) * 0.7;
      } else
      switch (lane) {
        case 'K': case 'T': case 'M': case 'F': {
          // a resonant sine whose pitch falls from pf×f to f; kick adds a click and some drive
          const fr = p.f * this.vr * (1 + (p.pf - 1) * Math.exp(-t / (p.pt || 0.01)));
          ph[0] += fr * INV; if (ph[0] >= 1) ph[0] -= 1;
          this.e *= this.ka;
          y = sin1(ph[0]) * this.e;
          if (lane === 'K') {
            if (t < 0.004) y += f[0].run((rng.bi() * 0.6 + (t < 0.0006 ? 1 : 0)) * p.click * (1 - t / 0.004));
            y = (sat(y * p.drive) / sat(p.drive)) * p.lv;
          } else if (p.nz) y += f[0].run(rng.bi()) * p.nz * Math.exp(-t / 0.04);
          y *= 0.55 + 0.45 * v;
          break;
        }
        case 'S': case 'Z': {
          let tone = 0;
          for (let k = 0; k < 2; k++) {
            const fr = p.t[k] * this.vr * (p.pf ? 1 + (p.pf - 1) * Math.exp(-t / 0.012) : 1);
            ph[k] += fr * INV; if (ph[k] >= 1) ph[k] -= 1;
            this.et[k] *= this.kt[k];
            tone += sin1(ph[k]) * this.et[k] * p.tl[k];
          }
          this.e *= this.kn;
          let nz = f[1].run(f[0].run(rng.bi())) * this.e * p.nl * (0.45 + 0.75 * v);
          if (p.gate) {
            // gated room: a dense, flat tail that is cut off hard (the 80s snare)
            const g = t < p.gate ? 1 : Math.exp(-(t - p.gate) / 0.012);
            nz += f[2].run(rng.bi()) * g * p.gl * Math.min(1, t / 0.008) * 0.6;
          }
          y = (tone * (0.6 + 0.4 * v) + nz) * 0.9;
          break;
        }
        case 'L': {
          // a clap: a few quick bursts, then the room
          const k = Math.floor(t / p.gap);
          let env;
          if (k < p.bursts) env = Math.exp(-(t - k * p.gap) / 0.0035);
          else env = Math.exp(-(t - p.bursts * p.gap) / p.d) * 0.7;
          if (p.gate && t > p.bursts * p.gap) env = (t < p.gate ? 0.65 : 0.65 * Math.exp(-(t - p.gate) / 0.012)) * p.gl;
          y = f[1].run(f[0].run(rng.bi())) * env * p.lv * 2.2 * (0.5 + 0.5 * v);
          break;
        }
        case 'X': {
          const ex = t < 0.0008 ? rng.bi() + 1 : 0;
          y = (f[0].run(ex) * 1.2 + f[1].run(ex) * 0.8) * p.lv * Math.exp(-t / p.d) * 3 * (0.6 + 0.4 * v);
          break;
        }
        case 'H': case 'O': case 'P': case 'C': case 'R': case 'Q': case 'B': {
          let m = 0;
          const mul = p.mul || 1;
          if (p.bell) {
            // cowbell: two square waves through a band-pass, a quick drop then a longer ring
            for (let k = 4; k < 6; k++) { ph[k] += METAL[k] * INV; if (ph[k] >= 1) ph[k] -= 1; m += ph[k] < 0.5 ? 1 : -1; }
            this.e *= this.ka;
            y = f[0].run(m) * (0.6 * Math.exp(-t / 0.012) + 0.4) * this.e * p.lv * 1.4;
          } else {
            for (let k = 0; k < 6; k++) { ph[k] += METAL[k] * mul * INV; if (ph[k] >= 1) ph[k] -= 1; m += ph[k] < 0.5 ? 1 : -1; }
            if (p.nz) m += rng.bi() * p.nz * 3;
            this.e *= this.ka;
            y = f[1].run(f[0].run(m * 0.25)) * this.e * p.lv * 2.2 * (0.45 + 0.55 * v);
            if (p.bits) { const q = 1 << (p.bits - 1); y = Math.round(y * q) / q; }
          }
          break;
        }
        case 'Y': {
          this.e *= this.ka;
          y = f[0].run(rng.bi()) * this.e * p.lv * (0.5 + 0.5 * v) * Math.min(1, t / 0.004);
          break;
        }
      }
      if (this.choke) { y *= this.choke / (0.012 * SR); if (--this.choke <= 0) { this.active = false; } }
      L[i] += y * gl; R[i] += y * gr;
      this.t += INV;
      if (++this.i > this.life) { this.active = false; break; }
      if (!this.active) break;
    }
  }
}
class Drums {
  constructor(n = 24, seed = 7) { this.v = Array.from({ length: n }, () => new DrumV()); this.rng = new Rng(seed); this.kit = DKITS.e808; this.side = 0; }
  setKit(id) { this.kit = DKITS[id] || DKITS.e808; }
  has(id) { return !!DKITS[id]; }
  hit(lane, vel, side) {
    if (lane === 'H' || lane === 'P') for (const d of this.v) if (d.active && d.lane === 'O') d.chokeNow();
    let same = 0, oldest = null;
    for (const d of this.v) if (d.active && d.lane === lane) { same++; if (!oldest || d.t > oldest.t) oldest = d; }
    if (same >= ('CRO'.includes(lane) ? 2 : 1) && oldest) oldest.chokeNow();
    let free = null, old = null;
    for (const d of this.v) { if (!d.active) { free = d; break; } if (!old || d.t > old.t) old = d; }
    const d = free || old;
    if (lane === 'C') this.side = side != null ? side : this.side ^ 1;
    d.start(lane, clamp(vel, 0.05, 1), this.kit, this.rng, lane === 'C' ? this.side : 0);
  }
  silence() { for (const d of this.v) if (d.active) d.chokeNow(); }
  busy() { return this.v.some((d) => d.active); }
  render(L, R, a, b) { for (const d of this.v) if (d.active) d.render(L, R, a, b); }
}

// ───────── presets ─────────
// Written the way the classic patches were set, by role and era. Names say what the sound is, never the hardware.
// `gain` is the loudness trim measured by dev/tools/synth_calibrate.mjs (each preset playing its reference phrase
// reads the same short-term loudness); a preset change keeps the instrument's place in the mix.
const PRESETS = {
  // ── bass ──
  b_round: { name: 'Round mono bass', role: 'bass', eras: ['70s', 'funk', 'prog'], o1: { w: 'saw' }, o2: { w: 'saw', oct: -1, lv: 0.55, det: 4 },
    flt: { m: 'lad', fc: 330, res: 0.28, env: 2.6, key: 0.5, vel: 0.7 }, drive: 1.7, aenv: [0.003, 0.7, 0.7, 0.1], fenv: [0.002, 0.24, 0.22, 0.14],
    mono: true, glide: 0.04, velAmp: 0.4, char: 0.45 },
  b_acid: { name: 'Acid line', role: 'bass', eras: ['house', 'acid', '90s'], o1: { w: 'saw' }, flt: { m: 'acid', fc: 320, res: 0.84, env: 3.3, key: 0.35, vel: 0.25, acc: 1.1 },
    drive: 1.4, aenv: [0.002, 1.4, 0.75, 0.035], fenv: [0.001, 0.19, 0, 0.09], mono: true, legato: true, glide: 0.055, velAmp: 0.25, char: 0.25,
    fx: { drive: 0.18, delay: { div: '3/16', fb: 0.22, mix: 0.1 } } },
  b_808: { name: '808 sub', role: 'bass', eras: ['trap', 'hiphop', 'reggaeton'], o1: { w: 'sine' }, penv: { amt: 5, d: 0.022 }, aenv: [0.001, 1.8, 0.32, 0.22],
    mono: true, legato: true, glide: 0.07, velAmp: 0.35, char: 0.05, fx: { drive: 0.42, tone: 6000 } },
  b_fm: { name: 'FM slap bass', role: 'bass', eras: ['80s', 'citypop', 'funk'], eng: 'fm', alg: 2, fb: 0.35,
    ops: [{ ratio: 1, lv: 1, a: 0.001, d: 1.4, s: 0.35, r: 0.08 }, { ratio: 1, lv: 0.62, a: 0.001, d: 0.2, s: 0.08, r: 0.1, vel: 0.85 },
      { ratio: 3, lv: 0.22, a: 0.001, d: 0.07, s: 0, r: 0.05, vel: 0.9 }, { ratio: 1, lv: 0.3, a: 0.001, d: 0.3, s: 0.1, r: 0.08 }],
    aenv: [0.001, 0.1, 1, 0.06], mono: true, velAmp: 0.55, char: 0 },
  b_pulse: { name: 'Pulse bass', role: 'bass', eras: ['80s', 'synthwave', 'synthpop'], o1: { w: 'pulse' }, pw: 0.5, sub: 0.45,
    flt: { m: 'ota', fc: 760, res: 0.18, env: 1.7, key: 0.4, vel: 0.5 }, aenv: [0.002, 0.28, 0.55, 0.07], fenv: [0.001, 0.16, 0.18, 0.1],
    mono: true, velAmp: 0.4, char: 0.2 },
  b_outrun: { name: 'Outrun bass', role: 'bass', eras: ['synthwave', '80s'], o1: { w: 'saw' }, o2: { w: 'saw', lv: 0.5, det: 7 }, sub: 0.25,
    flt: { m: 'lad', fc: 480, res: 0.32, env: 2.3, key: 0.45, vel: 0.5 }, drive: 1.5, aenv: [0.002, 0.2, 0.45, 0.06], fenv: [0.001, 0.13, 0.08, 0.08],
    mono: true, velAmp: 0.35, char: 0.35 },
  b_reese: { name: 'Reese bass', role: 'bass', eras: ['dnb', 'edm', 'modern'], o1: { w: 'saw' }, uni: 2, det: 0.32, spread: 0, o2: { w: 'saw', lv: 0.6, det: -9 },
    flt: { m: 'lad', fc: 620, res: 0.16, env: 0.6, key: 0.3 }, drive: 1.9, aenv: [0.004, 0.4, 0.9, 0.12], lfo: { w: 'sine', rate: 0.14, cut: 0.3 },
    mono: true, glide: 0.03, velAmp: 0.3, char: 0.3, fx: { drive: 0.2 } },
  b_house: { name: 'Deep house bass', role: 'bass', eras: ['house', '90s'], o1: { w: 'pulse', lv: 0.55 }, pw: 0.45, sub: 0.8, subW: 'sine',
    flt: { m: 'ota', fc: 420, res: 0.12, env: 0.9, key: 0.4, vel: 0.4 }, aenv: [0.003, 0.3, 0.7, 0.09], fenv: [0.002, 0.2, 0.25, 0.1], mono: true, velAmp: 0.45, char: 0.2 },
  b_organ: { name: 'Organ bass', role: 'bass', eras: ['house', '90s'], eng: 'organ', bars: [0, 0, 8, 6, 0, 4, 0, 0, 0], perc: { h: 2, fast: true }, click: 0.6,
    aenv: [0.002, 0.32, 0.22, 0.05], mono: true, velAmp: 0.4 },
  b_sub: { name: 'Deep sub', role: 'bass', eras: ['modern', 'lofi', 'pop'], o1: { w: 'sine' }, o2: { w: 'tri', lv: 0.22 }, aenv: [0.004, 0.3, 0.9, 0.1],
    mono: true, glide: 0.04, velAmp: 0.3, char: 0.05, fx: { drive: 0.15 } },
  b_chip: { name: 'Chip bass', role: 'bass', eras: ['chiptune'], eng: 'chip', chip: { w: 'tri' }, aenv: [0.001, 0.2, 1, 0.03], mono: true, velAmp: 0 },

  // ── organ ──
  o_jazz: { name: 'Tonewheel organ', role: 'organ', eras: ['jazz', 'blues', 'soul'], eng: 'organ', bars: [8, 8, 8, 0, 0, 0, 0, 0, 0], perc: { h: 3, fast: true }, click: 1,
    velAmp: 0, fx: { rotary: 'slow', drive: 0.12, vib: 'C3' } },
  o_gospel: { name: 'Gospel organ', role: 'organ', eras: ['gospel', 'soul'], eng: 'organ', bars: [8, 8, 8, 8, 0, 0, 0, 0, 8], click: 1,
    velAmp: 0, fx: { rotary: 'slow', drive: 0.22, vib: 'C3' } },
  o_rock: { name: 'Rock organ', role: 'organ', eras: ['rock', 'prog', '70s'], eng: 'organ', bars: [8, 8, 8, 8, 0, 0, 0, 0, 0], click: 1.2,
    velAmp: 0, fx: { rotary: 'slow', drive: 0.55, vib: 'C2' } },
  o_soft: { name: 'Soft organ', role: 'organ', eras: ['ballad', 'pop', 'church'], eng: 'organ', bars: [0, 0, 8, 6, 0, 0, 0, 0, 0], click: 0.25,
    aenv: [0.012, 0.1, 1, 0.05], velAmp: 0, fx: { rotary: 'slow', drive: 0, vib: 'C2' } },
  o_bubble: { name: 'Reggae organ', role: 'organ', eras: ['reggae', 'ska'], eng: 'organ', bars: [6, 0, 8, 8, 0, 0, 0, 0, 0], click: 0.8,
    aenv: [0.001, 0.1, 1, 0.012], velAmp: 0, fx: { rotary: 'slow', drive: 0.1 } },
  o_combo: { name: 'Combo organ', role: 'organ', eras: ['ska', '60s', 'cumbia', 'garage'], o1: { w: 'pulse' }, pw: 0.5, o2: { w: 'saw', oct: 1, lv: 0.32 },
    flt: { m: 'lp12', fc: 4200, res: 0.08, key: 0.2 }, aenv: [0.004, 0.1, 1, 0.03], lfo: { w: 'sine', rate: 6.3, pitch: 0.11 },
    velAmp: 0, char: 0.1, free: false, poly: 8 },

  // ── pads ──
  p_warm: { name: 'Warm pad', role: 'pad', eras: ['80s', 'synthwave', 'pop'], o1: { w: 'saw', lv: 0.85 }, o2: { w: 'pulse', lv: 0.5 }, pw: 0.45, sub: 0.22,
    flt: { m: 'ota', fc: 1500, res: 0.12, env: 0.6, key: 0.35, vel: 0.3 }, aenv: [0.35, 1.5, 0.85, 1.1], fenv: [0.6, 2, 0.6, 1],
    lfo: { w: 'tri', rate: 0.6, pwm: 0.14 }, char: 0.25, free: false, poly: 8, fx: { chorus: 'I', chorusMix: 0.55 } },
  p_strings: { name: 'String machine', role: 'pad', eras: ['70s', 'disco', 'synthwave'], o1: { w: 'saw' }, o2: { w: 'saw', oct: 1, lv: 0.45, det: 4 },
    flt: { m: 'lp12', fc: 3000, res: 0.05, key: 0.3 }, aenv: [0.12, 0.5, 1, 0.7], char: 0.3, poly: 8, fx: { ens: 0.75 } },
  p_phase: { name: 'Phased strings', role: 'pad', eras: ['70s', 'ambient', 'space'], o1: { w: 'saw' }, o2: { w: 'saw', oct: 1, lv: 0.4, det: 5 },
    flt: { m: 'lp12', fc: 2600, res: 0.08, key: 0.3 }, aenv: [0.25, 0.8, 1, 1.2], char: 0.3, poly: 8, fx: { ens: 0.6, phaser: 0.55, phRate: 0.12 } },
  p_air: { name: 'Air pad', role: 'pad', eras: ['modern', 'ambient', 'pop'], eng: 'wt', wt: { id: 'vocal', pos: 0.25, env: 0.35, lfo: 0.12 }, uni: 4, det: 0.14, spread: 0.85,
    flt: { m: 'lp12', fc: 3400, res: 0.08, key: 0.2 }, aenv: [0.9, 2, 0.9, 2.2], fenv: [1.4, 2.5, 0.4, 2], lfo: { w: 'sine', rate: 0.18 },
    char: 0.2, poly: 6, fx: { chorus: 'wide', chorusMix: 0.3, delay: { div: '1/4.', fb: 0.35, mix: 0.12, dark: 3000 } } },
  p_dark: { name: 'Dark pad', role: 'pad', eras: ['trap', 'ambient', 'cinematic'], o1: { w: 'saw' }, uni: 3, det: 0.24, spread: 0.7, o2: { w: 'sine', oct: -1, lv: 0.4 },
    flt: { m: 'lad', fc: 560, res: 0.2, env: 0.45, key: 0.25 }, aenv: [1.2, 2, 0.9, 2.5], fenv: [1.5, 3, 0.5, 2], lfo: { w: 'sine', rate: 0.08, cut: 0.3 },
    char: 0.4, poly: 6, fx: { chorus: 'slow', chorusMix: 0.4, tape: 0.15 } },
  p_glass: { name: 'Glass pad', role: 'pad', eras: ['80s', 'ballad', 'citypop'], eng: 'fm', alg: 4, fb: 0.1,
    ops: [{ ratio: 1, lv: 0.9, a: 0.5, d: 3, s: 0.7, r: 1.4 }, { ratio: 3.5, lv: 0.22, a: 0.6, d: 2.5, s: 0.4, r: 1.2, vel: 0.4 },
      { ratio: 2, lv: 0.5, a: 0.8, d: 3, s: 0.6, r: 1.6, det: 6 }, { ratio: 1, lv: 0.28, a: 0.9, d: 2, s: 0.5, r: 1.4 }],
    aenv: [0.3, 1, 1, 1.4], poly: 8, velAmp: 0.3, fx: { chorus: 'I', chorusMix: 0.45 } },
  p_choir: { name: 'Vocal pad', role: 'pad', eras: ['80s', 'ambient', 'cinematic'], eng: 'wt', wt: { id: 'vocal', pos: 0.45, lfo: 0.06 }, uni: 3, det: 0.1, spread: 0.7,
    flt: { m: 'lp12', fc: 4200, res: 0.05 }, aenv: [0.6, 1, 0.9, 1.5], lfo: { w: 'sine', rate: 0.22 }, char: 0.2, poly: 6, fx: { ens: 0.45 } },

  // ── keys ──
  k_fmep: { name: 'FM electric piano', role: 'keys', eras: ['80s', 'ballad', 'citypop', 'soul'], eng: 'fm', alg: 4, fb: 0,
    ops: [{ ratio: 1, lv: 0.95, a: 0.001, d: 3.2, s: 0, r: 0.45, ks: 0.5 }, { ratio: 1, lv: 0.32, a: 0.001, d: 1.4, s: 0.05, r: 0.4, vel: 0.8, ks: 0.4 },
      { ratio: 1, lv: 0.5, a: 0.001, d: 2.2, s: 0, r: 0.4, det: 4, ks: 0.5 }, { ratio: 14, lv: 0.26, a: 0.001, d: 0.09, s: 0, r: 0.05, vel: 0.95, ks: 0.3 }],
    aenv: [0.001, 0.1, 1, 0.4], poly: 10, velAmp: 0.7, fx: { chorus: 'I', chorusMix: 0.35 } },
  k_bell: { name: 'FM bell', role: 'keys', eras: ['80s', 'ambient', 'trap'], eng: 'fm', alg: 4, fb: 0,
    ops: [{ ratio: 1, lv: 0.9, a: 0.001, d: 4, s: 0, r: 1.5, ks: 0.3 }, { ratio: 3.5, lv: 0.5, a: 0.001, d: 1.6, s: 0, r: 1, vel: 0.6 },
      { ratio: 1, lv: 0.45, a: 0.001, d: 2.5, s: 0, r: 1.2, det: -5 }, { ratio: 1.41, lv: 0.32, a: 0.001, d: 1.2, s: 0, r: 0.8, vel: 0.5 }],
    aenv: [0.001, 0.1, 1, 1.4], poly: 8, velAmp: 0.6, fx: { delay: { div: '1/4', fb: 0.25, mix: 0.14, dark: 4000 } } },
  k_mallet: { name: 'FM mallets', role: 'keys', eras: ['80s', 'citypop', 'pop'], eng: 'fm', alg: 6, fb: 0,
    ops: [{ ratio: 1, lv: 0.95, a: 0.001, d: 0.7, s: 0, r: 0.2, ks: 0.6 }, { ratio: 4, lv: 0.3, a: 0.001, d: 0.06, s: 0, r: 0.05, vel: 0.8 },
      { ratio: 10, lv: 0.08, a: 0.001, d: 0.05, s: 0, r: 0.03 }, { ratio: 2, lv: 0.12, a: 0.001, d: 0.25, s: 0, r: 0.1 }],
    aenv: [0.001, 0.1, 1, 0.2], poly: 8, velAmp: 0.7 },
  k_poly: { name: 'Poly synth', role: 'keys', eras: ['80s', 'synthpop', 'rock'], o1: { w: 'saw' }, o2: { w: 'saw', lv: 0.8, det: 8 },
    flt: { m: 'lad', fc: 1700, res: 0.18, env: 1.2, key: 0.5, vel: 0.5 }, aenv: [0.005, 0.8, 0.75, 0.4], fenv: [0.003, 0.5, 0.35, 0.4],
    char: 0.5, poly: 8, fx: { chorus: 'II', chorusMix: 0.25 } },
  k_brass: { name: 'Poly brass', role: 'brass', eras: ['80s', 'synthpop', 'funk'], o1: { w: 'saw' }, o2: { w: 'saw', lv: 0.85, det: 10 },
    flt: { m: 'lp12', fc: 850, res: 0.14, env: 2.3, key: 0.45, vel: 0.6 }, aenv: [0.02, 0.4, 0.85, 0.25], fenv: [0.07, 0.35, 0.5, 0.3],
    penv: { amt: -0.35, d: 0.05 }, char: 0.5, poly: 8 },
  k_stab: { name: 'House organ stab', role: 'keys', eras: ['house', '90s'], eng: 'fm', alg: 7,
    ops: [{ ratio: 1, lv: 0.75, a: 0.001, d: 0.5, s: 0.15, r: 0.08 }, { ratio: 2, lv: 0.5, a: 0.001, d: 0.35, s: 0.1, r: 0.08 },
      { ratio: 3, lv: 0.32, a: 0.001, d: 0.22, s: 0.05, r: 0.06 }, { ratio: 4, lv: 0.22, a: 0.001, d: 0.15, s: 0, r: 0.05 }],
    aenv: [0.001, 0.1, 1, 0.06], poly: 8, velAmp: 0.4, fx: { delay: { div: '3/16', fb: 0.2, mix: 0.12 }, lowcut: 180 } },
  k_super: { name: 'Supersaw chords', role: 'keys', eras: ['trance', 'edm', '90s'], o1: { w: 'super' }, det: 0.42, superMix: 0.62, spread: 0.9,
    flt: { m: 'lad', fc: 4800, res: 0.05, env: 0.4, key: 0.3 }, aenv: [0.005, 0.6, 0.85, 0.5], fenv: [0.003, 0.6, 0.6, 0.5], char: 0.1, free: false, poly: 6,
    fx: { delay: { div: '1/8', fb: 0.25, mix: 0.12 } } },
  k_future: { name: 'Future chords', role: 'keys', eras: ['edm', 'modern', 'pop'], o1: { w: 'saw' }, uni: 5, det: 0.3, spread: 0.9, o2: { w: 'saw', oct: 1, lv: 0.28 },
    flt: { m: 'lad', fc: 3400, res: 0.1, env: 0.3, key: 0.3 }, aenv: [0.01, 0.5, 0.9, 0.35], char: 0.15, poly: 6,
    fx: { pump: 0.7, chorus: 'wide', chorusMix: 0.25 } },
  k_pluck: { name: 'Synth pluck', role: 'arp', eras: ['modern', 'pop', 'edm'], o1: { w: 'saw' }, o2: { w: 'pulse', lv: 0.55, det: 6 }, pw: 0.4,
    flt: { m: 'lad', fc: 520, res: 0.24, env: 3.3, key: 0.45, vel: 0.5 }, aenv: [0.001, 0.38, 0, 0.25], fenv: [0.001, 0.18, 0, 0.15], char: 0.2, poly: 6,
    fx: { delay: { div: '3/16', fb: 0.3, mix: 0.2 } } },
  k_dusty: { name: 'Dusty keys', role: 'keys', eras: ['lofi', 'hiphop'], eng: 'fm', alg: 4,
    ops: [{ ratio: 1, lv: 0.95, a: 0.001, d: 2.6, s: 0, r: 0.4, ks: 0.5 }, { ratio: 1, lv: 0.28, a: 0.001, d: 1.1, s: 0.05, r: 0.4, vel: 0.7 },
      { ratio: 1, lv: 0.45, a: 0.001, d: 1.8, s: 0, r: 0.4, det: 6 }, { ratio: 14, lv: 0.16, a: 0.001, d: 0.08, s: 0, r: 0.05, vel: 0.9 }],
    aenv: [0.001, 0.1, 1, 0.35], poly: 8, velAmp: 0.6, fx: { chorus: 'I', chorusMix: 0.3, tape: 0.4, crush: { bits: 10, rate: 22050 }, tone: 5200 } },

  // ── leads ──
  l_saw: { name: 'Saw lead', role: 'lead', eras: ['70s', 'prog', 'funk', 'synthwave'], o1: { w: 'saw' }, o2: { w: 'saw', lv: 0.8, det: 7 },
    flt: { m: 'lad', fc: 1300, res: 0.3, env: 1.8, key: 0.6, vel: 0.5 }, drive: 1.5, aenv: [0.004, 0.4, 0.85, 0.16], fenv: [0.002, 0.35, 0.4, 0.2],
    lfo: { w: 'tri', rate: 5.4, delay: 0.35, fade: 0.4, pitch: 0.18 }, mono: true, legato: true, glide: 0.05, velAmp: 0.4, char: 0.4,
    fx: { delay: { div: '1/8.', fb: 0.25, mix: 0.15 } } },
  l_square: { name: 'Square lead', role: 'lead', eras: ['80s', 'synthpop', 'pop'], o1: { w: 'pulse' }, pw: 0.5, o2: { w: 'pulse', oct: 1, lv: 0.25, det: 5 },
    flt: { m: 'lp12', fc: 2600, res: 0.1, env: 0.6, key: 0.5 }, aenv: [0.004, 0.3, 0.9, 0.14], lfo: { w: 'tri', rate: 5.8, delay: 0.3, fade: 0.3, pitch: 0.2 },
    mono: true, legato: true, glide: 0.03, velAmp: 0.35, char: 0.2, fx: { delay: { div: '1/8.', fb: 0.25, mix: 0.15 } } },
  l_sine: { name: 'Sine lead', role: 'lead', eras: ['gfunk', 'funk', 'soul', 'ambient'], o1: { w: 'sine' }, o2: { w: 'tri', lv: 0.18 },
    aenv: [0.025, 0.3, 0.9, 0.22], lfo: { w: 'sine', rate: 5.5, delay: 0.2, fade: 0.35, pitch: 0.25 }, mono: true, legato: true, glide: 0.11, glideAll: true,
    velAmp: 0.3, char: 0.15, fx: { delay: { div: '1/8.', fb: 0.3, mix: 0.18 } } },
  l_hoover: { name: 'Rave hoover', role: 'lead', eras: ['rave', '90s'], o1: { w: 'saw' }, uni: 5, det: 0.36, spread: 0.8, penv: { amt: -3, d: 0.12 },
    flt: { m: 'lad', fc: 2400, res: 0.1, key: 0.3 }, aenv: [0.01, 0.6, 0.85, 0.3], mono: true, legato: true, glide: 0.08, char: 0.3, fx: { chorus: 'II', chorusMix: 0.4 } },
  l_super: { name: 'Supersaw lead', role: 'lead', eras: ['trance', 'edm'], o1: { w: 'super' }, det: 0.34, superMix: 0.55, spread: 0.85,
    flt: { m: 'lad', fc: 5200, res: 0.06, key: 0.3 }, aenv: [0.004, 0.4, 0.9, 0.2], mono: true, legato: true, glide: 0.03, char: 0.1, free: false,
    fx: { delay: { div: '1/8.', fb: 0.3, mix: 0.18 } } },
  l_chip: { name: 'Chip lead', role: 'chip', eras: ['chiptune'], eng: 'chip', chip: { w: 'pulse', duty: 0.25 }, aenv: [0.001, 0.25, 0.8, 0.05],
    lfo: { w: 'tri', rate: 6, delay: 0.25, fade: 0.2, pitch: 0.15 }, mono: true, velAmp: 0.2 },
  l_chip12: { name: 'Chip thin lead', role: 'chip', eras: ['chiptune'], eng: 'chip', chip: { w: 'pulse', duty: 0.125 }, aenv: [0.001, 0.3, 0.75, 0.05],
    lfo: { w: 'tri', rate: 6.5, delay: 0.3, fade: 0.2, pitch: 0.12 }, mono: true, velAmp: 0.2 },
  c_wave: { name: 'Chip wave', role: 'chip', eras: ['chiptune'], eng: 'chip', chip: { w: 'wave' }, aenv: [0.001, 0.3, 0.7, 0.06], poly: 3, velAmp: 0.2 },
  c_square: { name: 'Chip square', role: 'chip', eras: ['chiptune'], eng: 'chip', chip: { w: 'pulse', duty: 0.5 }, aenv: [0.001, 0.2, 0.6, 0.04], poly: 3, velAmp: 0.2 },

  // ── arps and plucks ──
  a_pulse: { name: 'Pulse arp', role: 'arp', eras: ['synthwave', '80s', 'italo'], o1: { w: 'pulse' }, pw: 0.35, o2: { w: 'saw', lv: 0.4, det: 6 },
    flt: { m: 'ota', fc: 1100, res: 0.2, env: 1.7, key: 0.5, vel: 0.5 }, aenv: [0.001, 0.26, 0.3, 0.12], fenv: [0.001, 0.16, 0.1, 0.1], char: 0.25, poly: 4,
    fx: { delay: { div: '3/16', fb: 0.35, mix: 0.24 }, chorus: 'I', chorusMix: 0.3 } },
  a_trance: { name: 'Trance pluck', role: 'arp', eras: ['trance', 'edm'], o1: { w: 'super' }, det: 0.3, spread: 0.8,
    flt: { m: 'lad', fc: 650, res: 0.2, env: 3, key: 0.4 }, aenv: [0.001, 0.3, 0, 0.2], fenv: [0.001, 0.2, 0, 0.12], free: false, poly: 4,
    fx: { delay: { div: '3/16', fb: 0.4, mix: 0.25 } } },
  a_bell: { name: 'Bell arp', role: 'arp', eras: ['80s', 'ambient', 'citypop'], eng: 'fm', alg: 4,
    ops: [{ ratio: 1, lv: 0.9, a: 0.001, d: 1.2, s: 0, r: 0.5, ks: 0.4 }, { ratio: 3.5, lv: 0.4, a: 0.001, d: 0.5, s: 0, r: 0.3, vel: 0.6 },
      { ratio: 2, lv: 0.35, a: 0.001, d: 0.8, s: 0, r: 0.4 }, { ratio: 7, lv: 0.12, a: 0.001, d: 0.2, s: 0, r: 0.1 }],
    aenv: [0.001, 0.1, 1, 0.4], poly: 6, velAmp: 0.6, fx: { delay: { div: '3/16', fb: 0.35, mix: 0.22 } } },
  a_glass: { name: 'Glass arp', role: 'arp', eras: ['ambient', 'modern', 'pop'], eng: 'wt', wt: { id: 'glass', pos: 0.3, env: 0.5 },
    flt: { m: 'lp12', fc: 3000, res: 0.15, env: 1.2, key: 0.4 }, aenv: [0.001, 0.5, 0, 0.3], fenv: [0.001, 0.3, 0, 0.2], poly: 4,
    fx: { delay: { div: '1/8.', fb: 0.4, mix: 0.25, dark: 4200 }, chorus: 'wide', chorusMix: 0.25 } },

  // ── library v1.1 (29 Nov 2026): a clavinet and a rave stab for the keys, brass hits, a sweeping pad, a tape pad,
  // a fat mono lead and a soft square lead, a Berlin-school sequence, and the console's triangle ──
  k_clav: { name: 'FM clavinet', role: 'keys', eras: ['funk', '70s', 'soul'], eng: 'fm', alg: 2, fb: 0.25,
    ops: [{ ratio: 1, lv: 0.9, a: 0.001, d: 0.9, s: 0.25, r: 0.04, ks: 0.4 }, { ratio: 1, lv: 0.55, a: 0.001, d: 0.35, s: 0.18, r: 0.04, vel: 0.9 },
      { ratio: 3, lv: 0.35, a: 0.001, d: 0.12, s: 0.05, r: 0.03, vel: 0.8 }, { ratio: 5, lv: 0.2, a: 0.001, d: 0.2, s: 0.1, r: 0.03, vel: 0.7 }],
    aenv: [0.001, 0.1, 1, 0.03], poly: 8, velAmp: 0.65, fx: { phaser: 0.22, phRate: 0.45, drive: 0.12 } },
  k_rave: { name: 'Rave stab', role: 'keys', eras: ['rave', '90s', 'house'], o1: { w: 'saw' }, uni: 3, det: 0.25, spread: 0.7, o2: { w: 'pulse', oct: 1, lv: 0.4, det: 6 }, pw: 0.35,
    penv: { amt: 2, d: 0.03 }, flt: { m: 'lad', fc: 1400, res: 0.35, env: 3.2, key: 0.3, vel: 0.4 }, fenv: [0.001, 0.22, 0.15, 0.12], aenv: [0.001, 0.3, 0.35, 0.12],
    poly: 6, fx: { delay: { div: '1/8.', fb: 0.3, mix: 0.16 }, chorus: 'II', chorusMix: 0.3 } },
  k_hits: { name: 'Brass hits', role: 'brass', eras: ['80s', 'citypop', 'funk'], o1: { w: 'saw' }, o2: { w: 'saw', lv: 0.9, det: 12 }, flt: { m: 'lad', fc: 900, res: 0.15, env: 3, key: 0.4, vel: 0.6 },
    fenv: [0.02, 0.25, 0.4, 0.15], aenv: [0.008, 0.2, 0.6, 0.1], penv: { amt: -0.5, d: 0.05 }, poly: 8, fx: { chorus: 'II', chorusMix: 0.25 } },
  p_sweep: { name: 'Sweep pad', role: 'pad', eras: ['80s', '90s', 'trance'], o1: { w: 'saw' }, o2: { w: 'saw', lv: 0.75, det: 9 }, flt: { m: 'lad', fc: 900, res: 0.45, env: 0.6, key: 0.35, vel: 0.1 },
    fenv: [1.2, 2, 0.6, 1.5], aenv: [0.4, 1, 0.9, 1.2], lfo: { w: 'tri', rate: 0.12, cut: 1.4, fade: 1 }, poly: 8,
    fx: { chorus: 'I+II', chorusMix: 0.45, delay: { div: '1/4.', fb: 0.3, mix: 0.1, dark: 3000 } } },
  p_tape: { name: 'Tape pad', role: 'pad', eras: ['lofi', 'ambient', 'hiphop'], o1: { w: 'tri' }, o2: { w: 'saw', lv: 0.35, det: 5 }, flt: { m: 'lad', fc: 1600, res: 0.1, env: 0.4, key: 0.3 },
    fenv: [0.3, 1.5, 0.6, 1], aenv: [0.25, 1, 0.85, 0.9], poly: 8, fx: { tape: 0.7, chorus: 'slow', chorusMix: 0.3, tone: 4200, crush: { bits: 11, rate: 24000 } } },
  l_fat: { name: 'Fat mono lead', role: 'lead', eras: ['70s', 'prog', 'funk', 'gfunk'], o1: { w: 'saw' }, o2: { w: 'pulse', lv: 0.7, det: -6 }, pw: 0.42, sub: 0.3,
    flt: { m: 'lad', fc: 1300, res: 0.3, env: 2.6, key: 0.5, vel: 0.5 }, fenv: [0.005, 0.5, 0.35, 0.3], aenv: [0.004, 0.4, 0.85, 0.2], drive: 1.6,
    mono: true, legato: true, glide: 0.06, lfo: { rate: 5.2, pitch: 0.12, delay: 0.35, fade: 0.4 }, fx: { delay: { div: '1/8.', fb: 0.22, mix: 0.12 } } },
  l_soft: { name: 'Soft square lead', role: 'lead', eras: ['80s', 'citypop', 'ballad'], o1: { w: 'pulse' }, pw: 0.5, o2: { w: 'tri', oct: 1, lv: 0.25 },
    flt: { m: 'lad', fc: 1700, res: 0.08, env: 0.6, key: 0.6, vel: 0.3 }, fenv: [0.02, 0.4, 0.6, 0.3], aenv: [0.03, 0.3, 0.85, 0.25],
    mono: true, legato: true, glide: 0.04, lfo: { rate: 5, pitch: 0.18, delay: 0.3, fade: 0.5 }, fx: { chorus: 'I', chorusMix: 0.3, delay: { div: '1/4', fb: 0.25, mix: 0.12 } } },
  a_seq: { name: 'Berlin sequence', role: 'arp', eras: ['70s', 'ambient', 'synthwave'], o1: { w: 'saw' }, o2: { w: 'pulse', oct: -1, lv: 0.35 }, pw: 0.3,
    flt: { m: 'lad', fc: 700, res: 0.55, env: 3.4, key: 0.4, vel: 0.6 }, fenv: [0.001, 0.14, 0.05, 0.1], aenv: [0.001, 0.2, 0.4, 0.12], poly: 4,
    fx: { delay: { div: '1/8.', fb: 0.38, mix: 0.22, dark: 3000 }, phaser: 0.2, phRate: 0.08 } },
  c_tri: { name: 'Chip triangle', role: 'chip', eras: ['chiptune'], eng: 'chip', chip: { w: 'tri' }, aenv: [0.001, 0.2, 1, 0.03], mono: true, velAmp: 0 },
};
// The tonewheel organs sit 1.5 dB over their reference (Owner, 6 Dec, organ v2's clips: "a little too low in the mix").
// Each preset's level (dB), set so its role's reference phrase (a bass line, four chords, a melody, an arpeggio)
// measures -18 LUFS: switching sounds keeps the part's place in the mix (re-measure with synth_render.mjs + loud.py).
const LEVELS = {
  b_round: -8.0, b_acid: -7.1, b_808: -9.8, b_fm: -9.2, b_pulse: -5.8, b_outrun: -4.4, b_reese: -10.4, b_house: -4.1, b_organ: 0.9, b_sub: -10.6,
  b_chip: -6.2, o_jazz: -12.3, o_gospel: -13.5, o_rock: -13.4, o_soft: -13.7, o_bubble: -13.6, o_combo: -26.1, p_warm: -9.4, p_strings: -19.7, p_phase:
  -17.6, p_air: -16.9, p_dark: -11.5, p_glass: -15.8, p_choir: -17.4, k_fmep: -9.7, k_bell: -10.5, k_mallet: -4.5, k_poly: -14.2, k_brass: -20.5,
  k_stab: 1.2, k_super: -12.1, k_future: -15.5, k_pluck: -6.0, k_dusty: -7.3, l_saw: -12.8, l_square: -19.1, l_sine: -15.7, l_hoover: -9.3, l_super:
  -6.8, l_chip: -11.5, l_chip12: -9.4, c_wave: -8.4, c_square: -10.3, a_pulse: -6.9, a_trance: -1.2, a_bell: -9.7, a_glass: -11.9, k_clav: -7.6,
  k_rave: -6.2, k_hits: -12.8, p_sweep: -13.8, p_tape: -12.7, l_fat: -14.5, l_soft: -14.2, a_seq: -2.3, c_tri: -9.8
};
for (const id in LEVELS) PRESETS[id].gain = (PRESETS[id].gain || 0) + LEVELS[id];
// what older saves and styles called a synthesized sound, and the preset that plays it now
const ALIAS = { pad: 'p_warm', organ: 'o_jazz', synth: 'b_round' };
const LABELS = {};
for (const id in PRESETS) { PRESETS[id].id = id; LABELS[id] = PRESETS[id].name; }
const ROLE_ORDER = ['organ', 'pad', 'keys', 'brass', 'lead', 'arp', 'chip', 'bass'];

/** The partner's worklet: one part, notes scheduled at exact context times, bends and vibrato curves. */
function hostProcessor(Base) {
  return class SynthHost extends Base {
    constructor() {
      super();
      this.part = new Part(10, 99); this.q = []; this.L = new Float32Array(128); this.R = new Float32Array(128); this.bends = []; this.on = new Map(); this.idleN = 0;
      this.port.onmessage = (e) => this.msg(e.data);
    }
    msg(m) {
      if (m.type === 'patch') { this.part.setPatch(m.patch || m.id); if (m.tempo) this.part.setTempo(m.tempo); }
      else if (m.type === 'tempo') this.part.setTempo(m.tempo);
      else if (m.type === 'rotary') this.part.setRotary(m.fast);
      else if (m.type === 'reg') this.part.setReg(m.bars, m.perc, m.scanner);
      else if (m.type === 'expr') this.part.setExpr(m.v, m.sec);
      else if (m.type === 'note') {
        const f = Math.round(m.t * sampleRate);
        this.q.push({ f, k: 'on', m }); this.q.push({ f: f + Math.max(1, Math.round(m.len * sampleRate)), k: 'off', m });
        this.q.sort((a, b) => a.f - b.f);
      } else if (m.type === 'stop') { this.q = []; this.part.allOff(40); this.bends = []; }
      else if (m.type === 'end') this.dead = true;
    }
    process(inputs, outputs) {
      if (this.dead) return false;
      const out = outputs[0], L = out[0], R = out[1] || out[0], n = L.length;
      const now = currentFrame, end = now + n;
      if (!this.q.length && !this.part.busy()) { L.fill(0); if (R !== L) R.fill(0); return true; }
      this.L.fill(0, 0, n); this.R.fill(0, 0, n);
      let pos = 0;
      while (this.q.length && this.q[0].f < end) {
        const e = this.q.shift(), off = Math.max(pos, Math.min(n, e.f - now));
        if (off > pos) { this.part.render(this.L, this.R, pos, off); pos = off; }
        const m = e.m;
        if (e.k === 'on') {
          const v = this.part.noteOn(m.midi, m.vel, { legato: !!m.legato, slide: !!m.legato, glide: m.legato && m.slideTime ? 1 - Math.exp(-CTL / (Math.max(0.004, m.slideTime) * sampleRate)) : undefined });
          if (v) { v.curve = m.curve && m.curve.length ? m.curve : null; v.cT0 = e.f; v.vib = m.vib || null; v.midi0 = m.midi; this.on.set(m.midi, v); }
        } else { const v = this.on.get(m.midi); if (v && v.midi0 === m.midi && v.target === m.midi) { this.part.noteOff(m.midi); this.on.delete(m.midi); } }
      }
      if (pos < n) this.part.render(this.L, this.R, pos, n);
      // bends and vibrato, once per block (2.7 ms): the curve's points are [context time, semitones]
      const t = end / sampleRate;
      for (const v of this.part.voices) if (v.active && (v.curve || v.vib)) {
        let b = 0;
        if (v.curve) { const c = v.curve; if (t <= c[0][0]) b = c[0][1]; else if (t >= c[c.length - 1][0]) b = c[c.length - 1][1]; else for (let i = 1; i < c.length; i++) if (t < c[i][0]) { const u = (t - c[i - 1][0]) / (c[i][0] - c[i - 1][0]); b = c[i - 1][1] + (c[i][1] - c[i - 1][1]) * u; break; } }
        if (v.vib) { const age = t - v.cT0 / sampleRate; if (age > (v.vib.delay || 0)) b += Math.sin(TAU * v.vib.rate * age) * (v.vib.depth || 20) / 100 * Math.min(1, (age - (v.vib.delay || 0)) / 0.3); }
        v.bend = b;
      }
      this.part.fx(this.L, this.R, n);
      L.set(this.L.subarray(0, n)); if (R !== L) R.set(this.R.subarray(0, n));
      return true;
    }
  };
}

// Bridge humbucker, full guitar harness and cable. Trapezoidal companion
// models for the winding R + L, self-capacitance, tone branch and cable.
// Two nodes (pickup and volume wiper). U = 0 joins them without a singularity.
// Resistance in ohms, capacitance in farads, inductance in henries.
class BridgeCircuit {
  constructor(hot = false, cable = 390e-12, volume = 1, tone = 1) {
    const k = 2 * SR, z = k * (hot ? 7.5 : 4.25);
    this.g = 1 / ((hot ? 14800 : 8500) + z);
    this.kl = 2 * z * this.g;
    this.turns = hot ? 1.32 : 1;
    this.p = k * (hot ? 125 : 103) * 1e-12;
    this.c = k * (cable + 32e-12); // includes jack and input
    this.kt = 1 / (1 + k * 22e-9 * 500000 * tone);
    this.t = k * 22e-9 * this.kt;
    const u = 500000 * (1 - volume);
    const a = this.g + this.p + this.t + 1 / 560000; // effective core loss
    const b = this.c + 1 / 1e6 + 1 / Math.max(.01, 500000 * volume);
    this.ab = 1 / (a + b + u * a * b);
    this.aa = (1 + u * b) * this.ab;
    this.bb = (1 + u * a) * this.ab;
    this.clear();
  }
  clear() { this.il = this.ip = this.it = this.ic = 0; }
  run(emf) {
    const i = this.g * this.turns * emf + this.il;
    const j = i - this.ip - this.it;
    const a = this.aa * j - this.ab * this.ic;
    const b = this.ab * j - this.bb * this.ic;
    this.il = this.kl * (i - this.g * a) - this.il;
    this.ip = -2 * this.p * a - this.ip;
    this.it -= 2 * this.kt * (this.t * a + this.it);
    this.ic = -2 * this.c * b - this.ic;
    return b;
  }
}

// One continuous lowest string per player. Modal state (omega*q,v) in
// m/s. Local pick, palm and fret impulses act on the vibrating string.
// Each contact reads and excites with the same spatial weights.
class LowString {
  constructor(right = false, hot = false) {
    this.right = right;
    this.target = right ? 'gtr2' : 'gtr';
    this.circuit = new BridgeCircuit(hot, right ? 430e-12 : 370e-12);
    this.m = new Float64Array(116 * 11);
    this.active = false;
  }
  start(e) {
    const m = this.m, right = this.right;
    const f = mtof(e.n), open = e.n - e.fr, low = open < 38;
    const L = (low ? .6731 : .6477) * 2 ** (-e.fr / 12);
    const mu = low ? .012625 : .0072, T = mu * (2 * L * f) ** 2;
    const mass = .5 * mu * L;
    const B = Math.PI ** 2 * (low ? .00031 : .00019) / (T * L * L);
    const moving = this.active && this.open === open && !this.cut;
    if (!moving) { m.fill(0); this.circuit.clear(); }
    const residual = moving ? (this.note === e.n ? 1 : .26) : 0; // fretting hand takes energy
    this.open = open; this.note = e.n;
    const rnd = new Rng((e.wire | 0) + (right ? 15401 : 811));
    const up = e.wire & 1, velocity = clamp(e.v, .05, 1);
    const mute = e.mute >= .7 ? clamp(.32 + (e.mute - .7) * 2.7, .32, 1) : 0;
    // A quick return meets a heel that is still on the string. The pick
    // can move under the hand without re-opening the entire contact.
    const pressure = mute ? clamp((e.mute - .735) / .15, 0, 1) : 0;
    this.heel = moving && this.palm ? 1 : .26;
    this.hold = e.touch?.hold ?? .027;
    this.seat = mute ? INV * (7 + (low ? 25 : 16) * pressure ** 3) : 0;
    const x = (right ? .125 : .11) + rnd.bi() * .012 + up * .004;
    const hand = .010 + .010 * mute + .0018 * rnd.bi();
    const centre = right ? .049 : .045;
    const metal = .220 + .006 * rnd.bi();
    // Keep both planes of vibration for low partials. The pick crosses
    // them at an angle, while only the normal motion can strike a fret.
    const angle = (up ? .72 : .55) + .14 * rnd.bi();
    let cp = 0, ch = 0, cf = 0;
    let j = 0;
    for (let mode = -20; mode < 96; ++mode, j += 11) {
      const lateral = mode < 0, n = lateral ? -mode : mode + 1;
      const hz = f * n * Math.sqrt((1 + B*n*n) / (1+B)) * (lateral ? .9968 : 1);
      if (hz > Math.min(9800, .4 * SR)) {
        if (!lateral) break;
        m.fill(0, j, j + 11);
        continue;
      }
      const w = TAU * hz, k = n * Math.PI / L;
      const width = k * .005;
      const coil = (lateral ? .29 : 1) * Math.sin(k * centre) * Math.cos(k * .009) * Math.exp(-.5 * width * width);
      const palm = (lateral ? .32 : 1) * Math.sin(k * hand) * Math.exp(-.5 * (k * .006) ** 2);
      const pick = (lateral ? Math.sin(angle) : Math.cos(angle)) * Math.sin(k * x) * Math.exp(-.5 * (k * .0011) ** 2);
      const fret = lateral ? 0 : Math.sin(n * Math.PI * (1 - metal));
      const loss = 1.05 + hz * .00078 + hz * hz * .0000019;
      // Ease the high-mode losses as the broad seated palm takes over.
      const r = Math.exp(-(loss + mute * ((low ? 25 : 16) + 10 * n*n / (26 + n*n) + (145 - 97 * pressure) * hz*hz / (4.2e6 + hz*hz))) * INV);
      const carry = j < this.end ? residual : 0;
      m[j] *= carry; m[j+1] *= carry;
      m[j+2] = r * Math.cos(w * INV);
      m[j+3] = r * Math.sin(w * INV);
      m[j+4] = coil; m[j+5] = coil / w;
      m[j+6] = palm; m[j+7] = pick;
      m[j+8] = fret; m[j+9] = fret / w;
      m[j+10] = TAU * f * n / w;
      cp += pick*pick; ch += palm*palm; cf += fret*fret;
    }
    this.end = j;
    this.sign = up ? -1 : 1;
    this.speed = (.28 + .30 * velocity) * (1 + .16 * rnd.bi());
    this.limit = (.56 + 1.07 * velocity ** 1.8) * (low ? 1.08 : .86) * (up ? .86 : 1) * (1 + .085 * rnd.bi());
    this.gap = .00108 + .0002 * rnd.bi() + (low ? .0001 : 0);
    this.palm = mute * ((1 - pressure) * .72 / mass + pressure * 48) * INV;
    this.palm /= 1 + this.palm * ch;
    this.bounce = 1.12 / cf;
    this.load = INV / mass;
    this.mobility = cp;
    this.edge = (.13 + .23 * rnd.next()) * (up ? .7 : 1);
    this.compression = this.age = this.press = 0;
    this.drag = true; this.cut = false;
    this.active = true;
    this.left = Math.ceil(SR * (mute ? .85 : 5));
    this.decay = 1;
  }
  release(ms) {
    const time = Math.max(1, Math.round(.001 * ms * SR));
    this.left = Math.min(this.left, time);
    this.decay = Math.min(this.decay, Math.exp(-7 / time));
    this.drag = false;
  }
  kill(ms) { this.release(ms); this.cut = true; }
  render(bus, a, b) {
    const out = bus[this.target], m = this.m, end = this.end;
    for (let i = a; i < b; i++) {
      let emf = 0, travel = 0, palm = 0, velocity = 0, fret = 0, height = 0;
      // Loss acts on both modal state variables. Keep the attack until
      // the scored contact time. Seat over 9 ms without an output gate.
      const seated = this.seat * clamp((this.age * INV - this.hold) / .009, 0, 1);
      const bend = this.press, decay = this.decay * (1 - seated);
      for (let j = 0; j < end; j += 11) {
        const q = m[j] * decay, v = m[j+1] * decay, c = m[j+2], s = m[j+3];
        // A small, energy-dependent change in wave speed under tension.
        const d = s * bend * m[j+10];
        const t = 1 - .5 * d*d, co = c*t - d*s, si = s*t + d*c;
        const p = co*q + si*v, u = co*v - si*q;
        m[j] = p; m[j+1] = u;
        emf += u * m[j+4]; travel += p * m[j+5];
        palm += u * m[j+6]; velocity += u * m[j+7];
        fret += u * m[j+8]; height += p * m[j+9];
      }
      // Dissipative impulse on approach only. The palm sees the corrected velocity.
      if (height < -this.gap && fret < 0) {
        const impulse = -this.bounce * fret;
        for (let j = 0; j < end; j += 11) {
          const dv = impulse * m[j+8];
          m[j+1] += dv;
          palm += dv * m[j+6]; velocity += dv * m[j+7];
        }
      }
      if (this.drag) {
        // Compliant pick with a moving tip. Small ridges slip against the
        // winding as force builds, coupling scrape through the same modes.
        const speed = this.speed * Math.min(1, this.age * INV * 3900) - velocity * this.sign;
        const k = 5300, z = .96 + k * INV;
        const slip = this.compression * 52000;
        const grip = 1 + this.edge * Math.sin(slip) * Math.cos(slip * .76);
        const force = Math.max(0, (k * this.compression * grip + z * speed) /
          (1 + this.load * this.mobility * z));
        this.compression = Math.max(0, this.compression + INV * (speed - this.load * this.mobility * force));
        const impulse = Math.min(force, this.limit) * this.load * this.sign;
        for (let j = 0; j < end; j += 11) {
          const dv = impulse * m[j+7];
          m[j+1] += dv; palm += dv * m[j+6];
        }
        if (this.compression * k >= this.limit || this.age >= .0085 * SR) this.drag = false;
      }
      if (this.palm) {
        const impulse = -this.palm * palm * Math.min(1, this.heel + this.age * INV * 33);
        for (let j = 0; j < end; j += 11) m[j+1] += impulse * m[j+6];
      }
      if (!(this.age++ & 31)) {
        let energy = 0;
        for (let j = 0; j < end; j += 11) energy += m[j]**2 + m[j+1]**2;
        this.press = Math.min(.008, energy * .009);
      }
      const field = clamp(travel * 310, -.48, .48);
      out[i] += this.circuit.run((this.open < 38 ? .74 : .7) * emf * (1 + field));
      if (--this.left <= 0) { this.active = false; return; }
    }
  }
}

return { SR, LowString, BridgeCircuit, Part, Drums, DKITS, PRESETS, LABELS, ALIAS, ROLE_ORDER, compile, wavetable, hostProcessor, sat, Rng };
})();
/* IVSYNTH:END */
return IVSynth;
};
if (typeof registerProcessor !== 'undefined' && typeof sampleRate !== 'undefined' && !globalThis.IVSynth) {
  globalThis.IVSynth = globalThis.__makeIVSynth(sampleRate);
  registerProcessor('iv-synth', globalThis.IVSynth.hostProcessor(AudioWorkletProcessor));
}
