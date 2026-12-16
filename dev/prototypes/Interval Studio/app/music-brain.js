/* Interval · Music Brain v2 (Dec 2026).
 * Pure, zero-DOM, deterministic musical intelligence core shared by Band (09-iv-band.js),
 * Moments (moments.js), Partner (partner.js), and Didactic Telemetry (feel.js / Neck / Circle).
 *
 * Modules:
 *   1. Functional Harmonic Syntax & Tension (Rohrmeier 2011 + Lerdahl TPS + Huron ITPRA)
 *   2. 4-8 Bar Viterbi Multi-Bar Voice-Leading Solver (Tymoczko geometric voice leading + spectral unmasking)
 *   3. Hierarchical Two-Level Expressive Phrasing & Coupled 1/f Ensemble Pocket Clock (VirtuosoNet/KTH + Senn/Hennig)
 *   4. Universal Rational-Fraction Meter & Moments Adapter (3/4, 5/4, 6/8, 7/8, 12/8, 4/4)
 *   5. Glass-Box Semantic Telemetry Bridge (emits structured musical decisions onto IntervalFeel)
 */
(function (root) {
  'use strict';

  const mod12 = (n) => ((n % 12) + 12) % 12;
  const clamp = (x, a, b) => (x < a ? a : x > b ? b : x);

  // Deterministic PRNG (Mulberry32)
  function mulberry32(seed) {
    let a = (seed >>> 0) || 1;
    return () => {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  // Voss-McCartney 1/f pink-noise generator (Hennig long-range correlated human timing drift)
  function createPinkNoise(seed, rows = 8) {
    const rng = mulberry32(seed);
    const vals = new Float64Array(rows);
    let sum = 0, counter = 0;
    for (let i = 0; i < rows; i++) { vals[i] = rng() * 2 - 1; sum += vals[i]; }
    return () => {
      counter = (counter + 1) >>> 0;
      let diff = counter ^ (counter - 1);
      for (let i = 0; i < rows; i++) {
        if (diff & (1 << i)) {
          sum -= vals[i];
          vals[i] = rng() * 2 - 1;
          sum += vals[i];
        }
      }
      return clamp(sum / (rows * 0.55), -1, 1);
    };
  }

  // =========================================================================
  // 1. FUNCTIONAL HARMONIC SYNTAX & TENSION (Rohrmeier + Lerdahl + Huron)
  // =========================================================================
  const MODE_STEPS = {
    major: [0, 2, 4, 5, 7, 9, 11],
    minor: [0, 2, 3, 5, 7, 8, 10],
    dorian: [0, 2, 3, 5, 7, 9, 10],
    mixolydian: [0, 2, 4, 5, 7, 9, 10],
    lydian: [0, 2, 4, 6, 7, 9, 11],
    phrygian: [0, 1, 3, 5, 7, 8, 10],
    harmonicMinor: [0, 2, 3, 5, 7, 8, 11],
    melodicMinor: [0, 2, 3, 5, 7, 9, 11],
    phrygianDominant: [0, 1, 4, 5, 7, 8, 10],
    locrian: [0, 1, 3, 5, 6, 8, 10],
  };

  // Circle-of-fifths distance between two pitch classes (0..6)
  function fifthsDist(pcA, pcB) {
    const d = mod12((pcB - pcA) * 7);
    return Math.min(d, 12 - d);
  }

  const dominantQuality = q => ['7', '9', '13', '7b9', '7#9', '7alt', 'dom7'].includes(q);
  function classifyFunction(chord, nextChord, modeSteps, blues) {
    const r = mod12(chord.root || 0);
    const q = String(chord.quality || 'maj');
    const isDom7 = dominantQuality(q);
    const isMin = q.startsWith('min') || q === 'm' || q === 'm7' || q === 'm9' || q === 'dim' || q === 'm7b5';
    const isMaj = !isMin && q !== '5' && q !== 'sus2' && q !== 'sus4';
    const nextR = nextChord ? mod12(nextChord.root || 0) : null;
    const thirdChromatic = isMaj && !modeSteps.includes(mod12(r + 4));

    // B02: Plain tonic triad (I) stays tonic even before IV (C -> F); only explicit dominant-7th evidence (C7 -> F) tonicizes IV
    if (r === 0) {
      if (isDom7 && nextR === 5 && !blues) {
        return { func: 'SecD', tps: 0.72, label: 'secondary dominant (V7/IV)', alt: 'tonic' };
      }
      return { func: 'T', tps: 0.08, label: 'tonic' };
    }
    // Secondary dominant / V-of-X check: root a fifth above next chord with dominant-7th OR chromatic leading-tone 3rd evidence
    if (nextR != null && mod12(r - nextR) === 7 && r !== 7 && (isDom7 || thirdChromatic)) {
      return { func: 'SecD', tps: 0.72, label: 'secondary dominant' };
    }
    // Tritone substitution check (root a semitone above next chord, dominant quality)
    if (nextR != null && mod12(r - nextR) === 1 && isDom7) {
      return { func: 'SubV', tps: 0.85, label: 'tritone substitution' };
    }
    // Primary functional regions
    if (r === 7 && (isMaj || isDom7)) return { func: 'D', tps: 0.82, label: 'dominant' };
    if (r === 11 && (q.includes('dim') || q === 'm7b5')) return { func: 'D', tps: 0.86, label: 'leading-tone dominant' };
    if (r === 5 || r === 2) {
      const borrowed = (r === 5 && isMin && modeSteps.includes(4));
      return { func: borrowed ? 'Modal' : 'PD', tps: borrowed ? 0.68 : 0.48, label: borrowed ? 'borrowed iv' : 'predominant' };
    }
    if (r === 9 || r === 4) {
      // Major III (e.g. B in G major, Creep) is chromatic mediant / secondary dominant to vi
      if (r === 4 && isMaj && modeSteps.includes(4) && !modeSteps.includes(8)) {
        return { func: 'SecD', tps: 0.74, label: 'chromatic III / V-of-vi' };
      }
      return { func: 'T', tps: 0.28, label: 'tonic prolongation' };
    }
    if (r === 10 || r === 8 || r === 3) {
      const inScale = modeSteps.includes(r);
      return { func: inScale ? 'PD' : 'Modal', tps: inScale ? 0.52 : 0.66, label: inScale ? 'subtonic/submediant' : 'modal mixture' };
    }
    return { func: 'Modal', tps: clamp(0.35 + fifthsDist(0, r) * 0.1, 0.2, 0.95), label: 'chromatic colour' };
  }

  function detectCadence(curFunc, curRoot, nextRoot, arrivalEndsPhrase, seam) {
    const r0 = mod12(curRoot || 0);
    const none = { kind: 'none', strength: 0 };
    // At a stop the dominant itself carries the label. Never resolve into the next phrase.
    if (nextRoot == null) return curFunc === 'D' && r0 === 7 ? { kind: 'half', strength: 0.55 } : none;
    const r1 = mod12(nextRoot);
    if (seam) return curFunc === 'D' && r1 === 0 ? { kind: 'turnaround', strength: 0.4 } : none;
    if (curFunc === 'SecD' && mod12(r0 - r1) === 7) return { kind: 'tonicization', strength: 0.75 };
    if (!arrivalEndsPhrase) return none;
    if ((curFunc === 'D' || curFunc === 'SubV') && r1 === 0) return { kind: 'authentic', strength: 1.0 };
    if (curFunc === 'D' && (r1 === 9 || r1 === 8)) return { kind: 'deceptive', strength: 0.8 };
    if ((curFunc === 'PD' || curFunc === 'Modal') && r0 === 5 && r1 === 0) return { kind: 'plagal', strength: 0.68 };
    return none;
  }

  /**
   * Analyze a chord progression into functional syntax, Lerdahl TPS tension,
   * Huron ITPRA cadence expectation, and phrase-arch intensity.
   * chords: [{ root (0..11 relative to tonic), quality, pcs?, phraseEnd? (on arrival) }]
   * opts: { loop?: boolean (default true) }
   */
  function analyzeProgression(chords, key = { tonic: 0, mode: 'major' }, opts = {}) {
    const list = Array.isArray(chords) ? chords : [];
    const n = list.length;
    if (!n) return [];
    const loop = opts && opts.loop === false ? false : true;
    const modeSteps = MODE_STEPS[key.mode] || MODE_STEPS.major;
    // In a blues loop I7 is a recurring home sonority alongside IV7 and V7.
    // A lone I7 resolving to IV still tonicizes IV.
    const sevenths = list.filter(c => dominantQuality(c.quality)).map(c => mod12(c.root));
    const blues = loop && sevenths.filter(r => r === 0).length > 1 && sevenths.includes(5) && sevenths.includes(7);
    const ends = i => !!list[i].phraseEnd || (!loop && i === n - 1);
    const next = i => ends(i) ? null : list[(i + 1) % n];
    const raw = list.map((c, i) => classifyFunction(c, next(i), modeSteps, blues));

    const barCount = (list[n - 1].bar ?? n - 1) + 1;
    const phraseLen = Math.min(8, Math.max(2, barCount));
    return list.map((c, i) => {
      const cur = raw[i];
      const bar = c.bar ?? i;
      const isPhraseEnd = ends(i) || ((bar + 1) % phraseLen === 0 && list[i + 1]?.bar !== bar);
      // The periodic fill grid is not evidence of an ending.
      const cad = detectCadence(cur.func, c.root, next(i)?.root, i + 1 < n && ends(i + 1), loop && i === n - 1);
      // Phrase-arch position (0..1): builds toward bar 3/4 or 7/8, releases on bar 1
      const pos = (bar % phraseLen) / Math.max(1, phraseLen - 1);
      const arch = Math.sin(pos * Math.PI * 0.85);
      // Combined tension (0..1): TPS distance + cadence anticipation + phrase arch
      const tension = clamp(0.55 * cur.tps + 0.25 * cad.strength + 0.20 * arch, 0.05, 1.0);
      // Fill likelihood rises on cadential turnaround bars (especially phrase end)
      const fillWeight = clamp((isPhraseEnd ? 0.55 : 0.08) + cad.strength * 0.35 + (tension > 0.7 ? 0.1 : 0), 0, 1);
      return {
        index: i,
        bar, seg: c.seg ?? 0,
        root: mod12(c.root || 0),
        quality: c.quality || 'maj',
        func: cur.func,
        label: cur.label,
        tps: Number(cur.tps.toFixed(3)),
        cadence: cad.kind,
        cadenceStrength: cad.strength,
        phraseArch: Number(arch.toFixed(3)),
        tension: Number(tension.toFixed(3)),
        fillWeight: Number(fillWeight.toFixed(3)),
      };
    });
  }

  // =========================================================================
  // 2. 4-8 BAR VITERBI MULTI-BAR VOICE-LEADING SOLVER (Tymoczko)
  // =========================================================================

  // Generate candidate keyboard voicings for a pitch-class set within [lo, hi]
  function candidateKeyVoicings(pcs, lo = 52, hi = 76, maxNotes = 4) {
    const raw = Array.isArray(pcs) ? pcs : (pcs && typeof pcs[Symbol.iterator] === 'function' ? Array.from(pcs) : [0, 4, 7]);
    const uniq = Array.from(new Set((raw.length ? raw : [0, 4, 7]).map(mod12)));
    const target = uniq.slice(0, Math.min(maxNotes, uniq.length));
    const cands = [];
    // Build all close and drop-2 voicings across inversions in [lo, hi]
    for (let inv = 0; inv < target.length; inv++) {
      const rot = target.slice(inv).concat(target.slice(0, inv));
      for (let baseOct = Math.floor(lo / 12) - 1; baseOct <= Math.ceil(hi / 12); baseOct++) {
        const v = [];
        let cur = baseOct * 12 + rot[0];
        if (cur < lo || cur > hi) continue;
        v.push(cur);
        for (let k = 1; k < rot.length; k++) {
          let p = rot[k] + Math.floor(cur / 12) * 12;
          while (p <= cur) p += 12;
          v.push(p);
          cur = p;
        }
        if (v[v.length - 1] <= hi) {
          cands.push(v);
          // Drop-2 voicing for 4-note chords (wider, richer studio spread)
          if (v.length === 4) {
            const drop2 = [v[2] - 12, v[0], v[1], v[3]].sort((a, b) => a - b);
            if (drop2[0] >= lo && drop2[drop2.length - 1] <= hi) cands.push(drop2);
          }
        }
      }
    }
    if (!cands.length) {
      // Fallback: place notes cleanly near center
      const mid = Math.round((lo + hi) / 2);
      const fb = target.map((pc, idx) => {
        let p = Math.floor(mid / 12) * 12 + pc;
        while (p < lo) p += 12;
        while (p > hi) p -= 12;
        return p + (idx > 0 && p <= lo + 2 ? 12 : 0);
      }).sort((a, b) => a - b);
      cands.push(fb);
    }
    return cands;
  }

  // Tymoczko-inspired voice-leading transition cost between voicing A and voicing B
  function voiceLeadingCost(vA, vB, opts = {}) {
    const a = vA.slice().sort((x, y) => x - y);
    const b = vB.slice().sort((x, y) => x - y);
    const n = Math.max(a.length, b.length);
    let semitoneSum = 0;
    let commonTones = 0;
    let guideBonus = 0;
    let crossings = 0;
    for (let i = 0; i < n; i++) {
      const pa = a[Math.min(i, a.length - 1)];
      const pb = b[Math.min(i, b.length - 1)];
      const d = Math.abs(pb - pa);
      semitoneSum += d;
      if (d === 0) commonTones++;
      // Semitone voice-leading resolution (7->1, 4->3, chromatic inner voice like Creep)
      if (d === 1) guideBonus += 1.8;
      else if (d === 2) guideBonus += 0.6;
      if (i > 0) {
        const paPrev = a[Math.min(i - 1, a.length - 1)];
        const pbPrev = b[Math.min(i - 1, b.length - 1)];
        if (pb < paPrev || pa > pbPrev) crossings++;
      }
    }
    // Spectral unmasking penalty: discourage keys piling into 200-450 Hz (MIDI 55-68) when guitar/bass active
    let maskPenalty = 0;
    if (opts.avoidLo && opts.avoidHi) {
      for (const p of b) {
        if (p >= opts.avoidLo && p <= opts.avoidHi) maskPenalty += 2.6;
      }
    }
    // Prefer center of target register
    const center = ((opts.lo || 52) + (opts.hi || 76)) * 0.5;
    const meanB = b.reduce((s, x) => s + x, 0) / b.length;
    const regCost = Math.abs(meanB - center) * 0.14;

    return semitoneSum * 1.0 - commonTones * 0.75 - guideBonus + crossings * 3.5 + maskPenalty + regCost;
  }

  /**
   * Solve optimal multi-bar keyboard voicings over an entire chord sequence using Viterbi DP.
   * chordPcsList: array of pitch-class arrays (e.g. [[7,11,2], [11,3,6], [0,4,7], [0,3,7]])
   */
  function solveKeysVoicings(chordPcsList, opts = {}) {
    const lo = opts.lo != null ? opts.lo : 52;
    const hi = opts.hi != null ? opts.hi : 76;
    const maxNotes = opts.maxNotes || 4;
    const n = chordPcsList.length;
    if (!n) return [];
    const layers = chordPcsList.map((pcs) => candidateKeyVoicings(pcs, lo, hi, maxNotes));
    const dp = layers.map((L) => new Float64Array(L.length).fill(Infinity));
    const back = layers.map((L) => new Int32Array(L.length).fill(-1));

    const center = (lo + hi) * 0.5;
    for (let j = 0; j < layers[0].length; j++) {
      const v = layers[0][j];
      const mean = v.reduce((s, x) => s + x, 0) / v.length;
      let m0 = 0; if (opts.avoidLo && opts.avoidHi) { for (const p of v) if (p >= opts.avoidLo && p <= opts.avoidHi) m0 += 2.6; }
      dp[0][j] = Math.abs(mean - center) * 0.25 + m0 + (opts.prev ? voiceLeadingCost(opts.prev, v, opts) : 0);
    }

    for (let t = 1; t < n; t++) {
      const prevL = layers[t - 1], curL = layers[t];
      for (let j = 0; j < curL.length; j++) {
        let best = Infinity, bestI = 0;
        for (let i = 0; i < prevL.length; i++) {
          const c = dp[t - 1][i] + voiceLeadingCost(prevL[i], curL[j], opts);
          if (c < best) { best = c; bestI = i; }
        }
        dp[t][j] = best;
        back[t][j] = bestI;
      }
    }

    // Include loop-seam wraparound cost so bar N resolves smoothly back to bar 0
    let bestEnd = 0, bestScore = Infinity;
    for (let j = 0; j < layers[n - 1].length; j++) {
      const wrap = opts.loop !== false && n > 1 ? voiceLeadingCost(layers[n - 1][j], layers[0][0], opts) * 0.35 : 0;
      if (dp[n - 1][j] + wrap < bestScore) { bestScore = dp[n - 1][j] + wrap; bestEnd = j; }
    }

    const out = new Array(n);
    let idx = bestEnd;
    for (let t = n - 1; t >= 0; t--) {
      out[t] = layers[t][idx];
      idx = back[t][idx];
    }
    return out;
  }

  /**
   * Solve smooth multi-bar bass root/approach sequence with contrary-motion preference.
   */
  function solveBassLine(rootsPc, opts = {}) {
    const lo = opts.lo != null ? opts.lo : 28;
    const hi = opts.hi != null ? opts.hi : 47;
    const n = rootsPc.length;
    if (!n) return [];
    const layers = rootsPc.map((pc) => {
      const p = mod12(typeof pc === 'number' ? pc : (pc && typeof pc.root === 'number' ? pc.root : 0));
      const c = [];
      for (let m = lo; m <= hi; m++) if (mod12(m) === p) c.push(m);
      return c.length ? c : [lo + p];
    });
    const dp = layers.map((L) => new Float64Array(L.length).fill(Infinity));
    const back = layers.map((L) => new Int32Array(L.length).fill(-1));
    const pref = opts.prefer != null ? opts.prefer : 36;
    for (let j = 0; j < layers[0].length; j++) dp[0][j] = Math.abs(layers[0][j] - pref) * 0.3;

    for (let t = 1; t < n; t++) {
      for (let j = 0; j < layers[t].length; j++) {
        let best = Infinity, bestI = 0;
        for (let i = 0; i < layers[t - 1].length; i++) {
          const jump = Math.abs(layers[t][j] - layers[t - 1][i]);
          // Reward stepwise/fourth/fifth bass motion; penalize leaps > 7 semitones
          const stepCost = jump <= 5 ? jump * 0.8 : jump <= 7 ? jump * 0.95 : jump * 1.45;
          const c = dp[t - 1][i] + stepCost + Math.abs(layers[t][j] - pref) * 0.12;
          if (c < best) { best = c; bestI = i; }
        }
        dp[t][j] = best; back[t][j] = bestI;
      }
    }
    let bestEnd = 0, bestScore = Infinity;
    for (let j = 0; j < layers[n - 1].length; j++) {
      if (dp[n - 1][j] < bestScore) { bestScore = dp[n - 1][j]; bestEnd = j; }
    }
    const notes = new Array(n);
    let idx = bestEnd;
    for (let t = n - 1; t >= 0; t--) { notes[t] = layers[t][idx]; idx = back[t][idx]; }

    // Attach chromatic or diatonic leading approach note into strong cadences
    return notes.map((midi, i) => {
      const nextMidi = notes[(i + 1) % n];
      const diff = nextMidi - midi;
      const approach = Math.abs(diff) >= 2 ? (diff > 0 ? nextMidi - 1 : nextMidi + 1) : (nextMidi - 1 >= lo ? nextMidi - 1 : nextMidi + 1);
      return { midi, approach: clamp(approach, lo, hi) };
    });
  }

  // =========================================================================
  // 3. HIERARCHICAL PHRASING & COUPLED 1/f ENSEMBLE POCKET CLOCK
  // =========================================================================

  // Style pocket profiles (ms): bassPush (- early / + laid back), compPush, driftMaxMs, kStrength
  const POCKET_PROFILES = {
    funk:   { bassPushMs: -1.5, compPushMs: +2.0, driftMaxMs: 4.5, tightenKick: 0.85 },
    rock:   { bassPushMs:  0.0, compPushMs: +1.5, driftMaxMs: 5.5, tightenKick: 0.75 },
    metal:  { bassPushMs: -1.0, compPushMs: -0.5, driftMaxMs: 2.5, tightenKick: 0.95 },
    jazz:   { bassPushMs: -2.0, compPushMs: +4.5, driftMaxMs: 8.5, tightenKick: 0.55 },
    blues:  { bassPushMs: +1.5, compPushMs: +4.0, driftMaxMs: 7.5, tightenKick: 0.65 },
    bossa:  { bassPushMs: +0.5, compPushMs: +3.0, driftMaxMs: 6.5, tightenKick: 0.70 },
    soul:   { bassPushMs: +2.5, compPushMs: +5.0, driftMaxMs: 7.0, tightenKick: 0.65 },
    pop:    { bassPushMs:  0.0, compPushMs: +1.0, driftMaxMs: 4.0, tightenKick: 0.85 },
  };

  /**
   * Coupled ensemble pocket clock:
   * The drummer establishes the bar's 1/f micro-timing trajectory; bass and comping
   * ride the drummer's actual offset plus a style-authentic push/pull bias.
   */
  // ADR-063 / feel-ab-answers.md: styles Chris's ear locked Tight by default
  const TIGHT_STYLES = new Set(['metal', 'djent', 'thrash', 'death', 'blackmetal', 'hardcore', 'funk', 'hiphop', 'bossa', 'ska', 'salsa']);

  class CoupledPocketClock {
    constructor(seed = 1, family = 'rock', bpm = 120, forceFeel = false) {
      this.seed = seed >>> 0 || 1;
      this.rawStyle = String(family || 'rock').toLowerCase();
      this.tightLocked = !forceFeel && TIGHT_STYLES.has(this.rawStyle);
      this.family = POCKET_PROFILES[this.rawStyle] ? this.rawStyle : 'rock';
      this.profile = POCKET_PROFILES[this.family];
      this.bpm = clamp(Number(bpm) || 120, 40, 260);
      this.pinkDrum = createPinkNoise(this.seed ^ 0x13579BDF, 8);
      this.pinkBass = createPinkNoise(this.seed ^ 0x2468ACE1, 6);
      this.pinkComp = createPinkNoise(this.seed ^ 0x369CF258, 6);
      this.barDrifts = new Map();
      // Coupled-oscillator phase-correction state (PMC12633884): produces natural lag-1 negative autocorrelation
      this.phaseErrMs = 0;
      this.alpha = 0.42;   // phase correction gain
      this.rebound = 0.28; // rebound toward nominal tempo grid
    }
    _drumOffsetMs(barIdx, beatPos, isBackbeat = false) {
      if (this.tightLocked) return 0;
      const key = `${barIdx}:${Math.round(beatPos * 12)}`;
      if (this.barDrifts.has(key)) return this.barDrifts.get(key);
      const tempoScale = clamp(110 / this.bpm, 0.55, 1.35);
      const drive = this.pinkDrum() * this.profile.driftMaxMs * tempoScale;
      const correction = -this.alpha * this.phaseErrMs - this.rebound * this.phaseErrMs * 0.5;
      const anchor = (beatPos === 0 || isBackbeat) ? (1 - this.profile.tightenKick) : 1.0;
      const ms = clamp((drive + correction) * (0.45 + 0.55 * anchor), -12, 12);
      this.phaseErrMs = ms;
      this.barDrifts.set(key, ms);
      return ms;
    }
    /** Returns deterministic microtiming offset in seconds for role ('drums'|'bass'|'guitar'|'keys'|'partner'). */
    offsetSec(role, barIdx, beatPos, isBackbeat = false) {
      const drumMs = this._drumOffsetMs(barIdx, beatPos, isBackbeat);
      if (role === 'drums') return drumMs * 0.001;
      if (role === 'bass') {
        const micro = this.pinkBass() * 1.4;
        return (drumMs * 0.88 + this.profile.bassPushMs + micro) * 0.001;
      }
      if (role === 'guitar' || role === 'keys') {
        const micro = this.pinkComp() * 2.1;
        return (drumMs * 0.82 + this.profile.compPushMs + micro) * 0.001;
      }
      // Soloist / Partner rides slightly behind the band on downbeats (Friberg & Sundstrom)
      const micro = this.pinkComp() * 2.8;
      return (drumMs * 0.72 + this.profile.compPushMs * 1.25 + micro) * 0.001;
    }
  }

  /**
   * Level-1 (measure/phrase) + Level-2 (KTH note-level) expressive dynamic & articulation plan.
   */
  function planPhraseExpression(analysis, opts = {}) {
    const baseEnergy = clamp(Number(opts.energy) || 3, 1, 5);
    return (analysis || []).map((bar) => {
      // VirtuosoNet / KTH phrase arch: subtle +0.18 dynamic lift at tension peak, breathing on tonic
      const dynScale = clamp(0.88 + bar.phraseArch * 0.14 + bar.tension * 0.10 + (baseEnergy - 3) * 0.04, 0.72, 1.22);
      // Final lengthening / agogic cadence breath (ms) at strong authentic cadences
      const cadenceBreathMs = bar.cadence === 'authentic' ? 14 : bar.cadence === 'deceptive' ? 10 : bar.cadence === 'half' ? 8 : 0;
      // Continuous left-hand damping release target (ms) for Guitarist Hand v2
      const releaseMs = Math.round(clamp(165 - baseEnergy * 18 - (bar.tension > 0.7 ? 15 : 0), 45, 190));
      return {
        index: bar.index,
        dynScale: Number(dynScale.toFixed(3)),
        velMul: Number(dynScale.toFixed(3)),
        cadenceBreathMs,
        releaseMs,
        fillProb: bar.fillWeight,
        tension: bar.tension,
        func: bar.func,
      };
    });
  }

  // =========================================================================
  // 4. UNIVERSAL RATIONAL-FRACTION METER & MOMENTS ADAPTER
  // =========================================================================
  const METER_GROUPS = {
    '4/4': [2, 2], '3/4': [3], '2/4': [2], '6/8': [3, 3], '12/8': [3, 3, 3, 3],
    '5/4': [3, 2], '5/8': [3, 2], '7/8': [2, 2, 3], '7/4': [4, 3], '9/8': [2, 2, 2, 3], '11/8': [3, 3, 3, 2],
  };

  function rescaleLane(laneStr, targetSteps) {
    if (typeof laneStr !== 'string' || !laneStr.length) return laneStr;
    if (laneStr.length === targetSteps) return laneStr;
    const out = new Array(targetSteps).fill('.');
    const srcLen = laneStr.length;
    for (let i = 0; i < srcLen; i++) {
      const ch = laneStr[i];
      if (ch === '.') continue;
      const dst = Math.min(targetSteps - 1, Math.round((i * targetSteps) / srcLen));
      if (out[dst] === '.' || ch === 'X' || ch === 'x') out[dst] = ch;
    }
    return out.join('');
  }

  /**
   * Generate or adapt a meter-aware band moment in exact rational beat fractions (compatible with groove.js),
   * lifting moments.js's 4/4 16-step-only ceiling.
   * Supports BOTH:
   *   - adaptMomentToMeter(kindString, meterSpec) -> { kind, meter, beats, groups, events }
   *   - adaptMomentToMeter(momentBarObj, stepsOrMeterSpec) -> { ...momentBarObj, d: rescaledDrumMap, steps, adapted: true }
   */
  function adaptMomentToMeter(kind, meterSpec = { beats: 4, unit: 4, label: '4/4' }) {
    if (kind && typeof kind === 'object' && kind.d) {
      const targetSteps = Math.max(2, Math.round(typeof meterSpec === 'number' ? meterSpec : (meterSpec && meterSpec.steps) || 16));
      const d = {};
      for (const lane of Object.keys(kind.d)) {
        d[lane] = rescaleLane(kind.d[lane], targetSteps);
      }
      const adapted = { ...kind, d, steps: targetSteps, adapted: true };
      if (typeof kind.g === 'string' && kind.g !== 'K') adapted.g = rescaleLane(kind.g, targetSteps);
      if (typeof kind.gs === 'string') adapted.gs = rescaleLane(kind.gs, targetSteps);
      if (typeof kind.b === 'string' && kind.b !== 'K') adapted.b = rescaleLane(kind.b, targetSteps);
      return adapted;
    }
    const beats = Math.max(2, Number(meterSpec && meterSpec.beats) || 4);
    const label = (meterSpec && meterSpec.label) || `${beats}/${(meterSpec && meterSpec.unit) || 4}`;
    const groups = (meterSpec && meterSpec.groups) || METER_GROUPS[label] || [beats];
    const events = [];

    if (kind === 'stop') {
      // Accent beat 1 (and midpoint on bars >= 5 beats), then silence for rest of bar
      events.push({ at: 0, dur: 0.25, role: 'hit', vel: 1.0 });
      if (beats >= 5) events.push({ at: groups[0], dur: 0.25, role: 'hit', vel: 0.85 });
    } else if (kind === 'halftime') {
      const snareAt = Math.floor(beats / 2);
      events.push({ at: 0, dur: 0.5, role: 'kick', vel: 1.0 });
      events.push({ at: snareAt, dur: 0.5, role: 'snare', vel: 1.0 });
      for (let b = 0; b < beats; b++) events.push({ at: b, dur: 0.5, role: 'hat', vel: b === 0 ? 0.85 : 0.62 });
    } else if (kind === 'riser') {
      // Accelerating snare build across all beats of any meter
      for (let b = 0; b < beats; b++) {
        const sub = b >= beats - 1 ? 4 : b >= beats - 2 ? 2 : 1;
        for (let s = 0; s < sub; s++) {
          const at = b + s / sub;
          events.push({ at, dur: 1 / sub, role: 'snare', vel: clamp(0.45 + (at / beats) * 0.55, 0.4, 1.0) });
        }
      }
    } else if (kind === 'double') {
      for (let b = 0; b < beats; b++) {
        events.push({ at: b, dur: 0.5, role: 'kick', vel: 0.92 });
        events.push({ at: b + 0.5, dur: 0.5, role: 'snare', vel: 0.95 });
      }
    } else {
      // Group-accented groove figure for arbitrary odd/compound meters (up, down, alone, break, drums)
      let pos = 0;
      for (let g = 0; g < groups.length; g++) {
        events.push({ at: pos, dur: 0.5, role: g === 0 ? 'kick' : 'accent', vel: g === 0 ? 1.0 : 0.82 });
        pos += groups[g];
      }
    }
    return { kind, meter: label, beats, groups, events };
  }

  // =========================================================================
  // 5. GLASS-BOX SEMANTIC TELEMETRY BRIDGE
  // =========================================================================
  const telemetryListeners = new Set();
  function onTelemetry(fn) {
    if (typeof fn === 'function') telemetryListeners.add(fn);
    return () => telemetryListeners.delete(fn);
  }
  let _lastTelemetry = null;
  function emitTelemetry(payload) {
    if (!payload) return;
    _lastTelemetry = payload;
    for (const fn of telemetryListeners) { try { fn(payload); } catch (e) {} }
    try {
      if (typeof window !== 'undefined' && window.IntervalFeel && typeof window.IntervalFeel.emit === 'function') {
        window.IntervalFeel.emit({ source: 'brain', ...payload });
      }
    } catch (e) {}
  }


  // =========================================================================
  // 6. NEURAL-DSP RIG ROUTER, DIDACTIC EXPLAINER & PARTNER HARMONIC CUES
  // =========================================================================
  const STYLE_RIG_MAP = {
    funk: 'clean_studio_funk',
    neosoul: 'neoclassical_clean_shimmer',
    disco: 'clean_studio_funk',
    motown: 'clean_studio_funk',
    citypop: 'clean_studio_funk',
    reggae: 'clean_studio_funk',
    ska: 'clean_studio_funk',
    blues: 'edge_breakup_blues',
    shuffle: 'edge_breakup_blues',
    soul: 'edge_breakup_blues',
    gospel: 'edge_breakup_blues',
    country: 'spanky_twang_country',
    twostep: 'spanky_twang_country',
    rock: 'british_crunch',
    classic: 'british_crunch',
    indie: 'british_crunch',
    punk: 'pop_punk_mid_bite',
    prog: 'prog_70s_wall',
    prog70s: 'prog_70s_wall',
    stoner: 'sludge_doom_monolith',
    doom: 'sludge_doom_monolith',
    metal: 'modern_high_gain',
    thrash: 'thrash_80s_scoop',
    death: 'swedish_chainsaw_hm2',
    blackmetal: 'modern_high_gain',
    djent: 'djent_8string',
    thall: 'djent_8string',
    math58: 'neoclassical_clean_shimmer',
    dreamwave: 'shoegaze_wash',
    hardcore: 'modern_high_gain',
    powermetal: 'modern_high_gain',
    nwobhm: 'modern_high_gain',
    jazz: 'jazz_hollowbody',
    bossa: 'jazz_hollowbody',
    latin: 'jazz_hollowbody',
    swing: 'jazz_hollowbody',
    ambient: 'ambient_post_rock',
    shoegaze: 'shoegaze_wash',
    postrock: 'ambient_post_rock',
    dream: 'ambient_post_rock',
    ballad: 'ambient_post_rock',
  };

  function rigForStyle(style, voice, role) {
    const s = String(style || '').toLowerCase();
    const v = String(voice || '').toLowerCase();
    if (role === 'bass') {
      if (/metal|djent|thrash|death|hardcore|punk|rock|funk|prog/.test(s) || /pick|slap|modern/.test(v)) {
        return 'parallax_modern_bass';
      }
      return 'vintage_tube_bass';
    }
    if (role === 'lead' || /lead|solo/.test(v)) return 'liquid_lead';
    if (STYLE_RIG_MAP[s]) return STYLE_RIG_MAP[s];
    if (v === 'heavy' || v === 'highgain') return 'modern_high_gain';
    if (v === 'crunch') return 'british_crunch';
    if (v === 'jazz' || v === 'hollow') return 'jazz_hollowbody';
    if (/metal|djent|thrash|death|hardcore/.test(s)) return 'modern_high_gain';
    if (/jazz|bossa|swing/.test(s)) return 'jazz_hollowbody';
    if (/blues|shuffle|soul|country/.test(s)) return 'edge_breakup_blues';
    if (/shoegaze/.test(s)) return 'shoegaze_wash';
    if (/ambient|post|ballad/.test(s)) return 'ambient_post_rock';
    if (/funk|disco|motown|reggae|ska/.test(s)) return 'clean_studio_funk';
    return 'british_crunch';
  }

  function explainBar(analysis, expr, barIdx) {
    if (!Array.isArray(analysis) || !analysis.length) return null;
    const idx = Math.max(0, Math.min(analysis.length - 1, barIdx | 0));
    const a = analysis[idx];
    const e = Array.isArray(expr) && expr[idx] ? expr[idx] : null;
    const tags = [];
    if (a.func) tags.push(a.func);
    if (a.secondaryDom) tags.push('secondary dominant');
    if (a.borrowed) tags.push('modal interchange');
    if (a.cadence && a.cadence !== 'none') tags.push(['turnaround', 'tonicization'].includes(a.cadence) ? a.cadence : `${a.cadence} cadence`);
    const tensionPct = Math.round((a.tension || 0) * 100);
    const dynText = e ? (e.velMul > 1.02 ? 'phrase push' : e.velMul < 0.98 ? 'phrase ease' : 'steady contour') : 'steady contour';
    const bar = a.bar ?? idx;
    const summary = `Bar ${bar + 1}: ${tags.join(' · ') || 'diatonic'} (tension ${tensionPct}%, ${dynText})`;
    return {
      bar, seg: a.seg ?? 0,
      func: a.func || 'T',
      tension: a.tension || 0,
      cadence: a.cadence || 'none',
      borrowed: !!a.borrowed,
      secondaryDom: !!a.secondaryDom,
      velMul: e ? e.velMul : 1,
      rubatoMs: e ? e.rubatoMs || 0 : 0,
      summary,
    };
  }

  function partnerHarmonicCue(chart, startBeat, beats) {
    if (!chart || typeof chart.at !== 'function') return { tension: 0.3, cadence: false, colorBias: 0, densMul: 1, centerLift: 0 };
    const b0 = Number(startBeat) || 0;
    const span = Math.max(1, Number(beats) || 4);
    const chStart = chart.at(b0);
    const chEnd = chart.at(b0 + Math.max(0, span - 0.5));
    const chNext = chart.at(b0 + span);
    const isDom = (ch) => !!(ch && (/7|9|13/.test(String(ch.q || '')) && ch.root === 7));
    const isBorrowed = (ch) => !!(ch && ch.borrowed);
    const cadence = !!(isDom(chEnd) && chNext && chNext.root === 0);
    const borrowed = isBorrowed(chStart) || isBorrowed(chEnd);
    const tension = clamp((cadence ? 0.78 : 0.32) + (borrowed ? 0.22 : 0), 0, 1);
    return {
      tension,
      cadence,
      borrowed,
      colorBias: borrowed ? 0.25 : cadence ? 0.18 : 0,
      densMul: cadence ? 1.08 : borrowed ? 0.94 : 1.0,
      centerLift: cadence ? 2 : borrowed ? 1 : 0,
    };
  }


  // =========================================================================
  // 7. PARTNER v6: INCREMENTAL MOTIF ORACLE, INSTRUMENT ERGONOMICS & COACH
  // =========================================================================
  function _scalePcsFromChart(chart) {
    if (chart && Array.isArray(chart.keyScale) && chart.keyScale.length) {
      const tonic = Number(chart.tonicPc) || 0;
      return chart.keyScale.map((s) => mod12(tonic + s));
    }
    return [0, 2, 4, 5, 7, 9, 11];
  }

  function _nearestScaleMidi(midi, scalePcs) {
    const pc = mod12(Math.round(midi));
    if (scalePcs.includes(pc)) return Math.round(midi);
    for (let d = 1; d <= 6; d++) {
      if (scalePcs.includes(mod12(pc + d))) return Math.round(midi) + d;
      if (scalePcs.includes(mod12(pc - d))) return Math.round(midi) - d;
    }
    return Math.round(midi);
  }

  function _diatonicStep(midi, deltaSteps, chart) {
    const scalePcs = _scalePcsFromChart(chart);
    const base = _nearestScaleMidi(midi, scalePcs);
    if (!deltaSteps) return base;
    const dir = deltaSteps > 0 ? 1 : -1;
    let rem = Math.abs(deltaSteps);
    let cur = base;
    while (rem > 0) {
      cur += dir;
      if (scalePcs.includes(mod12(cur))) rem--;
    }
    return cur;
  }

  function _diatonicDistance(m1, m2, chart) {
    const scalePcs = _scalePcsFromChart(chart);
    const a = _nearestScaleMidi(m1, scalePcs);
    const b = _nearestScaleMidi(m2, scalePcs);
    if (a === b) return 0;
    const dir = b > a ? 1 : -1;
    let steps = 0, cur = a;
    while (cur !== b && steps < 36) {
      cur += dir;
      if (scalePcs.includes(mod12(cur))) steps++;
    }
    return steps * dir;
  }

  /**
   * Somax2 / Continuator-inspired incremental session motif graph.
   * Indexes both player and partner motifs as scale-invariant diatonic contours + rational rhythms.
   */
  class MotifOracle {
    constructor(maxMotifs = 24) {
      this.maxMotifs = maxMotifs;
      this.motifs = [];
    }
    diatonicSequence(pitches, stepDelta, chart) {
      if (!Array.isArray(pitches) || !pitches.length) return [];
      return pitches.map((m) => clamp(_diatonicStep(m, stepDelta, chart), 36, 96));
    }
    tonalInvert(pitches, pivotMidi, chart) {
      if (!Array.isArray(pitches) || !pitches.length) return [];
      const pivot = pivotMidi != null ? pivotMidi : pitches[0];
      return pitches.map((m) => {
        const dist = _diatonicDistance(pivot, m, chart);
        return clamp(_diatonicStep(pivot, -dist, chart), 36, 96);
      });
    }
    augment(rhythm, factor = 1.5, maxBeats = 8) {
      if (!Array.isArray(rhythm) || !rhythm.length) return [];
      const b0 = rhythm[0].b || 0;
      return rhythm
        .map((x) => ({ ...x, b: (x.b - b0) * factor, d: Math.min(2.5, (x.d || 0.5) * factor) }))
        .filter((x) => x.b < maxBeats - 0.25);
    }
    diminish(rhythm, factor = 0.5) {
      if (!Array.isArray(rhythm) || !rhythm.length) return [];
      const b0 = rhythm[0].b || 0;
      return rhythm.map((x) => ({ ...x, b: (x.b - b0) * factor, d: Math.max(0.125, (x.d || 0.5) * factor) }));
    }
    fragmentTail(phrase) {
      if (!phrase || !Array.isArray(phrase.rhythm) || phrase.rhythm.length < 3) return null;
      const take = Math.max(2, Math.min(4, Math.ceil(phrase.rhythm.length * 0.5)));
      const rSlice = phrase.rhythm.slice(-take);
      const pSlice = phrase.pitches.slice(-take);
      const b0 = rSlice[0].b || 0;
      return {
        rhythm: rSlice.map((x) => ({ ...x, b: x.b - b0 })),
        pitches: pSlice.slice(),
      };
    }
    ingest(phrase, chart, owner = 'user', turnIdx = 0) {
      if (!phrase || !Array.isArray(phrase.pitches) || phrase.pitches.length < 2 || !Array.isArray(phrase.rhythm)) return null;
      const steps = [];
      for (let i = 1; i < phrase.pitches.length; i++) {
        steps.push(_diatonicDistance(phrase.pitches[i - 1], phrase.pitches[i], chart));
      }
      const b0 = phrase.rhythm[0].b || 0;
      const normRhythm = phrase.rhythm.map((x) => ({ b: Math.max(0, (x.b || 0) - b0), d: x.d || 0.5, strong: !!x.strong }));
      const meanVel = phrase.vels && phrase.vels.length ? phrase.vels.reduce((a, b) => a + b, 0) / phrase.vels.length : 0.72;
      const hasBend = !!(phrase.bends && phrase.bends.some((b) => Math.abs(b) > 0.35));
      const entry = {
        owner,
        turnIdx,
        pitches: phrase.pitches.slice(),
        rhythm: normRhythm,
        contour: steps,
        n: phrase.pitches.length,
        meanVel,
        hasBend,
      };
      this.motifs.push(entry);
      if (this.motifs.length > this.maxMotifs) this.motifs.shift();
      return entry;
    }
    queryBestReply(userPhrase, chart, role = 'answer', turnIdx = 0, rng = Math.random) {
      const pick = (arr) => arr[Math.floor((typeof rng === 'function' ? rng() : rng.next ? rng.next() : Math.random()) * arr.length)];
      if (userPhrase && Array.isArray(userPhrase.pitches) && userPhrase.pitches.length >= 2) {
        const modes = ['diatonicSequence', 'tonalInvert', 'echo', 'fragmentTail'];
        if (userPhrase.pitches.length >= 3) modes.push('diminish');
        if (userPhrase.pitches.length <= 5) modes.push('augment');
        const kind = pick(modes);
        if (kind === 'diatonicSequence') {
          const step = pick([1, -1, 2, -2, 3]);
          return {
            kind: 'sequenceUser',
            rhythm: userPhrase.rhythm.map((x) => ({ ...x, b: x.b - userPhrase.rhythm[0].b + (userPhrase.rhythm[0].b % 1), final: false })),
            pitches: this.diatonicSequence(userPhrase.pitches, step, chart),
            text: step > 0 ? 'your motif sequenced up in the key' : 'your motif sequenced down in the key',
          };
        }
        if (kind === 'tonalInvert') {
          return {
            kind: 'mirror',
            rhythm: userPhrase.rhythm.map((x) => ({ ...x, b: x.b - userPhrase.rhythm[0].b + (userPhrase.rhythm[0].b % 1), final: false })),
            pitches: this.tonalInvert(userPhrase.pitches, userPhrase.pitches[0], chart),
            text: 'your contour inverted in the key',
          };
        }
        if (kind === 'augment') {
          const r = this.augment(userPhrase.rhythm, 1.5, 8);
          if (r.length >= 2) {
            return {
              kind: 'augmentUser',
              rhythm: r,
              pitches: userPhrase.pitches.slice(0, r.length),
              text: 'your phrase stretched out with extra space',
            };
          }
        }
        if (kind === 'diminish') {
          const r = this.diminish(userPhrase.rhythm, 0.5);
          return {
            kind: 'diminishUser',
            rhythm: r,
            pitches: userPhrase.pitches.slice(0, r.length),
            text: 'your idea answered in double-time',
          };
        }
        if (kind === 'fragmentTail') {
          const frag = this.fragmentTail(userPhrase);
          if (frag) {
            return {
              kind: 'fragmentUser',
              rhythm: frag.rhythm,
              pitches: this.diatonicSequence(frag.pitches, role === 'answer' ? -1 : 1, chart),
              text: 'the tail of your phrase, developed into a reply',
            };
          }
        }
      }
      // Recall an earlier user motif from earlier in the session (Somax2 / Continuator continuity)
      const userHistory = this.motifs.filter((m) => m.owner === 'user' && turnIdx - m.turnIdx >= 2);
      if (userHistory.length) {
        const m = pick(userHistory);
        const step = pick([0, 1, -1]);
        return {
          kind: 'recallUser',
          rhythm: m.rhythm.map((x) => ({ ...x })),
          pitches: step ? this.diatonicSequence(m.pitches, step, chart) : m.pitches.slice(),
          text: 'bringing back your earlier motif in a new harmonic light',
        };
      }
      return null;
    }
  }

  /**
   * Physical Instrument Ergonomics filter:
   *  - Winds (sax/trumpet/flute): lung-capacity breath gaps (>6 continuous beats -> 0.5-beat breath)
   *  - Fretted strings (guitar/bass/banjo/ukulele): ergonomic fret-hand span (folds >14-semi leaps)
   *  - Keys/organ: marks sustained climax notes for rotary/expression swell
   */
  function applyInstrumentErgonomics(notes, instSpec) {
    if (!Array.isArray(notes) || !notes.length || !instSpec) return notes;
    const fam = String(instSpec.fam || 'guitar').toLowerCase();
    const lo = instSpec.lo != null ? instSpec.lo : 48;
    const hi = instSpec.hi != null ? instSpec.hi : 86;

    if (fam === 'wind' || fam === 'horn' || fam === 'sax' || fam === 'brass') {
      let breathUsed = 0;
      let prevEnd = notes[0].b || 0;
      for (let i = 0; i < notes.length; i++) {
        const n = notes[i];
        const gap = (n.b || 0) - prevEnd;
        if (gap >= 0.45) breathUsed = 0;
        breathUsed += (n.d || 0.5);
        if (breathUsed > 6.0 && i > 0) {
          // Shorten previous note slightly to insert realistic lung breath
          notes[i - 1].d = Math.max(0.2, (notes[i - 1].d || 0.5) - 0.35);
          notes[i - 1].breathAfter = true;
          breathUsed = n.d || 0.5;
        }
        prevEnd = (n.b || 0) + (n.d || 0.5);
      }
    } else if (fam === 'guitar' || fam === 'bass' || fam === 'banjo' || fam === 'ukulele') {
      for (let i = 1; i < notes.length; i++) {
        const prev = notes[i - 1];
        const cur = notes[i];
        const dt = (cur.b || 0) - (prev.b || 0);
        // Fast consecutive notes (>14 semis apart) are folded into ergonomic hand-box unless intentional climax
        if (dt < 0.75 && Math.abs(cur.midi - prev.midi) > 14 && !cur.final) {
          let m = cur.midi;
          while (m - prev.midi > 12 && m - 12 >= lo) m -= 12;
          while (prev.midi - m > 12 && m + 12 <= hi) m += 12;
          cur.midi = m;
        }
      }
    } else if (fam === 'keys' || fam === 'organ' || fam === 'piano') {
      for (const n of notes) {
        if ((n.d || 0) >= 1.5 && n.final) n.swell = true;
      }
    }
    return notes;
  }

  /**
   * Bidirectional Glass-Box Coaching summary: reflects what the player played AND how Partner answered.
   */
  function coachFeedback(userPhrase, partnerPlan, chart, role = 'answer') {
    const DEG_NAMES = ['root', '♭2', '2nd', '♭3', '3rd', '4th', '♯4', '5th', '♭6', '6th', '♭7', '7th'];
    const tonic = (chart && Number(chart.tonicPc)) || 0;
    const parts = [];
    if (userPhrase && Array.isArray(userPhrase.pitches) && userPhrase.pitches.length) {
      const lastU = userPhrase.pitches[userPhrase.pitches.length - 1];
      const deg = DEG_NAMES[mod12(Math.round(lastU) - tonic)];
      const bendNote = userPhrase.bends && userPhrase.bends.some((b) => b > 0.35) ? ' with a bend' : '';
      parts.push(`You ended on the ${deg}${bendNote}`);
    }
    if (partnerPlan && partnerPlan.meta && partnerPlan.meta.relText) {
      parts.push(`Partner answered by ${partnerPlan.meta.relText}`);
    } else if (partnerPlan && Array.isArray(partnerPlan.notes) && partnerPlan.notes.length) {
      const lastP = partnerPlan.notes[partnerPlan.notes.length - 1];
      const pDeg = DEG_NAMES[mod12(Math.round(lastP.midi) - tonic)];
      parts.push(`Partner ${role === 'ask' ? 'asked' : 'resolved'} on the ${pDeg}`);
    }
    return parts.length ? parts.join(' — ') + '.' : null;
  }


  // =========================================================================
  // 8. ON-THE-FLY REHARMONIZATION DIAL & LIVE VOICE-LEADING GUIDE-TONE THREADS
  // =========================================================================
  function _cloneChord(ch) {
    return ch ? { ...ch } : { root: 0, q: 'maj' };
  }

  /**
   * On-the-fly harmonic reharmonization dial:
   *   spice = 0 (Straight): untouched
   *   spice = 1 (Colorful): idiomatic 7th extensions, modal interchange (iv), secondary dominants
   *   spice = 2 (Spicy): tritone substitutions (V7 -> bII7), backdoor cadences (bVII7 -> I), altered dominants
   */
  function reharmonizeProgression(bars, keyCtx, spice = 0) {
    const level = clamp(Math.round(Number(spice) || 0), 0, 2);
    if (!Array.isArray(bars) || !bars.length || level === 0) return bars;
    return bars.map((bar, idx) => {
      const nextBar = bars[(idx + 1) % bars.length];
      const nextRoot = nextBar && nextBar.segs && nextBar.segs[0] ? mod12(nextBar.segs[0].root) : 0;
      const newSegs = (bar.segs || []).map((seg, si) => {
        const c = _cloneChord(seg);
        const r = mod12(c.root);
        const q = String(c.q || 'maj');
        const isLastSeg = si === bar.segs.length - 1;

        if (level >= 1) {
          // 1. Color extensions on plain triads
          if (q === 'maj' && (r === 0 || r === 5)) {
            c.q = 'maj7';
            c.reharmTag = 'color-extension';
            c.reharmNote = 'Added major 7th for warmer harmonic color';
          } else if (q === 'min' && (r === 2 || r === 4 || r === 9)) {
            c.q = 'min7';
            c.reharmTag = 'color-extension';
            c.reharmNote = 'Added minor 7th for smoother voice-leading';
          } else if (q === 'maj' && r === 7 && nextRoot === 0) {
            c.q = '7';
            c.reharmTag = 'color-extension';
            c.reharmNote = 'Added dominant 7th to sharpen the tritone pull home';
          }
          // 2. Modal interchange: IV resolving to I borrows minor iv on the final beat/bar
          if (isLastSeg && r === 5 && (q === 'maj' || q === 'maj7') && nextRoot === 0 && idx > 0) {
            c.q = 'min6';
            c.borrowed = true;
            c.reharmTag = 'modal-interchange';
            c.reharmNote = 'Borrowed minor iv6 (modal interchange) for a bittersweet ♭6 -> 5 pull';
          }
        }

        if (level >= 2 && isLastSeg) {
          // 3. Tritone substitution: V7 -> I becomes bII7 -> I (exact shared 3rd & b7th guide tones!)
          if (r === 7 && (c.q === '7' || c.q === '9' || c.q === '13' || q === '7') && nextRoot === 0) {
            c.root = 1; // bII
            c.q = '7';
            c.borrowed = true;
            c.reharmTag = 'tritone-sub';
            c.reharmNote = 'Tritone sub (♭II7 shares the exact same 3rd & ♭7th guide tones as V7, with chromatic bass descent ♭2 -> 1)';
          } else if (r === 5 && nextRoot === 0 && idx === bars.length - 1) {
            // 4. Backdoor cadence on final turnaround: IV -> bVII7 -> I
            c.root = 10; // bVII
            c.q = '9';
            c.borrowed = true;
            c.reharmTag = 'backdoor-cadence';
            c.reharmNote = 'Backdoor dominant (♭VII9 -> I) borrowed from parallel minor';
          } else if (r === 9 && (q === 'min' || c.q === 'min7') && nextRoot === 2) {
            // 5. Secondary dominant: vi -> V7/ii -> ii
            c.q = '7';
            c.secondaryDom = true;
            c.reharmTag = 'secondary-dom';
            c.reharmNote = 'Secondary dominant (VI7 -> ii) creating a chromatic leading tone into ii';
          }
        }
        return c;
      });
      return { ...bar, segs: newSegs };
    });
  }

  /**
   * Computes live voice-leading guide-tone threads (3rds & 7ths) across barlines,
   * flagging half-step resolutions (±1 semi) and common tones (0 semi).
   */
  function guideToneThreads(bars, keyCtx, chordPcsFn, { loop = true } = {}) {
    if (!Array.isArray(bars) || !bars.length) return [];
    const tonic = (keyCtx && typeof keyCtx.tonic === 'number') ? keyCtx.tonic
      : (keyCtx && typeof keyCtx.tonic === 'string' && { C:0,'C#':1,Db:1,D:2,'D#':3,Eb:3,E:4,F:5,'F#':6,Gb:6,G:7,'G#':8,Ab:8,A:9,'A#':10,Bb:10,B:11 }[keyCtx.tonic] || 0);

    const barGuides = bars.flatMap((bar, idx) => bar.segs.map((ch, seg) => {
      const pcs = chordPcsFn?.(ch, keyCtx);
      const rPc = pcs?.[0] ?? mod12(tonic + (ch.root || 0));
      const q = String(ch.q || 'maj');
      const thirdIv = /^m(?!aj)|min|dim/.test(q) ? 3 : /sus4/.test(q) ? 5 : /sus2/.test(q) ? 2 : 4;
      const seventhIv = /maj7/.test(q) ? 11 : /dim7/.test(q) ? 9 : /7|9|11|13/.test(q) ? 10 : /6/.test(q) ? 9 : 7;
      const g3 = pcs?.[1] ?? mod12(rPc + thirdIv);
      const g7 = pcs ? (pcs[3] ?? pcs[2] ?? pcs[0]) : mod12(rPc + seventhIv);
      // Place in middle register (C4=60..B4=71)
      const m3 = 60 + g3;
      const m7 = 60 + g7;
      return {
        bar: idx, seg,
        chordRoot: rPc,
        q,
        reharmTag: ch.reharmTag || null,
        reharmNote: ch.reharmNote || null,
        guidePcs: [g3, g7],
        guideMidis: [m3, m7],
        resolutions: [],
      };
    }));

    for (let i = 0; i < barGuides.length - (loop ? 0 : 1); i++) {
      const cur = barGuides[i];
      const nxt = barGuides[(i + 1) % barGuides.length];
      for (const fm of cur.guideMidis) {
        let bestTo = nxt.guideMidis[0], bestSemi = 99;
        for (const tm of nxt.guideMidis) {
          for (const oct of [-12, 0, 12]) {
            const d = (tm + oct) - fm;
            if (Math.abs(d) < Math.abs(bestSemi)) {
              bestSemi = d;
              bestTo = tm + oct;
            }
          }
        }
        const absD = Math.abs(bestSemi);
        const kind = absD === 0 ? 'common-tone' : absD === 1 ? 'half-step-resolution' : absD === 2 ? 'stepwise' : 'leap';
        cur.resolutions.push({
          fromMidi: fm,
          toMidi: bestTo,
          semi: bestSemi,
          kind,
          label: kind === 'common-tone' ? 'holds as common tone'
            : kind === 'half-step-resolution' ? (bestSemi < 0 ? 'resolves down a half-step' : 'resolves up a half-step')
            : kind === 'stepwise' ? (bestSemi < 0 ? 'steps down' : 'steps up')
            : 'leaps to next guide tone',
        });
      }
    }
    return barGuides;
  }


  // ═══════════════════════════════════════════════════════════════════════════
  // 10. ADAPTIVE HABIT DIAGNOSTICS & AUTO-REMEDIATION DRILLS (v2.6 — Step 3)
  // ═══════════════════════════════════════════════════════════════════════════

  function _median(arr) {
    if (!arr || !arr.length) return 0;
    const s = arr.slice().sort((a, b) => a - b);
    const m = Math.floor(s.length / 2);
    return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
  }

  function _mean(arr) {
    if (!arr || !arr.length) return 0;
    let sum = 0;
    for (let i = 0; i < arr.length; i++) sum += arr[i];
    return sum / arr.length;
  }

  function _rms(arr) {
    if (!arr || !arr.length) return 0;
    let sum = 0;
    for (let i = 0; i < arr.length; i++) sum += arr[i] * arr[i];
    return Math.sqrt(sum / arr.length);
  }

  /**
   * Rolling cross-session habit tracker that diagnoses recurring player tendencies:
   * timing drift (rushing/dragging), turnaround rush, missed 3rd/7th guide-tone
   * resolutions, narrow register ("box lock"), and overplaying (lack of breathing space).
   */
  class HabitTracker {
    constructor(opts = {}) {
      this.maxTurns = Math.max(8, opts.maxTurns || 32);
      this.storageKey = opts.storageKey || null;
      this.turns = [];
      if (this.storageKey) this._loadStorage();
    }

    _loadStorage() {
      try {
        const st = typeof globalThis !== 'undefined' && globalThis.IntervalStore;
        const parsed = st && st.getJSON ? st.getJSON(this.storageKey, null) : null;
        if (parsed && Array.isArray(parsed.turns)) this.turns = parsed.turns.slice(-this.maxTurns);
      } catch (e) {}
    }

    _saveStorage() {
      if (!this.storageKey) return;
      try {
        const payload = { v: 1, turns: this.turns };
        const st = typeof globalThis !== 'undefined' && globalThis.IntervalStore;
        if (st && st.setJSON) st.setJSON(this.storageKey, payload);
      } catch (e) {}
    }

    /**
     * Records one player turn. Accepts either precomputed metrics or raw phrase notes.
     */
    recordTurn(turn = {}) {
      const notes = Array.isArray(turn.notes) ? turn.notes : [];
      const phraseBeats = Math.max(1, Number(turn.phraseBeats) || 4);
      const tempo = Math.max(40, Math.min(260, Number(turn.tempo) || 110));

      // Pitch range (semitones)
      let spanSemis = Number.isFinite(turn.pitchRangeSemis) ? turn.pitchRangeSemis : null;
      if (spanSemis === null && notes.length >= 2) {
        let lo = 127, hi = 0;
        for (const n of notes) {
          const m = Number(n.midi);
          if (Number.isFinite(m)) { if (m < lo) lo = m; if (m > hi) hi = m; }
        }
        spanSemis = hi >= lo ? (hi - lo) : 0;
      }

      // Density (notes per beat)
      const noteCount = Number.isFinite(turn.noteCount) ? turn.noteCount : notes.length;
      const notesPerBeat = noteCount / phraseBeats;

      // Timing error (ms): negative = rushing, positive = dragging
      let beatErrMs = Number.isFinite(turn.beatErrMs) ? turn.beatErrMs : null;
      if (beatErrMs === null && notes.length) {
        const errs = notes.map((n) => n.errMs).filter(Number.isFinite);
        if (errs.length) beatErrMs = _mean(errs);
      }

      // Turnaround flag (explicit or last 25% of chorus)
      const isTurnaround = typeof turn.isTurnaround === 'boolean'
        ? turn.isTurnaround
        : (Number.isFinite(turn.barIdx) && Number.isFinite(turn.totalBars) && turn.totalBars >= 4
          ? turn.barIdx >= Math.floor(turn.totalBars * 0.75) : false);

      // Guide-tone hit rate (explicit or computed against targetGuidePcs)
      let gtHits = Number.isFinite(turn.guideToneHits) ? turn.guideToneHits : 0;
      let gtOpps = Number.isFinite(turn.guideToneOpportunities) ? turn.guideToneOpportunities : 0;
      if (gtOpps === 0 && Array.isArray(turn.targetGuidePcs) && turn.targetGuidePcs.length && notes.length) {
        gtOpps = 1;
        const hit = notes.some((n) => Number.isFinite(n.midi) && turn.targetGuidePcs.includes(mod12(n.midi)));
        gtHits = hit ? 1 : 0;
      }

      const entry = {
        ts: Date.now(),
        tempo,
        beatErrMs,
        isTurnaround,
        gtHits,
        gtOpps,
        spanSemis: spanSemis === null ? 0 : spanSemis,
        notesPerBeat,
        noteCount,
        key: turn.key || null,
        style: turn.style || null,
      };
      this.turns.push(entry);
      if (this.turns.length > this.maxTurns) this.turns.shift();
      this._saveStorage();
      return entry;
    }

    /**
     * Synthesizes a prioritized diagnostic report across the rolling turn window.
     */
    diagnose() {
      const n = this.turns.length;
      const errs = this.turns.map((t) => t.beatErrMs).filter(Number.isFinite);
      const turnErrs = this.turns.filter((t) => t.isTurnaround && Number.isFinite(t.beatErrMs)).map((t) => t.beatErrMs);
      const bodyErrs = this.turns.filter((t) => !t.isTurnaround && Number.isFinite(t.beatErrMs)).map((t) => t.beatErrMs);

      const meanErr = _mean(errs);
      const jitterMs = _rms(errs.map((e) => e - meanErr));
      const turnDelta = (turnErrs.length >= 2 && bodyErrs.length >= 2) ? (_mean(turnErrs) - _mean(bodyErrs)) : 0;

      let totalGtHits = 0, totalGtOpps = 0;
      for (const t of this.turns) { totalGtHits += t.gtHits; totalGtOpps += t.gtOpps; }
      const gtRate = totalGtOpps > 0 ? (totalGtHits / totalGtOpps) : null;

      const spans = this.turns.filter((t) => t.noteCount >= 2).map((t) => t.spanSemis);
      const medSpan = _median(spans);
      const meanDens = _mean(this.turns.map((t) => t.notesPerBeat));
      const avgTempo = Math.round(_mean(this.turns.map((t) => t.tempo)) || 110);

      const habits = [];

      // 1. Turnaround rush (rushing the cadence bars significantly more than mid-chorus)
      if (turnErrs.length >= 2 && bodyErrs.length >= 2 && turnDelta <= -10) {
        habits.push({
          id: 'turnaround-rush',
          severity: Math.min(1, Math.abs(turnDelta) / 28),
          metric: `${Math.round(turnDelta)} ms earlier on turnarounds`,
          summary: `You rush turnarounds by ${Math.round(Math.abs(turnDelta))} ms compared to the rest of the chorus.`,
          coachingTip: 'Lean back on beat 4 of the turnaround and lock your pickup directly to the snare backbeat.',
        });
      }

      // 2. Global timing drift (rushing or dragging)
      if (errs.length >= 3 && Math.abs(meanErr) >= 14) {
        const rushing = meanErr < 0;
        habits.push({
          id: rushing ? 'rushing' : 'dragging',
          severity: Math.min(1, Math.abs(meanErr) / 35),
          metric: `${meanErr > 0 ? '+' : ''}${Math.round(meanErr)} ms mean drift (±${Math.round(jitterMs)} ms jitter)`,
          summary: rushing
            ? `Your phrases sit ~${Math.round(Math.abs(meanErr))} ms ahead of the pocket.`
            : `Your phrases lag ~${Math.round(meanErr)} ms behind the pocket.`,
          coachingTip: rushing
            ? 'Exhale into beat 1 and wait for the kick drum to speak before placing your attack.'
            : 'Subdivide eighth-notes silently ahead of the barline so your attacks land on the front edge of the beat.',
        });
      }

      // 3. Missed guide-tone resolutions (3rds & 7ths)
      if (totalGtOpps >= 3 && gtRate !== null && gtRate < 0.45) {
        habits.push({
          id: 'missed-guide-tones',
          severity: Math.min(1, (0.65 - gtRate) / 0.65),
          metric: `${Math.round(gtRate * 100)}% guide-tone hit rate (${totalGtHits}/${totalGtOpps})`,
          summary: `Only ${Math.round(gtRate * 100)}% of your phrases target the 3rd or 7th across chord changes.`,
          coachingTip: 'Land on the 3rd of the new chord on beat 1 — listen for the half-step pull from the previous 7th.',
        });
      }

      // 4. Narrow register ("box lock")
      if (spans.length >= 3 && medSpan < 6) {
        habits.push({
          id: 'narrow-register',
          severity: Math.min(1, (7 - medSpan) / 7),
          metric: `${Math.round(medSpan)} semitone median span`,
          summary: `Your phrases stay inside a ${Math.round(medSpan)}-semitone window (one box position).`,
          coachingTip: 'Answer a low motif an octave higher or slide up a string to break out of the home box.',
        });
      }

      // 5. Overplaying (no breathing space)
      if (n >= 3 && meanDens > 2.6) {
        habits.push({
          id: 'overplaying',
          severity: Math.min(1, (meanDens - 2.2) / 2.0),
          metric: `${meanDens.toFixed(1)} notes/beat average density`,
          summary: `Dense continuous lines (${meanDens.toFixed(1)} notes/beat) leave little room for phrases to breathe.`,
          coachingTip: 'Leave at least 2 full beats of silence after every statement so the band can answer.',
        });
      }

      habits.sort((a, b) => b.severity - a.severity);

      const scores = {
        pocket: errs.length ? Math.max(0, Math.min(100, Math.round(100 - Math.abs(meanErr) * 1.8 - jitterMs * 0.9))) : 100,
        turnaround: turnErrs.length >= 2 ? Math.max(0, Math.min(100, Math.round(100 - Math.max(0, -turnDelta) * 2.5))) : 100,
        guideTones: gtRate !== null ? Math.max(0, Math.min(100, Math.round(gtRate * 100))) : 100,
        range: spans.length ? Math.max(0, Math.min(100, Math.round(Math.min(100, (medSpan / 10) * 100)))) : 100,
        space: n ? Math.max(0, Math.min(100, Math.round(100 - Math.max(0, meanDens - 1.8) * 28))) : 100,
      };

      return {
        turnsAnalyzed: n,
        avgTempo,
        scores,
        topHabits: habits,
        primaryHabit: habits[0] || null,
      };
    }

    toJSON() { return { v: 1, turns: this.turns.slice() }; }
    load(data) {
      if (data && Array.isArray(data.turns)) this.turns = data.turns.slice(-this.maxTurns);
      this._saveStorage();
    }
    reset() { this.turns = []; this._saveStorage(); }
  }

  /**
   * Generates a targeted, playable remediation micro-drill from a HabitTracker report
   * or explicit habit ID. Output is directly consumable by IntervalBand.practiceDrill().
   */
  function generateRemediationDrill(habitOrReport, ctx = {}) {
    const habit = typeof habitOrReport === 'string'
      ? { id: habitOrReport }
      : (habitOrReport && habitOrReport.primaryHabit)
        ? habitOrReport.primaryHabit
        : (habitOrReport && habitOrReport.id ? habitOrReport : { id: 'polish' });

    const baseTempo = Math.max(60, Math.min(200, Number(ctx.tempo || (habitOrReport && habitOrReport.avgTempo) || 110)));
    const tonic = ctx.tonic || 'C';
    const style = ctx.style || 'jazz';

    const drills = {
      'turnaround-rush': {
        id: 'drill:turnaround-rush',
        habitId: 'turnaround-rush',
        title: 'Turnaround Pocket Anchor',
        goal: 'Hold steady time through bars 3–4 without accelerating into beat 1.',
        tempo: Math.max(68, Math.round(baseTempo * 0.85)),
        tonic,
        style,
        spice: 0,
        bars: ['I', 'vi', 'ii', 'V'],
        partnerMode: 'pocket-lock',
        constraints: { targetDriftMs: [-10, 10], maxTurnaroundDeltaMs: 8 },
        steps: [
          'Play only quarter notes on beats 1 & 3 in bars 1–2.',
          'On bar 4 (V), rest on beat 3 and place a single relaxed pickup on the "and" of 4.',
          'Match the drummer\'s snare backbeat before increasing tempo +5 BPM.',
        ],
      },
      'rushing': {
        id: 'drill:rushing',
        habitId: 'rushing',
        title: 'Deep Pocket Lay-Back',
        goal: 'Center note attacks inside ±10 ms of the groove instead of anticipating beat 1.',
        tempo: Math.max(64, Math.round(baseTempo * 0.85)),
        tonic,
        style,
        spice: 0,
        bars: ['I', 'IV', 'I', 'V'],
        partnerMode: 'pocket-lock',
        constraints: { targetDriftMs: [-10, 10] },
        steps: [
          'Wait to hear the kick drum on beat 1 before playing your first note on beat 2.',
          'Use short 3-note motifs with intentional space on beats 3–4.',
        ],
      },
      'dragging': {
        id: 'drill:dragging',
        habitId: 'dragging',
        title: 'Front-Edge Subdivision Lock',
        goal: 'Tighten late attacks by locking onto crisp eighth-note subdivisions.',
        tempo: Math.min(180, Math.round(baseTempo * 0.95)),
        tonic,
        style,
        spice: 0,
        bars: ['I', 'IV', 'V', 'I'],
        partnerMode: 'pocket-lock',
        constraints: { targetDriftMs: [-10, 10] },
        steps: [
          'Count crisp eighth-notes ("1-&-2-&") and aim your pick/attack at the front of each beat.',
          'Accent beats 2 and 4 to lock into the snare pocket.',
        ],
      },
      'missed-guide-tones': {
        id: 'drill:missed-guide-tones',
        habitId: 'missed-guide-tones',
        title: '3rd & 7th Guide-Tone Threads',
        goal: 'Resolve 7ths down by a half-step into the 3rd of each new chord.',
        tempo: Math.max(66, Math.round(baseTempo * 0.90)),
        tonic,
        style,
        spice: 1,
        bars: ['ii', 'V', 'I', 'vi'],
        partnerMode: 'guide-echo',
        constraints: { minGuideToneRate: 0.65 },
        steps: [
          'Play ONLY the 3rd or 7th of each chord as a half note on beat 1.',
          'Trace the half-step drop from the ♭7 of V7 into the 3rd of Imaj7.',
          'Add 1–2 passing notes only after landing cleanly on the guide tone.',
        ],
      },
      'narrow-register': {
        id: 'drill:narrow-register',
        habitId: 'narrow-register',
        title: 'Octave & Position Breakout',
        goal: 'Expand melodic contour beyond a 1-box 6-semitone window.',
        tempo: baseTempo,
        tonic,
        style,
        spice: 1,
        bars: ['I', 'V', 'vi', 'IV'],
        partnerMode: 'octave-answer',
        constraints: { minSpanSemis: 9 },
        steps: [
          'State a 3-note motif in your comfort register in bar 1.',
          'Repeat the exact rhythm an octave higher (or up one neck position) in bar 3.',
        ],
      },
      'overplaying': {
        id: 'drill:overplaying',
        habitId: 'overplaying',
        title: '50% Space & Call-Response Discipline',
        goal: 'Cut note density below 1.8 notes/beat and let the band breathe.',
        tempo: baseTempo,
        tonic,
        style,
        spice: 0,
        bars: ['I', 'IV', 'ii', 'V'],
        partnerMode: 'space-call',
        constraints: { maxNotesPerBeat: 1.8 },
        steps: [
          'Play only during beats 1–2 of each bar; stay completely silent on beats 3–4.',
          'Listen to the band fill the gap before starting your next phrase.',
        ],
      },
      'polish': {
        id: 'drill:polish',
        habitId: 'polish',
        title: 'Creative Spice & Motif Development',
        goal: 'Your fundamentals are balanced — push harmonic color with Spicy reharmonizations.',
        tempo: baseTempo,
        tonic,
        style,
        spice: 2,
        bars: ['ii', 'V', 'I', 'IV'],
        partnerMode: 'motif-develop',
        constraints: { minGuideToneRate: 0.65, minSpanSemis: 8 },
        steps: [
          'Turn Spice to 2 and target the shared guide tones on the ♭II7 tritone sub.',
          'Invert Partner\'s opening motif on the repeat.',
        ],
      },
    };

    const chosen = drills[habit.id] || drills.polish;
    return {
      ...chosen,
      coachingCue: habit.coachingTip || chosen.goal,
      detectedMetric: habit.metric || null,
    };
  }


  // ═══════════════════════════════════════════════════════════════════════════
  // 11. LIVE ARRANGEMENT ENERGY ARC & BAND CONDUCTOR (v2.7 — Step 4)
  // ═══════════════════════════════════════════════════════════════════════════

  const ENERGY_ARCS = {
    'flat':         [0, 0, 0, 0],
    'live':         [0, 0, 0, 0],
    'swell':        [-1, 0, 1, 2],
    'verse-chorus': [-1, -1, 1, 2],
    'breakdown':    [-2, -2, -1, 0],
    'peak-release': [1, 2, 0, -1],
  };

  /**
   * Player-driven Band Conductor & Arrangement Energy Arc generator.
   * Produces native Interval `dir` objects (`{ bars: [{ de, fill, crash, state }] }`)
   * that drive Interval's drums, bass, guitar doubling, organ Leslie rotary, and fills.
   */
  class EnergyConductor {
    constructor(opts = {}) {
      this.arc = ENERGY_ARCS[opts.arc] ? opts.arc : 'flat';
      this.intensity = 0.55; // 0..1 smoothed player energy
      this.state = 'groove';
      this.hasPlayerInput = false;
      this.chorusIndex = 0;
      this.pendingFill = null;
      this.pendingCrash = false;
    }

    isActive() {
      return this.arc !== 'flat' || this.hasPlayerInput;
    }

    setArc(arcName) {
      this.arc = ENERGY_ARCS[arcName] ? arcName : 'flat';
      return this.arc;
    }

    /**
     * Ingests live player intensity cues (mic RMS 0..1, notesPerBeat, registerNorm 0..1)
     * and updates band state with hysteresis + transition fill/crash cues.
     */
    observePlayer(sample = {}) {
      const rms = Number.isFinite(sample.rms) ? Math.max(0, Math.min(1, sample.rms)) : null;
      const dens = Number.isFinite(sample.notesPerBeat) ? Math.max(0, Math.min(1, sample.notesPerBeat / 3.5)) : null;
      const reg = Number.isFinite(sample.registerNorm) ? Math.max(0, Math.min(1, sample.registerNorm)) : null;

      let raw = this.intensity;
      let wSum = 0, acc = 0;
      if (rms !== null) { acc += rms * 0.45; wSum += 0.45; }
      if (dens !== null) { acc += dens * 0.35; wSum += 0.35; }
      if (reg !== null) { acc += reg * 0.20; wSum += 0.20; }
      if (wSum > 0) {
        raw = acc / wSum;
        this.hasPlayerInput = true;
      }

      // Asymmetric EMA: quicker attack to catch a climax, slower decay to ride through breaths
      const alpha = raw > this.intensity ? 0.38 : 0.16;
      this.intensity = this.intensity + alpha * (raw - this.intensity);

      const prevState = this.state;
      // Hysteresis thresholds prevent state chatter
      if (this.intensity < 0.24) this.state = 'breakdown';
      else if (this.intensity < 0.44 && prevState !== 'breakdown') this.state = 'simmer';
      else if (this.intensity >= 0.29 && this.intensity < 0.44 && prevState === 'breakdown') this.state = 'simmer';
      else if (this.intensity >= 0.84) this.state = 'climax';
      else if (this.intensity >= 0.68) this.state = 'lift';
      else if (this.intensity >= 0.44) this.state = 'groove';

      const rank = { breakdown: 0, simmer: 1, groove: 2, lift: 3, climax: 4 };
      const deltaRank = rank[this.state] - rank[prevState];
      if (deltaRank > 0) {
        this.pendingFill = 'build';
        this.pendingCrash = true;
      } else if (deltaRank < 0) {
        this.pendingFill = 'soft';
        this.pendingCrash = false;
      }

      return this.getState();
    }

    energyDeltaForState() {
      if (!this.hasPlayerInput) return 0;
      const map = { breakdown: -2, simmer: -1, groove: 0, lift: 1, climax: 2 };
      return map[this.state] || 0;
    }

    /**
     * Synthesizes a native Interval band-director object for the next chorus/pass.
     */
    directBars(numBars = 4, chorusIndex = null) {
      const n = Math.max(1, numBars | 0);
      if (Number.isFinite(chorusIndex)) this.chorusIndex = chorusIndex;
      const curve = ENERGY_ARCS[this.arc] || ENERGY_ARCS.flat;
      const playerDe = this.energyDeltaForState();
      const bars = [];

      for (let i = 0; i < n; i++) {
        const pos = Math.min(curve.length - 1, Math.floor((i / n) * curve.length));
        const nextPos = Math.min(curve.length - 1, Math.floor((((i + 1) % n) / n) * curve.length));
        const arcDe = curve[pos];
        const nextArcDe = curve[nextPos];
        const de = Math.max(-2, Math.min(2, arcDe + playerDe));

        const isLast = i === n - 1;
        let fill = null;
        if (isLast && this.pendingFill) {
          fill = { kind: this.pendingFill };
        } else if (nextArcDe > arcDe) {
          fill = { kind: 'build' };
        } else if (nextArcDe < arcDe - 1) {
          fill = { kind: 'soft' };
        }

        const crash = (i === 0 && this.pendingCrash) || (i > 0 && arcDe > curve[Math.max(0, pos - 1)] && pos !== Math.floor(((i - 1) / n) * curve.length));
        bars.push({
          de,
          fill,
          crash: !!crash,
          state: this.state,
          role: de <= -2 ? 'breakdown' : de >= 2 ? 'climax' : de >= 1 ? 'lift' : 'groove',
        });
      }

      // Consume one-shot transition cues after emitting the pass
      this.pendingFill = null;
      this.pendingCrash = false;
      return {
        bars,
        arc: this.arc,
        state: this.state,
        intensity: Number(this.intensity.toFixed(3)),
        energyDelta: playerDe,
        chorusIndex: this.chorusIndex,
      };
    }

    getState() {
      return {
        arc: this.arc,
        state: this.state,
        intensity: Number(this.intensity.toFixed(3)),
        energyDelta: this.energyDeltaForState(),
        hasPlayerInput: this.hasPlayerInput,
        pendingFill: this.pendingFill,
        pendingCrash: this.pendingCrash,
      };
    }

    reset() {
      this.arc = 'flat';
      this.intensity = 0.55;
      this.state = 'groove';
      this.hasPlayerInput = false;
      this.pendingFill = null;
      this.pendingCrash = false;
    }
  }

  const api = {
    version: '2.8.0',
    EnergyConductor,
    ENERGY_ARCS,
    HabitTracker,
    generateRemediationDrill,
    reharmonizeProgression,
    guideToneThreads,
    MotifOracle,
    applyInstrumentErgonomics,
    coachFeedback,
    analyzeProgression,
    solveKeysVoicings,
    solveBassLine,
    voiceLeadingCost,
    planPhraseExpression,
    CoupledPocketClock,
    adaptMomentToMeter,
    createPinkNoise,
    rigForStyle,
    explainBar,
    partnerHarmonicCue,
    onTelemetry,
    emitTelemetry,
    get lastTelemetry() { return _lastTelemetry; },
    POCKET_PROFILES,
    STYLE_RIG_MAP,
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (root) root.IntervalBrain = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
