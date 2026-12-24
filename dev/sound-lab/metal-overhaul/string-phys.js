/* Interval · 48 kHz 8-String Dual-Polarization Physical Modeling Metal Guitar (`StringPhys8`)
 * Frontier DSP architecture grounded in DAFx / IEEE / JAES acoustics research:
 *  - Bidirectional displacement waveguides with dual orthogonal polarizations (V + H, beating & 2-stage decay)
 *  - Cascaded 1st-order stiffness dispersion allpass filters (Rauhala & Valimaki, fret-scaled B inharmonicity)
 *  - Energy-based Kirchhoff-Carrier nonlinear tension modulation (Bank, DAFx-09)
 *  - Continuous bridge palm-mute impedance junction (damping + LPF + flesh-compliance pitch shift + palmLift)
 *  - Unilateral fret-buzz collision scattering on vertical polarization (Evangelista & Eckerholm, IEEE 2010)
 *  - Plectrum slip-stick contact damping + wound-wire micro-scrape chirp + optional commuted real pick residual
 *  - Bridge sympathetic cross-coupling & fret-shift wound-wire finger slide squeaks
 *  - Dual-coil spatial aperture + nonlinear magnetic flux Faraday dPhi/dt + loaded RLC humbucker (Paiva et al. JAES 2012)
 */

export const DEFAULT_8_STRING_TUNING = [30, 35, 40, 45, 50, 55, 59, 64]; // F#1 B1 E2 A2 D3 G3 B3 E4

// String physical specs for a 27" (686 mm) extended-range metal guitar
const STRING_SPECS = [
  { gauge: 0.074, wound: true, dispC: -0.58, openT60H: 7.4, openT60V: 3.1, lossA: 0.070, tensionKappa: 0.055, fretClear: 0.36 }, // F#1
  { gauge: 0.056, wound: true, dispC: -0.54, openT60H: 7.0, openT60V: 2.9, lossA: 0.064, tensionKappa: 0.050, fretClear: 0.38 }, // B1
  { gauge: 0.046, wound: true, dispC: -0.48, openT60H: 6.5, openT60V: 2.7, lossA: 0.056, tensionKappa: 0.044, fretClear: 0.41 }, // E2
  { gauge: 0.036, wound: true, dispC: -0.42, openT60H: 6.0, openT60V: 2.5, lossA: 0.048, tensionKappa: 0.038, fretClear: 0.44 }, // A2
  { gauge: 0.026, wound: true, dispC: -0.36, openT60H: 5.5, openT60V: 2.3, lossA: 0.042, tensionKappa: 0.032, fretClear: 0.48 }, // D3
  { gauge: 0.017, wound: false, dispC: -0.28, openT60H: 5.0, openT60V: 2.2, lossA: 0.034, tensionKappa: 0.026, fretClear: 0.56 }, // G3
  { gauge: 0.013, wound: false, dispC: -0.24, openT60H: 4.5, openT60V: 2.0, lossA: 0.028, tensionKappa: 0.022, fretClear: 0.60 }, // B3
  { gauge: 0.010, wound: false, dispC: -0.20, openT60H: 4.0, openT60V: 1.8, lossA: 0.024, tensionKappa: 0.018, fretClear: 0.64 }, // E4
];

export const PICKUP_MODELS = {
  passive_metal: {
    name: 'Passive Ceramic Metal Bridge',
    centerMm: 43,
    coilSpacingMm: 19.0,
    resHz: 2650,
    resQ: 2.35,
    hpfHz: 54,
    fluxSat: 0.72,
    fluxAsym: 0.20,
    outGain: 1.0,
    activeClip: false,
  },
  paf_vintage: {
    name: 'Vintage Alnico PAF Bridge',
    centerMm: 47,
    coilSpacingMm: 19.5,
    resHz: 3150,
    resQ: 1.90,
    hpfHz: 35,
    fluxSat: 0.55,
    fluxAsym: 0.14,
    outGain: 0.92,
    activeClip: false,
  },
  active_emg: {
    name: 'Active Ceramic Bridge (EMG-81 Style)',
    centerMm: 42,
    coilSpacingMm: 18.5,
    resHz: 4100,
    resQ: 1.45,
    hpfHz: 56,
    fluxSat: 0.42,
    fluxAsym: 0.10,
    outGain: 1.12,
    activeClip: true,
  },
  neck_lead: {
    name: 'Liquid Neck Humbucker',
    centerMm: 158,
    coilSpacingMm: 19.5,
    resHz: 2350,
    resQ: 1.80,
    hpfHz: 42,
    fluxSat: 0.62,
    fluxAsym: 0.15,
    outGain: 1.02,
    activeClip: false,
  },
};

const TAU = Math.PI * 2;
const clamp = (x, a, b) => (x < a ? a : x > b ? b : x);

