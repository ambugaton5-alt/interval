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
  class StudioComp {
    constructor(sr) {
      this.sr = sr;
      this.envDb = -90;
      this.cnt = 0;
      this.grLin = 1;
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
    }
    tick(x) {
      if (!this.on || this.mix <= 0) return x;
      const ax = x < 0 ? -x : x;
      if ((this.cnt++ & 7) === 0) {
        const inDb = linToDb(ax);
        const c = inDb > this.envDb ? this.att : this.rel;
        this.envDb = c * this.envDb + (1 - c) * inDb;
        const over = this.envDb - this.thresh;
        let grDb = 0;
        if (over > this.knee * 0.5) {
          grDb = over * (1 - 1 / this.ratio);
        } else if (over > -this.knee * 0.5) {
          const t = over + this.knee * 0.5;
          grDb = (1 - 1 / this.ratio) * (t * t) / (2 * this.knee);
        }
        this.grLin = dbToLin(-grDb) * this.makeup;
      }
      const wet = x * this.grLin;
      return x * (1 - this.mix) + wet * this.mix;
    }
  }

  // Tube-Screamer / Klon-style Pre-Amp Overdrive Boost
  class TubeBoost {
    constructor(sr) {
      this.sr = sr;
      this.hpf = new Biquad();
      this.mid = new Biquad();
      this.tone = new Biquad();
      this.shaper = new ADAATanh();
      this.configure({ on: false, hpfHz: 240, midHz: 720, midDb: 3.5, gain: 2.0, toneHz: 4200, asym: 0.22, mix: 0.8 });
    }
    configure(c) {
      this.on = !!(c && c.on);
      this.gain = Math.max(0.5, c.gain || 2.0);
      this.asym = clamp(c.asym != null ? c.asym : 0.22, -0.6, 0.6);
      this.mix = clamp(c.mix != null ? c.mix : 0.8, 0, 1);
      this.hpf.set('hp', c.hpfHz || 240, this.sr, 0.7071);
      this.mid.set('peak', c.midHz || 720, this.sr, 1.15, c.midDb ?? 3.5);
      this.tone.set('lp', c.toneHz || 4200, this.sr, 0.7071);
    }
    tick(x) {
      if (!this.on || this.mix <= 0) return x;
      const tight = this.mid.tick(this.hpf.tick(x));
      const clipped = this.tone.tick(this.shaper.tick(tight * this.gain, this.asym)) / Math.sqrt(Math.max(1, this.gain * 0.65));
      return x * (1 - this.mix) + clipped * this.mix;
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
      return lowOut + this.topCabLp.tick(midOut + highOut);
    }
  }

  // Reactive Power-Amp Thump/Sag + Cab Voicing + 9-Band Studio Graphic EQ
  class PostToneStage {
    constructor(sr) {
      this.sr = sr;
      this.hpf = new Biquad();
      this.lpf = new Biquad();
      this.thump = new Biquad();
      this.pres = new Biquad();
      this.eq = EQ9_FREQS.map(() => new Biquad());
      this.sagEnv = 0;
      this.sagAtt = Math.exp(-1 / (0.022 * sr)); // 22 ms attack lets initial pick transient punch through before supply droop
      this.sagRel = Math.exp(-1 / (0.14 * sr));
      this.sagAmt = 0.15;
      this.xfmrDrive = 1.12;
      this.xfmr = new ADAATanh();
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
      // Subtle power-tube supply sag under heavy low-end transients
      const ax = Math.abs(x);
      this.sagEnv = ax > this.sagEnv ? this.sagAtt * this.sagEnv + (1 - this.sagAtt) * ax : this.sagRel * this.sagEnv + (1 - this.sagRel) * ax;
      const sagGain = 1 / (1 + this.sagAmt * this.sagEnv * 1.4);
      let y = x * sagGain;
      // Output transformer ADAA saturation + dynamic speaker impedance resonance (thump + voice-coil presence)
      y = this.xfmr.tick(y * this.xfmrDrive, 0.06) / this.xfmrDrive;
      y = this.pres.tick(this.thump.tick(this.lpf.tick(this.hpf.tick(y))));
      for (let i = 0; i < this.eq.length; i++) y = this.eq[i].tick(y);
      return y;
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
      this.dlFb = clamp(dl.feedback ?? 0.28, 0, 0.78);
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

      // 2. Tempo-Synced Ducked Ping-Pong Delay
      if (this.dlOn && this.dlMix > 0) {
        const ax = Math.abs(mono);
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

      // 3. 8-Line Unitary Fast Walsh-Hadamard FDN Plate/Hall Tail (scale = 1/sqrt(8))
      if (this.rvOn && this.rvMix > 0) {
        const v = this.pTmp;
        for (let i = 0; i < 8; i++) v[i] = this.pBufs[i][this.pIdx[i]];
        const wetL = (v[0] + v[2] + v[4] + v[6]) * 0.28;
        const wetR = (v[1] + v[3] + v[5] + v[7]) * 0.28;
        // 3-stage in-place Fast Walsh-Hadamard Transform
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
          this.pBufs[i][this.pIdx[i]] = (i % 2 === 0 ? outL : outR) * 0.26 + this.pLp[i];
          this.pIdx[i] = (this.pIdx[i] + 1) % this.pBufs[i].length;
        }
        outL += wetL * this.rvMix;
        outR += wetR * this.rvMix;
      }

      this.outL = outL;
      this.outR = outR;
      return [outL, outR];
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

      // 3. 8-Line Unitary Fast Walsh-Hadamard FDN Plate/Hall Tail (scale = 1/sqrt(8))
      if (this.rvOn && this.rvMix > 0) {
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
          this.pBufs[i][this.pIdx[i]] = (i % 2 === 0 ? outL : outR) * 0.26 + this.pLp[i];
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
      this.parallax = new ParallaxBass(sr);
      this.postTone = new PostToneStage(sr);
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
      }
      this.parallax.configure(rig.parallax || { on: false });
      if (rig.post) {
        this.postTone.configureCab(rig.post.cab || {});
        this.postTone.configureEq9(rig.post.eq9 || [0, 0, 0, 0, 0, 0, 0, 0, 0]);
        this.rack.configure(rig.post.chorus, rig.post.delay, rig.post.reverb);
      }
    }
    setBpm(bpm) { this.rack.setBpm(bpm); }
    processPre(x) {
      let y = this.gate.tick(x);
      y = this.comp.tick(y);
      y = this.drive.tick(y);
      y = this.parallax.tick(y);
      return y;
    }
    processPost(xL, xR = xL) {
      const tL = this.postTone.tick(xL);
      const tR = xR === xL ? tL : this.postTone.tick(xR);
      this.rack.tickInPlace(tL, tR);
      return [this.rack.outL * this.makeup, this.rack.outR * this.makeup];
    }
    processBlock(inL, inR, outL, outR) {
      const n = outL.length;
      const mode = this.mode, mk = this.makeup, rack = this.rack, pt = this.postTone;
      for (let i = 0; i < n; i++) {
        const sL = inL ? inL[i] : 0;
        const sR = inR ? inR[i] : sL;
        if (mode === 'pre') {
          const y = this.processPre(sL);
          outL[i] = y;
          if (outR) outR[i] = y;
        } else if (mode === 'post') {
          const tL = pt.tick(sL);
          const tR = sR === sL ? tL : pt.tick(sR);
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
    module.exports = { RigDSP, HysteresisGate, StudioComp, TubeBoost, ParallaxBass, PostToneStage, StereoTimeRack, EQ9_FREQS, asymClip };
  } else if (root) {
    root.IntervalRigDSP = { RigDSP, EQ9_FREQS };
  }
})(typeof globalThis !== 'undefined' ? globalThis : this);
