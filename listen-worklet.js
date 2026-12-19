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
  const hzToMidi = (hz) => (hz > 0 ? 69 + 12 * Math.log2(hz / 440) : -1);

  /**
   * Pure-DSP YIN + Onset + Chromagram + Expression tracker.
   * Works identically inside AudioWorkletProcessor and Node unit tests.
   */
  class ListenDSP {
    constructor(sr = 48000, opts = {}) {
      if (sr && typeof sr === 'object') { opts = sr; sr = opts.sr || 48000; }
      this.sr = sr;
      this.frameSize = opts.frameSize || 2048;
      this.hopSize = opts.hopSize || 512;
      this.minHz = opts.minHz || 40;   // Low E1 bass (~41.2 Hz)
      this.maxHz = opts.maxHz || 1400; // High fret guitar / flute
      this.yinThresh = opts.yinThresh || 0.14;
      this.onsetRms = opts.onsetRms || 0.014;
      this.offsetRms = opts.offsetRms || 0.007;
      this.sensitivity = clamp(Number(opts.sensitivity) || 1.0, 0.4, 2.5);
      this.noiseFloor = clamp(Number(opts.noiseFloor) || 0.0025, 0.0005, 0.02);
      this.lastOnsetSec = -99;

      this.ring = new Float32Array(this.frameSize);
      this.ringPos = 0;
      this.hopCount = 0;
      this.sampleClock = 0;

      // Scratch buffers (zero allocation inside process loop)
      this.win = new Float32Array(this.frameSize);
      this.maxTau = Math.min(this.frameSize >> 1, Math.ceil(this.sr / this.minHz));
      this.minTau = Math.max(2, Math.floor(this.sr / this.maxHz));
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
      const cSr = this.sr / this.cDecim;
      for (let b = 0; b < this.gBins; b++) {
        const m = 40 + b;
        const hz = 440 * Math.pow(2, (m - 69) / 12);
        this.gCoeff[b] = 2 * Math.cos((2 * Math.PI * hz) / cSr);
        this.gPc[b] = ((m % 12) + 12) % 12;
      }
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
        const s = samples[i];
        this.ring[this.ringPos] = s;
        this.ringPos = (this.ringPos + 1) % this.frameSize;
        this.cAcc += s;
        if (++this.cAccN >= this.cDecim) {
          this.cRing[this.cRingPos] = this.cAcc / this.cDecim;
          this.cRingPos = (this.cRingPos + 1) % this.gN;
          this.cAcc = 0;
          this.cAccN = 0;
        }
        this.sampleClock++;
        this.hopCount++;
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

      // 1. Difference function d(tau)
      diff[0] = 0;
      const W = Math.min(half, N - half);
      for (let tau = 1; tau <= half; tau++) {
        let sum = 0;
        for (let j = 0; j < W; j++) {
          const d = buf[j] - buf[j + tau];
          sum += d * d;
        }
        diff[tau] = sum;
      }

      // 2. Cumulative mean normalized difference function d'(tau)
      cmndf[0] = 1;
      let running = 0;
      for (let tau = 1; tau <= half; tau++) {
        running += diff[tau];
        cmndf[tau] = running > 1e-12 ? (diff[tau] * tau) / running : 1;
      }

      // 3. Absolute threshold search (first local minimum below yinThresh)
      let bestTau = -1;
      for (let tau = this.minTau; tau < half - 1; tau++) {
        if (cmndf[tau] < this.yinThresh) {
          while (tau + 1 < half && cmndf[tau + 1] < cmndf[tau]) tau++;
          bestTau = tau;
          break;
        }
      }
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
      const hz = this.sr / exactTau;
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
      const pitch = rms > effOffset ? this.estimatePitch(this.win) : { hz: 0, midi: -1, conf: 0 };
      this._updateChroma(pitch.midi, pitch.conf, rms, this.win);

      // Slowly track idle noise floor only when below onset gate and unpitched
      if (rms < effOnset && (!this.active) && pitch.conf < 0.5) {
        const targetFloor = clamp(rms, 0.0008, 0.018);
        this.noiseFloor = this.noiseFloor * 0.96 + targetFloor * 0.04;
      }

      const flux = Math.max(0, rms - this.prevRms);
      // HFC + RMS flux fusion: catches crisp pick transients, palm mutes & chord strums cleanly
      const hfc = rms * this.lastBright;
      const hfcFlux = Math.max(0, hfc - this.prevHfc);
      this.prevHfc = hfc;
      const isOnset = rms >= effOnset && (flux > effOnset * 0.40 || hfcFlux > effOnset * 0.28 || (!this.active && this.silenceFrames >= 1));
      this.prevRms = rms;

      // Fast guitar-proof onset/strum stream: fires on chords, double-stops, palm-mutes, and single notes
      if (isOnset && (nowSec - this.lastOnsetSec) >= 0.080) {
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
          midi: pitch.midi > 0 && pitch.conf >= 0.55 ? Math.round(pitch.midi) : -1,
        });
      }

      if (rms < effOffset) {
        this.silenceFrames++;
        if (this.active && this.silenceFrames >= 2) {
          this._closeActive(nowSec);
        }
      } else {
        this.silenceFrames = 0;
        if (pitch.midi > 0 && pitch.conf >= 0.65) {
          const rounded = Math.round(pitch.midi);
          if (!this.active) {
            if (rms >= effOnset) this._openActive(nowSec, pitch.midi, rms);
          } else {
            const semidiff = pitch.midi - this.active.startMidi;
            // Distinguish a smooth bend (< 2.6 semis, no sharp flux) from a new note attack
            if (isOnset && Math.abs(rounded - Math.round(this.active.lastMidi)) >= 1 && flux > effOnset * 0.65) {
              this._closeActive(nowSec);
              this._openActive(nowSec, pitch.midi, rms);
            } else if (Math.abs(semidiff) >= 2.8) {
              this._closeActive(nowSec);
              this._openActive(nowSec, pitch.midi, rms);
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

    _openActive(t, midi, rms) {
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
      };
      this.events.push({
        type: 'noteOn',
        t,
        midi: Math.round(midi),
        exactMidi: midi,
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

  // Browser main-thread convenience bridge (mic + Web MIDI + shared FB4/Practice/SlideRule event bus)
  if (typeof window !== 'undefined' && typeof document !== 'undefined') {
    let micStream = null, micSource = null, micNode = null, midiAccess = null, ownedCtx = null;
    // every stop() moves this on, so a start still waiting on the permission prompt knows it was cancelled
    let micGen = 0;
    const heldMidi = new Map();
    const boundInputs = new Set();
    function releaseInputs() {
      for (const input of boundInputs) input.onmidimessage = null;
      boundInputs.clear();
      heldMidi.clear();
    }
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
      noiseFloor: 0.0025,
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
      releaseInputs();
      if (midiAccess) {
        midiAccess.onstatechange = null;
        midiAccess = null;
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
      state.noiseFloor = 0.0025;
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
        const baseAudio = { echoCancellation: false, noiseSuppression: false, autoGainControl: false };
        let stream;
        if (opts && opts.deviceId) {
          try {
            stream = await navigator.mediaDevices.getUserMedia({ audio: Object.assign({}, baseAudio, { deviceId: { exact: opts.deviceId } }) });
          } catch (dErr) {
            if (dErr && dErr.name === 'OverconstrainedError') {
              state.deviceId = '';
              stream = await navigator.mediaDevices.getUserMedia({ audio: baseAudio });
            } else {
              throw dErr;
            }
          }
        } else {
          stream = await navigator.mediaDevices.getUserMedia({ audio: baseAudio });
        }
        if (my !== micGen) { try { stream.getTracks().forEach((tr) => tr.stop()); } catch (_) {} return false; }
        micStream = stream;
        try {
          const track = stream.getAudioTracks && stream.getAudioTracks()[0];
          state.deviceLabel = (track && track.label) || '';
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
        state.active = true;
        state.status = 'live';
        state.error = '';
        emit({ type: 'state', active: true, mode: 'mic', status: 'live', deviceLabel: state.deviceLabel });
        return true;
      } catch (err) {
        if (my !== micGen) return false; // cancelled while waiting: the newer stop() or start() owns the state
        stop();
        state.status = (err && (err.name === 'NotAllowedError' || err.name === 'SecurityError')) ? 'denied' : 'error';
        state.error = (err && err.message) || String(err || 'mic error');
        emit({ type: 'state', active: false, mode: 'mic', status: state.status, error: state.error });
        return false;
      }
    }

    async function startMidi(onEvent) {
      stop();
      const my = micGen;
      state.mode = 'midi';
      state.status = 'starting';
      emit({ type: 'state', active: false, mode: 'midi', status: 'starting' });
      if (!navigator.requestMIDIAccess) {
        state.status = 'unsupported';
        state.error = 'Web MIDI is not available in this browser.';
        emit({ type: 'state', active: false, mode: 'midi', status: 'unsupported', error: state.error });
        return false;
      }
      try {
        const access = await navigator.requestMIDIAccess();
        if (my !== micGen) return false;
        midiAccess = access;
        const emitMidiChordIfPoly = (tSec) => {
          if (heldMidi.size >= 3) {
            const chroma = new Array(12).fill(0);
            const midis = [...heldMidi.keys()].sort((a, b) => a - b);
            for (const [m, info] of heldMidi.entries()) {
              const v = typeof info === 'number' ? info : (info && info.vel) || 0.7;
              const pc = ((m % 12) + 12) % 12;
              chroma[pc] = Math.max(chroma[pc], +v.toFixed(3));
            }
            const fev = { type: 'frame', t: tSec, rms: 0.25, midi: midis[0], conf: 0.95, poly: true, chroma, midis, source: 'midi' };
            if (typeof onEvent === 'function') onEvent(fev);
            emit(fev);
          }
        };
        const bindInputs = () => {
          if (my !== micGen) return;
          releaseInputs();
          if (!midiAccess.inputs.size) {
            stop();
            state.status = 'disconnected';
            emit({ type:'state', active:false, mode:'midi', status:'disconnected', inputs:0 });
            return;
          }
          for (const inp of midiAccess.inputs.values()) {
            boundInputs.add(inp);
            inp.onmidimessage = (msg) => {
              if (my !== micGen || access.inputs.get(inp.id) !== inp) return;
              const [st, d1, d2] = msg.data || [];
              const cmd = st & 0xf0;
              const ch = st & 0x0f;
              const tSec = performance.now() / 1000;
              if (cmd === 0x90 && d2 > 0) {
                const vel = d2 / 127;
                heldMidi.set(d1, { vel, t: tSec });
                const ev = { type: 'noteOn', t: tSec, midi: d1, exactMidi: d1, cents: 0, vel, channel: ch, source: 'midi' };
                if (typeof onEvent === 'function') onEvent(ev);
                emit(ev);
                emitMidiChordIfPoly(tSec);
              } else if (cmd === 0x80 || (cmd === 0x90 && d2 === 0)) {
                const prev = heldMidi.get(d1);
                heldMidi.delete(d1);
                const prevT = prev && typeof prev === 'object' ? prev.t : null;
                const realDur = prevT != null ? Math.max(0.03, +(tSec - prevT).toFixed(4)) : 0.25;
                const ev = { type: 'noteOff', t: tSec, midi: d1, dur: realDur, bendSemis: 0, vibHz: 0, vel: (prev && typeof prev === 'object' ? prev.vel : 0.7) || 0.7, channel: ch, source: 'midi' };
                if (typeof onEvent === 'function') onEvent(ev);
                emit(ev);
              }
            };
          }
        };
        bindInputs();
        if (my !== micGen) return false;
        midiAccess.onstatechange = bindInputs;
        state.active = true;
        state.status = 'live';
        state.error = '';
        emit({ type: 'state', active: true, mode: 'midi', status: 'live', inputs: midiAccess.inputs.size });
        return true;
      } catch (err) {
        if (my !== micGen) return false;
        stop();
        state.status = 'denied';
        state.error = (err && err.message) || 'MIDI access refused';
        emit({ type: 'state', active: false, mode: 'midi', status: 'denied', error: state.error });
        return false;
      }
    }

    async function connect(mode = 'mic', ctx = null, onEvent = null, opts = {}) {
      const m = mode === 'midi' ? 'midi' : 'mic';
      if (m === 'midi') return startMidi(onEvent);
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
      startMidi,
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
