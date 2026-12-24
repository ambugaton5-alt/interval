// Multi-Bar Beam-Search Voice-Leading, Drum-Locked Ensemble Cohesion,
// Causal Beat-Adaptive Comping & Rhythm-Section Micro-Conversation Realizer
import { clamp, mod12, mulberry32, mixSeed } from './ir.mjs';
import { createPocketClock, createDrumLockedClock } from './pocket.mjs';
import { analyzeHarmonicArc, buildBeatRegisterBudget } from './form-planner.mjs';
import { GuitarHandPlanner } from './guitar-hand.mjs';
import {
  generateOpenVoicings,
  solveOpenVoicingPath,
  adaptOpenVoicingForBeat,
  emitKeyboardVoicing,
  solveGuitarChordGrip,
} from './voicing-solver.mjs';
import {
  JAZZ_COMP_CELLS,
  JAZZ_DRUM_CELLS,
  FUNK_POCKETS,
  NEOSOUL_POCKETS,
  BLUES_POCKETS,
  BOSSA_POCKETS,
  ROCK_POCKETS,
  REGGAE_POCKETS,
  loadExternalCorpus,
} from './vocab.mjs';

// Re-export under original name for backwards compatibility with existing unit tests
export { generateOpenVoicings as generateCandidateVoicings };

let _extCorpus = null;
function getJazzCompBank() {
  if (!_extCorpus) _extCorpus = loadExternalCorpus();
  return [...JAZZ_COMP_CELLS, ..._extCorpus.jazzComp];
}

/**
 * Find chord span active at globalBeat `gb` (with optional anticipation tolerance near bar end).
 */
function spanAtBeat(chart, gb) {
  const spans = chart.spans;
  for (let i = spans.length - 1; i >= 0; i--) {
    if (gb >= spans[i].globalBeat - 1e-4) return { span: spans[i], idx: i };
  }
  return { span: spans[0], idx: 0 };
}

/**
 * Compute per-bar telemetry for backwards compatibility and drum/chatter density checks.
 */
function analyzePlayerProfile(chart, playerEvents = []) {
  const byBar = chart.bars.map((bar) => {
    const hits = playerEvents.filter(
      (ev) => ev.globalBeat >= bar.globalBeat - 0.1 && ev.globalBeat < bar.globalBeat + bar.beatsPerBar,
    );
    const activeBeats = hits.reduce((s, h) => s + Math.min(2, h.dur || 0.4), 0);
    const density = clamp(activeBeats / Math.max(1, bar.beatsPerBar), 0, 1);
    const midis = hits.map((h) => h.midi).filter((m) => Number.isFinite(m));
    const meanMidi = midis.length ? midis.reduce((a, b) => a + b, 0) / midis.length : null;
    return { hits, density, meanMidi };
  });

  return byBar.map((b, i) => ({
    ...b,
    isGapAfterPlayer: b.density < 0.18 && i > 0 && byBar[i - 1].density > 0.35,
  }));
}

/**
 * Multi-bar seeded walking bass engine for Jazz:
 * Supports 1..4 chords/bar, drum-locked microtiming, 3-chord-window functional leading tones
 * (authentic, tritone-sub, backdoor, secondary dom), diatonic safety on Dm7->Gm9,
 * modal-vamp protection, and practiceSteady stability.
 */
function generateJazzWalkingBass(chart, seed, clock, totalLength, events, formPlan, liveAdapt = null, bassMuted = false) {
  let prevMidi = 40; // ~E2 anchor
  const playerBassYield = (liveAdapt?.playerPlaysBass && !bassMuted) ? 0.65 : 1.0;

  const pickNearest = (pc, minM = 31, maxM = 53, target = prevMidi) => {
    let best = minM + mod12(pc - mod12(minM));
    let bestDist = Infinity;
    for (let m = best; m <= maxM; m += 12) {
      const d = Math.abs(m - target);
      if (d < bestDist) { bestDist = d; best = m; }
    }
    return clamp(best, minM, maxM);
  };

  for (let bIdx = 0; bIdx < chart.bars.length; bIdx++) {
    const barRng = mulberry32(mixSeed(seed, 'wb-bar:' + bIdx));
    const bar = chart.bars[bIdx];
    const nextBar = chart.bars[(bIdx + 1) % chart.bars.length];
    const energy = clamp(bar.energy ?? 3, 1, 5);
    const dynScaleB = liveAdapt?.barAdapt?.[bIdx]?.dynVelScale ?? 1;
    const eVel = (0.76 + energy * 0.06) * dynScaleB * playerBassYield;
    const isPractice = !!formPlan?.practiceSteady;
    const twoFeel = (energy <= 1.65 || (!isPractice && !bar.isPhraseTurn && bIdx < 3 && barRng() < 0.25));
    let hitThirdThisBar = false;

    const nBeats = Math.max(1, Math.round(bar.beatsPerBar));
    const stepBeats = twoFeel && bar.spans.length === 1
      ? (nBeats >= 4 ? [0, 2] : [0])
      : Array.from({ length: nBeats }, (_, k) => k);

    for (let si = 0; si < stepBeats.length; si++) {
      const beat = stepBeats[si];
      const nextBeat = si + 1 < stepBeats.length ? stepBeats[si + 1] : bar.beatsPerBar;
      const gb = bar.globalBeat + beat;
      const { span, idx: spanIdx } = spanAtBeat(chart, gb + 0.01);
      const spPlan = formPlan?.spans?.[spanIdx] || null;

      const isSpanStart = Math.abs(gb - span.globalBeat) < 0.12;
      const isLastBeforeChange = si === stepBeats.length - 1 ||
        spanAtBeat(chart, bar.globalBeat + nextBeat + 0.01).span !== span;

      let nextRootPc = nextBar.spans[0].bassPc;
      if (si + 1 < stepBeats.length) nextRootPc = spanAtBeat(chart, bar.globalBeat + nextBeat + 0.01).span.bassPc;
      else if (bIdx + 1 < chart.bars.length) nextRootPc = chart.bars[bIdx + 1].spans[0].bassPc;

      let chosenMidi;
      if (isSpanStart) {
        chosenMidi = pickNearest(span.bassPc, 31, 49, prevMidi);
        hitThirdThisBar = false;
      } else if (isLastBeforeChange && beat > 0.5) {
        const nextAnchor = pickNearest(nextRootPc, 31, 49, prevMidi);
        if (spPlan?.preserveModalColor) {
          const diatonicPool = (span.scalePcs || [span.rootPc, span.fifthPc].filter((x) => x != null));
          const pc = diatonicPool[Math.floor(barRng() * diatonicPool.length)] ?? span.rootPc;
          chosenMidi = pickNearest(pc, 30, 54, nextAnchor);
        } else if (spPlan?.cadenceKind === 'tritoneSub' && barRng() < 0.85) {
          // Chromatic descent from bII7 into I
          chosenMidi = clamp(nextAnchor + 1, 30, 54);
        } else if ((spPlan?.func === 'secondaryDom' || spPlan?.func === 'cadentialV') && spPlan.leadingTonePc != null && barRng() < 0.88) {
          chosenMidi = pickNearest(spPlan.leadingTonePc, 30, 54, nextAnchor - 1);
        } else if (span.family === 'min' && mod12(span.rootPc - nextRootPc) === 7) {
          const forbiddenPc = mod12(nextRootPc - 1);
          const safePool = (span.scalePcs || [span.thirdPc, span.fifthPc, span.seventhPc].filter((x) => x != null))
            .filter((pc) => pc !== forbiddenPc);
          const preferred = safePool.includes(span.thirdPc) && barRng() < 0.65
            ? span.thirdPc
            : (safePool[Math.floor(barRng() * Math.max(1, safePool.length))] ?? span.rootPc);
          chosenMidi = pickNearest(preferred, 30, 54, nextAnchor);
        } else {
          const dir = barRng() < 0.55 ? -1 : 1;
          chosenMidi = clamp(barRng() < 0.78 ? nextAnchor + dir : pickNearest(mod12(nextRootPc + 7), 31, 52, nextAnchor), 30, 54);
        }
      } else {
        let pc;
        if (span.thirdPc != null && !hitThirdThisBar && (si === 2 || barRng() < 0.68)) {
          pc = span.thirdPc;
        } else {
          const pool = [];
          if (span.thirdPc != null) pool.push(span.thirdPc, span.thirdPc);
          if (span.fifthPc != null) pool.push(span.fifthPc);
          if (span.seventhPc != null) pool.push(span.seventhPc);
          for (const spc of span.scalePcs) pool.push(spc);
          pc = pool[Math.floor(barRng() * pool.length)];
        }
        const bias = prevMidi < 36 ? prevMidi + 4 : prevMidi > 48 ? prevMidi - 4 : prevMidi + (barRng() < 0.5 ? 2 : -2);
        chosenMidi = pickNearest(pc, 30, 54, bias);
        if (chosenMidi === prevMidi && barRng() < 0.75) {
          chosenMidi = pickNearest(span.thirdPc ?? span.fifthPc ?? span.rootPc, 30, 54, prevMidi + 3);
        }
      }
      if (span.thirdPc != null && mod12(chosenMidi) === span.thirdPc) hitThirdThisBar = true;

      const t = clock.mapTime(bar, beat, 'bass');
      const rawDur = (nextBeat - beat) * bar.spb;
      const allowSkip = !isPractice || bar.isPhraseTurn || (bar.secBarIdx % 4 === 3);
      const addSkip = allowSkip && si === stepBeats.length - 1 && !twoFeel && !spPlan?.preserveModalColor && barRng() < 0.22;
      const dur = clamp(addSkip ? rawDur * 0.62 : rawDur * (0.86 + barRng() * 0.08), 0.08, rawDur - 0.015);
      const funcBoost = isSpanStart ? (0.97 + (spPlan?.enter ?? 0.6) * 0.06) : (isLastBeforeChange ? (0.96 + (spPlan?.leave ?? 0.5) * 0.06) : 1.0);
      const vel = clamp(((beat === 0 ? 0.88 : beat === 2 ? 0.83 : 0.75) + (barRng() - 0.5) * 0.08) * eVel * funcBoost, 0.42, 0.96);

      if (t < totalLength - 0.04) {
        events.push({ inst: 'bass', k: 'on', n: chosenMidi, t, v: vel });
        events.push({ inst: 'bass', k: 'off', n: chosenMidi, t: Math.min(totalLength - 0.005, t + dur), t0: t });
      }
      prevMidi = chosenMidi;

      if (addSkip && bar.beatsPerBar >= 3.5) {
        const skipBeat = beat + 0.667;
        const ts = clock.mapTime(bar, skipBeat, 'bass');
        const nextAnchor = pickNearest(nextRootPc, 31, 49, prevMidi);
        let skipMidi = clamp(prevMidi + Math.sign(nextAnchor - prevMidi || 1), 30, 54);
        if (span.family === 'min' && mod12(span.rootPc - nextRootPc) === 7 && mod12(skipMidi) === mod12(nextRootPc - 1)) {
          skipMidi = pickNearest(span.thirdPc ?? span.fifthPc ?? span.rootPc, 30, 54, nextAnchor);
        }
        if (ts < totalLength - 0.06) {
          events.push({ inst: 'bass', k: 'on', n: skipMidi, t: ts, v: clamp(0.48 * dynScaleB * playerBassYield, 0.25, 0.72), art: 'ghost' });
          events.push({ inst: 'bass', k: 'off', n: skipMidi, t: Math.min(totalLength - 0.005, ts + 0.14), t0: ts });
        }
      }
    }
  }
}

