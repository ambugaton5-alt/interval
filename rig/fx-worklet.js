/* Interval · Neural-DSP-class Rig & FX Worklet (rig v2.1, Dec 2026).
 * Dual-environment: registers as an AudioWorkletProcessor ('interval-rig-fx') in browsers
 * and exports RigDSP via module.exports in Node for golden DSP verification tests.
 *
 * Pre-amp chain:  Hysteresis Noise Gate -> Optical/VCA Parallel Comp -> Tube-Screamer/Klon Boost -> Auto-Wah/Phaser
 * Parallel Bass:  3-band Parallax crossover (Clean Compressed Sub <200 Hz, Tube Mid, Clank High)
 * Post-amp chain: Reactive Power-Amp Thump/Sag + Gain-Neutral Speaker Cab Voicing -> 9-Band Studio Graphic EQ ->
 *                 Cubic-Hermite Stereo BBD Chorus/Doubler -> Tempo-Synced Ducked Ping-Pong Delay ->
 *                 Pre-Delayed Modulated 8-Line Hadamard Plate Tail
 */
(function (root) {
  'use strict';

  const TAU = Math.PI * 2;
  const EQ9_FREQS = [63, 125, 250, 500, 1000, 2000, 4000, 8000, 16000];
  const dbToLin = (db) => Math.pow(10, db / 20);
  const linToDb = (x) => 20 * Math.log10(Math.max(1e-7, x));
  const clamp = (x, a, b) => (x < a ? a : x > b ? b : x);

  // 1st-Order Antiderivative Antialiasing (ADAA1) for tanh waveshaping (Parker et al., DAFx)
  // Overflow-safe exact antiderivative F1(x) = ln(cosh(x)) = |x| + ln(1 + exp(-2|x|)) - ln(2)
  const LN2 = Math.LN2;
  function tanhF1(x) {
    const ax = x < 0 ? -x : x;
    return ax + Math.log(1 + Math.exp(-2 * ax)) - LN2;
  }
  class ADAATanh {
    constructor() { this.x1 = 0; this.F1_1 = 0; }
    tick(x, asym = 0) {
      const xd = x + asym * x * x * 0.25;
      const f1 = tanhF1(xd);
      const dx = xd - this.x1;
      const y = (dx > 1e-5 || dx < -1e-5) ? (f1 - this.F1_1) / dx : Math.tanh(0.5 * (xd + this.x1));
      this.x1 = xd;
      this.F1_1 = f1;
      return y;
    }
  }

  // 18 Hz 1st-order DC blocker (keeps asymmetric tube/diode stages centered at 0 V into NAM)
  class DcBlock {
    constructor(sr, hz = 18) {
      this.r = Math.exp(-TAU * hz / sr);
      this.x1 = 0;
      this.y1 = 0;
    }
    tick(x) {
      const y = x - this.x1 + this.r * this.y1;
      this.x1 = x;
      this.y1 = y;
      return y;
    }
  }

  class Biquad {
    constructor() {
      this.b0 = 1; this.b1 = 0; this.b2 = 0;
      this.a1 = 0; this.a2 = 0;
      this.z1 = 0; this.z2 = 0;
    }
    reset() { this.z1 = 0; this.z2 = 0; }
    set(type, freq, sr, q = 0.7071, gainDb = 0) {
      const f = clamp(freq, 15, sr * 0.47);
      const w0 = TAU * f / sr;
      const c = Math.cos(w0), s = Math.sin(w0);
      const A = Math.pow(10, gainDb / 40);
      const alpha = s / (2 * Math.max(0.1, q));
      let b0 = 1, b1 = 0, b2 = 0, a0 = 1, a1 = 0, a2 = 0;
      if (type === 'lp') {
        b0 = (1 - c) / 2; b1 = 1 - c; b2 = (1 - c) / 2;
        a0 = 1 + alpha; a1 = -2 * c; a2 = 1 - alpha;
      } else if (type === 'hp') {
        b0 = (1 + c) / 2; b1 = -(1 + c); b2 = (1 + c) / 2;
        a0 = 1 + alpha; a1 = -2 * c; a2 = 1 - alpha;
      } else if (type === 'bp') {
        b0 = alpha; b1 = 0; b2 = -alpha;
        a0 = 1 + alpha; a1 = -2 * c; a2 = 1 - alpha;
      } else if (type === 'peak') {
        b0 = 1 + alpha * A; b1 = -2 * c; b2 = 1 - alpha * A;
        a0 = 1 + alpha / A; a1 = -2 * c; a2 = 1 - alpha / A;
      } else if (type === 'ls') {
        const sq = 2 * Math.sqrt(A) * alpha;
        b0 = A * ((A + 1) - (A - 1) * c + sq);
        b1 = 2 * A * ((A - 1) - (A + 1) * c);
        b2 = A * ((A + 1) - (A - 1) * c - sq);
        a0 = (A + 1) + (A - 1) * c + sq;
        a1 = -2 * ((A - 1) + (A + 1) * c);
        a2 = (A + 1) + (A - 1) * c - sq;
      } else if (type === 'hs') {
        const sq = 2 * Math.sqrt(A) * alpha;
        b0 = A * ((A + 1) + (A - 1) * c + sq);
        b1 = -2 * A * ((A - 1) + (A + 1) * c);
        b2 = A * ((A + 1) + (A - 1) * c - sq);
        a0 = (A + 1) - (A - 1) * c + sq;
        a1 = 2 * ((A - 1) - (A + 1) * c);
        a2 = (A + 1) - (A - 1) * c - sq;
      }
      this.b0 = b0 / a0; this.b1 = b1 / a0; this.b2 = b2 / a0;
      this.a1 = a1 / a0; this.a2 = a2 / a0;
    }
    tick(x) {
      const y = this.b0 * x + this.z1;
      this.z1 = this.b1 * x - this.a1 * y + this.z2;
      this.z2 = this.b2 * x - this.a2 * y;
      return y;
    }
  }

  // Asymmetric diode / tube soft clipper (even + odd harmonics, continuous C1 derivative)
  function asymClip(x, asym = 0.2) {
    const shifted = x + asym * 0.25 * x * x;
    return Math.tanh(shifted) / Math.max(0.5, 1 + 0.15 * Math.abs(asym));
  }

  // Intelligent Hysteresis Noise Gate (pre-amp)
  class HysteresisGate {
    constructor(sr) {
      this.sr = sr;
      this.scHpf = new Biquad();
      this.env = 0;
      this.gain = 0;
      this.open = false;
      this.holdLeft = 0;
      this.configure({ on: false, openDb: -54, closeDb: -62, attackMs: 0.4, holdMs: 25, releaseMs: 80, hpfHz: 120 });
    }
    configure(c) {
      this.on = !!(c && c.on);
      this.openLin = dbToLin(c.openDb != null ? c.openDb : -54);
      this.closeLin = dbToLin(c.closeDb != null ? c.closeDb : -62);
      this.att = Math.exp(-1 / (Math.max(0.1, c.attackMs || 0.4) * 0.001 * this.sr));
      this.rel = Math.exp(-1 / (Math.max(5, c.releaseMs || 80) * 0.001 * this.sr));
      this.holdSamples = Math.round(Math.max(0, c.holdMs || 25) * 0.001 * this.sr);
      this.scHpf.set('hp', c.hpfHz || 120, this.sr, 0.7071);
      this.envAtt = Math.exp(-1 / (0.0015 * this.sr));
      this.envRel = Math.exp(-1 / (0.035 * this.sr));
    }
    tick(x) {
      if (!this.on) return x;
      const sc = Math.abs(this.scHpf.tick(x));
      this.env = sc > this.env ? this.envAtt * this.env + (1 - this.envAtt) * sc : this.envRel * this.env + (1 - this.envRel) * sc;
      if (this.env >= this.openLin) {
        this.open = true;
        this.holdLeft = this.holdSamples;
      } else if (this.open) {
        if (this.holdLeft > 0) this.holdLeft--;
        else if (this.env < this.closeLin) this.open = false;
      }
      const target = this.open ? 1.0 : 0.0;
      const coef = target > this.gain ? this.att : this.rel;
      this.gain = coef * this.gain + (1 - coef) * target;
      return x * this.gain;
    }
  }

  // Studio Optical/VCA Parallel Compressor
  // Full-rate envelope detector (exact ms attack/release) + zipper-free smoothed gain computer
  class StudioComp {
    constructor(sr) {
      this.sr = sr;
      this.envLin = 0;
      this.cnt = 0;
      this.grLin = 1;
      this.grTarget = 1;
      this.grSlew = 1 - Math.exp(-1 / (0.0004 * sr));
      this.configure({ on: false, threshDb: -18, ratio: 3.5, attackMs: 6, releaseMs: 80, mix: 0.5, makeupDb: 2.0 });
    }
    configure(c) {
      this.on = !!(c && c.on);
      this.thresh = c.threshDb != null ? c.threshDb : -18;
      this.ratio = Math.max(1, c.ratio || 3.5);
      this.att = Math.exp(-1 / (Math.max(0.5, c.attackMs || 6) * 0.001 * this.sr));
      this.rel = Math.exp(-1 / (Math.max(10, c.releaseMs || 80) * 0.001 * this.sr));
      this.mix = clamp(c.mix != null ? c.mix : 0.5, 0, 1);
      this.makeup = dbToLin(c.makeupDb || 0);
      this.knee = 6.0;
      this.kneeLoLin = dbToLin(this.thresh - this.knee * 0.5);
      this.grTarget = this.makeup;
      if (this.envLin < 1e-7) this.grLin = this.makeup;
    }
    tick(x) {
      if (!this.on || this.mix <= 0) return x;
      const ax = x < 0 ? -x : x;
      // Full-rate envelope follower so attack/release milliseconds are exact
      const c = ax > this.envLin ? this.att : this.rel;
      this.envLin = c * this.envLin + (1 - c) * ax;
      if ((this.cnt++ & 3) === 0) {
        if (this.envLin <= this.kneeLoLin) {
          this.grTarget = this.makeup;
        } else {
          const inDb = linToDb(this.envLin);
          const over = inDb - this.thresh;
          let grDb = 0;
          if (over > this.knee * 0.5) {
            grDb = over * (1 - 1 / this.ratio);
          } else {
            const t = over + this.knee * 0.5;
            grDb = (1 - 1 / this.ratio) * (t * t) / (2 * this.knee);
          }
          this.grTarget = dbToLin(-grDb) * this.makeup;
        }
      }
      // Smooth gain element per sample (eliminates stairstep zipper sidebands)
      this.grLin += (this.grTarget - this.grLin) * this.grSlew;
      const wet = x * this.grLin;
      return x * (1 - this.mix) + wet * this.mix;
    }
  }

  // Tube-Screamer / Klon-style Pre-Amp Overdrive Boost (ADAA1 + DC block into NAM)
  class TubeBoost {
    constructor(sr) {
      this.sr = sr;
      this.hpf = new Biquad();
      this.mid = new Biquad();
      this.tone = new Biquad();
      this.shaper = new ADAATanh();
      this.dc = new DcBlock(sr, 18);
      this.configure({ on: false, hpfHz: 240, midHz: 720, midDb: 3.5, gain: 2.0, toneHz: 4200, asym: 0.22, mix: 0.8 });
    }
    configure(c) {
      this.on = !!(c && c.on);
      this.gain = Math.max(0.5, c.gain || 2.0);
      this.asym = clamp(c.asym != null ? c.asym : 0.22, -0.6, 0.6);
      this.mix = clamp(c.mix != null ? c.mix : 0.8, 0, 1);
      this.hpf.set('hp', c.hpfHz || 240, this.sr, 0.7071);
      this.mid.set('peak', c.midHz || 720, this.sr, 1.15, c.midDb || 3.5);
      this.tone.set('lp', c.toneHz || 4200, this.sr, 0.7071);
    }
    tick(x) {
      if (!this.on || this.mix <= 0) return x;
      const tight = this.mid.tick(this.hpf.tick(x));
      const shaped = this.dc.tick(this.shaper.tick(tight * this.gain, this.asym));
      const clipped = this.tone.tick(shaped) / Math.sqrt(Math.max(1, this.gain * 0.65));
      return x * (1 - this.mix) + clipped * this.mix;
    }
  }

  // Pre-Amp Modulation Pedal: 6-Stage Analog Optical Phaser & Envelope Auto-Wah
  class ModPedal {
    constructor(sr) {
      this.sr = sr;
      this.z = new Float64Array(6);
      this.fbState = 0;
      this.lfo = 0;
      this.apA = 0;
      this.cnt = 0;
      // Auto-wah SVF & envelope follower
      this.env = 0;
      this.envAtt = Math.exp(-1 / (0.008 * sr));
      this.envRel = Math.exp(-1 / (0.14 * sr));
      this.ic1 = 0; this.ic2 = 0;
      this.a1 = 0; this.a2 = 0; this.a3 = 0; this.k = 0.8;
      this.configure({ on: false, kind: 'phaser', depth: 0, rateHz: 0.4, res: 1.5 });
    }
    configure(c) {
      const cfg = c || {};
      this.on = !!cfg.on;
      this.kind = cfg.kind === 'autowah' ? 'autowah' : 'phaser';
      this.depth = clamp(cfg.depth != null ? cfg.depth : 0.4, 0, 1);
      this.rateHz = clamp(cfg.rateHz || 0.4, 0.05, 6.0);
      this.res = clamp(cfg.res != null ? cfg.res : 1.5, 0.5, 5.0);
      this.fbAmt = clamp(0.18 + (this.res - 0.5) * 0.14, 0.1, 0.62);
      this.k = 1 / clamp(this.res * 0.9, 0.6, 4.0);
    }
    tick(x) {
      if (!this.on || this.depth <= 0.001) return x;
      if (this.kind === 'autowah') {
        const ax = x < 0 ? -x : x;
        this.env = ax > this.env ? this.envAtt * this.env + (1 - this.envAtt) * ax : this.envRel * this.env + (1 - this.envRel) * ax;
        if ((this.cnt++ & 7) === 0) {
          const sweep = clamp(this.env * 5.5 * this.depth, 0, 1);
          const fc = clamp(320 * Math.pow(9.5, sweep), 180, this.sr * 0.4);
          const g = Math.tan(Math.PI * fc / this.sr);
          this.a1 = 1 / (1 + g * (g + this.k));
          this.a2 = g * this.a1;
          this.a3 = g * this.a2;
        }
        const v3 = x - this.ic2;
        const v1 = this.a1 * this.ic1 + this.a2 * v3;
        const v2 = this.ic2 + this.a2 * this.ic1 + this.a3 * v3;
        this.ic1 = 2 * v1 - this.ic1;
        this.ic2 = 2 * v2 - this.ic2;
        const wah = v1 * 0.85 + v2 * 0.35;
        const m = this.depth * 0.72;
        return x * (1 - m * 0.5) + wah * m;
      }
      // 6-stage analog optical phaser (unity-loudness sweep between 220 Hz and 2.5 kHz)
      if ((this.cnt++ & 7) === 0) {
        this.lfo += TAU * this.rateHz * 8 / this.sr;
        if (this.lfo > TAU) this.lfo -= TAU;
        const s = 0.5 + 0.5 * Math.sin(this.lfo);
        const fc = 220 * Math.pow(11.5, s * (0.35 + 0.65 * this.depth));
        const t = Math.tan(Math.PI * fc / this.sr);
        this.apA = (t - 1) / (t + 1);
      }
      let y = x + this.fbState * this.fbAmt;
      const a = this.apA, z = this.z;
      for (let k = 0; k < 6; k++) {
        const o = a * y + z[k];
        z[k] = y - a * o;
        y = o;
      }
      this.fbState = y;
      const mix = this.depth * 0.52;
      return x * (1 - mix * 0.38) + y * mix;
    }
  }

  // Neural-DSP Parallax-Style 3-Band Parallel Bass Processor
  class ParallaxBass {
    constructor(sr) {
      this.sr = sr;
      this.lp1 = new Biquad(); this.lp2 = new Biquad();
      this.hpLow1 = new Biquad(); this.hpLow2 = new Biquad();
      this.lpMid1 = new Biquad(); this.lpMid2 = new Biquad();
      this.hpHi1 = new Biquad(); this.hpHi2 = new Biquad();
      this.subComp = new StudioComp(sr);
      this.midShaper = new ADAATanh();
      this.highShaper = new ADAATanh();
      this.midDc = new DcBlock(sr, 22);
      this.highDc = new DcBlock(sr, 22);
      this.topCabLp = new Biquad();
      this.topCabLp.set('lp', 4400, sr, 0.78);
      this.configure({ on: false, lowCrossHz: 200, highCrossHz: 1800, subCompThreshDb: -18, subCompRatio: 6, subGain: 1.15, midDrive: 2.5, midGain: 0.9, highDrive: 3.0, highGain: 0.75 });
    }
    configure(c) {
      this.on = !!(c && c.on);
      const lo = clamp(c.lowCrossHz || 200, 80, 400);
      const hi = clamp(c.highCrossHz || 1800, 800, 4000);
      this.lp1.set('lp', lo, this.sr, 0.7071); this.lp2.set('lp', lo, this.sr, 0.7071);
      this.hpLow1.set('hp', lo, this.sr, 0.7071); this.hpLow2.set('hp', lo, this.sr, 0.7071);
      this.lpMid1.set('lp', hi, this.sr, 0.7071); this.lpMid2.set('lp', hi, this.sr, 0.7071);
      this.hpHi1.set('hp', hi, this.sr, 0.7071); this.hpHi2.set('hp', hi, this.sr, 0.7071);
      this.subComp.configure({ on: true, threshDb: c.subCompThreshDb != null ? c.subCompThreshDb : -18, ratio: c.subCompRatio || 6, attackMs: 5, releaseMs: 70, mix: 1.0, makeupDb: 2.5 });
      this.subGain = c.subGain != null ? c.subGain : 1.15;
      this.midDrive = Math.max(0.5, c.midDrive || 2.5);
      this.midGain = c.midGain != null ? c.midGain : 0.9;
      this.highDrive = Math.max(0.5, c.highDrive || 3.0);
      this.highGain = c.highGain != null ? c.highGain : 0.75;
    }
    tick(x) {
      if (!this.on) return x;
      const low = this.lp2.tick(this.lp1.tick(x));
      const rest = this.hpLow2.tick(this.hpLow1.tick(x));
      const mid = this.lpMid2.tick(this.lpMid1.tick(rest));
      const high = this.hpHi2.tick(this.hpHi1.tick(rest));
      const lowOut = this.subComp.tick(low) * this.subGain;
      const midOut = this.midDc.tick(this.midShaper.tick(mid * this.midDrive, 0.24)) / Math.sqrt(this.midDrive) * this.midGain;
      const highOut = this.highDc.tick(this.highShaper.tick(high * this.highDrive, 0.18)) / Math.sqrt(this.highDrive) * this.highGain;
      // Parallax X spec: cabinet low-pass shapes mid + high grit only; compressed sub stays clean & centered
      return lowOut + this.topCabLp.tick(midOut + highOut);
    }
  }

  // Reactive Power-Amp Thump/Sag + Gain-Neutral Physical Speaker Cab Voicing + 9-Band Studio Graphic EQ
  // Each speaker voicing carries a K-weighted trimDb so switching cabinets (or loading legacy user presets)
  // compares pure speaker resonance color without loudness jumps.
  const CAB_VOICINGS = {
    jensen:    { dipHz: 360, dipQ: 1.1,  dipDb: -1.8, midHz: 2550, midQ: 1.25, midDb: 1.6, edgeHz: 5800, edgeQ: 2.3, edgeDb: -2.8, trimDb: -0.7 },
    greenback: { dipHz: 460, dipQ: 1.1,  dipDb: -1.4, midHz: 1850, midQ: 1.25, midDb: 2.4, edgeHz: 3450, edgeQ: 1.6, edgeDb: 1.6,  trimDb: -2.1 },
    v30:       { dipHz: 400, dipQ: 1.15, dipDb: -2.6, midHz: 2450, midQ: 1.35, midDb: 3.0, edgeHz: 3850, edgeQ: 1.7, edgeDb: 2.6,  trimDb: -2.5 },
    svt:       { dipHz: 420, dipQ: 1.2,  dipDb: -1.5, midHz: 220,  midQ: 1.1,  midDb: 1.2, edgeHz: 1550, edgeQ: 1.3, edgeDb: 1.5,  trimDb: -0.6 },
  };
  class PostToneStage {
    constructor(sr) {
      this.sr = sr;
      this.hpf = new Biquad();
      this.lpf = new Biquad();
      this.lpf2 = new Biquad();
      this.thump = new Biquad();
      this.cabDip = new Biquad();
      this.cabMid = new Biquad();
      this.cabEdge = new Biquad();
      this.pres = new Biquad();
      this.eq = EQ9_FREQS.map(() => new Biquad());
      this.sagEnv = 0;
      this.sagAtt = Math.exp(-1 / (0.022 * sr)); // 22 ms attack lets initial pick transient punch through before supply droop
      this.sagRel = Math.exp(-1 / (0.14 * sr));
      this.sagAmt = 0.15;
      this.xfmrDrive = 1.12;
      this.xfmr = new ADAATanh();
      this.cabTrim = 1.0;
      this.configureCab({});
      this.configureEq9([0, 0, 0, 0, 0, 0, 0, 0, 0]);
    }
    configureCab(c) {
      const cfg = c || {};
      const vKey = cfg.voicing === 'svt810' ? 'svt' : (CAB_VOICINGS[cfg.voicing] ? cfg.voicing : 'v30');
      const cv = CAB_VOICINGS[vKey];
      const lpHz = clamp(cfg.lpfHz || 6200, 1800, 12000);
      this.hpf.set('hp', cfg.hpfHz || 80, this.sr, 0.78);
      // 4th-order cascaded speaker rolloff (24 dB/oct): real guitar cone rolloff without fizz
      this.lpf.set('lp', lpHz, this.sr, 0.68);
      this.lpf2.set('lp', Math.min(this.sr * 0.45, lpHz * 1.05), this.sr, 0.94);
      this.thump.set('peak', cfg.thumpHz || 105, this.sr, 1.35, cfg.thumpDb != null ? cfg.thumpDb : 1.5);
      this.cabDip.set('peak', cv.dipHz, this.sr, cv.dipQ, cv.dipDb);
      this.cabMid.set('peak', cv.midHz, this.sr, cv.midQ, cv.midDb);
      this.cabEdge.set('peak', cv.edgeHz, this.sr, cv.edgeQ, cv.edgeDb);
      this.cabTrim = dbToLin(cv.trimDb || 0);
      // Musical vocal-presence bell (3.1 kHz) instead of a 4.2 kHz shelf that amplifies fizzy top end
      this.pres.set('peak', 3100, this.sr, 0.85, cfg.presenceDb != null ? cfg.presenceDb : 1.0);
      this.sagAmt = clamp(cfg.sag != null ? cfg.sag : 0.15, 0, 0.45);
      this.xfmrDrive = clamp(cfg.xfmrDrive != null ? cfg.xfmrDrive : (1.05 + this.sagAmt * 0.65), 1.0, 2.2);
    }
    configureEq9(gains) {
      const g = Array.isArray(gains) ? gains : [];
      for (let i = 0; i < EQ9_FREQS.length; i++) {
        const db = clamp(Number(g[i]) || 0, -12, 12);
        const type = i === 0 ? 'ls' : i === EQ9_FREQS.length - 1 ? 'hs' : 'peak';
        this.eq[i].set(type, EQ9_FREQS[i], this.sr, i === 0 || i === 8 ? 0.7071 : 1.4, db);
      }
    }
    tick(x) {
      // Reactive power-tube supply sag under heavy low-end transients
      const ax = x < 0 ? -x : x;
      this.sagEnv = ax > this.sagEnv ? this.sagAtt * this.sagEnv + (1 - this.sagAtt) * ax : this.sagRel * this.sagEnv + (1 - this.sagRel) * ax;
      const sagGain = 1 / (1 + this.sagAmt * this.sagEnv * 1.35);
      let y = x * sagGain;
      // Output transformer ADAA1 saturation + physical speaker impedance & cone resonances
      y = this.xfmr.tick(y * this.xfmrDrive, 0.06) / this.xfmrDrive;
      y = this.hpf.tick(y);
      y = this.thump.tick(y);
      y = this.cabDip.tick(y);
      y = this.cabMid.tick(y);
      y = this.cabEdge.tick(y);
      y = this.pres.tick(y);
      y = this.lpf2.tick(this.lpf.tick(y)) * this.cabTrim;
      for (let i = 0; i < this.eq.length; i++) y = this.eq[i].tick(y);
      return y;
    }
  }

  // Stereo BBD Chorus / Doubler + Tempo-Synced Ducked Ping-Pong Delay + Pre-Delayed Modulated Plate Tail
  class StereoTimeRack {
    constructor(sr) {
      this.sr = sr;
      this.maxChorus = Math.ceil(0.04 * sr);
      this.chBuf = new Float32Array(this.maxChorus);
      this.chIdx = 0;
      this.lfo = 0;
      this.maxDel = Math.ceil(2.2 * sr);
      this.dL = new Float32Array(this.maxDel);
      this.dR = new Float32Array(this.maxDel);
      this.dIdx = 0;
      this.fbLpL = new Biquad(); this.fbLpR = new Biquad();
      this.fbHpL = new Biquad(); this.fbHpR = new Biquad();
      this.duckEnv = 0;
      this.duckAtt = Math.exp(-1 / (0.006 * sr));
      this.duckRel = Math.exp(-1 / (0.18 * sr));
      // Reverb pre-delay (up to 120 ms) + 180 Hz input HPF so guitar lows never muddy the plate
      this.maxPre = Math.ceil(0.12 * sr) + 4;
      this.preL = new Float32Array(this.maxPre);
      this.preR = new Float32Array(this.maxPre);
      this.preIdx = 0;
      this.preSamps = Math.round(0.014 * sr);
      this.rvHpL = new Biquad(); this.rvHpR = new Biquad();
      this.rvHpL.set('hp', 180, sr, 0.7071);
      this.rvHpR.set('hp', 180, sr, 0.7071);
      // 8-line unitary Fast Walsh-Hadamard FDN stereo plate/hall tail (mutually prime lengths + gentle modulation)
      const pLens = [1103, 1327, 1597, 1871, 2143, 2437, 2749, 3119].map((n) => Math.max(128, Math.round(n * sr / 48000)));
      this.pBase = Int32Array.from(pLens);
      this.pBufs = pLens.map((n) => new Float32Array(n + 16));
      this.pIdx = new Int32Array(8);
      this.pLp = new Float32Array(8);
      this.pTmp = new Float32Array(8);
      this.pLfo = new Float64Array([0, 0.8, 1.6, 2.4, 3.2, 4.0, 4.8, 5.6]);
      this.pRate = new Float64Array(8).map((_, i) => TAU * (0.17 + i * 0.041) / sr);
      this.pMod = new Float32Array(8);
      this.pModDepth = 2.2 * (sr / 48000);
      this.pCnt = 0;
      this.outL = 0;
      this.outR = 0;
      this.bpm = 120;
      this.configure({}, {}, {});
    }
    setBpm(bpm) {
      this.bpm = clamp(Number(bpm) || 120, 40, 260);
      this._updateDelaySamples();
    }
    _updateDelaySamples() {
      const spb = 60 / this.bpm;
      const mult = this.subdiv === '8d' ? 0.75 : this.subdiv === '4' ? 1.0 : this.subdiv === '8' ? 0.5 : 0.25;
      const sec = clamp(spb * mult, 0.05, 1.8);
      this.delSampsL = Math.min(this.maxDel - 4, Math.round(sec * this.sr));
      this.delSampsR = Math.min(this.maxDel - 4, Math.round(sec * 0.75 * this.sr));
    }
    configure(chorus, delay, reverb) {
      const ch = chorus || {};
      this.chOn = !!ch.on;
      this.chRate = clamp(ch.rateHz || 0.45, 0.05, 5.0);
      this.chDepth = clamp((ch.depthMs || 2.0) * 0.001 * this.sr, 0, this.maxChorus * 0.25);
      this.chMix = clamp(ch.mix || 0, 0, 0.7);
      this.doublerSamps = Math.round(clamp((ch.doublerMs || 0) * 0.001 * this.sr, 0, this.maxChorus * 0.45));

      const dl = delay || {};
      this.dlOn = !!dl.on;
      this.subdiv = dl.subdiv || '8d';
      this.dlFb = clamp(dl.feedback || 0.28, 0, 0.78);
      this.dlDuck = clamp(dl.duck != null ? dl.duck : 0.55, 0, 0.92);
      this.dlMix = clamp(dl.mix || 0, 0, 0.65);
      this.fbLpL.set('lp', dl.lpfHz || 2800, this.sr, 0.7071);
      this.fbLpR.set('lp', dl.lpfHz || 2800, this.sr, 0.7071);
      this.fbHpL.set('hp', dl.hpfHz || 240, this.sr, 0.7071);
      this.fbHpR.set('hp', dl.hpfHz || 240, this.sr, 0.7071);
      this._updateDelaySamples();

      const rv = reverb || {};
      this.rvOn = !!rv.on;
      this.rvDecay = clamp(rv.decay || 0.45, 0.05, 0.88);
      this.rvDamp = clamp(1 - Math.exp(-TAU * clamp(rv.dampHz || 4400, 800, 14000) / this.sr), 0.05, 0.95);
      this.rvMix = clamp(rv.mix || 0, 0, 0.6);
      const preMs = clamp(rv.preDelayMs != null ? Number(rv.preDelayMs) : 12, 0, 110);
      this.preSamps = clamp(Math.round(preMs * 0.001 * this.sr), 0, this.maxPre - 2);
    }
    // 4-point Cubic Hermite (Catmull-Rom) fractional delay read: preserves studio air above 8 kHz
    _readFrac(buf, idx, delay) {
      const len = buf.length;
      let p = idx - delay;
      while (p < 0) p += len;
      while (p >= len) p -= len;
      const i1 = p | 0;
      const f = p - i1;
      const i0 = i1 === 0 ? len - 1 : i1 - 1;
      const i2 = i1 + 1 < len ? i1 + 1 : 0;
      const i3 = i2 + 1 < len ? i2 + 1 : 0;
      const y0 = buf[i0], y1 = buf[i1], y2 = buf[i2], y3 = buf[i3];
      const c1 = 0.5 * (y2 - y0);
      const c2 = y0 - 2.5 * y1 + 2.0 * y2 - 0.5 * y3;
      const c3 = 0.5 * (y3 - y0) + 1.5 * (y1 - y2);
      return ((c3 * f + c2) * f + c1) * f + y1;
    }
    tick(xL, xR) {
      this.tickInPlace(xL, xR);
      return [this.outL, this.outR];
    }
    tickInPlace(xL, xR) {
      let outL = xL, outR = xR;
      const mono = 0.5 * (xL + xR);

      // 1. Stereo BBD Chorus & Studio Doubler (Cubic Hermite interpolation)
      this.chBuf[this.chIdx] = mono;
      if (this.chOn && (this.chMix > 0 || this.doublerSamps > 0)) {
        this.lfo += TAU * this.chRate / this.sr;
        if (this.lfo > TAU) this.lfo -= TAU;
        const modL = Math.max(3, 0.008 * this.sr + Math.sin(this.lfo) * this.chDepth);
        const modR = Math.max(3, (0.008 * this.sr + this.doublerSamps) + Math.cos(this.lfo) * this.chDepth);
        const cL = this._readFrac(this.chBuf, this.chIdx, modL);
        const cR = this._readFrac(this.chBuf, this.chIdx, modR);
        outL = outL * (1 - this.chMix * 0.5) + cL * this.chMix;
        outR = outR * (1 - this.chMix * 0.5) + cR * this.chMix;
      }
      this.chIdx = (this.chIdx + 1) % this.maxChorus;

      // 2. Tempo-Synced Ducked Ping-Pong Delay
      if (this.dlOn && this.dlMix > 0) {
        const ax = mono < 0 ? -mono : mono;
        this.duckEnv = ax > this.duckEnv ? this.duckAtt * this.duckEnv + (1 - this.duckAtt) * ax : this.duckRel * this.duckEnv + (1 - this.duckRel) * ax;
        const duckGain = 1 / (1 + this.dlDuck * this.duckEnv * 8.0);
        const tapL = this.dL[(this.dIdx - this.delSampsL + this.maxDel) % this.maxDel];
        const tapR = this.dR[(this.dIdx - this.delSampsR + this.maxDel) % this.maxDel];
        const fL = this.fbHpL.tick(this.fbLpL.tick(tapL));
        const fR = this.fbHpR.tick(this.fbLpR.tick(tapR));
        this.dL[this.dIdx] = mono + fR * this.dlFb;
        this.dR[this.dIdx] = fL * this.dlFb;
        outL += tapL * this.dlMix * duckGain;
        outR += tapR * this.dlMix * duckGain;
      } else {
        this.dL[this.dIdx] = 0;
        this.dR[this.dIdx] = 0;
      }
      this.dIdx = (this.dIdx + 1) % this.maxDel;

      // 3. Pre-Delayed, HPF-Cleaned, Gently Modulated 8-Line Unitary Hadamard FDN Plate Tail
      if (this.rvOn && this.rvMix > 0) {
        const inL = this.rvHpL.tick(outL);
        const inR = this.rvHpR.tick(outR);
        let sendL = inL, sendR = inR;
        if (this.preSamps > 0) {
          this.preL[this.preIdx] = inL;
          this.preR[this.preIdx] = inR;
          const rIdx = (this.preIdx - this.preSamps + this.maxPre) % this.maxPre;
          sendL = this.preL[rIdx];
          sendR = this.preR[rIdx];
          this.preIdx = (this.preIdx + 1) % this.maxPre;
        }
        if ((this.pCnt++ & 15) === 0) {
          for (let i = 0; i < 8; i++) {
            this.pLfo[i] += this.pRate[i] * 16;
            if (this.pLfo[i] > TAU) this.pLfo[i] -= TAU;
            this.pMod[i] = Math.sin(this.pLfo[i]) * this.pModDepth;
          }
        }
        const v = this.pTmp;
        for (let i = 0; i < 8; i++) {
          v[i] = this._readFrac(this.pBufs[i], this.pIdx[i], this.pBase[i] + this.pMod[i]);
        }
        const wetL = (v[0] + v[2] + v[4] + v[6]) * 0.28;
        const wetR = (v[1] + v[3] + v[5] + v[7]) * 0.28;
        for (let step = 1; step < 8; step <<= 1) {
          for (let i = 0; i < 8; i += step << 1) {
            for (let j = i; j < i + step; j++) {
              const a = v[j], b = v[j + step];
              v[j] = a + b;
              v[j + step] = a - b;
            }
          }
        }
        const invSqrt8 = 0.3535533905932738;
        for (let i = 0; i < 8; i++) {
          const fb = v[i] * invSqrt8 * this.rvDecay;
          this.pLp[i] += this.rvDamp * (fb - this.pLp[i]);
          this.pBufs[i][this.pIdx[i]] = (i % 2 === 0 ? sendL : sendR) * 0.26 + this.pLp[i];
          this.pIdx[i] = (this.pIdx[i] + 1) % this.pBufs[i].length;
        }
        outL += wetL * this.rvMix;
        outR += wetR * this.rvMix;
      }

      this.outL = outL;
      this.outR = outR;
    }
  }

  // Unified RigDSP class (mode: 'pre' | 'post' | 'full')
  class RigDSP {
    constructor(sr = 48000, mode = 'full') {
      this.sr = sr;
      this.mode = mode;
      this.gate = new HysteresisGate(sr);
      this.comp = new StudioComp(sr);
      this.drive = new TubeBoost(sr);
      this.mod = new ModPedal(sr);
      this.parallax = new ParallaxBass(sr);
      this.postTone = new PostToneStage(sr);
      this.postToneR = new PostToneStage(sr);
      this.rack = new StereoTimeRack(sr);
      this.makeup = 1.0;
    }
    loadRig(rig) {
      if (!rig) return;
      this.makeup = dbToLin(rig.makeupDb || 0);
      if (rig.pre) {
        if (rig.pre.gate) this.gate.configure(rig.pre.gate);
        if (rig.pre.comp) this.comp.configure(rig.pre.comp);
        if (rig.pre.drive) this.drive.configure(rig.pre.drive);
        this.mod.configure(rig.pre.mod || { on: false });
      } else {
        this.mod.configure({ on: false });
      }
      this.parallax.configure(rig.parallax || { on: false });
      if (rig.post) {
        this.postTone.configureCab(rig.post.cab || {});
        this.postTone.configureEq9(rig.post.eq9 || [0, 0, 0, 0, 0, 0, 0, 0, 0]);
        this.postToneR.configureCab(rig.post.cab || {});
        this.postToneR.configureEq9(rig.post.eq9 || [0, 0, 0, 0, 0, 0, 0, 0, 0]);
        this.rack.configure(rig.post.chorus, rig.post.delay, rig.post.reverb);
      }
    }
    setBpm(bpm) { this.rack.setBpm(bpm); }
    processPre(x) {
      let y = this.gate.tick(x);
      y = this.comp.tick(y);
      y = this.drive.tick(y);
      y = this.mod.tick(y);
      y = this.parallax.tick(y);
      return y;
    }
    processPost(xL, xR = xL) {
      const tL = this.postTone.tick(xL);
      const tR = xR === xL ? tL : this.postToneR.tick(xR);
      this.rack.tickInPlace(tL, tR);
      return [this.rack.outL * this.makeup, this.rack.outR * this.makeup];
    }
    processBlock(inL, inR, outL, outR) {
      const n = outL.length;
      const mode = this.mode, mk = this.makeup, rack = this.rack, pt = this.postTone, ptR = this.postToneR;
      const stereoIn = !!(inR && inR !== inL);
      for (let i = 0; i < n; i++) {
        const sL = inL ? inL[i] : 0;
        const sR = stereoIn ? inR[i] : sL;
        if (mode === 'pre') {
          const y = this.processPre(sL);
          outL[i] = y;
          if (outR) outR[i] = y;
        } else if (mode === 'post') {
          const tL = pt.tick(sL);
          const tR = stereoIn ? ptR.tick(sR) : tL;
          rack.tickInPlace(tL, tR);
          outL[i] = rack.outL * mk;
          if (outR) outR[i] = rack.outR * mk;
        } else {
          const p = this.processPre(sL);
          const t = pt.tick(p);
          rack.tickInPlace(t, t);
          outL[i] = rack.outL * mk;
          if (outR) outR[i] = rack.outR * mk;
        }
      }
    }
  }

  // Register AudioWorkletProcessor when running in Web Audio thread
  if (typeof AudioWorkletProcessor !== 'undefined' && typeof registerProcessor === 'function') {
    class IntervalRigProcessor extends AudioWorkletProcessor {
      constructor(options) {
        super();
        const po = (options && options.processorOptions) || {};
        const mode = po.mode || 'full';
        this.dsp = new RigDSP(sampleRate, mode);
        if (po.rig) this.dsp.loadRig(po.rig);
        if (po.bpm) this.dsp.setBpm(po.bpm);
        this.bypass = false;
        this.port.onmessage = (e) => {
          const d = e.data;
          if (!d) return;
          if (d.type === 'rig') this.dsp.loadRig(d.rig);
          else if (d.type === 'bpm') this.dsp.setBpm(d.bpm);
          else if (d.type === 'bypass') this.bypass = !!d.on;
          else if (d.type === 'ping') this.port.postMessage({ type: 'pong', id: d.id });
        };
      }
      process(inputs, outputs) {
        const inp = inputs[0];
        const out = outputs[0];
        if (!out || !out.length) return true;
        const inL = inp && inp[0] ? inp[0] : null;
        const inR = inp && inp[1] ? inp[1] : inL;
        const outL = out[0];
        const outR = out[1] || null;
        if (this.bypass || !inL) {
          if (inL) { outL.set(inL); if (outR && inR) outR.set(inR); }
          else { outL.fill(0); if (outR) outR.fill(0); }
          return true;
        }
        this.dsp.processBlock(inL, inR, outL, outR);
        return true;
      }
    }
    registerProcessor('interval-rig-fx', IntervalRigProcessor);
  }

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = { RigDSP, HysteresisGate, StudioComp, TubeBoost, ModPedal, ParallaxBass, PostToneStage, StereoTimeRack, EQ9_FREQS, asymClip };
  } else if (root) {
    root.IntervalRigDSP = { RigDSP, EQ9_FREQS };
  }
})(typeof globalThis !== 'undefined' ? globalThis : this);
