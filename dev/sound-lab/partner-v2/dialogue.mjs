// Conversational Partner v2 Dialogue Policy & Live Ensemble Coupling Engine
// Pure isomorphic ES module. Coordinates Listen/Silence, Echo, Develop, Complement, Contrast & Cadence.
import { clamp, mod12, mulberry32, mixSeed } from '../vocab-engine/ir.mjs';
import { createPocketClock } from '../vocab-engine/pocket.mjs';
import { arrangeVocab } from '../vocab-engine/retarget.mjs';
import { GENRE_IDIOMS, realizeIdiomOnChart, spanAtBeat } from './idioms.mjs';
import { FactorOracle, retargetNotesToChart } from './factor-oracle.mjs';

function pick(arr, rng) {
  return arr[Math.floor(rng() * arr.length)];
}

/**
 * Transform an existing user phrase via motivic transformations for Develop / Echo intents.
 */
function buildDevelopPattern(userPhrase, method, turnBeats, stepDir = 1) {
  const notes = userPhrase.notes;
  const b0 = notes[0].startBeat;

  if (method === 'invert') {
    const pivot = notes[0].midi;
    return notes.map((n, i) => ({
      beatOffset: clamp(0.25 + (n.startBeat - b0), 0, turnBeats - 0.35),
      durBeats: clamp(n.durBeats, 0.18, 1.4),
      midiHint: pivot - (n.midi - pivot),
      deltaFromPrev: i > 0 ? -(n.midi - notes[i - 1].midi) : 0,
      vel: n.vel,
      bendSemis: n.bendSemis || 0,
    }));
  }

  if (method === 'augment') {
    return notes
      .map((n, i) => ({
        beatOffset: 0.333 + (n.startBeat - b0) * 1.45,
        durBeats: clamp(n.durBeats * 1.45, 0.28, 1.8),
        midiHint: n.midi + stepDir * 2,
        deltaFromPrev: i > 0 ? (n.midi - notes[i - 1].midi) : 0,
        vel: n.vel,
      }))
      .filter((x) => x.beatOffset < turnBeats - 0.45);
  }

  if (method === 'fragment' && notes.length >= 3) {
    const tail = notes.slice(-Math.min(3, Math.ceil(notes.length / 2)));
    const tb0 = tail[0].startBeat;
    const out = [];
    for (let rep = 0; rep < 2; rep++) {
      const shift = rep * 1.667;
      for (let i = 0; i < tail.length; i++) {
        const beatOffset = 0.5 + shift + (tail[i].startBeat - tb0);
        if (beatOffset >= turnBeats - 0.35) break;
        out.push({
          beatOffset,
          durBeats: clamp(tail[i].durBeats, 0.2, 1.0),
          midiHint: tail[i].midi + rep * stepDir * 2,
          deltaFromPrev: i > 0 ? (tail[i].midi - tail[i - 1].midi) : stepDir * 2,
          vel: clamp((tail[i].vel || 0.76) * (rep === 0 ? 1 : 0.9), 0.45, 0.95),
        });
      }
    }
    return out;
  }

  // Diatonic sequence
  const semitoneShift = stepDir >= 0 ? 2 : -2;
  return notes
    .map((n, i) => ({
      beatOffset: clamp(0.333 + (n.startBeat - b0), 0, turnBeats - 0.35),
      durBeats: clamp(n.durBeats, 0.18, 1.4),
      midiHint: n.midi + semitoneShift,
      deltaFromPrev: i > 0 ? (n.midi - notes[i - 1].midi) : 0,
      vel: n.vel,
    }))
    .filter((x) => x.beatOffset < turnBeats - 0.35);
}

/**
 * Physical instrument ergonomics (prevent jarring leaps on rapid figures + breathing gaps).
 */
function applyPartnerErgonomics(notes, range = [50, 82]) {
  if (!notes.length) return notes;
  for (let i = 1; i < notes.length; i++) {
    const dt = notes[i].beatOffset - notes[i - 1].beatOffset;
    if (dt < 0.75 && Math.abs(notes[i].midi - notes[i - 1].midi) > 13) {
      let m = notes[i].midi;
      while (m - notes[i - 1].midi > 10 && m - 12 >= range[0]) m -= 12;
      while (notes[i - 1].midi - m > 10 && m + 12 <= range[1]) m += 12;
      notes[i].midi = clamp(m, range[0], range[1]);
    }
  }
  return notes;
}