/**
 * Resolve abstract bass target ('root', 'third', 'fifth', 'seventh', 'octave', 'approach', 'ghost')
 * respecting 3-chord-window harmonic function & modal-vamp color preservation.
 */
// E1 is the floor of the ordinary four-string part. Move a note up
// an octave at that boundary. Clamping a leading tone changes its pitch.
const bassRoot = pc => 28 + mod12(pc - 28);
function bassNear(root, pc, reach = 6) {
  const distance = mod12(pc - root);
  const below = root + distance - 12;
  return distance > reach && below >= 28 ? below : root + distance;
}

function resolveBassTarget(target, span, nextSpan, rng, spPlan = null) {
  const root = bassRoot(span.bassPc);
  if (target === 'ghost' || target === 'root') return { midi: root, ghost: target === 'ghost' };
  if (target === 'octave') return { midi: root + 12, ghost: false };
  if (target === 'fifth') return { midi: bassNear(root, span.fifthPc ?? span.rootPc + 7, 7), ghost: false };
  if (target === 'third') return { midi: bassNear(root, span.thirdPc ?? span.rootPc), ghost: false };
  if (target === 'seventh') return { midi: bassNear(root, span.seventhPc ?? span.rootPc, 10), ghost: false };

  const next = bassRoot((nextSpan || span).bassPc);
  let pc;
  if (spPlan?.preserveModalColor) {
    const scale = span.scalePcs || [span.rootPc, span.fifthPc].filter(x => x != null);
    pc = scale[Math.floor(rng() * scale.length)] ?? span.rootPc;
  } else if (spPlan?.cadenceKind === 'tritoneSub') pc = next + 1;
  else if ((spPlan?.func === 'secondaryDom' || spPlan?.func === 'cadentialV') && spPlan.leadingTonePc != null) {
    pc = spPlan.leadingTonePc;
  } else pc = next + (rng() < 0.6 ? -1 : 1);
  return { midi: bassNear(next, pc), ghost: false };
}

/**
 * Adapt any 4/4 pocket bar cell cleanly onto compound (6/8, 9/8, 12/8), 3/4 waltz, or odd (5/4, 7/8) meters
 * so NO beat inside a non-4/4 bar is left silently stranded.
 */
