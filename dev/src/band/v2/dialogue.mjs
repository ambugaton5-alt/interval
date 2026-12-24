// Conversational Partner v2 Dialogue Policy & Live Ensemble Coupling Engine
// Pure isomorphic ES module. Coordinates Listen/Silence, Echo, Develop, Complement, Contrast & Cadence.
import { clamp, mulberry32, mixSeed } from './ir.mjs';
import { createPocketClock } from './pocket.mjs';
import { arrangeVocab } from './retarget.mjs';
import { GENRE_IDIOMS, realizeIdiomOnChart, spanAtBeat } from './idioms.mjs';
import { FactorOracle, retargetNotesToChart } from './factor-oracle.mjs';
import { planMelodicPhrase } from './phrase-dp.mjs';

function pick(arr, rng) {
  return arr[Math.floor(rng() * arr.length)];
}

function barAtBeat(chart, globalBeat) {
  const bars = chart?.bars || [];
  if (!bars.length) return { bar: null, wrappedBeat: globalBeat, loopOffsetSec: 0 };
  const totalBeats = chart.totalBeats || bars.reduce((s, b) => s + (b.beatsPerBar || 4), 0);
  const totalSec = chart.totalSeconds || bars[bars.length - 1].tEnd || 0;
  const loopIdx = totalBeats > 0 && globalBeat >= totalBeats ? Math.floor(globalBeat / totalBeats) : 0;
  const wrappedBeat = totalBeats > 0 && globalBeat >= totalBeats ? (globalBeat % totalBeats) : Math.max(0, globalBeat);

  let found = bars[0];
  for (let i = bars.length - 1; i >= 0; i--) {
    if (wrappedBeat >= bars[i].globalBeat - 1e-4) {
      found = bars[i];
      break;
    }
  }
  return { bar: found, wrappedBeat, loopOffsetSec: loopIdx * totalSec };
}

/**
 * Transform an existing user phrase via motivic transformations for Develop / Echo intents.
 */
