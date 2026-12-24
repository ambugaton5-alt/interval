/* engine once v1 (29 Nov 2026): the engine used to ship twice, as a string for the AudioWorklet and as this
   function for the main-thread fallback (106 KB each). Now it ships once: the worklet's source is this function's
   body, read back with Function.prototype.toString, minus the closing return. The body is self-contained and runs
   as a classic script in the audio thread, in a Worker for WAV export, and in Node for the golden-render tests. */
window.__makeBandProcessor = function (sampleRate) {
/* Interval Band engine — one AudioWorklet, every voice.
 * Self-contained (no imports) so the same file runs in the browser's audio thread,
 * in a Web Worker for WAV export, and in Node for golden-render tests.
 *
 * Voices: recorded instruments and kits; the synth engine (IVSynth, which loads on demand as synth.js: analog, FM,
 * wavetable, chip and tonewheel voices for the keys, the bass and the synth player, and the drum machines); waveguide guitars and basses, a modelled
 * piano and synthesized acoustic kits, which stand in only while a recording loads; a multisample player for imported
 * packs; and a click.
 * Buses: guitar amp/cab or acoustic body, bass compressor, drum bus compressor, keys body/tremolo, each synth part's
 * own effects, FDN room, look-ahead true-peak limiter at about −1 dBTP.
 */
'use strict';

const SR = typeof sampleRate !== 'undefined' ? sampleRate : 48000;
const TAU = Math.PI * 2;
const BLOCK = 128;
const dbToGain = (db) => Math.pow(10, db / 20);
const clamp = (x, a, b) => (x < a ? a : x > b ? b : x);
const mtof = (m) => 440 * Math.pow(2, (m - 69) / 12);

// ───────────────────────── utilities ─────────────────────────

class Rng {
  constructor(seed) { this.s = (seed >>> 0) || 0x9e3779b9; }
  next() { let x = this.s; x ^= x << 13; x ^= x >>> 17; x ^= x << 5; this.s = x >>> 0; return this.s / 4294967296; }
  bi() { return this.next() * 2 - 1; }
}

class Biquad {
  constructor() { this.b0 = 1; this.b1 = 0; this.b2 = 0; this.a1 = 0; this.a2 = 0; this.z1 = 0; this.z2 = 0; }
  set(type, f, q = 0.707, db = 0) {
    const w = (TAU * clamp(f, 10, SR * 0.49)) / SR;
    const cw = Math.cos(w), sw = Math.sin(w), al = sw / (2 * q);
    const A = Math.pow(10, db / 40);
    let b0, b1, b2, a0, a1, a2;
    switch (type) {
      case 'lp': b0 = (1 - cw) / 2; b1 = 1 - cw; b2 = b0; a0 = 1 + al; a1 = -2 * cw; a2 = 1 - al; break;
      case 'hp': b0 = (1 + cw) / 2; b1 = -(1 + cw); b2 = b0; a0 = 1 + al; a1 = -2 * cw; a2 = 1 - al; break;
      case 'bp': b0 = al; b1 = 0; b2 = -al; a0 = 1 + al; a1 = -2 * cw; a2 = 1 - al; break;
      case 'peak': b0 = 1 + al * A; b1 = -2 * cw; b2 = 1 - al * A; a0 = 1 + al / A; a1 = -2 * cw; a2 = 1 - al / A; break;
      case 'low': { const s = 2 * Math.sqrt(A) * al; b0 = A * (A + 1 - (A - 1) * cw + s); b1 = 2 * A * (A - 1 - (A + 1) * cw); b2 = A * (A + 1 - (A - 1) * cw - s); a0 = A + 1 + (A - 1) * cw + s; a1 = -2 * (A - 1 + (A + 1) * cw); a2 = A + 1 + (A - 1) * cw - s; break; }
      case 'high': { const s = 2 * Math.sqrt(A) * al; b0 = A * (A + 1 + (A - 1) * cw + s); b1 = -2 * A * (A - 1 + (A + 1) * cw); b2 = A * (A + 1 + (A - 1) * cw - s); a0 = A + 1 - (A - 1) * cw + s; a1 = 2 * (A - 1 - (A + 1) * cw); a2 = A + 1 - (A - 1) * cw - s; break; }
      default: b0 = 1; b1 = 0; b2 = 0; a0 = 1; a1 = 0; a2 = 0;
    }
    this.b0 = b0 / a0; this.b1 = b1 / a0; this.b2 = b2 / a0; this.a1 = a1 / a0; this.a2 = a2 / a0;
    return this;
  }
  run(x) {
    const y = this.b0 * x + this.z1;
    this.z1 = this.b1 * x - this.a1 * y + this.z2;
    this.z2 = this.b2 * x - this.a2 * y;
    return y;
  }
  reset() { this.z1 = this.z2 = 0; }
}

const bq = (type, f, q, db) => new Biquad().set(type, f, q, db);

/** One-pole smoother / lowpass. */
class OnePole {
  constructor(a = 0) { this.a = a; this.y = 0; }
  setHz(f) { this.a = Math.exp((-TAU * f) / SR); return this; }
  run(x) { this.y = x + this.a * (this.y - x); return this.y; }
}

// ───────────────────────── waveguide string ─────────────────────────

const STRING_PROFILES = {
  // t60: seconds at the low E (82 Hz), tilt: how fast higher notes decay,
  // s: loop averaging (0.5 = darkest), beta: pluck position, soft: excitation lowpass (0..1),
  // noise: noise share in the pluck, click: pick transient level
  // dual: a second, slightly detuned vibration plane (cents) that decays more slowly: the shimmer of a real string
  acoustic: { t60: 7.0, tilt: 0.55, s: 0.18, beta: 0.17, soft: 0.25, noise: 0.35, click: 0.10, gain: 1.0, dual: 0.9 },
  nylon: { t60: 4.2, tilt: 0.6, s: 0.32, beta: 0.2, soft: 0.55, noise: 0.15, click: 0.04, gain: 1.15, dual: 0.7 },
  uke: { t60: 2.9, tilt: 0.65, s: 0.28, beta: 0.22, soft: 0.48, noise: 0.18, click: 0.06, gain: 1.14, dual: 0.55 },
  baritone: { t60: 3.6, tilt: 0.58, s: 0.30, beta: 0.21, soft: 0.50, noise: 0.16, click: 0.05, gain: 1.16, dual: 0.65 },
  electric: { t60: 9.0, tilt: 0.45, s: 0.14, beta: 0.13, soft: 0.3, noise: 0.25, click: 0.06, gain: 1.0, pickup: 0.11, dual: 0.5 },
  finger: { t60: 5.0, tilt: 0.3, s: 0.36, beta: 0.24, soft: 0.65, noise: 0.08, click: 0.02, gain: 1.0, pickup: 0.2 },
  pick: { t60: 5.0, tilt: 0.3, s: 0.2, beta: 0.1, soft: 0.25, noise: 0.25, click: 0.12, gain: 0.9, pickup: 0.14 },
  upright: { t60: 1.4, tilt: 0.25, s: 0.42, beta: 0.27, soft: 0.75, noise: 0.06, click: 0.0, gain: 1.25 },
};

const MAX_DELAY = 2048; // >= SR / 27 Hz at 48 kHz

class StringVoice {
  constructor() {
    this.buf = new Float32Array(MAX_DELAY);
    this.buf2 = new Float32Array(MAX_DELAY);
    this.active = false;
  }
  start(midi,vel,mute,prof,rng,o){
    const pre=o?.preBend||0,f0=mtof(midi+pre);
    this.bf=mtof(midi);this.bs=pre;this.bt=this.btau=0;
    this.f0=f0;this.prof=prof;this.vel=vel;this.active=true;this.age=this.quiet=this.fadeStep=0;this.fade=1;
    this.es=o?.swellMs>2?1/Math.max(1,o.swellMs*.001*SR):0;this.env=this.es?0:1;
    this.pk=o?.pickupRes?bq('peak',o.pickupHz||2850,o.pickupQ||1.7,o.pickupDb||3.5):null;
    // loop filter: two-point average (delay s) followed by optional one-pole (palm mute)
    const s = clamp(prof.s + mute * (0.5 - prof.s) * 0.9, 0.02, 0.5);
    const pole = mute * 0.62;
    this.s = s;
    this.pole = pole;
    this.lp = 0;
    this.prevIn = 0;
    const filterDelay = s + pole / (1 - pole);
    const P = SR / f0;
    let N = Math.floor(P - filterDelay - 0.1);
    let d = P - filterDelay - N;
    if (d < 0.1) { N -= 1; d += 1; }
    this.N = clamp(N, 4, MAX_DELAY - 4);
    this.apC = (1 - d) / (1 + d);
    this.apX1 = 0; this.apY1 = 0;
    // decay time at this pitch, shortened by palm mute
    let t60 = prof.t60 * Math.pow(82.4 / f0, prof.tilt);
    t60 *= 1 - mute * 0.96;
    this.setDecay(Math.max(0.03, t60));
    // excitation: triangle displacement at the pluck point + shaped noise
    const n = this.N;
    const b = clamp(prof.beta * (1 + (rng.next() - 0.5) * 0.15), 0.05, 0.45);
    const peak = Math.max(1, Math.round(b * n));
    const bright = clamp(1 - prof.soft * (1.1 - vel * 0.6) - mute * 0.25, 0.08, 0.98);
    let lpState = 0;
    let mean = 0;
    for (let i = 0; i < n; i++) {
      const tri = i < peak ? i / peak : (n - i) / (n - peak);
      const x = tri * (1 - prof.noise) + rng.bi() * prof.noise;
      lpState += bright * (x - lpState);
      this.buf[i] = lpState;
      mean += lpState;
    }
    mean /= n;
    let energy = 0;
    for (let i = 0; i < n; i++) { this.buf[i] -= mean; energy += this.buf[i] * this.buf[i]; }
    const norm = (0.55 * Math.pow(vel, 1.25) * prof.gain) / Math.sqrt(energy / n + 1e-9);
    for (let i = 0; i < n; i++) this.buf[i] *= norm;
    this.w = 0;
    // second polarization: same pluck, a few cents away, longer decay, mixed lower
    this.dual = prof.dual && mute < 0.5 ? prof.dual : 0;
    if (this.dual) {
      const P2 = SR / (f0 * Math.pow(2, (this.dual * (0.6 + rng.next() * 0.8)) / 1200));
      let N2 = Math.floor(P2 - filterDelay - 0.1);
      let d2 = P2 - filterDelay - N2;
      if (d2 < 0.1) { N2 -= 1; d2 += 1; }
      this.N2 = clamp(N2, 4, MAX_DELAY - 4);
      this.apC2 = (1 - d2) / (1 + d2);
      this.ap2X1 = 0; this.ap2Y1 = 0; this.lp2 = 0; this.prev2 = 0; this.w2 = 0;
      this.g2 = Math.pow(0.001, 1 / (f0 * Math.max(0.03, t60) * 1.45));
      const n2 = this.N2;
      for (let i = 0; i < n2; i++) this.buf2[i] = this.buf[Math.min(n - 1, Math.round((i * n) / n2))] * 0.55;
    }
    // pickup comb (electric/bass): output = x - x[n - M]
    this.pickM = prof.pickup ? clamp(Math.round(prof.pickup * n), 1, n - 1) : 0;
    this.clickLeft = prof.click > 0 ? Math.round(0.004 * SR) : 0;
    this.clickAmp = prof.click * vel * (1 - mute * 0.5);
    this.clickLp = 0;
    this.damping = false;
    if(pre)this.bend(0,o.bendMs||140);
  }
  bend(semi,ms=20){if(this.active&&this.bf){this.bt=semi||0;this.btau=Math.max(1,ms/3000*SR);}}
  setDecay(t60) { this.g = Math.pow(0.001, 1 / (this.f0 * t60)); if (this.dual) this.g2 = Math.pow(0.001, 1 / (this.f0 * t60 * 1.2)); }
  damp(fast) {
    if (!this.active || this.damping) return;
    this.damping = true;
    this.setDecay(fast ? 0.05 : 0.16);
    this.pole = Math.max(this.pole, 0.35);
  }
  kill(ms = 5) { this.fadeStep = 1 / Math.max(1, (ms / 1000) * SR); }
  render(out, a, b, rng) {
    if (!this.active) return;
    if(this.btau){
      this.bs+=(this.bt-this.bs)*(1-Math.exp(-(b-a)/this.btau));
      if(Math.abs(this.bt-this.bs)<1e-3){this.bs=this.bt;this.btau=0;}
      const fd=this.s+this.pole/(1-this.pole),P=SR/(this.bf*Math.pow(2,this.bs/12));
      let Nn=Math.floor(P-fd-.1),dn=P-fd-Nn;
      if(dn<.1){Nn--;dn++;}
      Nn=clamp(Nn,4,MAX_DELAY-4);
      if(Nn>this.N)for(let k=this.N;k<Nn;k++)this.buf[k]=this.buf[k%this.N];
      if(Nn!==this.N){if(this.w>=Nn)this.w=0;this.N=Nn;}
      this.apC=(1-dn)/(1+dn);
    }
    const buf = this.buf, N = this.N, g = this.g, s = this.s, pole = this.pole, apC = this.apC, M = this.pickM;
    let w = this.w, lp = this.lp, prevIn = this.prevIn, apX1 = this.apX1, apY1 = this.apY1, fade = this.fade;
    const es = this.es, pk = this.pk;
    let env = this.env;
    const dual = this.dual, N2 = this.N2, g2 = this.g2, apC2 = this.apC2;
    let w2 = this.w2, lp2 = this.lp2, prev2 = this.prev2, ap2X1 = this.ap2X1, ap2Y1 = this.ap2Y1;
    let peak = 0;
    for (let i = a; i < b; i++) {
      const x = buf[w];
      // loop: average → one-pole → fractional allpass → loss
      const avg = (1 - s) * x + s * prevIn;
      prevIn = x;
      lp = avg + pole * (lp - avg);
      const ap = apC * lp + apX1 - apC * apY1;
      apX1 = lp; apY1 = ap;
      buf[w] = ap * g;
      let y = x;
      if (M) { let j = w - M; if (j < 0) j += N; y = x - buf[j]; }
      if (dual) {
        const b2 = this.buf2, x2 = b2[w2];
        const avg2 = (1 - s) * x2 + s * prev2;
        prev2 = x2;
        lp2 = avg2 + pole * (lp2 - avg2);
        const ap2 = apC2 * lp2 + ap2X1 - apC2 * ap2Y1;
        ap2X1 = lp2; ap2Y1 = ap2;
        b2[w2] = ap2 * g2;
        y += M ? 0.8 * x2 : x2;
        if (++w2 >= N2) w2 = 0;
      }
      if (this.clickLeft > 0) {
        // pick contact: band-limited noise (a plectrum on a string, not a digital tick)
        const nz = rng.bi();
        this.clickLp += 0.45 * (nz - this.clickLp);
        this.clickLp2 = (this.clickLp2 || 0) + 0.12 * (this.clickLp - (this.clickLp2 || 0));
        y += (this.clickLp - this.clickLp2) * this.clickAmp * 1.6 * (this.clickLeft / (0.004 * SR));
        this.clickLeft--;
      }
      if (pk) y = pk.run(y);
      if (es) { if (env < 1) env = Math.min(1, env + es); y *= env; }
      if (this.fadeStep) { fade -= this.fadeStep; if (fade <= 0) { fade = 0; this.active = false; } }
      y *= fade;
      out[i] += y;
      const ay = y < 0 ? -y : y;
      if (ay > peak) peak = ay;
      if (++w >= N) w = 0;
    }
    this.w = w; this.lp = lp; this.prevIn = prevIn; this.apX1 = apX1; this.apY1 = apY1; this.fade = fade; this.env = env;
    if (dual) { this.w2 = w2; this.lp2 = lp2; this.prev2 = prev2; this.ap2X1 = ap2X1; this.ap2Y1 = ap2Y1; }
    this.age += b - a;
    if (peak < 2e-5) { if ((this.quiet += b - a) > SR * 0.05) this.active = false; } else this.quiet = 0;
  }
}

// ───────────────────────── drums ─────────────────────────
// Modal synthesis: drumheads are sums of circular-membrane modes with their own decays,
// cymbals are noise and metallic partials through resonant bands whose brightness falls
// over time. Softer hits are darker as well as quieter, and every hit varies slightly.

const KITS = {
  studio: { kick: 52, kickBend: 1.9, kickDecay: 0.30, kickClick: 0.55, shell: 0.3, snare: 188, snareDecay: 0.16, wires: 0.2, snareBody: 1.0, tom: [196, 147, 104], tomDecay: 0.48, hatHz: 1.0, hat: 1.0, cym: 1.0, bright: 1.0, room: 1.0 },
  rock: { kick: 50, kickBend: 2.1, kickDecay: 0.34, kickClick: 0.8, shell: 0.35, snare: 176, snareDecay: 0.2, wires: 0.24, snareBody: 1.15, tom: [176, 128, 90], tomDecay: 0.6, hatHz: 0.94, hat: 1.0, cym: 1.1, bright: 0.96, room: 1.45 },
  tight: { kick: 58, kickBend: 1.6, kickDecay: 0.2, kickClick: 0.75, shell: 0.2, snare: 228, snareDecay: 0.11, wires: 0.13, snareBody: 0.8, tom: [236, 178, 128], tomDecay: 0.32, hatHz: 1.08, hat: 1.05, cym: 0.85, bright: 1.05, room: 0.55 },
  vintage: { kick: 60, kickBend: 1.4, kickDecay: 0.26, kickClick: 0.25, shell: 0.45, snare: 205, snareDecay: 0.19, wires: 0.24, snareBody: 1.2, tom: [205, 152, 108], tomDecay: 0.5, hatHz: 0.88, hat: 0.85, cym: 0.85, bright: 0.72, room: 1.15 },
  jazz: { kick: 64, kickBend: 1.2, kickDecay: 0.36, kickClick: 0.2, shell: 0.6, snare: 240, snareDecay: 0.17, wires: 0.17, snareBody: 1.1, tom: [240, 180, 130], tomDecay: 0.62, hatHz: 0.92, hat: 0.85, cym: 1.05, bright: 0.85, room: 1.25 },
};

// audience perspective; crashes alternate between a left and a right cymbal
const DRUM_PAN = { K: 0, S: 0.06, X: 0.06, H: -0.42, O: -0.42, P: -0.38, R: 0.48, B: 0.48, C: -0.5, T: -0.26, M: 0.12, F: 0.44, L: 0.08, Z: 0.05, Q: 0.62, Y: -0.6 };
const HAT_RATIOS = [1, 1.3427, 1.6213, 1.7612, 2.2016, 3.2134];
const RIDE_RATIOS = [1, 2.31, 3.47, 4.12, 5.62];
const MEMBRANE = [1, 1.594, 2.136, 2.296, 2.653, 2.918];

const DRUM_SCRATCH = new Float32Array(BLOCK);
class DrumVoice {
  constructor() {
    this.active = false;
    this.f = Array.from({ length: 6 }, () => new Biquad());
    this.ph = new Float64Array(8);
    this.e = new Float64Array(8);
    this.c = new Float64Array(8);
    this.t = 0;
  }
  start(piece, vel, kit, rng, side) {
    const K = DrumVoice.k;
    this.p = piece; this.v = vel; this.kit = kit; this.t = 0; this.active = true; this.choke = 0;
    this.pan = piece === 'C' && side ? 0.52 : DRUM_PAN[piece] || 0;
    for (let i = 0; i < 8; i++) this.ph[i] = rng.next();
    this.e.fill(1);
    const v = vel, k = kit;
    const rr = 1 + (rng.next() - 0.5) * 0.025; // round-robin: no two hits identical
    const vary = 1 + (rng.next() - 0.5) * 0.12;
    this.bright = clamp((0.42 + 0.58 * v) * k.bright, 0.25, 1.2);
    const B = this.bright, f = this.f;
    this.blk = 0;
    switch (piece) {
      case 'K':
        this.f0 = k.kick * rr * (1 + (v - 0.8) * 0.05);
        this.c[0] = K(k.kickDecay * (0.6 + v * 0.3) * vary); this.c[1] = K(0.024); this.c[2] = K(0.0045); this.c[3] = K(0.05); this.c[4] = K(0.009);
        f[0].set('bp', 3000 + 1800 * B, 0.8); f[1].set('lp', 5200 + 4000 * B, 0.6);
        this.life = k.kickDecay * 4.5;
        break;
      case 'S': {
        this.f0 = k.snare * rr;
        const d = k.snareDecay * (0.7 + v * 0.45) * vary;
        this.modeC = MEMBRANE.map((_, i) => K(d * [1, 0.62, 0.5, 0.42, 0.34, 0.3][i]));
        this.modeA = [1, 0.62, 0.42, 0.36, 0.22, 0.16].map((a) => a * k.snareBody);
        this.me = new Float64Array(6).fill(1);
        const ghost = v < 0.42;
        this.wd = k.wires * (0.55 + v * 0.7) * vary;
        this.c[1] = K(0.009); this.c[2] = K(0.005 + 0.002 * v); this.c[3] = K(this.wd); this.c[4] = K(0.035);
        this.wireAmt = (ghost ? 0.45 : 1) * (0.55 + v * 0.6);
        f[0].set('hp', 650 - 150 * v, 0.6); f[1].set('lp', 3600 + 3600 * B, 0.55); f[2].set('peak', 1100, 0.8, 4);
        f[3].set('bp', 1800 + 900 * B, 0.7); // crack: the stick on the head
        this.life = Math.max(d, this.wd) * 5;
        break;
      }
      case 'X':
        this.c[0] = K(0.022 * vary); this.c[1] = K(0.011);
        f[0].set('bp', 1650 * rr, 5); f[1].set('bp', 540 * rr, 7); f[2].set('hp', 1800, 0.7);
        this.life = 0.18;
        break;
      case 'H': case 'O': case 'P': {
        const hz = k.hatHz * rr;
        this.base = 380 * hz;
        const tau = piece === 'H' ? (0.018 + 0.024 * v) * vary : piece === 'P' ? 0.016 : (0.32 + 0.26 * v) * vary;
        this.c[0] = K(tau); this.c[1] = K(0.0009); this.c[2] = K(0.006);
        f[0].set('bp', 3600 * hz, 1.4); f[1].set('bp', 6900 * hz, 1.6); f[2].set('bp', 9800 * hz, 1.4);
        f[3].set('hp', piece === 'O' ? 2400 : piece === 'P' ? 1200 : 3200, 0.7);
        f[4].set('lp', (7000 + 7000 * B), 0.6);
        f[5].set('bp', 1050, 1.2);
        this.life = tau * 5.5;
        break;
      }
      case 'R': case 'B': {
        this.base = (piece === 'B' ? 690 : 470) * rr;
        this.c[0] = K((piece === 'B' ? 1.4 : 1.8) * vary); this.c[1] = K(piece === 'B' ? 0.9 : 0.42); this.c[2] = K(0.03); this.c[3] = K(0.0025);
        f[0].set('bp', 4800, 1.1); f[1].set('bp', 7600, 1.3); f[2].set('hp', 1800, 0.7); f[3].set('lp', 6500 + 6000 * B, 0.6);
        this.life = 4;
        break;
      }
      case 'C': {
        this.base = (side ? 300 : 262) * rr;
        const d = (1.0 + 0.8 * v) * vary * (side ? 0.85 : 1);
        this.c[0] = K(d); this.c[1] = K(0.55); this.c[2] = K(0.0035); this.c[3] = K(0.09);
        f[0].set('bp', 2900 * rr, 0.8); f[1].set('bp', 5600 * rr, 0.9); f[2].set('bp', 8800 * rr, 1.0); f[3].set('hp', 900, 0.7);
        this.lpBase = 3200; this.lpRange = 8500 * B;
        f[4].set('lp', this.lpBase + this.lpRange, 0.6);
        this.life = d * 5;
        break;
      }
      case 'T': case 'M': case 'F': {
        const i = piece === 'T' ? 0 : piece === 'M' ? 1 : 2;
        this.f0 = k.tom[i] * rr;
        const d = k.tomDecay * (0.85 + i * 0.15) * (0.75 + v * 0.35) * vary;
        this.modeC = [K(d), K(d * 0.45), K(d * 0.3)];
        this.modeA = [1, 0.32, 0.16];
        this.me = new Float64Array(3).fill(1);
        this.c[1] = K(0.045); this.c[2] = K(0.006);
        f[0].set('bp', 2600, 0.7); f[1].set('bp', this.f0 * 4.2, 1.2);
        this.life = d * 5;
        break;
      }
      case 'L':
        this.c[0] = K(0.12);
        f[0].set('bp', 1200 * rr, 1.3); f[1].set('hp', 650, 0.7);
        this.life = 0.8;
        break;
      case 'Z':
        this.c[0] = K(0.16);
        f[0].set('lp', 3000, 0.6); f[1].set('hp', 850, 0.7);
        this.life = 1.0;
        break;
      case 'Q': // tambourine: jingles
        this.base = 2900 * rr;
        this.c[0] = K(0.09 * vary); this.c[1] = K(0.02);
        f[0].set('bp', 7200, 1.6); f[1].set('bp', 10500, 1.8); f[2].set('hp', 4000, 0.7);
        this.life = 0.6;
        break;
      case 'Y': // shaker
        this.c[0] = K(0.045 * vary);
        f[0].set('bp', 5800 * rr, 1.3); f[1].set('hp', 3000, 0.7); f[2].set('lp', 11000 * B, 0.6);
        this.life = 0.35;
        break;
      default: this.active = false;
    }
  }
  chokeNow() { this.choke = Math.round(0.012 * SR); }
  /** Per-sample decay multiplier for a time constant in seconds. */
  static k(tau) { return Math.exp(-1 / (tau * SR)); }
  render(L, R, a, b, rng) {
    if (!this.active) return;
    const p = this.p, e = this.e, f = this.f;
    const Y = DRUM_SCRATCH;
    // cymbals get darker as they ring: refresh the lowpass once per block
    if (p === 'C') f[4].set('lp', this.lpBase + this.lpRange * e[7], 0.6);
    if (p === 'R' || p === 'B') f[3].set('lp', 5000 + 7000 * this.bright * (0.55 + 0.45 * e[1]), 0.6);
    switch (p) {
      case 'K': this.rK(Y, a, b, rng); break;
      case 'S': this.rS(Y, a, b, rng); break;
      case 'X': this.rX(Y, a, b, rng); break;
      case 'H': this.rH(Y, a, b, rng); break;
      case 'O': this.rH(Y, a, b, rng); break;
      case 'P': this.rH(Y, a, b, rng); break;
      case 'R': this.rR(Y, a, b, rng); break;
      case 'B': this.rR(Y, a, b, rng); break;
      case 'C': this.rC(Y, a, b, rng); break;
      case 'T': this.rT(Y, a, b, rng); break;
      case 'M': this.rT(Y, a, b, rng); break;
      case 'F': this.rT(Y, a, b, rng); break;
      case 'L': this.rL(Y, a, b, rng); break;
      case 'Z': this.rZ(Y, a, b, rng); break;
      case 'Q': this.rQ(Y, a, b, rng); break;
      case 'Y': this.rY(Y, a, b, rng); break;
    }
    const gl = Math.sqrt(0.5 * (1 - this.pan)), gr = Math.sqrt(0.5 * (1 + this.pan));
    const inv = 1 / SR;
    let t = this.t;
    for (let i = a; i < b; i++) {
      let y = Y[i];
      if (this.choke > 0) { y *= this.choke / (0.012 * SR); if (--this.choke <= 0) { this.active = false; } }
      L[i] += y * gl;
      R[i] += y * gr;
      t += inv;
      if (t > this.life) this.active = false;
      if (!this.active) break;
    }
    this.t = t;
  }
  rK(Y, a, b, rng) {
    const v = this.v, k = this.kit, e = this.e, c = this.c, ph = this.ph, f = this.f, p = this.p;
    const inv = 1 / SR, vg = Math.pow(v, 1.35);
    let t = this.t;
    for (let i = a; i < b; i++) {
      let y = 0;

          const fr = this.f0 * (1 + k.kickBend * e[1]);
          ph[0] += fr * inv; if (ph[0] >= 1) ph[0] -= 1;
          ph[1] += fr * 1.52 * inv; if (ph[1] >= 1) ph[1] -= 1;
          ph[2] += 1150 * inv; if (ph[2] >= 1) ph[2] -= 1;
          const att = t < 0.0012 ? t / 0.0012 : 1;
          let body = (Math.sin(TAU * ph[0]) * e[0] + Math.sin(TAU * ph[1]) * e[3] * k.shell) * att;
          body = Math.tanh(body * (1.25 + v * 0.9)) * 0.85;
          const beater = e[2] > 1e-4 ? f[0].run(rng.bi()) * e[2] * k.kickClick * (0.5 + v * 1.6) * 1.6 + Math.sin(TAU * ph[2]) * e[4] * 0.55 * k.kickClick * v : 0;
          y = f[1].run(body + beater) * vg * 1.15;
          e[0] *= c[0]; e[1] *= c[1]; e[2] *= c[2]; e[3] *= c[3]; e[4] *= c[4];
      Y[i] = y;
      t += inv;
    }
  }
  rS(Y, a, b, rng) {
    const v = this.v, k = this.kit, e = this.e, c = this.c, ph = this.ph, f = this.f, p = this.p;
    const inv = 1 / SR, vg = Math.pow(v, 1.35);
    let t = this.t;
    for (let i = a; i < b; i++) {
      let y = 0;

          const bend = 1 + 0.07 * e[1];
          let body = 0;
          const me = this.me, mc = this.modeC, ma = this.modeA;
          if (me[0] > 1e-4) for (let j = 0; j < 6; j++) {
            if (me[j] < 1e-4) continue;
            let q = ph[j] + this.f0 * MEMBRANE[j] * bend * inv; if (q >= 1) q -= 1; ph[j] = q;
            body += Math.sin(TAU * q) * me[j] * ma[j];
            me[j] *= mc[j];
          }
          const att = t < 0.0008 ? t / 0.0008 : 1;
          const n = rng.bi();
          // wires rattle with the head's motion
          const buzz = 0.6 + 0.4 * Math.min(1, Math.abs(body));
          const wires = f[2].run(f[1].run(f[0].run(n))) * e[3] * buzz * this.wireAmt * 0.9;
          const crack = e[2] > 1e-4 ? f[3].run(n) * e[2] * (0.6 + v * 1.4) : 0;
          y = (body * 0.62 * att + wires + crack) * vg * 0.95;
          e[1] *= c[1]; e[2] *= c[2]; e[3] *= c[3];
      Y[i] = y;
      t += inv;
    }
  }
  rX(Y, a, b, rng) {
    const v = this.v, k = this.kit, e = this.e, c = this.c, ph = this.ph, f = this.f, p = this.p;
    const inv = 1 / SR, vg = Math.pow(v, 1.35);
    let t = this.t;
    for (let i = a; i < b; i++) {
      let y = 0;

          const n = rng.bi();
          ph[0] += 470 * inv; if (ph[0] >= 1) ph[0] -= 1;
          y = (f[0].run(n) * 1.9 + f[1].run(n) * 1.5 + Math.sin(TAU * ph[0]) * 0.35 * e[1] + f[2].run(n) * 0.25 * e[1]) * e[0] * vg * 0.75;
          e[0] *= c[0]; e[1] *= c[1];
      Y[i] = y;
      t += inv;
    }
  }
  rH(Y, a, b, rng) {
    const v = this.v, k = this.kit, e = this.e, c = this.c, ph = this.ph, f = this.f, p = this.p;
    const inv = 1 / SR, vg = Math.pow(v, 1.35);
    let t = this.t;
    for (let i = a; i < b; i++) {
      let y = 0;

          const n = rng.bi();
          const x = n * 0.72;
          let sh = f[0].run(x) * 0.55 + f[1].run(x) * 0.9 + f[2].run(x) * 0.7;
          sh = f[4].run(f[3].run(sh));
          const att = t < 0.0004 ? t / 0.0004 : 1;
          if (p === 'P') {
            y = (f[5].run(n) * 0.6 * e[2] + sh * 0.7) * e[0] * att;
          } else {
            const stick = e[1] * n * 0.25; // tip transient
            y = (sh * (p === 'O' ? 1.0 : 1.1) + stick) * e[0] * att;
          }
          y *= 0.55 * k.hat * Math.pow(v, 1.25);
          e[0] *= c[0]; e[1] *= c[1]; e[2] *= c[2];
      Y[i] = y;
      t += inv;
    }
  }
  rR(Y, a, b, rng) {
    const v = this.v, k = this.kit, e = this.e, c = this.c, ph = this.ph, f = this.f, p = this.p;
    const inv = 1 / SR, vg = Math.pow(v, 1.35);
    let t = this.t;
    for (let i = a; i < b; i++) {
      let y = 0;

          const base = this.base * inv;
          let ping = 0;
          for (let j = 0; j < 5; j++) { let q = ph[j] + base * RIDE_RATIOS[j]; if (q >= 1) q -= 1; ph[j] = q; ping += Math.sin(TAU * q) * (1 / (j + 1.4)); }
          const n = rng.bi();
          const wash = f[3].run(f[2].run(f[0].run(n) * 0.8 + f[1].run(n) * 0.7));
          const bloom = 1 - e[2];
          const pingAmt = p === 'B' ? 0.55 : 0.2;
          y = (ping * pingAmt * e[1] + wash * (0.32 + 0.25 * bloom) * e[0] + n * e[3] * 0.18) * 0.62 * k.cym * Math.pow(v, 1.2);
          e[0] *= c[0]; e[1] *= c[1]; e[2] *= c[2]; e[3] *= c[3];
      Y[i] = y;
      t += inv;
    }
  }
  rC(Y, a, b, rng) {
    const v = this.v, k = this.kit, e = this.e, c = this.c, ph = this.ph, f = this.f, p = this.p;
    const inv = 1 / SR, vg = Math.pow(v, 1.35);
    let t = this.t;
    for (let i = a; i < b; i++) {
      let y = 0;

          const n = rng.bi();
          const x = n * 0.8;
          let sh = f[0].run(x) * 0.65 + f[1].run(x) * 0.8 + f[2].run(x) * 0.55;
          sh = f[4].run(f[3].run(sh));
          const bloom = t < 0.004 ? t / 0.004 : 1;
          y = (sh * e[0] * bloom + n * e[2] * 0.35) * 0.72 * k.cym * Math.pow(v, 1.15);
          e[0] *= c[0]; e[2] *= c[2]; e[7] *= c[3]; // e[7] drives the darkening
      Y[i] = y;
      t += inv;
    }
  }
  rT(Y, a, b, rng) {
    const v = this.v, k = this.kit, e = this.e, c = this.c, ph = this.ph, f = this.f, p = this.p;
    const inv = 1 / SR, vg = Math.pow(v, 1.35);
    let t = this.t;
    for (let i = a; i < b; i++) {
      let y = 0;

          const bend = 1 + 0.22 * e[1];
          let body = 0;
          const me = this.me, mc = this.modeC, ma = this.modeA;
          for (let j = 0; j < 3; j++) {
            let q = ph[j] + this.f0 * MEMBRANE[j] * bend * inv; if (q >= 1) q -= 1; ph[j] = q;
            body += Math.sin(TAU * q) * me[j] * ma[j];
            me[j] *= mc[j];
          }
          const nz = rng.bi();
          const stick = e[2] > 1e-4 ? (f[0].run(nz) * 2.2 + f[1].run(nz) * 1.2) * e[2] * (0.4 + v) : 0;
          y = Math.tanh((body + stick) * 1.15) * vg * 0.95;
          e[1] *= c[1]; e[2] *= c[2];
      Y[i] = y;
      t += inv;
    }
  }
  rL(Y, a, b, rng) {
    const v = this.v, k = this.kit, e = this.e, c = this.c, ph = this.ph, f = this.f, p = this.p;
    const inv = 1 / SR, vg = Math.pow(v, 1.35);
    let t = this.t;
    for (let i = a; i < b; i++) {
      let y = 0;

          const n = rng.bi();
          let bursts = (t < 0.008 ? 1 : 0) + (t >= 0.010 && t < 0.017 ? 0.85 : 0) + (t >= 0.019 && t < 0.025 ? 0.7 : 0);
          if (t >= 0.025) { bursts += e[0]; e[0] *= c[0]; }
          y = f[1].run(f[0].run(n)) * bursts * 1.4 * v;
      Y[i] = y;
      t += inv;
    }
  }
  rZ(Y, a, b, rng) {
    const v = this.v, k = this.kit, e = this.e, c = this.c, ph = this.ph, f = this.f, p = this.p;
    const inv = 1 / SR, vg = Math.pow(v, 1.35);
    let t = this.t;
    for (let i = a; i < b; i++) {
      let y = 0;

          const n = rng.bi();
          const env = t < 0.05 ? t / 0.05 : e[0];
          if (t >= 0.05) e[0] *= c[0];
          y = f[1].run(f[0].run(n)) * env * 0.5 * v;
      Y[i] = y;
      t += inv;
    }
  }
  rQ(Y, a, b, rng) {
    const v = this.v, k = this.kit, e = this.e, c = this.c, ph = this.ph, f = this.f, p = this.p;
    const inv = 1 / SR, vg = Math.pow(v, 1.35);
    let t = this.t;
    for (let i = a; i < b; i++) {
      let y = 0;

          let metal = 0;
          const base = this.base * inv;
          for (let j = 0; j < 4; j++) { let q = ph[j] + base * HAT_RATIOS[j + 1]; if (q >= 1) q -= 1; ph[j] = q; metal += q < 0.5 ? 1 : -1; }
          const n = rng.bi();
          const shake = t < 0.012 ? 1 : 0.55 + 0.45 * Math.max(0, Math.sin(t * 160));
          y = f[2].run(f[0].run(n * 0.7 + metal * 0.12) + f[1].run(n * 0.5)) * e[0] * shake * 0.85 * Math.pow(v, 1.2);
          e[0] *= c[0];
      Y[i] = y;
      t += inv;
    }
  }
  rY(Y, a, b, rng) {
    const v = this.v, k = this.kit, e = this.e, c = this.c, ph = this.ph, f = this.f, p = this.p;
    const inv = 1 / SR, vg = Math.pow(v, 1.35);
    let t = this.t;
    for (let i = a; i < b; i++) {
      let y = 0;

          const n = rng.bi();
          const env = t < 0.012 ? t / 0.012 : e[0];
          if (t >= 0.012) e[0] *= c[0];
          y = f[2].run(f[1].run(f[0].run(n))) * env * 0.9 * Math.pow(v, 1.3);
      Y[i] = y;
      t += inv;
    }
  }
}

// Shared Room DSP (C4 single source of truth: live FDN adapter in 08-iv-band-engine.js + static convolution adapter in partner.js)
const REVERBS = {
  room: { scale: 0.85, pre: 0.008, er: 0.55, t60: [0.6, 1.5], damp: [0.32, 0.5], hp: 200, lp: 7000 },
  plate: { scale: 0.7, pre: 0.012, er: 0.15, t60: [1.2, 2.6], damp: [0.18, 0.32], hp: 300, lp: 10000 },
  hall: { scale: 1.6, pre: 0.028, er: 0.4, t60: [1.6, 3.4], damp: [0.3, 0.45], hp: 180, lp: 6500 },
};
const LEAD_PRE = 0.022;
const ROOM_TRIM = { room: 0.97, plate: 0.917, hall: 0.97 };
const roomWet = (amount, type) => (0.45 + clamp(amount, 0, 1) * 0.8) * (ROOM_TRIM[type] || 0.97);

/** Short stereo early reflections: the sound of the kit in a room, and shared early reflections for FDN + partner IR. */
class DrumRoom {
  constructor() {
    this.size = Math.round(0.04 * SR);
    this.buf = new Float32Array(this.size); this.w = 0;
    const tl = [2.9, 6.7, 10.8, 15.9, 21.7, 28.3], tr = [3.8, 8.1, 12.6, 17.8, 24.4, 31.0];
    const g = [0.55, 0.42, 0.33, 0.26, 0.2, 0.15];
    this.tl = tl.map((m) => Math.round((m / 1000) * SR)); this.tr = tr.map((m) => Math.round((m / 1000) * SR)); this.g = g;
    this.hp = bq('hp', 180, 0.7); this.lpL = bq('lp', 6500, 0.6); this.lpR = bq('lp', 6200, 0.6);
  }
  /** Adds reflections of (srcL, srcR) — or of L, R themselves — into L, R. */
  process(L, R, n, amt, srcL, srcR) {
    const buf = this.buf, size = this.size;
    const sL = srcL || L, sR = srcR || R;
    for (let i = 0; i < n; i++) {
      buf[this.w] = this.hp.run((sL[i] + sR[i]) * 0.5);
      let l = 0, r = 0;
      for (let j = 0; j < 6; j++) {
        let a = this.w - this.tl[j]; if (a < 0) a += size;
        let b = this.w - this.tr[j]; if (b < 0) b += size;
        l += buf[a] * this.g[j]; r += buf[b] * this.g[j];
      }
      L[i] += this.lpL.run(l) * amt; R[i] += this.lpR.run(r) * amt;
      if (++this.w >= size) this.w = 0;
    }
  }
}

/** Shared wooden studio live-room early reflections (6 cross-ear taps, 9..37 ms, 180-5200 Hz). */
class LiveRoomER {
  constructor() {
    this.size = Math.round(0.044 * SR);
    this.bL = new Float32Array(this.size); this.bR = new Float32Array(this.size); this.w = 0;
    this.tl = [9.1, 13.4, 18.2, 23.7, 29.3, 35.1].map((m) => Math.round((m / 1000) * SR));
    this.tr = [10.3, 14.8, 19.6, 25.1, 31.0, 36.8].map((m) => Math.round((m / 1000) * SR));
    this.g = [0.22, -0.17, 0.14, -0.11, 0.085, -0.065];
    this.hpL = bq('hp', 180, 0.7); this.hpR = bq('hp', 180, 0.7);
    this.lpL = bq('lp', 5200, 0.65); this.lpR = bq('lp', 5200, 0.65);
  }
  process(L, R, n, amt, sL, sR) {
    if (amt <= 0.001) return;
    const bL = this.bL, bR = this.bR, sz = this.size, tl = this.tl, tr = this.tr, g = this.g;
    for (let i = 0; i < n; i++) {
      bL[this.w] = this.hpL.run(sL[i]); bR[this.w] = this.hpR.run(sR[i]);
      let l = 0, r = 0;
      for (let j = 0; j < 6; j++) {
        let a = this.w - tl[j]; if (a < 0) a += sz;
        let b = this.w - tr[j]; if (b < 0) b += sz;
        // Alternate ipsilateral and cross-ear taps for realistic wooden room width
        const xl = (j & 1) ? bR[a] : bL[a], xr = (j & 1) ? bL[b] : bR[b];
        l += xl * g[j]; r += xr * g[j];
      }
      L[i] += this.lpL.run(l) * amt; R[i] += this.lpR.run(r) * amt;
      if (++this.w >= sz) this.w = 0;
    }
  }
}

/** 8-line feedback delay network with stereo injection, early reflections and slowly modulated
 *  delay lengths (live AudioWorklet adapter) or still delay lengths (static convolution IR adapter). */
class Fdn {
  constructor(modOn = true) {
    this.base = [29.7, 37.1, 41.1, 43.7, 53.0, 59.9, 67.7, 73.1];
    this.modOn = !!modOn;
    this.lfo = new Float64Array(8); this.mod = new Float64Array(8);
    this.rate = this.base.map((_, i) => (0.11 + i * 0.037) / SR);
    this.idx = new Int32Array(8);
    this.lp = new Float32Array(8);
    this.x = new Float32Array(8);
    this.er = new DrumRoom();
    this.erL = new Float32Array(BLOCK); this.erR = new Float32Array(BLOCK);
    this.dense = false; this.dif = null;
    this.setType('room', 0.35);
  }
  setDense(on) {
    on = !!on;
    if (on === this.dense) return;
    this.dense = on;
    this.dif = on ? this.makeDif() : null;
  }
  makeDif() {
    const sc = (this.t ? this.t.scale : 0.85), mk = (ms) => ({ b: new Float32Array(Math.max(8, Math.round((ms / 1000) * SR * (0.6 + 0.4 * sc)))), i: 0 });
    return { L: [4.77, 7.13, 10.61, 14.93].map(mk), R: [4.77, 7.13, 10.61, 14.93].map(mk) };
  }
  setType(type, amount) {
    const t = REVERBS[type] || REVERBS.room;
    if (this.type !== type) {
      this.type = type;
      this.len = this.base.map((m) => Math.round((m / 1000) * SR * t.scale * 1.25));
      this.lines = this.len.map((l) => new Float32Array(l + 24));
      this.idx.fill(0); this.lp.fill(0);
      this.pre = new Float32Array(Math.max(1, Math.round(t.pre * SR))); this.preR = new Float32Array(this.pre.length); this.pi = 0;
      this.inHpL = bq('hp', t.hp, 0.7); this.inHpR = bq('hp', t.hp, 0.7);
      this.inLpL = bq('lp', t.lp, 0.7); this.inLpR = bq('lp', t.lp, 0.7);
      this.t = t; if (this.dense) this.dif = this.makeDif();
    }
    this.t = t;
    const a = clamp(amount, 0, 1);
    this.setDecay(t.t60[0] + (t.t60[1] - t.t60[0]) * a, t.damp[0] + (t.damp[1] - t.damp[0]) * a);
  }
  setDecay(t60, damp) {
    this.g = this.len.map((l) => Math.pow(0.001, l / (t60 * SR)));
    this.damp = damp;
  }
  read(k, mod) {
    const line = this.lines[k], size = line.length;
    let p = this.idx[k] - this.len[k] - mod;
    if (p < 0) p += size;
    const i = p | 0, f = p - i;
    const j = i + 1 < size ? i + 1 : 0;
    return line[i] * (1 - f) + line[j] * f;
  }
  process(inL, inR, outL, outR, n, wet) {
    const x = this.x, t = this.t;
    const eL = this.erL, eR = this.erR;
    for (let i = 0; i < n; i++) { eL[i] = 0; eR[i] = 0; }
    if (t.er > 0) { this.er.process(eL, eR, n, t.er, inL, inR); }
    const norm = 0.35355339;
    for (let i = 0; i < n; i++) {
      const sl = this.inLpL.run(this.inHpL.run(inL[i])), sr = this.inLpR.run(this.inHpR.run(inR[i]));
      let dl = this.pre[this.pi], dr = this.preR[this.pi];
      this.pre[this.pi] = sl; this.preR[this.pi] = sr; this.pi = (this.pi + 1) % this.pre.length;
      if (this.dif) {
        const DL = this.dif.L, DR = this.dif.R;
        for (let k = 0; k < 4; k++) {
          const a = DL[k], va = a.b[a.i], ya = va - 0.6 * dl; a.b[a.i] = dl + 0.6 * ya; if (++a.i >= a.b.length) a.i = 0; dl = ya;
          const c = DR[k], vc = c.b[c.i], yc = vc - 0.6 * dr; c.b[c.i] = dr + 0.6 * yc; if (++c.i >= c.b.length) c.i = 0; dr = yc;
        }
      }
      for (let k = 0; k < 8; k++) {
        const v = this.read(k, this.mod[k]);
        this.lp[k] = v + this.damp * (this.lp[k] - v);
        x[k] = this.lp[k] * this.g[k];
      }
      for (let h = 1; h < 8; h <<= 1) for (let j = 0; j < 8; j += h << 1) for (let k = j; k < j + h; k++) { const a = x[k], b = x[k + h]; x[k] = a + b; x[k + h] = a - b; }
      for (let k = 0; k < 8; k++) {
        const line = this.lines[k];
        line[this.idx[k]] = x[k] * norm + ((k & 1) ? dr : dl) * ((k & 2) ? -0.5 : 0.5);
        if (++this.idx[k] >= line.length) this.idx[k] = 0;
      }
      const l = (x[0] - x[2] + x[4] - x[6]) * norm, r = (x[1] - x[3] + x[5] - x[7]) * norm;
      outL[i] += (l + eL[i]) * wet; outR[i] += (r + eR[i]) * wet;
    }
    if (this.modOn) {
      for (let k = 0; k < 8; k++) { this.lfo[k] += this.rate[k] * TAU * n; if (this.lfo[k] > TAU) this.lfo[k] -= TAU; this.mod[k] = 6 * Math.sin(this.lfo[k]); }
    }
  }
}

/** Static convolution IR adapter (used by partner.js with +22 ms LEAD_PRE): runs the exact Fdn + DrumRoom on a unit impulse. */
function renderRoomIR(ctx, type, amount, dense) {
  const t = REVERBS[type] || REVERBS.room, a = clamp(amount, 0, 1);
  const t60 = t.t60[0] + (t.t60[1] - t.t60[0]) * a;
  const n = Math.ceil((t60 * 1.15 + t.pre + 0.06) * SR);
  const buf = ctx.createBuffer(2, n, SR), L = buf.getChannelData(0), R = buf.getChannelData(1);
  const fdn = new Fdn(false);
  fdn.setDense(!!dense);
  fdn.setType(type, a);
  const iL = new Float32Array(BLOCK), iR = new Float32Array(BLOCK);
  const oL = new Float32Array(BLOCK), oR = new Float32Array(BLOCK);
  for (let pos = 0; pos < n; pos += BLOCK) {
    const chunk = Math.min(BLOCK, n - pos);
    iL.fill(0); iR.fill(0); oL.fill(0); oR.fill(0);
    if (pos === 0) { iL[0] = 1; iR[0] = 1; }
    fdn.process(iL, iR, oL, oR, chunk, 1);
    L.set(chunk === BLOCK ? oL : oL.subarray(0, chunk), pos);
    R.set(chunk === BLOCK ? oR : oR.subarray(0, chunk), pos);
  }
  const f = Math.round(0.03 * SR);
  for (let i = 0; i < f; i++) { const w = i / f; L[n - 1 - i] *= w; R[n - 1 - i] *= w; }
  return buf;
}
if (typeof globalThis !== 'undefined') globalThis.__RoomDSP = { REVERBS, ROOM_TRIM, LEAD_PRE, roomWet, DrumRoom, Fdn, renderRoomIR };

// ───────────────────────── keys ─────────────────────────

/** Physically modelled piano: two detuned string loops per note with stiffness (dispersion),
 *  a felt hammer whose pulse narrows and brightens with velocity, a soundboard knock,
 *  dampers on release (none in the top octaves), and pitch-dependent stereo placement. */
const PIANO_BUF = 2400;
class PianoVoice {
  constructor() {
    this.b1 = new Float32Array(PIANO_BUF); this.b2 = new Float32Array(PIANO_BUF);
    this.active = false; this.t = 0;
    this.knock = new Biquad(); this.knock2 = new Biquad();
  }
  static loop(f, disp, loss) {
    // exact phase delays at f of the loss lowpass and dispersion allpasses; the tuning allpass makes up the rest
    const w = (TAU * f) / SR;
    const ph = (re, im) => Math.atan2(im, re);
    const apPd = (a) => -(ph(a + Math.cos(w), -Math.sin(w)) - ph(1 + a * Math.cos(w), -a * Math.sin(w))) / w;
    const lpPd = -(0 - ph(1 - loss * Math.cos(w), loss * Math.sin(w))) / w;
    const P = SR / f - 2 * apPd(disp) - lpPd;
    let N = Math.floor(P - 0.3); let d = P - N; if (d < 0.3) { N -= 1; d += 1; }
    // solve the tuning allpass coefficient for an exact phase delay d at f
    let c = (1 - d) / (1 + d);
    for (let it = 0; it < 6; it++) { const e = apPd(c) - d; const de = (apPd(c + 1e-4) - apPd(c)) / 1e-4; if (Math.abs(de) < 1e-9) break; c = clamp(c - e / de, -0.99, 0.99); }
    return { N: clamp(N, 4, PIANO_BUF - 4), c };
  }
  start(kind, midi, vel, rng) {
    this.kind = 'piano'; this.n = midi; this.v = vel; this.t = 0; this.active = true; this.rel = false; this.fadeStep = 0; this.fade = 1;
    const f = mtof(midi);
    this.f = f;
    // stiffness: more dispersion low down (negative allpass coefficient = stretched partials)
    const disp = -clamp(0.18 + (64 - midi) * 0.013, 0.06, 0.8);
    this.disp = disp;
    this.loss = clamp(0.07 + (60 - midi) * 0.0025 - vel * 0.05, 0.015, 0.28);
    const det = (0.6 + rng.next() * 0.9) / 1200;
    const l1 = PianoVoice.loop(f * Math.pow(2, -det / 2), disp, this.loss), l2 = PianoVoice.loop(f * Math.pow(2, det / 2), disp, this.loss);
    this.N1 = l1.N; this.c1 = l1.c; this.N2 = l2.N; this.c2 = l2.c;
    this.w1 = 0; this.w2 = 0;
    this.s = new Float64Array(16); // filter states
    this.b1.fill(0, 0, this.N1 + 2); this.b2.fill(0, 0, this.N2 + 2);
    // decay: long in the bass, short at the top; loss filter brighter for loud, high notes
    this.t60 = clamp(16 * Math.pow(2, -(midi - 36) / 15), 0.8, 18);
    this.quiet = 0;
    this.setG(this.t60);
    this.damped = midi >= 89; // no dampers on the top strings
    // hammer: raised-cosine force pulse
    this.hLen = Math.max(5, Math.round(SR * (0.00035 + (1 - vel) * 0.0011) * Math.pow(2, -(midi - 60) / 24)));
    this.hPos = 0;
    this.hLp = 0; this.hA = clamp(0.45 + vel * 0.5, 0.3, 0.95);
    this.hShape = 1.5 + 3 * vel * vel;
    this.amp = Math.pow(vel, 1.6) * 0.9;
    this.strike = Math.max(2, Math.round(this.N1 / 7.3)); // hammer at ~1/7 of the string: comb in the excitation
    this.knock.set('lp', 180 + vel * 220, 0.8); this.knock2.set('bp', 95, 1.2);
    this.kEnv = 1; this.kC = Math.exp(-1 / (0.03 * SR));
    this.exHist = new Float32Array(this.strike + 2); this.exW = 0;
    this.pan = clamp((midi - 62) / 30, -0.8, 0.8);
  }
  setG(t60) {
    this.g1 = Math.pow(0.001, 1 / (this.f * t60));
    this.g2 = Math.pow(0.001, 1 / (this.f * t60 * 1.35)); // second string rings a little longer: the two-stage piano decay
  }
  release() { if (!this.damped && !this.rel) { this.rel = true; this.setG(0.12 + Math.max(0, (this.n - 70) * 0.004)); this.loss = Math.min(0.6, this.loss + 0.2); } }
  kill(ms = 8) { this.fadeStep = 1 / Math.max(1, (ms / 1000) * SR); }
  render(L, R, a, b, rng) {
    if (!this.active) return;
    const b1 = this.b1, b2 = this.b2, N1 = this.N1, N2 = this.N2, c1 = this.c1, c2 = this.c2, g1 = this.g1, g2 = this.g2, D = this.disp, loss = this.loss;
    const st = this.s;
    let w1 = this.w1, w2 = this.w2;
    const gl = Math.sqrt(0.5 * (1 - this.pan)) * 1.2, gr = Math.sqrt(0.5 * (1 + this.pan)) * 1.2;
    let peak = 0;
    for (let i = a; i < b; i++) {
      // hammer force into both strings (with the strike-position comb)
      let ex = 0;
      if (this.hPos < this.hLen) {
        const u = this.hPos / this.hLen;
        // compressed felt: the force peaks more sharply the harder the hit (brighter tone)
        const pulse = Math.pow(Math.sin(Math.PI * u), this.hShape) + (this.hPos < 24 ? rng.bi() * 0.25 * this.v * (1 - this.hPos / 24) : 0);
        this.hLp += this.hA * (pulse - this.hLp);
        const hist = this.exHist, hl = hist.length;
        hist[this.exW] = this.hLp;
        const old = hist[(this.exW + 1) % hl];
        this.exW = (this.exW + 1) % hl;
        ex = (this.hLp - 0.7 * old) * this.amp;
        this.hPos++;
      } else if (this.hPos < this.hLen + this.exHist.length) {
        const hist = this.exHist, hl = hist.length;
        hist[this.exW] = 0; const old = hist[(this.exW + 1) % hl]; this.exW = (this.exW + 1) % hl;
        ex = -0.7 * old * this.amp; this.hPos++;
      }
      // string 1
      let x = b1[w1];
      st[0] = x + loss * (st[0] - x);                       // loss lowpass
      let y = D * st[0] + st[1] - D * st[2]; st[1] = st[0]; st[2] = y; // dispersion 1
      let z = D * y + st[3] - D * st[4]; st[3] = y; st[4] = z;          // dispersion 2
      let q = c1 * z + st[5] - c1 * st[6]; st[5] = z; st[6] = q;        // tuning
      b1[w1] = q * g1 + ex;
      // string 2
      let x2 = b2[w2];
      st[7] = x2 + loss * (st[7] - x2);
      let y2 = D * st[7] + st[8] - D * st[9]; st[8] = st[7]; st[9] = y2;
      let z2 = D * y2 + st[10] - D * st[11]; st[10] = y2; st[11] = z2;
      let q2 = c2 * z2 + st[12] - c2 * st[13]; st[12] = z2; st[13] = q2;
      b2[w2] = q2 * g2 + ex;
      let out = (x + x2) * 0.5;
      // soundboard knock: a short low thump that gives the attack weight
      if (this.kEnv > 1e-4) { const n = rng.bi(); out += (this.knock.run(n) * 0.5 + this.knock2.run(n) * 0.35) * this.kEnv * this.amp; this.kEnv *= this.kC; }
      if (this.fadeStep) { this.fade -= this.fadeStep; if (this.fade <= 0) { this.fade = 0; this.active = false; } out *= this.fade; }
      L[i] += out * gl; R[i] += out * gr;
      const ao = out < 0 ? -out : out; if (ao > peak) peak = ao;
      if (++w1 >= N1) w1 = 0;
      if (++w2 >= N2) w2 = 0;
      if (!this.active) break;
    }
    this.w1 = w1; this.w2 = w2;
    this.t += (b - a) / SR;
    if (peak < 3e-5) { if ((this.quiet += b - a) > SR * 0.08 && this.t > 0.1) this.active = false; } else this.quiet = 0;
  }
}

class ClickVoice {
  constructor() { this.active = false; }
  start(accent, v) { this.t = 0; this.f = accent ? 1760 : 1320; this.v = v * (accent ? 1 : 0.7); this.active = true; }
  render(out, a, b) {
    if (!this.active) return;
    let t = this.t;
    for (let i = a; i < b; i++) {
      out[i] += Math.sin(TAU * this.f * t) * Math.exp(-t / 0.012) * Math.min(1, t / 0.0005) * this.v * 0.5;
      t += 1 / SR;
    }
    this.t = t;
    if (t > 0.12) this.active = false;
  }
}

// ───────────────────────── multisample player ─────────────────────────

class SampleVoice {
  constructor() { this.active = false; }
  start(zone, midi, vel) {
    this.z = zone;
    this.pcm = zone.pcm;
    this.pos = zone.offset || 0;
    this.rate = Math.pow(2, (midi - zone.root + (zone.tune || 0) / 100) / 12) * (zone.sr / SR);
    this.gain = (zone.gain || 1) * Math.pow(vel, 1.2) / 32768;
    this.rel = -1; this.relLen = Math.round(0.06 * SR); this.relCount = 0;
    this.pan = zone.pan || 0;
    this.active = true; this.fadeStep = 0; this.fade = 1; this.mono = false;
    this.n = midi;
  }
  release(ms = 60) { if (this.rel < 0) { this.rel = 1; this.relLen = Math.max(1, Math.round((ms / 1000) * SR)); this.relCount = this.relLen; } }
  kill(ms = 5) { this.fadeStep = 1 / Math.max(1, (ms / 1000) * SR); }
  render(L, R, a, b) {
    if (!this.active) return;
    const pcm = this.pcm, len = pcm.length - 3;
    const gl = Math.sqrt(0.5 * (1 - this.pan)) * 1.4142, gr = Math.sqrt(0.5 * (1 + this.pan)) * 1.4142;
    let pos = this.pos;
    for (let i = a; i < b; i++) {
      const ip = pos | 0;
      if (ip >= len) { this.active = false; break; }
      const fr = pos - ip;
      const y0 = pcm[ip > 0 ? ip - 1 : 0], y1 = pcm[ip], y2 = pcm[ip + 1], y3 = pcm[ip + 2];
      // cubic Hermite
      const c1 = 0.5 * (y2 - y0), c2 = y0 - 2.5 * y1 + 2 * y2 - 0.5 * y3, c3 = 0.5 * (y3 - y0) + 1.5 * (y1 - y2);
      let y = ((c3 * fr + c2) * fr + c1) * fr + y1;
      y *= this.gain;
      if (this.rel > 0) { y *= this.relCount / this.relLen; if (--this.relCount <= 0) { this.active = false; } }
      if (this.fadeStep) { this.fade -= this.fadeStep; if (this.fade <= 0) { this.active = false; } y *= Math.max(0, this.fade); }
      if (L === R) L[i] += y; else { L[i] += y * gl; R[i] += y * gr; }
      pos += this.rate;
      if (!this.active) break;
    }
    this.pos = pos;
  }
}

const sessionPiano = id => id === 'moonlight' || id === 'meta';

/** A note from a recorded multisampled instrument (piano, EP, strings, acoustic guitar, bass).
 *  All of an instrument's samples live end to end in one Int16 buffer (mono or interleaved stereo).
 *  Pitch-shifted with cubic interpolation, sustains loop, releases fade by register, and with
 *  few velocity layers a velocity-tracked low-pass supplies the softer timbre. */
class InstVoice {
  constructor() { this.active = false; this.age = 0; this.lpL = 0; this.lpR = 0; this.lastL = 0; this.lastR = 0; this.stealL = 0; this.stealR = 0; this.stealEnv = 0; this.stealStep = 0; }
  start(inst, zone, midi, vel, opts) {
    if (this.active) {
      this.stealL = this.lastL || 0; this.stealR = this.lastR || 0;
      this.stealEnv = 1; this.stealStep = 1 / Math.max(8, 0.003 * SR);
    } else {
      this.stealEnv = 0; this.stealStep = 0;
    }
    this.lastL = 0; this.lastR = 0;
    this.pcm = inst.pcm; this.ch = inst.ch; this.z = zone;
    this.pick = null; this.join = null; this.low = 0;
    this.s0 = zone.start; this.ls = zone.ls ?? -1; this.le = zone.le ?? -1; this.len = this.ls >= 0 ? 1e12 : zone.len - 4;
    this.pos = opts && opts.sk && zone.sk ? zone.sk : (opts && opts.velOffset && vel > 0.72 && zone.len > 400 ? Math.min(Math.round(0.0022 * inst.sr), Math.round((vel - 0.72) * 0.008 * inst.sr)) : 0); // strings v2 + hand v2 velOffset
    this.rate = Math.pow(2, (midi - zone.root + (zone.tune || 0) / 100) / 12) * (inst.sr / SR); this.rate0 = this.rate; this.rateT = this.rate; this.rateTau = 0;
    if (opts && opts.preBend) { this.rate = this.rate0 * Math.pow(2, opts.preBend / 12); this.rateTau = Math.max(1, ((opts.bendMs || 140) / 3000) * SR); }
    // Studio ensemble touch. Optional banks use a constant level reference
    // across layers, separating a change in hammer colour from note gain.
    const g = Math.pow(Math.max(0.02, vel) / zone.v, sessionPiano(inst.id) ? 1.58 : inst.id === 'ep' ? 1.42 : 1.35);
    this.gain = Math.min(10, g) * (opts && opts.gain || 1) * (inst.gain || 1) / 32768; this.mono = false;
    // timbre from velocity where the library has no soft layer (and smooth bridging on ep-hd upper-register gap)
    const span = (opts && opts.epGap) ? 0.55 : inst.id === 'ep' ? (inst.layers > 1 ? 0.35 : 0.85) : (inst.layers > 1 ? 0.25 : 1);
    const fc = Math.min(19000, 900 * Math.pow(2, (vel * span + (1 - span)) * 4.6) + midi * 35) * (opts && opts.dark ? 0.35 : 1);
    this.lpA = fc >= 18500 ? 1 : 1 - Math.exp(-TAU * fc / SR);
    this.lpL = this.lpR = 0;
    const t = clamp((midi - 36) / 60, 0, 1);
    this.relSec = inst.rel[0] + (inst.rel[1] - inst.rel[0]) * t;
    // a bowed note can swell in (opts.atk, seconds); everything else starts in 2 ms
    this.env = 0; this.up = false; this.atk = 1 / Math.max(1, ((opts && opts.atk) || 0.002) * SR); this.relHold = 0; this.relMul = 1; this.rel = false; this.fade = 1; this.fadeStep = 0;
    this.pan = (opts && opts.pan) || 0; this.n = midi; this.age = 0; this.active = true;
  }
  release(ms, stop) {
    // A written stop can interrupt a pre-armed palm decay. It must never
    // prolong an already shorter release, including during its initial hold.
    if (this.rel) {
      if (stop) { this.relHold = 0; this.kill(ms); }
      return;
    }
    this.rel = true;
    const sec = ms != null ? ms / 1000 : this.relSec;
    this.relMul = Math.exp(-6.9 / Math.max(8, sec * SR)); // −60 dB over the release time
  }
  // one room v1: a straight fade over ms, as the modelled strings, the piano and the kit fade. It was -60 dB over ms,
  // which had a recorded instrument all but gone a third of the way into the beat the app gives the music to leave.
  kill(ms = 6) { this.fadeStep = 1 / Math.max(8, (ms / 1000) * SR); } bend(semi, ms = 20) { if (this.rate0 == null) return; this.rateT = this.rate0 * Math.pow(2, semi / 12); this.rateTau = Math.max(1, (ms / 3000) * SR); }
  render(L, R, a, b) {
    if (!this.active) return;
    if (this.rateTau) this.rate += (this.rateT - this.rate) * (1 - Math.exp(-(b - a) / this.rateTau)); const pcm = this.pcm, s0 = this.s0, len = this.len, rate = this.rate, st = this.ch === 2;
    const loop = this.ls >= 0, wrap = this.le - 3, span = this.le - this.ls;
    const gl = Math.sqrt(0.5 * (1 - this.pan)) * 1.4142, gr = Math.sqrt(0.5 * (1 + this.pan)) * 1.4142;
    const A = this.lpA;
    let pos = this.pos, env = this.env, yl = this.lpL, yr = this.lpR, fade = this.fade; const fstep = this.fadeStep;
    for (let i = a; i < b; i++) {
      if (loop && pos >= wrap) pos -= span;
      const ip = pos | 0;
      if (ip >= len) { this.active = false; this.lastL = this.lastR = 0; break; }
      const fr = pos - ip;
      let l, r;
      if (st) {
        const k = (s0 + ip) * 2, km = ip > 0 ? k - 2 : k;
        const a0 = pcm[km], a1 = pcm[k], a2 = pcm[k + 2], a3 = pcm[k + 4];
        l = ((((0.5 * (a3 - a0) + 1.5 * (a1 - a2)) * fr + (a0 - 2.5 * a1 + 2 * a2 - 0.5 * a3)) * fr + 0.5 * (a2 - a0)) * fr) + a1;
        const b0 = pcm[km + 1], b1 = pcm[k + 1], b2 = pcm[k + 3], b3 = pcm[k + 5];
        r = ((((0.5 * (b3 - b0) + 1.5 * (b1 - b2)) * fr + (b0 - 2.5 * b1 + 2 * b2 - 0.5 * b3)) * fr + 0.5 * (b2 - b0)) * fr) + b1;
      } else {
        const k = s0 + ip, km = ip > 0 ? k - 1 : k;
        const a0 = pcm[km], a1 = pcm[k], a2 = pcm[k + 1], a3 = pcm[k + 2];
        l = r = ((((0.5 * (a3 - a0) + 1.5 * (a1 - a2)) * fr + (a0 - 2.5 * a1 + 2 * a2 - 0.5 * a3)) * fr + 0.5 * (a2 - a0)) * fr) + a1;
      }
      // The incoming recorded motion replaces the next pick. Crossfade
      // only once it has reached the new pitch. Both share the same stop.
      if (this.join) {
        const j = this.join, k = j.at | 0;
        const x = pcm[k] + (pcm[k+1] - pcm[k]) * (j.at-k);
        const mix = Math.min(1,(j.end-j.at)*j.fade);
        l = r = l + mix * (x*j.gain-l);
        j.at += j.rate;
        if (j.at>=j.end) this.join = null;
      }
      if (A < 1) { yl += (l - yl) * A; yr += (r - yr) * A; l = yl; r = yr; }
      if (this.pick) {
        // The pitched DI and pick share the same envelope and stop. The
        // pick itself runs in wall time, even during a slide or retune.
        const p = this.pick, t = this.touch;
        this.low += (l - this.low) * PALM_POLE;
        l += (this.edge - .13) * (l - this.low) - t.body * this.low;
        this.edge *= this.loss;
        const at = (this.age + i - a) * this.pickRate;
        if (at < p.len - 1) {
          const j = p.start + (at | 0);
          l += (pcm[j] + (pcm[j+1] - pcm[j]) * (at % 1)) * t.gain;
        }
        r = l;
      }
      // muted strokes v1: the 2 ms attack always completes. A note released as it started (every muted stroke: a
      // palm mute, a muted strum, a Travis thumb, a boogie riff) used to fade from nothing, which is silence.
      if (!this.up) { env += this.atk; if (env >= 1) { env = 1; this.up = true; } }
      else if (this.rel && this.relHold-- <= 0) { env *= this.relMul; if (env < 0.0005) { this.active = false; this.lastL = this.lastR = 0; break; } }
      if (fstep) { fade -= fstep; if (fade <= 0) { this.active = false; this.lastL = this.lastR = 0; break; } }
      const g = this.gain * env * fade;
      let cL, cR;
      if (L === R) { cL = cR = (l + r) * 0.5 * g; L[i] += cL; }
      else if (st) { cL = l * g * Math.min(1, 1 - this.pan); cR = r * g * Math.min(1, 1 + this.pan); L[i] += cL; R[i] += cR; }
      else { cL = l * g * gl; cR = l * g * gr; L[i] += cL; R[i] += cR; }
      this.lastL = cL; this.lastR = cR;
      if (this.stealEnv > 0) {
        L[i] += this.stealL * this.stealEnv;
        if (L !== R) R[i] += this.stealR * this.stealEnv;
        this.stealEnv = Math.max(0, this.stealEnv - this.stealStep);
      }
      pos += rate;
    }
    if (!this.active) this.pcm = null; // a silent voice must not pin a discarded bank
    this.pos = pos; this.env = env; this.fade = fade; this.lpL = yl; this.lpR = yr; this.age += b - a;
  }
}

/** A hit from a recorded stereo kit (all hits live end to end in one interleaved Int16 buffer). */
class KitVoice {
  constructor() { this.active = false; this.t = 0; }
  start(kit, zone, gain, lane) {
    this.pcm = kit.pcm; this.start0 = zone.start; this.len = zone.len - 3; this.pos = 0;
    this.rate = kit.sr / SR; this.gain = gain / 32768; this.lane = lane; this.active = true; this.fadeStep = 0; this.fade = 1; this.t = 0;
  }
  chokeNow(ms = 14) { this.fadeStep = 1 / Math.max(1, (ms / 1000) * SR); }
  kill(ms = 6) { this.chokeNow(ms); }
  render(L, R, a, b) {
    if (!this.active) return;
    const pcm = this.pcm, s0 = this.start0, len = this.len, g = this.gain, rate = this.rate;
    let pos = this.pos;
    for (let i = a; i < b; i++) {
      const ip = pos | 0;
      if (ip >= len) { this.active = false; break; }
      const fr = pos - ip;
      const k = (s0 + ip) * 2, km = ip > 0 ? k - 2 : k;
      let l, r;
      if (rate === 1) { l = pcm[k]; r = pcm[k + 1]; }
      else {
        const a0 = pcm[km], a1 = pcm[k], a2 = pcm[k + 2], a3 = pcm[k + 4];
        l = ((((0.5 * (a3 - a0) + 1.5 * (a1 - a2)) * fr + (a0 - 2.5 * a1 + 2 * a2 - 0.5 * a3)) * fr + 0.5 * (a2 - a0)) * fr) + a1;
        const b0 = pcm[km + 1], b1 = pcm[k + 1], b2 = pcm[k + 3], b3 = pcm[k + 5];
        r = ((((0.5 * (b3 - b0) + 1.5 * (b1 - b2)) * fr + (b0 - 2.5 * b1 + 2 * b2 - 0.5 * b3)) * fr + 0.5 * (b2 - b0)) * fr) + b1;
      }
      let gg = g;
      if (this.fadeStep) { this.fade -= this.fadeStep; if (this.fade <= 0) { this.fade = 0; this.active = false; } gg *= this.fade; }
      L[i] += l * gg; R[i] += r * gg;
      pos += rate;
      if (!this.active) break;
    }
    this.pos = pos;
    this.t += (b - a) / SR;
  }
}

// fine balance of a recorded kit's lanes inside the drum bus (the mixdown already sets most of it)
const KIT_LANE_GAIN = { K: 1.0, S: 1.0, X: 1.0, H: 0.9, O: 0.85, P: 0.9, R: 0.8, B: 0.8, C: 0.8, T: 1.0, M: 1.0, F: 1.0, Q: 1.0, Y: 1.0, Z: 1.0 };
// cymbals v1 (3 Dec 2026; Owner, on the Thrash, Djent and Doom clips: "the cymbals are quite overbearing and could be
// toned down quite a bit in most places"). Those tracks play the Metal kit, whose cymbals are its overhead microphones
// nearly alone. A hit at playing strength, against the same kit's kick and snare (K-weighted, first 400 ms), next to
// the four kits made from DRSKit, whose balance he had passed: crash -0.1 dB (theirs -15 to -18), ride bell -4.0
// (-13), closed hat -8.6 (-12.3), ride -11.5 (-14 to -16), open hat -3.2 (-4.5). These bring the kit's cymbals to
// within 2 to 6 dB of that balance: a metal record's crashes are still the loudest of the five kits'. In dB, per kit,
// per lane; a kit not named plays as it did. Chosen from those measurements; unheard when chosen.
const KIT_LANE_TRIM = { metal: { H: -3.5, O: -1.5, R: -3, B: -7, C: -9 } };
const kitLanes = (id) => { const t = KIT_LANE_TRIM[id]; if (!t) return KIT_LANE_GAIN; const g = { ...KIT_LANE_GAIN }; for (const k in t) g[k] = (g[k] || 1) * Math.pow(10, t[k] / 20); return g; };

const GM_DRUMS = { K: 36, S: 38, X: 37, H: 42, O: 46, P: 44, R: 51, B: 53, C: 49, T: 48, M: 45, F: 43, L: 39, Z: 40 };

// ───────────────────────── bus processors ─────────────────────────

/** 2× oversampled waveshaper: cubic (Hermite) interpolation up, half-band FIR down. */
const HB = [0.0, -0.0234, 0.0, 0.1335, 0.25, 0.2798, 0.25, 0.1335, 0.0, -0.0234, 0.0];
const HB_SUM = HB.reduce((a, b) => a + b, 0);
class Shaper {
  constructor() { this.hist = new Float32Array(HB.length); this.hi = 0; this.x0 = 0; this.x1 = 0; this.x2 = 0; this.sag = 0; }
  stage(x, drive, bias) { return Math.tanh(x * drive + bias) - Math.tanh(bias); }
  run(x, drive, bias, stages) {
    // the value halfway between x1 and x2, from four points (x0, x1, x2, x)
    const y0 = this.x0, y1 = this.x1, y2 = this.x2, y3 = x;
    const mid = (-y0 + 9 * y1 + 9 * y2 - y3) / 16;
    this.x0 = y1; this.x1 = y2; this.x2 = x;
    // power-supply sag: sustained loud playing softens the drive a little
    const lvl = Math.abs(y2);
    this.sag += (lvl - this.sag) * (lvl > this.sag ? 0.0008 : 0.0002);
    const dr = drive / (1 + this.sag * 0.6);
    let a = this.stage(mid, dr, bias), c = this.stage(y2, dr, bias);
    if (stages > 1) { a = this.stage(a, 2.2, bias * 0.5); c = this.stage(c, 2.2, bias * 0.5); }
    this.push(a);
    this.push(c);
    let acc = 0;
    for (let i = 0; i < HB.length; i++) acc += HB[i] * this.hist[(this.hi + i) % HB.length];
    return acc / HB_SUM;
  }
  push(v) { this.hist[this.hi] = v; this.hi = (this.hi + 1) % HB.length; }
}

const AMPS = {
  clean: { pre: 1.6, bias: 0.05, stages: 1, hp: 80, tight: 0, low: 1.5, mid: 0, midHz: 600, high: 2.5, cabLp: 6800, post: 0.55, emph: 3 },
  crunch: { pre: 9, bias: 0.12, stages: 1, hp: 100, tight: 4, low: 1.5, mid: 2, midHz: 800, high: 1.5, cabLp: 5400, post: 0.3, emph: 6 },
  heavy: { pre: 24, bias: 0.18, stages: 2, hp: 130, tight: 7, low: 3, mid: -3, midHz: 650, high: 2.5, cabLp: 5200, post: 0.22, emph: 8 },
};

/** Guitar bus. Acoustics come out of two "mics" (body and neck) for a natural stereo image;
 *  electrics go through preamp → tone stack → cabinet, mono, and are panned by the mixer. */
class GuitarBus {
  constructor() {
    this.shaper = new Shaper();
    this.outL = new Float32Array(BLOCK); this.outR = new Float32Array(BLOCK);
    this.body = [];
    this.dly = new Float32Array(64); this.dw = 0;
    this.setVoice('acoustic');
  }
  setVoice(voice) {
    this.voice = voice;
    this.shaper = new Shaper();
    // pc-uke-5 + Conv 10 U2: ukulele (soprano/concert/tenor & Low-G) and dedicated baritone ukulele body resonances
    if (voice === 'acoustic' || voice === 'nylon' || voice === 'uke' || voice === 'baritone') {
      const modes = voice === 'acoustic'
        ? [[98, 9, 0.8], [196, 11, 0.5], [240, 8, 0.5], [395, 6, 0.32], [560, 6, 0.28], [870, 5, 0.22], [1250, 4, 0.2], [2600, 3, 0.2]]
        : voice === 'uke'
        ? [[210, 7, 0.82], [385, 8, 0.56], [520, 6.5, 0.44], [840, 5, 0.30], [1350, 4.5, 0.22]]
        : voice === 'baritone'
        ? [[138, 7.5, 0.88], [275, 8.5, 0.58], [345, 7, 0.48], [520, 5.5, 0.30], [780, 4.5, 0.22], [1180, 4, 0.16]]
        : [[92, 7, 0.85], [185, 9, 0.55], [225, 7, 0.5], [380, 5, 0.32], [520, 5, 0.28], [800, 4, 0.18]];
      this.body = modes.map(([f, q, g]) => ({ f: bq('bp', f, q), g }));
      this.hp = bq('hp', voice === 'uke' ? 145 : voice === 'baritone' ? 105 : 90, 0.7);
      this.bodyLow = bq('low', voice === 'uke' ? 240 : 220, 0.7, voice === 'uke' ? -1.5 : voice === 'baritone' ? -2.2 : -3.5);
      this.airL = bq('high', 6000, 0.7, voice === 'acoustic' ? 0.5 : voice === 'uke' ? -1.5 : -2.5);
      this.airR = bq('high', 4500, 0.7, voice === 'acoustic' ? 2.5 : voice === 'uke' ? 1.2 : 0.4);
      this.topL = bq('lp', 11000, 0.6); this.topR = bq('lp', 11500, 0.6); // mics and air roll off the very top
      this.sparkle = bq('peak', voice === 'uke' ? 3600 : 3200, 0.8, voice === 'acoustic' ? 2 : voice === 'uke' ? 1.6 : 1.2);
      this.amp = null;
    } else {
      const a = AMPS[voice] || AMPS.clean;
      this.amp = a;
      this.hp = bq('hp', a.hp, 0.7);
      this.emphIn = bq('high', 1500, 0.6, a.emph); // pre-emphasis: highs distort first, like a real preamp
      this.emphOut = bq('high', 1500, 0.6, -a.emph * 0.7);
      this.tight = bq('peak', 720, 0.8, a.tight);
      this.lowS = bq('low', 120, 0.7, a.low);
      this.midP = bq('peak', a.midHz, 0.8, a.mid);
      this.highS = bq('high', 3000, 0.7, a.high);
      // 4×12-style cabinet: low resonance, a cone dip, presence peaks, steep top end
      this.cab = [bq('hp', 72, 0.8), bq('peak', 105, 1.3, 3.5), bq('peak', 450, 1.0, -2.5), bq('peak', 2100, 1.4, 3), bq('peak', 3800, 2.0, 2), bq('peak', 6800, 3, -6), bq('lp', a.cabLp, 0.62), bq('lp', a.cabLp * 1.1, 0.95)];
    }
  }
  process(inp, n, input = 1) {
    const L = this.outL, R = this.outR;
    if (!this.amp) {
      const d = this.dly, D = 12; // ~0.25 ms between the two mics
      for (let i = 0; i < n; i++) {
        const x = this.hp.run(inp[i]);
        let body = 0;
        for (let j = 0; j < this.body.length; j++) body += this.body[j].f.run(x) * this.body[j].g;
        const bodyMic = this.bodyLow.run(x * 0.5 + body * 1.15);
        const neckMic = this.sparkle.run(x * 0.9 + body * 0.45);
        d[this.dw] = neckMic;
        const del = d[(this.dw - D + 64) & 63];
        this.dw = (this.dw + 1) & 63;
        L[i] = this.topL.run(this.airL.run(bodyMic)) * 0.9;
        R[i] = this.topR.run(this.airR.run(del)) * 0.8;
      }
      return true;
    }
    const a = this.amp, cab = this.cab;
    for (let i = 0; i < n; i++) {
      let x = this.emphIn.run(this.tight.run(this.hp.run(inp[i] * input)));
      x = this.emphOut.run(this.shaper.run(x, a.pre, a.bias, a.stages));
      x = this.highS.run(this.midP.run(this.lowS.run(x)));
      for (let j = 0; j < 8; j++) x = cab[j].run(x);
      L[i] = R[i] = x * a.post * 2.2;
    }
    return false;
  }
}

/** Finger squeak on a wound string when the hand shifts position. */
class SqueakVoice {
  constructor() { this.active = false; this.bp = new Biquad(); this.t = 0; }
  start(v, rng) { this.active = true; this.t = 0; this.v = v; this.f0 = 1300 + rng.next() * 900; this.f1 = this.f0 * (1.6 + rng.next() * 0.8); this.dur = 0.06 + rng.next() * 0.06; }
  render(out, a, b, rng) {
    if (!this.active) return;
    const inv = 1 / SR;
    for (let i = a; i < b; i++) {
      const u = this.t / this.dur;
      if (u >= 1) { this.active = false; break; }
      if ((i & 15) === 0) this.bp.set('bp', this.f0 + (this.f1 - this.f0) * u, 6);
      const env = Math.sin(Math.PI * u) * Math.sin(Math.PI * u);
      out[i] += this.bp.run(rng.bi()) * env * this.v * 0.35;
      this.t += inv;
    }
  }
}

/** Conv 10 U2: percussive palm-muted dead-note ukulele "chunk" (thgrund dead-note anatomy: crisp nylon nail brush
 *  + hollow soundboard thump + faint damped string harmonic, decaying in ~45 ms). */
class UkeChunkVoice {
  constructor() {
    this.active = false; this.t = 0; this.rec = false; this.target = 'gtr'; this.pan = -0.22;
    this.brush = new Biquad(); this.wood = new Biquad(); this.ping = new Biquad();
  }
  start(v, opts, rng) {
    const bari = !!(opts && opts.baritone);
    const midi = (opts && opts.midi) || (bari ? 59 : 64);
    this.active = true; this.t = 0; this.v = clamp(v || 0.72, 0.08, 1);
    this.rec = !!(opts && opts.rec); this.target = (opts && opts.target) || 'gtr';
    this.pan = opts && opts.pan != null ? opts.pan : -0.22;
    this.dur = bari ? 0.056 : 0.046;
    const j = 0.94 + rng.next() * 0.12;
    this.brush.set('bp', (bari ? 2050 : 2650) * j, 1.35);
    this.wood.set('bp', (bari ? 195 : 285) * j, 3.1);
    this.ping.set('bp', clamp(mtof(midi) * 2.0, 520, 2100), 5.2);
    this.gl = Math.sqrt(0.5 * (1 - this.pan)) * 1.4142;
    this.gr = Math.sqrt(0.5 * (1 + this.pan)) * 1.4142;
  }
  render(outL, outR, a, b, rng) {
    if (!this.active) return;
    const inv = 1 / SR, amp = this.v * (this.rec ? 1.55 : 2.15);
    for (let i = a; i < b; i++) {
      const t = this.t;
      if (t >= this.dur) { this.active = false; break; }
      const n = rng.bi();
      const att = t < 0.0018 ? t / 0.0018 : 1;
      const eBrush = Math.exp(-t / 0.009);
      const eWood = Math.exp(-t / (this.dur * 0.42));
      const ePing = Math.exp(-t / 0.015);
      const x = att * (this.brush.run(n) * eBrush * 0.95 + this.wood.run(n) * eWood * 1.35 + this.ping.run(n) * ePing * 0.42) * amp;
      if (outR && outR !== outL) { outL[i] += x * this.gl; outR[i] += x * this.gr; }
      else outL[i] += x;
      this.t += inv;
    }
  }
}

class Compressor {
  constructor(thrDb, ratio, attMs, relMs, makeupDb) {
    this.thr = thrDb; this.ratio = ratio; this.env = 0; this.cnt = 0; this.g = dbToGain(makeupDb);
    this.att = Math.exp(-1 / ((attMs / 1000) * SR)); this.rel = Math.exp(-1 / ((relMs / 1000) * SR));
    this.makeup = dbToGain(makeupDb);
    this.target = this.g;
  }
  gain(level) {
    const c = level > this.env ? this.att : this.rel;
    this.env = level + c * (this.env - level);
    // the gain curve is evaluated every 8 samples and interpolated (log/pow are expensive)
    if ((this.cnt++ & 7) === 0) {
      const db = 20 * Math.log10(this.env + 1e-9);
      const over = db - this.thr;
      this.target = over > 0 ? dbToGain(-over * (1 - 1 / this.ratio)) * this.makeup : this.makeup;
    }
    this.g += (this.target - this.g) * 0.25;
    return this.g;
  }
}

const EP_STEP = 4.6 / SR;
/** Stereo modulated-delay chorus / tremolo for the keys. */
class KeysFx {
  constructor() {
    this.buf = [new Float32Array(2048), new Float32Array(2048)]; this.w = 0; this.ph = 0; this.ph2 = 0; this.mode = 'pad'; this.lp = bq('lp', 9000, 0.7);
    // string-section body: the resonances of a violin family instrument
    const body = () => [bq('peak', 430, 1.4, 3), bq('peak', 1050, 1.6, -2.5), bq('peak', 2700, 1.3, 3.5), bq('lp', 8500, 0.7)];
    this.sbL = body(); this.sbR = body();
    // the recorded grand: gentle single-stage balance (no double-stacked scoop with keysEq)
    this.rpL = [bq('peak', 260, 0.85, -0.8), bq('high', 5500, 0.7, 0.9)]; this.rpR = [bq('peak', 260, 0.85, -0.8), bq('high', 5500, 0.7, 0.9)];
    // Rhodes EP: gentle warmth + tine focus so mono Rhodes sits cleanly without harsh midrange
    this.epL = [bq('low', 180, 0.7, -1.2), bq('peak', 2400, 1.1, 1.0)]; this.epR = [bq('low', 180, 0.7, -1.2), bq('peak', 2400, 1.1, 1.0)];
    this.pianoL = [bq('low', 160, 0.7, 4), bq('peak', 3200, 0.7, 2.5)]; this.pianoR = [bq('low', 160, 0.7, 4), bq('peak', 3200, 0.7, 2.5)];
  }
  process(L, R, n, mode) {
    const bl = this.buf[0], br = this.buf[1];
    if (mode === 'rec') return;
    if (mode === 'rpiano') {
      for (let i = 0; i < n; i++) { L[i] = this.rpL[1].run(this.rpL[0].run(L[i])); R[i] = this.rpR[1].run(this.rpR[0].run(R[i])); }
      return;
    }
    if (mode === 'piano') {
      for (let i = 0; i < n; i++) { L[i] = this.pianoL[1].run(this.pianoL[0].run(L[i])); R[i] = this.pianoR[1].run(this.pianoR[0].run(R[i])); }
      return;
    }
    if (mode === 'strings') for (let i = 0; i < n; i++) { let l = L[i], r = R[i]; for (let k = 0; k < 4; k++) { l = this.sbL[k].run(l); r = this.sbR[k].run(r); } L[i] = l; R[i] = r; }
    for (let i = 0; i < n; i++) {
      bl[this.w] = L[i]; br[this.w] = R[i];
      let l = L[i], r = R[i];
      // (the organ's rotary that lived here went with organ v2: every organ is the synth's, with its own Leslie)
      if (mode === 'ep') {
        this.ph += EP_STEP;
        const s = Math.sin(TAU * this.ph);
        const eL = this.epL[1].run(this.epL[0].run(L[i]));
        const eR = this.epR[1].run(this.epR[0].run(R[i]));
        l = eL * (1 + 0.18 * s); r = eR * (1 - 0.18 * s);
      } else {
        this.ph += 0.42 / SR; this.ph2 += 0.31 / SR;
        const dl = 600 + 160 * Math.sin(TAU * this.ph), dr = 640 + 160 * Math.sin(TAU * this.ph2 + 1.3);
        l = L[i] * 0.75 + this.tap(br, dr) * 0.45;
        r = R[i] * 0.75 + this.tap(bl, dl) * 0.45;
      }
      L[i] = l; R[i] = r;
      this.w = (this.w + 1) & 2047;
      if (this.ph > 1) this.ph -= 1; if (this.ph2 > 1) this.ph2 -= 1;
    }
  }
  tap(b, d) {
    let p = this.w - d; while (p < 0) p += 2048;
    const i = p | 0, f = p - i;
    return b[i & 2047] * (1 - f) + b[(i + 1) & 2047] * f;
  }
}

/** quality v3 (studio sound): sympathetic strings. On a real guitar the strings nobody is playing ring quietly with the
 *  ones that are, wherever they share a harmonic: an open A hums under a fretted E, and the whole instrument is still
 *  sounding a moment after a note is let go. Each open string here is a loop as long as its own period with a little
 *  loss each time round (so it answers only at its own harmonics, and about 25 times more strongly there than
 *  elsewhere), driven very lightly from the recorded guitar's own sound. A note that shares nothing with the open
 *  strings leaves them silent; a full chord leaves few strings free, so the drive falls as more notes sound. */
class Sympathetic {
  constructor() {
    this.hp = bq('hp', 70, 0.7); this.lpIn = bq('lp', 2600, 0.7);
    this.e = 0; this.chokeN = 0;
    this.set([40, 45, 50, 55, 59, 64]);
  }
  set(open) {
    const key = open.join(',');
    if (key === this.key) return;
    this.key = key;
    this.st = open.slice(0, 8).map((m, i, all) => {
      const f = 440 * Math.pow(2, (m - 69) / 12), damp = 0.22;
      const per = SR / f - damp / (1 - damp) - 1; // the loop's low-pass and the interpolated read each add delay
      const t60 = clamp(2.2 - (m - 40) * 0.035, 0.9, 2.2); // a wound string rings longer than a plain one
      const pan = all.length > 1 ? (i / (all.length - 1) - 0.5) * 0.5 : 0;
      return { n: Math.floor(per), fr: per - Math.floor(per), b: new Float32Array(Math.floor(per) + 4), i: 0, lp: 0, damp, g: Math.pow(0.001, 1 / (t60 * f)), gl: Math.cos((pan + 1) * Math.PI / 4), gr: Math.sin((pan + 1) * Math.PI / 4) };
    });
  }
  /** Let go: a hand across the strings (the app's stop, a damp). */
  choke() { this.chokeN = Math.round(0.1 * SR); }
  /** Adds the strings' ring to (L, R). `voices` is how many guitar notes are sounding. */
  process(L, R, n, voices) {
    const drive = 0.0021 / (1 + Math.max(0, voices - 1) * 0.8), st = this.st;
    let e = 0;
    for (let i = 0; i < n; i++) {
      const x = this.lpIn.run(this.hp.run((L[i] + R[i]) * 0.5)) * drive;
      const ck = this.chokeN > 0 ? (this.chokeN--, 0.4) : 1;
      let l = 0, r = 0;
      for (let k = 0; k < st.length; k++) {
        const S = st[k], size = S.b.length;
        let a = S.i - S.n; if (a < 0) a += size;
        let b = a - 1; if (b < 0) b += size;
        const y = S.b[a] * (1 - S.fr) + S.b[b] * S.fr;
        S.lp = y + S.damp * (S.lp - y);
        S.b[S.i] = x + S.lp * S.g * ck;
        if (++S.i >= size) S.i = 0;
        l += y * S.gl; r += y * S.gr;
      }
      L[i] += l; R[i] += r; e += l * l + r * r;
    }
    this.e = e / n;
  }
  /** Still ringing (so the guitar's bus is not put to sleep under it)? */
  get live() { return this.e > 1e-12; }
}

/** Per-instrument tone control: a gentle tilt around 1 kHz (dark ↔ bright). */
class Tilt {
  constructor() { this.l = [new Biquad(), new Biquad()]; this.r = [new Biquad(), new Biquad()]; this.amt = 0; }
  set(a) { if (a === this.amt) return; this.amt = a; for (const c of [this.l, this.r]) { c[0].set('low', 250, 0.7, -a * 4); c[1].set('high', 2800, 0.7, a * 4); } }
  mono(buf, n) { if (!this.amt) return; const c = this.l; for (let i = 0; i < n; i++) buf[i] = c[1].run(c[0].run(buf[i])); }
  stereo(L, R, n) { if (!this.amt) return; const a = this.l, b = this.r; for (let i = 0; i < n; i++) { L[i] = a[1].run(a[0].run(L[i])); R[i] = b[1].run(b[0].run(R[i])); } }
}

/** Mix-bus "glue": stereo RMS compression with 110 Hz sidechain HPF so kick/bass lows never pump cymbals or keys. */
class BusComp {
  constructor() {
    this.env = 0; this.g = 1;
    this.att = Math.exp(-1 / (0.014 * SR)); this.rel = Math.exp(-1 / (0.14 * SR));
    this.thr = dbToGain(-15.5); this.ratio = 2; this.gr = 1; this.cnt = 0; this.target = 1;
    this.scA = Math.exp(-TAU * 110 / SR); this.scLpL = 0; this.scLpR = 0;
  }
  process(L, R, n, amount) {
    if (amount <= 0) return;
    const a = this.scA;
    for (let i = 0; i < n; i++) {
      const xL = L[i], xR = R[i];
      this.scLpL = a * this.scLpL + (1 - a) * xL;
      this.scLpR = a * this.scLpR + (1 - a) * xR;
      const hL = xL - this.scLpL, hR = xR - this.scLpR;
      const p = (hL * hL + hR * hR) * 0.5;
      const c = p > this.env ? this.att : this.rel;
      this.env = p + c * (this.env - p);
      if ((this.cnt++ & 15) === 0) {
        const lvl = Math.sqrt(this.env);
        this.target = lvl > this.thr ? Math.pow(lvl / this.thr, (1 / this.ratio - 1) * amount) : 1;
      }
      this.g += (this.target - this.g) * 0.025;
      L[i] = xL * this.g; R[i] = xR * this.g;
    }
  }
}

/** Warm 15 IPS asymmetric tape stage + monotonic safety soft clip above -6 dBFS (DC-blocked downstream). */
const sat = (x) => {
  const u = x + 0.016 * x * x;
  const a = u < 0 ? -u : u;
  if (a <= 0.48) return u;
  const y = 0.48 + 0.52 * Math.tanh((a - 0.48) / 0.52);
  return u < 0 ? -y : y;
};

/** Look-ahead limiter with 4x true-peak detection (a 12-tap windowed sinc per phase): ceiling −1.3 dBFS, which
 *  measures about −1 dBTP. 1.5 ms look-ahead with a ramped attack (the windowed minimum is averaged across the
 *  look-ahead, so the gain glides down instead of stepping) and a smooth release. */
class Limiter {
  constructor(ceilDb = -1.3) {
    this.ceil = dbToGain(ceilDb);
    this.la = Math.round(0.0015 * SR);
    const size = this.la + 1;
    this.size = size;
    this.dl = new Float32Array(size); this.dr = new Float32Array(size); this.di = 0;
    // monotonic deque of (index, required gain) for the window minimum
    this.qv = new Float32Array(size + 2); this.qt = new Float64Array(size + 2); this.qh = 0; this.qn = 0;
    this.n = 0;
    this.g = 1;
    this.rel = 1 - Math.exp(-1 / (0.09 * SR));
    this.minG = 1;
    // ramped attack: a running mean of the windowed minimum over the look-ahead
    this.ma = new Float32Array(this.la).fill(1); this.mi = 0; this.msum = this.la;
    // true-peak detection: the last 12 samples of each channel, stored twice so the taps read straight through
    const N = 12; this.N = N; this.hl = new Float32Array(2 * N); this.hr = new Float32Array(2 * N); this.hi = 0;
    this.taps = [0.25, 0.5, 0.75].map((f) => {
      const t = new Float32Array(N); let s = 0;
      for (let k = 0; k < N; k++) {
        const x = k - (N / 2 - 1) - f;
        const sinc = Math.abs(x) < 1e-9 ? 1 : Math.sin(Math.PI * x) / (Math.PI * x);
        const w = 0.42 + 0.5 * Math.cos((Math.PI * x) / (N / 2)) + 0.08 * Math.cos((2 * Math.PI * x) / (N / 2));
        t[k] = sinc * Math.max(0, w); s += t[k];
      }
      for (let k = 0; k < N; k++) t[k] /= s;
      return t;
    });
  }
  process(L, R, n) {
    const size = this.size, cap = size + 2, qv = this.qv, qt = this.qt, N = this.N, hl = this.hl, hr = this.hr, la = this.la, ma = this.ma;
    const t0 = this.taps[0], t1 = this.taps[1], t2 = this.taps[2];
    for (let i = 0; i < n; i++) {
      const l = L[i], r = R[i];
      const h = this.hi;
      hl[h] = l; hl[h + N] = l; hr[h] = r; hr[h + N] = r;
      const b = h + 1 === N ? 0 : h + 1;
      this.hi = b;
      let a0 = 0, a1 = 0, a2 = 0, c0 = 0, c1 = 0, c2 = 0;
      for (let k = 0; k < N; k++) { const xl = hl[b + k], xr = hr[b + k]; a0 += xl * t0[k]; a1 += xl * t1[k]; a2 += xl * t2[k]; c0 += xr * t0[k]; c1 += xr * t1[k]; c2 += xr * t2[k]; }
      let pk = l < 0 ? -l : l;
      if (r > pk) pk = r; else if (-r > pk) pk = -r;
      if (a0 > pk) pk = a0; else if (-a0 > pk) pk = -a0;
      if (a1 > pk) pk = a1; else if (-a1 > pk) pk = -a1;
      if (a2 > pk) pk = a2; else if (-a2 > pk) pk = -a2;
      if (c0 > pk) pk = c0; else if (-c0 > pk) pk = -c0;
      if (c1 > pk) pk = c1; else if (-c1 > pk) pk = -c1;
      if (c2 > pk) pk = c2; else if (-c2 > pk) pk = -c2;
      const req = pk > this.ceil ? this.ceil / pk : 1;
      const t = this.n++;
      // drop larger values from the back, then expired values from the front
      while (this.qn > 0 && qv[(this.qh + this.qn - 1) % cap] >= req) this.qn--;
      qv[(this.qh + this.qn) % cap] = req; qt[(this.qh + this.qn) % cap] = t; this.qn++;
      while (qt[this.qh] <= t - size) { this.qh = (this.qh + 1) % cap; this.qn--; }
      const m = qv[this.qh];
      this.msum += m - ma[this.mi]; ma[this.mi] = m;
      if (++this.mi === la) { this.mi = 0; let s = 0; for (let k = 0; k < la; k++) s += ma[k]; this.msum = s; } // resync the running sum
      const avg = this.msum / la;
      this.dl[this.di] = l; this.dr[this.di] = r;
      this.g = avg < this.g ? avg : this.g + (avg - this.g) * this.rel;
      if (this.g < this.minG) this.minG = this.g;
      const j = (this.di + 1) % size;
      L[i] = this.dl[j] * this.g; R[i] = this.dr[j] * this.g;
      this.di = j;
    }
  }
}

// Level-matching per voice so changing a sound never jumps the mix (measured offline: tools/calibrate.mjs).
const VOICE_TRIM = {sampleGtr: -4, sampleBass: -2, sampleKeys: -6, sampleDrums: 0, acoustic: -21.25, nylon: -13.26, clean: -18.84, crunch: -20.4, heavy: -12.09, finger: -8.04, pick: -8.5, upright: -6.8, studio: -5.33, rock: -5.53, tight: -5.13, vintage: -5.35, piano: -5.6, jazz: -5.6, drs: -0.01};

// recorded instruments: their trim keys and the keys-bus treatment each gets
const REC_TRIM = { piano: 'r_piano', ep: 'r_ep', strings: 'r_strings' };
// audio pass v1: recorded guitars: the recorded instrument behind each guitar voice (electrics are DI takes into the amp)
const PALM_POLE = 1 - Math.exp(-TAU * 285 / SR);
const CHUG_FADE = 180; // heavy guitar v1: see the pluck handler. Unheard when chosen: a firm palm mute's ring, from general knowledge of the instrument
// heavy guitar v2 (3 Dec 2026; Owner, on the Thrash, Djent and Doom clips: "the guitars are flimsy and could use some more
// oomph/meatiness and better dynamics"). Measured on those tracks' guitars alone, after the captured amp: 6 dB under the
// drums and 3 dB under the bass (RMS), the 640 to 1250 Hz octave 12 dB under the 160 to 320 Hz one, and every stroke
// the same loudness whatever its strength (the amp levels them: 4.5 dB between a loud moment and the middle one).
// Three changes, to the high-gain voice only, after the amp, on the captured and the modelled amp alike:
//   GTR_BODY  the voicing (v2 was 120 Hz +2, 800 Hz +4, a 4 kHz shelf +2; v3, below, replaced it)
//   GTR_DYN   the amp's lost dynamics given back: a stroke's written strength moves its level after the amp, by this
//             many dB for each unit of strength around GTR_DYN_REF, held between GTR_DYN_LO and GTR_DYN_HI dB (an
//             accent over a palm mute is about 2.7 dB; a quiet verse sits under its chorus)
//   the level VOICE_TRIM heavy and nam_heavy, below
// All of these were chosen from measurements and general knowledge of how these records are mixed. Unheard when chosen.
// Heavy Jam. Keep the low mids of the recorded palm. The modern cabs
// already have a presence rise, so ease off their upper shelf.
const GTR_CAPTURE = { heavy: [['peak', 136, 1, 2.8], ['peak', 390, .9, -2.3], ['peak', 925, 1, 1.45], ['peak', 1660, 1.4, -1.65], ['high', 3230, .76, 5.8], ['peak', 6100, 1.7, -1.5]] };
// The built-in amp rolls off sooner. Keep its original presence curve.
const GTR_BODY = { heavy: [['peak', 100, 1, 2], ['peak', 380, .8, -2.5], ['peak', 850, .9, 3], ['peak', 1700, 1.2, -2], ['high', 3600, .8, 8], ['peak', 6500, 1, 2]] };
// heavy guitar v3 (4 Dec 2026; Owner, on v2: "sounding better, but the guitar still sounds very arcade-y"). Measured
// on a bench that runs the amp captures in Node (dev/tools/amp_bench): the same Thrash riff through the capture
// Interval ships and through two captures of real metal rigs (a Bugera 6262 and a 333, lead channel, with their
// cabinet; GPL, so used to measure against and not shipped). The real rigs agree with each other and their loudest
// octave is 2.5 to 5 kHz; the shipped capture is 10 dB down there and 14 dB down from 5 to 10 kHz, scooped at 1 kHz,
// and flatter in level and timbre: a muffled fuzz, which is what "arcade" is. Three changes, high-gain voice only:
//   GTR_BODY  (above) now takes the shipped capture about two thirds of the way to the real rigs' balance
//   GTR_PRE   shelf ahead of the captured amp [corner Hz, gain, low cut fraction].
//             Retain some fundamental before the rig's own high-pass and drive.
//   GTR_HARD  a double track is panned hard, as on a metal record (the pair was at +-0.8, which with this pan law
//             leaves each guitar only 9.5 dB down in the other speaker: left and right correlated 0.63)
// The real fix is a real metal amp's capture (F-033). All chosen from those measurements; unheard when chosen.
// Leave room for the rig's own pre-drive filter. Preserve independent sides.
const GTR_PRE = { heavy: [310, .82, .72] }, GTR_HARD = { heavy: 0.2 };
// ---------------------------------------------------------------------------------------------------------------
// bass rigs v1 (5 Dec 2026): a whole bass rig per style, the way the best bass simulations and producers chain one
// (research: dev/project/research/bass-tone.md). Neural DSP's Parallax and Darkglass's plugins split the bass: the
// low band stays clean and is compressed on its own, the mids and highs are driven and go through a cabinet, and the
// two are summed. Clean styles are one band: a compressor, a touch of tube, a cabinet's roll-off and the genre's EQ.
// The rigs are data (bassrigs.json, fetched with the band's turns; dev/tools/bass fits and levels them); the band
// sends the style's rig in its config. A rig:
//   hp     input high-pass (Hz, 2nd order)          comp  input compressor [threshold dBFS, ratio, attack ms, release ms]
//   tube   full-band tube warmth (0..1)              split crossover (Hz, Linkwitz-Riley 4th order: the sum is flat)
//   low    { comp, db }: the low band's own compressor and level
//   high   { pre: EQ before the drive, drive (x), asym (even harmonics), cab (Hz), db }: the driven band, 2x oversampled
//   cab    a cabinet's roll-off for a one-band rig (Hz, 4th order)
//   eq     the graphic EQ after it all [type, Hz, Q, dB]    lp  the last low-pass (Hz)    trim  its level (dB)
// Only the bass guitar voices (finger, pick, upright, their recorded sets and sample packs) play through a rig; a
// synth bass keeps its own effects. Thresholds are dBFS on the bass bus (its notes peak near 0 dBFS, about -16 RMS).
class BassRig {
  constructor(R) {
    const B = (e) => bq(e[0], e[1], e[2], e[3]), C = (c) => c && new Compressor(c[0], c[1], c[2], c[3], 0), lp4 = (f) => f && [bq('lp', f, 0.54), bq('lp', f, 1.31)];
    this.k = dbToGain(R.trim || 0); this.hp = R.hp && bq('hp', R.hp, 0.707); this.c = C(R.comp); this.t = (R.tube || 0) * 4;
    this.cab = lp4(R.cab); this.eq = (R.eq || []).map(B); this.lp = R.lp && bq('lp', R.lp, 0.707);
    const H = R.high || {}, L = R.low || {}, f = R.split;
    this.dc = (this.t || H.asym) && bq('hp', 20, 0.707); // the tube's and the drive's even harmonics leave a little DC
    if (!f) return;
    this.lo = [bq('lp', f, 0.7071), bq('lp', f, 0.7071)]; this.hi = [bq('hp', f, 0.7071), bq('hp', f, 0.7071)];
    this.lc = C(L.comp); this.lg = dbToGain(L.db || 0); this.pre = (H.pre || []).map(B); this.dr = H.drive || 0; this.a = H.asym || 0;
    this.hg = dbToGain(H.db || 0); this.hc = lp4(H.cab); this.b = Math.tanh(this.a); this.n = 0.25 / Math.tanh(this.dr * 0.25 || 1);
    // 2x oversampling around the drive: two 2nd-order low-passes each way at 0.45 of the base rate, computed at 2x
    const mk = (q) => { const g = new Biquad(), w = TAU * 0.225, cw = Math.cos(w), al = Math.sin(w) / (2 * q), a0 = 1 + al;
      g.b0 = (1 - cw) / 2 / a0; g.b1 = (1 - cw) / a0; g.b2 = g.b0; g.a1 = -2 * cw / a0; g.a2 = (1 - al) / a0; return g; };
    this.up = [mk(0.54), mk(1.31)]; this.dn = [mk(0.54), mk(1.31)];
    // 3-sample low-band alignment delay compensates the 2x-oversampled drive branch group delay at 150-250 Hz
    this.lDel = this.dr ? new Float32Array(4) : null;
    this.lIdx = 0;
  }
  // the drive: a -12 dBFS peak comes out at -12 dBFS, squarer the more the drive
  sh(u) { return this.n * (Math.tanh(this.dr * u + this.a) - this.b); }
  run(x) {
    const r2 = (f, v) => f[1].run(f[0].run(v));
    if (this.hp) x = this.hp.run(x);
    if (this.c) x *= this.c.gain(Math.abs(x));
    if (this.t) x = (Math.tanh(this.t * x + 0.1 * this.t * x * x) / this.t) * (1 + 0.02 * this.t);
    if (this.lo) {
      let l = r2(this.lo, x), h = r2(this.hi, x);
      if (this.lc) l *= this.lc.gain(Math.abs(l));
      for (const e of this.pre) h = e.run(h);
      if (this.dr) {
        const y = r2(this.dn, this.sh(r2(this.up, h * 2)));
        r2(this.dn, this.sh(r2(this.up, 0)));
        h = y;
        if (this.lDel) {
          this.lDel[this.lIdx] = l;
          l = this.lDel[(this.lIdx + 1) & 3];
          this.lIdx = (this.lIdx + 1) & 3;
        }
      }
      if (this.hc) h = r2(this.hc, h);
      x = l * this.lg + h * this.hg;
    }
    if (this.cab) x = r2(this.cab, x);
    for (const e of this.eq) x = e.run(x);
    if (this.lp) x = this.lp.run(x);
    if (this.dc) x = this.dc.run(x);
    return x * this.k;
  }
}

// Measured DI windows in the bend reel. The D5 player reaches E5
// and comes back before a wider bend. The two lower positions cover
// Partner's shorter climbs and semitone releases in the middle register.
// 'rise' identifies a take in the source map. Times are relative to it.
const LEAD_MOVES = [
  {step: 2,root:74,rise:.922,from:.303,to:.465,gain:4.4},
  {step:-2,root:74,rise:.922,from:.505,to:.684,gain:5.9},
  {step: 1,root:62,rise:.357,from:.032,to:.197,gain:1.18},
  {step:-1,root:62,rise:.497,from:.990,to:1.17,gain:2.35},
  {step: 2,root:61,rise:.512,from:.260,to:.467,gain:1.58}
];

const GTR_DYN = { heavy: 18 }, GTR_DYN_REF = 0.85, GTR_DYN_LO = -5, GTR_DYN_HI = 3;
const GTR_REC = { acoustic: 'acoustic', nylon: 'nylon', uke: 'uke', baritone: 'nylon', clean: 'electric', crunch: 'electric', heavy: 'electric' };
/** A kit's bus trim: recorded kits are calibrated under k_<id> (the studio kit under drs). */
const kitTrim = (id, rec) => (rec ? VOICE_TRIM['k_' + id] ?? VOICE_TRIM.drs : dmKit(id) ? VOICE_TRIM['dm_' + dmKit(id)] ?? 0 : VOICE_TRIM[id]) || 0;
const REC_KEYS_FX = { piano: 'rpiano', ep: 'ep', strings: 'rec' };
Object.assign(VOICE_TRIM, { r_piano: -5.14, r_ep: -10.09, r_strings: -7.42, r_acoustic: -20.83, r_nylon: -11.19, r_bass: -5.87,
  nam_clean: -10.20, nam_crunch: -8.05, nam_heavy: -5.22 });
VOICE_TRIM.uke = VOICE_TRIM.nylon; // pc-uke-5: the uke's set is levelled to the nylon set (its map's gainDb)
VOICE_TRIM.baritone = VOICE_TRIM.nylon; // Conv 10 U2: baritone ukulele (D3-G3-B3-E4) levelled to nylon set
// heavy guitar v2: both high-gain trims (heavy, nam_heavy) were 2.8 dB up on the figures levelled on 30 Nov (-15.49, -8.62).
// heavy guitar v3: 0.6 dB more on both, which holds the guitars' K-weighted loudness where v2 had it under the new
// voicing (Thrash guitars alone, bench: -21.5 LK both; captured and modelled amp within 0.2).
// With GTR_BODY and GTR_DYN the Thrash track's guitars alone come out about 4 dB louder (RMS), a little under its
// drums and over its bass, where they were 6 and 3 dB under. Unheard when chosen.
// recorded kits, calibrated to the studio kit's loudness on the same groove (tools/calibrate.py)
Object.assign(VOICE_TRIM, { k_rock: -1.95, k_tight: 0.23, k_vintage: -0.04, k_jazz: -0.7 });
// quality v4: Virtuosity and its lo-fi mic, levelled by RMS against the built-in studio kit on a hats groove and a ride
// groove, with the master low enough that the limiter takes no part (tests/kits_level.py): Virtuosity within 0.2 dB,
// with the same peaks; the lo-fi mic's hits peak 5 dB higher at the same RMS (one uncompressed mic), so it sits 1.7 dB
// under, where its peaks stay off the limiter. Each kit's sref is -15.1 minus its trim, so a borrowed tambourine
// lands where it does in the studio kit.
Object.assign(VOICE_TRIM, { k_virtuosity: 3.5, k_lofi: 6.0 });
// band glue v1: the Metal kit (MuldjordKit) on the same two grooves sat 3.43 and 3.44 dB under the studio kit. The drum
// bus gives back about two thirds of a trim, so it takes 5.2 dB to close that: now -0.09 and -0.07 dB, its peaks 2.7 dB
// over the studio kit's (tests/kits_level.py)
Object.assign(VOICE_TRIM, { k_metal: 5.2, k_punch: 1.35 });
// band glue v1: the studio pick bass (Growlybass, insts.pick). Its map gain (3 dB) brings it into the bass compressor and the
// pick stage where the standard set arrives; what those two take back is returned here, after them, so an eighth-note
// riff at playing strength lands within half a dB of the standard pick voice (dev/tests/pick_bass.py)
Object.assign(VOICE_TRIM, { pick_studio: 1.3 });
// the synth parts (each preset is levelled in itself: IVSynth's LEVELS) against the old synth voices they replace, and the
// drum machines against the studio kit on the same grooves (house, trap), as the recorded kits are
Object.assign(VOICE_TRIM, { sy_keys: -3, sy_bass: -4.2, sy_synth: 0, dm_e808: 0.5, dm_e909: 0, dm_e80s: 1.6, dm_rbox: 4.1, dm_chip: 0.15 });

/** A small fixed stereo EQ chain. */
class StereoEq {
  constructor(spec, specR = spec) { this.l = spec.map((b) => bq(...b)); this.r = specR.map((b) => bq(...b)); }
  stereo(L, R, n) { const a = this.l, b = this.r, k = a.length; for (let i = 0; i < n; i++) { let l = L[i], r = R[i]; for (let j = 0; j < k; j++) { l = a[j].run(l); r = b[j].run(r); } L[i] = l; R[i] = r; } }
}


// ───────────────────────── the synth engine's place in the band ─────────────────────────

/** The synth engine (synth.js), once it has loaded: in the audio thread synth.js makes it; elsewhere (the main-thread
 *  fallback, the WAV-export worker, Node) it is made here, at this engine's sample rate. Null until then. */
const SYN = () => globalThis.IVSynth || (globalThis.__makeIVSynth ? (globalThis.IVSynth = globalThis.__makeIVSynth(SR)) : null);
/** A synth preset by its id or by the name older saves use (pad, organ, synth); null for any other sound. */
const syPreset = (id) => { const S = id && SYN(); return !S ? null : S.PRESETS[id] ? id : S.ALIAS[id] && S.PRESETS[S.ALIAS[id]] ? S.ALIAS[id] : null; };
/** A drum machine by its id (the old "electronic" kit is the 808); null for any other kit. */
const dmKit = (id) => { const S = id && SYN(); return !S ? null : S.DKITS[id] ? id : id === 'electronic' ? 'e808' : null; };
/** A recorded keyboard that has not loaded (yet) plays a synth of its family meanwhile. */
const KEYS_STANDIN = { ep: 'k_fmep', strings: 'p_strings' };
/** A note held on a synth part (its voices live in the part, not in the engine's pools). */
const SY_NOTE = { active: true, sy: true };

// ───────────────────────── the processor ─────────────────────────

// precomputed smoothing keys (string concatenation in the audio loop makes garbage)
const SK = {};
for (const k of ['drums', 'bass', 'gtr', 'gtr2', 'rhythm', 'gtrI', 'keys', 'synth', 'syb', 'click']) SK[k] = { v: k + 'v', p: k + 'p', st: k + 'st', bal: k + 'bal', d: k + 'd' };

const BaseProcessor = typeof AudioWorkletProcessor !== 'undefined' ? AudioWorkletProcessor : class { constructor() { this.port = { postMessage() {}, onmessage: null }; } };

class BandProcessor extends BaseProcessor {
  constructor() {
    super();
    this.rng = new Rng(12345);
    this.queue = [];
    this.rhythmGain = 1;
    this.qi = 0;
    this.gen = 0;
    this.frame = 0;
    // A render without a live transport (including both WAV paths) stays at unity.
    this.monitor = this.targetGain = 1;
    this.rampLeft = 0;
    this.blocks = 0;
    this.strings = Array.from({ length: 40 }, () => new StringVoice());
    this.drumVoices = Array.from({ length: 40 }, () => new DrumVoice());
    this.pianoVoices = Array.from({ length: 28 }, () => new PianoVoice());
    this.sampleVoices = Array.from({ length: 64 }, () => new SampleVoice());
    this.clicks = Array.from({ length: 4 }, () => new ClickVoice());
    // rhythm engine v1 (phase 1): the click's recorded voices (kits/click: woodblock, claves) or a lane of the kit, dry
    this.clickKit = Array.from({ length: 6 }, () => new KitVoice());
    this.squeaks = Array.from({ length: 3 }, () => new SqueakVoice());
    this.chunks = Array.from({ length: 8 }, () => new UkeChunkVoice());
    this.kitVoices = Array.from({ length: 40 }, () => new KitVoice());
    this.kits = {}; // recorded kits by id
    this.insts = {}; // recorded instruments by id
    this.instVoices = Array.from({ length: 72 }, () => new InstVoice());
    this.rrInst = {};
    this.kitTakes = {};
    this.slots = { gtr: new Array(8).fill(null), gtr2: new Array(8).fill(null), rhythm: new Array(8).fill(null) };
    this.bassVoice = null;
    this.keysNotes = new Map(); this.synNotes = new Map();
    this.keysGeneration = new Map();
    this.zones = {}; // inst → zones (imported sample packs)
    this.rr = {};
    const B = () => new Float32Array(BLOCK);
    this.bus = { gtr: B(), gtr2: B(), bass: B(), drL: B(), drR: B(), kL: B(), kR: B(), click: B(), cL: B(), cR: B(), sL: B(), sR: B(), sbL: B(), sbR: B(), sgL: B(), sgR: B(), igL: B(), igR: B() };
    this.mL = B(); this.mR = B(); this.revL = B(); this.revR = B(); this.wL = B(); this.wR = B(); this.zL = B(); this.extRev = []; this.fdnTail = 0;
    // the synth engine: a part each for the keys, the bass and the synth player (each with its own effects), and the
    // drum machine, which plays into the drum bus; made when synth.js has loaded and a sound first needs them
    this.sy = null; this.dm = null;
    this.syOn = { keys: null, bass: null, synth: null };
    this.syBuf = { kL: B(), kR: B(), bL: B(), bR: B(), sL: B(), sR: B() };
    this.syKeysAt = new Float64Array(128).fill(-1e12);
    this.syHarm = bq('bp', 160, 0.8);
    this.dmOn = false; this.tempo = 120;
    this.g1 = new GuitarBus(); this.g2 = new GuitarBus();
    this.gDyn = { gtr: { v: GTR_DYN_REF, at: -1e9 }, gtr2: { v: GTR_DYN_REF, at: -1e9 }, rhythm: { v: GTR_DYN_REF, at: -1e9 } };
    this.bassHp = bq('hp', 42, 0.8); this.bassLow = bq('low', 70, 0.7, -3); this.bassGrowl = bq('peak', 850, 0.9, 4); this.bassLp = bq('lp', 4200, 0.7); this.bassBody = bq('peak', 160, 1.2, 0);
    this.bassComp = new Compressor(-20, 4, 8, 140, 6);
    this.lastKick = -Infinity; this.kickDuck = 0; this.kickDuckRel = Math.exp(-1 / (0.045 * SR));
    this.kickLow = 0; this.kickPole = 1 - Math.exp(-TAU * 122 / SR);
    // Step 1 (Acoustic Cohesion & Live Mix Pocket): 2-band dynamic soloist unmasking + 2 ms Studio Bleed Matrix
    this.soloEnv = 0; this.soloTarget = 0; this.soloLastDb = 0;
    this.soloAtt = Math.exp(-BLOCK / (0.014 * SR)); this.soloRel = Math.exp(-BLOCK / (0.18 * SR));
    this.soloPocketL = [new Biquad(), new Biquad()]; this.soloPocketR = [new Biquad(), new Biquad()];
    this.bleedAmt = 0.075; this.bleedLen = Math.max(16, Math.round(0.002 * SR));
    this.bleedL = new Float32Array(this.bleedLen); this.bleedR = new Float32Array(this.bleedLen); this.bleedIdx = 0;
    this.bleedHpL = bq('hp', 320, 0.7); this.bleedHpR = bq('hp', 320, 0.7);
    this.bassHarm = bq('bp', 160, 0.8);
    this.drumComp = new Compressor(-16, 3, 7, 110, 3);
    this.drumSmash = new Compressor(-32, 8, 1.5, 90, 14); // parallel ("New York") compression
    this.drumRoom = new DrumRoom();
    this.crashSide = 0;
    this.drumEq = [bq('hp', 32, 0.7), bq('peak', 380, 1, -2.5), bq('peak', 3500, 0.9, 1.4), bq('high', 8500, 0.7, -0.8)];
    this.drumEqR = [bq('hp', 32, 0.7), bq('peak', 380, 1, -2.5), bq('peak', 3500, 0.9, 1.4), bq('high', 8500, 0.7, -0.8)];
    this.keysFx = new KeysFx();
    this.epFrame = null;
    this.fdn = new Fdn();
    this.liveEr = new LiveRoomER();
    // Studio console complementary per-bus EQ + 128-sample NAM alignment FIFO + >260 Hz M/S air bloom
    this.keysEq = new StereoEq([['peak', 280, 0.9, -1.5], ['peak', 2600, 1.0, 1.6], ['high', 4800, 0.7, 1.6]]);
    // Two simultaneous clean guitarists must not share filter history.
    const clean = [['peak', 270, 0.9, 1.6], ['peak', 2200, 1.2, -2.0], ['high', 4200, 0.7, 1.2]];
    this.g1.cleanEq = new StereoEq(clean);
    this.g2.cleanEq = new StereoEq(clean);
    // Clear a little space for the answering pick in the backing amp.
    this.compEq = new StereoEq([['peak', 1830, .78, -4.5], ['high', 2850, .7, -2]]);
    this.bassStudioEq = [bq('peak', 135, 1.1, -1.3), bq('peak', 1150, 1.0, 1.5)];
    this.namAlignL = B(); this.namAlignR = B(); this.namRevL = B(); this.namRevR = B(); this.namWasOn = false;
    this.msC = 1 - Math.exp(-TAU * 260 / SR); this.msLp = 0;
    this.limiter = new Limiter(-1.3);
    this.busComp = new BusComp();
    this.dcXL = this.dcYL = this.dcXR = this.dcYR = 0;
    this.tilt = { drums: new Tilt(), bass: new Tilt(), syb: new Tilt(), gtr: new Tilt(), gtr2: new Tilt(), rhythm: new Tilt(), gtrI: new Tilt(), keys: new Tilt(), syk: new Tilt(), synth: new Tilt() };
    // the recorded acoustic is one mic: voice the two sides like a body mic and a neck mic, so it has width but no comb
    this.acEq = new StereoEq([['hp', 75, 0.7, 0], ['low', 240, 0.7, 1.5], ['peak', 300, 0.9, -1.5], ['high', 5500, 0.7, -1]],
                             [['hp', 95, 0.7, 0], ['low', 240, 0.7, -2], ['peak', 300, 0.9, -1.5], ['high', 5500, 0.7, 3]]);
    // Conv 10 U2: ukulele (Low-G bass-register warmth around 215 Hz + clear tenor air) & dedicated mahogany baritone uke EQ
    this.ukeEq = new StereoEq([['hp', 145, 0.7, 0], ['peak', 215, 1.1, 2.2], ['peak', 440, 1.0, 0.8], ['peak', 920, 0.9, -1.0], ['high', 5200, 0.7, 0.6]],
                              [['hp', 155, 0.7, 0], ['peak', 215, 1.1, 0.8], ['peak', 440, 1.0, 0.2], ['peak', 920, 0.9, -1.0], ['high', 5000, 0.7, 2.2]]);
    this.bariEq = new StereoEq([['hp', 105, 0.7, 0], ['peak', 165, 1.1, 2.2], ['peak', 330, 1.0, 1.4], ['peak', 620, 0.9, -1.8], ['high', 4400, 0.7, 0.4]],
                               [['hp', 115, 0.7, 0], ['peak', 165, 1.1, 0.6], ['peak', 330, 1.0, 0.4], ['peak', 620, 0.9, -1.8], ['high', 4200, 0.7, 2.0]]);
    this.tiltL = [new Biquad(), new Biquad()]; this.tiltR = [new Biquad(), new Biquad()]; this.tiltSet = 0;
    this.mix = {
      drums: { vol: 0.8, pan: 0, rev: 0.16 }, bass: { vol: 0.8, pan: 0, rev: 0.02 }, gtr: { vol: 0.8, pan: 0, rev: 0.14 },
      gtr2: { vol: 0.8, pan: 0, rev: 0.14 }, keys: { vol: 0.7, pan: 0.3, rev: 0.22 }, synth: { vol: 0, pan: -0.25, rev: 0.2 }, click: { vol: 0.6, pan: 0, rev: 0 },
      master: 1.15, room: 0.35, phoneBass: false,
    };
    this.cur = {}; // smoothed gains
    this.idleCount = {};
    this.voices = { gtr: 'acoustic', bass: 'finger', keys: 'pad', kit: 'studio', synth: null };
    this.kit = KITS.studio;
    this.extAmp = false; this.namIn = 0.55; // a captured (neural) amp outside the engine, and the DI level it expects
    this.bassRigId = null; this.bassRig = null; // bass rigs v1: the style's bass rig
    this.port.onmessage = (e) => this.onMessage(e.data);
  }

  onMessage(m) {
    switch (m.type) {
      case 'monitor':
        if (!Number.isFinite(m.volume)) break;
        this.targetGain = clamp(m.volume, 0, 1) / 0.8;
        this.rampLeft = m.initial || this.asleep ? 0 : Math.round(0.012 * SR);
        if (!this.rampLeft) this.monitor = this.targetGain;
        break;
      case 'ping': this.port.postMessage({ type: 'pong', id: m.id }); break; // quality v3: everything sent before this has arrived
      case 'events': {
        if (m.gen < this.gen) return;
        for (const e of m.list) {
          // A non-finite frame at the head of the queue would stall every later note.
          if (!Number.isFinite(e?.f)) continue;
          e.gen = m.gen;
          this.queue.push(e);
        }
        // keep sorted (batches normally arrive in order)
        let sorted = true;
        for (let i = Math.max(this.qi, 1); i < this.queue.length; i++) if (this.queue[i].f < this.queue[i - 1].f) { sorted = false; break; }
        if (!sorted) { const rest = this.queue.slice(this.qi).sort((a, b) => a.f - b.f); this.queue = rest; this.qi = 0; }
        break;
      }
      case 'yieldReply': {
        if (m.gen < this.gen || !m.owner) break;
        // Compact in place. A queued attack and its bend disappear together.
        // Only a string or key still owned by this answer may be damped.
        let keep = this.qi;
        for (let i = this.qi; i < this.queue.length; i++) {
          const e = this.queue[i];
          if (e.gen !== m.gen || e.owner !== m.owner) this.queue[keep++] = e;
          else if (e.k === 'damp' || e.k === 'off') {
            e.fast = true;
            e.relMs = 36;
            this.trigger(e);
          }
        }
        this.queue.length = keep;
        break;
      }
      case 'rhythm':
        if (m.gen >= this.gen && m.beat > 0 && Number.isFinite(m.gain)) {
          this.rhythm = { target: clamp(m.gain, .7, 1), until: this.frame + SR * m.beat * .55,
            recovery: SR * m.beat * .24 };
        }
        break;
      case 'retire':
        this.rhythm = null;
        this.rhythmGain = 1;
        this.gen = m.gen;
        this.queue = this.queue.slice(this.qi).filter((e) => e.gen >= this.gen);
        this.qi = 0;
        this.silence(m.fade || 30);
        this.epFrame = null;
        break;
      case 'drop':
        this.rhythm = null;
        this.rhythmGain = 1;
        // Preserve only releases belonging to keys already sounding. A
        // re-strike in the new arrangement takes ownership of that pitch.
        this.gen = m.gen;
        this.queue = this.queue.slice(this.qi).filter((e) => {
          if (e.gen >= this.gen) return true;
          if (e.inst !== 'keys' || e.k !== 'off') return false;
          const key = e.art === 'spic' || e.art === 'pizz' ? e.art + e.n : e.n;
          if (!this.keysNotes.has(key)) return false;
          e.owner = e.owner ?? e.gen;
          e.gen = this.gen;
          return this.keysGeneration.get(key) === e.owner;
        });
        this.qi = 0;
        break;
      case 'config':
        // A silent, empty transport has no prior performance to fade out.
        // Start from this mix, including zeroes, just as a fresh export does.
        if (m.mix && this.quiet > 0) this.cur = {};
        if (m.voices) {
          this.setVoices(m.voices);
          this.replyDrive = +m.replyDrive || 0;
        }
        if (m.tempo) { this.tempo = +m.tempo; if (this.sy) for (const k in this.sy) this.sy[k].setTempo(this.tempo); }
        if (m.mix) for (const k in m.mix) this.mix[k] = typeof m.mix[k] === 'object' ? { ...this.mix[k], ...m.mix[k] } : m.mix[k];
        if (m.trims) Object.assign(VOICE_TRIM, m.trims);
        if (m.extAmp != null) this.extAmp = !!m.extAmp;
        if (m.extRev != null) this.extRev = Array.isArray(m.extRev) ? m.extRev.slice() : []; // quality v5: the types studio-room.js holds
        if (m.namIn != null) this.namIn = +m.namIn;
        if (m.ampDrive != null) this.ampDrive = +m.ampDrive || 1;
        // Only a score with a separate rhythm guitar needs a third amp.
        if (m.harmony && !this.backingAmp) {
          this.bus.rhythm = new Float32Array(BLOCK);
          this.backingAmp = new GuitarBus();
          this.backingAmp.setVoice('heavy');
        }
        if (m.bassRig !== undefined) { const id = (m.bassRig && m.bassRig.id) || null; if (id !== this.bassRigId) { this.bassRigId = id; this.bassRig = id ? new BassRig(m.bassRig) : null; } } // bass rigs v1: the style's rig, or none
        // quality v3: studio sound's two changes to the mix itself (a denser room, sympathetic strings); off, nothing differs
        if (m.studio != null) { this.studio = !!m.studio; this.fdn.setDense(this.studio); if (this.studio && !this.symp) this.symp = new Sympathetic(); if (!this.studio) this.symp = null; }
        if (m.open && this.symp) this.symp.set(m.open);
        if (m.room != null || m.reverb) { this.roomAmt = m.room ?? this.roomAmt ?? 0.35; this.fdn.setType(m.reverb || this.fdn.type, this.roomAmt); }
        if (m.bleed != null) this.bleedAmt = Math.max(0, Math.min(0.25, +m.bleed || 0));
        break;
      case 'soloist':
        this.soloTarget = Math.max(0, Math.min(1, +m.level || 0));
        break;
      case 'kit': {
        // a recorded kit: index zones by lane (accent hats and left/right crashes kept apart)
        const byLane = {};
        for (const z of m.zones) { const key = z.lane + (z.accent ? '!' : '') + (z.side != null ? z.side : ''); (byLane[key] = byLane[key] || []).push(z); }
        for (const k in byLane) byLane[k].sort((a, b) => a.v - b.v);
        this.kits[m.id] = { pcm: m.pcm instanceof Int16Array ? m.pcm : new Int16Array(m.pcm), sr: m.sr, byLane, rev: m.rev ?? 1, sref: m.sref ?? -15.1, lanes: kitLanes(m.id) };
        break;
      }
      case 'kitDrop': delete this.kits[m.id]; break;
      case 'inst': {
        // a recorded instrument: zones grouped by key for quick lookup
        const byKey = new Array(128);
        for (let k = 0; k < 128; k++) byKey[k] = m.zones.filter((z) => k >= z.lo && k <= z.hi).sort((a, b) => a.v - b.v);
        this.insts[m.id] = { id: m.id, pcm: m.pcm instanceof Int16Array ? m.pcm : new Int16Array(m.pcm), sr: m.sr, ch: m.ch || 1, rel: m.rel || [0.3, 0.15], layers: m.layers || 1, byKey,
          strings: m.zones.some((z) => z.str != null), arts: m.zones.some((z) => z.art), gain: dbToGain(m.gainDb || 0) };
        // heavy guitar v1: the rhythm positions are found by string and fret, ringing or palm-muted
        if (m.id === 'strokes') this.insts.strokes.takes = new Map(m.zones.map(z => [z.id, z]));
        if (m.id === 'chug') { const pos = this.insts.chug.pos = {}; for (const z of m.zones) pos[(z.pm ? 'm' : 'n') + z.str + ':' + z.fret] = z; }
        break;
      }
      case 'dropInst': delete this.insts[m.id]; break;
      case 'zones':
        this.zones[m.inst] = m.zones ? m.zones.map((z) => ({ ...z, pcm: z.pcm instanceof Int16Array ? z.pcm : new Int16Array(z.pcm) })) : null;
        break;
      case 'now': {
        const list = m.list.map((e) => ({ ...e, f: this.frame, gen: this.gen }));
        this.queue.splice(this.qi, 0, ...list);
        break;
      }
    }
  }

  resetKit() {
    this.kickLow = this.kickDuck = 0;
    this.lastKick = -Infinity;
    this.kitTakes = {};
  }

  setVoices(v) {
    if (v.kit && v.kit !== this.voices.kit) this.resetKit();
    Object.assign(this.voices, v);
    if (v.gtr && v.gtr !== 'heavy' && this.wires) { this.wires.gtr.kill(5); this.wires.gtr2.kill(5); }
    if (v.gtr === 'heavy' && !this.wires) {
      const W = SYN()?.LowString;
      if (W) this.wires = { gtr:new W(), gtr2:new W(true) };
    }
    if (v.gtr) { this.g1.setVoice(v.gtr); this.g2.setVoice(v.gtr); }
    if (v.kit) { this.kit = KITS[v.kit] || KITS.studio; const dk = dmKit(v.kit); this.dmOn = !!dk && this.ensureSy(); if (this.dmOn) this.dm.setKit(dk); }
    // a synth preset on the keys, the bass or the synth player; a recorded keyboard keeps a synth stand-in ready
    if ('keys' in v) this.setSy('keys', syPreset(v.keys) || KEYS_STANDIN[v.keys]);
    if ('bass' in v) this.setSy('bass', syPreset(v.bass));
    if ('synth' in v) this.setSy('synth', syPreset(v.synth));
  }

  /** Load a preset into a synth part (only when it changes: a patch change cuts the part's sounding notes). */
  setSy(k, id) {
    if (!id || !this.ensureSy()) { this.syOn[k] = null; return; }
    if (id !== this.syOn[k]) this.sy[k].setPatch(id);
    this.syOn[k] = id;
  }

  /** The synth parts and the drum machine, made the first time synth.js is there and a sound needs them. */
  ensureSy() {
    if (this.sy) return true;
    const S = SYN(); if (!S) return false;
    this.sy = { keys: new S.Part(16, 11), bass: new S.Part(4, 23), synth: new S.Part(16, 37) };
    for (const k in this.sy) this.sy[k].setTempo(this.tempo);
    this.dm = new S.Drums(32, 7);
    return true;
  }

  /** The kick just hit: synth patches that pump duck under it. */
  duck() { if (this.sy) { this.sy.keys.duck(); this.sy.bass.duck(); this.sy.synth.duck(); } }

  silence(ms) {
    this.resetKit();
    if (this.wires) { this.wires.gtr.kill(ms); this.wires.gtr2.kill(ms); }
    for (const s of this.strings) if (s.active) s.kill(ms);
    if (this.sy) for (const k in this.sy) this.sy[k].allOff(ms);
    if (this.dm) this.dm.silence();
    for (const s of this.pianoVoices) if (s.active) s.kill(ms);
    for (const k of this.kitVoices) if (k.active) { if ('RBC'.includes(k.lane)) k.chokeNow(250); else k.kill(ms); }
    for (const s of this.sampleVoices) if (s.active) s.kill(ms);
    for (const v of this.instVoices) if (v.active) v.kill(ms);
    for (const c of this.chunks) c.active = false;
    if (this.symp) this.symp.choke();
    for (const d of this.drumVoices) if (d.active && d.p !== 'C' && d.p !== 'R') d.chokeNow();
    for (const d of this.drumVoices) if (d.active && (d.p === 'C' || d.p === 'R' || d.p === 'B') && d.c) { d.c[0] = DrumVoice.k(0.25); d.life = d.t + 1.5; }
    for (const slots of Object.values(this.slots)) slots.fill(null);
    this.bassVoice = null;
    this.keysNotes.clear(); this.synNotes.clear();
    this.keysGeneration.clear();
  }

  alloc(pool) {
    let best;
    for (const v of pool) {
      if (!v.active) { best = v; break; }
      if (!best || (v.age || v.t || 0) > (best.age || best.t || 0)) best = v;
    }
    if (best && (pool === this.instVoices || pool === this.strings ||
        pool === this.sampleVoices || pool === this.pianoVoices)) this.detachOwner(best);
    return best;
  }

  // Natural sample ends and voice stealing both recycle the same object.
  // Its old note must no longer be able to bend, damp or release it. A
  // later attack can already own that key, so compare the actual reference
  // and leave the newly assigned keyboard generation alone.
  detachOwner(v) {
    const slots = this.slots[v.target];
    if (slots) {
      if (slots[v.scoreString] === v) slots[v.scoreString] = null;
      v.scoreAttack = null;
    } else if (v === this.bassVoice) this.bassVoice = null;
    else if (v.target === 'keys' && this.keysNotes.get(v.heldKey) === v) this.keysNotes.delete(v.heldKey);
    else if (v.target === 'sy' && this.synNotes.get(v.heldKey) === v) this.synNotes.delete(v.heldKey);
  }

  /** Rotate the closest recorded strikes within each piece's dynamic layer. */
  playKitHit(rk, e, spacing = Infinity) {
    let p = e.p, key = p;
    if (p === 'C') { this.crashSide = e.side != null ? e.side : this.crashSide ^ 1; key = 'C' + this.crashSide; }
    // a lane the kit has no recording of borrows from the shared percussion pack (tambourine, shaker, brushes)
    let borrow = 1;
    if (!rk.byLane[p] && !rk.byLane[key] && this.kits.perc && this.kits.perc.byLane[p]) { borrow = dbToGain(rk.sref - this.kits.perc.sref); rk = this.kits.perc; }
    if ((p === 'H' && e.v > 0.9 || p === 'Z' && e.v > 0.95) && rk.byLane[p + '!']) key = p + '!';
    const list = rk.byLane[key] || rk.byLane[p];
    if (!list || !list.length) return false;
    const v = clamp(e.v, 0.02, 1);
    let best = 0;
    for (let i = 1; i < list.length; i++) if (Math.abs(list[i].v - v) < Math.abs(list[best].v - v)) best = i;
    let pick = best;
    if (list.length > 1) {
      // Stay near the requested dynamic. Repeated eighths should rotate
      // through real strikes, without promoting a ghost into a rimshot.
      // The original Punch doubles keep their five-take window.
      const draw = this.rng.next();
      const punch = this.voices.kit === 'punch' && (p === 'K' || p === 'S') && v > .6;
      const recent = this.kitTakes[key] || (this.kitTakes[key] = []);
      let lo = best, hi = best;
      const width = Math.min(list.length, punch ? 5 : 4);
      while (hi - lo + 1 < width) {
        const left = lo > 0 && (!list[hi + 1] || v - list[lo - 1].v < list[hi + 1].v - v);
        const next = list[left ? lo - 1 : hi + 1];
        if (!punch && Math.abs(next.v - list[best].v) > (v < .42 ? .08 : .13)) break;
        if (left) lo--; else hi++;
      }
      const avoid = Math.min(hi - lo, punch ? 3 : 2);
      let count = 0;
      for (let i = lo; i <= hi; i++) {
        const age = recent.indexOf(list[i]);
        if (age < 0 || age >= avoid) count++;
      }
      let slot = Math.floor(draw * count);
      for (let i = lo; i <= hi; i++) {
        const age = recent.indexOf(list[i]);
        if ((age < 0 || age >= avoid) && !slot--) { pick = i; break; }
      }
      recent[2] = recent[1]; recent[1] = recent[0]; recent[0] = list[pick];
    }
    const z = list[pick];
    const gain = clamp(Math.pow(v / Math.max(0.02, z.v), 1.35), 0.4, 2.2) * ((rk.lanes || KIT_LANE_GAIN)[p] || 1) * borrow;
    // hats: closed and pedal choke the open hat; a re-struck drum stops its previous ring
    if (p === 'H' || p === 'P') for (const d of this.kitVoices) if (d.active && d.lane === 'O') d.chokeNow(18);
    let same = 0, oldest = null;
    for (const d of this.kitVoices) if (d.active && d.lane === p) { same++; if (!oldest || d.t > oldest.t) oldest = d; }
    if (same >= ('RBCO'.includes(p) ? 3 : 2) && oldest) oldest.chokeNow(25);
    const kv = this.alloc(this.kitVoices);
    kv.start(rk, z, gain, p);
    if (p === 'K' && this.voices.kit === 'punch' && spacing < .16) {
      // A short rebound leaves the attack intact. Clear any residual
      // kick before the next low cycle without choking the cymbals.
      if (oldest && oldest !== kv) oldest.chokeNow(7);
      kv.chokeNow(1000 * Math.max(.09, spacing * 1.25));
    }
    return true;
  }

  /** rhythm engine v1: a click in a recorded voice. `voice` W (woodblock) or V (claves) plays kits/click, its accent
   *  the higher block or pair; any other letter is that lane of the band's own kit (X: its side stick), an accent
   *  struck harder. Dry, on the click's own fader, whether the drums are on or not. False when it has no recording
   *  (the synthesized tick plays instead, so a click is never silent). */
  playClick(e) {
    const own = e.voice === 'W' || e.voice === 'V';
    const rk = own ? this.kits.click : this.kits[this.voices.kit];
    if (!rk) return false;
    const key = e.accent && rk.byLane[e.voice + '!'] ? e.voice + '!' : e.voice;
    const list = rk.byLane[key];
    if (!list || !list.length) return false;
    const v = clamp((e.v ?? 0.8) * (e.accent && key === e.voice && !own ? 1.25 : 1), 0.02, 1);
    let best = 0;
    for (let i = 1; i < list.length; i++) if (Math.abs(list[i].v - v) < Math.abs(list[best].v - v)) best = i;
    let pick = best;
    if (list.length > 1 && this.kitTakes['click:' + key] === list[best]) pick = best + 1 < list.length ? best + 1 : best - 1;
    const z = list[pick];
    this.kitTakes['click:' + key] = z;
    // a kit's lane is levelled for the drum bus; the click's own takes for the click (make_click.py)
    const gain = clamp(Math.pow(v / Math.max(0.02, z.v), 1.35), 0.3, 2.2) * (own ? 1 : 0.55);
    const kv = this.alloc(this.clickKit);
    kv.start(rk, z, gain, 'click');
    return true;
  }

  pickZone(inst, note, vel, key) {
    const zones = this.zones[inst];
    if (!zones || !zones.length) return null;
    const v127 = Math.round(vel * 127);
    const cands = zones.filter((z) => note >= z.lo && note <= z.hi && v127 >= (z.lovel ?? 0) && v127 <= (z.hivel ?? 127) && (key == null || z.string == null || z.string === key));
    const list = cands.length ? cands : zones.filter((z) => note >= z.lo && note <= z.hi);
    if (!list.length) return null;
    const rrKey = inst + ':' + note + ':' + (list[0].lovel ?? 0);
    const prev = this.rr[rrKey] ?? -1;
    let i = Math.floor(this.rng.next() * list.length);
    if (list.length > 1 && i === prev) i = (i + 1) % list.length;
    this.rr[rrKey] = i;
    return list[i];
  }

  leadJoin(bank, e) {
    const {move, duration} = e.lead;
    if (duration<.23) return null;
    const low = e.n-Math.max(0,move);
    for (const m of LEAD_MOVES) {
      const shift = low-m.root;
      if (move!==m.step || Math.abs(shift)>3) continue;
      const z = bank.byKey[m.root]?.find(z=>z.kind==='bend' && z.rise===m.rise);
      if (!z || z.len<m.to*bank.sr+2) continue;
      const rate = Math.pow(2,(shift+z.tune/100)/12);
      if ((m.to-m.from)/rate+.015>duration) continue;
      return {at:z.start+m.from*bank.sr, end:z.start+m.to*bank.sr,
        rate:bank.sr/SR*rate, fade:1/(.046*bank.sr), gain:m.gain};
    }
    return null;
  }

  // Prefer how the player approached this fret. Alternate recorded
  // attacks on a return to the pitch. Leave enough tape for the release.
  leadZone(bank, e) {
    const rows = bank.byKey[e.n];
    if (!rows) return null;
    const need = (e.lead.duration + .045) * bank.sr;
    const key = 'lead:' + e.inst + ':' + e.n;
    let best, score = -1;
    for (const z of rows) {
      if (z.str !== e.s || z.fret !== e.fr || z.len < need) continue;
      if (z.kind === 'vib') {
        if (!best) best = z;
      } else if (z.kind === 'run' && (!e.lead.dir || z.dir === e.lead.dir)) {
        const rank = (z.same === e.lead.same ? 1 : 0) + (this.rr[key] !== z.start ? 2 : 0);
        if (rank > score) { best = z; score = rank; }
      }
    }
    if (best) this.rr[key] = best.start;
    return best;
  }

  /** heavy guitar v1: the rhythm set's recording for a stroke. There is one take of each position, so the two guitars
   *  of a double track never share one: the first plays the position's own recording or the fret below's, the second
   *  the fret above's or the one above that, each retuned to the note (the voice does that from the zone's root) and
   *  never the same one twice running. A stroke muted hard (0.7 and up) is the recorded palm mute. */
  chugZone(e) {
    const pos = this.insts.chug.pos, k = (e.mute || 0) >= 0.7 ? 'm' : 'n', f = e.fr, s = e.s;
    const at = (d) => pos[k + s + ':' + (f + d)];
    // Arranged attacks come from nearby takes on this string, still pitched to e.n.
    if (e.take != null && at(e.take - f)) return at(e.take - f);
    if (!at(0)) return null;
    const pool = (e.inst === 'gtr2' ? [at(1), at(2)] : [at(0), at(-1)]).filter(Boolean);
    if (!pool.length) return at(0);
    const rk = 'chug:' + e.inst + ':' + k + s + ':' + f, i = pool.length > 1 ? ((this.rr[rk] ?? (this.rng.next() < 0.5 ? 0 : 1)) ^ 1) : 0;
    this.rr[rk] = i;
    return pool[i];
  }

  /** Start a note on a recorded instrument: the layer that answers this velocity, alternating between equals. */
  playInst(inst, midi, vel, opts) {
    let keyIdx = midi < 0 ? 0 : midi > 127 ? 127 : midi | 0;
    if (opts && opts.rr && inst.strings) {
      if (!this._rrMap) this._rrMap = new Map();
      const rk = (inst.id || 'g') + ':' + keyIdx;
      const step = (this._rrMap.get(rk) || 0) % 3;
      this._rrMap.set(rk, step + 1);
      const shift = step === 1 ? -1 : step === 2 ? 1 : 0;
      if (shift && inst.byKey[keyIdx + shift] && inst.byKey[keyIdx + shift].length) keyIdx += shift;
    }
    let list = inst.byKey[keyIdx];
    if (!list || !list.length) return null;
    // strings v2: a set recorded several ways (sustained, spiccato, pizzicato, tremolo) plays the way the note names
    if (inst.arts) { const a = (opts && opts.art) || 'sus'; const own = list.filter((c) => (c.art || 'sus') === a); list = own.length ? own : list.filter((c) => (c.art || 'sus') === 'sus'); }
    // recorded string by string: the take from the string that plays the note; otherwise the nearest
    // recorded position (and, with no string given, the lowest fret that has it)
    if (inst.strings) {
      const s = opts && opts.s != null ? opts.s : -1;
      let own = s >= 0 ? list.filter((c) => c.str === s) : [];
      if (!own.length) {
        let best = 99; for (const c of list) best = Math.min(best, Math.abs(c.root - midi));
        own = list.filter((c) => Math.abs(c.root - midi) === best);
        let pick = -1, bd = 99; for (const c of own) { const d = s >= 0 ? Math.abs(c.str - s) : -c.str; if (d < bd) { bd = d; pick = c.str; } }
        own = own.filter((c) => c.str === pick);
      }
      list = own;
    }
    let z = null;
    // the hand v1: a stroke names its touch (opts.lv) so every string of it, and every stroke of the bar, is taken
    // from one recorded dynamic; how loud each string is stays with vel
    const lvv = opts && opts.lv != null ? opts.lv : vel;
    const win = list.filter((c) => c.vlo != null && lvv >= c.vlo && lvv < c.vhi);
    if (win.length > 1) {
      // alternate takes of one note and dynamic: never the same take twice running
      const rk = (inst.id || '') + ':' + win[0].lo + ':' + win[0].vlo + ':' + (win[0].str ?? '');
      const prev = this.rr[rk] ?? -1;
      let i = Math.floor(this.rng.next() * win.length); if (i === prev) i = (i + 1) % win.length;
      this.rr[rk] = i; z = win[i];
    } else if (win.length) z = win[0];
    let epGap = false;
    if (!z) {
      // Some upper Rhodes keys (ep-hd MIDI 69..108) lack the 0.571..0.74 middle layer.
      // Prefer the warmer lower layer below 0.71 so upper chord tones don't snap to bark prematurely.
      if (inst.id === 'ep' && lvv < 0.71) {
        const lower = list.filter((c) => c.vhi != null && c.vhi <= lvv).sort((a, b) => b.vhi - a.vhi);
        if (lower.length) { z = lower[0]; epGap = true; }
      }
      if (!z) {
        let best = Infinity;
        for (const c of list) {
          const d = inst.id === 'ep' && c.vlo != null && c.vhi != null
            ? Math.max(0, c.vlo - lvv, lvv - c.vhi) : Math.abs(c.v - lvv);
          if (d < best) { best = d; z = c; }
        }
        if (inst.id === 'ep' && z && z.vlo != null) epGap = true;
      }
    }
    const v = this.alloc(this.instVoices);
    v.start(inst, z, midi, vel, epGap ? Object.assign({}, opts || {}, { epGap: true }) : opts);
    return v;
  }

  trigger(e) {
    const rng = this.rng;
    switch (e.inst) {
      case 'rhythm': case 'gtr': case 'gtr2': {
        if (e.inst === 'rhythm' && !this.backingAmp) break;
        const slots = this.slots[e.inst];
        if (e.k === 'pluck') {
          const old = slots[e.s];
          const wire = e.wire && e.s === 0 && this.voices.gtr === 'heavy' && !this.voices.gtrSample && this.wires?.[e.inst];
          if (old && old !== wire && old.active) old.kill(e.touch || old instanceof StringVoice ? 4 : 10);
          slots[e.s] = null;
          const zone = this.voices.gtrSample ? this.pickZone('gtr', e.n, e.v, e.s) : null;
          const ri = !zone ? this.insts[GTR_REC[this.voices.gtr]] : null;
          if (e.inst === 'gtr2') this.gtr2At = this.frame;
          // heavy guitar v2: the stroke's strength, for its level after the amp (the strongest string of one stroke)
          const d = this.gDyn[e.inst];
          d.role = e.partner && e.inst === 'gtr2' ? 'reply' : e.lead ? 'harmony' : null;
          if (GTR_DYN[this.voices.gtr]) {
            d.v = this.frame - d.at < .03*SR ? Math.max(d.v,e.v) : e.v;
            d.at = this.frame;
          }
          // Resolve the scored take by name. If unavailable, play the legacy
          // eight-string layer or the original fret at the same pitch.
          const hit = ri && this.insts.strokes?.takes.get(e.stroke);
          const low = hit ? this.insts.strokes : ri && e.low != null && this.insts.lowgtr;
          const lz = hit || (low && low.byKey[e.low]?.[+(e.mute >= .7)]);
          const lead = e.lead && ri && this.insts['lead-takes'];
          const phrase = lead && this.leadZone(lead, e);
          const rhythm = ri && !e.lead && !(e.owner && this.voices.gtr === 'heavy');
          const cz = phrase || lz || (rhythm && e.fr != null && AMPS[this.voices.gtr] && this.insts.chug ? this.chugZone(e) : null);
          const sw=e.swellMs>2?e.swellMs/1000:0,pb=e.preBendSemi??(e.preBendCents?e.preBendCents/100:0),ds=!!e.deadStrum;
          if (wire) {
            rng.next(); // keep the recorded take's draw out of the other players
            wire.start(e);
            slots[e.s] = wire;
          } else if (cz) {
            const v = this.alloc(this.instVoices);
            // Ease the raw bridge pickup into the high-gain rig. The post-amp
            // dynamics still follow the pick, including on a softer slur.
            const opts = !phrase ? {} : this.voices.gtr === 'clean' ? { gain: .86 } : { gain: .58, dark: true };
            const join = phrase && e.lead.move ? this.leadJoin(lead, e) : null;
            if (sw) opts.atk = sw;
            // A recorded bend already arrives in tune. Pitch the held
            // take only when there is no matching transition.
            if (pb && !join) { opts.preBend = pb; opts.bendMs = e.bendMs; }
            v.start(phrase ? lead : lz ? low : this.insts.chug, cz, e.n, e.v * (0.97 + rng.next() * 0.06), opts);
            v.join = join;
            v.target = e.inst; v.mono = true; slots[e.s] = v;
            // the recorded mutes are loose ones (they ring 0.2 to 0.9 s, to silence in a second or two). A firm palm is
            // the same stroke dying sooner, so a muted stroke also fades to silence: over CHUG_FADE ms for a chug
            // (mute 0.88), twice as long for each 0.11 looser (a power chord's P, 0.75, about 0.4 s)
            if (ds) v.release(26, true);
            else if (cz.pm) {
              const palm = this.voices.gtr === 'heavy' ? clamp(.81 + .5 * e.v, .96, 1.32) : 1;
              // Keep the contact and the first low cycle of the recorded mute before tightening its tail.
              if (e.take != null) v.relHold = SR * (.012 + .12 * (.96 - e.mute));
              const t = hit && e.touch;
              const pick = t && low.takes.get(t.id);
              if (pick) {
                v.pick = pick; v.touch = t; v.pickRate = low.sr / SR;
                v.edge = t.edge; v.loss = Math.exp(-1 / (SR * t.decay));
                v.relHold = SR * t.hold;
              }
              v.release(CHUG_FADE * palm * (pick ? t.tail : 1) * Math.pow(2, (0.88 - e.mute) / 0.11));
            }
          } else if (ri) {
            const amped = !!AMPS[this.voices.gtr]; // a DI recording: the amp and cabinet do the rest
            const dbl = e.inst === 'gtr2' || this.frame - (this.gtr2At ?? -1e9) < 4 * SR;
            // Conv 10 U2: Low-G ukulele bass-register warmth (G3–B3, MIDI 55–59)
            const lowGWarm = this.voices.gtr === 'uke' && e.n <= 59 ? 1.08 : 1;
            const pOpts = { s: e.str != null ? e.str : e.s, pan: amped ? 0 : e.inst === 'gtr2' ? 0.72 : dbl ? -0.72 : -0.28, dark: ds || (e.mute || 0) > 0.3, lv: e.lv };
            if (sw) pOpts.atk = sw; if (pb) { pOpts.preBend = pb; pOpts.bendMs = e.bendMs; }
            const v = this.playInst(ri, e.n, clamp(e.v * lowGWarm * (1 - (e.mute || 0) * 0.25), 0.04, 1), pOpts);
            if (v) {
              v.target = e.inst; v.mono = amped;
              if (ds) v.release(26);
              else if (e.mute && !e.owner) {
                // Muted clean strokes need the actual pick transient before
                // the fret hand kills the string. Keep palm decays separate.
                if (e.mute >= .8 && this.voices.gtr === 'clean') v.relHold = Math.round(.013 * SR);
                v.release((amped ? 35 : 50) + (1 - e.mute) * 220);
              }
              slots[e.s] = v;
            }
          } else if (zone) {
            const v = this.alloc(this.sampleVoices);
            v.start(zone, e.n, e.v * (1 - (e.mute || 0) * 0.3));
            v.pan = e.inst === 'gtr' ? -0.3 : 0.3;
            v.target = e.inst;
            // electric DI samples go through the amp; recorded acoustics skip the body model
            v.mono = !(this.voices.gtr === 'acoustic' || this.voices.gtr === 'nylon' || this.voices.gtr === 'uke' || this.voices.gtr === 'baritone');
            if (ds) v.release(26); else if (e.mute && !e.owner) v.release(40 + (1 - e.mute) * 200);
            slots[e.s] = v;
          } else {
            const v = this.alloc(this.strings);
            const voice = this.voices.gtr;
            const prof = STRING_PROFILES[voice] || STRING_PROFILES.electric;
            const lowGWarm = voice === 'uke' && e.n <= 59 ? 1.08 : 1;
            const sOpts = (sw || pb || e.pickupRes) ? { swellMs: e.swellMs, preBend: pb, bendMs: e.bendMs, pickupRes: !!e.pickupRes } : undefined;
            v.start(e.n, clamp(e.v * lowGWarm, 0.04, 1), ds ? Math.max(e.mute || 0, 0.94) : (e.mute || 0), prof, rng, sOpts);
            if (ds) v.damp(true);
            v.target = e.inst;
            slots[e.s] = v;
          }
          if (slots[e.s]) {
            slots[e.s].scoreAttack = e.scoreAttack ?? e.owner ?? null;
            slots[e.s].scoreString = e.s;
          }
        } else if (e.k === 'chunk') {
          // Conv 10 U2: percussive palm-muted dead-note chunk — damps ringing strings as the hand lands
          for (let s = 0; s < slots.length; s++) {
            const old = slots[s];
            if (old && old.active) { if (old instanceof StringVoice) old.damp(true); else old.release(18); }
            slots[s] = null;
          }
          const ch = this.alloc(this.chunks);
          const recLoaded = !!this.insts[GTR_REC[this.voices.gtr]];
          ch.start(e.v || 0.72, {
            baritone: this.voices.gtr === 'baritone',
            midi: e.n || (this.voices.gtr === 'baritone' ? 59 : 64),
            pan: e.inst === 'gtr2' ? 0.55 : -0.22,
            rec: recLoaded,
            target: e.inst,
          }, rng);
        } else if (e.k === 'bend') { const v = slots[e.s]; if (v && v.active && v.bend && (!e.owner || e.owner === v.scoreAttack)) v.bend(e.semi != null ? e.semi : (e.semitones || 0), e.glide || 20); } else if (e.k === 'squeak') {
          if (!this.voices.gtrSample && !this.insts[GTR_REC[this.voices.gtr]]) { const q = this.squeaks.find((x) => !x.active); if (q) { q.start(e.v || 0.5, rng); q.target = e.inst; } }
        } else if (e.k === 'damp') {
          const list = e.s < 0 ? slots.map((_, i) => i) : [e.s];
          for (const s of list) {
            const v = slots[s];
            const owner = e.scoreAttack ?? e.owner;
            if (owner != null && v?.scoreAttack !== owner) continue;
            if (v && v.active) { if (v instanceof StringVoice) v.damp(e.fast); else v.release(e.relMs != null ? e.relMs : (e.fast ? 30 : 110), this.voices.gtr === 'heavy' && v.z?.pm); }
            slots[s] = null;
          }
        }
        break;
      }
      case 'bass': {
        if (e.k === 'on') {
          const old = this.bassVoice;
          const sy = !this.voices.bassSample && syPreset(this.voices.bass) && this.syOn.bass;
          if (old === SY_NOTE) { if (!sy) this.sy.bass.releaseAll(); }
          else if (old && old.active) old.kill(old instanceof StringVoice ? 10 : 18);
          if (sy) {
            // a synth bass: mono patches glide where the line slides, and an accent opens the filter (an acid line)
            this.sy.bass.noteOn(e.n, e.art === 'ghost' ? e.v * 0.55 : e.v, { slide: !!e.slide, accent: !!e.acc });
            this.bassVoice = SY_NOTE; this.bassNote = e.n;
            break;
          }
          const zone = this.voices.bassSample ? this.pickZone('bass', e.n, e.v) : null;
          // quality v5 (studio sound): the upright voice plays a real double bass where one is loaded (insts.upright)
          const ri = !zone && (this.voices.bass === 'finger' || this.voices.bass === 'pick' || this.voices.bass === 'upright') ? (this.voices.bass === 'upright' && this.insts.upright) || (this.voices.bass === 'pick' && ((e.low && this.insts.lowpick) || this.insts.pick)) || this.insts.bass : null; // band glue v1: the pick voice's own bass (insts.pick, Growlybass)
          let v;
          if (ri) {
            const ghost = e.art === 'ghost';
            v = this.playInst(ri, e.n, ghost ? e.v * 0.6 : e.v, { dark: ghost });
            if (v) { v.target = 'bass'; if (ghost) v.release(24); }
            else v = this.alloc(this.strings), v.start(e.n, e.v, 0, STRING_PROFILES.finger, rng), v.target = 'bass';
          } else if (zone) { v = this.alloc(this.sampleVoices); v.start(zone, e.n, e.v); v.pan = 0; v.target = 'bass'; }
          else {
            v = this.alloc(this.strings);
            const prof = STRING_PROFILES[this.voices.bass] || STRING_PROFILES.finger;
            v.start(e.n, e.v, e.art === 'ghost' ? 1 : 0, prof, rng);
            v.target = 'bass';
          }
          // The low picked set is available at both quality settings.
          // Trim the bank that actually played, even when another is loaded.
          this.bassBank = ri && v instanceof InstVoice ? ri.id : null;
          v.note = e.n;
          this.bassVoice = v;
        } else if (e.k === 'off') {
          const v = this.bassVoice;
          if (v === SY_NOTE) {
            if (e.n === -1) this.sy.bass.releaseAll(); else this.sy.bass.noteOff(e.n);
            if (e.n === -1 || e.n === this.bassNote) this.bassVoice = null;
            break;
          }
          if (v && v.active && (v.note === e.n || e.n === -1)) {
            if (v instanceof StringVoice) v.damp(false);
            else {
              const relSec = v.inst && v.inst.rel ? v.inst.rel[0] : 0;
              const relMs = relSec > 0 ? clamp(Math.round(relSec * 200), 45, 95) : 60;
              v.release(relMs);
            }
            this.bassVoice = null;
          }
        }
        break;
      }
      case 'keys': {
        // the organist: the rotary's speed, drawbar registration, the expression pedal
        if (e.k === 'rot') { if (this.sy) this.sy.keys.setRotary(!!e.fast); break; }
        if (e.k === 'reg') { if (this.sy) this.sy.keys.setReg(e.bars, e.perc, e.scanner); break; }
        if (e.k === 'expr') { if (this.sy) this.sy.keys.setExpr(e.v, e.sec); break; }
        // a short bow (spiccato, pizzicato) is its own note: the same pitch held in the chord underneath keeps sounding
        const nk = e.art === 'spic' || e.art === 'pizz' ? e.art + e.n : e.n;
        if (e.k === 'on') {
          if (this.voices.keys === 'ep' && this.epFrame == null) this.epFrame = Math.max(this.frame, e.f);
          this.keysGeneration.set(nk, e.owner ?? e.gen);
          const old = this.keysNotes.get(nk);
          if (old && old.active && old !== SY_NOTE) old.release(e.art ? 250 : 42); // a bow change overlaps; a key re-strike releases smoothly without click
          const zone = this.voices.keysSample ? this.pickZone('keys', e.n, e.v) : null;
          const ri = !zone ? this.insts[this.voices.keys] : null;
          let v = null;
          if (ri) { v = this.playInst(ri, e.n, e.v, (e.art || e.atk || e.lv != null || e.g != null) ? { art: e.art, atk: e.atk, sk: e.sk, lv: e.lv, gain: e.g } : null); if (v) v.target = 'keys'; }
          if (v) { /* recorded instrument */ } else if (zone) { v = this.alloc(this.sampleVoices); v.start(zone, e.n, e.v); v.target = 'keys'; }
          else if (this.voices.keys === 'piano' || sessionPiano(this.voices.keys)) { v = this.alloc(this.pianoVoices); v.start('piano', e.n, e.v, rng); v.target = 'keys'; }
          else if (this.syOn.keys) { if (old === SY_NOTE) this.sy.keys.noteOff(e.n); this.sy.keys.noteOn(e.n, e.v); this.syKeysAt[e.n] = this.frame; this.keysNotes.set(e.n, SY_NOTE); break; }
          if (v) { v.onAt = this.frame; v.heldKey = nk; }
          this.keysNotes.set(nk, v);
        } else if (e.k === 'off') {
          const v = this.keysNotes.get(nk);
          if (this.keysGeneration.get(nk) !== (e.owner ?? e.gen)) break;
          if (e.fast && e.owner != null) {
            if (v === SY_NOTE) this.sy.keys.noteOff(e.n);
            else if (v?.active) v.kill(e.relMs);
            this.keysNotes.delete(nk);
            break;
          }
          if (v === SY_NOTE) {
            // an off arriving just after a re-strike of the same note belongs to the old note
            if (this.frame - this.syKeysAt[e.n] < 0.025 * SR) break;
            this.sy.keys.noteOff(e.n); this.keysNotes.delete(e.n);
            break;
          }
          // an off arriving just after a re-strike of the same note belongs to the old note
          if (v && v.onAt != null && this.frame - v.onAt < 0.025 * SR) break;
          if (v && v.active) v.release(v instanceof SampleVoice ? 200 : undefined);
          this.keysNotes.delete(nk);
        }
        break;
      }
      case 'drums': {
        const spacing = (this.frame - this.lastKick) / SR;
        if (e.p === 'K' && (this.voices.kit !== 'punch' || this.mix.drums.vol > 0)) {
          this.duck();
          this.kickDuck = Math.min(1, Math.max(this.kickDuck, e.v || 0.8));
          // On close doubles recover the low band between strokes. Keep
          // the original 45 ms decay on isolated hits and other kits.
          if (this.voices.kit === 'punch') {
            this.punchRel = Math.exp(-1 / (SR * clamp(spacing * .24, .014, .045)));
            this.lastKick = this.frame;
          }
        }
        const kit = this.kit;
        const rk = this.kits[this.voices.kit];
        if (rk && this.playKitHit(rk, e, spacing)) break;
        if (this.dmOn && !this.voices.drumsSample) { this.dm.hit(e.p, e.v, e.side); break; }
        if (e.p === 'H' || e.p === 'P') for (const d of this.drumVoices) if (d.active && d.p === 'O') d.chokeNow();
        const zone = this.voices.drumsSample ? this.pickZone('drums', GM_DRUMS[e.p] ?? 36, e.v) : null;
        if (zone) {
          if (e.p === 'H' || e.p === 'P') for (const s of this.sampleVoices) if (s.active && s.target === 'drums' && s.n === GM_DRUMS.O) s.kill(12);
          const v = this.alloc(this.sampleVoices); v.start(zone, zone.root, e.v); v.n = GM_DRUMS[e.p]; v.pan = DRUM_PAN[e.p] || 0; v.target = 'drums';
          break;
        }
        // limit stacking of the same piece
        let same = 0, oldest = null;
        for (const d of this.drumVoices) if (d.active && d.p === e.p) { same++; if (!oldest || d.t > oldest.t) oldest = d; }
        // a re-struck head stops its previous vibration; cymbals can overlap a little
        if (same >= ('RBC'.includes(e.p) ? 2 : 1) && oldest) oldest.chokeNow();
        const v = this.alloc(this.drumVoices);
        if (e.p === 'C') this.crashSide = e.side != null ? e.side : (this.crashSide ^ 1);
        v.start(e.p, e.v, kit, rng, e.p === 'C' ? this.crashSide : 0);
        break;
      }
      case 'synth': {
        // the string section as the fifth player (beside a piano or an organ): recorded, bowed as the note names
        const sr = this.insts[this.voices.synth];
        if (sr) {
          const nk = e.art === 'spic' || e.art === 'pizz' ? e.art + e.n : e.n, sn = this.synNotes;
          if (e.k === 'on') {
            const old = sn.get(nk); if (old && old.active) old.release(250);
            const v = this.playInst(sr, e.n, e.v, { art: e.art, atk: e.atk, sk: e.sk, lv: e.lv, gain: e.g });
            if (v) { v.target = 'sy'; v.onAt = this.frame; v.heldKey = nk; }
            sn.set(nk, v);
          } else if (e.k === 'off') {
            if (e.n === -1) { for (const v of sn.values()) if (v && v.active) v.release(); sn.clear(); break; }
            const v = sn.get(nk);
            if (v && v.onAt != null && this.frame - v.onAt < 0.05 * SR) break;
            if (v && v.active) v.release();
            sn.delete(nk);
          }
          break;
        }
        if (!this.syOn.synth) break;
        const P = this.sy.synth;
        if (e.k === 'on') P.noteOn(e.n, e.v, { slide: !!e.slide, accent: !!e.acc });
        else if (e.k === 'off') { if (e.n === -1) P.releaseAll(); else P.noteOff(e.n); }
        else if (e.k === 'bend') P.bend(e.semi || 0);
        break;
      }
      case 'click': {
        if (e.voice && this.playClick(e)) break;
        const v = this.alloc(this.clicks);
        v.start(!!e.accent, e.v ?? 0.8);
        break;
      }
    }
  }

  renderClicks(a, b) {
    const bus = this.bus;
    for (const c of this.clicks) if (c.active) c.render(bus.click, a, b);
    for (const c of this.clickKit) if (c.active) c.render(bus.cL, bus.cR, a, b);
  }

  renderVoices(a, b) {
    const bus = this.bus, rng = this.rng;
    if (this.wires) {
      if (this.wires.gtr.active) this.wires.gtr.render(bus, a, b);
      if (this.wires.gtr2.active) this.wires.gtr2.render(bus, a, b);
    }
    for (const s of this.strings) if (s.active) s.render(bus[s.target] || bus.gtr, a, b, rng);
    for (const d of this.drumVoices) if (d.active) d.render(bus.drL, bus.drR, a, b, rng);
    for (const s of this.pianoVoices) if (s.active) s.render(bus.kL, bus.kR, a, b, rng);
    const sb = this.syBuf, S = this.sy;
    if (S) { S.keys.render(sb.kL, sb.kR, a, b); S.bass.render(sb.bL, sb.bR, a, b); S.synth.render(sb.sL, sb.sR, a, b); this.dm.render(bus.drL, bus.drR, a, b); }
    for (const s of this.sampleVoices) if (s.active) {
      if (s.target === 'drums') s.render(bus.sL, bus.sR, a, b);
      else if (s.target === 'keys') s.render(bus.kL, bus.kR, a, b);
      else if (s.target === 'bass') s.render(bus.sbL, bus.sbR, a, b);
      else if (s.mono) s.render(bus[s.target], bus[s.target], a, b);
      else s.render(bus.sgL, bus.sgR, a, b);
    }

    for (const q of this.squeaks) if (q.active) q.render(q.target === 'gtr2' ? bus.gtr2 : bus.gtr, a, b, rng);
    for (const c of this.chunks) if (c.active) {
      if (c.rec) c.render(bus.igL, bus.igR, a, b, rng);
      else { const gb = c.target === 'gtr2' ? bus.gtr2 : bus.gtr; c.render(gb, gb, a, b, rng); }
    }
    for (const k of this.kitVoices) if (k.active) k.render(bus.sL, bus.sR, a, b);
    for (const v of this.instVoices) if (v.active) {
      if (v.target === 'keys') v.render(bus.kL, bus.kR, a, b);
      else if (v.target === 'sy') { v.render(sb.sL, sb.sR, a, b); this.syRec = true; }
      else if (v.target === 'bass') v.render(bus.bass, bus.bass, a, b);
      else if (v.mono) v.render(bus[v.target], bus[v.target], a, b);
      else v.render(bus.igL, bus.igR, a, b);
    }
  }

  /** Place a guitar bus's (stereo or mono) output at a pan position, with its reverb send. */
  guitarOut(gb, key, trim, pan, stereo, captured = false) {
    const n = gb.outL.length, ch = this.mix.gtr, d = this.gDyn[key];
    // Keep the written voices distinct. A single answer has to read
    // in either ear. Return to the full spread on the next rhythm pick.
    if (d.role === 'reply') {
      pan = clamp((ch.pan || 0) + .19, -1, 1);
      trim += this.voices.gtr === 'heavy' ? 6 : 3;
    } else if (d.role === 'harmony') pan *= .72;
    const vol = this.smooth(SK[key].v, ch.vol * dbToGain(trim)) * (key === 'gtr2' ? 1 : this.rhythmGain);
    const p = this.smooth(SK[key].p, pan);
    const rs = ch.rev || 0;
    const L = gb.outL, R = gb.outR;
    // heavy guitar v2: the high-gain voice's body and its dynamics, after the amp (see GTR_BODY)
    const gv = this.voices.gtr, body = (captured ? GTR_CAPTURE : GTR_BODY)[gv];
    if (body) {
      // Keep filter history on each amp. Recorded and modelled rigs
      // can now sound together without switching the other one's EQ.
      if (gb.eqFor !== body) {
        gb.eqFor = body;
        gb.bodyL = body.map(b => bq(...b));
        gb.bodyR = body.map(b => bq(...b));
      }
      const fs = gb.bodyL, fsR = stereo ? gb.bodyR : null;
      const dg = this.cur[SK[key].d] = (this.cur[SK[key].d] ?? 1) + (dbToGain(clamp(GTR_DYN[gv] * (d.v - GTR_DYN_REF), GTR_DYN_LO, GTR_DYN_HI)) - (this.cur[SK[key].d] ?? 1)) * 0.3;
      if (fsR) {
        for (let i = 0; i < n; i++) {
          let xL = L[i], xR = R[i];
          for (let k = 0; k < fs.length; k++) { xL = fs[k].run(xL); xR = fsR[k].run(xR); }
          L[i] = xL * dg; R[i] = xR * dg;
        }
      } else {
        for (let i = 0; i < n; i++) { let x = L[i]; for (let k = 0; k < fs.length; k++) x = fs[k].run(x); L[i] = R[i] = x * dg; }
      }
    }
    if (this.replyDrive && key === 'gtr') {
      this.compEq.stereo(L, R, n);
    } else if (!captured && !body && !GTR_HARD[gv] && !GTR_PRE[gv]) {
      gb.cleanEq?.stereo(L, R, n);
    }
    this.tilt[key].stereo(L, R, n);
    // stereo sources are narrowed and steered; mono sources use an equal-power pan
    const w = stereo ? 1 : 0;
    const gl = Math.sqrt(0.5 * (1 - p)) * 1.4142 * vol, gr = Math.sqrt(0.5 * (1 + p)) * 1.4142 * vol;
    for (let i = 0; i < n; i++) {
      const m = (L[i] + R[i]) * 0.5, sd = (L[i] - R[i]) * 0.5 * w;
      const l = (m + sd) * gl, r = (m - sd) * gr;
      this.mL[i] += l; this.mR[i] += r; this.revL[i] += l * rs; this.revR[i] += r * rs;
    }
  }

  /** True when a bus received nothing this block and its effects have rung out. */
  idle(key, b0, b1, b2, b3) {
    let e = 0;
    const sum = (b) => { if (!b || e > 1e-7) return; for (let i = 0; i < b.length; i++) { const x = b[i]; e += x < 0 ? -x : x; if (e > 1e-7) return; } };
    sum(b0); sum(b1); sum(b2); sum(b3);
    if (e > 1e-7) { this.idleCount[key] = 0; return false; }
    return (this.idleCount[key] = (this.idleCount[key] || 0) + 1) > 400; // ~1 s of silence before sleeping
  }

  smooth(key, target) {
    const c = this.cur[key];
    const v = c == null ? target : c + (target - c) * 0.12;
    this.cur[key] = v;
    return v;
  }

  process(inputs, outputs) {
    const out = outputs[0];
    const L = out[0], R = out[1] || out[0];
    const n = L.length;
    const bus = this.bus;
    for (const k in bus) bus[k].fill(0, 0, n);
    for (const k in this.syBuf) this.syBuf[k].fill(0, 0, n);
    this.mL.fill(0, 0, n); this.mR.fill(0, 0, n); this.revL.fill(0, 0, n); this.revR.fill(0, 0, n);
    if (typeof currentFrame === 'number') this.frame = currentFrame; // stay locked to the context clock
    const start = this.frame, end = start + n;
    let pos = 0, tick = 0;
    const q = this.queue;
    // audio-lean v1: after 2 s below -114 dBFS with nothing queued, the engine sleeps until its next event is due
    if (this.asleep) {
      if (this.qi < q.length && q[this.qi].f < end) {
        this.asleep = false; this.quiet = 0; this.cur = {};
        // the room's slow modulation runs on through a sleep, so a reverb after it sounds as it would have
        const F = this.fdn; if (F && F.lfo) for (let k = 0; k < 8; k++) { F.lfo[k] = (F.lfo[k] + F.rate[k] * TAU * (this.slept || 0)) % TAU; F.mod[k] = 6 * Math.sin(F.lfo[k]); }
        this.slept = 0;
      } else {
        for (let o = 0; o < outputs.length; o++) for (let c = 0; c < outputs[o].length; c++) outputs[o][c].fill(0);
        this.monitor = this.targetGain;
        this.rampLeft = 0;
        this.slept = (this.slept || 0) + n;
        this.frame = end;
        if (++this.blocks % 6 === 0) this.port.postMessage({ type: 'pos', frame: this.frame, gr: 1, peak: 0 });
        return true;
      }
    }
    while (this.qi < q.length && q[this.qi].f < end) {
      const e = q[this.qi++];
      const off = Math.max(pos, Math.min(n, e.f - start));
      if (e.inst === 'click') {
        if (off > tick) { this.renderClicks(tick, off); tick = off; }
      } else if (off > pos) { this.renderVoices(pos, off); pos = off; }
      if (e.gen >= this.gen) this.trigger(e);
    }
    if (pos < n) this.renderVoices(pos, n);
    if (tick < n) this.renderClicks(tick, n);
    if (this.qi > 512) { this.queue = q.slice(this.qi); this.qi = 0; }

    // Follow sounding strings, never a scheduled turn. A damp or an
    // interruption releases this dip. A player entrance can ask for a
    // deeper one, but the two gains must not multiply.
    const r = this.rhythm, hold = r && start < r.until;
    let answering = false;
    if (this.gDyn.gtr2.role === 'reply') {
      for (const voice of this.slots.gtr2) {
        if (voice && voice.active) { answering = true; break; }
      }
    }
    if (r || answering || this.rhythmGain < 1) {
      const target = Math.min(hold ? r.target : 1, answering ? .8 : 1);
      const tau = target < this.rhythmGain ? SR * .015 : r ? r.recovery : SR * .09;
      this.rhythmGain += (target - this.rhythmGain) * (1 - Math.exp(-n / tau));
      if (target === 1 && this.rhythmGain > .999) { this.rhythmGain = 1; this.rhythm = null; }
    }
    const mix = this.mix, V = this.voices;
    const add = (src, key, trim, panBase) => {
      const ch = mix[key];
      const vol = this.smooth(key, ch.vol * dbToGain(trim));
      const pan = clamp((ch.pan ?? 0) + (panBase || 0), -1, 1);
      const gl = Math.sqrt(0.5 * (1 - pan)) * 1.4142 * vol, gr = Math.sqrt(0.5 * (1 + pan)) * 1.4142 * vol;
      const rs = ch.rev || 0;
      for (let i = 0; i < n; i++) { const x = src[i]; this.mL[i] += x * gl; this.mR[i] += x * gr; this.revL[i] += x * gl * rs; this.revR[i] += x * gr * rs; }
    };
    const addSt = (sl, sr, key, trim, sk = SK[key]) => {
      const ch = mix[key];
      const vol = this.smooth(sk.st, ch.vol * dbToGain(trim)) * (key === 'gtr' ? this.rhythmGain : 1);
      const bal = this.smooth(sk.bal, ch.pan || 0);
      const vl = vol * Math.min(1, 1 - bal), vr = vol * Math.min(1, 1 + bal);
      const rs = ch.rev || 0;
      for (let i = 0; i < n; i++) { const l = sl[i] * vl, r = sr[i] * vr; this.mL[i] += l; this.mR[i] += r; this.revL[i] += l * rs; this.revR[i] += r * rs; }
    };
    for (const k in this.tilt) this.tilt[k].set(clamp((mix[k === 'gtr2' || k === 'gtrI' || k === 'rhythm' ? 'gtr' : k === 'syb' ? 'bass' : k === 'syk' ? 'keys' : k] || {}).tone || 0, -1, 1));
    const sb = this.syBuf, S = this.sy;

    // guitars: a lone guitar sits a little off-centre; a double-tracked pair spreads wide
    const g2On = !this.idle('g2', bus.gtr2);
    const wide = this.smooth('gtrWide', g2On && this.gDyn.gtr2.role !== 'reply' ? 1 : 0), hard = (GTR_HARD[V.gtr] || 0) * wide; // heavy guitar v3: a high-gain double track is panned hard
    const gTrim = (VOICE_TRIM[V.gtr] || 0) + (V.gtrSample ? 14 : 0);
    const userPan = mix.gtr.pan || 0;
    const pan1 = clamp(userPan - 0.32 - 0.48 * wide - hard, -1, 1);
    const pan2 = clamp(-userPan + 0.8 + hard, -1, 1);
    const amp = this.extAmp && AMPS[V.gtr] && outputs.length > 1 && outputs[1] && outputs[1].length ? outputs[1] : null;
    const leadDrive = this.gDyn.gtr2.role === 'reply' ? this.replyDrive : 0;
    let namTrim = gTrim, secondTrim = gTrim;
    if (amp) {
      // the captured amp lives outside the engine: each guitar's DI leaves on the second output and comes
      // back amped (with its cabinet) one block later on the input; non-NAM dry buses are aligned by 1 block below
      const dv = this.ampDrive || 1, k = this.namIn * dv, s0 = amp[0], s1 = amp[1] || null, gtr = bus.gtr, gtr2 = bus.gtr2;
      const k2 = leadDrive ? this.namIn * leadDrive : k;
      const pre = GTR_PRE[V.gtr];
      if (pre) {
        const c = Math.exp(-TAU * pre[0] / SR), kg = k * pre[1]; let a1 = this.preLp1 || 0, a2 = this.preLp2 || 0;
        for (let i = 0; i < n; i++) { const x = gtr[i]; a1 = x + (a1 - x) * c; s0[i] = (x - pre[2] * a1) * kg; }
        if (s1) for (let i = 0; i < n; i++) { const x = gtr2[i]; a2 = x + (a2 - x) * c; s1[i] = (x - pre[2] * a2) * kg; }
        this.preLp1 = Math.abs(a1) < 1e-20 ? 0 : a1; this.preLp2 = Math.abs(a2) < 1e-20 ? 0 : a2;
      } else {
        for (let i = 0; i < n; i++) s0[i] = gtr[i] * k;
        if (s1) for (let i = 0; i < n; i++) s1[i] = gtr2[i] * k2;
      }
      const trim = VOICE_TRIM['nam_' + V.gtr] ?? gTrim;
      namTrim = trim - 8 * Math.log10(dv) - (this.replyDrive ? 1.5 : 0);
      secondTrim = leadDrive ? trim - 8 * Math.log10(leadDrive) : namTrim;
    } else {
      if (this.namWasOn) {
        this.namAlignL.fill(0); this.namAlignR.fill(0); this.namRevL.fill(0); this.namRevR.fill(0);
        this.namWasOn = false;
      }
      if (!this.idle('g1', bus.gtr)) {
        const st = this.g1.process(bus.gtr, n, this.replyDrive ? .42 : 1);
        this.guitarOut(this.g1, 'gtr', gTrim + (this.replyDrive ? 5 : 0), pan1, st);
      }
      if (g2On) {
        const st = this.g2.process(bus.gtr2, n, leadDrive ? .72 : 1);
        this.guitarOut(this.g2, 'gtr2', gTrim + (leadDrive ? 2 : 0), pan2, st);
      }
    }
    if (this.backingAmp && !this.idle('rhythm', bus.rhythm)) {
      const st = this.backingAmp.process(bus.rhythm, n);
      this.guitarOut(this.backingAmp, 'rhythm', VOICE_TRIM.heavy + 1, userPan*.35, st);
    }
    addSt(bus.sgL, bus.sgR, 'gtr', VOICE_TRIM.sampleGtr);
    // recorded acoustic: its own stereo bus (each take already panned at the voice)
    if (this.symp && (this.symp.live || !this.idle('gi0', bus.igL, bus.igR))) {
      let nv = 0; for (const v of this.instVoices) if (v.active && v.target !== 'keys' && v.target !== 'bass' && !v.mono) nv++;
      this.symp.process(bus.igL, bus.igR, n, nv);
    }
    if (!this.idle('gi', bus.igL, bus.igR)) {
      (V.gtr === 'baritone' ? this.bariEq : V.gtr === 'uke' ? this.ukeEq : this.acEq).stereo(bus.igL, bus.igR, n);
      this.tilt.gtrI.stereo(bus.igL, bus.igR, n);
      addSt(bus.igL, bus.igR, 'gtr', V.gtr === 'nylon' || V.gtr === 'uke' || V.gtr === 'baritone' ? VOICE_TRIM.r_nylon : VOICE_TRIM.r_acoustic, SK.gtrI);
    }

    // bass: string models + synth bass + samples share one chain
    const bb = bus.bass;
    for (let i = 0; i < n; i++) bb[i] += (bus.sbL[i] + bus.sbR[i]) * 0.5;
    const bassUpright = V.bass === 'upright' && !this.insts.upright; // a real double bass has its own body: no modelled one on top
    const bassIdle = this.idle('bass', bb);
    const BR = this.bassRig; // bass rigs v1: the style's rig replaces the one chain every style shared
    if (BR && !bassIdle) for (let i = 0; i < n; i++) { let x = BR.run(bb[i]); if (mix.phoneBass) { const h = this.bassHarm.run(x); x += Math.tanh(h * 6) * 0.12; } bb[i] = x; }
    else for (let i = 0; i < n && !bassIdle; i++) {
      let x = this.bassGrowl.run(this.bassLow.run(this.bassHp.run(bb[i])));
      if (bassUpright) x = this.bassBody.run(x);
      const g = this.bassComp.gain(Math.abs(x));
      x *= g;
      if (V.bass === 'pick') x = Math.tanh(x * 1.6) * 0.75; // the studio pick bass (insts.pick) is a direct recording: it keeps this stage, as a bass amp would add it
      x = this.bassLp.run(x);
      if (mix.phoneBass) { const h = this.bassHarm.run(x); x += Math.tanh(h * 6) * 0.12; }
      bb[i] = x;
    }
    if (!bassIdle) {
      if (V.kit === 'punch' && mix.autoUnmask !== false) {
        // Keep the picked edge. Only the bottom gives way on the downstroke.
        for (let i = 0; i < n; i++) {
          this.kickLow += this.kickPole * (bb[i] - this.kickLow);
          this.kickDuck *= this.punchRel || this.kickDuckRel;
          bb[i] -= .39 * this.kickDuck * this.kickLow;
        }
      } else if (this.kickDuck > 0.001 && mix.autoUnmask !== false) {
        // Low-band-only kick ducking across all kits keeps bass finger/pick articulation intact
        const kdRel = this.kickDuckRel;
        for (let i = 0; i < n; i++) {
          this.kickLow += this.kickPole * (bb[i] - this.kickLow);
          this.kickDuck *= kdRel;
          bb[i] -= 0.28 * this.kickDuck * this.kickLow;
        }
      }
      if (!BR) {
        const b0 = this.bassStudioEq[0], b1 = this.bassStudioEq[1];
        for (let i = 0; i < n; i++) bb[i] = b1.run(b0.run(bb[i]));
      }
      this.tilt.bass.mono(bb, n);
    } else if (V.kit === 'punch') {
      this.kickLow = 0;
      this.kickDuck *= Math.pow(this.punchRel || this.kickDuckRel,n);
    }
    if (!bassIdle) add(bb, 'bass', V.bassSample ? VOICE_TRIM.sampleBass : this.bassBank ? VOICE_TRIM.r_bass + (this.bassBank === 'pick' || this.bassBank === 'lowpick' ? VOICE_TRIM.pick_studio : 0) : VOICE_TRIM[V.bass] || 0, 0);
    // a synth bass: its own effects, then straight to the mix (the bass guitar's chain would dull it); phone bass
    // adds the same harmonics
    if (S && S.bass.busy()) {
      S.bass.fx(sb.bL, sb.bR, n);
      this.tilt.syb.stereo(sb.bL, sb.bR, n);
      if (mix.phoneBass) for (let i = 0; i < n; i++) { const h = Math.tanh(this.syHarm.run((sb.bL[i] + sb.bR[i]) * 0.5) * 6) * 0.12; sb.bL[i] += h; sb.bR[i] += h; }
      addSt(sb.bL, sb.bR, 'bass', VOICE_TRIM.sy_bass, SK.syb);
    }

    // drums: synth kit + sample kit, bus EQ and compression
    const dl = bus.drL, dr = bus.drR;
    const drumIdle = this.idle('drums', dl, dr, bus.sL, bus.sR);
    if (!drumIdle) {
      // a recorded kit carries its own level; synthesized extras (shaker, tambourine…) are matched to it
      const rec = this.kits[V.kit];
      const synthG = rec ? dbToGain((VOICE_TRIM[KITS[V.kit] ? V.kit : 'studio'] || 0) - kitTrim(V.kit, true)) : 1;
      const machine = !rec && this.dmOn;
      for (let i = 0; i < n; i++) { dl[i] = dl[i] * synthG + bus.sL[i]; dr[i] = dr[i] * synthG + bus.sR[i]; }
      this.drumRoom.process(dl, dr, n, (rec ? 0.12 * rec.rev : machine ? 0.06 : 0.42 * (this.kit.room || 1)) * (mix.drums.roomMic ?? 1));
      const smash = mix.drums.smash ?? 0.22;
      for (let i = 0; i < n; i++) {
        let l = dl[i], r = dr[i];
        for (let k = 0; k < 4; k++) { l = this.drumEq[k].run(l); r = this.drumEqR[k].run(r); }
        const pk = Math.max(Math.abs(l), Math.abs(r));
        const g = this.drumComp.gain(pk);
        const gs = this.drumSmash.gain(pk);
        dl[i] = l * (g + gs * smash); dr[i] = r * (g + gs * smash);
      }
    }
    if (!drumIdle) this.tilt.drums.stereo(dl, dr, n);
    const kitRoom = this.kits[V.kit] ? this.kits[V.kit].rev : this.dmOn ? 1 : this.kit.room || 1;
    const drumRev = mix.drums.rev;
    mix.drums.rev = drumRev * kitRoom;
    addSt(dl, dr, 'drums', V.drumsSample ? VOICE_TRIM.sampleDrums : kitTrim(V.kit, !!this.kits[V.kit]));
    mix.drums.rev = drumRev;

    // keys
    if (!this.idle('keys', bus.kL, bus.kR)) {
      const rec = !V.keysSample && this.insts[V.keys];
      // Anchor stereo tremolo to the first key, independent of Play and WAV
      // preroll. Keep time across idle bars, edits and loop boundaries.
      if (V.keys === 'ep' && this.epFrame != null) this.keysFx.ph = (start - this.epFrame) * EP_STEP % 1;
      const voice = sessionPiano(V.keys) ? 'piano' : V.keys;
      this.keysFx.process(bus.kL, bus.kR, n, rec ? REC_KEYS_FX[voice] || 'rec' : voice);
      // Apply studio console keysEq only to synth/non-recorded piano (avoid double-stacking on rpiano/ep/strings)
      if (!rec && voice === 'piano') this.keysEq.stereo(bus.kL, bus.kR, n);
      this.tilt.keys.stereo(bus.kL, bus.kR, n);
      addSt(bus.kL, bus.kR, 'keys', V.keysSample ? VOICE_TRIM.sampleKeys : rec ? VOICE_TRIM[REC_TRIM[voice]] || 0 : VOICE_TRIM[voice] || 0);
    }
    // synth keys (organ, pads, FM and poly keys, or a recorded keyboard's stand-in): their part's own effects
    if (S && S.keys.busy()) {
      S.keys.fx(sb.kL, sb.kR, n);
      this.tilt.syk.stereo(sb.kL, sb.kR, n);
      addSt(sb.kL, sb.kR, 'keys', VOICE_TRIM.sy_keys);
    }
    // the synth player
    if (S && S.synth.busy()) {
      S.synth.fx(sb.sL, sb.sR, n);
      this.tilt.synth.stereo(sb.sL, sb.sR, n);
      addSt(sb.sL, sb.sR, 'synth', VOICE_TRIM.sy_synth);
    } else if (this.syRec) { this.tilt.synth.stereo(sb.sL, sb.sR, n); addSt(sb.sL, sb.sR, 'synth', VOICE_TRIM[REC_TRIM[V.synth]] || 0); }
    this.syRec = false;

    // Exact 128-sample external NAM latency alignment: delay non-NAM dry buses by 1 block ONLY when extAmp loop is active,
    // then sum the returning external NAM guitar channels sample-accurately on top.
    if (amp) {
      this.namWasOn = true;
      for (let i = 0; i < n; i++) {
        const dL = this.namAlignL[i], dR = this.namAlignR[i], rL = this.namRevL[i], rR = this.namRevR[i];
        this.namAlignL[i] = this.mL[i]; this.namAlignR[i] = this.mR[i];
        this.namRevL[i] = this.revL[i]; this.namRevR[i] = this.revR[i];
        this.mL[i] = dL; this.mR[i] = dR; this.revL[i] = rL; this.revR[i] = rR;
      }
      if (inputs && inputs.length >= 3) {
        const ret1 = inputs[0] && inputs[0].length ? inputs[0] : null;
        const ret2 = inputs[2] && inputs[2].length ? inputs[2] : null;
        const r1L = ret1 ? ret1[0] : null, r1R = ret1 && ret1[1] ? ret1[1] : r1L, st1 = !!(ret1 && ret1[1]);
        const r2L = ret2 ? ret2[0] : null, r2R = ret2 && ret2[1] ? ret2[1] : r2L, st2 = !!(ret2 && ret2[1]);
        if (r1L && !this.idle('n1', r1L, st1 ? r1R : null, bus.gtr)) { this.g1.outL.set(r1L); this.g1.outR.set(r1R); this.guitarOut(this.g1, 'gtr', namTrim, pan1, st1, true); }
        if (r2L && !this.idle('n2', r2L, st2 ? r2R : null, bus.gtr2)) { this.g2.outL.set(r2L); this.g2.outR.set(r2R); this.guitarOut(this.g2, 'gtr2', secondTrim, pan2, st2, true); }
      } else {
        const ret = inputs && inputs[0] && inputs[0].length ? inputs[0] : null;
        const r0 = ret ? ret[0] : null, r1 = ret ? ret[1] || null : null;
        if (r0 && !this.idle('n1', r0, bus.gtr)) { this.g1.outL.set(r0); this.g1.outR.set(r0); this.guitarOut(this.g1, 'gtr', namTrim, pan1, false, true); }
        if (r1 && !this.idle('n2', r1, bus.gtr2)) { this.g2.outL.set(r1); this.g2.outR.set(r1); this.guitarOut(this.g2, 'gtr2', secondTrim, pan2, false, true); }
      }
    }

    // Step 1: 2-band dynamic soloist unmasking pocket (bit-transparent bypass when idle)
    const _sCoeff = this.soloTarget > this.soloEnv ? this.soloAtt : this.soloRel;
    this.soloEnv = _sCoeff * this.soloEnv + (1 - _sCoeff) * this.soloTarget;
    this.soloTarget *= 0.94;
    if (this.soloEnv > 0.01) {
      const cutLo = -2.6 * this.soloEnv, cutHi = -3.2 * this.soloEnv;
      if (Math.abs(cutHi - this.soloLastDb) > 0.08) {
        this.soloLastDb = cutHi;
        this.soloPocketL[0].set('peak', 320, 1.2, cutLo); this.soloPocketL[1].set('peak', 2200, 1.4, cutHi);
        this.soloPocketR[0].set('peak', 320, 1.2, cutLo); this.soloPocketR[1].set('peak', 2200, 1.4, cutHi);
      }
      for (let i = 0; i < n; i++) {
        this.mL[i] = this.soloPocketL[1].run(this.soloPocketL[0].run(this.mL[i]));
        this.mR[i] = this.soloPocketR[1].run(this.soloPocketR[0].run(this.mR[i]));
      }
    }
    // Step 1: Studio Bleed Matrix (subtle 2 ms delayed HPF post-fader drum/keys/post-amp guitar cross-bleed into shared room)
    if (this.bleedAmt > 0.001 && mix.room > 0.01) {
      const ba = this.bleedAmt * 0.42, bLen = this.bleedLen;
      const dG = mix.drums.vol > 0 ? mix.drums.vol * 0.65 : 0;
      const kG = mix.keys.vol > 0 ? mix.keys.vol * 0.20 : 0;
      const g1G = mix.gtr.vol > 0 && this.g1 && this.g1.outL && (this.idleCount.g1 === 0 || this.idleCount.n1 === 0) ? mix.gtr.vol * 0.22 : 0;
      const g2G = mix.gtr2.vol > 0 && this.g2 && this.g2.outL && (this.idleCount.g2 === 0 || this.idleCount.n2 === 0) ? mix.gtr2.vol * 0.22 : 0;
      let bi = this.bleedIdx;
      for (let i = 0; i < n; i++) {
        const dL = this.bleedL[bi], dR = this.bleedR[bi];
        const gl = g1G ? this.g1.outL[i] * g1G : 0;
        const gr = g2G ? this.g2.outR[i] * g2G : gl * 0.6;
        this.bleedL[bi] = this.bleedHpL.run(bus.drL[i] * dG + bus.kL[i] * kG + gl);
        this.bleedR[bi] = this.bleedHpR.run(bus.drR[i] * dG + bus.kR[i] * kG + gr);
        this.revL[i] += (dL * 0.75 + dR * 0.25) * ba;
        this.revR[i] += (dR * 0.75 + dL * 0.25) * ba;
        bi = (bi + 1) % bLen;
      }
      this.bleedIdx = bi;
    }

    // room
    this.wL.fill(0, 0, n); this.wR.fill(0, 0, n);
    // quality v5 (studio sound): a recorded room or hall (studio-room.js). The send leaves on the third output, raw (the
    // convolver holds the amount's level and decay), and the room comes back on the second input one block later; the
    // engine's own room rings out what it already holds, so a switch either way never cuts a tail
    const ext = this.extRev && this.extRev.includes(this.fdn.type) && outputs.length > 2 && outputs[2] && outputs[2].length ? outputs[2] : null;
    const fdnWet = typeof roomWet === 'function' ? roomWet(mix.room, this.fdn.type) : (0.45 + mix.room * 0.8);
    if (ext) {
      ext[0].set(this.revL.subarray(0, n)); if (ext[1]) ext[1].set(this.revR.subarray(0, n));
      if (this.fdnTail > 0) { this.fdnTail -= n; this.zL.fill(0, 0, n); this.fdn.process(this.zL, this.zL, this.wL, this.wR, n, fdnWet); }
    } else {
      this.fdn.process(this.revL, this.revR, this.wL, this.wR, n, fdnWet);
      this.fdnTail = 4 * SR;
    }
    const ret = inputs && inputs[1] && inputs[1].length ? inputs[1] : null;
    if (ret) { const r0 = ret[0], r1 = ret[1] || ret[0]; for (let i = 0; i < n; i++) { this.wL[i] += r0[i]; this.wR[i] += r1[i]; } }
    // Subtle LiveRoomER only on algorithmic 'room' (avoid double/triple-stacking on plate, hall, or real-room IRs)
    if (!ext && this.fdn.type === 'room' && mix.room > 0.01) this.liveEr.process(this.wL, this.wR, n, 0.10 * clamp(mix.room, 0, 1), this.revL, this.revR);
    for (let i = 0; i < n; i++) { this.mL[i] += this.wL[i]; this.mR[i] += this.wR[i]; }



    // master: 110 Hz sidechain-HPF glue, tone tilt, >260 Hz M/S studio air bloom, warm 15 IPS tape + DC block, limiter
    this.busComp.process(this.mL, this.mR, n, mix.glue ?? 1);
    const tilt = mix.tone || 0;
    if (tilt !== this.tiltSet) { this.tiltSet = tilt; for (const ch of [this.tiltL, this.tiltR]) { ch[0].set('low', 220, 0.7, -tilt * 3); ch[1].set('high', 3500, 0.7, tilt * 3); } }
    const mg = this.smooth('master', mix.master), msC = this.msC, msAir = mix.room > 0.01 ? 0.16 : 0;
    let msLp = this.msLp;
    for (let i = 0; i < n; i++) {
      let l = this.mL[i] * mg, r = this.mR[i] * mg;
      if (tilt) { l = this.tiltL[1].run(this.tiltL[0].run(l)); r = this.tiltR[1].run(this.tiltR[0].run(r)); }
      // Phase-safe >260 Hz Mid/Side air bloom (preserves 100% mono low-end punch and dry hard-pan isolation)
      const mid = 0.5 * (l + r), sd = 0.5 * (l - r);
      msLp += msC * (sd - msLp);
      const sdOut = msAir ? sd + (sd - msLp) * msAir : sd;
      const sl = sat(mid + sdOut), sr = sat(mid - sdOut);
      // DC blocker post-tape (removes any offset from asymmetric 2nd harmonic)
      const dl = sl - this.dcXL + 0.9995 * this.dcYL; this.dcXL = sl; this.dcYL = dl;
      const dr = sr - this.dcXR + 0.9995 * this.dcYR; this.dcXR = sr; this.dcYR = dr;
      this.mL[i] = dl; this.mR[i] = dr;
    }
    this.msLp = Math.abs(msLp) < 1e-20 ? 0 : msLp;
    // Dry tick (including recorded kit lanes) skips glue, tilt and music drive.
    // Reuse the spent mono click buffer for the per-sample monitor envelope.
    const cv = this.smooth('click', mix.click.vol) * 1.6;
    for (let i = 0; i < n; i++) {
      if (this.rampLeft) {
        this.monitor += (this.targetGain - this.monitor) / this.rampLeft;
        if (!--this.rampLeft) this.monitor = this.targetGain;
      }
      const boost = Math.max(1, this.monitor);
      this.mL[i] = (this.mL[i] + sat((bus.click[i] + bus.cL[i]) * cv)) * boost;
      this.mR[i] = (this.mR[i] + sat((bus.click[i] + bus.cR[i]) * cv)) * boost;
      bus.click[i] = Math.min(1, this.monitor);
    }
    this.limiter.process(this.mL, this.mR, n);
    // Sleep uses this block's peak. The UI holds both channels and the lowest
    // limiter gain over the entire six-block reporting interval.
    let pq = 0;
    for (let i = 0; i < n; i++) {
      const l = this.mL[i], r = this.mR[i];
      L[i] = l === l ? l : 0;
      if (R !== L) R[i] = r === r ? r : 0;
      const a = Math.abs(L[i]), b = Math.abs(R[i]);
      if (a > pq) pq = a;
      if (b > pq) pq = b;
      // Meter and sleep follow the signal even during a long monitor mute.
      L[i] *= bus.click[i];
      if (R !== L) R[i] *= bus.click[i];
    }
    this.peak = Math.max(this.peak || 0, pq);
    this.frame = end;
    if (++this.blocks % 6 === 0) {
      this.port.postMessage({ type: 'pos', frame: this.frame, gr: this.limiter.minG, peak: this.peak });
      this.peak = 0;
      this.limiter.minG = 1;
    }
    // audio-lean v1: count silent blocks (output and queue); asleep, a block costs a fill and a compare
    if (pq < 2e-6 && !(this.qi < this.queue.length)) { this.quiet = (this.quiet || 0) + n; if (this.quiet > SR * 2) this.asleep = true; } else this.quiet = 0;
    return true;
  }
}

if (typeof registerProcessor !== 'undefined') registerProcessor('band-engine', BandProcessor);
if (typeof module !== 'undefined') module.exports = { BandProcessor };
if (typeof globalThis !== 'undefined') globalThis.__BandProcessor = BandProcessor;

return globalThis.__BandProcessor;
};

window.__ENGINE_SRC = (() => {
  const f = String(window.__makeBandProcessor),
    a = f.indexOf("{") + 1,
    b = f.lastIndexOf("return globalThis.__BandProcessor");
  return f.slice(a, b);
})();

window.IntervalRoomDSP = { forRate: (sr) => { window.__makeBandProcessor(sr); return globalThis.__RoomDSP; } };
