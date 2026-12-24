/* Interval · Dual-Tier Live Instrument Listener (Partner v6, 2026-12-09).
   Zero-dependency AudioWorkletProcessor ('interval-listen') + Node-exportable ListenDSP.
   Implements:
     1. YIN Fundamental Frequency Estimator (de Cheveigné & Kawahara 2002) with CMNDF & parabolic interpolation
     2. Spectral-flux / RMS onset detector & expressive note segmenter (velocity, duration, pitch-bend semitones, vibrato)
     3. Lightweight 12-bin chromagram for polyphonic chord vs. single-note classification
     4. Real-time band-energy & early-finish silence tracker for reactive accompaniment & turn elision
   License: 100% original clean-room code (ADR-006 compliant). */
(() => {
  'use strict';

  const clamp = (x, lo, hi) => (x < lo ? lo : x > hi ? hi : x);
  const initialFloor = 0.0005;
  const hzToMidi = (hz) => (hz > 0 ? 69 + 12 * Math.log2(hz / 440) : -1);

  // A ringing string can mask the next pick, or both periods can combine
  // into a false bass note. Look for a *rise* at a fundamental and its
  // harmonics, relative to what was already present before the pick.
  class StringTracker {
    constructor(rate) {
      // 256 samples at ~6 kHz cover the same time as the YIN window.
      // Zero padding lets us sample the Hann lobe between harmonic peaks.
      const step = rate / 1024;
      const bins = Math.min(510, Math.ceil(2400 / step));
      this.pitchBins = Float32Array.from({length:87}, (_,n) => 440 * 2**((n-69)/12) / step);
      this.window = new Float32Array(256);
      this.reverse = new Uint16Array(256);
      this.real = new Float32Array(1024);
      this.imag = new Float32Array(1024);
      this.sine = new Float32Array(1024);
      for (let i=0; i<1024; i++) this.sine[i] = Math.sin(2*Math.PI*i/1024);
      for (let i=0; i<256; i++) {
        this.window[i] = (1 - Math.cos(2*Math.PI*i/255)) / 256;
        this.reverse[i] = (this.reverse[i>>1]>>1) | ((i&1)<<9);
      }
      this.levels = Array.from({length:6}, () => new Float32Array(bins));
      this.delta = new Float32Array(bins);
      this.cursor = 0;
      this.older = new Float32Array(87);
      this.recent = new Float32Array(87);
      this.scores = new Float32Array(87);
      this.accent = this.last = 0;
      this.peak = -1;
    }

    spectrum(ring, pos) {
      const { real, imag, window, reverse, sine } = this;
      real.fill(0);
      imag.fill(0);
      // Pair the latest 512 samples from the 4x decimated chroma ring.
      for (let i=0; i<256; i++) {
        const at = (pos + 512 + 2*i) & 1023;
        real[reverse[i]] = (ring[at] + ring[(at+1)&1023]) * window[i];
      }
      // In-place radix-2 FFT. Twiddles and scratch space are reused.
      for (let size=1; size<1024; size*=2) {
        const stride = 512/size;
        for (let i=0; i<1024; i+=size*2) {
          for (let j=0; j<size; j++) {
            const a = i+j, b = a+size;
            const c = sine[256+j*stride], s = sine[j*stride];
            const x = c*real[b]+s*imag[b], y = c*imag[b]-s*real[b];
            real[b] = real[a]-x;
            imag[b] = imag[a]-y;
            real[a] += x;
            imag[a] += y;
          }
        }
      }
      const mag = this.levels[this.cursor];
      for (let i=0; i<mag.length; i++) mag[i] = Math.sqrt(real[i]*real[i] + imag[i]*imag[i]);
      return mag;
    }

    update(ring, pos) {
      const mag = this.spectrum(ring, pos);
      // Compare with the loudest reading 3–5 hops ago. Allow some
      // beating between open strings before counting a rise.
      const { levels, cursor, delta, recent, older, scores } = this;
      const a = levels[(cursor+1)%6], b = levels[(cursor+2)%6], c = levels[(cursor+3)%6];
      this.cursor = (cursor+1)%6;
      this.older = recent;
      this.recent = scores;
      this.scores = older;
      scores.fill(0);
      this.mag = mag;
      this.max = 0;
      for (let i=7; i<mag.length-1; i++) {
        this.max = Math.max(this.max, mag[i]);
        delta[i] = Math.max(0, mag[i] - 1.1*Math.max(a[i], b[i], c[i]));
      }
      this.pick = this.peak;
      this.strength = this.accent;
      this.peak = -1;
      this.accent = 0;
      if (this.max < .0008) {
        this.pick = -1;
        this.last = 0;
        return;
      }
      for (let note=38; note<=86; note++) {
        const k = this.pitchBins[note];
        if (mag[Math.round(k)] < this.max*.105) continue;
        let core = 0, extra = 0;
        for (let h=1; h<=6; h++) {
          const f = k*h, i = Math.round(f);
          if (i>=mag.length-1) break;
          const amp = mag[i];
          if (amp < .035*this.max || !delta[i]) continue;
          // Downweight skirts of neighbouring notes. Around the peak
          // of this padded Hann window the curvature is ~.08 per bin.
          const slope = (mag[i+1]-mag[i-1])/amp;
          const sharp = clamp(1+(2*amp-mag[i-1]-mag[i+1])/(amp*.08), 0, 1);
          const peak = clamp(1-Math.abs(slope)*1.2, .1, 1);
          const center = clamp(1-Math.abs(i+slope/.155-f)*.5, .1, 1);
          const weight = Math.sqrt(delta[i]*amp)*(.4*peak+.6*center)*sharp;
          if (h===1) core = weight;
          else extra += weight * (h===2 ? 1 : h===3 ? .84 : .55);
        }
        if (core < .09*this.max && extra < .30*this.max) continue;
        // Favour corroborating harmonics over a lone high partial.
        scores[note] = (core+extra+.65*Math.min(extra,core)) / (this.max*(note>65 ? 1.35 : 1));
        const score = Math.min(scores[note],recent[note]) + .35*Math.min(scores[note],older[note]);
        if (score > this.accent) {
          this.accent = score;
          this.peak = note;
        }
      }
      // Require evidence across hops and take the local maximum, giving
      // a transient one more hop to resolve before reporting its pitch.
      if (this.strength < this.accent || this.strength < this.last) this.pick = -1;
      this.last = this.strength;
    }

    support(midi) {
      const bin = this.pitchBins[Math.round(midi)];
      return Math.max(this.mag[Math.round(bin)] || 0, this.mag[Math.round(bin*2)] || 0) / (this.max || 1);
    }
  }

  /**
   * Pure-DSP YIN + Onset + Chromagram + Expression tracker.
   * Works identically inside AudioWorkletProcessor and Node unit tests.
   */
  class ListenDSP {
    constructor(sr = 48000, opts = {}) {
      if (sr && typeof sr === 'object') { opts = sr; sr = opts.sr || 48000; }
      this.sr = sr;
      // Keep the same observation time at high interface rates. A 1024
      // sample lag at 96 kHz cannot cover even one cycle of a low E.
      this.decimation = sr >= 176400 ? 4 : sr >= 88200 ? 2 : 1;
      this.analysisRate = sr / this.decimation;
      this.accumulator = 0;
      this.frameSize = opts.frameSize || 2048;
      this.hopSize = (opts.hopSize || 512) * this.decimation;
      this.minHz = opts.minHz || 40;   // Low E1 bass (~41.2 Hz)
      this.maxHz = opts.maxHz || 1400; // High fret guitar / flute
      this.yinThresh = opts.yinThresh || 0.14;
      this.onsetRms = opts.onsetRms || 0.014;
      this.offsetRms = opts.offsetRms || 0.007;
      this.sensitivity = clamp(Number(opts.sensitivity) || 1.0, 0.4, 2.5);
      this.noiseFloor = clamp(Number(opts.noiseFloor) || initialFloor, 0.0005, 0.02);
      this.lastOnsetSec = -99;
      this.quietCandidate = null;
      this.priorPitch = null;

      this.ring = new Float32Array(this.frameSize);
      this.ringPos = 0;
      this.hopCount = 0;
      this.sampleClock = 0;

      // Scratch buffers (zero allocation inside process loop)
      this.win = new Float32Array(this.frameSize);
      this.maxTau = Math.min(this.frameSize >> 1, Math.ceil(this.analysisRate / this.minHz));
      this.minTau = Math.max(2, Math.floor(this.analysisRate / this.maxHz));
      this.diff = new Float32Array(this.maxTau + 2);
      this.cmndf = new Float32Array(this.maxTau + 2);
      this.chroma = new Float32Array(12);
      this.chromaRaw = new Float32Array(12);

      // Precomputed 36-bin Goertzel coeffs (MIDI 40 E2 .. MIDI 75 Eb5, 3 octaves) on 4x-decimated 1024-sample ring (~85 ms @ 48 kHz -> 11.7 Hz bin resolution)
      this.cDecim = 4;
      this.gN = 1024;
      this.cRing = new Float32Array(this.gN);
      this.cRingPos = 0;
      this.cAcc = 0;
      this.cAccN = 0;
      this.cWin = new Float32Array(this.gN);
      this.gHann = new Float32Array(this.gN);
      for (let i = 0; i < this.gN; i++) this.gHann[i] = 0.5 - 0.5 * Math.cos((2 * Math.PI * i) / (this.gN - 1));
      this.gBins = 36;
      this.gCoeff = new Float32Array(this.gBins);
      this.gMag = new Float32Array(this.gBins);
      this.gPc = new Uint8Array(this.gBins);
      const cSr = this.analysisRate / this.cDecim;
      for (let b = 0; b < this.gBins; b++) {
        const m = 40 + b;
        const hz = 440 * Math.pow(2, (m - 69) / 12);
        this.gCoeff[b] = 2 * Math.cos((2 * Math.PI * hz) / cSr);
        this.gPc[b] = ((m % 12) + 12) % 12;
      }
      this.strings = new StringTracker(cSr / 2);
      this.lastBright = 0.25;
      this.isPoly = false;

      // Active note state for onset/bend/vibrato tracking
      this.prevRms = 0;
      this.prevHfc = 0;
      this.active = null;
      this.silenceFrames = 0;
      this.events = [];
    }

    setSensitivity(val) {
      const s = Number(val);
      if (Number.isFinite(s)) this.sensitivity = clamp(s, 0.4, 2.5);
      return this.sensitivity;
    }

    /** Push a block of mono samples (e.g., 128 samples in AudioWorklet); returns emitted events. */
    pushBlock(samples) {
      this.events.length = 0;
      const n = samples.length;
      for (let i = 0; i < n; i++) {
        this.sampleClock++;
        let s = samples[i];
        if (this.decimation > 1) {
          this.accumulator += s;
          if (this.sampleClock % this.decimation) continue;
          s = this.accumulator / this.decimation;
          this.accumulator = 0;
        }
        this.ring[this.ringPos] = s;
        this.ringPos = (this.ringPos + 1) % this.frameSize;
        this.cAcc += s;
        if (++this.cAccN >= this.cDecim) {
          this.cRing[this.cRingPos] = this.cAcc / this.cDecim;
          this.cRingPos = (this.cRingPos + 1) % this.gN;
          this.cAcc = 0;
          this.cAccN = 0;
        }
        this.hopCount += this.decimation;
        if (this.hopCount >= this.hopSize) {
          this.hopCount = 0;
          this._analyzeFrame();
        }
      }
      return this.events.slice();
    }

    /** YIN CMNDF + parabolic interpolation (de Cheveigné & Kawahara 2002). */
    estimatePitch(buf) {
      const N = buf.length;
      const half = this.maxTau;
      const diff = this.diff;
      const cmndf = this.cmndf;

      // Calculate each difference and its cumulative mean in one pass.
      // A clear pitch only needs the first trough and its right neighbour.
      diff[0] = 0;
      cmndf[0] = 1;
      let running = 0, bestTau = -1;
      const W = Math.min(half, N - half);
      for (let tau = 1; tau <= half; tau++) {
        let sum = 0;
        for (let j = 0; j < W; j++) {
          const d = buf[j] - buf[j + tau];
          sum += d * d;
        }
        diff[tau] = sum;
        running += diff[tau];
        cmndf[tau] = running > 1e-12 ? (diff[tau] * tau) / running : 1;
        if (tau > this.minTau && tau < half && cmndf[tau-1] < this.yinThresh && cmndf[tau] >= cmndf[tau-1]) {
          bestTau = tau-1;
          break;
        }
      }
      // At the lowest supported pitch the trough may end at the lag limit.
      if (bestTau < 0 && half-2 >= this.minTau && cmndf[half-2] < this.yinThresh) bestTau = half-1;
      // Fallback: global minimum if moderately pitched
      if (bestTau < 0) {
        let minVal = 0.35;
        for (let tau = this.minTau; tau < half - 1; tau++) {
          if (cmndf[tau] < minVal && cmndf[tau] <= cmndf[tau - 1] && cmndf[tau] <= cmndf[tau + 1]) {
            minVal = cmndf[tau];
            bestTau = tau;
          }
        }
      }
      if (bestTau < 0) return { hz: 0, midi: -1, conf: 0 };

      // 4. Parabolic interpolation around bestTau for sub-Hz precision
      const x0 = bestTau > 1 ? cmndf[bestTau - 1] : cmndf[bestTau];
      const x1 = cmndf[bestTau];
      const x2 = bestTau + 1 <= half ? cmndf[bestTau + 1] : cmndf[bestTau];
      const denom = 2 * (x0 - 2 * x1 + x2);
      const shift = Math.abs(denom) > 1e-12 ? clamp((x0 - x2) / denom, -0.5, 0.5) : 0;
      const exactTau = bestTau + shift;
      const hz = this.analysisRate / exactTau;
      const conf = clamp(1 - x1, 0, 1);
      return { hz, midi: hzToMidi(hz), conf };
    }

    _updateChroma(midi, conf, rms, buf) {
      for (let i = 0; i < 12; i++) {
        this.chroma[i] *= 0.82;
        this.chromaRaw[i] = 0;
      }
      if (buf && rms > this.offsetRms) {
        const bLen = buf.length;
        // Spectral brightness (1st-difference RMS / signal RMS) on full-rate buffer for F-045 thin/open vs thick/fretted string disambiguation
        let diffSq = 0, sigSq = 1e-12;
        for (let i = 1; i < bLen; i++) {
          const a = buf[i], b = buf[i - 1];
          const d = a - b;
          diffSq += d * d;
          sigSq += a * a;
        }
        this.lastBright = clamp(Math.sqrt(diffSq / sigSq), 0, 1);

        // Linearize 4x-decimated chroma ring (~85 ms window -> 11.7 Hz semitone separation)
        const M = this.gN;
        for (let i = 0; i < M; i++) {
          this.cWin[i] = this.cRing[(this.cRingPos + i) % M] * this.gHann[i];
        }
        for (let b = 0; b < this.gBins; b++) {
          const coeff = this.gCoeff[b];
          let s1 = 0, s2 = 0;
          for (let i = 0; i < M; i++) {
            const s0 = this.cWin[i] + coeff * s1 - s2;
            s2 = s1;
            s1 = s0;
          }
          const pwr = Math.max(0, s1 * s1 + s2 * s2 - coeff * s1 * s2);
          this.gMag[b] = Math.sqrt(pwr) / (M * 0.25);
        }
        // Local semitone peak-picking suppresses Hann mainlobe skirts into adjacent +/-1 semitone bins
        for (let b = 0; b < this.gBins; b++) {
          const mag = this.gMag[b];
          const prev = b > 0 ? this.gMag[b - 1] : 0;
          const next = b + 1 < this.gBins ? this.gMag[b + 1] : 0;
          if (mag >= prev && mag >= next) {
            const pc = this.gPc[b];
            if (mag > this.chromaRaw[pc]) this.chromaRaw[pc] = mag;
          }
        }
        let maxMag = 0;
        for (let i = 0; i < 12; i++) if (this.chromaRaw[i] > maxMag) maxMag = this.chromaRaw[i];
        if (maxMag > 1e-4) {
          let strong = 0;
          for (let i = 0; i < 12; i++) {
            const norm = this.chromaRaw[i] / maxMag;
            if (norm >= 0.38) strong++;
            this.chroma[i] = Math.min(1, Math.max(this.chroma[i], norm * clamp(rms * 8, 0.25, 1)));
          }
          this.isPoly = strong >= 3 && conf < 0.88;
        } else {
          this.isPoly = false;
        }
      } else {
        this.isPoly = false;
      }
      if (midi > 0 && conf > 0.5) {
        const pc = ((Math.round(midi) % 12) + 12) % 12;
        this.chroma[pc] = Math.min(1, this.chroma[pc] + rms * conf * 4.5);
      }
    }

    _analyzeFrame() {
      // Linearize ring buffer into scratch window
      const N = this.frameSize;
      let sumSq = 0;
      for (let i = 0; i < N; i++) {
        const s = this.ring[(this.ringPos + i) % N];
        this.win[i] = s;
        sumSq += s * s;
      }
      const rms = Math.sqrt(sumSq / N);
      const nowSec = this.sampleClock / this.sr;
      const sens = this.sensitivity || 1.0;
      const effOnset = Math.max(this.onsetRms / sens, this.noiseFloor * 2.4);
      const effOffset = Math.max(this.offsetRms / sens, this.noiseFloor * 1.45);
      // A direct input can be very clean but much quieter than a strum.
      // Keep the transient gate for unpitched sound. Below it require two
      // agreeing pitch estimates above the measured idle level.
      const quietOn = Math.max(this.onsetRms * .1 / sens, this.noiseFloor * 2.4);
      const quietOff = Math.max(this.offsetRms * .1 / sens, this.noiseFloor * 1.45);
      let pitch = rms > quietOff ? this.estimatePitch(this.win) : { hz: 0, midi: -1, conf: 0 };
      const hum = rms < effOnset && (Math.abs(pitch.hz-50) < 1 || Math.abs(pitch.hz-60) < 1);
      const a = this.active;
      const tracker = this.strings;
      tracker.update(this.cRing, this.cRingPos);
      let newPick = false, overlap = false, ringing = false;
      if (a && (!hum || a.overlap) && rms >= quietOff) {
        const age = nowSec-a.startSec;
        const reference = a.clean ?? a.startMidi;
        const step = Math.abs(pitch.midi-reference);
        let energy = 0;
        const length = Math.min(512,N);
        for (let j=N-length; j<N; j++) energy += this.win[j]*this.win[j];
        const recent = Math.sqrt(energy/length);
        // A short mute is often invisible to the full-window RMS. Keep
        // its time through the attack, even on very fast repeated picks.
        if (recent < .76*rms && nowSec-a.dip > .066) a.dip = nowSec;
        if (pitch.conf < .82) a.interruption = nowSec;
        const afterDip = !a.overlap && nowSec-a.dip < .077 && nowSec-a.dip > .016;
        const broken = nowSec-a.interruption < .045;
        // A hammer-on or pull-off can change fret in two hops without
        // any mute. A slow bend or vibrato stays with the active note.
        const near = !a.overlap && pitch.conf > .975 && step < 5;
        const jump = near &&
          Math.abs(pitch.midi-a.earlier) > .65 && Math.abs(pitch.midi-Math.round(pitch.midi)) < .28 &&
          Math.abs(pitch.midi-a.startMidi) > .65;
        const confirmed = pitch.conf >= .94 && Math.abs(pitch.midi-a.mix) < .45 &&
          ((tracker.peak === Math.round(pitch.midi) && tracker.accent > .5) ||
           (a.startMidi < 38 || a.startMidi > 86) && step >= 2.8);
        const cleanStep = !a.overlap && step > .58 && ((near && broken) || confirmed);
        const next = tracker.pick;
        const returning = a.overlap && Math.abs(a.mix-next) < .42 && tracker.strength < .65;
        const picked = age >= .044 && next > 0 && tracker.strength > (pitch.conf < .95 ? .34 : .42) &&
          Math.abs(next-reference) > .58 && !returning && recent > quietOn &&
          (!afterDip || (pitch.conf < .5 && tracker.strength > 1));
        a.mix = pitch.midi;
        a.earlier = a.lastMidi;
        overlap = a.overlap && !(pitch.conf > .98 && step < .45);
        if (picked && !cleanStep && !jump && (pitch.conf < .93 || Math.abs(pitch.midi-next) > .55)) {
          // Only switch away from YIN on a confirmed new harmonic attack.
          pitch = {midi:next, hz:440*2**((next-69)/12), conf:clamp(.84+.14*tracker.strength,.89,.97)};
          newPick = true;
          overlap = true;
        } else if (a.overlap && !picked && (pitch.conf < .91 || Math.abs(pitch.midi-a.lastMidi) > .68)) {
          // Don't turn the re-emerging old string into a new attack.
          // Only attribute pitch to the melody while its energy remains.
          const support = tracker.support(a.lastMidi);
          ringing = !hum && pitch.conf >= .65;
          if (support >= .10 && tracker.max > quietOff) {
            pitch = {midi:a.lastMidi, hz:440*2**((a.lastMidi-69)/12), conf:Math.min(.95,.82+support*.5)};
          } else {
            pitch = {midi:-1, hz:0, conf:0};
          }
        } else if (age >= .044 && pitch.conf >= (afterDip ? .875 : .93) && recent >= quietOff) {
          const repeated = !a.overlap && broken && step < .46 && rms >= a.peakRms*.36 &&
            (afterDip || tracker.accent < .30 || Math.abs(tracker.peak-pitch.midi) < 1.2);
          newPick = repeated || jump || cleanStep || (step > .58 && (afterDip || picked));
          if (step < .58) a.clean = pitch.midi;
          if (picked && pitch.conf > .98) overlap = false;
        }
      }
      // On the wound strings the pick can occupy most of the first
      // period. A single weak trough often points an octave too low.
      const low = pitch.midi > 0 && pitch.midi < 53;
      const lowString = low || this.active?.lastMidi < 53;
      const stable = pitch.conf >= .65 && this.priorPitch != null &&
        Math.abs(pitch.midi - this.priorPitch) < .45;
      this.priorPitch = pitch.conf >= .65 ? pitch.midi : null;
      const locked = pitch.conf >= .65 && (!lowString || pitch.conf >= .91 || stable);
      const candidate = !this.active && !hum && rms >= quietOn && rms < effOnset && pitch.conf >= (low ? .72 : .82);
      const quietStart = candidate && this.quietCandidate != null && Math.abs(pitch.midi-this.quietCandidate) < .5;
      this.quietCandidate = candidate ? pitch.midi : null;
      this._updateChroma(pitch.midi, pitch.conf, rms, this.win);

      // Slowly track idle noise floor only when below onset gate and unpitched
      if (rms < effOnset && !this.active && (pitch.conf < 0.5 || hum)) {
        const targetFloor = clamp(rms, 0.00025, 0.018);
        this.noiseFloor += (targetFloor-this.noiseFloor) * (targetFloor < this.noiseFloor ? .16 : .04);
      }

      const flux = Math.max(0, rms - this.prevRms);
      // HFC + RMS flux fusion: catches crisp pick transients, palm mutes & chord strums cleanly
      const hfc = rms * this.lastBright;
      const hfcFlux = Math.max(0, hfc - this.prevHfc);
      this.prevHfc = hfc;
      // Beating in a loud sustain can clear an absolute flux threshold.
      // Still admit the high-frequency transient of a fresh pick.
      const swell = this.active && Math.abs(pitch.midi-this.active.lastMidi)<.5 ? this.prevRms * .12 : 0; // about 1 dB
      const isOnset = rms >= effOnset && (flux > Math.max(effOnset * 0.40, swell) ||
        hfcFlux > effOnset * 0.28 || (!this.active && this.silenceFrames >= 1));
      this.prevRms = rms;

      // Keep a decaying note until the quiet gate closes. Releasing at
      // a fraction of peak level can re-open the same tail as a new note.
      const release = a ? quietOff : quietOn;
      const lostPitch = rms < effOffset && pitch.conf < .5 && !ringing;
      const sounding = rms >= release && (!hum || overlap) && !lostPitch;
      // A hard pick can briefly produce a high partial even on low E.
      // Keep the transient immediate but confirm an uncertain first pitch.
      const clearStart = pitch.conf >= .91 || (stable && pitch.conf >= .78);
      const startsNote = !a && locked && (quietStart || (rms >= effOnset && clearStart));
      const change = a && sounding && newPick && (locked || overlap || Math.abs(pitch.midi-a.startMidi) < .38);
      // A resolved pick can arrive sooner than the unpitched strum guard.
      if ((isOnset || startsNote || change) && nowSec-this.lastOnsetSec >= (change ? .057 : .080)) {
        this.lastOnsetSec = nowSec;
        this.events.push({
          type: 'onset',
          t: nowSec,
          rms,
          vel: clamp(Math.sqrt(rms) * 1.9, 0.12, 1.0),
          poly: this.isPoly,
          bright: +this.lastBright.toFixed(3),
          hfc: +hfc.toFixed(5),
          conf: pitch.conf,
          midi: (a || startsNote) && pitch.midi > 0 && pitch.conf >= 0.55 ? Math.round(pitch.midi) : -1,
        });
      }

      if (!sounding) {
        this.silenceFrames++;
        // A single noisy hop between two clean cycles isn't a release.
        if (this.active && this.silenceFrames >= (lostPitch && rms >= release ? 5 : 2)) {
          this._closeActive(nowSec);
        }
      } else {
        this.silenceFrames = 0;
        if (locked || change) {
          if (!this.active) {
            if (startsNote) this._openActive(nowSec, pitch.midi, rms);
          } else {
            this.active.overlap = overlap;
            const semidiff = pitch.midi - this.active.startMidi;
            if (change) {
              this._closeActive(nowSec);
              this._openActive(nowSec, pitch.midi, rms, overlap);
            } else {
              // Update bend & vibrato statistics on sustained note
              this.active.lastMidi = pitch.midi;
              if (semidiff > this.active.maxBend) this.active.maxBend = semidiff;
              if (rms > this.active.peakRms) this.active.peakRms = rms;
              this.active.frames++;
              this.active.pitchSum += pitch.midi;
              const prevDelta = this.active.prevMidiDelta || 0;
              const curDelta = pitch.midi - (this.active.prevMidi || pitch.midi);
              if (prevDelta * curDelta < 0 && Math.abs(curDelta) > 0.08) this.active.vibCrossings++;
              this.active.prevMidiDelta = curDelta;
              this.active.prevMidi = pitch.midi;
            }
          }
        }
      }

      // Emit lightweight telemetry frame for Band Director energy mirroring, FB4 chromagram & bend lock
      const silenceSec = (this.silenceFrames * this.hopSize) / this.sr;
      const cents = pitch.midi > 0 ? Math.round((pitch.midi - Math.round(pitch.midi)) * 100) : 0;
      const bendFromStart = this.active && pitch.midi > 0 ? +(pitch.midi - this.active.startMidi).toFixed(2) : 0;
      const chromaOut = new Array(12);
      for (let i = 0; i < 12; i++) chromaOut[i] = +this.chroma[i].toFixed(3);
      this.events.push({
        type: 'frame',
        t: nowSec,
        rms,
        hz: pitch.hz,
        midi: pitch.midi,
        cents,
        bendSemis: bendFromStart,
        bright: +this.lastBright.toFixed(3),
        poly: this.isPoly,
        chroma: chromaOut,
        conf: pitch.conf,
        noiseFloor: +this.noiseFloor.toFixed(5),
        silenceSec,
      });
    }

    _openActive(t, midi, rms, overlap = false) {
      this.active = {
        startSec: t,
        startMidi: midi,
        lastMidi: midi,
        prevMidi: midi,
        prevMidiDelta: 0,
        peakRms: rms,
        maxBend: 0,
        vibCrossings: 0,
        pitchSum: midi,
        frames: 1,
        overlap,
        dip: -Infinity,
        interruption: -Infinity,
        earlier: midi,
      };
      this.events.push({
        type: 'noteOn',
        t,
        midi: Math.round(midi),
        exactMidi: midi,
        attackRms: rms, // Preserve input dynamics beyond the clamped note velocity.
        cents: Math.round((midi - Math.round(midi)) * 100),
        bright: +this.lastBright.toFixed(3),
        vel: clamp(Math.sqrt(rms) * 1.9, 0.12, 1.0),
      });
    }

    _closeActive(t) {
      const a = this.active;
      if (!a) return;
      const dur = Math.max(0.03, t - a.startSec);
      const vibHz = dur > 0.25 ? (a.vibCrossings * 0.5) / dur : 0;
      this.events.push({
        type: 'noteOff',
        t,
        startSec: a.startSec,
        dur,
        midi: Math.round(a.startMidi),
        bendSemis: a.maxBend > 0.35 ? Number(a.maxBend.toFixed(2)) : 0,
        vibHz: vibHz > 3.2 && vibHz < 9.5 ? Number(vibHz.toFixed(1)) : 0,
        vel: clamp(Math.sqrt(a.peakRms) * 1.9, 0.12, 1.0),
      });
      this.active = null;
    }

    flush(t) {
      this.events.length = 0;
      if (this.active) this._closeActive(t || (this.sampleClock / this.sr));
      return this.events.slice();
    }
  }

  // AudioWorkletProcessor registration (browser worklet scope)
  if (typeof AudioWorkletProcessor !== 'undefined' && typeof registerProcessor === 'function') {
    class IntervalListenProcessor extends AudioWorkletProcessor {
      constructor(options) {
        super();
        const opts = (options && options.processorOptions) || {};
        this.dsp = new ListenDSP(sampleRate, opts);
        this.port.onmessage = (e) => {
          const d = e.data || {};
          if (d.type === 'reset') this.dsp = new ListenDSP(sampleRate, opts);
          else if (d.type === 'config' && d.sensitivity != null) this.dsp.setSensitivity(d.sensitivity);
        };
      }
      process(inputs) {
        const input = inputs && inputs[0] && inputs[0][0];
        if (!input || !input.length) return true;
        const evs = this.dsp.pushBlock(input);
        for (let i = 0; i < evs.length; i++) {
          // Throttle frame messages; always emit noteOn / noteOff immediately
          if (evs[i].type !== 'frame' || (this.dsp.sampleClock % (this.dsp.hopSize * 3)) < 128) {
            this.port.postMessage(evs[i]);
          }
        }
        return true;
      }
    }
    registerProcessor('interval-listen', IntervalListenProcessor);
  }

  // Browser main-thread convenience bridge (audio input + shared FB4/Practice/SlideRule event bus)
  if (typeof window !== 'undefined' && typeof document !== 'undefined') {
    let micStream = null, micSource = null, micNode = null, ownedCtx = null;
    // every stop() moves this on, so a start still waiting on the permission prompt knows it was cancelled
    let micGen = 0;
    let preferredInput = ''; // Session only, never stored or synced.
    const subs = new Set();
    const NOTE_NAMES = ['C', 'C♯', 'D', 'E♭', 'E', 'F', 'F♯', 'G', 'A♭', 'A', 'B♭', 'B'];
    const midiName = (m) => Number.isFinite(m) && m >= 0 ? NOTE_NAMES[((m % 12) + 12) % 12] + (Math.floor(m / 12) - 1) : '';
    const state = {
      active: false,
      mode: 'mic',
      status: 'off',
      error: '',
      lastNote: null,
      chroma: new Array(12).fill(0),
      poly: false,
      notesHeard: 0,
      onsetsHeard: 0,
      missedCues: 0,
      rms: 0,
      noiseFloor: initialFloor,
      sensitivity: 1.0,
      deviceId: '',
      deviceLabel: '',
    };

    const emit = (ev) => {
      if (!ev) return;
      if (ev.type === 'noteOn') {
        state.notesHeard++;
        state.lastNote = { midi: ev.midi, exactMidi: ev.exactMidi != null ? ev.exactMidi : ev.midi, cents: ev.cents || 0, bright: ev.bright, source: ev.source || state.mode, t: ev.t || (performance.now() / 1000) };
      } else if (ev.type === 'onset') {
        state.onsetsHeard++;
        if (Number.isFinite(ev.rms)) state.rms = ev.rms;
      } else if (ev.type === 'frame') {
        if (Number.isFinite(ev.rms)) {
          state.rms = ev.rms;
          if (ev.rms >= 0.025 && ev.midi > 0 && ev.conf != null && ev.conf < 0.45) state.missedCues++;
        }
        if (Number.isFinite(ev.noiseFloor)) state.noiseFloor = ev.noiseFloor;
        if (Array.isArray(ev.chroma)) {
          state.chroma = ev.chroma;
          state.poly = !!ev.poly;
        }
      }
      for (const fn of subs) {
        try { fn(ev); } catch (_) {}
      }
      try {
        window.dispatchEvent(new CustomEvent('iv:listen', { detail: ev }));
      } catch (_) {}
    };

    const subscribe = (fn) => {
      if (typeof fn !== 'function') return () => {};
      subs.add(fn);
      return () => subs.delete(fn);
    };

    const stop = () => {
      micGen++;
      try { if (micNode) micNode.disconnect(); } catch (_) {}
      try { if (micSource) micSource.disconnect(); } catch (_) {}
      try { if (micStream) micStream.getTracks().forEach((tr) => tr.stop()); } catch (_) {}
      micNode = null; micSource = null; micStream = null;
      if (ownedCtx) {
        try { ownedCtx.close && ownedCtx.close(); } catch (_) {}
        ownedCtx = null;
      }
      const wasActive = state.active || state.status !== 'off';
      state.active = false;
      state.status = 'off';
      state.poly = false;
      state.lastNote = null;
      state.notesHeard = 0;
      state.onsetsHeard = 0;
      state.missedCues = 0;
      state.rms = 0;
      state.noiseFloor = initialFloor;
      state.deviceLabel = '';
      state.chroma.fill(0);
      if (wasActive) emit({ type: 'state', active: false, mode: state.mode, status: 'off' });
    };

    function resolveAudioContext(given) {
      if (given && given.state !== 'closed') return given;
      const bandCtx = window.IntervalBand && window.IntervalBand.transport && window.IntervalBand.transport.ctx;
      if (bandCtx && bandCtx.state !== 'closed') return bandCtx;
      const C = window.AudioContext || window.webkitAudioContext;
      if (!C) return null;
      ownedCtx = (window.IntervalQuality && window.IntervalQuality.newContext) ? window.IntervalQuality.newContext() : new C();
      return ownedCtx;
    }

    async function listAudioInputs() {
      if (!navigator.mediaDevices || !navigator.mediaDevices.enumerateDevices) return [];
      try {
        const list = await navigator.mediaDevices.enumerateDevices();
        return list
          .filter((d) => d && d.kind === 'audioinput')
          .map((d, i) => ({ deviceId: d.deviceId || '', label: d.label || ('Input ' + (i + 1)) }));
      } catch (_) {
        return [];
      }
    }

    async function startMic(ctx, onEvent, workletUrl = 'listen-worklet.js', opts = {}) {
      stop();
      const my = micGen;
      state.mode = 'mic';
      state.status = 'starting';
      state.deviceId = (opts && opts.deviceId) || '';
      emit({ type: 'state', active: false, mode: 'mic', status: 'starting' });
      const ac = resolveAudioContext(ctx);
      if (!ac || !navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        state.status = 'unsupported';
        state.error = 'No microphone support in this browser.';
        emit({ type: 'state', active: false, mode: 'mic', status: 'unsupported', error: state.error });
        return false;
      }
      try {
        if (ac.state === 'suspended') await ac.resume();
        // Disable browser voice-call DSP that destroys sustained guitar/bass overtones
        // Keep interface input 1 discrete instead of averaging it with
        // an empty second jack. A mono source can still supply one channel.
        const baseAudio = { channelCount: { ideal: 2 }, echoCancellation: false, noiseSuppression: false, autoGainControl: false };
        // Never substitute a room microphone for a disconnected interface.
        if (my !== micGen) return false;
        if (state.deviceId) baseAudio.deviceId = { exact: state.deviceId };
        const stream = await navigator.mediaDevices.getUserMedia({ audio: baseAudio });
        if (my !== micGen) { try { stream.getTracks().forEach((tr) => tr.stop()); } catch (_) {} return false; }
        micStream = stream;
        try {
          const track = stream.getAudioTracks && stream.getAudioTracks()[0];
          state.deviceLabel = (track && track.label) || '';
          track?.addEventListener?.('ended', () => {
            if (my !== micGen) return;
            stop();
            state.status = 'disconnected';
            emit({ type:'state', active:false, mode:'mic', status:'disconnected' });
          }, { once: true });
        } catch (_) {}
        await ac.audioWorklet.addModule(workletUrl);
        if (my !== micGen) { try { stream.getTracks().forEach((tr) => tr.stop()); } catch (_) {} return false; }
        micSource = ac.createMediaStreamSource(micStream);
        if (opts && Number.isFinite(Number(opts.sensitivity))) {
          state.sensitivity = clamp(Number(opts.sensitivity), 0.4, 2.5);
        }
        micNode = new AudioWorkletNode(ac, 'interval-listen', { processorOptions: { sensitivity: state.sensitivity } });
        micNode.port.onmessage = (e) => {
          if (my !== micGen) return;
          const ev = e.data;
          if (typeof onEvent === 'function') onEvent(ev);
          emit(ev);
        };
        micSource.connect(micNode);
        preferredInput = state.deviceId;
        state.active = true;
        state.status = 'live';
        state.error = '';
        emit({ type: 'state', active: true, mode: 'mic', status: 'live', deviceLabel: state.deviceLabel });
        return true;
      } catch (err) {
        if (my !== micGen) return false; // cancelled while waiting: the newer stop() or start() owns the state
        stop();
        state.status = ['NotAllowedError','SecurityError'].includes(err?.name) ? 'denied'
          : ['OverconstrainedError','NotFoundError'].includes(err?.name) ? 'disconnected' : 'error';
        state.error = (err && err.message) || String(err || 'mic error');
        emit({ type: 'state', active: false, mode: 'mic', status: state.status, error: state.error });
        return false;
      }
    }

    async function connect(mode = 'mic', ctx = null, onEvent = null, opts = {}) {
      if (mode !== 'mic') { stop(); return false; }
      if (opts.deviceId == null) opts = { ...opts, deviceId: preferredInput };
      return startMic(ctx, onEvent, new URL('listen-worklet.js', document.baseURI).href, opts);
    }

    function setSensitivity(val) {
      const s = Number(val);
      if (!Number.isFinite(s)) return state.sensitivity;
      state.sensitivity = clamp(s, 0.4, 2.5);
      try {
        if (micNode && micNode.port) micNode.port.postMessage({ type: 'config', sensitivity: state.sensitivity });
      } catch (_) {}
      return state.sensitivity;
    }

    function getDiagnostics() {
      return {
        active: state.active,
        mode: state.mode,
        status: state.status,
        error: state.error,
        notesHeard: state.notesHeard,
        onsetsHeard: state.onsetsHeard,
        missedCues: state.missedCues,
        lastMidi: state.lastNote ? state.lastNote.midi : null,
        lastNoteName: state.lastNote ? midiName(state.lastNote.midi) : '',
        rms: +state.rms.toFixed(4),
        noiseFloor: +state.noiseFloor.toFixed(5),
        sensitivity: +state.sensitivity.toFixed(2),
        deviceId: state.deviceId,
        deviceLabel: state.deviceLabel,
      };
    }

    function injectEvent(ev) {
      if (!state.active) {
        state.active = true;
        state.status = 'live';
        state.mode = (ev && ev.source) || 'mic';
        emit({ type: 'state', active: true, mode: state.mode, status: 'live' });
      }
      emit(ev);
      return true;
    }

    window.IntervalListen = {
      ListenDSP,
      listAudioInputs,
      setSensitivity,
      getDiagnostics,
      startMic,
      getInput: () => preferredInput,
      setInput: id => { preferredInput = String(id || ''); },
      connect,
      stop,
      subscribe,
      injectEvent,
      getState: () => Object.assign({}, state, { chroma: state.chroma.slice() }),
    };
  }

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = { ListenDSP, hzToMidi };
  }
})();
