/* Interval · Next-Gen Metal Guitar DSP Engine (Dec 2026, $0 Core / Zero-Outreach)
 * Dual-environment: registers as AudioWorkletProcessor ('interval-metal-dsp') in browsers
 * and exports full DSP suite via module.exports / globalThis.IntervalMetalDSP in Node.
 *
 * Chain:
 *   DI Input ─┬─► [KeyedNoiseGate Sidechain Detector (120–4000 Hz)]
 *             │
 *             ▼
 *   [Oversampler4x] ─► PedalRack4x (TS808 / Grind33 / HM-2 / Fuzz)
 *                   ─► WhiteBoxAmp4x (5150 / JCM800 / Recto / Diezel / Sunn)
 *                      OR external NAM callback
 *             │
 *             ▼
 *   [KeyedNoiseGate (Post-Amp)] ─► [CabConvolver (128-frame FFT, Dual-IR A/B)]
 *   ─► [PalmMuteC4 (LR4 95/260 Hz dynamic low-mid control)] ─► [LeadTimeRack (optional)]
 */
(function (root) {
  'use strict';

  const TAU = Math.PI * 2;
  const LN2 = Math.LN2;
  const clamp = (x, a, b) => (x < a ? a : x > b ? b : x);
  const dbToLin = (db) => Math.pow(10, db / 20);
  const linToDb = (x) => 20 * Math.log10(Math.max(1e-8, x));

  // 1st-Order Antiderivative Antialiasing (ADAA1) for asymmetric tanh
  function tanhF1(x) {
    const ax = Math.abs(x);
    return ax + Math.log(1 + Math.exp(-2 * ax)) - LN2;
  }

  class ADAATanh {
    constructor() { this.x1 = 0; this.F1_1 = 0; }
    reset() { this.x1 = 0; this.F1_1 = 0; }
    tick(x, asym = 0) {
      const xd = clamp(x + asym * x * x * 0.22, -24, 24);
      const f1 = tanhF1(xd);
      const dx = xd - this.x1;
      let y;
      if (Math.abs(dx) > 1e-5) y = (f1 - this.F1_1) / dx;
      else y = Math.tanh(0.5 * (xd + this.x1));
      this.x1 = xd;
      this.F1_1 = f1;
      return y;
    }
  }

  // Asymmetric 12AX7 triode waveshaper with soft grid conduction + smooth cutoff
  class TriodeStage {
    constructor(sr) {
      this.sr = sr;
      this.adaa = new ADAATanh();
      this.dcX1 = 0;
      this.dcY1 = 0;
      this.dcPole = Math.exp(-TAU * 12 / sr);
      this.miller = 0;
      this.millerC = 1 - Math.exp(-TAU * 8500 / sr);
      this.hpX1 = 0;
      this.hpY1 = 0;
      this.hpPole = Math.exp(-TAU * 85 / sr);
    }
    setCoupling(hpHz, millerHz) {
      this.hpPole = Math.exp(-TAU * clamp(hpHz, 15, this.sr * 0.4) / this.sr);
      this.millerC = 1 - Math.exp(-TAU * clamp(millerHz, 1500, this.sr * 0.45) / this.sr);
    }
    reset() {
      this.adaa.reset();
      this.dcX1 = this.dcY1 = this.miller = this.hpX1 = this.hpY1 = 0;
    }
    tick(x, drive, bias = 0.14, asym = 0.22) {
      // Interstage RC high-pass prevents bass blocking distortion
      const hp = this.hpPole * (this.hpY1 + x - this.hpX1);
      this.hpX1 = x;
      this.hpY1 = hp;

      // Grid conduction soft-limits positive peaks before saturation; subtract idle operating point
      // so silence produces exact zero with zero startup thump.
      const pre = hp * drive + bias;
      const idle = bias + asym * bias * bias * 0.22;
      const shaped = this.adaa.tick(pre, asym) - Math.tanh(idle);

      // DC blocker removes tube-bias shift
      const dc = shaped - this.dcX1 + this.dcPole * this.dcY1;
      this.dcX1 = shaped;
      this.dcY1 = dc;

      // Miller capacitance smooths upper harmonic edges
      this.miller += this.millerC * (dc - this.miller);
      return this.miller;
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
      const f = clamp(freq, 12, sr * 0.47);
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

  // Exact 23-tap Blackman-windowed halfband FIR coefficients (6 odd pairs + center 0.5)
  const HB_PAIRS = (() => {
    const M = 11;
    const raw = [];
    let oddSum = 0;
    for (let p = 0; p < 6; p++) {
      const k = 2 * p + 1;
      const n = k + M;
      const N = 2 * M;
      const w = 0.42 - 0.5 * Math.cos(TAU * n / N) + 0.08 * Math.cos(2 * TAU * n / N);
      const sinc = Math.sin(Math.PI * 0.5 * k) / (Math.PI * k);
      const h = sinc * w;
      raw.push(h);
      oddSum += 2 * h;
    }
    // Normalize odd pairs so sum(2 * h_odd) = 1.0 -> exact unity DC gain on upsample/downsample
    const scale = 0.5 / oddSum;
    return Float64Array.from(raw, (v) => v * 2 * scale);
  })();

  class Halfband2x {
    constructor() {
      this.upBuf = new Float64Array(16);
      this.upW = 0;
      this.dnEven = new Float64Array(16);
      this.dnOdd = new Float64Array(16);
      this.dnW = 0;
      this.out2 = new Float64Array(2);
    }
    reset() {
      this.upBuf.fill(0); this.dnEven.fill(0); this.dnOdd.fill(0);
      this.upW = this.dnW = 0;
    }
    upsample(x) {
      const b = this.upBuf, w = this.upW;
      b[w] = x;
      const y0 = b[(w - 6) & 15];
      let y1 = 0;
      for (let p = 0; p < 6; p++) {
        y1 += HB_PAIRS[p] * (b[(w - 6 - p) & 15] + b[(w - 5 + p) & 15]);
      }
      this.upW = (w + 1) & 15;
      this.out2[0] = y0;
      this.out2[1] = y1;
      return this.out2;
    }
    downsample(y0, y1) {
      const e = this.dnEven, o = this.dnOdd, w = this.dnW;
      e[w] = y0;
      o[w] = y1;
      const evenTerm = 0.5 * e[(w - 6) & 15];
      let oddTerm = 0;
      for (let p = 0; p < 6; p++) {
        oddTerm += 0.5 * HB_PAIRS[p] * (o[(w - 6 - p) & 15] + o[(w - 5 + p) & 15]);
      }
      this.dnW = (w + 1) & 15;
      return evenTerm + oddTerm;
    }
  }

  class Oversampler4x {
    constructor() {
      this.s1 = new Halfband2x();
      this.s2a = new Halfband2x();
      this.s2b = new Halfband2x();
      this.buf4 = new Float64Array(4);
    }
    reset() { this.s1.reset(); this.s2a.reset(); this.s2b.reset(); }
    processSample2x(x, fn) {
      const h2 = this.s1.upsample(x);
      return this.s1.downsample(fn(h2[0]), fn(h2[1]));
    }
    processSample(x, fn) {
      const h2 = this.s1.upsample(x);
      const q0 = this.s2a.upsample(h2[0]);
      const a0 = fn(q0[0]);
      const a1 = fn(q0[1]);
      const q1 = this.s2b.upsample(h2[1]);
      const a2 = fn(q1[0]);
      const a3 = fn(q1[1]);
      const d0 = this.s2a.downsample(a0, a1);
      const d1 = this.s2b.downsample(a2, a3);
      return this.s1.downsample(d0, d1);
    }
  }

  // 4x-Oversampled Metal Pre-Pedal Rack
  class PedalRack4x {
    constructor(sr4x) {
      this.sr = sr4x;
      this.hpf = new Biquad();
      this.mid = new Biquad();
      this.hmA = new Biquad();
      this.hmB = new Biquad();
      this.tone = new Biquad();
      this.adaaA = new ADAATanh();
      this.adaaB = new ADAATanh();
      this.dcX1 = 0;
      this.dcY1 = 0;
      this.dcPole = Math.exp(-TAU * 15 / sr4x);
      this.ratSlew = 0;
      this.ratSlewC = 1 - Math.exp(-TAU * 13500 / sr4x);
      this.configure({ on: false, model: 'ts808', drive: 0.25, tone: 0.6, level: 1.0, tightHz: 240, mix: 1.0 });
    }
    reset() {
      this.hpf.reset(); this.mid.reset(); this.hmA.reset(); this.hmB.reset();
      this.tone.reset(); this.adaaA.reset(); this.adaaB.reset();
      this.dcX1 = this.dcY1 = this.ratSlew = 0;
    }
    configure(c) {
      const cfg = c || {};
      this.on = !!cfg.on;
      this.model = cfg.model || 'ts808';
      this.drive = clamp(cfg.drive ?? 0.25, 0, 1);
      this.toneVal = clamp(cfg.tone ?? 0.6, 0, 1);
      this.level = clamp(cfg.level ?? 1.0, 0.1, 3.0);
      this.mix = clamp(cfg.mix ?? 1.0, 0, 1);
      const tightHz = clamp(cfg.tightHz ?? 240, 60, 500);

      if (this.model === 'ts808') {
        this.hpf.set('hp', Math.min(220, tightHz * 0.65), this.sr, 0.7071);
        this.mid.set('peak', 740, this.sr, 1.0, 3.8);
        this.tone.set('lp', 2800 + this.toneVal * 4400, this.sr, 0.7071);
      } else if (this.model === 'grind33') {
        this.hpf.set('hp', Math.min(245, Math.max(150, tightHz * 0.65)), this.sr, 0.75);
        this.mid.set('peak', 1950, this.sr, 0.9, 5.2);
        this.tone.set('lp', 4800 + this.toneVal * 4400, this.sr, 0.7071);
      } else if (this.model === 'hm2') {
        this.hpf.set('hp', 75, this.sr, 0.7071);
        this.hmA.set('peak', 92, this.sr, 1.4, 10.0);
        this.hmB.set('peak', 1180, this.sr, 1.5, 12.5);
        this.tone.set('lp', 3800 + this.toneVal * 3800, this.sr, 0.7071);
      } else if (this.model === 'rat') {
        // ProCo RAT (LM308 op-amp slew + hard diode bite + passive reverse Filter)
        this.hpf.set('hp', clamp(tightHz * 0.45, 55, 160), this.sr, 0.7071);
        this.mid.set('peak', 1550, this.sr, 0.85, 3.2);
        this.tone.set('lp', 2200 + this.toneVal * 5200, this.sr, 0.7071);
      } else if (this.model === 'muff') {
        // 1973 Rams-Head Big Muff (cascaded transistor sustain + classic 960 Hz scoop)
        this.hpf.set('hp', 62, this.sr, 0.7071);
        this.mid.set('peak', 960, this.sr, 0.72, -6.5 + this.toneVal * 2.5);
        this.hmA.set('ls', 190, this.sr, 0.7071, 2.2);
        this.tone.set('lp', 1900 + this.toneVal * 3200, this.sr, 0.75);
      } else { // fuzz (doom / sludge)
        this.hpf.set('hp', 55, this.sr, 0.7071);
        this.mid.set('peak', 450, this.sr, 0.8, -3.5);
        this.tone.set('lp', 2400 + this.toneVal * 3800, this.sr, 0.75);
      }
    }
    tick4x(x) {
      if (!this.on || this.mix <= 0) return x;
      let s = this.hpf.tick(x);
      let y;
      if (this.model === 'ts808') {
        s = this.mid.tick(s);
        const g = 1.4 + this.drive * 6.5;
        y = this.adaaA.tick(s * g, 0.22) / Math.sqrt(g * 0.55);
      } else if (this.model === 'grind33') {
        s = this.mid.tick(s);
        const g = 1.8 + this.drive * 3.5;
        y = this.adaaA.tick(s * g, 0.12) / Math.sqrt(g * 0.45);
      } else if (this.model === 'hm2') {
        s = this.hmB.tick(this.hmA.tick(s));
        const g = 2.6 + this.drive * 9.0;
        y = this.adaaB.tick(this.adaaA.tick(s * g, 0.3), -0.18) / Math.sqrt(g * 0.42);
      } else if (this.model === 'rat') {
        s = this.mid.tick(s);
        this.ratSlew += this.ratSlewC * (s - this.ratSlew);
        const g = 2.2 + this.drive * 8.5;
        y = this.adaaA.tick(this.ratSlew * g, 0.04) / Math.sqrt(g * 0.48);
      } else if (this.model === 'muff') {
        s = this.mid.tick(this.hmA.tick(s));
        const g = 3.0 + this.drive * 11.5;
        const c1 = this.adaaA.tick(s * g, 0.18);
        y = this.adaaB.tick(c1 * 2.1, -0.14) * 0.72;
      } else { // fuzz
        s = this.mid.tick(s);
        const g = 3.2 + this.drive * 14.0;
        const s1 = this.adaaA.tick(s * g, 0.32);
        y = this.adaaB.tick(s1 * 2.2, -0.25) * 0.65;
      }
      const dc = y - this.dcX1 + this.dcPole * this.dcY1;
      this.dcX1 = y;
      this.dcY1 = dc;
      const out = this.tone.tick(dc) * this.level;
      return x * (1 - this.mix) + out * this.mix;
    }
  }

  // 4x-Oversampled White-Box Metal Amp Heads + Power-Amp Sag + Reactive Speaker Impedance
  const GEQ_FREQS = [80, 240, 750, 2200, 6600];

  class WhiteBoxAmp4x {
    constructor(sr4x, srBase) {
      this.sr4x = sr4x;
      this.srBase = srBase;
      this.inHpf = new Biquad();
      this.s1 = new TriodeStage(sr4x);
      this.s2 = new TriodeStage(sr4x);
      this.s3 = new TriodeStage(sr4x);
      this.s4 = new TriodeStage(sr4x);
      this.s5 = new TriodeStage(sr4x);
      this.bassBq = new Biquad();
      this.midBq = new Biquad();
      this.trebBq = new Biquad();
      this.presBq = new Biquad();
      this.depthBq = new Biquad();
      this.geq = GEQ_FREQS.map(() => new Biquad());
      // Power amp
      this.pwr = new ADAATanh();
      this.pwrDcX1 = 0; this.pwrDcY1 = 0;
      this.pwrDcPole = Math.exp(-TAU * 24 / sr4x);
      this.baseDcX1 = 0; this.baseDcY1 = 0;
      this.baseDcPole = Math.exp(-TAU * 28 / srBase);
      this.sagEnv = 0;
      this.sagAtt = Math.exp(-1 / (0.022 * sr4x));
      this.sagRel = Math.exp(-1 / (0.140 * sr4x));
      // Reactive speaker impedance (runs at base rate after downsample)
      this.spkThump = new Biquad();
      this.spkPres = new Biquad();
      this.configure({ model: 'peavey_5150' });
    }
    reset() {
      this.inHpf.reset();
      this.s1.reset(); this.s2.reset(); this.s3.reset(); this.s4.reset(); this.s5.reset();
      this.bassBq.reset(); this.midBq.reset(); this.trebBq.reset();
      this.presBq.reset(); this.depthBq.reset();
      for (const b of this.geq) b.reset();
      this.pwr.reset();
      this.pwrDcX1 = this.pwrDcY1 = this.baseDcX1 = this.baseDcY1 = this.sagEnv = 0;
      this.spkThump.reset(); this.spkPres.reset();
    }
    configure(c) {
      const cfg = c || {};
      this.model = cfg.model || 'peavey_5150';
      this.gain = clamp(cfg.gain ?? 0.65, 0.05, 1.0);
      this.master = clamp(cfg.master ?? 0.65, 0.1, 1.5);
      this.sagAmt = clamp(cfg.sag ?? 0.16, 0, 0.45);
      const tight = clamp(cfg.tight ?? 0.55, 0, 1);
      const bassDb = (clamp(cfg.bass ?? 0.5, 0, 1) - 0.5) * 12;
      const midDb = (clamp(cfg.mid ?? 0.5, 0, 1) - 0.5) * 12;
      const trebDb = (clamp(cfg.treble ?? 0.55, 0, 1) - 0.5) * 12;
      const presDb = (clamp(cfg.presence ?? 0.55, 0, 1) - 0.5) * 10;
      const depthDb = (clamp(cfg.depth ?? 0.55, 0, 1) - 0.5) * 10;

      if (this.model === 'peavey_5150') {
        this.inHpf.set('hp', 48 + tight * 52, this.sr4x, 0.7071);
        this.s1.setCoupling(42, 13500);
        this.s2.setCoupling(55, 11500);
        this.s3.setCoupling(62, 10500);
        this.s4.setCoupling(48, 12000);
        this.s5.setCoupling(38, 13000);
        this.stages = 5;
        this.gBase = 1.4 + this.gain * 4.0;
        this.spkThump.set('peak', 98, this.srBase, 1.25, 3.8);
        this.spkPres.set('peak', 4200, this.srBase, 1.0, 3.2);
      } else if (this.model === 'jcm800_2203') {
        this.inHpf.set('hp', 45 + tight * 48, this.sr4x, 0.7071);
        this.s1.setCoupling(40, 14000);
        this.s2.setCoupling(52, 12000);
        this.s3.setCoupling(38, 12500);
        this.stages = 3;
        this.gBase = 1.45 + this.gain * 3.8;
        this.spkThump.set('peak', 108, this.srBase, 1.2, 3.2);
        this.spkPres.set('peak', 3900, this.srBase, 0.95, 3.6);
      } else if (this.model === 'mesa_recto') {
        this.inHpf.set('hp', 42 + tight * 48, this.sr4x, 0.7071);
        this.s1.setCoupling(38, 13200);
        this.s2.setCoupling(48, 11200);
        this.s3.setCoupling(58, 10200);
        this.s4.setCoupling(44, 12000);
        this.stages = 4;
        this.gBase = 1.4 + this.gain * 4.0;
        this.spkThump.set('peak', 92, this.srBase, 1.25, 4.2);
        this.spkPres.set('peak', 4300, this.srBase, 1.05, 3.2);
      } else if (this.model === 'diezel_modern') {
        this.inHpf.set('hp', 55 + tight * 65, this.sr4x, 0.75);
        this.s1.setCoupling(52, 14000);
        this.s2.setCoupling(65, 12000);
        this.s3.setCoupling(68, 11200);
        this.s4.setCoupling(52, 12200);
        this.s5.setCoupling(42, 13200);
        this.stages = 5;
        this.gBase = 1.35 + this.gain * 3.8;
        this.spkThump.set('peak', 94, this.srBase, 1.3, 3.6);
        this.spkPres.set('peak', 4400, this.srBase, 1.1, 3.4);
      } else if (this.model === 'hiwatt_clean') {
        // High-headroom British ECC83 clean + Partridge transformer punch (DR103 lineage)
        this.inHpf.set('hp', 35 + tight * 25, this.sr4x, 0.7071);
        this.s1.setCoupling(32, 16500);
        this.s2.setCoupling(38, 14500);
        this.stages = 2;
        this.gBase = 1.05 + this.gain * 1.45;
        this.spkThump.set('peak', 105, this.srBase, 1.1, 2.4);
        this.spkPres.set('peak', 3400, this.srBase, 0.9, 2.6);
      } else { // sunn_doom
        this.inHpf.set('hp', 36 + tight * 32, this.sr4x, 0.7071);
        this.s1.setCoupling(32, 11200);
        this.s2.setCoupling(38, 9800);
        this.s3.setCoupling(34, 10600);
        this.s4.setCoupling(30, 11000);
        this.stages = 4;
        this.gBase = 1.35 + this.gain * 3.9;
        this.spkThump.set('peak', 86, this.srBase, 1.15, 4.6);
        this.spkPres.set('peak', 3600, this.srBase, 0.9, 2.2);
      }

      this.bassBq.set('ls', 135, this.srBase, 0.7071, bassDb);
      this.midBq.set('peak', 680, this.srBase, 0.9, midDb);
      this.trebBq.set('hs', 2400, this.srBase, 0.7071, trebDb);
      this.depthBq.set('ls', 95, this.srBase, 0.8, depthDb);
      this.presBq.set('hs', 3800, this.srBase, 0.7071, presDb);

      const geq = Array.isArray(cfg.geq) ? cfg.geq : [0, 0, 0, 0, 0];
      for (let i = 0; i < GEQ_FREQS.length; i++) {
        this.geq[i].set('peak', GEQ_FREQS[i], this.srBase, 1.35, clamp(Number(geq[i]) || 0, -12, 12));
      }
    }
    tickPre4x(x) {
      let s = this.inHpf.tick(x);
      const g = this.gBase;
      if (this.model === 'peavey_5150') {
        s = this.s1.tick(s, g * 0.78, 0.10, 0.18);
        s = this.s2.tick(s, 1.75, -0.18, 0.28);
        s = this.s3.tick(s, 1.85, 0.22, 0.34); // cold clipper crunch stage
        s = this.s4.tick(s, 1.55, 0.08, 0.16);
        s = this.s5.tick(s, 1.35, 0.04, 0.10);
      } else if (this.model === 'jcm800_2203') {
        s = this.s1.tick(s, g * 0.90, 0.12, 0.20);
        s = this.s2.tick(s, 1.80, -0.14, 0.26);
        s = this.s3.tick(s, 1.55, 0.08, 0.18);
      } else if (this.model === 'mesa_recto') {
        s = this.s1.tick(s, g * 0.80, 0.10, 0.18);
        s = this.s2.tick(s, 1.80, 0.16, 0.26);
        s = this.s3.tick(s, 1.75, -0.22, 0.32);
        s = this.s4.tick(s, 1.50, 0.06, 0.14);
      } else if (this.model === 'diezel_modern') {
        s = this.s1.tick(s, g * 0.76, 0.08, 0.15);
        s = this.s2.tick(s, 1.85, -0.15, 0.25);
        s = this.s3.tick(s, 1.75, 0.15, 0.25);
        s = this.s4.tick(s, 1.55, -0.06, 0.14);
        s = this.s5.tick(s, 1.35, 0.03, 0.08);
      } else if (this.model === 'hiwatt_clean') {
        s = this.s1.tick(s, g * 0.72, 0.06, 0.06);
        s = this.s2.tick(s, 1.05, -0.04, 0.05);
      } else { // sunn_doom
        s = this.s1.tick(s, g * 0.82, 0.16, 0.26);
        s = this.s2.tick(s, 1.75, -0.20, 0.32);
        s = this.s3.tick(s, 1.65, 0.18, 0.28);
        s = this.s4.tick(s, 1.45, 0.10, 0.20);
      }

      // Power-tube B+ supply sag + output transformer saturation
      const ax = Math.abs(s);
      this.sagEnv = ax > this.sagEnv
        ? this.sagAtt * this.sagEnv + (1 - this.sagAtt) * ax
        : this.sagRel * this.sagEnv + (1 - this.sagRel) * ax;
      const sagGain = 1 / (1 + this.sagAmt * this.sagEnv * 1.45);
      const pwrScale = this.model === 'hiwatt_clean' ? (0.64 + this.master * 0.42) : (1.15 + this.master * 0.85);
      const pwrIn = s * sagGain * pwrScale;
      const pwrOut = this.pwr.tick(pwrIn, 0.07) * 0.55;
      const dc = pwrOut - this.pwrDcX1 + this.pwrDcPole * this.pwrDcY1;
      this.pwrDcX1 = pwrOut;
      this.pwrDcY1 = dc;
      return dc;
    }
    tickPostBase(x, includeSpeakerCurve = true) {
      const dc = x - this.baseDcX1 + this.baseDcPole * this.baseDcY1;
      this.baseDcX1 = x;
      this.baseDcY1 = dc;
      let y = this.trebBq.tick(this.midBq.tick(this.bassBq.tick(dc)));
      for (let i = 0; i < this.geq.length; i++) y = this.geq[i].tick(y);
      y = this.presBq.tick(this.depthBq.tick(y));
      // Reactive speaker cabinet impedance curve (skipped when NAM already includes a baked cab)
      return includeSpeakerCurve ? this.spkPres.tick(this.spkThump.tick(y)) : y;
    }
  }

  // DI-Keyed Post-Amp Noise Gate (dual-bucket peak-window detector: zero B1 wave-cycle chatter, fast stop)
  class KeyedNoiseGate {
    constructor(sr) {
      this.sr = sr;
      this.scHp = new Biquad();
      this.scHp.set('hp', 75, sr, 0.7071);
      this.winLen = Math.max(16, Math.round(0.0045 * sr)); // 2x 4.5 ms = 9 ms covers B1 8.1 ms half-cycle
      this.winCnt = 0;
      this.pkCur = 0;
      this.pkPrev = 0;
      this.env = 0;
      this.gain = 0;
      this.open = false;
      this.holdLeft = 0;
      this.configure({ on: true, openDb: -50, closeDb: -58, attackMs: 0.4, holdMs: 24, releaseMs: 32, envRelMs: 2.5 });
    }
    reset() {
      this.scHp.reset();
      this.winCnt = 0; this.pkCur = 0; this.pkPrev = 0;
      this.env = this.gain = 0; this.open = false; this.holdLeft = 0;
    }
    configure(c) {
      const cfg = c || {};
      this.on = cfg.on !== false;
      this.winLen = Math.max(16, Math.round((cfg.winMs ?? 4.5) * 0.001 * this.sr));
      this.openLin = dbToLin(cfg.openDb != null ? cfg.openDb : -50);
      this.closeLin = dbToLin(cfg.closeDb != null ? cfg.closeDb : -58);
      this.att = Math.exp(-6.9 / Math.max(4, (cfg.attackMs || 0.4) * 0.001 * this.sr));
      // releaseMs specifies -60 dB gate closure time for razor-sharp djent dead stops
      this.rel = Math.exp(-6.9 / Math.max(8, (cfg.releaseMs || 32) * 0.001 * this.sr));
      const reqHold = Math.round(Math.max(0, cfg.holdMs ?? 24) * 0.001 * this.sr);
      this.holdSamples = Math.max(0, reqHold - this.winLen * 2);
      this.envAtt = Math.exp(-1 / (0.0004 * this.sr));
      this.envRel = Math.exp(-1 / (Math.max(1.2, cfg.envRelMs ?? 2.5) * 0.001 * this.sr));
    }
    tickDetector(diSample) {
      if (!this.on) { this.gain = 1; return 1; }
      const sc = Math.abs(this.scHp.tick(diSample));
      if (sc > this.pkCur) this.pkCur = sc;
      if (++this.winCnt >= this.winLen) {
        this.pkPrev = this.pkCur;
        this.pkCur = 0;
        this.winCnt = 0;
      }
      const winPeak = this.pkCur > this.pkPrev ? this.pkCur : this.pkPrev;
      this.env = winPeak > this.env
        ? this.envAtt * this.env + (1 - this.envAtt) * winPeak
        : this.envRel * this.env + (1 - this.envRel) * winPeak;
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
      return this.gain;
    }
    applyPost(ampSample) {
      return this.on ? ampSample * this.gain : ampSample;
    }
  }

  // Exact Radix-2 FFT (zero runtime allocations) for 128-frame partitioned Cab IR Convolver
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

  // Zero-Latency 128-Sample Partitioned Overlap-Save FFT Convolver (up to 2048 IR samples)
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
      if (this.bypass) { outBuf.set(inBuf.subarray(0, len)); return; }
      for (let off = 0; off < len; off += this.B) {
        const chunkLen = Math.min(this.B, len - off);
        if (chunkLen === this.B && this.pos === 0) {
          this.inRing.set(inBuf.subarray(off, off + this.B));
          this._runPartitionBlock();
          outBuf.set(this.outRing, off);
        } else {
          for (let i = 0; i < chunkLen; i++) {
            this.inRing[this.pos++] = inBuf[off + i];
            if (this.pos === this.B) {
              this._runPartitionBlock();
              this.pos = 0;
              outBuf.set(this.outRing, off + i - this.B + 1);
            }
          }
          if (this.pos > 0) {
            // Partial block (< 128 samples) padded to run zero-latency tail without losing alignment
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
    // Zero-latency block render (used in process() for 128-frame AudioWorklet / offline blocks)
    processZeroLatencyBlock(inBuf, outBuf) {
      this.processBlock(inBuf, outBuf, inBuf.length);
    }
  }

  // Deterministic Physical-Acoustics Metal Cabinet IR Synthesis (zero external assets, 100% Interval-owned)
  function synthCabIR(sr, spec) {
    const N = 2048;
    const ir = new Float64Array(N);
    const bqs = [];
    const addPeak = (f, q, db) => { const b = new Biquad(); b.set('peak', f, sr, q, db); bqs.push(b); };
    const hp = new Biquad(); hp.set('hp', spec.hpHz, sr, spec.hpQ || 0.75);
    const lp1 = new Biquad(); lp1.set('lp', spec.lpHz, sr, 0.85);
    const lp2 = new Biquad(); lp2.set('lp', spec.lpHz * 1.14, sr, 0.75);
    bqs.push(hp, lp1, lp2);

    // Cabinet enclosure Helmholtz resonance + deep boxiness scoop + cone bite + mic presence + gentle fizz notch
    addPeak(spec.cabResHz, spec.cabResQ || 1.5, spec.cabResDb);
    addPeak(spec.boxScoopHz || 520, 0.9, spec.boxScoopDb || -6.5);
    addPeak(spec.biteHz, spec.biteQ || 1.4, spec.biteDb);
    addPeak(spec.fizzNotchHz, spec.fizzNotchQ || 2.8, spec.fizzNotchDb ?? -3.5);
    addPeak(spec.topPeakHz || 4100, 1.3, spec.topPeakDb ?? 2.2);
    if (spec.extraHz) addPeak(spec.extraHz, spec.extraQ || 2.2, spec.extraDb || 0);

    // Multi-driver 4x12 comb delays (off-axis driver arrival + grille reflection + floor bounce)
    const d1 = Math.max(2, Math.round((spec.comb1Ms || 0.28) * 0.001 * sr));
    const d2 = Math.max(4, Math.round((spec.comb2Ms || 0.72) * 0.001 * sr));
    const d3 = Math.max(8, Math.round((spec.roomMs || 2.4) * 0.001 * sr));

    // Deterministic micro-room early-reflection dispersion (minimal noise floor so high gain stays clean)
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
      // Smooth close-mic tail taper so 2048-sample IR decays cleanly before tight 40 ms djent stops
      const win = i >= 1344 ? 0 : (i > 900 ? 0.5 * (1 + Math.cos(Math.PI * (i - 900) / (1344 - 900))) : 1.0);
      ir[i] = x * win;
    }

    // Calibrate equal perceived mid-band energy across cabs
    let energy = 0;
    for (let i = 0; i < N; i++) energy += ir[i] * ir[i];
    const norm = (spec.normTrim || 1.0) / Math.max(1e-6, Math.sqrt(energy));
    for (let i = 0; i < N; i++) ir[i] *= norm;
    return ir;
  }

  function buildBuiltinCabIRs(sr = 48000) {
    return {
      mesa_os_v30_57: synthCabIR(sr, {
        hpHz: 68, lpHz: 5900, cabResHz: 100, cabResDb: 5.8, boxScoopHz: 520, boxScoopDb: -7.2,
        biteHz: 2250, biteDb: 4.5, fizzNotchHz: 4750, fizzNotchDb: -3.2, topPeakHz: 3900, topPeakDb: 3.4,
        comb1Ms: 0.24, comb1Gain: -0.18, comb2Ms: 0.65, comb2Gain: 0.11, seed: 101, normTrim: 0.48,
      }),
      mesa_os_v30_121: synthCabIR(sr, {
        hpHz: 62, lpHz: 5200, cabResHz: 94, cabResDb: 6.4, boxScoopHz: 480, boxScoopDb: -5.4,
        biteHz: 1550, biteDb: 3.0, fizzNotchHz: 4200, fizzNotchDb: -3.8, topPeakHz: 3400, topPeakDb: 1.4,
        comb1Ms: 0.34, comb1Gain: -0.15, comb2Ms: 0.88, comb2Gain: 0.13, seed: 202, normTrim: 0.50,
      }),
      marshall_1960_t75: synthCabIR(sr, {
        hpHz: 72, lpHz: 6400, cabResHz: 112, cabResDb: 5.2, boxScoopHz: 560, boxScoopDb: -8.0,
        biteHz: 2700, biteDb: 4.6, fizzNotchHz: 5000, fizzNotchDb: -3.0, topPeakHz: 4300, topPeakDb: 3.8,
        comb1Ms: 0.21, comb1Gain: -0.22, comb2Ms: 0.58, comb2Gain: 0.12, seed: 303, normTrim: 0.47,
      }),
      marshall_gb_421: synthCabIR(sr, {
        hpHz: 70, lpHz: 5600, cabResHz: 116, cabResDb: 5.0, boxScoopHz: 460, boxScoopDb: -5.6,
        biteHz: 1950, biteDb: 4.2, fizzNotchHz: 4400, fizzNotchDb: -3.6, topPeakHz: 3700, topPeakDb: 2.2,
        comb1Ms: 0.29, comb1Gain: -0.18, comb2Ms: 0.78, comb2Gain: 0.12, seed: 404, normTrim: 0.49,
      }),
      zilla_dv77_57: synthCabIR(sr, {
        hpHz: 68, lpHz: 5800, cabResHz: 98, cabResDb: 5.6, boxScoopHz: 500, boxScoopDb: -6.5,
        biteHz: 1850, biteDb: 4.4, fizzNotchHz: 4600, fizzNotchDb: -3.5, topPeakHz: 3850, topPeakDb: 3.0,
        extraHz: 2850, extraDb: 2.4, comb1Ms: 0.26, comb1Gain: -0.18, seed: 505, normTrim: 0.48,
      }),
      orange_ppc_dark: synthCabIR(sr, {
        hpHz: 58, lpHz: 4900, cabResHz: 88, cabResDb: 6.8, boxScoopHz: 440, boxScoopDb: -4.8,
        biteHz: 1450, biteDb: 3.2, fizzNotchHz: 4000, fizzNotchDb: -4.2, topPeakHz: 3300, topPeakDb: 0.8,
        comb1Ms: 0.38, comb1Gain: -0.15, comb2Ms: 0.95, comb2Gain: 0.14, seed: 606, normTrim: 0.51,
      }),
      lead_v30_warm: synthCabIR(sr, {
        hpHz: 78, lpHz: 5500, cabResHz: 110, cabResDb: 4.2, boxScoopHz: 460, boxScoopDb: -4.2,
        biteHz: 1680, biteDb: 4.8, fizzNotchHz: 4300, fizzNotchDb: -3.8, topPeakHz: 3650, topPeakDb: 2.0,
        comb1Ms: 0.31, comb1Gain: -0.14, comb2Ms: 0.72, comb2Gain: 0.10, seed: 707, normTrim: 0.50,
      }),
      room_studio_air: synthCabIR(sr, {
        hpHz: 95, lpHz: 6600, cabResHz: 125, cabResDb: 1.8, boxScoopHz: 500, boxScoopDb: -2.0,
        biteHz: 2100, biteDb: 2.0, fizzNotchHz: 4800, fizzNotchDb: -2.5, topPeakHz: 4200, topPeakDb: 1.4,
        roomMs: 6.2, roomGain: 0.24, airAmt: 0.025, seed: 808, normTrim: 0.46,
      }),
    };
  }

  // Andy Sneap C4-Style Dynamic Low-Mid Palm-Mute Controller (Phase-coherent LR4 95 / 260 Hz)
  class PalmMuteC4 {
    constructor(sr) {
      this.sr = sr;
      this.lp1a = new Biquad(); this.lp1b = new Biquad();
      this.hp1a = new Biquad(); this.hp1b = new Biquad();
      this.lp2a = new Biquad(); this.lp2b = new Biquad();
      this.hp2a = new Biquad(); this.hp2b = new Biquad();
      this.lowAp = new Biquad();
      this.busHp = new Biquad();
      this.busLp = new Biquad();
      this.envDb = -90;
      this.grLin = 1.0;
      this.configure({ on: true, lowHz: 95, highHz: 260, threshDb: -22, ratio: 4.5, maxCutDb: 5.5, attackMs: 6, releaseMs: 45, busHpfHz: 85, busLpfHz: 7600 });
    }
    reset() {
      for (const b of [this.lp1a, this.lp1b, this.hp1a, this.hp1b, this.lp2a, this.lp2b, this.hp2a, this.hp2b, this.lowAp, this.busHp, this.busLp]) b.reset();
      this.envDb = -90; this.grLin = 1.0;
    }
    configure(c) {
      const cfg = c || {};
      this.on = cfg.on !== false;
      const lo = clamp(cfg.lowHz ?? 95, 55, 160);
      const hi = clamp(cfg.highHz ?? 260, 170, 420);
      this.lp1a.set('lp', lo, this.sr, 0.7071); this.lp1b.set('lp', lo, this.sr, 0.7071);
      this.hp1a.set('hp', lo, this.sr, 0.7071); this.hp1b.set('hp', lo, this.sr, 0.7071);
      this.lp2a.set('lp', hi, this.sr, 0.7071); this.lp2b.set('lp', hi, this.sr, 0.7071);
      this.hp2a.set('hp', hi, this.sr, 0.7071); this.hp2b.set('hp', hi, this.sr, 0.7071);
      // 2nd-order allpass matched to LR4 split at `hi` keeps total sum flat to ±0.01 dB!
      this.lowAp.set('ap', hi, this.sr, 0.7071);
      this.busHpOn = (cfg.busHpfHz ?? 85) > 20;
      this.busLpOn = (cfg.busLpfHz ?? 7600) < 18000;
      if (this.busHpOn) this.busHp.set('hp', clamp(cfg.busHpfHz ?? 85, 25, 160), this.sr, 0.7071);
      if (this.busLpOn) this.busLp.set('lp', clamp(cfg.busLpfHz ?? 7600, 3500, 16000), this.sr, 0.7071);
      this.thresh = cfg.threshDb ?? -22;
      this.ratio = Math.max(1, cfg.ratio ?? 4.5);
      this.maxCutDb = Math.max(0, cfg.maxCutDb ?? 5.5);
      this.att = Math.exp(-1 / (Math.max(1, cfg.attackMs ?? 6) * 0.001 * this.sr));
      this.rel = Math.exp(-1 / (Math.max(10, cfg.releaseMs ?? 45) * 0.001 * this.sr));
      this.bypassSurgical = !!cfg.bypassSurgical;
    }
    tick(x) {
      if (!this.on) return x;
      const low = this.lowAp.tick(this.lp1b.tick(this.lp1a.tick(x)));
      const rest = this.hp1b.tick(this.hp1a.tick(x));
      const mid = this.lp2b.tick(this.lp2a.tick(rest));
      const high = this.hp2b.tick(this.hp2a.tick(rest));

      const inDb = linToDb(Math.abs(mid));
      const coef = inDb > this.envDb ? this.att : this.rel;
      this.envDb = coef * this.envDb + (1 - coef) * inDb;
      const over = this.envDb - this.thresh;
      let grDb = 0;
      if (over > 0) grDb = Math.min(this.maxCutDb, over * (1 - 1 / this.ratio));
      this.grLin = dbToLin(-grDb);

      // LR4 phase flips sign at each 2nd-order crossover; inverting low+mid/high sums back to +1
      let y = -low - (mid * this.grLin + high);
      if (!this.bypassSurgical) {
        if (this.busHpOn) y = this.busHp.tick(y);
        if (this.busLpOn) y = this.busLp.tick(y);
      }
      return y;
    }
  }

  // Dedicated Lead Time Rack (Ducked Ping-Pong Delay + 4-Head Binson Echorec Drum + 8-Line Hadamard FDN Plate)
  class LeadTimeRack {
    constructor(sr) {
      this.sr = sr;
      this.maxDel = Math.ceil(2.5 * sr) + 4;
      this.dL = new Float32Array(this.maxDel);
      this.dR = new Float32Array(this.maxDel);
      this.dIdx = 0;
      this.fbLpL = new Biquad(); this.fbLpR = new Biquad();
      this.fbHpL = new Biquad(); this.fbHpR = new Biquad();
      this.duckEnv = 0;
      this.duckAtt = Math.exp(-1 / (0.005 * sr));
      this.duckRel = Math.exp(-1 / (0.16 * sr));
      // 4-head Binson Echorec magnetic drum delay (74 ms default 1:2:3:4 or tempo-synced 16th/8th/8d/4)
      this.eLen = Math.ceil(1.6 * sr) + 8;
      this.eBuf = new Float32Array(this.eLen);
      this.eIdx = 0;
      this.eLp = new Biquad();
      this.eHp = new Biquad();
      this.eSync = false;
      this.eTaps = [0.074, 0.148, 0.222, 0.296].map((t) => Math.max(16, Math.round(t * sr)));
      const pLens = [1103, 1327, 1597, 1871, 2143, 2437, 2749, 3119].map((n) => Math.max(128, Math.round(n * sr / 48000)));
      this.pBufs = pLens.map((n) => new Float32Array(n));
      this.pIdx = new Int32Array(8);
      this.pLp = new Float32Array(8);
      this.pTmp = new Float32Array(8);
      this.bpm = 120;
      this.outL = 0; this.outR = 0;
      this.configure({});
    }
    reset() {
      this.dL.fill(0); this.dR.fill(0); this.dIdx = 0; this.duckEnv = 0;
      this.eBuf.fill(0); this.eIdx = 0; this.eLp.reset(); this.eHp.reset();
      for (let i = 0; i < 8; i++) { this.pBufs[i].fill(0); this.pIdx[i] = 0; this.pLp[i] = 0; }
    }
    setBpm(bpm) {
      this.bpm = clamp(Number(bpm) || 120, 40, 260);
      const spb = 60 / this.bpm;
      const mult = this.subdiv === '4' ? 1 : this.subdiv === '8d' ? 0.75 : 0.5;
      this.delL = Math.min(this.maxDel - 4, Math.round(clamp(spb * mult, 0.05, 2.4) * this.sr));
      this.delR = Math.min(this.maxDel - 4, Math.round(clamp(spb * mult * 0.75, 0.05, 2.4) * this.sr));
      if (this.eSync) {
        this.eTaps = [0.25, 0.5, 0.75, 1.0].map((m) => Math.min(this.eLen - 16, Math.max(16, Math.round(spb * m * this.sr))));
      } else {
        this.eTaps = [0.074, 0.148, 0.222, 0.296].map((t) => Math.max(16, Math.round(t * this.sr)));
      }
    }
    configure(c) {
      const cfg = c || {};
      this.dlOn = !!cfg.delayOn;
      this.subdiv = cfg.subdiv || '8d';
      this.dlFb = clamp(cfg.delayFb ?? 0.34, 0, 0.75);
      this.dlDuck = clamp(cfg.delayDuck ?? 0.65, 0, 0.92);
      this.dlMix = clamp(cfg.delayMix ?? 0.22, 0, 0.6);
      this.fbLpL.set('lp', 2800, this.sr, 0.7071);
      this.fbLpR.set('lp', 2800, this.sr, 0.7071);
      this.fbHpL.set('hp', 300, this.sr, 0.7071);
      this.fbHpR.set('hp', 300, this.sr, 0.7071);
      this.eOn = !!cfg.echorecOn;
      this.eSync = !!cfg.echorecSync;
      this.eFb = clamp(cfg.echorecFb ?? 0.42, 0, 0.78);
      this.eMix = clamp(cfg.echorecMix ?? 0.26, 0, 0.6);
      this.eLp.set('lp', 3300, this.sr, 0.7071);
      this.eHp.set('hp', 180, this.sr, 0.7071);
      this.rvOn = !!cfg.reverbOn;
      this.rvDecay = clamp(cfg.reverbDecay ?? 0.56, 0.05, 0.86);
      this.rvDamp = clamp(1 - Math.exp(-TAU * (cfg.reverbDampHz || 4200) / this.sr), 0.05, 0.95);
      this.rvMix = clamp(cfg.reverbMix ?? 0.20, 0, 0.55);
      this.setBpm(cfg.bpm || this.bpm);
    }
    tick(xL, xR = xL) {
      let outL = xL, outR = xR;
      const mono = 0.5 * (xL + xR);
      if (this.dlOn && this.dlMix > 0) {
        const ax = Math.abs(mono);
        this.duckEnv = ax > this.duckEnv ? this.duckAtt * this.duckEnv + (1 - this.duckAtt) * ax : this.duckRel * this.duckEnv + (1 - this.duckRel) * ax;
        const duck = 1 / (1 + this.dlDuck * this.duckEnv * 8.0);
        const tapL = this.dL[(this.dIdx - this.delL + this.maxDel) % this.maxDel];
        const tapR = this.dR[(this.dIdx - this.delR + this.maxDel) % this.maxDel];
        const fL = this.fbHpL.tick(this.fbLpL.tick(tapL));
        const fR = this.fbHpR.tick(this.fbLpR.tick(tapR));
        this.dL[this.dIdx] = mono + fR * this.dlFb;
        this.dR[this.dIdx] = fL * this.dlFb;
        outL += tapL * this.dlMix * duck;
        outR += tapR * this.dlMix * duck;
      } else {
        this.dL[this.dIdx] = 0; this.dR[this.dIdx] = 0;
      }
      this.dIdx = (this.dIdx + 1) % this.maxDel;

      if (this.eOn && this.eMix > 0) {
        const t1 = this.eBuf[(this.eIdx - this.eTaps[0] + this.eLen) % this.eLen];
        const t2 = this.eBuf[(this.eIdx - this.eTaps[1] + this.eLen) % this.eLen];
        const t3 = this.eBuf[(this.eIdx - this.eTaps[2] + this.eLen) % this.eLen];
        const t4 = this.eBuf[(this.eIdx - this.eTaps[3] + this.eLen) % this.eLen];
        const tapSum = t1 * 0.25 + t2 * 0.30 + t3 * 0.35 + t4 * 0.42;
        const fb = this.eHp.tick(this.eLp.tick(Math.tanh(tapSum * 1.12) * this.eFb));
        this.eBuf[this.eIdx] = mono + fb;
        outL += (t2 * 0.65 + t4 * 0.72) * this.eMix;
        outR += (t1 * 0.60 + t3 * 0.75) * this.eMix;
      } else {
        this.eBuf[this.eIdx] = 0;
      }
      this.eIdx = (this.eIdx + 1) % this.eLen;

      if (this.rvOn && this.rvMix > 0) {
        const v = this.pTmp;
        for (let i = 0; i < 8; i++) v[i] = this.pBufs[i][this.pIdx[i]];
        const wetL = (v[0] + v[2] + v[4] + v[6]) * 0.28;
        const wetR = (v[1] + v[3] + v[5] + v[7]) * 0.28;
        for (let step = 1; step < 8; step <<= 1) {
          for (let i = 0; i < 8; i += step << 1) {
            for (let j = i; j < i + step; j++) {
              const a = v[j], b = v[j + step];
              v[j] = a + b; v[j + step] = a - b;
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
      this.outL = outL; this.outR = outR;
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
      this.mix = clamp(cfg.mix ?? 0.46, 0, 1);
      this.feedback = clamp(cfg.feedback ?? 0.22, 0, 0.65);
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

  // 15 IPS Studer-Style Analog Tape (72 Hz Head Bump + NAB Pre/De-Emphasis Hysteresis + Micro-Flutter)
  class AnalogTape15IPS {
    constructor(sr) {
      this.sr = sr;
      this.bumpBq = new Biquad();
      this.preEq = new Biquad();
      this.deEq = new Biquad();
      this.rolloff = new Biquad();
      this.lfoPhase = 0;
      this.on = false;
      this.drive = 0.35;
      this.flutterAmt = 0.02;
      this.bumpBq.set('peak', 72, sr, 0.9, 1.8);
      this.preEq.set('hs', 3200, sr, 0.7071, 4.2);
      this.deEq.set('hs', 3200, sr, 0.7071, -4.2);
      this.rolloff.set('lp', 14500, sr, 0.7071);
    }
    reset() {
      this.bumpBq.reset(); this.preEq.reset(); this.deEq.reset(); this.rolloff.reset();
      this.lfoPhase = 0;
    }
    configure(c) {
      const cfg = c || {};
      this.on = !!cfg.on;
      this.drive = clamp(cfg.drive ?? 0.35, 0, 1);
      const bumpDb = clamp(cfg.bumpDb ?? 1.8, 0, 4.5);
      this.flutterAmt = clamp(cfg.flutterAmt ?? 0.018, 0, 0.08);
      this.bumpBq.set('peak', 72, this.sr, 0.9, bumpDb);
    }
    tick(x) {
      if (!this.on) return x;
      this.lfoPhase = (this.lfoPhase + 1.35 / this.sr) % 1;
      const mod = 1 + this.flutterAmt * (Math.sin(TAU * this.lfoPhase) * 0.65 + Math.sin(TAU * this.lfoPhase * 2.71) * 0.35);
      const pre = this.preEq.tick(this.bumpBq.tick(x));
      const g = 1.1 + this.drive * 1.65;
      const sat = Math.tanh(pre * g + 0.025 * pre * pre) / g;
      return this.rolloff.tick(this.deEq.tick(sat)) * mod;
    }
  }

  // Post-Cab Era Studio Hardware Rack (Metal Surgical Notches / 70s Phase 90 + 15 IPS Tape / 80s Hot Console)
  class EraStudioRack {
    constructor(sr) {
      this.sr = sr;
      this.phaser = new Phase90Stage(sr);
      this.tape = new AnalogTape15IPS(sr);
      this.fizzA = new Biquad();
      this.fizzB = new Biquad();
      this.mudDip = new Biquad();
      this.hiPolish = new Biquad();
      this.consLow = new Biquad();
      this.consBite = new Biquad();
      this.configure({});
    }
    reset() {
      this.phaser.reset(); this.tape.reset();
      this.fizzA.reset(); this.fizzB.reset(); this.mudDip.reset();
      this.hiPolish.reset(); this.consLow.reset(); this.consBite.reset();
    }
    configure(c) {
      const cfg = c || {};
      this.mode = cfg.mode || 'modern_metal';
      this.fizzOn = !!cfg.fizzNotch;
      this.lowMidClean = !!cfg.lowMidClean;
      this.hiPolishOn = !!cfg.hiPolishHz;
      this.consoleDrive = clamp(cfg.consoleDrive ?? 0, 0, 1);

      const hzA = clamp(cfg.fizzHzA ?? 3850, 2200, 7000);
      const hzB = clamp(cfg.fizzHzB ?? 5300, 2800, 8500);
      const notchDb = clamp(cfg.fizzCutDb ?? -4.2, -10, 0);
      this.fizzA.set('peak', hzA, this.sr, 5.5, notchDb);
      this.fizzB.set('peak', hzB, this.sr, 5.5, notchDb * 0.82);
      this.mudDip.set('peak', 210, this.sr, 1.4, -1.8);
      this.hiPolish.set('lp', clamp(cfg.hiPolishHz ?? 8600, 4500, 18000), this.sr, 0.7071);

      // 80s Neve/API hot desk EQ + harmonic push
      this.consLow.set('ls', 58, this.sr, 0.7071, 1.6);
      this.consBite.set('peak', 4200, this.sr, 0.9, 1.4);

      this.phaser.configure(cfg.phaser || { on: false });
      this.tape.configure(cfg.tape || { on: false });
    }
    tick(x) {
      let s = x;
      if (this.phaser.on) s = this.phaser.tick(s);
      if (this.fizzOn) s = this.fizzB.tick(this.fizzA.tick(s));
      if (this.lowMidClean) s = this.mudDip.tick(s);
      if (this.hiPolishOn) s = this.hiPolish.tick(s);
      if (this.consoleDrive > 0) {
        s = this.consBite.tick(this.consLow.tick(s));
        const d = 0.65 + this.consoleDrive * 0.95;
        s = Math.tanh(s * d + 0.025 * s * s) / d;
      }
      if (this.tape.on) s = this.tape.tick(s);
      return s;
    }
  }

  // Genre-Calibrated Metal Rig Presets (all $0 / 100% Interval-owned IRs & circuits)
  const METAL_PRESETS = {
    thrash_80s: {
      name: '80s Bay Area Thrash',
      ampMode: 'whitebox',
      inGain: 1.0,
      outGain: 0.46,
      pedal: { on: true, model: 'ts808', drive: 0.25, tone: 0.65, level: 1.15, tightHz: 230, mix: 0.92 },
      amp: { model: 'jcm800_2203', gain: 0.72, tight: 0.60, bass: 0.52, mid: 0.36, treble: 0.66, presence: 0.64, depth: 0.52, master: 0.72, sag: 0.14, geq: [0, -1, -2.5, 1.5, 1.0] },
      gate: { on: true, openDb: -51, closeDb: -59, attackMs: 0.4, holdMs: 26, releaseMs: 32, envRelMs: 12 },
      cab: { irA: 'marshall_1960_t75', irB: 'mesa_os_v30_57', blend: 0.32, bypass: false },
      c4: { on: true, lowHz: 95, highHz: 250, threshDb: -21, ratio: 4.0, maxCutDb: 4.5, attackMs: 6, releaseMs: 42, busHpfHz: 85, busLpfHz: 6600 },
      time: { delayOn: false, reverbOn: false },
    },
    djent_modern: {
      name: 'Modern Extended-Range Djent / Thall',
      ampMode: 'whitebox',
      inGain: 0.76,
      outGain: 0.46,
      pedal: { on: true, model: 'grind33', drive: 0.14, tone: 0.74, level: 1.05, tightHz: 235, mix: 0.92 },
      amp: { model: 'diezel_modern', gain: 0.58, tight: 0.76, bass: 0.58, mid: 0.46, treble: 0.64, presence: 0.66, depth: 0.62, master: 0.65, sag: 0.10, geq: [1.5, -2.5, 0.8, 2.2, 1.5] },
      gate: { on: true, openDb: -53, closeDb: -61, attackMs: 0.35, holdMs: 12, releaseMs: 15, envRelMs: 2.2 },
      cab: { irA: 'mesa_os_v30_57', irB: 'mesa_os_v30_121', blend: 0.26, bypass: false },
      c4: { on: true, lowHz: 95, highHz: 260, threshDb: -23, ratio: 5.2, maxCutDb: 6.2, attackMs: 5, releaseMs: 38, busHpfHz: 62, busLpfHz: 7400 },
      time: { delayOn: false, reverbOn: false },
    },
    melodeath_5150: {
      name: 'Melodeath / Metalcore 5150',
      ampMode: 'whitebox',
      inGain: 1.05,
      outGain: 0.45,
      pedal: { on: true, model: 'ts808', drive: 0.16, tone: 0.68, level: 1.25, tightHz: 270, mix: 0.95 },
      amp: { model: 'peavey_5150', gain: 0.66, tight: 0.72, bass: 0.50, mid: 0.52, treble: 0.60, presence: 0.62, depth: 0.56, master: 0.68, sag: 0.12, geq: [0, -1.5, 0.8, 1.8, 0] },
      gate: { on: true, openDb: -50, closeDb: -58, attackMs: 0.35, holdMs: 25, releaseMs: 30, envRelMs: 11 },
      cab: { irA: 'mesa_os_v30_57', irB: 'zilla_dv77_57', blend: 0.38, bypass: false },
      c4: { on: true, lowHz: 95, highHz: 255, threshDb: -22, ratio: 4.5, maxCutDb: 5.2, attackMs: 6, releaseMs: 42, busHpfHz: 85, busLpfHz: 6500 },
      time: { delayOn: false, reverbOn: false },
    },
    doom_sludge: {
      name: 'Sludge / Doom Wall',
      ampMode: 'whitebox',
      inGain: 1.0,
      outGain: 0.36,
      pedal: { on: true, model: 'fuzz', drive: 0.58, tone: 0.45, level: 1.05, tightHz: 70, mix: 0.85 },
      amp: { model: 'sunn_doom', gain: 0.76, tight: 0.22, bass: 0.68, mid: 0.56, treble: 0.46, presence: 0.44, depth: 0.72, master: 0.82, sag: 0.28, geq: [2.0, 0.5, 1.0, -1.0, -2.5] },
      gate: { on: true, openDb: -55, closeDb: -63, attackMs: 0.5, holdMs: 38, releaseMs: 55, envRelMs: 15 },
      cab: { irA: 'orange_ppc_dark', irB: 'marshall_gb_421', blend: 0.35, bypass: false },
      c4: { on: true, lowHz: 85, highHz: 220, threshDb: -19, ratio: 3.0, maxCutDb: 3.5, attackMs: 10, releaseMs: 65, busHpfHz: 62, busLpfHz: 5600 },
      time: { delayOn: false, reverbOn: false },
    },
    prog_lead: {
      name: 'Liquid Prog Solo Lead',
      ampMode: 'whitebox',
      inGain: 1.08,
      outGain: 0.42,
      pedal: { on: true, model: 'ts808', drive: 0.32, tone: 0.58, level: 1.20, tightHz: 250, mix: 0.90 },
      amp: { model: 'mesa_recto', gain: 0.74, tight: 0.65, bass: 0.46, mid: 0.68, treble: 0.56, presence: 0.52, depth: 0.45, master: 0.72, sag: 0.20, geq: [-1.5, -0.5, 2.2, 2.6, -1.2] },
      gate: { on: true, openDb: -54, closeDb: -62, attackMs: 0.4, holdMs: 42, releaseMs: 60, envRelMs: 14 },
      cab: { irA: 'lead_v30_warm', irB: 'mesa_os_v30_121', blend: 0.30, bypass: false },
      c4: { on: true, lowHz: 100, highHz: 260, threshDb: -20, ratio: 3.2, maxCutDb: 3.5, attackMs: 8, releaseMs: 55, busHpfHz: 100, busLpfHz: 6000 },
      time: { delayOn: true, subdiv: '8d', delayFb: 0.34, delayDuck: 0.68, delayMix: 0.22, reverbOn: true, reverbDecay: 0.54, reverbDampHz: 4000, reverbMix: 0.18 },
    },
    nam_hybrid_djent: {
      name: 'Hybrid Hardware NAM · Djent / Thall (SLO + Herbert)',
      ampMode: 'nam',
      namModel: 'volum-herbert.json',
      inGain: 0.16,
      outGain: 1.35,
      pedal: { on: true, model: 'grind33', drive: 0.04, tone: 0.72, level: 0.85, tightHz: 215, mix: 0.86 },
      amp: { model: 'diezel_modern', gain: 0.55, bass: 0.54, mid: 0.50, treble: 0.54, presence: 0.55, depth: 0.54, geq: [0.8, -1.8, 0.6, 1.8, 0.8] },
      gate: { on: true, openDb: -54, closeDb: -62, attackMs: 0.3, holdMs: 24, releaseMs: 24, envRelMs: 2.5 },
      cab: { irA: 'mesa_os_v30_57', irB: 'mesa_os_v30_121', blend: 0.25, bypass: true },
      c4: { on: true, lowHz: 95, highHz: 255, threshDb: -22, ratio: 4.5, maxCutDb: 5.0, attackMs: 5, releaseMs: 42, busHpfHz: 62, busLpfHz: 8400 },
      era: { mode: 'modern_metal', fizzNotch: true, lowMidClean: true, hiPolishHz: 9400 },
      time: { delayOn: false, reverbOn: false },
    },
    nam_quad_outer_djent: {
      name: 'Quad Outer Layer · Thall / Djent (Dark 121+77)',
      ampMode: 'nam',
      namModel: 'volum-slo.json',
      inGain: 0.14,
      outGain: 1.24,
      pedal: { on: true, model: 'grind33', drive: 0.02, tone: 0.56, level: 0.80, tightHz: 225, mix: 0.85 },
      amp: { model: 'diezel_modern', gain: 0.48, bass: 0.50, mid: 0.54, treble: 0.48, presence: 0.46, depth: 0.50, geq: [-0.8, -2.2, 0.8, 0.8, -1.5] },
      gate: { on: true, openDb: -54, closeDb: -62, attackMs: 0.3, holdMs: 24, releaseMs: 24, envRelMs: 2.2 },
      cab: { irA: 'mesa_os_v30_121', irB: 'zilla_dv77_57', blend: 0.45, bypass: true },
      c4: { on: true, lowHz: 100, highHz: 265, threshDb: -22, ratio: 4.8, maxCutDb: 5.2, attackMs: 5, releaseMs: 40, busHpfHz: 85, busLpfHz: 6900 },
      era: { mode: 'modern_metal', fizzNotch: true, lowMidClean: true, hiPolishHz: 7600 },
      time: { delayOn: false, reverbOn: false },
    },
    nam_thrash_2203: {
      name: 'Hardware NAM · 80s Thrash (JMP 2203 / SLO)',
      ampMode: 'nam',
      namModel: 'volum-2203.json',
      inGain: 0.28,
      outGain: 1.34,
      pedal: { on: true, model: 'ts808', drive: 0.12, tone: 0.68, level: 0.90, tightHz: 195, mix: 0.86 },
      amp: { model: 'jcm800_2203', gain: 0.60, bass: 0.55, mid: 0.42, treble: 0.56, presence: 0.58, depth: 0.56, geq: [1.6, -1.0, -3.0, 1.8, 1.5] },
      gate: { on: true, openDb: -55, closeDb: -63, attackMs: 0.35, holdMs: 26, releaseMs: 26, envRelMs: 3.0 },
      cab: { irA: 'marshall_1960_t75', irB: 'mesa_os_v30_57', blend: 0.3, bypass: true },
      c4: { on: true, lowHz: 95, highHz: 250, threshDb: -21, ratio: 4.0, maxCutDb: 4.6, attackMs: 6, releaseMs: 42, busHpfHz: 65, busLpfHz: 8400 },
      era: { mode: 'modern_metal', fizzNotch: true, lowMidClean: false, hiPolishHz: 9400 },
      time: { delayOn: false, reverbOn: false },
    },
    nam_melodeath_slo: {
      name: 'Hardware NAM · Melodeath (SLO100 / Herbert)',
      ampMode: 'nam',
      namModel: 'volum-slo.json',
      inGain: 0.18,
      outGain: 1.32,
      pedal: { on: true, model: 'ts808', drive: 0.06, tone: 0.68, level: 0.88, tightHz: 210, mix: 0.86 },
      amp: { model: 'peavey_5150', gain: 0.55, bass: 0.52, mid: 0.50, treble: 0.55, presence: 0.56, depth: 0.54, geq: [0.8, -1.5, 0.8, 1.8, 0.8] },
      gate: { on: true, openDb: -55, closeDb: -63, attackMs: 0.3, holdMs: 26, releaseMs: 26, envRelMs: 3.0 },
      cab: { irA: 'mesa_os_v30_57', irB: 'zilla_dv77_57', blend: 0.35, bypass: true },
      c4: { on: true, lowHz: 95, highHz: 255, threshDb: -22, ratio: 4.2, maxCutDb: 4.8, attackMs: 6, releaseMs: 42, busHpfHz: 65, busLpfHz: 8400 },
      era: { mode: 'modern_metal', fizzNotch: true, lowMidClean: true, hiPolishHz: 9400 },
      time: { delayOn: false, reverbOn: false },
    },
    nam_doom_fuzz: {
      name: 'Hardware NAM · Doom / Sludge Fuzz',
      ampMode: 'nam',
      namModel: 'volum-herbert.json',
      inGain: 0.24,
      outGain: 1.26,
      pedal: { on: true, model: 'fuzz', drive: 0.34, tone: 0.48, level: 0.72, tightHz: 65, mix: 0.72 },
      amp: { model: 'sunn_doom', gain: 0.62, bass: 0.62, mid: 0.54, treble: 0.46, presence: 0.45, depth: 0.68, geq: [2.4, 0.8, 0.6, -1.0, -2.2] },
      gate: { on: true, openDb: -58, closeDb: -66, attackMs: 0.5, holdMs: 32, releaseMs: 45, envRelMs: 5.0 },
      cab: { irA: 'orange_ppc_dark', irB: 'marshall_gb_421', blend: 0.35, bypass: true },
      c4: { on: true, lowHz: 85, highHz: 225, threshDb: -20, ratio: 3.0, maxCutDb: 3.4, attackMs: 9, releaseMs: 60, busHpfHz: 52, busLpfHz: 6500 },
      time: { delayOn: false, reverbOn: false },
    },
    nam_prog_lead: {
      name: 'Hardware NAM · Liquid Prog Solo Lead (SLO100)',
      ampMode: 'nam',
      namModel: 'volum-slo.json',
      inGain: 0.20,
      outGain: 1.40,
      pedal: { on: true, model: 'ts808', drive: 0.12, tone: 0.60, level: 0.90, tightHz: 190, mix: 0.86 },
      amp: { model: 'mesa_recto', gain: 0.58, bass: 0.48, mid: 0.62, treble: 0.52, presence: 0.52, depth: 0.48, geq: [-1.0, -0.4, 2.2, 2.4, -0.8] },
      gate: { on: true, openDb: -58, closeDb: -66, attackMs: 0.4, holdMs: 35, releaseMs: 55, envRelMs: 5.0 },
      cab: { irA: 'lead_v30_warm', irB: 'mesa_os_v30_121', blend: 0.30, bypass: true },
      c4: { on: true, lowHz: 100, highHz: 260, threshDb: -20, ratio: 3.0, maxCutDb: 3.2, attackMs: 8, releaseMs: 55, busHpfHz: 90, busLpfHz: 6900 },
      time: { delayOn: true, subdiv: '8d', delayFb: 0.34, delayDuck: 0.68, delayMix: 0.22, reverbOn: true, reverbDecay: 0.54, reverbDampHz: 4000, reverbMix: 0.18 },
    },
    prog_70s_clean: {
      name: '1970s Prog Clean · Hiwatt DR103 + Phase 90 + Echorec + 15 IPS',
      ampMode: 'whitebox',
      inGain: 1.05,
      outGain: 2.20,
      pedal: { on: false, model: 'rat', drive: 0.05, tone: 0.72, level: 1.0, tightHz: 65, mix: 1.0 },
      amp: { model: 'hiwatt_clean', gain: 0.34, tight: 0.25, master: 0.48, bass: 0.54, mid: 0.58, treble: 0.68, presence: 0.64, depth: 0.46, geq: [0.4, -0.6, 1.0, 1.6, 1.0] },
      gate: { on: true, openDb: -66, closeDb: -74, attackMs: 1.0, holdMs: 95, releaseMs: 140, envRelMs: 10.0 },
      cab: { irA: 'marshall_gb_421', irB: 'lead_v30_warm', blend: 0.28, bypass: false },
      c4: { on: false, lowHz: 90, highHz: 230, threshDb: -16, ratio: 2.0, maxCutDb: 2.0, attackMs: 12, releaseMs: 80, busHpfHz: 55, busLpfHz: 9800 },
      era: {
        mode: 'prog_70s',
        phaser: { on: true, rateHz: 0.28, mix: 0.24, feedback: 0.14 },
        tape: { on: true, drive: 0.26, bumpDb: 1.4, flutterAmt: 0.008 },
        hiPolishHz: 11200,
      },
      time: { delayOn: false, echorecOn: false, reverbOn: true, reverbDecay: 0.56, reverbDampHz: 3800, reverbMix: 0.16 },
    },
    prog_70s_lead: {
      name: '1970s Prog Lead · Rams-Head Muff + Hiwatt + Echorec + EMT Plate',
      ampMode: 'whitebox',
      inGain: 0.90,
      outGain: 1.12,
      pedal: { on: true, model: 'muff', drive: 0.46, tone: 0.58, level: 0.82, tightHz: 80, mix: 0.88 },
      amp: { model: 'hiwatt_clean', gain: 0.56, tight: 0.32, master: 0.58, bass: 0.54, mid: 0.66, treble: 0.54, presence: 0.50, depth: 0.46, geq: [-0.8, 0.5, 2.2, 2.6, -1.2] },
      gate: { on: true, openDb: -66, closeDb: -74, attackMs: 1.0, holdMs: 110, releaseMs: 160, envRelMs: 10.0 },
      cab: { irA: 'marshall_gb_421', irB: 'lead_v30_warm', blend: 0.42, bypass: false },
      c4: { on: false, lowHz: 95, highHz: 240, threshDb: -18, ratio: 2.5, maxCutDb: 2.5, attackMs: 10, releaseMs: 70, busHpfHz: 75, busLpfHz: 7600 },
      era: {
        mode: 'prog_70s',
        phaser: { on: true, rateHz: 0.32, mix: 0.22, feedback: 0.16 },
        tape: { on: true, drive: 0.36, bumpDb: 1.8, flutterAmt: 0.010 },
        hiPolishHz: 8400,
      },
      time: { delayOn: false, echorecOn: true, echorecSync: true, bpm: 112, echorecFb: 0.36, echorecMix: 0.24, reverbOn: true, reverbDecay: 0.64, reverbDampHz: 3500, reverbMix: 0.22 },
    },
    nam_punk_80s: {
      name: '1980s Punk · RAT + JCM800 2203 NAM + Hot Console',
      ampMode: 'nam',
      namModel: 'volum-2203.json',
      inGain: 0.19,
      outGain: 1.24,
      pedal: { on: true, model: 'rat', drive: 0.14, tone: 0.56, level: 0.78, tightHz: 140, mix: 0.85 },
      amp: { model: 'jcm800_2203', gain: 0.62, bass: 0.56, mid: 0.64, treble: 0.60, presence: 0.62, depth: 0.52, geq: [1.8, 0.8, 1.4, 1.2, -1.2] },
      gate: { on: true, openDb: -56, closeDb: -64, attackMs: 0.4, holdMs: 32, releaseMs: 34, envRelMs: 3.5 },
      cab: { irA: 'marshall_1960_t75', irB: 'marshall_gb_421', blend: 0.40, bypass: true },
      c4: { on: true, lowHz: 95, highHz: 245, threshDb: -18, ratio: 3.2, maxCutDb: 3.2, attackMs: 7, releaseMs: 48, busHpfHz: 75, busLpfHz: 8400 },
      era: { mode: 'punk_80s', fizzNotch: false, lowMidClean: false, hiPolishHz: 9000, consoleDrive: 0.18 },
      time: { delayOn: false, reverbOn: false },
    },
    punk_80s_jcm: {
      name: '1980s Punk · RAT + White-Box 2203 + Neve Console',
      ampMode: 'whitebox',
      inGain: 0.98,
      outGain: 1.18,
      pedal: { on: true, model: 'rat', drive: 0.42, tone: 0.68, level: 0.96, tightHz: 155, mix: 0.90 },
      amp: { model: 'jcm800_2203', gain: 0.74, tight: 0.52, master: 0.78, bass: 0.56, mid: 0.64, treble: 0.60, presence: 0.62, depth: 0.52, geq: [1.0, 0.2, 1.5, 2.0, 0.6] },
      gate: { on: true, openDb: -56, closeDb: -64, attackMs: 0.4, holdMs: 32, releaseMs: 34, envRelMs: 3.5 },
      cab: { irA: 'marshall_1960_t75', irB: 'marshall_gb_421', blend: 0.45, bypass: false },
      c4: { on: true, lowHz: 95, highHz: 245, threshDb: -18, ratio: 3.0, maxCutDb: 3.0, attackMs: 7, releaseMs: 48, busHpfHz: 75, busLpfHz: 8800 },
      era: { mode: 'punk_80s', fizzNotch: false, lowMidClean: false, hiPolishHz: 9400, consoleDrive: 0.40 },
      time: { delayOn: false, reverbOn: false },
    },
  };

  class MetalRigChannel {
    constructor(sr = 48000, preset = METAL_PRESETS.djent_modern, opts = {}) {
      this.sr = sr;
      this.oversampleMode = opts.oversampleMode === '2x' ? '2x' : '4x';
      const osMult = this.oversampleMode === '2x' ? 2 : 4;
      this.os = new Oversampler4x();
      this.pedal = new PedalRack4x(sr * osMult);
      this.amp = new WhiteBoxAmp4x(sr * osMult, sr);
      this.gate = new KeyedNoiseGate(sr);
      this.cab = new CabConvolver(16);
      this.c4 = new PalmMuteC4(sr);
      this.era = new EraStudioRack(sr);
      this.time = new LeadTimeRack(sr);
      this.irs = buildBuiltinCabIRs(sr);
      this.customIRs = {};
      this.tmpGate = new Float64Array(128);
      this.tmpPre = new Float64Array(128);
      this.tmpCab = new Float64Array(128);
      this.ampMode = 'whitebox';
      this.inGain = 1.0;
      this.outGain = 1.0;
      this.loadPreset(preset);
    }
    registerIR(name, samples) {
      this.customIRs[name] = Float64Array.from(samples);
    }
    getIR(name) {
      return this.customIRs[name] || this.irs[name] || this.irs.mesa_os_v30_57;
    }
    reset() {
      this.os.reset(); this.pedal.reset(); this.amp.reset();
      this.gate.reset(); this.cab.reset(); this.c4.reset(); this.era.reset(); this.time.reset();
    }
    loadPreset(presetOrId) {
      const p = typeof presetOrId === 'string' ? (METAL_PRESETS[presetOrId] || METAL_PRESETS.djent_modern) : (presetOrId || METAL_PRESETS.djent_modern);
      this.ampMode = p.ampMode || 'whitebox';
      this.inGain = p.inGain ?? 1.0;
      this.outGain = p.outGain ?? 1.0;
      if (p.pedal) this.pedal.configure(p.pedal);
      if (p.amp) this.amp.configure(p.amp);
      if (p.gate) this.gate.configure(p.gate);
      if (p.cab) {
        this.cab.bypass = !!p.cab.bypass;
        this.cab.loadIR(this.getIR(p.cab.irA), p.cab.irB ? this.getIR(p.cab.irB) : null, p.cab.blend || 0);
      }
      if (p.c4) this.c4.configure(p.c4);
      this.era.configure(p.era || {});
      if (p.time) this.time.configure(p.time);
    }
    // Processes a block (must be <= 128 samples for tmp arrays; automatically chunks larger buffers)
    processBlock(inBuf, outL, outR = null, namCallback = null) {
      const total = inBuf.length;
      const use2x = this.oversampleMode === '2x';
      for (let off = 0; off < total; off += 128) {
        const len = Math.min(128, total - off);
        const pre = len === 128 ? this.tmpPre : this.tmpPre.subarray(0, len);
        const gates = len === 128 ? this.tmpGate : this.tmpGate.subarray(0, len);
        const cabOut = len === 128 ? this.tmpCab : this.tmpCab.subarray(0, len);

        if (this.ampMode === 'nam' && typeof namCallback === 'function') {
          for (let i = 0; i < len; i++) {
            const rawDi = inBuf[off + i];
            // Sidechain tracks raw unscaled DI so sweet-spot NAM input trim never breaks gate threshold
            gates[i] = this.gate.tickDetector(rawDi);
            const x = rawDi * this.inGain;
            pre[i] = use2x
              ? this.os.processSample2x(x, (s) => this.pedal.tick4x(s))
              : this.os.processSample(x, (s) => this.pedal.tick4x(s));
          }
          namCallback(pre, pre, len);
          for (let i = 0; i < len; i++) {
            pre[i] = this.amp.tickPostBase(pre[i], !this.cab.bypass) * gates[i];
          }
        } else {
          for (let i = 0; i < len; i++) {
            const rawDi = inBuf[off + i];
            const g = this.gate.tickDetector(rawDi);
            const x = rawDi * this.inGain;
            const raw = use2x
              ? this.os.processSample2x(x, (s) => this.amp.tickPre4x(this.pedal.tick4x(s)))
              : this.os.processSample(x, (s) => this.amp.tickPre4x(this.pedal.tick4x(s)));
            pre[i] = this.amp.tickPostBase(raw) * g;
          }
        }

        this.cab.processBlock(pre, cabOut, len);

        for (let i = 0; i < len; i++) {
          const y = this.era.tick(this.c4.tick(cabOut[i]) * this.outGain);
          this.time.tick(y, y);
          outL[off + i] = this.time.outL;
          if (outR) outR[off + i] = this.time.outR;
        }
      }
    }
  }

  // Transparent soft-knee safety limiter at 0.90 so live sliders never hard-clip DAC
  function softCeil(x) {
    const ax = x < 0 ? -x : x;
    if (ax <= 0.80) return x;
    const s = 0.80 + 0.14 * Math.tanh((ax - 0.80) / 0.14);
    return x < 0 ? -s : s;
  }

  // Register AudioWorkletProcessor in browser audio thread (2x oversampling for rock-solid zero-underrun playback)
  if (typeof AudioWorkletProcessor !== 'undefined' && typeof registerProcessor === 'function') {
    class IntervalMetalProcessor extends AudioWorkletProcessor {
      constructor(options) {
        super();
        const po = (options && options.processorOptions) || {};
        this.mode = po.mode === 'pre' || po.mode === 'post' ? po.mode : 'full';
        this.rig = new MetalRigChannel(sampleRate, po.preset || 'djent_modern', { oversampleMode: '2x' });
        this.bypass = false;
        this.pan = clamp(po.pan ?? 0, -1, 1);
        this.inBuf = new Float32Array(128);
        this.sideBuf = new Float32Array(128);
        this.outL = new Float32Array(128);
        this.outR = new Float32Array(128);
        this.port.onmessage = (e) => {
          const d = e.data;
          if (!d) return;
          if (d.type === 'preset') this.rig.loadPreset(d.preset);
          else if (d.type === 'bpm') this.rig.time.setBpm(d.bpm);
          else if (d.type === 'bypass') this.bypass = !!d.on;
          else if (d.type === 'pan') this.pan = clamp(Number(d.pan) || 0, -1, 1);
          else if (d.type === 'ir' && d.name && d.samples) this.rig.registerIR(d.name, d.samples);
        };
      }
      process(inputs, outputs) {
        const inp = inputs[0];
        const out = outputs[0];
        if (!out || !out.length) return true;
        const inL = inp && inp[0] ? inp[0] : null;
        const inR = inp && inp[1] ? inp[1] : null;
        const oL = out[0], oR = out[1] || null;
        const len = oL.length;
        if (!inL) { oL.fill(0); if (oR) oR.fill(0); return true; }
        if (this.bypass) {
          if (this.mode === 'pre') { oL.set(inL); if (oR) oR.set(inL); return true; }
          if (this.mode === 'post' && inR) { oL.set(inR); if (oR) oR.set(inR); return true; }
          oL.set(inL); if (oR) oR.set(inL); return true;
        }
        const tmpIn = len === 128 ? this.inBuf : new Float32Array(len);
        const tmpL = len === 128 ? this.outL : new Float32Array(len);
        const tmpR = len === 128 ? this.outR : new Float32Array(len);
        tmpIn.set(inL);
        if (this.mode === 'pre') {
          const rig = this.rig;
          for (let i = 0; i < len; i++) {
            const rawDi = tmpIn[i];
            const x = rawDi * rig.inGain;
            oL[i] = rig.os.processSample2x(x, (s) => rig.pedal.tick4x(s));
            if (oR) oR[i] = rawDi; // raw unscaled DI sidechain for post-amp keyed gate
          }
          return true;
        }
        if (this.mode === 'post') {
          const rig = this.rig;
          const side = inR || tmpIn;
          for (let i = 0; i < len; i++) {
            const g = rig.gate.tickDetector(side[i]);
            tmpL[i] = rig.amp.tickPostBase(tmpIn[i], !rig.cab.bypass) * g;
          }
          rig.cab.processBlock(tmpL, tmpR, len);
          for (let i = 0; i < len; i++) {
            const y = rig.era.tick(rig.c4.tick(tmpR[i]) * rig.outGain);
            rig.time.tick(y, y);
            tmpL[i] = rig.time.outL;
            tmpR[i] = rig.time.outR;
          }
        } else {
          this.rig.processBlock(tmpIn, tmpL, tmpR);
        }
        if (oR && !this.rig.time.dlOn && !this.rig.time.rvOn && !this.rig.time.eOn) {
          const gL = Math.cos((this.pan + 1) * Math.PI * 0.25);
          const gR = Math.sin((this.pan + 1) * Math.PI * 0.25);
          for (let i = 0; i < len; i++) { oL[i] = softCeil(tmpL[i] * gL); oR[i] = softCeil(tmpL[i] * gR); }
        } else {
          for (let i = 0; i < len; i++) {
            oL[i] = softCeil(tmpL[i]);
            if (oR) oR[i] = softCeil(tmpR[i]);
          }
        }
        return true;
      }
    }
    registerProcessor('interval-metal-dsp', IntervalMetalProcessor);
  }

  const exportsObj = {
    Oversampler4x,
    PedalRack4x,
    WhiteBoxAmp4x,
    KeyedNoiseGate,
    CabConvolver,
    buildBuiltinCabIRs,
    PalmMuteC4,
    LeadTimeRack,
    EraStudioRack,
    MetalRigChannel,
    METAL_PRESETS,
    GEQ_FREQS,
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = exportsObj;
  if (root) root.IntervalMetalDSP = exportsObj;
})(typeof globalThis !== 'undefined' ? globalThis : this);
