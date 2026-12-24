/* Interval · Neural-DSP-class Rig & FX Worklet (rig v2, Dec 2026).
 * Dual-environment: registers as an AudioWorkletProcessor ('interval-rig-fx') in browsers
 * and exports RigDSP via module.exports in Node for golden DSP verification tests.
 *
 * Pre-amp chain:  Hysteresis Noise Gate -> Optical/VCA Parallel Comp -> Tube-Screamer/Klon Boost -> Auto-Wah/Phaser
 * Parallel Bass:  3-band Parallax crossover (Clean Compressed Sub <200 Hz, Tube Mid, Clank High)
 * Post-amp chain: Reactive Power-Amp Thump/Sag + Cab Voicing -> 9-Band Studio Graphic EQ ->
 *                 Stereo BBD Chorus/Doubler -> Tempo-Synced Ducked Ping-Pong Delay -> Algorithmic Plate Tail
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
    const ax = Math.abs(x);
    return ax + Math.log(1 + Math.exp(-2 * ax)) - LN2;
  }
  class ADAATanh {
    constructor() { this.x1 = 0; this.F1_1 = 0; }
    tick(x, asym = 0) {
      const xd = x + asym * x * x * 0.25;
      const f1 = tanhF1(xd);
      const dx = xd - this.x1;
      let y;
      if (Math.abs(dx) > 1e-5) {
        y = (f1 - this.F1_1) / dx;
      } else {
        y = Math.tanh(0.5 * (xd + this.x1));
      }
      this.x1 = xd;
      this.F1_1 = f1;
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
      } else if (type === 'ap') {
        b0 = 1 - alpha; b1 = -2 * c; b2 = 1 + alpha;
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

  // Lightweight 1-pole DC blocker (~12 Hz) for asymmetric non-linear stages
  class DcBlock {
    constructor(sr, hz = 12) {
      this.pole = Math.exp(-TAU * hz / sr);
      this.x1 = 0;
      this.y1 = 0;
    }
    reset() { this.x1 = 0; this.y1 = 0; }
    tick(x) {
      const y = x - this.x1 + this.pole * this.y1;
      this.x1 = x;
      this.y1 = Math.abs(y) < 1e-20 ? 0 : y;
      return this.y1;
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
      this.grLin += this.grSlew * (this.grTarget - this.grLin);
      const wet = x * this.grLin;
      return x * (1 - this.mix) + wet * this.mix;
    }
  }

  // Pre-Amp Stompbox Boost / Fuzz / Distortion (TS-808, Fortin 33, HM-2, ProCo RAT, Rams-Head Big Muff)
  class TubeBoost {
    constructor(sr) {
      this.sr = sr;
      this.kind = 'ts808';
      this.hpf = new Biquad();
      this.mid = new Biquad();
      this.hmHi = new Biquad();
      this.tone = new Biquad();
      this.shaper = new ADAATanh();
      this.shaperB = new ADAATanh();
      this.dc = new DcBlock(sr, 14);
      this.ratSlew = 0;
      this.ratSlewC = 1 - Math.exp(-TAU * 13500 / sr);
      this.configure({ on: false, kind: 'ts808', hpfHz: 240, midHz: 720, midDb: 3.5, gain: 2.0, toneHz: 4200, asym: 0.22, mix: 0.8 });
    }
    configure(c) {
      this.on = !!(c && c.on);
      this.kind = (c && c.kind) || 'ts808';
      this.gain = Math.max(0.5, c.gain || 2.0);
      this.asym = clamp(c.asym != null ? c.asym : 0.22, -0.6, 0.6);
      this.mix = clamp(c.mix != null ? c.mix : 0.8, 0, 1);
      if (this.kind === 'fortin33') {
        this.hpf.set('hp', Math.max(150, c.hpfHz || 240), this.sr, 0.75);
        this.mid.set('peak', c.midHz || 1950, this.sr, 0.9, c.midDb ?? 4.8);
        this.tone.set('lp', Math.max(3800, c.toneHz || 5600), this.sr, 0.7071);
      } else if (this.kind === 'hm2') {
        this.hpf.set('hp', 82, this.sr, 0.7071);
        this.mid.set('peak', 92, this.sr, 1.35, 8.5);
        this.hmHi.set('peak', 1180, this.sr, 1.45, Math.max(6.0, (c.midDb ?? 5.5) * 1.9));
        this.tone.set('lp', c.toneHz || 5200, this.sr, 0.7071);
      } else if (this.kind === 'rat') {
        this.hpf.set('hp', clamp((c.hpfHz || 180) * 0.55, 55, 160), this.sr, 0.7071);
        this.mid.set('peak', c.midHz || 1550, this.sr, 0.85, c.midDb ?? 3.0);
        this.tone.set('lp', c.toneHz || 4200, this.sr, 0.7071);
      } else if (this.kind === 'muff') {
        this.hpf.set('hp', 62, this.sr, 0.7071);
        this.mid.set('peak', 960, this.sr, 0.72, -5.5);
        this.hmHi.set('ls', 190, this.sr, 0.7071, 2.2);
        this.tone.set('lp', Math.min(4800, c.toneHz || 3600), this.sr, 0.75);
      } else {
        this.hpf.set('hp', c.hpfHz || 240, this.sr, 0.7071);
        this.mid.set('peak', c.midHz || 720, this.sr, 1.15, c.midDb ?? 3.5);
        this.tone.set('lp', c.toneHz || 4200, this.sr, 0.7071);
      }
    }
    tick(x) {
      if (!this.on || this.mix <= 0) return x;
      const hp = this.hpf.tick(x);
      let clipped;
      if (this.kind === 'hm2') {
        const eqd = this.hmHi.tick(this.mid.tick(hp));
        const c1 = this.shaper.tick(eqd * this.gain * 1.15, Math.max(0.24, this.asym));
        clipped = this.tone.tick(this.shaperB.tick(c1 * 1.85, -0.18)) / Math.sqrt(Math.max(1, this.gain * 0.72));
      } else if (this.kind === 'rat') {
        const tight = this.mid.tick(hp);
        this.ratSlew += this.ratSlewC * (tight - this.ratSlew);
        clipped = this.tone.tick(this.shaper.tick(this.ratSlew * this.gain * 1.25, 0.04)) / Math.sqrt(Math.max(1, this.gain * 0.7));
      } else if (this.kind === 'muff') {
        const pre = this.mid.tick(this.hmHi.tick(hp));
        const c1 = this.shaper.tick(pre * (this.gain * 1.45), 0.18);
        clipped = this.tone.tick(this.shaperB.tick(c1 * 2.1, -0.14)) * 0.74 / Math.sqrt(Math.max(1, this.gain * 0.45));
      } else {
        const tight = this.mid.tick(hp);
        const driveGain = this.kind === 'fortin33' ? this.gain * 1.15 : this.gain;
        const norm = this.kind === 'fortin33' ? Math.sqrt(Math.max(1, driveGain * 0.55)) : Math.sqrt(Math.max(1, driveGain * 0.65));
        clipped = this.tone.tick(this.shaper.tick(tight * driveGain, this.asym)) / norm;
      }
      const cleanDc = this.dc.tick(clipped);
      return x * (1 - this.mix) + cleanDc * this.mix;
    }
  }

  // 4-Stage 1st-Order OTA Allpass Phaser (1974 MXR Phase 90 lineage)
  class Phase90Stage {
    constructor(sr) {
      this.sr = sr;
      this.x1 = new Float64Array(4);
      this.y1 = new Float64Array(4);
      this.phase = 0;
      this.fbState = 0;
      this.on = false;
      this.rateHz = 0.45;
      this.mix = 0.46;
      this.feedback = 0.22;
    }
    reset() {
      this.x1.fill(0); this.y1.fill(0); this.phase = 0; this.fbState = 0;
    }
    configure(c) {
      const cfg = c || {};
      this.on = !!cfg.on;
      this.rateHz = clamp(cfg.rateHz ?? 0.45, 0.08, 4.0);
      this.mix = clamp(cfg.mix != null ? cfg.mix : (cfg.depth != null ? cfg.depth : 0.46), 0, 1);
      const res = cfg.res != null ? cfg.res : 1.4;
      this.feedback = clamp(cfg.feedback != null ? cfg.feedback : ((res - 0.5) * 0.22), 0, 0.65);
    }
    tick(x) {
      if (!this.on || this.mix <= 0) return x;
      this.phase = (this.phase + this.rateHz / this.sr) % 1;
      const lfo = 0.5 - 0.5 * Math.cos(TAU * this.phase);
      const fc = 260 + lfo * 1840;
      const t = Math.tan(Math.PI * Math.min(fc, this.sr * 0.4) / this.sr);
      const a = (1 - t) / (1 + t);
      let s = x + this.fbState * this.feedback;
      for (let i = 0; i < 4; i++) {
        const y = -a * s + this.x1[i] + a * this.y1[i];
        this.x1[i] = s;
        this.y1[i] = y;
        s = y;
      }
      this.fbState = clamp(s, -2, 2);
      return x * (1 - this.mix * 0.5) + s * (this.mix * 0.5);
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
      this.dc = new DcBlock(sr, 12);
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
      const midOut = this.midShaper.tick(mid * this.midDrive, 0.24) / Math.sqrt(this.midDrive) * this.midGain;
      const highOut = this.highShaper.tick(high * this.highDrive, 0.18) / Math.sqrt(this.highDrive) * this.highGain;
      // Parallax X spec: cabinet low-pass shapes mid + high grit only; compressed sub stays clean & centered
      return lowOut + this.dc.tick(this.topCabLp.tick(midOut + highOut));
    }
  }

  // Dynamic Low-Mid Palm-Mute Chug Controller (Andy Sneap C4-style, exact LR4 split)
  class DynamicChugC4 {
    constructor(sr) {
      this.sr = sr;
      this.lp1a = new Biquad(); this.lp1b = new Biquad();
      this.hp1a = new Biquad(); this.hp1b = new Biquad();
      this.lp2a = new Biquad(); this.lp2b = new Biquad();
      this.hp2a = new Biquad(); this.hp2b = new Biquad();
      this.lowAp = new Biquad();
      this.envDb = -90;
      this.grLin = 1.0;
      this.maxCutDb = 0;
      this.att = Math.exp(-1 / (0.006 * sr));
      this.rel = Math.exp(-1 / (0.045 * sr));
      this.configure(0);
    }
    configure(maxCutDb = 0) {
      this.maxCutDb = clamp(Number(maxCutDb) || 0, 0, 8);
      if (this.maxCutDb <= 0) return;
      this.lp1a.set('lp', 95, this.sr, 0.7071); this.lp1b.set('lp', 95, this.sr, 0.7071);
      this.hp1a.set('hp', 95, this.sr, 0.7071); this.hp1b.set('hp', 95, this.sr, 0.7071);
      this.lp2a.set('lp', 250, this.sr, 0.7071); this.lp2b.set('lp', 250, this.sr, 0.7071);
      this.hp2a.set('hp', 250, this.sr, 0.7071); this.hp2b.set('hp', 250, this.sr, 0.7071);
      this.lowAp.set('ap', 250, this.sr, 0.7071);
      this.thresh = -22;
      this.ratio = 4.5;
    }
    tick(x) {
      if (this.maxCutDb <= 0) return x;
      const low = this.lowAp.tick(this.lp1b.tick(this.lp1a.tick(x)));
      const rest = this.hp1b.tick(this.hp1a.tick(x));
      const mid = this.lp2b.tick(this.lp2a.tick(rest));
      const high = this.hp2b.tick(this.hp2a.tick(rest));
      const inDb = linToDb(Math.abs(mid));
      const coef = inDb > this.envDb ? this.att : this.rel;
      this.envDb = coef * this.envDb + (1 - coef) * inDb;
      const over = this.envDb - this.thresh;
      const grDb = over > 0 ? Math.min(this.maxCutDb, over * (1 - 1 / this.ratio)) : 0;
      this.grLin = dbToLin(-grDb);
      return -low - (mid * this.grLin + high);
    }
  }

  // 15 IPS Studer-Style Analog Tape (72 Hz Head Bump + NAB Pre/De-Emphasis Hysteresis)
  class AnalogTape15IPS {
    constructor(sr) {
      this.sr = sr;
      this.bump = new Biquad();
      this.preEq = new Biquad();
      this.deEq = new Biquad();
      this.rolloff = new Biquad();
      this.lfoPhase = 0;
      this.on = false;
      this.drive = 0.28;
      this.bump.set('peak', 72, sr, 0.9, 1.5);
      this.preEq.set('hs', 3200, sr, 0.7071, 4.0);
      this.deEq.set('hs', 3200, sr, 0.7071, -4.0);
      this.rolloff.set('lp', 13500, sr, 0.7071);
    }
    configure(on, drive = 0.28) {
      this.on = !!on;
      this.drive = clamp(drive, 0, 1);
    }
    tick(x) {
      if (!this.on) return x;
      this.lfoPhase = (this.lfoPhase + 1.35 / this.sr) % 1;
      const flutter = 1 + 0.012 * (Math.sin(TAU * this.lfoPhase) * 0.65 + Math.sin(TAU * this.lfoPhase * 2.71) * 0.35);
      const pre = this.preEq.tick(this.bump.tick(x));
      const g = 1.05 + this.drive * 1.35;
      const sat = Math.tanh(pre * g + 0.025 * pre * pre) / g;
      return this.rolloff.tick(this.deEq.tick(sat)) * flutter;
    }
  }

  // Zero-allocation Radix-2 FFT + 128-Sample Uniform Partitioned Overlap-Save Cabinet IR Convolver
  class Radix2FFT {
    constructor(N) {
      this.N = N;
      this.bits = Math.round(Math.log2(N));
      this.bitrev = new Int32Array(N);
      this.cosT = new Float64Array(N >> 1);
      this.sinT = new Float64Array(N >> 1);
      for (let i = 0; i < N; i++) {
        let rev = 0, x = i;
        for (let b = 0; b < this.bits; b++) { rev = (rev << 1) | (x & 1); x >>= 1; }
        this.bitrev[i] = rev;
      }
      for (let k = 0; k < (N >> 1); k++) {
        const a = -TAU * k / N;
        this.cosT[k] = Math.cos(a);
        this.sinT[k] = Math.sin(a);
      }
    }
    transform(re, im, inverse = false) {
      const N = this.N, br = this.bitrev, cosT = this.cosT, sinT = this.sinT;
      for (let i = 0; i < N; i++) {
        const j = br[i];
        if (i < j) {
          let t = re[i]; re[i] = re[j]; re[j] = t;
          t = im[i]; im[i] = im[j]; im[j] = t;
        }
      }
      for (let size = 2; size <= N; size <<= 1) {
        const half = size >> 1;
        const step = N / size;
        for (let i = 0; i < N; i += size) {
          for (let j = 0, k = 0; j < half; j++, k += step) {
            const c = cosT[k];
            const s = inverse ? -sinT[k] : sinT[k];
            const idx1 = i + j, idx2 = idx1 + half;
            const tre = re[idx2] * c - im[idx2] * s;
            const tim = re[idx2] * s + im[idx2] * c;
            re[idx2] = re[idx1] - tre;
            im[idx2] = im[idx1] - tim;
            re[idx1] += tre;
            im[idx1] += tim;
          }
        }
      }
      if (inverse) {
        const invN = 1 / N;
        for (let i = 0; i < N; i++) { re[i] *= invN; im[i] *= invN; }
      }
    }
  }

  class CabConvolver {
    constructor(maxParts = 16) {
      this.B = 128;
      this.N = 256;
      this.maxParts = maxParts;
      this.fft = new Radix2FFT(this.N);
      this.prevIn = new Float64Array(this.B);
      this.inRing = new Float64Array(this.B);
      this.outRing = new Float64Array(this.B);
      this.pos = 0;
      this.tRe = new Float64Array(this.N);
      this.tIm = new Float64Array(this.N);
      this.accRe = new Float64Array(this.N);
      this.accIm = new Float64Array(this.N);
      this.fdlRe = Array.from({ length: maxParts }, () => new Float64Array(this.N));
      this.fdlIm = Array.from({ length: maxParts }, () => new Float64Array(this.N));
      this.fdlHead = 0;
      this.irRe = Array.from({ length: maxParts }, () => new Float64Array(this.N));
      this.irIm = Array.from({ length: maxParts }, () => new Float64Array(this.N));
      this.numParts = 1;
      this.bypass = false;
      this.loadIR(Float64Array.of(1));
    }
    reset() {
      this.prevIn.fill(0); this.inRing.fill(0); this.outRing.fill(0);
      this.pos = 0; this.fdlHead = 0;
      for (let p = 0; p < this.maxParts; p++) {
        this.fdlRe[p].fill(0); this.fdlIm[p].fill(0);
      }
    }
    loadIR(irA, irB = null, blend = 0) {
      const len = Math.min(this.maxParts * this.B, Math.max(irA ? irA.length : 1, irB ? irB.length : 1));
      this.numParts = Math.max(1, Math.ceil(len / this.B));
      const wA = 1 - clamp(blend, 0, 1);
      const wB = 1 - wA;
      for (let p = 0; p < this.maxParts; p++) {
        const re = this.irRe[p], im = this.irIm[p];
        re.fill(0); im.fill(0);
        if (p >= this.numParts) continue;
        const base = p * this.B;
        for (let i = 0; i < this.B; i++) {
          const idx = base + i;
          const a = irA && idx < irA.length ? irA[idx] : 0;
          const b = irB && idx < irB.length ? irB[idx] : 0;
          re[i] = irB ? (a * wA + b * wB) : a;
        }
        this.fft.transform(re, im, false);
      }
    }
    _runPartitionBlock() {
      const B = this.B, N = this.N;
      const re = this.tRe, im = this.tIm;
      for (let i = 0; i < B; i++) {
        re[i] = this.prevIn[i];
        re[B + i] = this.inRing[i];
        this.prevIn[i] = this.inRing[i];
      }
      im.fill(0);
      this.fft.transform(re, im, false);
      const head = this.fdlHead;
      this.fdlRe[head].set(re);
      this.fdlIm[head].set(im);

      const accRe = this.accRe, accIm = this.accIm;
      accRe.fill(0); accIm.fill(0);
      for (let p = 0; p < this.numParts; p++) {
        const slot = (head - p + this.maxParts) % this.maxParts;
        const xRe = this.fdlRe[slot], xIm = this.fdlIm[slot];
        const hRe = this.irRe[p], hIm = this.irIm[p];
        for (let k = 0; k < N; k++) {
          accRe[k] += xRe[k] * hRe[k] - xIm[k] * hIm[k];
          accIm[k] += xRe[k] * hIm[k] + xIm[k] * hRe[k];
        }
      }
      this.fft.transform(accRe, accIm, true);
      for (let i = 0; i < B; i++) this.outRing[i] = accRe[B + i];
      this.fdlHead = (head + 1) % this.maxParts;
    }
    processBlock(inBuf, outBuf, len = inBuf.length) {
      if (this.bypass) {
        for (let i = 0; i < len; i++) outBuf[i] = inBuf[i];
        return;
      }
      for (let off = 0; off < len; off += this.B) {
        const chunkLen = Math.min(this.B, len - off);
        if (chunkLen === this.B && this.pos === 0) {
          for (let i = 0; i < this.B; i++) this.inRing[i] = inBuf[off + i];
          this._runPartitionBlock();
          for (let i = 0; i < this.B; i++) outBuf[off + i] = this.outRing[i];
        } else {
          for (let i = 0; i < chunkLen; i++) {
            this.inRing[this.pos++] = inBuf[off + i];
            if (this.pos === this.B) {
              this._runPartitionBlock();
              this.pos = 0;
              for (let k = 0; k < this.B; k++) outBuf[off + i - this.B + 1 + k] = this.outRing[k];
            }
          }
          if (this.pos > 0) {
            const rem = this.pos;
            for (let z = rem; z < this.B; z++) this.inRing[z] = 0;
            this._runPartitionBlock();
            for (let k = 0; k < rem; k++) outBuf[off + chunkLen - rem + k] = this.outRing[k];
            this.pos = 0;
          }
        }
      }
    }
    tick(x) {
      if (this.bypass) return x;
      this.inRing[this.pos] = x;
      const y = this.outRing[this.pos];
      this.pos++;
      if (this.pos >= this.B) {
        this._runPartitionBlock();
        this.pos = 0;
      }
      return y;
    }
  }

  const BUILTIN_CAB_IR_SPECS = {
    mesa_os_v30_57: {
      hpHz: 68, lpHz: 5900, cabResHz: 100, cabResDb: 5.8, boxScoopHz: 520, boxScoopDb: -7.2,
      biteHz: 2250, biteDb: 4.5, fizzNotchHz: 4750, fizzNotchDb: -3.2, topPeakHz: 3900, topPeakDb: 3.4,
      comb1Ms: 0.24, comb1Gain: -0.18, comb2Ms: 0.65, comb2Gain: 0.11, seed: 101,
    },
    mesa_os_v30_121: {
      hpHz: 62, lpHz: 5200, cabResHz: 94, cabResDb: 6.4, boxScoopHz: 480, boxScoopDb: -5.4,
      biteHz: 1550, biteDb: 3.0, fizzNotchHz: 4200, fizzNotchDb: -3.8, topPeakHz: 3400, topPeakDb: 1.4,
      comb1Ms: 0.34, comb1Gain: -0.15, comb2Ms: 0.88, comb2Gain: 0.13, seed: 202,
    },
    marshall_1960_t75: {
      hpHz: 72, lpHz: 6400, cabResHz: 112, cabResDb: 5.2, boxScoopHz: 560, boxScoopDb: -8.0,
      biteHz: 2700, biteDb: 4.6, fizzNotchHz: 5000, fizzNotchDb: -3.0, topPeakHz: 4300, topPeakDb: 3.8,
      comb1Ms: 0.21, comb1Gain: -0.22, comb2Ms: 0.58, comb2Gain: 0.12, seed: 303,
    },
    marshall_gb_421: {
      hpHz: 70, lpHz: 5600, cabResHz: 116, cabResDb: 5.0, boxScoopHz: 460, boxScoopDb: -5.6,
      biteHz: 1950, biteDb: 4.2, fizzNotchHz: 4400, fizzNotchDb: -3.6, topPeakHz: 3700, topPeakDb: 2.2,
      comb1Ms: 0.29, comb1Gain: -0.18, comb2Ms: 0.78, comb2Gain: 0.12, seed: 404,
    },
    zilla_dv77_57: {
      hpHz: 68, lpHz: 5800, cabResHz: 98, cabResDb: 5.6, boxScoopHz: 500, boxScoopDb: -6.5,
      biteHz: 1850, biteDb: 4.4, fizzNotchHz: 4600, fizzNotchDb: -3.5, topPeakHz: 3850, topPeakDb: 3.0,
      extraHz: 2850, extraDb: 2.4, comb1Ms: 0.26, comb1Gain: -0.18, seed: 505,
    },
    orange_ppc_dark: {
      hpHz: 58, lpHz: 4900, cabResHz: 88, cabResDb: 6.8, boxScoopHz: 440, boxScoopDb: -4.8,
      biteHz: 1450, biteDb: 3.2, fizzNotchHz: 4000, fizzNotchDb: -4.2, topPeakHz: 3300, topPeakDb: 0.8,
      comb1Ms: 0.38, comb1Gain: -0.15, comb2Ms: 0.95, comb2Gain: 0.14, seed: 606,
    },
    lead_v30_warm: {
      hpHz: 78, lpHz: 5500, cabResHz: 110, cabResDb: 4.2, boxScoopHz: 460, boxScoopDb: -4.2,
      biteHz: 1680, biteDb: 4.8, fizzNotchHz: 4300, fizzNotchDb: -3.8, topPeakHz: 3650, topPeakDb: 2.0,
      comb1Ms: 0.31, comb1Gain: -0.14, comb2Ms: 0.72, comb2Gain: 0.10, seed: 707,
    },
    room_studio_air: {
      hpHz: 95, lpHz: 6600, cabResHz: 125, cabResDb: 1.8, boxScoopHz: 500, boxScoopDb: -2.0,
      biteHz: 2100, biteDb: 2.0, fizzNotchHz: 4800, fizzNotchDb: -2.5, topPeakHz: 4200, topPeakDb: 1.4,
      roomMs: 6.2, roomGain: 0.24, airAmt: 0.025, seed: 808,
    },
  };
  const BUILTIN_CAB_IR_IDS = Object.keys(BUILTIN_CAB_IR_SPECS);
  const _irCache = new Map();

  function synthCabIR(sr, spec) {
    const N = 2048;
    const ir = new Float64Array(N);
    const bqs = [];
    const addPeak = (f, q, db) => { const b = new Biquad(); b.set('peak', f, sr, q, db); bqs.push(b); };
    const hp = new Biquad(); hp.set('hp', spec.hpHz, sr, spec.hpQ || 0.75);
    const lp1 = new Biquad(); lp1.set('lp', spec.lpHz, sr, 0.85);
    const lp2 = new Biquad(); lp2.set('lp', spec.lpHz * 1.14, sr, 0.75);
    bqs.push(hp, lp1, lp2);

    addPeak(spec.cabResHz, spec.cabResQ || 1.5, spec.cabResDb);
    addPeak(spec.boxScoopHz || 520, 0.9, spec.boxScoopDb || -6.5);
    addPeak(spec.biteHz, spec.biteQ || 1.4, spec.biteDb);
    addPeak(spec.fizzNotchHz, spec.fizzNotchQ || 2.8, spec.fizzNotchDb ?? -3.5);
    addPeak(spec.topPeakHz || 4100, 1.3, spec.topPeakDb ?? 2.2);
    if (spec.extraHz) addPeak(spec.extraHz, spec.extraQ || 2.2, spec.extraDb || 0);

    const d1 = Math.max(2, Math.round((spec.comb1Ms || 0.28) * 0.001 * sr));
    const d2 = Math.max(4, Math.round((spec.comb2Ms || 0.72) * 0.001 * sr));
    const d3 = Math.max(8, Math.round((spec.roomMs || 2.4) * 0.001 * sr));

    let rng = spec.seed || 1337;
    const rand = () => { rng = (rng * 1664525 + 1013904223) >>> 0; return rng / 4294967296 - 0.5; };

    for (let i = 0; i < N; i++) {
      let x = i === 0 ? 1.0 : 0.0;
      if (i === d1) x += spec.comb1Gain ?? -0.20;
      if (i === d2) x += spec.comb2Gain ?? 0.12;
      if (i === d3) x += spec.roomGain ?? -0.06;
      if (i > 6 && i < 650) {
        const env = Math.exp(-i / (0.0032 * sr)) * (spec.airAmt ?? 0.002);
        x += rand() * env;
      }
      for (let k = 0; k < bqs.length; k++) x = bqs[k].tick(x);
      const win = i >= 1344 ? 0 : (i > 900 ? 0.5 * (1 + Math.cos(Math.PI * (i - 900) / (1344 - 900))) : 1.0);
      ir[i] = x * win;
    }

    // Calibrate unity passband loudness across 250 Hz..2.5 kHz so IR blend stays level-matched
    let bandEnergy = 0;
    const probes = [250, 500, 1000, 1800, 2500];
    for (let pi = 0; pi < probes.length; pi++) {
      const w = TAU * probes[pi] / sr;
      let re = 0, im = 0;
      for (let i = 0; i < N; i++) {
        re += ir[i] * Math.cos(w * i);
        im -= ir[i] * Math.sin(w * i);
      }
      bandEnergy += Math.hypot(re, im);
    }
    const meanMag = bandEnergy / probes.length;
    const norm = 1.0 / Math.max(1e-5, meanMag);
    for (let i = 0; i < N; i++) ir[i] *= norm;
    return ir;
  }

  function getBuiltinCabIR(sr, id) {
    const spec = BUILTIN_CAB_IR_SPECS[id];
    if (!spec) return null;
    const key = `${Math.round(sr)}:${id}`;
    let cached = _irCache.get(key);
    if (!cached) {
      cached = synthCabIR(sr, spec);
      _irCache.set(key, cached);
    }
    return cached;
  }

  // Reactive Power-Amp Thump/Sag + Cab Voicing + Partitioned FFT Cab IR + Dynamic C4 + Era Studio Polish + 9-Band Graphic EQ
  class PostToneStage {
    constructor(sr) {
      this.sr = sr;
      this.hpf = new Biquad();
      this.lpf = new Biquad();
      this.thump = new Biquad();
      this.pres = new Biquad();
      this.c4 = new DynamicChugC4(sr);
      this.fizzA = new Biquad();
      this.fizzB = new Biquad();
      this.consA = new Biquad();
      this.consB = new Biquad();
      this.tape = new AnalogTape15IPS(sr);
      this.eq = EQ9_FREQS.map(() => new Biquad());
      this.sagEnv = 0;
      this.sagAtt = Math.exp(-1 / (0.022 * sr)); // 22 ms attack lets initial pick transient punch through before supply droop
      this.sagRel = Math.exp(-1 / (0.14 * sr));
      this.sagAmt = 0.15;
      this.xfmrDrive = 1.12;
      this.xfmr = new ADAATanh();
      this.fizzOn = false;
      this.era = 'none';
      this.consDrive = 0;
      this.cabIr = null;
      this.irName = 'none';
      this.irMix = 0;
      this.irOn = false;
      this._preBuf = new Float64Array(128);
      this._irBuf = new Float64Array(128);
      this.configureCab({});
      this.configureEq9([0, 0, 0, 0, 0, 0, 0, 0, 0]);
    }
    configureCab(c) {
      const cfg = c || {};
      this.hpf.set('hp', cfg.hpfHz || 80, this.sr, 0.75);
      this.lpf.set('lp', cfg.lpfHz || 6800, this.sr, 0.85);
      this.thump.set('peak', cfg.thumpHz || 105, this.sr, 1.35, cfg.thumpDb ?? 1.5);
      this.pres.set('hs', 4200, this.sr, 0.7, cfg.presenceDb ?? 1.0);
      this.sagAmt = clamp(cfg.sag != null ? cfg.sag : 0.15, 0, 0.45);
      this.xfmrDrive = clamp(cfg.xfmrDrive != null ? cfg.xfmrDrive : (1.05 + this.sagAmt * 0.65), 1.0, 2.2);

      const irId = (cfg.ir && BUILTIN_CAB_IR_SPECS[cfg.ir]) ? cfg.ir : 'none';
      const irMix = irId === 'none' ? 0 : clamp(cfg.irMix != null ? Number(cfg.irMix) : 0.45, 0, 1);
      if (irId !== 'none' && irMix > 0) {
        if (!this.cabIr) this.cabIr = new CabConvolver(16);
        if (irId !== this.irName) {
          this.cabIr.reset();
          this.cabIr.loadIR(getBuiltinCabIR(this.sr, irId));
        }
        this.irName = irId;
        this.irMix = irMix;
        this.irOn = true;
      } else {
        this.irName = 'none';
        this.irMix = 0;
        this.irOn = false;
      }

      this.c4.configure(cfg.c4Db || 0);
      const fizzDb = clamp(Number(cfg.fizzCutDb) || 0, -10, 0);
      this.fizzOn = fizzDb < -0.05;
      if (this.fizzOn) {
        this.fizzA.set('peak', 3850, this.sr, 5.2, fizzDb);
        this.fizzB.set('peak', 5300, this.sr, 5.2, fizzDb * 0.82);
      }
      this.era = cfg.era || 'none';
      if (this.era === 'modern') {
        this.consA.set('peak', 210, this.sr, 1.4, -1.6);
        this.consB.set('lp', 9200, this.sr, 0.7071);
        this.consDrive = 0;
        this.tape.configure(false, 0);
      } else if (this.era === 'prog70s') {
        this.consA.set('ls', 65, this.sr, 0.7071, 1.2);
        this.consB.set('hs', 3800, this.sr, 0.7071, -0.6);
        this.consDrive = 0.14;
        this.tape.configure(true, 0.24);
      } else if (this.era === 'punk80s') {
        this.consA.set('ls', 58, this.sr, 0.7071, 1.4);
        this.consB.set('peak', 3400, this.sr, 0.9, 1.4);
        this.consDrive = 0.18;
        this.tape.configure(true, 0.28);
      } else {
        this.consDrive = 0;
        this.tape.configure(false, 0);
      }
    }
    configureEq9(gains) {
      const g = Array.isArray(gains) ? gains : [];
      for (let i = 0; i < EQ9_FREQS.length; i++) {
        const db = clamp(Number(g[i]) || 0, -12, 12);
        const type = i === 0 ? 'ls' : i === EQ9_FREQS.length - 1 ? 'hs' : 'peak';
        this.eq[i].set(type, EQ9_FREQS[i], this.sr, i === 0 || i === 8 ? 0.7071 : 1.4, db);
      }
    }
    _tickPreCab(x) {
      const ax = Math.abs(x);
      this.sagEnv = ax > this.sagEnv ? this.sagAtt * this.sagEnv + (1 - this.sagAtt) * ax : this.sagRel * this.sagEnv + (1 - this.sagRel) * ax;
      const sagGain = 1 / (1 + this.sagAmt * this.sagEnv * 1.4);
      let y = x * sagGain;
      y = this.xfmr.tick(y * this.xfmrDrive, 0.06) / this.xfmrDrive;
      return this.pres.tick(this.thump.tick(this.lpf.tick(this.hpf.tick(y))));
    }
    _tickPostCab(y) {
      if (this.c4.maxCutDb > 0) y = this.c4.tick(y);
      if (this.fizzOn) y = this.fizzB.tick(this.fizzA.tick(y));
      for (let i = 0; i < this.eq.length; i++) y = this.eq[i].tick(y);
      if (this.era !== 'none') {
        y = this.consB.tick(this.consA.tick(y));
        if (this.consDrive > 0) {
          const d = 0.65 + this.consDrive * 0.85;
          y = Math.tanh(y * d + 0.025 * y * y) / d;
        }
        if (this.tape.on) y = this.tape.tick(y);
      }
      return y;
    }
    tick(x) {
      let y = this._tickPreCab(x);
      if (this.irOn && this.cabIr) {
        const wet = this.cabIr.tick(y);
        y = y * (1 - this.irMix) + wet * this.irMix;
      }
      return this._tickPostCab(y);
    }
    processBlock(inBuf, outBuf, len = inBuf.length) {
      if (!this.irOn || !this.cabIr) {
        for (let i = 0; i < len; i++) outBuf[i] = this._tickPostCab(this._tickPreCab(inBuf[i]));
        return;
      }
      if (this._preBuf.length < len) {
        this._preBuf = new Float64Array(len);
        this._irBuf = new Float64Array(len);
      }
      const pre = this._preBuf, irOut = this._irBuf, mix = this.irMix, dry = 1 - mix;
      for (let i = 0; i < len; i++) pre[i] = this._tickPreCab(inBuf[i]);
      this.cabIr.processBlock(pre, irOut, len);
      for (let i = 0; i < len; i++) {
        outBuf[i] = this._tickPostCab(pre[i] * dry + irOut[i] * mix);
      }
    }
  }

  // Stereo BBD Chorus / Doubler + Tempo-Synced Ducked Ping-Pong Delay + Plate Tail
  class StereoTimeRack {
    constructor(sr) {
      this.sr = sr;
      this.maxChorus = Math.ceil(0.04 * sr);
      this.chBuf = new Float32Array(this.maxChorus);
      this.chIdx = 0;
      this.lfo = 0;
      // A half note at the slowest tempo (40 bpm) takes three seconds.
      this.maxDel = Math.ceil(3 * sr) + 4;
      this.dL = new Float32Array(this.maxDel);
      this.dR = new Float32Array(this.maxDel);
      this.dIdx = 0;
      this.fbLpL = new Biquad(); this.fbLpR = new Biquad();
      this.fbHpL = new Biquad(); this.fbHpR = new Biquad();
      this.eLen = Math.ceil(2.5 * sr) + 8;
      this.eBuf = new Float32Array(this.eLen);
      this.eIdx = 0;
      this.eLp = new Biquad();
      this.eHp = new Biquad();
      this.eTaps = [0.125, 0.25, 0.375, 0.5].map((t) => Math.max(16, Math.round(t * sr)));
      this.dlMode = 'pingpong';
      this.preDelMax = Math.ceil(0.1 * sr) + 4;
      this.preL = new Float32Array(this.preDelMax);
      this.preR = new Float32Array(this.preDelMax);
      this.preIdx = 0;
      this.preDelSamps = 0;
      this.duckEnv = 0;
      this.duckAtt = Math.exp(-1 / (0.006 * sr));
      this.duckRel = Math.exp(-1 / (0.18 * sr));
      // 8-line unitary Fast Walsh-Hadamard FDN stereo plate/hall tail (mutually prime lengths)
      const pLens = [1103, 1327, 1597, 1871, 2143, 2437, 2749, 3119].map((n) => Math.max(128, Math.round(n * sr / 48000)));
      this.pBufs = pLens.map((n) => new Float32Array(n));
      this.pIdx = new Int32Array(8);
      this.pLp = new Float32Array(8);
      this.pTmp = new Float32Array(8);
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
      const mult = this.subdiv === '2' ? 2 : this.subdiv === '4' ? 1 : this.subdiv === '8d' ? 0.75 : this.subdiv === '8' ? 0.5 : 0.25;
      const sec = clamp(spb * mult, 0.05, 3);
      this.delSampsL = Math.min(this.maxDel - 4, Math.round(sec * this.sr));
      this.delSampsR = Math.min(this.maxDel - 4, Math.round(sec * 0.75 * this.sr));
      this.eTaps = [0.25, 0.5, 0.75, 1.0].map((m) => Math.min(this.eLen - 16, Math.max(16, Math.round(spb * m * this.sr))));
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
      this.dlMode = dl.mode === 'echorec' ? 'echorec' : 'pingpong';
      this.subdiv = dl.subdiv || '8d';
      this.dlFb = clamp(dl.feedback ?? 0.28, 0, 0.78);
      this.dlDuck = clamp(dl.duck != null ? dl.duck : 0.55, 0, 0.92);
      this.dlMix = clamp(dl.mix || 0, 0, 0.65);
      this.fbLpL.set('lp', dl.lpfHz || 2800, this.sr, 0.7071);
      this.fbLpR.set('lp', dl.lpfHz || 2800, this.sr, 0.7071);
      this.fbHpL.set('hp', dl.hpfHz || 240, this.sr, 0.7071);
      this.fbHpR.set('hp', dl.hpfHz || 240, this.sr, 0.7071);
      this.eLp.set('lp', clamp(dl.lpfHz || 3300, 1400, 6500), this.sr, 0.7071);
      this.eHp.set('hp', clamp(dl.hpfHz || 180, 60, 500), this.sr, 0.7071);
      this._updateDelaySamples();

      const rv = reverb || {};
      this.rvOn = !!rv.on;
      this.preDelSamps = Math.min(this.preDelMax - 2, Math.max(0, Math.round(clamp(rv.preDelayMs || 0, 0, 80) * 0.001 * this.sr)));
      this.rvDecay = clamp(rv.decay || 0.45, 0.05, 0.88);
      this.rvDamp = clamp(1 - Math.exp(-TAU * clamp(rv.dampHz || 4400, 800, 14000) / this.sr), 0.05, 0.95);
      this.rvMix = clamp(rv.mix || 0, 0, 0.6);
    }
    _readFrac(buf, idx, delay) {
      const len = buf.length;
      let p = idx - delay;
      while (p < 0) p += len;
      const i0 = p | 0;
      const i1 = (i0 + 1) % len;
      const f = p - i0;
      return buf[i0] * (1 - f) + buf[i1] * f;
    }
    tick(xL, xR) {
      this.tickInPlace(xL, xR);
      return [this.outL, this.outR];
    }
    tickInPlace(xL, xR) {
      let outL = xL, outR = xR;
      const mono = 0.5 * (xL + xR);

      // 1. Stereo BBD Chorus & Studio Doubler
      this.chBuf[this.chIdx] = mono;
      if (this.chOn && (this.chMix > 0 || this.doublerSamps > 0)) {
        this.lfo += TAU * this.chRate / this.sr;
        if (this.lfo > TAU) this.lfo -= TAU;
        const modL = Math.max(2, 0.008 * this.sr + Math.sin(this.lfo) * this.chDepth);
        const modR = Math.max(2, (0.008 * this.sr + this.doublerSamps) + Math.cos(this.lfo) * this.chDepth);
        const cL = this._readFrac(this.chBuf, this.chIdx, modL);
        const cR = this._readFrac(this.chBuf, this.chIdx, modR);
        outL = outL * (1 - this.chMix * 0.5) + cL * this.chMix;
        outR = outR * (1 - this.chMix * 0.5) + cR * this.chMix;
      }
      this.chIdx = (this.chIdx + 1) % this.maxChorus;

      // 2. Tempo-Synced Ducked Ping-Pong Delay OR 4-Head Binson Echorec Drum
      if (this.dlOn && this.dlMix > 0) {
        const ax = mono < 0 ? -mono : mono;
        this.duckEnv = ax > this.duckEnv ? this.duckAtt * this.duckEnv + (1 - this.duckAtt) * ax : this.duckRel * this.duckEnv + (1 - this.duckRel) * ax;
        const duckGain = 1 / (1 + this.dlDuck * this.duckEnv * 8.0);
        if (this.dlMode === 'echorec') {
          this.dL[this.dIdx] = 0; this.dR[this.dIdx] = 0;
          const t1 = this.eBuf[(this.eIdx - this.eTaps[0] + this.eLen) % this.eLen];
          const t2 = this.eBuf[(this.eIdx - this.eTaps[1] + this.eLen) % this.eLen];
          const t3 = this.eBuf[(this.eIdx - this.eTaps[2] + this.eLen) % this.eLen];
          const t4 = this.eBuf[(this.eIdx - this.eTaps[3] + this.eLen) % this.eLen];
          const tapSum = t1 * 0.25 + t2 * 0.30 + t3 * 0.35 + t4 * 0.42;
          const fb = this.eHp.tick(this.eLp.tick(Math.tanh(tapSum * 1.12) * this.dlFb));
          this.eBuf[this.eIdx] = mono + fb;
          outL += (t2 * 0.65 + t4 * 0.72) * this.dlMix * duckGain;
          outR += (t1 * 0.60 + t3 * 0.75) * this.dlMix * duckGain;
        } else {
          this.eBuf[this.eIdx] = 0;
          const tapL = this.dL[(this.dIdx - this.delSampsL + this.maxDel) % this.maxDel];
          const tapR = this.dR[(this.dIdx - this.delSampsR + this.maxDel) % this.maxDel];
          const fL = this.fbHpL.tick(this.fbLpL.tick(tapL));
          const fR = this.fbHpR.tick(this.fbLpR.tick(tapR));
          this.dL[this.dIdx] = mono + fR * this.dlFb;
          this.dR[this.dIdx] = fL * this.dlFb;
          outL += tapL * this.dlMix * duckGain;
          outR += tapR * this.dlMix * duckGain;
        }
      } else {
        this.dL[this.dIdx] = 0;
        this.dR[this.dIdx] = 0;
        this.eBuf[this.eIdx] = 0;
      }
      this.dIdx = (this.dIdx + 1) % this.maxDel;
      this.eIdx = (this.eIdx + 1) % this.eLen;

      // 3. 8-Line Unitary Fast Walsh-Hadamard FDN Plate/Hall Tail with Pre-Delay
      if (this.rvOn && this.rvMix > 0) {
        let revInL = outL, revInR = outR;
        if (this.preDelSamps > 0) {
          this.preL[this.preIdx] = outL;
          this.preR[this.preIdx] = outR;
          const rIdx = (this.preIdx - this.preDelSamps + this.preDelMax) % this.preDelMax;
          revInL = this.preL[rIdx];
          revInR = this.preR[rIdx];
          this.preIdx = (this.preIdx + 1) % this.preDelMax;
        }
        const v = this.pTmp;
        for (let i = 0; i < 8; i++) v[i] = this.pBufs[i][this.pIdx[i]];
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
          this.pBufs[i][this.pIdx[i]] = (i % 2 === 0 ? revInL : revInR) * 0.26 + this.pLp[i];
          this.pIdx[i] = (this.pIdx[i] + 1) % this.pBufs[i].length;
        }
        outL += wetL * this.rvMix;
        outR += wetR * this.rvMix;
      } else {
        this.preL[this.preIdx] = 0;
        this.preR[this.preIdx] = 0;
        this.preIdx = (this.preIdx + 1) % this.preDelMax;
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
      const needPre = mode !== 'post';
      const needPost = mode !== 'pre';
      this.gate = needPre ? new HysteresisGate(sr) : null;
      this.comp = needPre ? new StudioComp(sr) : null;
      this.drive = needPre ? new TubeBoost(sr) : null;
      this.mod = needPre ? new Phase90Stage(sr) : null;
      this.parallax = needPre ? new ParallaxBass(sr) : null;
      this.postToneL = needPost ? new PostToneStage(sr) : null;
      this.postToneR = needPost ? new PostToneStage(sr) : null;
      this.postTone = this.postToneL;
      this.rack = needPost ? new StereoTimeRack(sr) : null;
      this.makeup = 1.0;
      this._blkPre = new Float32Array(128);
      this._blkL = new Float32Array(128);
      this._blkR = new Float32Array(128);
    }
    loadRig(rig) {
      if (!rig) return;
      this.makeup = dbToLin(rig.makeupDb || 0);
      if (rig.pre) {
        if (this.gate && rig.pre.gate) this.gate.configure(rig.pre.gate);
        if (this.comp && rig.pre.comp) this.comp.configure(rig.pre.comp);
        if (this.drive && rig.pre.drive) this.drive.configure(rig.pre.drive);
        if (this.mod) this.mod.configure(rig.pre.mod || { on: false });
      } else if (this.mod) {
        this.mod.configure({ on: false });
      }
      if (this.parallax) this.parallax.configure(rig.parallax || { on: false });
      if (rig.post) {
        if (this.postToneL) {
          this.postToneL.configureCab(rig.post.cab || {});
          this.postToneL.configureEq9(rig.post.eq9 || [0, 0, 0, 0, 0, 0, 0, 0, 0]);
        }
        if (this.postToneR) {
          this.postToneR.configureCab(rig.post.cab || {});
          this.postToneR.configureEq9(rig.post.eq9 || [0, 0, 0, 0, 0, 0, 0, 0, 0]);
        }
        if (this.rack) this.rack.configure(rig.post.chorus, rig.post.delay, rig.post.reverb);
      }
    }
    setBpm(bpm) { if (this.rack) this.rack.setBpm(bpm); }
    processPre(x) {
      if (!this.gate) return x;
      let y = this.gate.tick(x);
      y = this.comp.tick(y);
      y = this.drive.tick(y);
      if (this.mod && this.mod.on) y = this.mod.tick(y);
      y = this.parallax.tick(y);
      return y;
    }
    processPost(xL, xR = xL) {
      if (!this.rack || !this.postToneL) return [xL * this.makeup, xR * this.makeup];
      const tL = this.postToneL.tick(xL);
      const tR = this.postToneR.tick(xR);
      this.rack.tickInPlace(tL, tR);
      return [this.rack.outL * this.makeup, this.rack.outR * this.makeup];
    }
    processBlock(inL, inR, outL, outR) {
      const n = outL.length;
      const mode = this.mode, mk = this.makeup, rack = this.rack, ptL = this.postToneL, ptR = this.postToneR;
      if (mode === 'pre') {
        for (let i = 0; i < n; i++) {
          const y = this.processPre(inL ? inL[i] : 0);
          outL[i] = y;
          if (outR) outR[i] = y;
        }
        return;
      }
      if ((ptL && ptL.irOn) || (ptR && ptR.irOn)) {
        if (this._blkPre.length < n) {
          this._blkPre = new Float32Array(n);
          this._blkL = new Float32Array(n);
          this._blkR = new Float32Array(n);
        }
        const blkL = this._blkL, blkR = this._blkR;
        if (mode === 'post') {
          const srcL = inL || this._blkPre;
          if (!inL) srcL.fill(0);
          const srcR = inR || srcL;
          ptL.processBlock(srcL, blkL, n);
          if (inR && inR !== inL) {
            ptR.processBlock(srcR, blkR, n);
          } else {
            for (let i = 0; i < n; i++) blkR[i] = blkL[i];
          }
        } else {
          const pre = this._blkPre;
          for (let i = 0; i < n; i++) pre[i] = this.processPre(inL ? inL[i] : 0);
          ptL.processBlock(pre, blkL, n);
          for (let i = 0; i < n; i++) blkR[i] = blkL[i];
        }
        for (let i = 0; i < n; i++) {
          rack.tickInPlace(blkL[i], blkR[i]);
          outL[i] = rack.outL * mk;
          if (outR) outR[i] = rack.outR * mk;
        }
        return;
      }
      for (let i = 0; i < n; i++) {
        const sL = inL ? inL[i] : 0;
        const sR = inR ? inR[i] : sL;
        if (mode === 'post') {
          const tL = ptL.tick(sL);
          const tR = ptR.tick(sR);
          rack.tickInPlace(tL, tR);
          outL[i] = rack.outL * mk;
          if (outR) outR[i] = rack.outR * mk;
        } else {
          const p = this.processPre(sL);
          const t = ptL.tick(p);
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
    module.exports = { RigDSP, HysteresisGate, StudioComp, TubeBoost, Phase90Stage, ParallaxBass, DynamicChugC4, AnalogTape15IPS, DcBlock, Radix2FFT, CabConvolver, getBuiltinCabIR, BUILTIN_CAB_IR_IDS, PostToneStage, StereoTimeRack, EQ9_FREQS, asymClip };
  } else if (root) {
    root.IntervalRigDSP = { RigDSP, CabConvolver, getBuiltinCabIR, BUILTIN_CAB_IR_IDS, EQ9_FREQS };
  }
})(typeof globalThis !== 'undefined' ? globalThis : this);