function adaptPocketToMeter(pat, bar, style) {
  const bpb = bar.beatsPerBar || 4;
  if (Math.abs(bpb - 4) < 0.05 && !bar.isCompound) return pat;

  const cloned = {
    drums: {
      K: [...(pat.drums.K || [])],
      S: [...(pat.drums.S || [])],
      S_ghost: [...(pat.drums.S_ghost || [])],
      X: [...(pat.drums.X || [])],
      H: [...(pat.drums.H || [])],
      O: [...(pat.drums.O || [])],
      R: [...(pat.drums.R || [])],
    },
    bass: (pat.bass || []).map((x) => ({ ...x })),
    keys: (pat.keys || []).map((x) => ({ ...x })),
    gtr: (pat.gtr || []).map((x) => ({ ...x })),
  };

  if (bar.isCompound) {
    const nBeats = Math.max(2, Math.round(bpb));
    const H = [], S_ghost = [];
    for (let bt = 0; bt < nBeats; bt++) {
      H.push(+bt.toFixed(3), +(bt + 0.333).toFixed(3), +(bt + 0.667).toFixed(3));
      if (bt === 0 || bt === nBeats - 1) S_ghost.push(+(bt + 0.667).toFixed(3));
    }
    const useRim = style === 'bossa' || style === 'reggae';
    cloned.drums.H = H;
    cloned.drums.R = (pat.drums.R?.length || style === 'blues') ? [...H] : [];
    cloned.drums.K = nBeats === 2 ? [0, 0.667] : nBeats === 3 ? [0, 1.667] : [0, 1.667, 2];
    cloned.drums.S = useRim ? [] : (nBeats >= 4 ? [1, 3] : [1]);
    cloned.drums.X = useRim ? (nBeats >= 4 ? [1, 3] : [1]) : [];
    cloned.drums.S_ghost = S_ghost;
    cloned.drums.O = [+(nBeats - 0.333).toFixed(3)];

    cloned.bass = [];
    for (let bt = 0; bt < nBeats; bt++) {
      const target = bt === 0 ? 'root' : bt === nBeats - 1 ? 'fifth' : (bt % 2 === 1 ? 'third' : 'root');
      cloned.bass.push({ b: bt, d: 0.60, t: target, v: bt === 0 ? 0.90 : 0.82 });
      if (bt === 0 || bt === nBeats - 1) {
        cloned.bass.push({ b: +(bt + 0.667).toFixed(3), d: 0.28, t: bt === nBeats - 1 ? 'approach' : 'fifth', v: 0.78 });
      }
    }
    cloned.keys = [];
    cloned.gtr = [];
    if (style === 'blues') {
      // Slow 12/8 / 6/8 blues shuffle: spacious chord anchors + gentle turnaround pickup
      cloned.keys.push({ b: 0, d: 1.5, v: 0.76 });
      if (nBeats >= 3) cloned.keys.push({ b: 2, d: Math.min(1.4, nBeats - 2.2), v: 0.70 });
      if (nBeats >= 4) cloned.keys.push({ b: +(nBeats - 0.333).toFixed(3), d: 0.28, v: 0.62, anticipate: true });
      for (let bt = 0; bt < nBeats; bt += 2) {
        cloned.gtr.push({ b: bt, d: 0.68, v: 0.68, mute: 0.16 });
      }
    } else if (style === 'neosoul') {
      // Lush 6/8 or 12/8 neo-soul / gospel: held harmonic bed + soft late pickup
      cloned.keys.push({ b: 0, d: Math.max(1.2, nBeats - 0.55), v: 0.74, roll: 0.011 });
      if (nBeats >= 3) cloned.keys.push({ b: 1.667, d: 0.85, v: 0.60 });
      cloned.keys.push({ b: +(nBeats - 0.333).toFixed(3), d: 0.28, v: 0.62, anticipate: true });
      cloned.gtr.push({ b: 0, d: 0.9, v: 0.60, mute: 0.18 });
      if (nBeats >= 4) cloned.gtr.push({ b: 2, d: 0.8, v: 0.58, mute: 0.18 });
    } else if (style === 'reggae') {
      for (let bt = 0; bt < nBeats; bt++) {
        cloned.keys.push({ b: +(bt + 0.667).toFixed(3), d: 0.24, v: 0.68 });
        cloned.gtr.push({ b: +(bt + 0.667).toFixed(3), d: 0.22, v: 0.70, mute: 0.35 });
      }
    } else {
      // Balanced rock / funk / bossa compound pocket (2–4 musical hits/bar, never 8 stabs)
      cloned.keys.push({ b: 0, d: Math.min(1.4, nBeats * 0.45), v: 0.74 });
      if (nBeats >= 2) cloned.keys.push({ b: nBeats >= 4 ? 2 : 1, d: 0.85, v: 0.68 });
      if (nBeats >= 4) cloned.keys.push({ b: +(nBeats - 0.333).toFixed(3), d: 0.28, v: 0.64, anticipate: true });
      for (let bt = 0; bt < nBeats; bt++) {
        if (bt === 0 || bt === 2 || nBeats <= 2) {
          cloned.gtr.push({ b: bt, d: 0.58, v: 0.68, mute: 0.14 });
        }
      }
    }
    return cloned;
  }

  if (bpb < 3.95) {
    const keepDrum = (arr) => arr.filter((x) => x < bpb - 0.02);
    cloned.drums.K = keepDrum(cloned.drums.K);
    cloned.drums.S = keepDrum(cloned.drums.S);
    cloned.drums.S_ghost = keepDrum(cloned.drums.S_ghost);
    cloned.drums.X = keepDrum(cloned.drums.X);
    cloned.drums.H = keepDrum(cloned.drums.H);
    cloned.drums.O = keepDrum(cloned.drums.O);
    cloned.drums.R = keepDrum(cloned.drums.R);
    if (!cloned.drums.H.length) cloned.drums.H = Array.from({ length: Math.round(bpb * 2) }, (_, k) => k * 0.5).filter((x) => x < bpb - 0.02);
    if (!cloned.drums.K.length) cloned.drums.K = [0];
    if (!cloned.drums.S.length && !cloned.drums.X.length) {
      if (style === 'bossa' || style === 'reggae') cloned.drums.X = bpb >= 2.8 ? [1, 2] : [1];
      else cloned.drums.S = bpb >= 2.8 ? [1, 2] : [1];
    }
    cloned.bass = cloned.bass.filter((x) => x.b < bpb - 0.02);
    if (cloned.bass.length < 2) {
      cloned.bass = [
        { b: 0, d: 0.85, t: 'root', v: 0.90 },
        ...(bpb >= 2.5 ? [{ b: 1, d: 0.65, t: 'fifth', v: 0.80 }, { b: 2, d: 0.65, t: 'approach', v: 0.78 }] : [{ b: 1, d: 0.70, t: 'approach', v: 0.80 }]),
      ];
    }
    cloned.keys = cloned.keys.filter((x) => x.b < bpb - 0.02);
    if (!cloned.keys.length) cloned.keys = [{ b: 0, d: Math.min(1.5, bpb - 0.2), v: 0.72 }, ...(bpb >= 2.5 ? [{ b: 1.5, d: 0.8, v: 0.66 }] : [])];
    cloned.gtr = cloned.gtr.filter((x) => x.b < bpb - 0.02);
    return cloned;
  }

  const nBeats = Math.round(bpb);
  for (let extraBt = 4; extraBt < nBeats; extraBt++) {
    const srcBt = (extraBt - 4) % 4;
    const inSrc = (v) => v >= srcBt - 1e-4 && v < srcBt + 1 - 1e-4;
    const shift = 4 * (1 + Math.floor((extraBt - 4) / 4));
    const pushShifted = (arr) => {
      const additions = [];
      for (const v of arr) {
        if (v < 4 && inSrc(v) && v + shift < bpb - 0.02) additions.push(+(v + shift).toFixed(3));
      }
      arr.push(...additions);
    };
    pushShifted(cloned.drums.H);
    pushShifted(cloned.drums.R);
    pushShifted(cloned.drums.S_ghost);
    if (srcBt === 0 || extraBt === 4) cloned.drums.K.push(extraBt);
    if (extraBt === nBeats - 1 && !cloned.drums.S.some((x) => x >= 4)) {
      if (style === 'bossa' || style === 'reggae') cloned.drums.X.push(extraBt);
      else cloned.drums.S.push(extraBt);
    }
    if (!cloned.drums.H.some((h) => Math.abs(h - extraBt) < 0.1)) cloned.drums.H.push(extraBt);

    let addedBass = 0;
    for (const bs of cloned.bass.slice()) {
      if (bs.b < 4 && inSrc(bs.b) && bs.b + shift < bpb - 0.02) {
        cloned.bass.push({ ...bs, b: +(bs.b + shift).toFixed(3) });
        addedBass++;
      }
    }
    if (!addedBass) cloned.bass.push({ b: extraBt, d: 0.72, t: extraBt === nBeats - 1 ? 'approach' : 'fifth', v: 0.82 });

    let addedKeys = 0;
    for (const ks of cloned.keys.slice()) {
      if (ks.b < 4 && inSrc(ks.b) && ks.b + shift < bpb - 0.02) {
        cloned.keys.push({ ...ks, b: +(ks.b + shift).toFixed(3) });
        addedKeys++;
      }
    }
    if (!addedKeys && extraBt === 4) cloned.keys.push({ b: 4, d: 0.75, v: 0.68 });

    for (const gs of cloned.gtr.slice()) {
      if (gs.b < 4 && inSrc(gs.b) && gs.b + shift < bpb - 0.02) {
        cloned.gtr.push({ ...gs, b: +(gs.b + shift).toFixed(3) });
      }
    }
  }
  return cloned;
}