function makeRng(seed = 2026) {
  let s = (seed >>> 0) || 1;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

class Biquad {
  constructor() {
    this.b0 = 1; this.b1 = 0; this.b2 = 0; this.a1 = 0; this.a2 = 0;
    this.z1 = 0; this.z2 = 0;
  }
  reset() { this.z1 = 0; this.z2 = 0; }
  set(type, freq, sr, q = 0.7071, gainDb = 0) {
    const f = clamp(freq, 15, sr * 0.46);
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

// Compute exact phase delay (in samples) of H_loss(z) = (1-a)/(1 - a z^-1) at angular freq w0
function onePolePhaseDelay(a, w0) {
  if (a <= 1e-6 || w0 <= 1e-7) return a / Math.max(1e-6, 1 - a);
  const phi = -Math.atan2(a * Math.sin(w0), 1 - a * Math.cos(w0));
  return -phi / w0;
}

// Compute exact phase delay (in samples) of 1st-order allpass A(z) = (c + z^-1)/(1 + c z^-1) at w0
function allpassPhaseDelay(c, w0) {
  if (w0 <= 1e-7) return (1 - c) / (1 + c);
  const numPhi = Math.atan2(-Math.sin(w0), c + Math.cos(w0));
  const denPhi = Math.atan2(-c * Math.sin(w0), 1 + c * Math.cos(w0));
  let phi = numPhi - denPhi;
  if (phi > 0) phi -= TAU;
  return -phi / w0;
}

// Compute exact phase delay of DC blocker (1 - z^-1)/(1 - p z^-1) at w0 (slight negative phase delay = phase lead)
function dcBlockerPhaseDelay(p, w0) {
  if (w0 <= 1e-7) return 0;
  const numPhi = Math.atan2(Math.sin(w0), 1 - Math.cos(w0));
  const denPhi = Math.atan2(p * Math.sin(w0), 1 - p * Math.cos(w0));
  return -(numPhi - denPhi) / w0;
}

// Single polarization bidirectional displacement waveguide (nut <-> bridge)
class PolarizationWaveguide {
  constructor(maxLen = 2048) {
    this.mask = 1;
    while (this.mask < maxLen) this.mask <<= 1;
    this.size = this.mask;
    this.mask -= 1;
    this.right = new Float64Array(this.size); // nut -> bridge
    this.left = new Float64Array(this.size);  // bridge -> nut
    this.w = 0;

    // Loop filter states
    this.lpState = 0;
    this.disp1X = 0; this.disp1Y = 0;
    this.disp2X = 0; this.disp2Y = 0;
    this.fracX = 0; this.fracY = 0;
    this.dcX = 0; this.dcY = 0;
    this.dcPole = 0.9992;

    // Smooth integer-jump crossfade state for clickless slides/bends
    this.lastIntD = 200;
    this.xfadeLeft = 0;
    this.prevIntD = 200;

    // Fret-buzz HP state
    this.buzzLp = 0;
  }

  reset() {
    this.right.fill(0);
    this.left.fill(0);
    this.w = 0;
    this.lpState = 0;
    this.disp1X = this.disp1Y = this.disp2X = this.disp2Y = 0;
    this.fracX = this.fracY = this.dcX = this.dcY = 0;
    this.xfadeLeft = 0;
    this.buzzLp = 0;
  }

  // Read interpolated sample from ring buffer at fractional delay d behind write head w
  readLinear(buf, d) {
    const i0 = (this.w - Math.floor(d)) & this.mask;
    const i1 = (i0 - 1) & this.mask;
    const f = d - Math.floor(d);
    return buf[i0] * (1 - f) + buf[i1] * f;
  }

  // Read physical displacement y(alpha) at fraction alpha (0=bridge, 1=nut) for half-rail length L_rail
  readDisplacement(alpha, halfRail) {
    const tauFromBridge = clamp(alpha, 0.01, 0.96) * halfRail;
    const dRight = Math.max(1, halfRail - tauFromBridge);
    const dLeft = Math.max(1, tauFromBridge);
    return this.readLinear(this.right, dRight) + this.readLinear(this.left, dLeft);
  }

  // Damp all traveling energy in-place (used during physical pick contact or muting)
  scaleEnergy(factor) {
    // Only damp active span around write head (~1200 samples covers down to 40 Hz)
    const span = Math.min(this.size, 1400);
    for (let k = 0; k < span; k++) {
      const idx = (this.w - k) & this.mask;
      this.right[idx] *= factor;
      this.left[idx] *= factor;
    }
  }

  // Inject realistic triangular-displacement pluck profile directly across the bidirectional rails
  // (exact -12 dB/oct physical string displacement with zero phase-canceling double-differentiation!)
  injectTriangularPluck(beta, halfRail, amp, rng = Math.random) {
    const N = Math.max(4, Math.round(halfRail));
    const pNode = Math.max(1, Math.min(N - 1, Math.round(beta * N)));
    const invP = 1 / pNode;
    const invRem = 1 / Math.max(1, N - pNode);
    // Slight deterministic pick-edge smoothing (3-sample micro-rounding + subtle texture)
    for (let k = 0; k < N; k++) {
      const tri = k <= pNode ? (k * invP) : ((N - k) * invRem);
      const jitter = 1 + (rng() - 0.5) * 0.04;
      const val = tri * amp * 0.5 * jitter;
      // Standing wave splits 50/50 into right-going (nut->bridge) and left-going (bridge->nut)
      const idxR = (this.w - (N - k)) & this.mask;
      const idxL = (this.w - k) & this.mask;
      this.right[idxR] += val;
      this.left[idxL] += val;
    }
  }

  tick({
    totalDelay,   // desired round-trip samples minus fixed filter delays (must be >= 6)
    lossG,        // round-trip loop gain
    lossA,        // 1-pole loop damping coeff [0..0.92]
    dispC,        // 1st-order dispersion allpass coeff [-0.88..0]
    sympIn = 0,   // bridge sympathetic coupling input
    fretBuzzOn = false,
    fretClear = 0.38,
  }) {
    // Split total delay across right (nut->bridge) and left (bridge->nut) rails
    const railD = Math.max(3.0, totalDelay * 0.5);
    const rInt = Math.floor(railD);
    // Keep Thiran fractional delay well inside [0.55, 1.55] -> |c_f| <= 0.29 for guaranteed stability
    let lInt = Math.floor(totalDelay - rInt - 0.55);
    if (lInt < 2) lInt = 2;
    const frac = clamp(totalDelay - rInt - lInt, 0.45, 1.65);
    const cf = (1 - frac) / (1 + frac);

    if (lInt !== this.lastIntD) {
      this.prevIntD = this.lastIntD;
      this.lastIntD = lInt;
      this.xfadeLeft = 24;
    }

    const rIdx = (this.w - rInt) & this.mask;
    const lIdx = (this.w - lInt) & this.mask;

    // 1. Wave arriving at bridge from right[]
    const atBridge = this.right[rIdx];

    // Bridge reflection (inverting -1) + loop loss filter (palm mute & air damping)
    const lp = (1 - lossA) * atBridge + lossA * this.lpState;
    this.lpState = lp;
    let toLeft = -lp * lossG + sympIn;

    // 2. Wave arriving at nut from left[] (with clickless integer-step crossfade during slides)
    let atNut = this.left[lIdx];
    if (this.xfadeLeft > 0) {
      const pIdx = (this.w - this.prevIntD) & this.mask;
      const mix = this.xfadeLeft / 24;
      atNut = atNut * (1 - mix) + this.left[pIdx] * mix;
      this.xfadeLeft--;
    }

    // Nut reflection (inverting -1) -> 2-stage dispersion allpass -> Thiran fractional delay -> DC block
    let u = -atNut;

    // Stage 1 stiffness dispersion allpass
    const d1 = dispC * u + this.disp1X - dispC * this.disp1Y;
    this.disp1X = u;
    this.disp1Y = d1;

    // Stage 2 stiffness dispersion allpass
    const d2 = dispC * d1 + this.disp2X - dispC * this.disp2Y;
    this.disp2X = d1;
    this.disp2Y = d2;

    // Thiran 1st-order allpass fractional delay
    const fy = cf * d2 + this.fracX - cf * this.fracY;
    this.fracX = d2;
    this.fracY = fy;

    // Gentle leak prevents asymmetric fret-buzz DC offset without low-frequency phase-lead detuning
    let toRight = fy * 0.99992;

    // Evangelista-Eckerholm unilateral fret-buzz scattering on hard downward vertical excursions
    if (fretBuzzOn) {
      // Sample string displacement near 1st downstream fret (~16% from nut)
      const fIdxR = (this.w - Math.max(1, Math.round(rInt * 0.16))) & this.mask;
      const fIdxL = (this.w - Math.max(1, Math.round(lInt * 0.84))) & this.mask;
      const yFret = this.right[fIdxR] + this.left[fIdxL];
      if (yFret < -fretClear) {
        const pen = Math.min(0.45, -fretClear - yFret);
        // High-pass metallic scatter impulse + energy dissipation
        this.buzzLp += 0.22 * (pen - this.buzzLp);
        const scatter = (pen - this.buzzLp) * 0.42;
        toRight += scatter;
        toLeft -= pen * 0.16;
      }
    }

    // Safety energy guard (prevents numerical blowup on extreme gestures)
    if (toRight > 4.0) toRight = 4.0;
    else if (toRight < -4.0) toRight = -4.0;
    if (toLeft > 4.0) toLeft = 4.0;
    else if (toLeft < -4.0) toLeft = -4.0;

    this.w = (this.w + 1) & this.mask;
    this.right[this.w] = toRight;
    this.left[this.w] = toLeft;

    return atBridge;
  }
}

export class PhysicalString {
  constructor(strIdx, openMidi, sr = 48000, scaleMm = 686, rng = Math.random) {
    this.strIdx = strIdx;
    this.openMidi = openMidi;
    this.sr = sr;
    this.scaleMm = scaleMm;
    this.spec = STRING_SPECS[Math.min(strIdx, STRING_SPECS.length - 1)];
    this.rng = rng;

    this.wgV = new PolarizationWaveguide(2048); // vertical (perpendicular to body/pickup)
    this.wgH = new PolarizationWaveguide(2048); // horizontal (parallel to body)

    this.active = false;
    this.midi = openMidi;
    this.fret = 0;
    this.baseFreq = 440 * Math.pow(2, (openMidi - 69) / 12);
    this.halfRailV = sr / (2 * this.baseFreq);
    this.halfRailH = this.halfRailV;
    this.hvDetuneHz = 0.22 + (strIdx * 0.045);

    // Continuous palm-mute pressure [0..1]
    this.palm = 0;
    this.palmTarget = 0;
    this.palmRate = 0.001;
    this.choking = false;
    this.releasing = false;
    this.stopEnv = 1.0;
    this.stopEnvMul = 1.0;

    // Articulation pitch trajectories
    this.age = 0;
    this.slideCents = 0;
    this.slideMul = 0;
    this.bendTargetCents = 0;
    this.bendDelayFrames = 0;
    this.bendDurFrames = 1;
    this.vibDepthCents = 0;
    this.vibPhase = 0;
    this.vibPhaseInc = 0;
    this.vibDelayFrames = 0;

    // Bank (DAFx-09) energy tracker for Kirchhoff-Carrier tension modulation
    this.energy = 0;
    this.energyEnv = 0;
    this.idleFrames = 0;

    // Plectrum exciter state (contact damping -> wound-wire scrape -> slip-off pluck pulse)
    this.contactLeft = 0;
    this.contactDamp = 0.99;
    this.pluckLeft = 0;
    this.pluckLen = 1;
    this.pluckAmpV = 0;
    this.pluckAmpH = 0;
    this.pluckBeta = 0.15;

    // Wound-wire pick-scrape chirp generator
    this.scrapeLeft = 0;
    this.scrapeLen = 1;
    this.scrapeAmp = 0;
    this.scrapePhase = 0;
    this.scrapeF0 = 3200;
    this.scrapeF1 = 5200;
    this.scrapeBq = new Biquad();

    // Optional real recorded EG-IPT pick contact transient (Hybrid Commuted mode)
    this.pickPcm = null;
    this.pickPos = 0;
    this.pickEnd = 0;
    this.pickGain = 0;
    this.pickHp = new Biquad();
    this.pickHp.set('hp', 580, sr, 0.7071);

    // Fret-shift finger wire-scrape noise
    this.shiftLeft = 0;
    this.shiftLen = 1;
    this.shiftAmp = 0;
    this.shiftF0 = 2400;
    this.shiftF1 = 3400;
    this.shiftBq = new Biquad();

    this.lastFret = -1;
    this.noteId = 0;
    this.lastBridgeOut = 0;
    this.prevFlux1 = 0;
    this.prevFlux2 = 0;
  }

  reset() {
    this.wgV.reset();
    this.wgH.reset();
    this.active = false;
    this.energy = this.energyEnv = 0;
    this.contactLeft = this.pluckLeft = this.scrapeLeft = this.shiftLeft = 0;
    this.pickPcm = null;
    this.prevFlux1 = this.prevFlux2 = 0;
    this.lastBridgeOut = 0;
  }

  trigger({
    midi,
    vel = 0.88,
    art = 'open',
    pickDir = 'down',
    pickPos = 0.15,
    legato = false,
    palmLift = false,
    slideFrom = 0,
    slideMs = 75,
    bendCents = 0,
    bendDelayMs = 45,
    bendMs = 140,
    vibrato = null,
    pinch = false,
    pinchMult = 3,
    noteId = 0,
    pickContact = null,
    pickPcm = null,
    hybridPickWeight = 0,
  }) {
    const prevFret = this.lastFret;
    const newFret = clamp(midi - this.openMidi, 0, 24);
    this.midi = midi;
    this.fret = newFret;
    this.lastFret = newFret;
    this.baseFreq = 440 * Math.pow(2, (midi - 69) / 12) * (pinch ? (pinchMult || 3) : 1);
    this.active = true;
    this.releasing = false;
    this.stopEnv = 1.0;
    this.stopEnvMul = 1.0;
    this.choking = art === 'choke';
    this.age = 0;
    this.idleFrames = 0;
    this.noteId = noteId || 0;
    const effVib = vibrato || (pinch ? { depthCents: 54, rateHz: 6.1, delayMs: 65 } : null);

    // Continuous palm target & transition trajectory
    const targetPalm = art === 'choke' ? 0.98
      : art === 'tight_mute' ? 0.84
      : art === 'half_mute' ? 0.46
      : 0.0;
    if (palmLift) {
      this.palm = Math.max(0.58, targetPalm);
      this.palmTarget = 0.04;
      this.palmRate = 1 / Math.max(1, Math.round(0.088 * this.sr));
    } else {
      this.palm = targetPalm;
      this.palmTarget = targetPalm;
      this.palmRate = 1 / Math.max(1, Math.round(0.012 * this.sr));
    }

    // Pitch articulations (slide, bend, vibrato)
    this.slideCents = slideFrom ? slideFrom * 100 : 0;
    this.slideMul = this.slideCents !== 0 ? Math.exp(-4.6 / Math.max(8, Math.round(slideMs * 0.001 * this.sr))) : 0;
    this.bendTargetCents = bendCents || 0;
    this.bendDelayFrames = Math.round((bendDelayMs || 45) * 0.001 * this.sr);
    this.bendDurFrames = Math.max(1, Math.round((bendMs || 140) * 0.001 * this.sr));
    if (effVib && effVib.depthCents > 0) {
      this.vibDepthCents = effVib.depthCents;
      this.vibPhase = 0;
      this.vibPhaseInc = (TAU * (effVib.rateHz || 5.4)) / this.sr;
      this.vibDelayFrames = Math.round((effVib.delayMs || 150) * 0.001 * this.sr);
    } else {
      this.vibDepthCents = 0;
    }

    // Fret-shift wound-string wire squeak on >= 2 fret jumps
    if (!legato && this.spec.wound && prevFret >= 0 && Math.abs(newFret - prevFret) >= 2 && vel > 0.6) {
      const up = newFret > prevFret;
      this.shiftLen = Math.round((0.026 + this.rng() * 0.018) * this.sr);
      this.shiftLeft = this.shiftLen;
      this.shiftAmp = 0.016 * vel;
      this.shiftF0 = up ? 1950 : 3400;
      this.shiftF1 = up ? 3450 : 2050;
      this.shiftBq.reset();
    }

    // Legato (hammer-on / pull-off): keep existing waveguide energy, inject gentle fret tap only
    if (legato) {
      this.contactLeft = 0;
      this.scrapeLeft = 0;
      this.pickPcm = null;
      this.pluckLen = Math.max(16, Math.round(0.0014 * this.sr));
      this.pluckLeft = this.pluckLen;
      this.pluckBeta = clamp(0.18 + this.rng() * 0.08, 0.08, 0.45);
      const tapAmp = 0.16 * vel;
      this.pluckAmpV = tapAmp * 0.78;
      this.pluckAmpH = tapAmp * 0.45;
      return;
    }

    // Physical plectrum re-pluck contact damping (catches vibrating string for 2.2-3.5 ms before slip-off)
    const contactMs = art === 'choke' ? 4.5 : (2.1 + (1 - vel) * 1.4);
    this.contactLeft = Math.round(contactMs * 0.001 * this.sr);
    // Damp ~72% of residual traveling wave over contact window (authentic phase interaction!)
    this.contactDamp = Math.pow(art === 'choke' ? 0.08 : 0.26, 1 / Math.max(1, this.contactLeft));

    // Slip-off triangular pluck release (injected over short plectrum release window for exact velocity brightness)
    const widthMs = clamp(1.10 - vel * 0.65 + (pickDir === 'up' ? -0.08 : 0.05), 0.35, 1.25);
    this.pluckLen = Math.max(8, Math.round(widthMs * 0.001 * this.sr));
    this.pluckLeft = this.pluckLen;
    this.pluckInjected = false;

    // Pick position varies subtly per hit & per stroke direction
    const betaJitter = (this.rng() - 0.5) * 0.024 + (pickDir === 'up' ? 0.012 : -0.008);
    this.pluckBeta = clamp(pickPos + betaJitter, 0.07, 0.36);

    // Pick angle distributes energy across vertical (V) and horizontal (H) polarizations
    const theta = (pickDir === 'down' ? 0.84 : 0.62) + (this.rng() - 0.5) * 0.12;
    // Gauge-balanced pluck amplitude so F#1..E4 hit passive humbucker DI level (~0.25-0.36 peak) uniformly
    const pitchComp = Math.pow(82.41 / Math.max(42, this.baseFreq), 0.22);
    const baseAmp = (art === 'choke' ? 0.36 : 0.92) * pitchComp * (0.42 + 0.64 * Math.pow(clamp(vel, 0.15, 1.0), 1.15));
    const dirSign = pickDir === 'up' ? -0.88 : 1.0;
    this.pluckAmpV = baseAmp * Math.sin(theta) * dirSign;
    this.pluckAmpH = baseAmp * Math.cos(theta) * dirSign;

    // Wound-wire plectrum micro-scrape chirp (pick edge dragging over nickel wrap windings)
    if (this.spec.wound && vel > 0.45) {
      const sMs = 3.2 + this.rng() * 3.0;
      this.scrapeLen = Math.round(sMs * 0.001 * this.sr);
      this.scrapeLeft = this.scrapeLen;
      this.scrapePhase = 0;
      const downShift = pickDir === 'down' ? 0.92 : 1.16;
      this.scrapeF0 = (2400 + this.rng() * 650) * downShift;
      this.scrapeF1 = (4200 + this.rng() * 1000) * downShift;
      this.scrapeAmp = (art === 'choke' ? 0.026 : 0.016) * vel * vel;
      this.scrapeBq.reset();
    } else {
      this.scrapeLeft = 0;
    }

    // Optional Hybrid Commuted real EG-IPT pick contact excitation
    if (hybridPickWeight > 0 && pickContact && pickPcm) {
      this.pickPcm = pickPcm;
      this.pickPos = pickContact.start;
      this.pickEnd = Math.min(pickPcm.length - 1, pickContact.start + Math.min(pickContact.len, Math.round(0.016 * this.sr)));
      this.pickGain = pickContact.gain * hybridPickWeight * vel * (pickDir === 'up' ? 0.75 : 1.0);
      this.pickHp.reset();
    } else {
      this.pickPcm = null;
      this.pickGain = 0;
    }
  }

  release(ms = 10, explicitStop = false) {
    if (!this.active) return;
    this.releasing = true;
    this.palmTarget = explicitStop ? 1.0 : 0.94;
    this.palmRate = 1 / Math.max(1, Math.round(Math.max(3, ms * 0.5) * 0.001 * this.sr));
    const fadeSec = Math.max(0.004, (explicitStop ? Math.min(ms, 8.5) : ms) * 0.001);
    // -60 dB smooth full-string hand choke envelope (O(1), eliminates low-B1 16 ms period lag on dead stops)
    this.stopEnvMul = Math.exp(-6.9 / (fadeSec * this.sr));
  }

  tick(sympIn, pickupCfg) {
    if (!this.active) return 0;

    // Smooth palm-mute pressure trajectory
    if (this.palm < this.palmTarget) this.palm = Math.min(this.palmTarget, this.palm + this.palmRate);
    else if (this.palm > this.palmTarget) this.palm = Math.max(this.palmTarget, this.palm - this.palmRate);

    // 1. Pitch modulation: Bank Kirchhoff-Carrier tension + palm compliance + slide + bend + vibrato
    let cents = this.palm * 10.0; // right-hand flesh near saddle sharpens slightly
    if (Math.abs(this.slideCents) > 0.2) {
      cents += this.slideCents;
      this.slideCents *= this.slideMul;
    }
    if (this.bendTargetCents !== 0 && this.age > this.bendDelayFrames) {
      const p = Math.min(1, (this.age - this.bendDelayFrames) / this.bendDurFrames);
      cents += this.bendTargetCents * (0.5 - 0.5 * Math.cos(Math.PI * p));
    }
    if (this.vibDepthCents > 0 && this.age > this.vibDelayFrames) {
      const ramp = Math.min(1, (this.age - this.vibDelayFrames) / (0.14 * this.sr));
      cents += Math.sin(this.vibPhase) * this.vibDepthCents * ramp;
      this.vibPhase += this.vibPhaseInc;
    }

    // Bank (DAFx-09) energy-based tension modulation: sharpens hard attacks (~+18..26c) then settles to <2c
    const tensionScale = Math.sqrt(1 + this.spec.tensionKappa * Math.min(1.6, this.energyEnv * 0.72));
    const fCenter = this.baseFreq * Math.pow(2, cents / 1200) * tensionScale;
    const fV = fCenter - this.hvDetuneHz * 0.35;
    const fH = fCenter + this.hvDetuneHz * 0.65; // centered dual-polarization detune -> exact pitch + organic beating!

    // 2. Exact loop damping & phase-compensated delay budgets
    const palm = this.palm;
    const lossA = clamp(this.spec.lossA + palm * (0.82 - this.spec.lossA), 0.02, 0.88);
    // Stiffness dispersion rises slightly with fret shortening (B ~ 1/L^2)
    const dispC = clamp(this.spec.dispC - this.fret * 0.004, -0.84, -0.20);

    const t60V = this.releasing
      ? 0.024
      : this.choking
        ? 0.032
        : this.spec.openT60V * Math.pow(0.038, palm);
    const t60H = this.releasing
      ? 0.028
      : this.choking
        ? 0.036
        : this.spec.openT60H * Math.pow(0.030, palm);

    const lossGV = clamp(Math.pow(10, -3 / Math.max(0.5, fV * t60V)), 0.15, 0.9992);
    const lossGH = clamp(Math.pow(10, -3 / Math.max(0.5, fH * t60H)), 0.15, 0.9995);

    const wV = TAU * fV / this.sr;
    const wH = TAU * fH / this.sr;
    // +2.0 accounts for the exact 1-sample ring-buffer write latency on each rail (right[] + left[])
    const filtDelayV = 2.0 + onePolePhaseDelay(lossA, wV) + 2 * allpassPhaseDelay(dispC, wV);
    const filtDelayH = 2.0 + onePolePhaseDelay(lossA * 0.92, wH) + 2 * allpassPhaseDelay(dispC, wH);

    const totalDelayV = Math.max(6.0, (this.sr / fV) - filtDelayV);
    const totalDelayH = Math.max(6.0, (this.sr / fH) - filtDelayH);
    this.halfRailV = totalDelayV * 0.5;
    this.halfRailH = totalDelayH * 0.5;

    // 3. Physical pick contact damping -> triangular pluck displacement release
    if (this.contactLeft > 0) {
      this.contactLeft--;
      this.wgV.scaleEnergy(this.contactDamp);
      this.wgH.scaleEnergy(this.contactDamp);
    } else if (this.pluckLeft > 0) {
      // Distribute triangular initial displacement over the short pick slip-off window
      // (smooth plectrum release softens >6 kHz naturally on soft strokes and snaps bright on hard strokes!)
      const stepShare = 1 / this.pluckLen;
      this.wgV.injectTriangularPluck(this.pluckBeta, this.halfRailV, this.pluckAmpV * stepShare, this.rng);
      this.wgH.injectTriangularPluck(this.pluckBeta, this.halfRailH, this.pluckAmpH * stepShare, this.rng);
      this.pluckLeft--;
    }

    // 4. Advance dual-polarization bidirectional waveguides
    const bridgeV = this.wgV.tick({
      totalDelay: totalDelayV,
      lossG: lossGV,
      lossA,
      dispC,
      sympIn: sympIn * 0.85,
      fretBuzzOn: this.spec.wound && !this.releasing && palm < 0.55,
      fretClear: this.spec.fretClear,
    });
    const bridgeH = this.wgH.tick({
      totalDelay: totalDelayH,
      lossG: lossGH,
      lossA: lossA * 0.92,
      dispC,
      sympIn: sympIn * 0.45,
      fretBuzzOn: false,
    });
    this.lastBridgeOut = bridgeV * 0.72 + bridgeH * 0.28;

    // Update string energy envelope for Bank tension modulation & auto-sleep
    const instE = bridgeV * bridgeV + bridgeH * bridgeH;
    this.energyEnv += (instE > this.energyEnv ? 0.05 : 0.0022) * (instE - this.energyEnv);

    // 5. Paiva-Pakarinen-Valimaki Dual-Coil Spatial Pickup Tap + Nonlinear Magnetic Flux dPhi/dt
    const effScaleMm = this.scaleMm * Math.pow(2, -this.fret / 12);
    const halfCoil = pickupCfg.coilSpacingMm * 0.5;
    const d1 = clamp(pickupCfg.centerMm - halfCoil, 8, effScaleMm * 0.44);
    const d2 = clamp(pickupCfg.centerMm + halfCoil, 16, effScaleMm * 0.56);
    const a1 = d1 / effScaleMm;
    const a2 = d2 / effScaleMm;

    // Vertical polarization couples ~2.3x stronger to vertical pole pieces than horizontal polarization
    const y1 = this.wgV.readDisplacement(a1, this.halfRailV) + 0.44 * this.wgH.readDisplacement(a1, this.halfRailH);
    const y2 = this.wgV.readDisplacement(a2, this.halfRailV) + 0.44 * this.wgH.readDisplacement(a2, this.halfRailH);

    // Distance-dependent nonlinear magnetic flux (Paiva-Pakarinen-Valimaki 2012)
    // Triangular displacement (-12 dB/oct) x bridge pickup spatial tap (+6 dB/oct below f_comb)
    // + subtle Faraday high-shelf velocity blend -> authentic -6 dB/oct humbucker DI spectrum!
    const sat = pickupCfg.fluxSat;
    const asym = pickupCfg.fluxAsym;
    const f1 = (y1 + asym * y1 * y1) / Math.pow(1 + sat * sat * y1 * y1, 1.15);
    const f2 = (y2 + asym * y2 * y2) / Math.pow(1 + sat * sat * y2 * y2, 1.15);
    const df1 = f1 - this.prevFlux1;
    const df2 = f2 - this.prevFlux2;
    this.prevFlux1 = f1;
    this.prevFlux2 = f2;

    // Series dual-coil pickup voltage (body flux + velocity derivative snap)
    const emf = ((f1 + f2) * 0.42 + (df1 + df2) * 0.95);

    // 6. Add wound-wire pick scrape chirp, optional real EG-IPT pick contact, and fret-shift scrape
    let extras = 0;
    if (this.scrapeLeft > 0) {
      const p = 1 - this.scrapeLeft / this.scrapeLen;
      const env = Math.sin(Math.PI * p);
      const fCur = this.scrapeF0 + (this.scrapeF1 - this.scrapeF0) * p;
      this.scrapePhase += TAU * fCur / this.sr;
      this.scrapeBq.set('bp', fCur, this.sr, 3.2);
      const ridge = (Math.sin(this.scrapePhase) * 0.55 + (this.rng() - 0.5) * 0.9);
      extras += this.scrapeBq.tick(ridge) * env * this.scrapeAmp;
      this.scrapeLeft--;
    }
    if (this.pickPcm && this.pickPos < this.pickEnd) {
      const idx = this.pickPos++;
      const fade = Math.min(1, (this.pickEnd - idx) / 64);
      extras += this.pickHp.tick(this.pickPcm[idx]) * this.pickGain * fade;
    }
    if (this.shiftLeft > 0) {
      const p = 1 - this.shiftLeft / this.shiftLen;
      const env = Math.sin(Math.PI * p);
      const fCur = this.shiftF0 + (this.shiftF1 - this.shiftF0) * p;
      this.shiftBq.set('bp', fCur, this.sr, 5.5);
      extras += this.shiftBq.tick((this.rng() - 0.5) * 2) * env * this.shiftAmp;
      this.shiftLeft--;
    }

    this.age++;
    if (this.releasing) {
      this.stopEnv *= this.stopEnvMul;
      if (this.stopEnv < 1e-4) {
        this.reset();
        return 0;
      }
    }
    if (this.energyEnv < 1e-10 && this.pluckLeft === 0 && this.scrapeLeft === 0 && this.contactLeft === 0) {
      this.idleFrames++;
      if (this.idleFrames > 1024) this.active = false;
    } else {
      this.idleFrames = 0;
    }

    return (emf + extras) * this.stopEnv;
  }
}

// Paiva-Pakarinen-Valimaki Loaded RLC Humbucker + Solid-Body Structural Admittance
export class HumbuckerPickup {
  constructor(sr = 48000, modelKey = 'passive_metal') {
    this.sr = sr;
    this.cfg = PICKUP_MODELS[modelKey] || PICKUP_MODELS.passive_metal;
    this.hpf = new Biquad();
    this.rlc = new Biquad();
    this.body1 = new Biquad();
    this.body2 = new Biquad();
    this.body3 = new Biquad();
    this.body4 = new Biquad();
    this.configure(modelKey);
  }
  configure(modelKey, resShiftHz = 0) {
    this.cfg = { ...(PICKUP_MODELS[modelKey] || PICKUP_MODELS.passive_metal) };
    this.hpf.set('hp', this.cfg.hpfHz, this.sr, 0.7071);
    this.rlc.set('lp', clamp(this.cfg.resHz + resShiftHz, 1600, 6200), this.sr, this.cfg.resQ);
    // Subtle solid-body mahogany/maple neck structural modes
    this.body1.set('peak', 152, this.sr, 3.2, -1.6);
    this.body2.set('peak', 278, this.sr, 2.8, 1.3);
    this.body3.set('peak', 430, this.sr, 3.4, -1.2);
    this.body4.set('peak', 920, this.sr, 2.5, 1.0);
  }
  reset() {
    this.hpf.reset(); this.rlc.reset();
    this.body1.reset(); this.body2.reset(); this.body3.reset(); this.body4.reset();
  }
  tick(x) {
    let y = this.hpf.tick(x);
    y = this.body4.tick(this.body3.tick(this.body2.tick(this.body1.tick(y))));
    y = this.rlc.tick(y) * this.cfg.outGain;
    if (this.cfg.activeClip) {
      // Subtle active 9V headroom compression
      y = Math.tanh(y * 1.45) / 1.45;
    }
    return y;
  }
}

export class PhysicalGuitar8 {
  constructor({
    sr = 48000,
    seed = 2026,
    tuning = DEFAULT_8_STRING_TUNING,
    scaleMm = 686,
    style = 'djent',
    role = 'rhythmL',
    pickupModel = 'passive_metal',
    pickupResShiftHz = 0,
    pickPos = 0.145,
    humanizeMs = 3.2,
    bank = null,
    hybridPickWeight = 0,
  } = {}) {
    this.sr = sr;
    this.rng = makeRng(seed);
    this.tuning = tuning.slice();
    this.style = style;
    this.role = role;
    this.pickPos = pickPos;
    this.humanizeMs = humanizeMs;
    this.bank = bank;
    this.hybridPickWeight = hybridPickWeight;
    this.lastPickContactId = null;

    this.strings = this.tuning.map((m, i) => new PhysicalString(i, m, sr, scaleMm, this.rng));
    this.pickup = new HumbuckerPickup(sr, pickupModel);
    if (pickupResShiftHz) this.pickup.configure(pickupModel, pickupResShiftHz);
    this.stringState = this.tuning.map(() => ({ lastPickDir: 'down', lastPickTime: -1 }));

    this.stopBurstLeft = 0;
    this.stopBurstAmp = 0;
    this.stopBurstLp = 0;
  }

  assignString(midi, preferredStr = -1) {
    if (preferredStr >= 0 && preferredStr < this.strings.length && midi >= this.tuning[preferredStr]) return preferredStr;
    let bestStr = 0, bestScore = 1e9;
    for (let s = 0; s < this.strings.length; s++) {
      const fret = midi - this.tuning[s];
      if (fret < 0 || fret > 24) continue;
      const pen = fret <= 7 ? fret : 7 + (fret - 7) * 2.2;
      if (pen < bestScore) { bestScore = pen; bestStr = s; }
    }
    return bestStr;
  }

  choosePickDirection(strIdx, timeSec, explicitDir, art) {
    if (explicitDir === 'down' || explicitDir === 'up') return explicitDir;
    const st = this.stringState[strIdx];
    const dt = timeSec - st.lastPickTime;
    if (this.style === 'thrash') return dt > 0 && dt < 0.130 && st.lastPickDir === 'down' ? 'up' : 'down';
    if (this.style === 'melodeath' || this.style === 'lead') return dt > 0 && dt < 0.28 && st.lastPickDir === 'down' ? 'up' : 'down';
    if (art === 'tight_mute' || art === 'half_mute') return dt > 0 && dt < 0.170 && st.lastPickDir === 'down' ? 'up' : 'down';
    return 'down';
  }

  selectPickContact() {
    const contacts = this.bank && this.bank.pickContacts;
    if (!contacts || !contacts.length) return null;
    const preferSide = this.role === 'rhythmL' ? 'bridge' : this.role === 'rhythmR' ? 'neck' : null;
    let pool = preferSide ? contacts.filter((c) => c.side === preferSide) : contacts;
    if (!pool.length) pool = contacts;
    const avail = pool.length > 1 ? pool.filter((c) => c.id !== this.lastPickContactId) : pool;
    const chosen = avail[Math.floor(this.rng() * avail.length)];
    this.lastPickContactId = chosen.id;
    return chosen;
  }

  renderEvents(events, totalFrames) {
    const out = new Float64Array(totalFrames);
    const styleBiasSec = this.style === 'thrash' ? -0.0018 : this.style === 'doom' ? 0.0025 : 0;
    const actions = [];

    for (let i = 0; i < events.length; i++) {
      const ev = events[i];
      const velBase = ev.vel ?? 0.86;
      const jitScale = velBase > 0.90 ? 0.5 : 1.0;
      const jitterSec = this.humanizeMs > 0 ? ((this.rng() - 0.5) * 2 * this.humanizeMs * jitScale * 0.001) : 0;
      const tBase = Math.max(0, ev.t + styleBiasSec + jitterSec);
      const notes = Array.isArray(ev.notes) ? ev.notes : (ev.midi != null ? [ev.midi] : []);
      const rakeStepSec = (ev.rakeMs || (notes.length > 1 && velBase > 0.85 && !ev.legato ? 0.0065 : 0));
      const slideDelta = (ev.slideFrom && notes.length)
        ? (Math.abs(ev.slideFrom) > 24 ? (ev.slideFrom - notes[0]) : ev.slideFrom)
        : 0;

      const evId = i + 1;
      for (let ni = 0; ni < notes.length; ni++) {
        const noteTime = Math.max(0, tBase + ni * rakeStepSec);
        actions.push({
          frame: Math.round(noteTime * this.sr),
          kind: 'note',
          noteId: evId,
          midi: notes[ni],
          timeSec: noteTime,
          vel: clamp(velBase + (this.rng() - 0.5) * 0.05, 0.15, 1.0),
          art: ev.art || 'open',
          dir: ev.dir || null,
          strHint: Array.isArray(ev.strings) ? ev.strings[ni] : -1,
          legato: !!ev.legato,
          palmLift: !!ev.palmLift,
          slideFrom: slideDelta,
          slideMs: ev.slideMs || 75,
          bendCents: ev.bendCents || 0,
          bendDelayMs: ev.bendDelayMs || 45,
          bendMs: ev.bendMs || 140,
          vibrato: ev.vibrato || null,
          pinch: !!ev.pinch,
          pinchMult: ev.pinchMult || 3,
        });
      }

      if (ev.stop || ev.dur != null) {
        const dur = ev.dur ?? (ev.art === 'tight_mute' ? 0.14 : ev.art === 'choke' ? 0.07 : 0.45);
        const stopFrame = Math.round((tBase + dur) * this.sr);
        const stopStrs = ev.stop ? null : new Set(notes.map((m, ni) => this.assignString(m, Array.isArray(ev.strings) ? ev.strings[ni] : -1)));
        actions.push({
          frame: stopFrame,
          kind: 'stop',
          noteId: evId,
          ms: ev.stopMs || (ev.art === 'tight_mute' || ev.stop ? 8 : 15),
          strMask: stopStrs,
          explicitStop: !!ev.stop,
        });
      }
    }

    actions.sort((a, b) => (a.frame - b.frame) || (a.kind === b.kind ? 0 : a.kind === 'stop' ? -1 : 1));
    let actIdx = 0;
    const pickupCfg = this.pickup.cfg;

    for (let f = 0; f < totalFrames; f++) {
      while (actIdx < actions.length && actions[actIdx].frame <= f) {
        const act = actions[actIdx++];
        if (act.kind === 'note') {
          const sIdx = this.assignString(act.midi, act.strHint);
          const st = this.stringState[sIdx];
          const pickDir = this.choosePickDirection(sIdx, act.timeSec, act.dir, act.art);
          st.lastPickDir = pickDir;
          st.lastPickTime = act.timeSec;
          const pc = (!act.legato && this.hybridPickWeight > 0) ? this.selectPickContact() : null;
          const pcBuf = pc ? this.bank.buffers[pc.bufIdx] : null;
          this.strings[sIdx].trigger({
            midi: act.midi,
            vel: act.vel,
            art: act.art,
            pickDir,
            pickPos: this.pickPos,
            legato: act.legato,
            palmLift: act.palmLift,
            slideFrom: act.slideFrom,
            slideMs: act.slideMs,
            bendCents: act.bendCents,
            bendDelayMs: act.bendDelayMs,
            bendMs: act.bendMs,
            vibrato: act.vibrato,
            pinch: act.pinch,
            pinchMult: act.pinchMult,
            noteId: act.noteId || 0,
            pickContact: pc,
            pickPcm: pcBuf,
            hybridPickWeight: this.hybridPickWeight,
          });
        } else {
          let totalE = 0;
          for (let s = 0; s < this.strings.length; s++) {
            if (act.strMask && !act.strMask.has(s)) continue;
            if (this.strings[s].active) {
              if (!act.explicitStop && act.noteId && this.strings[s].noteId !== act.noteId) continue;
              totalE += Math.sqrt(this.strings[s].energyEnv);
              this.strings[s].release(act.ms, act.explicitStop);
            }
          }
          if (act.explicitStop && totalE > 0.04) {
            this.stopBurstLeft = Math.round(0.012 * this.sr);
            this.stopBurstAmp = Math.min(0.018, 0.010 * totalE);
            this.stopBurstLp = 0;
          }
        }
      }

      // Bridge sympathetic sum across all 8 strings (-33 dB coupling into active/neighboring strings)
      let bridgeSum = 0;
      for (let s = 0; s < this.strings.length; s++) {
        if (this.strings[s].active) bridgeSum += this.strings[s].lastBridgeOut;
      }
      const sympFeed = bridgeSum * 0.00022;

      let rawEmf = 0;
      for (let s = 0; s < this.strings.length; s++) {
        if (this.strings[s].active) {
          rawEmf += this.strings[s].tick(sympFeed, pickupCfg);
        }
      }
      if (this.stopBurstLeft > 0) {
        this.stopBurstLeft--;
        const n = (this.rng() - 0.5) * this.stopBurstAmp * (this.stopBurstLeft / (0.014 * this.sr));
        this.stopBurstLp += 0.18 * (n - this.stopBurstLp);
        rawEmf += this.stopBurstLp;
      }

      // Calibrated passive/active humbucker DI output (~0.20-0.28 single-string peak, matching real DI drive into NAM)
      out[f] = this.pickup.tick(rawEmf) * 0.66;
    }

    return out;
  }
}

// Render two independent double-tracked physical guitarists (distinct pick position, pickup RLC, seeds) + optional Lead
export function renderPhysicalMetalPerformance({
  rhythmEvents,
  leadEvents = [],
  totalFrames,
  sr = 48000,
  style = 'djent',
  tuning = DEFAULT_8_STRING_TUNING,
  seedL = 1011,
  seedR = 2022,
  seedLead = 3033,
  humanizeMs = 3.4,
  pickupL = 'passive_metal',
  pickupR = 'passive_metal',
  pickupLead = 'neck_lead',
  bank = null,
  hybridPickWeight = 0,
}) {
  const gL = new PhysicalGuitar8({
    sr, seed: seedL, tuning, style, role: 'rhythmL',
    pickupModel: pickupL, pickupResShiftHz: 90, pickPos: 0.142,
    humanizeMs, bank, hybridPickWeight,
  });
  const gR = new PhysicalGuitar8({
    sr, seed: seedR, tuning, style, role: 'rhythmR',
    pickupModel: pickupR, pickupResShiftHz: -110, pickPos: 0.168,
    humanizeMs, bank, hybridPickWeight,
  });

  const dryL = gL.renderEvents(rhythmEvents, totalFrames);
  const dryR = gR.renderEvents(rhythmEvents, totalFrames);

  let dryLead = null;
  if (leadEvents && leadEvents.length) {
    const gLead = new PhysicalGuitar8({
      sr, seed: seedLead, tuning, style: 'lead', role: 'lead',
      pickupModel: pickupLead, pickupResShiftHz: 0, pickPos: 0.195,
      humanizeMs: humanizeMs * 0.7, bank, hybridPickWeight: hybridPickWeight * 0.65,
    });
    dryLead = gLead.renderEvents(leadEvents, totalFrames);
  }

  return { dryL, dryR, dryLead };
}