export class PartnerV2 {
  constructor(opts = {}) {
    this.style = opts.style || 'jazz';
    this.seed = opts.seed ?? 1;
    this.rng = mulberry32(mixSeed(this.seed, 'partner-v2:' + this.style));
    this.sessionOracle = new FactorOracle();
    this.idiomOracle = new FactorOracle();
    this.range = opts.range || (this.style === 'metal' ? [48, 84] : [50, 81]);
    this.history = [];
    this.ingestedPhraseIds = new Set();
    this.pocket = createPocketClock(this.style, this.seed);
  }

  /**
   * Decide Partner v2's response for the current conversational turn [turnStartBeat, turnStartBeat + turnBeats).
   * Explicitly supports 6 intents: 'listen', 'echo', 'develop', 'complement', 'contrast', 'cadence'.
   */
  decideTurn({ chart, mirBus, turnStartBeat, turnBeats = 4, turnIdx = 0, userPhrase = null, forceIntent = null }) {
    const live = mirBus ? mirBus.getLiveState(turnStartBeat) : { playerActive: false, playingThroughBoundary: false };
    const latestPhrase = userPhrase || (mirBus ? mirBus.getLatestPhrase() : null);

    // Ensure every new human phrase enters the Factor Oracle ONCE before decision-making
    if (latestPhrase && latestPhrase.notes?.length && !this.ingestedPhraseIds.has(latestPhrase.id)) {
      this.ingestedPhraseIds.add(latestPhrase.id);
      this.sessionOracle.ingestPhrase(latestPhrase, chart, 'user', turnIdx);
    }

    const startSpan = spanAtBeat(chart, turnStartBeat);
    const barEndSpan = spanAtBeat(chart, turnStartBeat + turnBeats - 0.5);
    const isTurnaround = !!(barEndSpan?.isPhraseTurn || barEndSpan?.isSectionTurn || startSpan?.isSectionTurn);

    // 1. RESTRAINT / LISTEN GATE: If human is playing through the barline or hasn't stopped speaking, hold silence!
    const override = !!(live.playingThroughBoundary || live.playerActive || (latestPhrase && !latestPhrase.endedCleanly && latestPhrase.onsetDensity > 0.72));
    if (!forceIntent && override && this.rng() < 0.88) {
      const res = {
        turnIdx,
        startBeat: turnStartBeat,
        turnBeats,
        intent: 'listen',
        reason: 'Human soloist active across barline — holding silence and leaving room',
        heard: {
          hasPhrase: !!latestPhrase,
          density: latestPhrase?.onsetDensity ?? live.recentDensity ?? 0,
          centroid: latestPhrase?.registerCentroid ?? live.recentRegisterCentroid ?? null,
          override: true,
        },
        notes: [],
        bandCue: {
          density: live.recentDensity || 0.55,
          registerCentroid: live.recentRegisterCentroid || 66,
          partnerActive: false,
        },
      };
      this.history.push(res);
      return res;
    }

    const idioms = GENRE_IDIOMS[this.style] || GENRE_IDIOMS.jazz;
    const repetition = latestPhrase ? this.sessionOracle.computeRepetitionScore(latestPhrase) : 0;

    // 2. Choose Intent across the 6 conversational actions
    let intent = forceIntent;
    let reason = '';
    if (!intent) {
      if (!latestPhrase || !latestPhrase.notes?.length) {
        intent = 'contrast';
        reason = 'Open space — introducing an idiomatic musical call';
      } else if (repetition >= 0.72) {
        intent = 'contrast';
        reason = 'Human motif repeated cleanly — introducing a fresh contrasting idea';
      } else if (isTurnaround && turnIdx > 0 && this.rng() < 0.72) {
        intent = 'cadence';
        reason = 'Phrase turnaround — resolving onto guide tones and yielding bar-1 space';
      } else if (latestPhrase.onsetDensity >= 0.70 && latestPhrase.registerCentroid >= 67) {
        intent = 'complement';
        reason = 'Human played a dense high phrase — answering with sparse low-mid space';
      } else if (latestPhrase.onsetDensity <= 0.40 && latestPhrase.registerCentroid <= 61) {
        intent = 'complement';
        reason = 'Human left low sparse space — answering with an upper-mid melodic response';
      } else {
        const stats = this.sessionOracle.getStats();
        const r = this.rng();
        if (r < 0.44) {
          intent = 'echo';
          reason = 'Mirroring your rhythmic contour over the new chord harmony';
        } else if (r < 0.88 || stats.phraseCount >= 2) {
          intent = 'develop';
          reason = 'Developing your motif with tonal variation & Factor Oracle continuity';
        } else {
          intent = 'contrast';
          reason = 'Adding a complementary stylistic phrase';
        }
      }
    }

    // 3. Determine Target Register & Yield Window
    let targetCentroid = 65;
    let maxNotes = 8;
    let yieldBeat = turnBeats - 0.35;

    if (intent === 'cadence') {
      yieldBeat = Math.max(1.5, turnBeats - 1.25); // Explicitly yield before next barline!
      maxNotes = 4;
      targetCentroid = latestPhrase ? clamp(latestPhrase.registerCentroid - 2, 58, 70) : 64;
      if (!reason) reason = 'Resolving onto guide tones and yielding ahead of bar 1';
    } else if (intent === 'complement' && latestPhrase) {
      if (latestPhrase.registerCentroid >= 67 || latestPhrase.onsetDensity >= 0.70) {
        // Dense/high human -> sparse/low counterpoint!
        targetCentroid = clamp(latestPhrase.registerCentroid - 12, this.range[0] + 4, 61);
        maxNotes = Math.max(2, Math.min(4, Math.floor(latestPhrase.notes.length * 0.45)));
        if (!reason) reason = 'Counterpointing dense high line with sparse low-mid reply';
      } else {
        // Sparse/low human -> elevated lyrical answer!
        targetCentroid = clamp(latestPhrase.registerCentroid + 12, 68, this.range[1] - 4);
        maxNotes = clamp(Math.max(3, latestPhrase.notes.length + 1), 3, 6);
        if (!reason) reason = 'Answering sparse low figure in an upper-mid melodic register';
      }
    } else if (latestPhrase) {
      targetCentroid = clamp(latestPhrase.registerCentroid, this.range[0] + 6, this.range[1] - 6);
    }

    // 4. Generate Raw Candidate Motif according to Intent
    let realized = [];
    if (intent === 'echo' && latestPhrase?.notes?.length) {
      const b0 = latestPhrase.notes[0].startBeat;
      const rawEcho = latestPhrase.notes
        .map((n, idx) => ({
          beatOffset: clamp(0.333 + (n.startBeat - b0), 0, turnBeats - 0.38),
          durBeats: clamp(n.durBeats, 0.18, 1.4),
          midiHint: n.midi,
          deltaFromPrev: idx > 0 ? (n.midi - latestPhrase.notes[idx - 1].midi) : 0,
          vel: clamp((n.vel || 0.76) * 0.96, 0.45, 0.92),
          bendSemis: n.bendSemis || 0,
        }))
        .filter((x) => x.beatOffset < yieldBeat)
        .slice(0, maxNotes);
      realized = retargetNotesToChart(rawEcho, chart, turnStartBeat, {
        targetRange: this.range,
        targetCentroid,
        preserveContour: true,
      });
    } else if (intent === 'develop' && latestPhrase?.notes?.length) {
      const oracleStats = this.sessionOracle.getStats();
      const useOracle = oracleStats.stateCount >= 8 && this.rng() < 0.55;
      let rawDev = [];
      if (useOracle) {
        rawDev = this.sessionOracle.queryContinuation(latestPhrase, chart, {
          targetNotes: maxNotes,
          maxBeats: yieldBeat,
          pJump: 0.60,
          rng: this.rng,
        });
        if (!reason) reason = 'Recombining earlier session factors across current chord changes';
      }
      if (rawDev.length < 2) {
        const methods = ['sequence', 'invert', 'fragment', 'augment'];
        const chosenMethod = pick(methods, this.rng);
        const dir = this.rng() < 0.5 ? 1 : -1;
        rawDev = buildDevelopPattern(latestPhrase, chosenMethod, yieldBeat, dir);
        if (!reason) reason = `Developing your phrase (${chosenMethod}) onto live harmony`;
      }
      realized = retargetNotesToChart(rawDev.slice(0, maxNotes), chart, turnStartBeat, {
        targetRange: this.range,
        targetCentroid,
        preserveContour: true,
      });
    } else if (intent === 'complement') {
      // Sparse low or elevated idioms filtered to matching density/register
      const wantSparse = latestPhrase ? (latestPhrase.registerCentroid >= 67 || latestPhrase.onsetDensity >= 0.70) : false;
      let pool = wantSparse ? idioms.filter((id) => id.density === 'sparse') : idioms.filter((id) => id.registerBias >= 0);
      if (!pool.length) pool = idioms;
      const cell = pick(pool, this.rng);
      realized = realizeIdiomOnChart(cell, chart, turnStartBeat, {
        targetRange: wantSparse ? [this.range[0], Math.min(64, targetCentroid + 5)] : [Math.max(64, targetCentroid - 5), this.range[1]],
        targetCentroid,
        maxNotes,
        yieldBeat,
      });
      // Compress/filter beats so complement never exceeds maxNotes and prefers spacious breathing durations
      if (wantSparse) {
        realized = realized.slice(0, maxNotes).map((n) => ({ ...n, durBeats: Math.max(n.durBeats, 0.72) }));
      }
    } else if (intent === 'cadence') {
      let pool = idioms.filter((id) => id.role === 'cadence');
      if (!pool.length) pool = idioms;
      const cell = pick(pool, this.rng);
      realized = realizeIdiomOnChart(cell, chart, turnStartBeat, {
        targetRange: this.range,
        targetCentroid,
        maxNotes,
        yieldBeat,
      });
      // Ensure final cadence note strongly resolves to guide tone (3rd/7th) or tonic via retarget
      if (realized.length) {
        realized = retargetNotesToChart(
          realized.map((n, idx, arr) => ({ ...n, midiHint: n.midi, deltaFromPrev: idx > 0 ? n.midi - arr[idx - 1].midi : 0 })),
          chart,
          turnStartBeat,
          { targetRange: this.range, targetCentroid, isCadence: true },
        );
      }
    } else {
      // 'contrast' or fallback idiom call/answer
      const recentIds = new Set(this.history.slice(-3).map((h) => h.idiomId).filter(Boolean));
      let pool = idioms.filter((id) => !recentIds.has(id.id));
      if (!pool.length) pool = idioms;
      const cell = pick(pool, this.rng);
      realized = realizeIdiomOnChart(cell, chart, turnStartBeat, {
        targetRange: this.range,
        targetCentroid,
        maxNotes,
        yieldBeat,
      });
      this._lastIdiomId = cell.id;
    }

    // 5. Apply Physical Instrument Ergonomics + Beat-Bin Pocket Timing
    realized = applyPartnerErgonomics(realized, this.range);
    const barMeta = chart.bars[Math.min(chart.bars.length - 1, Math.floor(turnStartBeat / (startSpan?.beatsPerBar || 4)))]
      || { tStart: (turnStartBeat * 60) / (startSpan?.tempo || 120), spb: 60 / (startSpan?.tempo || 120), tempo: startSpan?.tempo || 120, globalBeat: turnStartBeat, beatsPerBar: 4 };

    const partnerNotes = realized.map((n) => {
      const globalBeat = turnStartBeat + n.beatOffset;
      const span = spanAtBeat(chart, globalBeat);
      const spb = span?.spb || barMeta.spb;
      const barStartBeat = Math.floor(globalBeat / (span?.beatsPerBar || 4)) * (span?.beatsPerBar || 4);
      const beatInBar = globalBeat - barStartBeat;
      const barForPocket = {
        tStart: (barStartBeat * 60) / (span?.tempo || 120),
        spb,
        tempo: span?.tempo || 120,
      };
      // Soloist rides slightly behind comping keys (+7..11 ms layback in jazz/neosoul)
      const pocketTime = this.pocket.mapTime(barForPocket, beatInBar, 'keys') + (this.style === 'metal' ? 0 : 0.008);
      const durSec = clamp(n.durBeats * spb, 0.075, Math.max(0.08, (chart.totalSeconds || 999) - pocketTime - 0.01));
      return {
        globalBeat: +globalBeat.toFixed(4),
        beatOffset: +n.beatOffset.toFixed(4),
        t: +pocketTime.toFixed(4),
        durBeats: +n.durBeats.toFixed(4),
        durSec: +durSec.toFixed(4),
        midi: n.midi,
        vel: +n.vel.toFixed(3),
        bendSemis: n.bendSemis || 0,
      };
    }).filter((n) => n.t < (chart.totalSeconds || 9999) - 0.06);

    // 6. Self-Ingest Partner reply into Session Factor Oracle (bidirectional memory!)
    if (partnerNotes.length) {
      const pMean = partnerNotes.reduce((s, n) => s + n.midi, 0) / partnerNotes.length;
      const selfPhrase = {
        id: 10000 + turnIdx,
        notes: partnerNotes.map((n) => ({ midi: n.midi, startBeat: n.globalBeat, durBeats: n.durBeats, vel: n.vel, bendSemis: n.bendSemis })),
      };
      this.sessionOracle.ingestPhrase(selfPhrase, chart, 'partner', turnIdx);

      const res = {
        turnIdx,
        startBeat: turnStartBeat,
        turnBeats,
        intent,
        reason: reason || `Partner responded (${intent})`,
        idiomId: this._lastIdiomId || null,
        heard: {
          hasPhrase: !!latestPhrase,
          density: latestPhrase?.onsetDensity ?? live.recentDensity ?? 0,
          centroid: latestPhrase?.registerCentroid ?? live.recentRegisterCentroid ?? null,
          override: false,
        },
        meanMidi: +pMean.toFixed(2),
        notes: partnerNotes,
        bandCue: {
          density: clamp((live.recentDensity || 0) * 0.6 + (partnerNotes.length / Math.max(1, turnBeats)) * 0.4, 0, 1),
          registerCentroid: pMean,
          partnerActive: true,
        },
      };
      this._lastIdiomId = null;
      this.history.push(res);
      return res;
    }

    const emptyRes = {
      turnIdx,
      startBeat: turnStartBeat,
      turnBeats,
      intent: 'listen',
      reason: 'Insufficient harmonic space — holding silence',
      heard: { hasPhrase: !!latestPhrase, density: latestPhrase?.onsetDensity ?? 0, centroid: latestPhrase?.registerCentroid ?? null, override },
      notes: [],
      bandCue: { density: live.recentDensity || 0, registerCentroid: live.recentRegisterCentroid || 65, partnerActive: false },
    };
    this.history.push(emptyRes);
    return emptyRes;
  }

  getOracleStats() {
    return this.sessionOracle.getStats();
  }
}

/**
 * Dynamic Ensemble Coupling:
 * Feeds BOTH human soloist events AND Partner v2 reply events into VocabEngine v2
 * so piano/EP comping & drums automatically duck density and avoid register clashes around both musicians!
 */
export function buildAdaptiveBandEvents(chart, style = 'jazz', seed = 7, humanNotes = [], partnerNotes = [], opts = {}) {
  const combinedPlayerEvents = [];
  for (const h of humanNotes) {
    combinedPlayerEvents.push({
      globalBeat: h.startBeat ?? h.globalBeat ?? 0,
      dur: h.durBeats ?? h.dur ?? 0.4,
      midi: h.midi,
    });
  }
  for (const p of partnerNotes) {
    combinedPlayerEvents.push({
      globalBeat: p.globalBeat ?? p.startBeat ?? 0,
      dur: p.durBeats ?? p.dur ?? 0.4,
      midi: p.midi,
    });
  }
  return arrangeVocab(chart, {
    seed,
    style,
    playerEvents: combinedPlayerEvents,
    includeGuitar: opts.includeGuitar ?? false,
  });
}