/**
 * Compute busy-beat ratio across a bar causally from the half-beat budget.
 */
function barBusyRatio(budget, bar) {
  if (!budget?.hasPlayer) return 0;
  let busy = 0;
  let count = 0;
  for (let bt = 0; bt < bar.beatsPerBar - 0.01; bt += 0.5) {
    count++;
    if (budget.slotAt(bar.globalBeat + bt).playerBusy) busy++;
  }
  return count ? busy / count : 0;
}

/**
 * Compile Jazz, Blues, Bossa, Rock, Reggae, Funk, or Neo-Soul canonical charts via VocabEngine v2!
 * Features:
 * - Drum-locked ensemble clock (anchors bass, keys, guitar tightly to rendered/authored drum hits)
 * - K=12 beam-search open polyphonic voicing & counterpoint solver with strict zero-future-leakage causality
 * - Causal rhythm-section micro-conversation (fill-bar breathing room, guitar/keys anti-collision, lv touch shading)
 */
export function arrangeVocab(chart, opts = {}) {
  const seed = opts.seed ?? 1;
  const style = opts.style || chart.style || 'jazz';
  const rawStyle = String(opts.rawStyle || chart.rawStyle || style).toLowerCase();
  const playerEvents = opts.playerEvents || [];
  const preserveDrumBars = opts.preserveDrumBars instanceof Set ? opts.preserveDrumBars : null;
  const externalDrumEvents = Array.isArray(opts.externalDrumEvents) ? opts.externalDrumEvents : [];
  const formPlan = analyzeHarmonicArc(chart, { practiceSteady: !!opts.practiceSteady });
  const events = [];
  const totalLen = chart.totalSeconds;
  const result = {
    events, bars: chart.bars.length,
    barSec: chart.bars[0]?.beatsPerBar * chart.bars[0]?.spb || 2,
    stepSec: (chart.bars[0]?.spb || 0.5) / 4,
    length: totalLen, marks: [], formPlan: formPlan.summary,
  };
  // When the score already supplies the whole band, only the harmonic
  // analysis is needed. Don't compose and discard a second performance.
  if (opts.includeGuitar === false && opts.includeKeys === false &&
      chart.bars.every(b => b.writtenPocket && preserveDrumBars?.has(b.barIdx))) return result;

  const pocketClock = createPocketClock(style, seed, rawStyle);
  const rng = mulberry32(mixSeed(seed, 'vocab:' + style));
  const liveAdapt = opts.liveAdapt || null;
  const bassMuted = !!opts.bassMuted;
  const spaceOpt = [0, 1, 2].includes(opts.space) ? opts.space : 1;
  const variationOpt = [0, 1, 2].includes(opts.variation) ? opts.variation : 1;
  const drumKeepProb = variationOpt === 0 ? 0.90 : variationOpt === 2 ? 0.45 : 0.72;
  const pocketKeepProb = variationOpt === 0 ? 0.88 : variationOpt === 2 ? 0.30 : 0.50;
  const suppressKeysWindows = Array.isArray(opts.suppressKeysTurnWindows) ? opts.suppressKeysTurnWindows : [];
  const inSuppressKeys = (t) => suppressKeysWindows.length > 0 && suppressKeysWindows.some(([a, b]) => t >= a - 0.02 && t < b - 0.02);
  const baseBudget = buildBeatRegisterBudget(chart, playerEvents);
  const barAtGlobalBeat = (gb) => {
    for (let i = chart.bars.length - 1; i >= 0; i--) {
      if (gb >= chart.bars[i].globalBeat - 1e-4) return chart.bars[i];
    }
    return chart.bars[0] || null;
  };
  const budget = (liveAdapt?.active || liveAdapt?.playerPlaysBass || bassMuted)
    ? {
        ...baseBudget,
        hasPlayer: baseBudget.hasPlayer || !!liveAdapt?.active,
        slotAt(gb) {
          const s = baseBudget.slotAt(gb);
          const b = barAtGlobalBeat(gb);
          const ba = b ? liveAdapt?.barAdapt?.[b.barIdx] : null;
          if (!ba && !liveAdapt?.playerPlaysBass && !bassMuted) return s;
          return {
            ...s,
            playerDense: !!(s.playerDense || ba?.dense),
            playerBusy: !!(s.playerBusy || ba?.busy),
            reinforceHarmony: !!(s.reinforceHarmony || ba?.reinforceHarmony || liveAdapt?.playerPlaysBass || bassMuted),
          };
        },
      }
    : baseBudget;
  const playerBars = analyzePlayerProfile(chart, playerEvents);
  const playKeys = opts.includeKeys !== false;
  const { chosen: voicingPath, candsPerSpan } = playKeys ? solveOpenVoicingPath(
    chart,
    style,
    mulberry32(mixSeed(seed, 'voicing')),
    formPlan,
    budget,
  ) : {};

  const drumEvents = [];

  if (style === 'jazz') {
    const bank = getJazzCompBank();
    const drumBank = JAZZ_DRUM_CELLS;
    const baseDrum = drumBank[Math.floor(rng() * drumBank.length)];

    // PASS 1: Emit Jazz Drums first (strictly causal bar-by-bar) so Bass & Keys lock to the drummer!
    for (let barIdx = 0; barIdx < chart.bars.length; barIdx++) {
      if (preserveDrumBars?.has(barIdx)) continue;
      const bar = chart.bars[barIdx];
      const dRng = mulberry32(mixSeed(seed, 'jazz-dr:' + barIdx));
      const energy = clamp(bar.energy ?? 3, 1, 5);
      const dynScaleJ = liveAdapt?.barAdapt?.[barIdx]?.dynVelScale ?? 1;
      const eVel = (0.74 + energy * 0.065) * dynScaleJ;

      const dCell = dRng() < drumKeepProb ? baseDrum : drumBank[Math.floor(dRng() * drumBank.length)];
      const isWaltz34 = Math.round(bar.beatsPerBar) === 3;
      const rideList = isWaltz34
        ? [
            { beat: 0, p: 'R', v: 0.82 },
            { beat: 1, p: 'R', v: 0.76 },
            { beat: 1.667, p: 'R', v: 0.60 },
            { beat: 2, p: 'R', v: 0.78 },
            { beat: 2.667, p: 'R', v: 0.60 },
          ]
        : dCell.ride.slice();
      if (!isWaltz34 && bar.beatsPerBar > 4.05) {
        for (let bt = 4; bt < Math.round(bar.beatsPerBar); bt++) {
          rideList.push({ beat: bt, p: 'R', v: 0.78 });
          if (bt + 0.667 < bar.beatsPerBar - 0.05) rideList.push({ beat: +(bt + 0.667).toFixed(3), p: 'R', v: 0.60 });
        }
      }
      for (const rHit of rideList) {
        if (rHit.beat >= bar.beatsPerBar - 0.05) continue;
        if (energy <= 1.65 && Math.abs(rHit.beat - Math.round(rHit.beat)) > 0.1) continue;
        drumEvents.push({
          inst: 'drums', k: 'hit', p: rHit.p,
          t: pocketClock.mapTime(bar, rHit.beat, 'drums', { piece: rHit.p }),
          v: clamp((rHit.v + (dRng() - 0.5) * 0.06) * eVel, 0.30, 0.94),
        });
      }
      for (let bt = 0; bt < bar.beatsPerBar; bt++) {
        // In 3/4 jazz waltz, hi-hat pedal plays beats 2 & 3 (indices 1 & 2); in 4/4, beats 2 & 4
        const isPedalBeat = isWaltz34 ? (bt === 1 || bt === 2) : (bt % 2 === 1);
        if (isPedalBeat) {
          drumEvents.push({ inst: 'drums', k: 'hit', p: 'P', t: pocketClock.mapTime(bar, bt, 'drums', { piece: 'P' }), v: clamp(0.62 * eVel, 0.32, 0.85) });
        }
        drumEvents.push({ inst: 'drums', k: 'hit', p: 'K', t: pocketClock.mapTime(bar, bt, 'drums', { piece: 'K', ghost: true }), v: clamp((0.25 + (bt === 0 ? 0.06 : 0)) * eVel, 0.18, 0.45) });
      }

      const chatter = dCell.snareChatter[Math.floor(dRng() * dCell.snareChatter.length)] || [];
      const busyRatio = barBusyRatio(budget, bar);
      if (energy >= 2 && busyRatio < 0.6) {
        for (const ch of chatter) {
          if (ch.beat >= bar.beatsPerBar - 0.05) continue;
          if (budget.hasPlayer && budget.slotAt(bar.globalBeat + ch.beat).playerBusy) continue;
          drumEvents.push({
            inst: 'drums', k: 'hit', p: ch.p,
            t: pocketClock.mapTime(bar, ch.beat, 'drums', { piece: ch.p, ghost: ch.ghost }),
            v: clamp((ch.v + (dRng() - 0.5) * 0.06) * eVel, 0.16, 0.78),
          });
        }
      }

      if (bar.secBarIdx === 0 && (bar.barIdx > 0 || energy >= 5)) {
        drumEvents.push({ inst: 'drums', k: 'hit', p: 'C', t: pocketClock.mapTime(bar, 0, 'drums', { piece: 'C' }), v: clamp(0.68 * eVel, 0.40, 0.90) });
      }
      const allowTurnPickup = !formPlan.practiceSteady || bar.secBarIdx === bar.secBarCount - 1;
      const barAdaptJ = liveAdapt?.barAdapt?.[barIdx] || null;
      if (energy >= 2 && allowTurnPickup && bar.secBarIdx === bar.secBarCount - 1 && !barAdaptJ?.quietDrumCue && !(budget.hasPlayer && budget.slotAt(bar.globalBeat + bar.beatsPerBar - 0.5).playerDense)) {
        drumEvents.push({ inst: 'drums', k: 'hit', p: 'S', t: pocketClock.mapTime(bar, bar.beatsPerBar - 0.333, 'drums', { piece: 'S' }), v: clamp(0.58 * eVel, 0.35, 0.85) });
      }
    }

    const clock = createDrumLockedClock(chart, [...drumEvents, ...externalDrumEvents], style, seed, rawStyle);
    for (const de of drumEvents) events.push(de);

    // PASS 2: Drum-locked walking bass
    generateJazzWalkingBass(chart, seed, clock, totalLen, events, formPlan, liveAdapt, bassMuted);

    // PASS 3: Drum-locked open polyphonic Keys comping & conversation across 2-bar phrases
    for (let b = 0; playKeys && b < chart.bars.length; b += 2) {
      const chunkRng = mulberry32(mixSeed(seed, 'jazz-chunk:' + b));
      const barA = chart.bars[b];
      const barB = chart.bars[b + 1] || null;
      const isTurn = barA.isPhraseTurn || barB?.isPhraseTurn;
      const avgEnergy = ((barA.energy ?? 3) + (barB?.energy ?? barA.energy ?? 3)) * 0.5;

      const wantTier = avgEnergy <= 1.5 ? 'sparse'
        : isTurn ? 'turnaround'
        : (avgEnergy >= 4.2 ? 'active' : (chunkRng() < 0.7 ? 'conversational' : 'active'));
      let pool = bank.filter((c) => c.density === wantTier);
      if (!pool.length) pool = bank;
      const cell = pool[Math.floor(chunkRng() * pool.length)];

      for (let subBar = 0; subBar < 2; subBar++) {
        const barIdx = b + subBar;
        const bar = chart.bars[barIdx];
        if (!bar) break;
        const barRng = mulberry32(mixSeed(seed, 'jazz-bar:' + barIdx));
        const barPlan = formPlan.bars[barIdx];
        const energy = clamp(bar.energy ?? 3, 1, 5);
        const barAdaptK = liveAdapt?.barAdapt?.[barIdx] || null;
        const dynScaleK = barAdaptK?.dynVelScale ?? 1;
        const eVel = (0.74 + energy * 0.065) * dynScaleK;
        let compHits = (cell.bars[subBar % cell.bars.length] || []).map((h) => ({ ...h }));

        if (bar.beatsPerBar > 4.05 && !compHits.some((h) => h.beat >= 4)) {
          if (bar.beatsPerBar >= 4.8 && barRng() < 0.75) {
            compHits.push({ beat: 4.0, dur: 0.65, vel: 0.64 });
          }
        }
        if ((energy <= 1.65 || spaceOpt === 2) && compHits.length > 1) {
          compHits = compHits.slice(0, energy <= 1.65 ? 1 : Math.max(1, Math.ceil(compHits.length * 0.6)));
        }
        // Phase 25: Echo caught off-beat syncopated accent from previous bar
        if (barAdaptK?.caughtAccentBeat != null && !barAdaptK.dense && !formPlan.practiceSteady) {
          const ab = barAdaptK.caughtAccentBeat;
          if (ab < bar.beatsPerBar - 0.12 && !compHits.some((h) => Math.abs(h.beat - ab) < 0.35)) {
            compHits.push({ beat: ab, dur: 0.48, vel: 0.78, caughtAccent: true });
            compHits.sort((x, y) => x.beat - y.beat);
          }
        }

        if (bar.spans.length >= 2) {
          for (const sp of bar.spans) {
            if (!compHits.some((h) => Math.abs(h.beat - sp.beatInBar) < 0.35)) {
              compHits.push({ beat: sp.beatInBar, dur: Math.max(0.28, sp.durBeats * 0.75), vel: 0.65 });
            }
          }
          compHits.sort((x, y) => x.beat - y.beat);
        }

        // Beat-level conversational gap answers when player leaves breathing space after a phrase!
        if (budget.hasPlayer && energy >= 2 && !formPlan.practiceSteady) {
          const candidates = [1.5, 2.0, 2.5, 3.0, 3.5].filter((bt) => bt < bar.beatsPerBar - 0.35);
          let added = 0;
          for (const bt of candidates) {
            if (added >= 1) break;
            const slot = budget.slotAt(bar.globalBeat + bt);
            if (slot.isGapAfterPlayer && !compHits.some((h) => Math.abs(h.beat - bt) < 0.58)) {
              compHits.push({ beat: bt, dur: 0.42, vel: 0.74, gapAnswer: true });
              added++;
              const nextBt = +(bt + 0.667).toFixed(3);
              if (nextBt < bar.beatsPerBar - 0.25 && !compHits.some((h) => Math.abs(h.beat - nextBt) < 0.42)) {
                const nearBarEnd = nextBt >= bar.beatsPerBar - 0.9;
                compHits.push({
                  beat: nextBt,
                  dur: 0.66,
                  vel: 0.72,
                  anticipate: nearBarEnd && !barPlan?.isModalVamp,
                  gapAnswer: true,
                });
                added++;
              }
            }
          }
          compHits.sort((x, y) => x.beat - y.beat);
        }

        for (let hi = 0; hi < compHits.length; hi++) {
          const hit = compHits[hi];
          if (hit.beat >= bar.beatsPerBar - 0.05) continue;
          const gb = bar.globalBeat + hit.beat;
          const slot = budget.hasPlayer ? budget.slotAt(gb) : null;
          const isNewSpanHit = bar.spans.some((sp) => Math.abs(sp.beatInBar - hit.beat) < 0.15);

          if (slot && !hit.gapAnswer && !slot.reinforceHarmony) {
            if (slot.playerDense && hi > 0 && !isNewSpanHit) continue;
            if (slot.playerBusy && hi > 0 && (slot.playerActiveCount > 0 || barRng() < 0.72) && !isNewSpanHit) continue;
          }

          const lookupBeat = hit.anticipate ? bar.globalBeat + bar.beatsPerBar + 0.05 : gb + 0.01;
          const { idx: spanIdx, span } = spanAtBeat(chart, Math.min(chart.totalBeats - 0.01, lookupBeat));
          const spPlan = formPlan.spans[spanIdx] || null;
          const voicing = adaptOpenVoicingForBeat(
            voicingPath[spanIdx],
            candsPerSpan[spanIdx],
            span,
            slot,
            style,
            !!hit.gapAnswer || !!slot?.isGapAfterPlayer,
            spPlan,
          );
          const t = clock.mapTime(bar, hit.beat, 'keys');
          if (inSuppressKeys(t) && !(slot?.reinforceHarmony && hit.beat < 0.15)) continue;
          const jit = mulberry32(mixSeed(seed, `kj:${barIdx}:${hi}`))() - 0.5;
          const busyScale = slot?.playerDense ? 0.72 : (slot?.playerBusy ? 0.82 : 1.0);
          const funcScale = hit.anticipate ? (0.98 + (spPlan?.leave ?? 0.5) * 0.06) : 1.0;
          const vel = clamp(hit.vel * busyScale * eVel * funcScale + jit * 0.06, 0.30, 0.92);
          const nextHitBeat = hi + 1 < compHits.length ? compHits[hi + 1].beat : bar.beatsPerBar - 0.02;
          const durSec = clamp(Math.min(hit.dur, Math.max(0.22, nextHitBeat - hit.beat - 0.06)) * bar.spb, 0.075, totalLen - t - 0.01);
          emitKeyboardVoicing(events, voicing, { t, durSec, vel, totalLen, roll: 0.0055, style, softTies: hi === 0 && barIdx > 0 });
        }
      }
    }
  } else {
    const POCKET_BANKS = {
      funk: FUNK_POCKETS,
      neosoul: NEOSOUL_POCKETS,
      blues: BLUES_POCKETS,
      bossa: BOSSA_POCKETS,
      rock: ROCK_POCKETS,
      reggae: REGGAE_POCKETS,
    };
    const pocketBank = POCKET_BANKS[style] || ROCK_POCKETS;
    const subMatch = pocketBank.filter((c) => Array.isArray(c.substyles) && c.substyles.some((s) => rawStyle.includes(s)));
    const basePocket = subMatch.length ? subMatch[Math.floor(rng() * subMatch.length)] : pocketBank[Math.floor(rng() * pocketBank.length)];
    // Pop has just one style match. Keep the opening recognisable, then
    // vary the rhythm section together on successive two-bar answers.
    const popLoop = rawStyle === 'pop' && opts.responsePass != null && !opts.practiceSteady;
    const replies = popLoop ? pocketBank.filter(cell=>cell!==basePocket) : [];
    const gtrHand = new GuitarHandPlanner({ initialFret: style === 'reggae' ? 7 : 5 });

    // Pre-select pocket cell & meter-adapted pattern per bar (strictly chart/seed deterministic)
    const barPats = new Array(chart.bars.length);
    for (let b = 0; b < chart.bars.length; b += 2) {
      const chunkRng = mulberry32(mixSeed(seed, `np:${style}:${b}`));
      let cell = (b === 0 || chunkRng() < pocketKeepProb) ? basePocket : pocketBank[Math.floor(chunkRng() * pocketBank.length)];
      if (replies.length) {
        const pass=opts.responsePass, pair=b/2;
        const change=variationOpt===2 ? (pass+pair)%3!==0 :
          variationOpt===1 && (pair%2===1 ? pass%3!==0 : pass%4===2);
        cell=change ? replies[(pass+pair)%replies.length] : basePocket;
      }
      for (let subBar = 0; subBar < 2; subBar++) {
        const barIdx = b + subBar;
        const bar = chart.bars[barIdx];
        if (!bar) break;
        barPats[barIdx] = adaptPocketToMeter(cell.bars[subBar % cell.bars.length], bar, style);
      }
    }

    // PASS 1: Drums first (skipping bars with authored sec.beat patterns)
    for (let barIdx = 0; barIdx < chart.bars.length; barIdx++) {
      if (preserveDrumBars?.has(barIdx)) continue;
      const bar = chart.bars[barIdx];
      const pat = barPats[barIdx];
      const barRng = mulberry32(mixSeed(seed, `npdr:${style}:${barIdx}`));
      const busyRatio = barBusyRatio(budget, bar);
      const energy = clamp(bar.energy ?? 3, 1, 5);
      const dynScaleD = liveAdapt?.barAdapt?.[barIdx]?.dynVelScale ?? 1;
      const eVel = (0.72 + energy * 0.07) * dynScaleD;

      for (const kBeat of pat.drums.K) {
        if (kBeat >= bar.beatsPerBar - 0.02) continue;
        if (energy <= 1.65 && kBeat > 0.1 && Math.abs(kBeat - 2) > 0.15) continue;
        drumEvents.push({
          inst: 'drums', k: 'hit', p: 'K',
          t: pocketClock.mapTime(bar, kBeat, 'drums', { piece: 'K' }),
          v: clamp((kBeat === 0 ? 0.92 : 0.84) * eVel, 0.40, 0.98),
        });
      }
      for (const sBeat of pat.drums.S) {
        if (sBeat >= bar.beatsPerBar - 0.02) continue;
        const snPiece = (energy <= 1.65 && !pat.drums.X?.length) ? 'X' : 'S';
        drumEvents.push({
          inst: 'drums', k: 'hit', p: snPiece,
          t: pocketClock.mapTime(bar, sBeat, 'drums', { piece: snPiece }),
          v: clamp((0.86 + (barRng() - 0.5) * 0.05) * eVel, 0.36, 0.96),
        });
      }
      for (const xBeat of (pat.drums.X || [])) {
        if (xBeat >= bar.beatsPerBar - 0.02) continue;
        drumEvents.push({
          inst: 'drums', k: 'hit', p: 'X',
          t: pocketClock.mapTime(bar, xBeat, 'drums', { piece: 'X' }),
          v: clamp((0.74 + (barRng() - 0.5) * 0.05) * eVel, 0.32, 0.92),
        });
      }
      if (energy >= 2 && busyRatio < 0.65) {
        for (const sgBeat of (pat.drums.S_ghost || [])) {
          if (sgBeat >= bar.beatsPerBar - 0.02) continue;
          if (budget.hasPlayer && budget.slotAt(bar.globalBeat + sgBeat).playerBusy) continue;
          if (barRng() < (energy <= 2.35 ? 0.55 : 0.25)) continue;
          drumEvents.push({
            inst: 'drums', k: 'hit', p: 'S',
            t: pocketClock.mapTime(bar, sgBeat, 'drums', { piece: 'S', ghost: true }),
            v: clamp((0.20 + barRng() * 0.12) * eVel, 0.14, 0.42),
          });
        }
      }
      // A single timekeeping hand moves to the ride for the lift. An
      // opened hat replaces a closed stroke at the same subdivision.
      const open = energy >= 2 ? pat.drums.O : null;
      const opening = b => open?.some(o => Math.abs(o - b) < .03);
      const ride = pat.drums.R;
      const lift = !ride?.length && energy >= 4 && style !== 'bossa' && style !== 'reggae';
      for (const hBeat of pat.drums.H) {
        if (opening(hBeat) || ride?.some(r => Math.abs(r - hBeat) < .03)) continue;
        if (hBeat >= bar.beatsPerBar - 0.02) continue;
        const down = Math.abs(hBeat - Math.round(hBeat)) < 0.05;
        if (energy <= 1.65 && !down) continue;
        drumEvents.push({
          inst: 'drums', k: 'hit', p: lift ? 'R' : 'H',
          t: pocketClock.mapTime(bar, hBeat, 'drums', { piece: lift ? 'R' : 'H' }),
          v: clamp(((down ? 0.68 : 0.44) + (barRng() - 0.5) * 0.05) * eVel, 0.24, 0.88),
        });
      }
      for (const rBeat of ride || []) {
        if (opening(rBeat)) continue;
        if (rBeat >= bar.beatsPerBar - 0.02) continue;
        const down = Math.abs(rBeat - Math.round(rBeat)) < 0.05;
        if (energy <= 1.65 && !down) continue;
        drumEvents.push({
          inst: 'drums', k: 'hit', p: 'R',
          t: pocketClock.mapTime(bar, rBeat, 'drums', { piece: 'R' }),
          v: clamp((down ? 0.66 : 0.50) * eVel, 0.28, 0.90),
        });
      }
      if (energy >= 2) {
        for (const oBeat of (open || [])) {
          if (oBeat >= bar.beatsPerBar - 0.02) continue;
          drumEvents.push({
            inst: 'drums', k: 'hit', p: 'O',
            t: pocketClock.mapTime(bar, oBeat, 'drums', { piece: 'O' }),
            v: clamp(0.58 * eVel, 0.30, 0.86),
          });
        }
      }
      if ((bar.secBarIdx === 0 && (bar.barIdx > 0 || energy >= 5)) || (energy >= 5 && bar.secBarIdx % 4 === 0 && bar.barIdx > 0)) {
        drumEvents.push({
          inst: 'drums', k: 'hit', p: 'C',
          t: pocketClock.mapTime(bar, 0, 'drums', { piece: 'C' }),
          v: clamp(0.72 * eVel, 0.42, 0.94),
        });
      }
      const allowSectionFill = !formPlan.practiceSteady || bar.barIdx === chart.bars.length - 1;
      const barAdaptD = liveAdapt?.barAdapt?.[barIdx] || null;
      if (energy >= 2 && allowSectionFill && !barAdaptD?.quietDrumCue && bar.secBarIdx === bar.secBarCount - 1) {
        drumEvents.push({
          inst: 'drums', k: 'hit', p: style === 'bossa' ? 'X' : 'S',
          t: pocketClock.mapTime(bar, bar.beatsPerBar - 0.5, 'drums', { piece: style === 'bossa' ? 'X' : 'S' }),
          v: clamp(0.64 * eVel, 0.36, 0.90),
        });
        drumEvents.push({
          inst: 'drums', k: 'hit', p: style === 'bossa' ? 'X' : 'T',
          t: pocketClock.mapTime(bar, bar.beatsPerBar - 0.25, 'drums', { piece: style === 'bossa' ? 'X' : 'T' }),
          v: clamp(0.68 * eVel, 0.38, 0.92),
        });
      }
    }

    const clock = createDrumLockedClock(chart, [...drumEvents, ...externalDrumEvents], style, seed, rawStyle);
    for (const de of drumEvents) events.push(de);

    // PASS 2: Drum-locked Bass, Keys, and Guitar with causal micro-conversation
    const bothHarm = opts.includeGuitar !== false && opts.includeKeys !== false;
    for (let barIdx = 0; barIdx < chart.bars.length; barIdx++) {
      const bar = chart.bars[barIdx];
      const pat = barPats[barIdx];
      const barRng = mulberry32(mixSeed(seed, `npbar:${style}:${barIdx}`));
      const pBar = playerBars[barIdx];
      const energy = clamp(bar.energy ?? 3, 1, 5);
      const dynScaleD = liveAdapt?.barAdapt?.[barIdx]?.dynVelScale ?? 1;
      const eVel = (0.72 + energy * 0.07) * dynScaleD;
      const isFillBar = energy >= 2 && (!formPlan.practiceSteady || bar.barIdx === chart.bars.length - 1) && bar.secBarIdx === bar.secBarCount - 1;

      // 2a. Bass (drum-locked to actual kick grid + harmonic function accenting + live yield)
      const playerBassYieldNP = (liveAdapt?.playerPlaysBass && !bassMuted) ? 0.65 : 1.0;
      let bassHits = energy <= 1.65
        ? pat.bass.filter((bs, bi) => bi === 0 || bs.b === 0 || Math.abs(bs.b - 2) < 0.08).slice(0, 3)
        : pat.bass;
      // Split chords are structural. Give the bass the new root or
      // inversion even when a stock cell rests or ghosts at the change.
      if (!bar.writtenPocket && bar.spans.length > 1) {
        bassHits = bassHits.filter(h => !bar.spans.some(sp => Math.abs(sp.beatInBar - h.b) < .08));
        for (const sp of bar.spans) {
          bassHits.push({ b: sp.beatInBar, d: Math.min(.75, sp.durBeats * .8), t: 'root', v: .84 });
        }
        bassHits.sort((a, b) => a.b - b.b);
      }
      for (let hit = 0; !bar.writtenPocket && hit < bassHits.length; hit++) {
        const bs = bassHits[hit];
        if (bs.b >= bar.beatsPerBar - 0.02) continue;
        const gb = bar.globalBeat + bs.b;
        const { idx: si, span } = spanAtBeat(chart, gb + 0.01);
        const spPlan = formPlan.spans[si] || null;
        const nextSpan = chart.spans[(si + 1) % chart.spans.length];
        const lock = clock.hasKickAt(barIdx, bs.b) || (!preserveDrumBars?.has(barIdx) &&
          pat.drums.K.some((kb) => Math.abs(kb - bs.b) < 0.08));
        const { midi, ghost } = resolveBassTarget(bs.t, span, nextSpan, barRng, spPlan);
        const t = clock.mapTime(bar, bs.b, 'bass', { lock });
        const next = bar.tStart + (bassHits[hit + 1]?.b ?? bar.beatsPerBar) * bar.spb;
        const end = Math.min(next, span.tEnd ?? bar.tEnd ?? totalLen, totalLen);
        const dur = Math.min((energy <= 1.65 ? Math.max(bs.d, .85) : bs.d) * bar.spb,
          Math.max(.035, end - t - .025));
        const fBoost = bs.b < 0.1 ? (0.97 + (spPlan?.enter ?? 0.6) * 0.06) : 1.0;
        if (t < totalLen - 0.05) {
          events.push({
            inst: 'bass', k: 'on', n: midi, t,
            v: clamp(bs.v * eVel * fBoost * playerBassYieldNP, 0.28, 0.98),
            ...(ghost ? { art: 'ghost' } : null),
          });
          events.push({ inst: 'bass', k: 'off', n: midi, t: Math.min(totalLen - 0.005, t + dur), t0: t });
        }
      }

      // 2b. Keys (Beam-search open voicings + fill-bar breathing room + syncopation catching + span clipping)
      let keyHits = (energy <= 1.65
        ? pat.keys.filter((ks, ki) => ki === 0 || ks.b < 0.1 || Math.abs(ks.b - 2) < 0.15)
        : pat.keys).slice();
      if (spaceOpt === 2 && keyHits.length > 2) {
        keyHits = keyHits.filter((ks, ki) => ki === 0 || ks.b < 0.15 || ki % 2 === 0);
      }
      const barAdaptNP = liveAdapt?.barAdapt?.[barIdx] || null;
      if (barAdaptNP?.caughtAccentBeat != null && !barAdaptNP.dense && !formPlan.practiceSteady) {
        const ab = barAdaptNP.caughtAccentBeat;
        if (ab >= 0 && ab < bar.beatsPerBar - 0.12) {
          // A sixteenth away is a different accent. Move a nearby stock
          // reply onto the player's beat instead of losing it or flamming.
          keyHits = keyHits.filter(h => Math.abs(h.b - ab) >= .35);
          keyHits.push({ b: ab, d: style === 'funk' ? .23 : .42, v: .78, caughtAccent: true });
        }
      }
      if (bar.spans.length >= 2) {
        for (const sp of bar.spans) {
          // In funk the bass states the change. Only add a short piano
          // pickup if neither hand already voices this split chord.
          if (style === 'funk' && !bassMuted && !bar.mute?.bass && !bar.writtenPocket) {
            const inside = h => h.b >= sp.beatInBar && h.b < sp.beatInBar + sp.durBeats;
            if (keyHits.some(inside) || (opts.includeGuitar !== false && !bar.mute?.gtr &&
                pat.gtr?.some(h => inside(h) && !(h.mute > .5)))) continue;
            const b = sp.beatInBar + Math.min(.5, sp.durBeats * .5);
            keyHits.push({ b, d: .22, v: .64 });
          } else if (!keyHits.some((h) => Math.abs(h.b - sp.beatInBar) < 0.35)) {
            keyHits.push({ b: sp.beatInBar, d: Math.max(0.28, sp.durBeats * 0.72), v: 0.68 });
          }
        }
      }
      keyHits.sort((x, y) => x.b - y.b);
      const emittedKeyBeats = [];
      for (let ki = 0; playKeys && ki < keyHits.length; ki++) {
        const ks = keyHits[ki];
        if (ks.b >= bar.beatsPerBar - 0.02) continue;
        // Fill-bar breathing room: step aside for the drummer's turnaround fill unless anticipating next chord
        if (isFillBar && ks.b >= bar.beatsPerBar - 0.60 && !ks.anticipate && bar.spans.length === 1) continue;
        const gb = bar.globalBeat + ks.b;
        const slot = budget.hasPlayer ? budget.slotAt(gb) : null;
        const isNewSpanHit = bar.spans.some((sp) => Math.abs(sp.beatInBar - ks.b) < 0.15);
        if (slot && !slot.reinforceHarmony && !ks.caughtAccent && (slot.playerDense || slot.playerBusy) && ki > 0 && ks.b > 0.25 && !isNewSpanHit) continue;

        const lookupBeat = ks.anticipate ? bar.globalBeat + bar.beatsPerBar + 0.05 : gb + 0.01;
        const { idx: spanIdx, span } = spanAtBeat(chart, Math.min(chart.totalBeats - 0.01, lookupBeat));
        const spPlan = formPlan.spans[spanIdx] || null;
        const voicing = adaptOpenVoicingForBeat(
          voicingPath[spanIdx],
          candsPerSpan[spanIdx],
          span,
          slot,
          style,
          !!slot?.isGapAfterPlayer,
          spPlan,
        );
        const t = clock.mapTime(bar, ks.b, 'keys');
        if (inSuppressKeys(t) && !(slot?.reinforceHarmony && ks.b < 0.15)) continue;
        const jit = mulberry32(mixSeed(seed, `npkj:${style}:${barIdx}:${ki}`))() - 0.5;
        const pScale = slot ? (slot.playerDense ? 0.72 : (slot.playerBusy ? 0.78 : 1.0)) : (pBar.density > 0.45 ? 0.85 : 1.0);
        const vel = clamp((ks.v * pScale + jit * 0.05) * eVel, 0.30, 0.92);
        const nextHitBeat = ki + 1 < keyHits.length ? keyHits[ki + 1].beat ?? keyHits[ki + 1].b : bar.beatsPerBar;
        const spanEndBeat = ks.anticipate ? bar.beatsPerBar : Math.min(bar.beatsPerBar, (span.beatInBar ?? 0) + (span.durBeats ?? bar.beatsPerBar));
        const maxDurBeats = Math.max(0.18, Math.min(ks.d, Math.min(nextHitBeat, spanEndBeat) - ks.b - 0.04));
        const durSec = clamp(maxDurBeats * bar.spb, 0.08, totalLen - t - 0.01);
        if (t >= totalLen - 0.06) continue;

        if ((style === 'neosoul' || style === 'blues') && ks.grace && span.thirdPc != null && barRng() < 0.72) {
          const thirdNote = voicing.midis.find((m) => mod12(m) === span.thirdPc);
          if (thirdNote) {
            const gNote = thirdNote - 1;
            const gt = Math.max(0, t - 0.052);
            events.push({ inst: 'keys', k: 'on', n: gNote, t: gt, v: +(vel * 0.70).toFixed(3), lv: 0.34, chordAt: t });
            events.push({ inst: 'keys', k: 'off', n: gNote, t: gt + 0.062, t0: gt, chordAt: t });
          }
        }

        emittedKeyBeats.push(ks.b);
        emitKeyboardVoicing(events, voicing, { t, durSec, vel, totalLen, roll: ks.roll || 0.0065, style, softTies: ki === 0 && barIdx > 0 && (style === 'neosoul' || style === 'bossa') });
      }

      // 2c. Guitar (100%-chord-tone playable grips + anti-collision + span clipping)
      if (pat.gtr && opts.includeGuitar !== false) {
        const gtrHits = energy <= 1.65
          ? pat.gtr.filter((gs) => (gs.mute || 0) <= 0.5).slice(0, 2)
          : pat.gtr;
        for (let gi = 0; gi < gtrHits.length; gi++) {
          const gs = gtrHits[gi];
          if (popLoop && spaceOpt===2 && gi>0 && Math.abs(gs.b-2)>.08 && bar.spans.length===1) continue;
          if (gs.b >= bar.beatsPerBar - 0.02) continue;
          if (isFillBar && gs.b >= bar.beatsPerBar - 0.60 && bar.spans.length === 1) continue;
          const gb = bar.globalBeat + gs.b;
          const slot = budget.hasPlayer ? budget.slotAt(gb) : null;
          if (slot && slot.playerDense && gi > 0 && gs.b > 0.25) continue;

          const { span } = spanAtBeat(chart, gb + 0.01);
          const t = clock.mapTime(bar, gs.b, 'gtr');
          const keyCollide = bothHarm && emittedKeyBeats.some((kb) => Math.abs(kb - gs.b) < 0.07);
          if (style === 'funk' && keyCollide && barAdaptNP?.caughtAccentBeat === gs.b) continue;
          const gScale = (slot ? (slot.playerDense ? 0.78 : (slot.playerBusy ? 0.88 : 1.0)) : 1.0) * (keyCollide ? 0.88 : 1.0);
          const jit = mulberry32(mixSeed(seed, `npgj:${style}:${barIdx}:${gi}`))() - 0.5;
          const vel = clamp((gs.v * gScale + jit * 0.06) * eVel, 0.24, 0.88);
          const grip = solveGuitarChordGrip(span, gtrHand, {
            timeSec: t,
            style,
            preferHigh: keyCollide && (style === 'blues' || style === 'rock' || style === 'funk'),
          });
          const gSpanEnd = Math.min(bar.beatsPerBar, (span.beatInBar ?? 0) + (span.durBeats ?? bar.beatsPerBar));
          const gDurBeats = Math.max(0.14, Math.min(gs.d, gSpanEnd - gs.b - 0.03));
          const up = Math.round(gs.b * (style === 'funk' ? 4 : 2)) % 2 === 1;
          const mute = gs.mute >= .3 ? gs.mute : 0;
          const end = Math.min(span.tEnd ?? totalLen, totalLen, t + gDurBeats * bar.spb);
          for (let si = 0; si < grip.length; si++) {
            const gNote = grip[up ? grip.length - 1 - si : si];
            const nt = t + si * (style === 'bossa' ? 0.009 : 0.005);
            if (nt >= end - .025) continue;
            const v = vel * (si === 0 ? .95 : si === grip.length - 1 ? .91 : 1);
            const stroke = { inst: 'gtr', k: 'pluck', s: gNote.s, n: gNote.midi, fr: gNote.fret, t: nt, v, lv: vel, mute };
            if (up) stroke[Symbol.for('interval.ink.upstroke')] = true;
            events.push(stroke);
            events.push({ inst: 'gtr', k: 'damp', s: gNote.s, t: end - .005, t0: nt, fast: mute > .5 });
          }
        }
      }
    }
  }

  events.sort((a, b) => a.t - b.t || (a.k === 'off' ? -1 : 1));
  return result;
}