function buildDevelopPattern(userPhrase, method, turnBeats, stepDir = 1, swung = true) {
  const notes = userPhrase.notes;
  const b0 = notes[0].startBeat;
  const entryOff = swung ? 0.333 : 0.5;
  const fragShift = swung ? 1.667 : 1.5;

  if (method === 'invert') {
    const pivot = notes[0].midi;
    return notes
      .map((n, i) => ({
        beatOffset: entryOff + (n.startBeat - b0),
        durBeats: clamp(n.durBeats, 0.18, 1.4),
        midiHint: pivot - (n.midi - pivot),
        deltaFromPrev: i > 0 ? -(n.midi - notes[i - 1].midi) : 0,
        vel: n.vel,
        bendSemis: n.bendSemis || 0,
      }))
      .filter((x) => x.beatOffset >= 0 && x.beatOffset < turnBeats - 0.35);
  }

  if (method === 'augment') {
    return notes
      .map((n, i) => ({
        beatOffset: entryOff + (n.startBeat - b0) * 1.45,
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
      const shift = rep * fragShift;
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
      beatOffset: entryOff + (n.startBeat - b0),
      durBeats: clamp(n.durBeats, 0.18, 1.4),
      midiHint: n.midi + semitoneShift,
      deltaFromPrev: i > 0 ? (n.midi - notes[i - 1].midi) : 0,
      vel: n.vel,
    }))
    .filter((x) => x.beatOffset >= 0 && x.beatOffset < turnBeats - 0.35);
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
    this.deferredMotif = null;
    this.predictableCount = 0;
    this._lastPlayfulPhrase = null;
  }

  // Predict against the played history. Timing drift, choice of idiom and
  // random draws in a future chorus must never advance the live player.
  forecast(turn) {
    return Object.assign(Object.create(PartnerV2.prototype), this, {
      rng: this.rng.fork(),
      pocket: createPocketClock(this.style, mixSeed(this.seed, turn)),
      history: this.history.slice(-12),
      forecasting: true,
    });
  }

  hear(phrase, chart, turn) {
    if (!phrase?.notes?.length || this.ingestedPhraseIds.has(phrase.id)) return;
    this.ingestedPhraseIds.add(phrase.id);
    if (this.ingestedPhraseIds.size > 64) this.ingestedPhraseIds.delete(this.ingestedPhraseIds.values().next().value);
    this.sessionOracle.ingestPhrase(phrase, chart, 'user', turn);
    if (phrase.endedCleanly && phrase.notes.length >= 3 && !this.motif) {
      this.motif = { phrase, turn };
    }
  }

  performed(decision, notes, chart, turn) {
    if (!notes.length) return;
    const phrase = { id: 10000 + turn, notes };
    this.sessionOracle.ingestPhrase(phrase, chart, 'partner', turn);
    this.history.push({ ...decision, notes, turnIdx: turn });
    if (this.history.length > 24) this.history.shift();
    if (decision.displaced) this._lastPlayfulPhrase = phrase;
    this.predictableCount = !decision.displaced && decision.heard.hasPhrase ? this.predictableCount + 1 : 0;
    if (decision.recalledDeferred) this.motif = null;
    this.rng();
  }

  /**
   * Decide Partner v2's response for the current conversational turn [turnStartBeat, turnStartBeat + turnBeats).
   * Explicitly supports 6 intents ('listen', 'echo', 'develop', 'complement', 'contrast', 'cadence')
   * plus false-start restraint, interruption + deferred motif recall, playful displaced echoes, and exact chart timing.
   */
  decideTurn({
    chart,
    mirBus,
    turnStartBeat,
    turnBeats = 4,
    turnIdx = 0,
    userPhrase = null,
    forceIntent = null,
    liveOverride = null,
    avoidPlayerMidis = [],
    space = 1,
    variation = 1,
  }) {
    const varOpt = [0, 1, 2].includes(variation) ? variation : 1;
    const pJumpOracle = varOpt === 0 ? 0.25 : varOpt === 2 ? 0.78 : 0.60;
    const displacedGate = varOpt === 0 ? Infinity : varOpt === 2 ? 1 : 2;
    const live = liveOverride || (mirBus ? mirBus.getLiveState(turnStartBeat) : { playerActive: false, playingThroughBoundary: false });
    const rawLatestPhrase = userPhrase || (mirBus ? mirBus.getLatestPhrase() : null);
    const barLenGuess = chart?.bars?.[0]?.beatsPerBar || 4;
    const phraseStale = !!(rawLatestPhrase && Number.isFinite(rawLatestPhrase.endBeat) && (turnStartBeat - rawLatestPhrase.endBeat) > barLenGuess * 3.0);
    const latestPhrase = phraseStale ? null : rawLatestPhrase;
    const swung = this.style === 'jazz' || this.style === 'blues';

    // Ensure every new human phrase enters the Factor Oracle ONCE before decision-making
    if (!this.forecasting) this.hear(latestPhrase, chart, turnIdx);
    // Revisit the player's contour after two played answers. A busy
    // boundary still wins and the idea is kept for a later opening.
    if (this.forecasting && this.motif && turnIdx - this.motif.turn >= 2 && !this.deferredMotif) {
      this.deferredMotif = { phrase: this.motif.phrase, savedAtTurn: this.motif.turn };
      this.motif = null;
    }

    const startSpan = spanAtBeat(chart, turnStartBeat);
    const barEndSpan = spanAtBeat(chart, turnStartBeat + turnBeats - 0.5);
    const isTurnaround = !!(barEndSpan?.isPhraseTurn || barEndSpan?.isSectionTurn || startSpan?.isSectionTurn);

    // 1. RESTRAINT / LISTEN GATE: If human is playing through the barline, withdraw deterministically & save motif for deferred recall
    const override = !!(live.playingThroughBoundary || live.playerActive || (!phraseStale && latestPhrase && !latestPhrase.endedCleanly && latestPhrase.onsetDensity > 0.72));
    if (forceIntent !== 'displaced-echo' && !forceIntent && override) {
      const prevTurn = this.history[this.history.length - 1];
      if (prevTurn?.displaced && this._lastPlayfulPhrase?.notes?.length) {
        this.deferredMotif = { phrase: this._lastPlayfulPhrase, savedAtTurn: turnIdx, source: 'interrupted-playful' };
      } else if (latestPhrase?.notes?.length >= 2) {
        this.deferredMotif = { phrase: latestPhrase, savedAtTurn: turnIdx, source: 'interrupted-user' };
      }
      const res = {
        turnIdx,
        startBeat: turnStartBeat,
        turnBeats,
        intent: 'listen',
        reason: 'Holding space — player active across barline',
        deferredSaved: !!this.deferredMotif,
        recalledDeferred: false,
        displaced: false,
        isFalseStart: false,
        heard: {
          hasPhrase: !!latestPhrase?.notes?.length,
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

    // Detect brief false starts (1-2 short notes <= 0.85 beats or all <= 0.35 beats)
    const isFalseStart = !forceIntent && !!(
      latestPhrase?.notes?.length > 0
      && latestPhrase.notes.length <= 2
      && ((latestPhrase.spanBeats ?? 1) <= 0.85 || latestPhrase.notes.every((n) => (n.durBeats ?? 0.4) <= 0.35))
    );

    // Check deferred motif recall after a graceful withdrawal
    const canRecallDeferred = !forceIntent && !override && !!this.deferredMotif && turnIdx > this.deferredMotif.savedAtTurn;

    // 2. Choose Intent across the 6 conversational actions + special modes
    let intent = forceIntent;
    let reason = '';
    let displaced = false;
    let recalledDeferred = false;
    let recallSource = null;

    if (forceIntent === 'displaced-echo') {
      intent = 'echo';
      displaced = true;
      reason = 'Displaced echo — shifting the accent ahead of the next entrance';
    } else if (!intent) {
      if (canRecallDeferred) {
        intent = 'develop';
        recalledDeferred = true;
        recallSource = this.deferredMotif.phrase;
        this.deferredMotif = null;
        reason = 'Recalling earlier motif over the new harmony';
      } else if (isFalseStart) {
        intent = 'complement';
        reason = 'Soft pickup — leaving room to continue';
      } else if (!latestPhrase || !latestPhrase.notes?.length) {
        intent = 'contrast';
        reason = 'Following the chart — open call';
      } else if (this.forecasting && latestPhrase.endedCleanly && latestPhrase.notes.length >= 2 &&
          turnStartBeat - latestPhrase.endBeat <= turnBeats && (turnIdx === 0 || varOpt === 0)) {
        intent = 'echo';
        reason = 'Answering the rhythm of your last phrase';
      } else if (this.predictableCount >= displacedGate && latestPhrase.notes.length >= 2 && !isTurnaround) {
        intent = 'echo';
        displaced = true;
        reason = 'Displaced echo — shifting the accent ahead of the next entrance';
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

    // 3. Determine Target Register, Max Notes & Yield Window
    let targetCentroid = 65;
    let maxNotes = 8;
    let yieldBeat = turnBeats - 0.35;

    if (isFalseStart) {
      maxNotes = 2;
      yieldBeat = Math.min(turnBeats - 0.65, 2.2);
      targetCentroid = latestPhrase ? clamp(latestPhrase.registerCentroid - 2, this.range[0] + 4, 68) : 63;
    } else if (intent === 'cadence') {
      yieldBeat = Math.max(1.5, turnBeats - 1.25);
      maxNotes = 4;
      targetCentroid = latestPhrase ? clamp(latestPhrase.registerCentroid - 2, 58, 70) : 64;
      if (!reason) reason = 'Resolving onto guide tones and yielding ahead of bar 1';
    } else if (intent === 'complement' && latestPhrase) {
      if (latestPhrase.registerCentroid >= 67 || latestPhrase.onsetDensity >= 0.70) {
        targetCentroid = clamp(latestPhrase.registerCentroid - 12, this.range[0] + 4, 61);
        maxNotes = Math.max(2, Math.min(4, Math.floor(latestPhrase.notes.length * 0.45)));
        if (!reason) reason = 'Counterpointing dense high line with sparse low-mid reply';
      } else {
        targetCentroid = clamp(latestPhrase.registerCentroid + 12, 68, this.range[1] - 4);
        maxNotes = clamp(Math.max(3, latestPhrase.notes.length + 1), 3, 6);
        if (!reason) reason = 'Answering sparse low figure in an upper-mid melodic register';
      }
    } else if (latestPhrase) {
      targetCentroid = clamp(latestPhrase.registerCentroid, this.range[0] + 6, this.range[1] - 6);
    }

    // 4. Generate Raw Candidate Motif according to Intent
    let realized = [];
    if (isFalseStart) {
      const twoNotePool = idioms.filter((id) => id.notes.length <= 2);
      const cell = twoNotePool.length ? pick(twoNotePool, this.rng) : pick(idioms, this.rng);
      realized = realizeIdiomOnChart(cell, chart, turnStartBeat, {
        targetRange: this.range,
        targetCentroid,
        maxNotes: 2,
        yieldBeat,
      }).map((n) => ({ ...n, vel: clamp(n.vel * 0.84, 0.38, 0.82) }));
    } else if (intent === 'echo' && latestPhrase?.notes?.length) {
      const b0 = latestPhrase.notes[0].startBeat;
      const disp = displaced ? (swung ? 0.667 : 0.5) : (swung ? 0.333 : 0.5);
      const rawEcho = latestPhrase.notes
        .map((n, idx) => ({
          beatOffset: +(disp + (n.startBeat - b0)).toFixed(4),
          durBeats: clamp(n.durBeats, 0.18, 1.4),
          midiHint: n.midi,
          deltaFromPrev: idx > 0 ? (n.midi - latestPhrase.notes[idx - 1].midi) : 0,
          vel: clamp((n.vel || 0.76) * (displaced ? 0.92 : 0.96), 0.45, 0.92),
          bendSemis: n.bendSemis || 0,
        }))
        .filter((x) => x.beatOffset >= 0 && x.beatOffset < yieldBeat - 0.1)
        .slice(0, maxNotes);
      const retargeted = retargetNotesToChart(rawEcho, chart, turnStartBeat, {
        targetRange: this.range,
        targetCentroid,
        preserveContour: true,
        avoidPlayerMidis,
      });
      realized = planMelodicPhrase({
        chart,
        startBeat: turnStartBeat,
        slots: retargeted.map((n, idx) => ({
          ...n,
          midiHint: n.midi,
          deltaFromPrev: rawEcho[idx]?.deltaFromPrev ?? (idx > 0 ? n.midi - retargeted[idx - 1].midi : 0),
        })),
        range: this.range,
        targetCentroid,
        intent: 'echo',
        style: this.style,
        avoidPlayerMidis,
        seed: this.seed + turnIdx * 53,
      });
    } else if (intent === 'develop' && (recallSource?.notes?.length || latestPhrase?.notes?.length)) {
      const sourcePhrase = recallSource || latestPhrase;
      const oracleStats = this.sessionOracle.getStats();
      const useOracle = !recallSource && oracleStats.stateCount >= 8 && this.rng() < 0.55;
      let rawDev = [];
      if (useOracle) {
        rawDev = this.sessionOracle.queryContinuation(sourcePhrase, chart, {
          targetNotes: maxNotes,
          maxBeats: yieldBeat,
          pJump: pJumpOracle,
          rng: this.rng,
          turnStartBeat,
          targetCentroid,
          avoidPlayerMidis,
        });
        if (!reason) reason = 'Recombining earlier session factors across current chord changes';
      }
      if (rawDev.length < 2) {
        const methods = recallSource ? ['fragment', 'sequence'] : ['sequence', 'invert', 'fragment', 'augment'];
        const chosenMethod = pick(methods, this.rng);
        const dir = this.rng() < 0.5 ? 1 : -1;
        rawDev = buildDevelopPattern(sourcePhrase, chosenMethod, yieldBeat, dir, swung);
        if (!reason) reason = `Developing your phrase (${chosenMethod}) onto live harmony`;
      }
      const devSlice = rawDev.slice(0, maxNotes);
      const retargeted = retargetNotesToChart(devSlice, chart, turnStartBeat, {
        targetRange: this.range,
        targetCentroid,
        preserveContour: true,
        avoidPlayerMidis,
      });
      realized = planMelodicPhrase({
        chart,
        startBeat: turnStartBeat,
        slots: retargeted.map((n, idx) => ({
          ...n,
          midiHint: n.midi,
          deltaFromPrev: devSlice[idx]?.deltaFromPrev ?? (idx > 0 ? n.midi - retargeted[idx - 1].midi : 0),
        })),
        range: this.range,
        targetCentroid,
        intent: 'develop',
        style: this.style,
        avoidPlayerMidis,
        seed: this.seed + turnIdx * 71,
      });
    } else if (intent === 'complement') {
      const wantSparse = latestPhrase ? (latestPhrase.registerCentroid >= 67 || latestPhrase.onsetDensity >= 0.70) : false;
      let pool = wantSparse ? idioms.filter((id) => id.density === 'sparse') : idioms.filter((id) => id.registerBias >= 0);
      if (!pool.length) pool = idioms;
      const cell = pick(pool, this.rng);
      const compRange = wantSparse
        ? [this.range[0], Math.min(64, targetCentroid + 5)]
        : [Math.max(64, targetCentroid - 5), this.range[1]];
      const skel = realizeIdiomOnChart(cell, chart, turnStartBeat, {
        targetRange: compRange,
        targetCentroid,
        maxNotes,
        yieldBeat,
      });
      realized = planMelodicPhrase({
        chart,
        startBeat: turnStartBeat,
        slots: skel.map((n, idx) => ({
          ...n,
          midiHint: n.midi,
          deltaFromPrev: idx > 0 ? n.midi - skel[idx - 1].midi : 0,
        })),
        range: compRange,
        targetCentroid,
        intent: 'complement',
        style: this.style,
        avoidPlayerMidis,
        seed: this.seed + turnIdx * 89,
      });
      if (wantSparse) {
        realized = realized.slice(0, maxNotes).map((n) => ({ ...n, durBeats: Math.max(n.durBeats, 0.72) }));
      }
    } else if (intent === 'cadence') {
      let pool = idioms.filter((id) => id.role === 'cadence');
      if (!pool.length) pool = idioms;
      const cell = pick(pool, this.rng);
      const skel = realizeIdiomOnChart(cell, chart, turnStartBeat, {
        targetRange: this.range,
        targetCentroid,
        maxNotes,
        yieldBeat,
      });
      if (skel.length) {
        realized = planMelodicPhrase({
          chart,
          startBeat: turnStartBeat,
          slots: skel.map((n, idx) => ({
            ...n,
            midiHint: n.midi,
            deltaFromPrev: idx > 0 ? n.midi - skel[idx - 1].midi : 0,
          })),
          range: this.range,
          targetCentroid,
          intent: 'cadence',
          style: this.style,
          isCadence: true,
          avoidPlayerMidis,
          seed: this.seed + turnIdx * 101,
        });
      }
    } else {
      const recentIds = new Set(this.history.slice(-3).map((h) => h.idiomId).filter(Boolean));
      let pool = idioms.filter((id) => !recentIds.has(id.id));
      if (!pool.length) pool = idioms;
      const cell = pick(pool, this.rng);
      const skel = realizeIdiomOnChart(cell, chart, turnStartBeat, {
        targetRange: this.range,
        targetCentroid,
        maxNotes,
        yieldBeat,
      });
      realized = planMelodicPhrase({
        chart,
        startBeat: turnStartBeat,
        slots: skel.map((n, idx) => ({
          ...n,
          midiHint: n.midi,
          deltaFromPrev: idx > 0 ? n.midi - skel[idx - 1].midi : 0,
        })),
        range: this.range,
        targetCentroid,
        intent: 'contrast',
        style: this.style,
        avoidPlayerMidis,
        seed: this.seed + turnIdx * 113,
      });
      this._lastIdiomId = cell.id;
    }

    // Phase 25: Full multi-bar Trade arc (when turnBeats >= 6, continue with a breathing second sub-phrase
    // resolving cleanly toward the turn end instead of leaving 5–13 beats empty!)
    if (turnBeats >= 6 && !isFalseStart && intent !== 'cadence' && realized.length > 0 && (space !== 2 || turnBeats >= 12)) {
      const lastEnd = realized.reduce((mx, n) => Math.max(mx, n.beatOffset + (n.durBeats || 0.3)), 0);
      const secondStart = Math.max(turnBeats * 0.5, lastEnd + 0.75);
      const remBeats = yieldBeat - secondStart;
      if (remBeats >= 1.75) {
        const cadPool = idioms.filter((id) => id.role === 'cadence' || id.density === 'sparse');
        const tailCell = pick(cadPool.length ? cadPool : idioms, this.rng);
        const tailSkel = realizeIdiomOnChart(tailCell, chart, turnStartBeat + secondStart, {
          targetRange: this.range,
          targetCentroid: clamp(targetCentroid - 1, this.range[0] + 4, this.range[1] - 4),
          maxNotes: 4,
          yieldBeat: remBeats,
        });
        if (tailSkel.length) {
          const tailRealized = planMelodicPhrase({
            chart,
            startBeat: turnStartBeat + secondStart,
            slots: tailSkel.map((n, idx) => ({
              ...n,
              midiHint: n.midi,
              deltaFromPrev: idx > 0 ? n.midi - tailSkel[idx - 1].midi : 0,
            })),
            range: this.range,
            targetCentroid: clamp(targetCentroid - 1, this.range[0] + 4, this.range[1] - 4),
            intent: 'cadence',
            style: this.style,
            isCadence: true,
            avoidPlayerMidis,
            seed: this.seed + turnIdx * 137 + 19,
          }).map((n) => ({ ...n, beatOffset: +(n.beatOffset + (secondStart)).toFixed(4) }));
          realized = [...realized, ...tailRealized].filter((n) => n.beatOffset < yieldBeat - 0.08);
        }
      }
    }

    // 5. Apply Physical Instrument Ergonomics + Exact Chart Bar Pocket Timing (supports 7/8, 5/4, 12/8, tempo changes)
    if (space === 2 && realized.length > 3) {
      // Leave the end of the exchange open for the player's pickup.
      realized = realized.filter(n => n.beatOffset < turnBeats * .75).slice(0, Math.ceil(turnBeats / 2));
    }
    realized = applyPartnerErgonomics(realized, this.range);
    const pocketVoice = this.style === 'metal' ? 'gtr' : 'keys';

    const partnerNotes = realized.map((n) => {
      const globalBeat = turnStartBeat + n.beatOffset;
      const { bar, wrappedBeat, loopOffsetSec } = barAtBeat(chart, globalBeat);
      const spb = bar?.spb || (60 / (startSpan?.tempo || 120));
      const beatInBar = bar ? clamp(wrappedBeat - bar.globalBeat, 0, Math.max(0, (bar.beatsPerBar || 4) - 0.01)) : (globalBeat % 4);
      const barForPocket = bar || { tStart: (turnStartBeat * 60) / (startSpan?.tempo || 120), spb, tempo: startSpan?.tempo || 120 };
      // Single pocket layback (removed duplicate +8 ms layback stacked on top of pocket.mapTime)
      const pocketTime = loopOffsetSec + this.pocket.mapTime(barForPocket, beatInBar, pocketVoice);
      const maxEnd = (loopOffsetSec + (chart.totalSeconds || 999)) - pocketTime - 0.01;
      const durSec = clamp(n.durBeats * spb, 0.075, Math.max(0.08, maxEnd));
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
    }).filter((n) => chart.totalSeconds ? (n.t < (chart.totalSeconds + 120)) : true);

    // Track playful predictable cadence counter
    if (displaced) {
      this.predictableCount = 0;
    } else if (latestPhrase?.notes?.length && (intent === 'echo' || intent === 'develop' || intent === 'complement') && !isFalseStart && !recalledDeferred) {
      this.predictableCount++;
    } else {
      this.predictableCount = 0;
    }

    // 6. Self-Ingest Partner reply into Session Factor Oracle (bidirectional memory!)
    if (partnerNotes.length) {
      const pMean = partnerNotes.reduce((s, n) => s + n.midi, 0) / partnerNotes.length;
      const selfPhrase = {
        id: 10000 + turnIdx,
        notes: partnerNotes.map((n) => ({ midi: n.midi, startBeat: n.globalBeat, durBeats: n.durBeats, vel: n.vel, bendSemis: n.bendSemis })),
      };
      if (!this.forecasting) this.sessionOracle.ingestPhrase(selfPhrase, chart, 'partner', turnIdx);
      if (displaced) this._lastPlayfulPhrase = selfPhrase;

      const res = {
        turnIdx,
        startBeat: turnStartBeat,
        turnBeats,
        intent,
        reason: reason || `Partner responded (${intent})`,
        idiomId: this._lastIdiomId || null,
        deferredSaved: false,
        recalledDeferred,
        displaced,
        isFalseStart,
        heard: {
          hasPhrase: !!latestPhrase?.notes?.length,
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
      reason: 'Holding space — no clear entrance',
      deferredSaved: false,
      recalledDeferred: false,
      displaced: false,
      isFalseStart,
      heard: { hasPhrase: !!latestPhrase?.notes?.length, density: latestPhrase?.onsetDensity ?? 0, centroid: latestPhrase?.registerCentroid ?? null, override },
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
    practiceSteady: !!opts.practiceSteady,
  });
}
