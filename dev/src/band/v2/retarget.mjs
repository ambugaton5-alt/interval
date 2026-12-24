// Multi-Bar Viterbi Voice-Leading, Causal Beat-Adaptive Comping, and Ensemble Realizer
import { clamp, mod12, mulberry32, mixSeed } from './ir.mjs';
import { createPocketClock } from './pocket.mjs';
import { analyzeHarmonicArc, buildBeatRegisterBudget } from './form-planner.mjs';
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
 * Generate stylistically idiomatic keyboard voicings for a chord span.
 * Guarantees 100% presence of defining guide tones (3rd + 7th) by default so D7 !== Dm7,
 * plus tagged `#9`-safe and guide-tone relinquishment shells used only under active player cues.
 */
export function generateCandidateVoicings(span, style = 'jazz') {
  const r = span.rootPc;
  const third = span.thirdPc;
  const fifth = span.fifthPc;
  const seventh = span.seventhPc;
  const t0 = span.tensionPcs?.[0];
  const t1 = span.tensionPcs?.[1];

  const minMidi = style === 'reggae' ? 56 : style === 'funk' ? 54 : style === 'rock' ? 52 : 48;
  const maxMidi = (style === 'funk' || style === 'reggae') ? 79 : style === 'rock' ? 78 : 76;
  const makeVoicing = (pcs, baseOct = 4, tag = 'A', minLo = 45, maxTop = maxMidi) => {
    const out = [];
    let cur = baseOct * 12 + pcs[0];
    while (cur < Math.min(minMidi, minLo)) cur += 12;
    while (cur > 65) cur -= 12;
    out.push(cur);
    for (let i = 1; i < pcs.length; i++) {
      let n = out[i - 1] + mod12(pcs[i] - mod12(out[i - 1]));
      if (n <= out[i - 1]) n += 12;
      out.push(n);
    }
    while (out[out.length - 1] > maxTop && out[0] - 12 >= minLo) {
      for (let i = 0; i < out.length; i++) out[i] -= 12;
    }
    return { midis: out, tag };
  };

  const cands = [];
  if (third != null && seventh != null) {
    // Type A: 3 - 5 - 7 - 9 (or 3 - 7 - 9/13)
    const aPcs = [third, fifth ?? t0 ?? r, seventh, t0 ?? r].filter((v, i, a) => v != null && a.indexOf(v) === i);
    // Type B: 7 - 9 - 3 - 5/13
    const bPcs = [seventh, t0 ?? r, third, t1 ?? fifth ?? r].filter((v, i, a) => v != null && a.indexOf(v) === i);
    // Compact 3-note shell+colour (3 - 7 - 9)
    const sPcs = [third, seventh, t0 ?? fifth].filter((v, i, a) => v != null && a.indexOf(v) === i);
    // Inverted compact (7 - 3 - 13/5)
    const s2Pcs = [seventh, third, t1 ?? fifth].filter((v, i, a) => v != null && a.indexOf(v) === i);

    for (const oct of [3, 4, 5]) {
      cands.push(makeVoicing(aPcs, oct, 'typeA'));
      cands.push(makeVoicing(bPcs, oct, 'typeB'));
      cands.push(makeVoicing(sPcs, oct, 'shellA'));
      cands.push(makeVoicing(s2Pcs, oct, 'shellB'));
    }

    // Low-register #9-safe dominant guide-tone shells (e.g. F#3-C4 or C3-F#3 under player's F4!)
    if (span.family === 'dom' || span.family === 'alt') {
      for (const oct of [2, 3, 4]) {
        cands.push(makeVoicing([third, seventh], oct, 'sharp9Safe', 40, 66));
        cands.push(makeVoicing([seventh, third], oct, 'sharp9Safe', 40, 66));
        if (fifth != null) cands.push(makeVoicing([third, fifth, seventh], oct, 'sharp9Safe', 40, 66));
      }
    }

    // Relinquishment shells (used ONLY when upper-register player carries one of the guide tones)
    const rel7Pcs = [third, t0 ?? fifth, fifth ?? r]
      .filter((v, i, a) => v != null && v !== seventh && a.indexOf(v) === i);
    const rel3Pcs = [seventh, t0 ?? fifth, fifth ?? r]
      .filter((v, i, a) => v != null && v !== third && a.indexOf(v) === i);
    for (const oct of [3, 4]) {
      if (rel7Pcs.length >= 2) cands.push(makeVoicing(rel7Pcs, oct, 'relinquishSeventh', 44, 68));
      if (rel3Pcs.length >= 2) cands.push(makeVoicing(rel3Pcs, oct, 'relinquishThird', 44, 68));
      if (third != null && fifth != null && third !== fifth && fifth !== seventh) {
        cands.push(makeVoicing([third, fifth], oct, 'relinquishSeventh', 44, 68));
      }
      if (seventh != null && fifth != null && seventh !== fifth && fifth !== third) {
        cands.push(makeVoicing([seventh, fifth], oct, 'relinquishThird', 44, 68));
      }
    }

    if (style === 'neosoul') {
      // Rich root+11/9 neo-soul quartal spreads
      const nsPcs = [third, seventh, t0 ?? r, t1 ?? fifth].filter((v, i, a) => v != null && a.indexOf(v) === i);
      for (const oct of [3, 4]) {
        const v = makeVoicing(nsPcs, oct, 'neosoul');
        if (!v.midis.includes(48 + r) && 36 + r >= 45) v.midis.unshift(36 + r);
        cands.push(v);
      }
    }
  } else {
    // Triads / sus / power chords
    const pcs = [r, third, fifth, t0].filter((v, i, a) => v != null && a.indexOf(v) === i);
    for (const oct of [3, 4, 5]) {
      cands.push(makeVoicing(pcs, oct, 'triad0'));
      if (pcs.length >= 3) cands.push(makeVoicing([pcs[1], pcs[2], pcs[0], ...pcs.slice(3)], oct, 'triad1'));
      if (pcs.length >= 3) cands.push(makeVoicing([pcs[2], pcs[0], pcs[1], ...pcs.slice(3)], oct, 'triad2'));
    }
  }

  // Filter comfortable piano/EP hand ranges + remove duplicates (with guaranteed fallback)
  const seen = new Set();
  const filtered = cands.filter((c) => {
    const lo = c.midis[0], hi = c.midis[c.midis.length - 1];
    const minAllow = c.tag === 'sharp9Safe' ? 40 : minMidi - 4;
    if (lo < minAllow || hi > maxMidi + 2) return false;
    const key = `${c.tag}:${c.midis.join(',')}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
  return filtered.length ? filtered : [makeVoicing([r, third ?? fifth, seventh].filter((v, i, a) => v != null && a.indexOf(v) === i), 4, 'fallback')];
}

function voiceLeadCost(prevMidis, nextMidis) {
  let sum = 0;
  for (const m of nextMidis) {
    let best = 99;
    for (const p of prevMidis) best = Math.min(best, Math.abs(m - p));
    sum += best;
  }
  const centroidDiff = Math.abs(
    nextMidis.reduce((a, b) => a + b, 0) / nextMidis.length -
    prevMidis.reduce((a, b) => a + b, 0) / prevMidis.length,
  );
  return sum / nextMidis.length + centroidDiff * 0.4;
}

function voicingMean(v) {
  return v.reduce((a, b) => a + b, 0) / Math.max(1, v.length);
}

function scoreCandidateForSlot(cand, span, slot, baseCenter, preferLower = false) {
  const v = cand.midis;
  const vMean = voicingMean(v);
  const topMidi = v[v.length - 1];
  const topPc = mod12(topMidi);
  const hasCarried = !!(slot && slot.carriedGuidePcs && slot.carriedGuidePcs.length > 0);
  const isRelinquish = String(cand.tag || '').startsWith('relinquish');
  const pMidis = slot?.playerMidis || [];
  const pMean = slot?.playerCentroid ?? (pMidis.length ? voicingMean(pMidis) : null);

  let targetCenter = preferLower ? Math.min(baseCenter, 58) : baseCenter;
  if (pMean != null) {
    targetCenter = pMean >= 63 ? 54 : 66;
  }
  if (preferLower) targetCenter = Math.min(targetCenter, 59);

  let cost = Math.abs(vMean - targetCenter) * 0.48;

  // Guard: never drop a guide tone when player is not carrying an upper guide tone
  if (!hasCarried && isRelinquish) {
    cost += 16.0;
  }

  // Lower-register preference for conversational gap answers
  if (preferLower && topMidi > 64) {
    cost += (topMidi - 64) * 1.4;
  }

  // Sharp-9 cross-relation rule (e.g. player sustains F natural over D7 -> voice F# >= 7 semitones below!)
  if (slot?.sharp9Clash && span?.thirdPc != null) {
    const { maxThirdMidi } = slot.sharp9Clash;
    const sharp9Pc = mod12(span.rootPc + 3);
    const thirdMidis = v.filter((m) => mod12(m) === span.thirdPc);
    if (thirdMidis.length) {
      if (thirdMidis.every((m) => m <= maxThirdMidi)) {
        cost -= 10.0;
      } else {
        cost += 28.0;
      }
    }
    if (v.some((m) => mod12(m) === sharp9Pc)) {
      cost += 18.0;
    }
  }

  // Cross-instrument guide-tone relinquishment when player carries 3rd or 7th at midi >= 60
  if (hasCarried) {
    for (const cPc of slot.carriedGuidePcs) {
      const compPc = cPc === span.thirdPc ? span.seventhPc : (cPc === span.seventhPc ? span.thirdPc : null);
      if (topPc === cPc) cost += 14.0;
      const duplicatesCarried = v.some((m) => mod12(m) === cPc);
      const hasComp = compPc != null && v.some((m) => mod12(m) === compPc);
      if (!duplicatesCarried && hasComp) {
        cost -= 10.5;
      } else if (!duplicatesCarried) {
        cost -= 5.5;
      } else {
        cost += 4.0;
      }
    }
    for (const m of v) {
      for (const pm of pMidis) {
        if (pm >= 60 && Math.abs(m - pm) <= 3) cost += 5.0;
      }
    }
    if (vMean > 61) cost += (vMean - 61) * 0.8;
  }

  // Generic frequency unmasking penalty when soloist pitches collide within +/-5 semitones
  if (pMidis.length) {
    let clashes = 0;
    for (const m of v) {
      for (const pm of pMidis) if (Math.abs(m - pm) <= 5) clashes++;
    }
    cost += clashes * 2.8;
  }

  return cost;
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
 * Zero-future-leakage multi-bar voicing planner:
 * Step A computes backward chart-only cost-to-go (`chartFuture`) with zero player input.
 * Step B steps forward causally (`0 .. spans.length - 1`) combining chart lookahead + strictly
 * causal onset telemetry at each span boundary + form-return motif recall.
 */
function solveVoicingPath(chart, style, rng, formPlan, budget) {
  const spans = chart.spans;
  const baseCenter = style === 'reggae' ? 67 : style === 'funk' ? 66 : style === 'rock' ? 63 : style === 'neosoul' ? 61 : 60;
  const candsPerSpan = spans.map((sp) => generateCandidateVoicings(sp, style));
  const noisePerSpan = spans.map((sp, i) => {
    const spRng = mulberry32(mixSeed(Math.round(rng() * 1e6), 'vp:' + i));
    return candsPerSpan[i].map(() => spRng() * 0.45);
  });

  // Step A: Chart-only backward DP (zero playerEvents => strictly causal!)
  const chartFuture = Array.from({ length: spans.length }, (_, i) => new Float64Array(candsPerSpan[i].length));
  for (let i = spans.length - 2; i >= 0; i--) {
    const cCur = candsPerSpan[i];
    const cNext = candsPerSpan[i + 1];
    for (let j = 0; j < cCur.length; j++) {
      let bestNext = Infinity;
      for (let k = 0; k < cNext.length; k++) {
        let halfStepBonus = 0;
        for (const g of spans[i + 1].guideTones) {
          if (cCur[j].midis.some((pm) => {
            const d = mod12(g - mod12(pm));
            return d === 1 || d === 11;
          })) {
            halfStepBonus += 0.35;
          }
        }
        const relGuard = String(cNext[k].tag || '').startsWith('relinquish') ? 16.0 : 0;
        const nextMean = voicingMean(cNext[k].midis);
        const stepCost = voiceLeadCost(cCur[j].midis, cNext[k].midis) - halfStepBonus
          + Math.abs(nextMean - baseCenter) * 0.25 + relGuard + chartFuture[i + 1][k] * 0.45;
        if (stepCost < bestNext) bestNext = stepCost;
      }
      chartFuture[i][j] = bestNext;
    }
  }

  // Step B: Strictly causal forward selection using only already-started notes at span onset
  const chosen = new Array(spans.length);
  const firstVoicingByBar = new Map();

  for (let i = 0; i < spans.length; i++) {
    const sp = spans[i];
    const cands = candsPerSpan[i];
    const onsetSlot = budget.hasPlayer ? budget.slotAt(sp.globalBeat) : null;
    const barPlan = formPlan?.bars?.[sp.barIdx];
    const recallVoicing = (barPlan?.recallBarIdx != null) ? firstVoicingByBar.get(barPlan.recallBarIdx) : null;
    const recallMean = recallVoicing ? voicingMean(recallVoicing.midis) : null;

    let bestCost = Infinity;
    let bestCand = cands[0];

    for (let j = 0; j < cands.length; j++) {
      const cand = cands[j];
      let cost = scoreCandidateForSlot(cand, sp, onsetSlot, baseCenter, false)
        + chartFuture[i][j] * 0.45
        + noisePerSpan[i][j];

      if (i > 0) {
        cost += voiceLeadCost(chosen[i - 1].midis, cand.midis);
        for (const g of sp.guideTones) {
          if (chosen[i - 1].midis.some((pm) => {
            const d = mod12(g - mod12(pm));
            return d === 1 || d === 11;
          })) {
            cost -= 0.35;
          }
        }
      }

      if (recallVoicing) {
        if (cand.tag === recallVoicing.tag) cost -= 1.1;
        if (Math.abs(voicingMean(cand.midis) - recallMean) <= 2.5) cost -= 1.2;
      }

      if (cost < bestCost) {
        bestCost = cost;
        bestCand = cand;
      }
    }

    chosen[i] = bestCand;
    if (!firstVoicingByBar.has(sp.barIdx)) firstVoicingByBar.set(sp.barIdx, bestCand);
  }

  return { chosen, candsPerSpan };
}

/**
 * Dynamically re-voice an individual comp hit on a causal half-beat slot when
 * mid-bar player activity triggers #9 cross-relation, upper-register guide-tone
 * relinquishment, unmasking, or a lower-register gap answer.
 */
function adaptVoicingForBeat(baseVoicing, cands, span, slot, style = 'jazz', preferLower = false) {
  if (!cands || !cands.length) return baseVoicing;
  if (!slot && !preferLower) return baseVoicing;
  const needsAdapt = preferLower
    || !!slot?.sharp9Clash
    || (slot?.carriedGuidePcs?.length > 0)
    || (slot?.playerMidis?.length > 0);
  if (!needsAdapt) return baseVoicing;

  const baseCenter = style === 'reggae' ? 67 : style === 'funk' ? 66 : style === 'rock' ? 63 : style === 'neosoul' ? 61 : 60;
  let best = baseVoicing;
  let bestCost = Infinity;

  for (const cand of cands) {
    const c = scoreCandidateForSlot(cand, span, slot, baseCenter, preferLower)
      + voiceLeadCost(baseVoicing.midis, cand.midis) * 0.25;
    if (c < bestCost) {
      bestCost = c;
      best = cand;
    }
  }
  return best;
}

/**
 * Multi-bar seeded walking bass engine for Jazz:
 * Supports 1..4 chords/bar, functional leading-tone resolution on D7->Gm9 (`F#->G`),
 * diatonic safety on Dm7->Gm9 (`F` natural), modal-vamp protection, and practiceSteady stability.
 */
function generateJazzWalkingBass(chart, seed, pocket, totalLength, events, formPlan) {
  let prevMidi = 40; // ~E2 anchor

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
    const eVel = 0.76 + energy * 0.06;
    const isPractice = !!formPlan?.practiceSteady;
    const twoFeel = (energy === 1 || (!isPractice && !bar.isPhraseTurn && bIdx < 3 && barRng() < 0.25));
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
          // Modal vamp protection: walk smoothly inside the chord's mode instead of forcing V-I chromaticism
          const diatonicPool = (span.scalePcs || [span.rootPc, span.fifthPc].filter((x) => x != null));
          const pc = diatonicPool[Math.floor(barRng() * diatonicPool.length)] ?? span.rootPc;
          chosenMidi = pickNearest(pc, 30, 54, nextAnchor);
        } else if ((spPlan?.func === 'secondaryDom' || spPlan?.func === 'cadentialV') && spPlan.leadingTonePc != null && barRng() < 0.88) {
          // Secondary / cadential dominant purposefully targets its leading-tone 3rd (F# -> G, E -> F)
          chosenMidi = pickNearest(spPlan.leadingTonePc, 30, 54, nextAnchor - 1);
        } else if (span.family === 'min' && mod12(span.rootPc - nextRootPc) === 7) {
          // Minor ii->v (e.g. Dm7 -> Gm9): keep diatonic minor 3rd (F natural), never D7's raised leading tone (F#)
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
        // Outline defining 3rd reliably on beats 2 or 3 (F# on D7, F on Dm7!)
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

      const t = pocket.mapTime(bar, beat, 'bass');
      const rawDur = (nextBeat - beat) * bar.spb;
      const allowSkip = !isPractice || bar.isPhraseTurn || (bar.secBarIdx % 4 === 3);
      const addSkip = allowSkip && si === stepBeats.length - 1 && !twoFeel && !spPlan?.preserveModalColor && barRng() < 0.22;
      const dur = clamp(addSkip ? rawDur * 0.62 : rawDur * (0.86 + barRng() * 0.08), 0.08, rawDur - 0.015);
      const vel = clamp(((beat === 0 ? 0.88 : beat === 2 ? 0.83 : 0.75) + (barRng() - 0.5) * 0.08) * eVel, 0.42, 0.96);

      if (t < totalLength - 0.04) {
        events.push({ inst: 'bass', k: 'on', n: chosenMidi, t, v: vel });
        events.push({ inst: 'bass', k: 'off', n: chosenMidi, t: Math.min(totalLength - 0.005, t + dur) });
      }
      prevMidi = chosenMidi;

      if (addSkip && bar.beatsPerBar >= 3.5) {
        const skipBeat = beat + 0.667;
        const ts = pocket.mapTime(bar, skipBeat, 'bass');
        const nextAnchor = pickNearest(nextRootPc, 31, 49, prevMidi);
        let skipMidi = clamp(prevMidi + Math.sign(nextAnchor - prevMidi || 1), 30, 54);
        if (span.family === 'min' && mod12(span.rootPc - nextRootPc) === 7 && mod12(skipMidi) === mod12(nextRootPc - 1)) {
          skipMidi = pickNearest(span.thirdPc ?? span.fifthPc ?? span.rootPc, 30, 54, nextAnchor);
        }
        if (ts < totalLength - 0.06) {
          events.push({ inst: 'bass', k: 'on', n: skipMidi, t: ts, v: 0.48, art: 'ghost' });
          events.push({ inst: 'bass', k: 'off', n: skipMidi, t: Math.min(totalLength - 0.005, ts + 0.14) });
        }
      }
    }
  }
}

/**
 * Resolve abstract bass target ('root', 'third', 'fifth', 'seventh', 'octave', 'approach', 'ghost')
 * respecting harmonic function & modal-vamp color preservation.
 */
function resolveBassTarget(target, span, nextSpan, rng, spPlan = null) {
  const base = 31 + mod12(span.bassPc - mod12(31));
  const rootMidi = base < 33 ? base + 12 : base;
  if (target === 'ghost') return { midi: rootMidi, ghost: true };
  if (target === 'root') return { midi: rootMidi, ghost: false };
  if (target === 'octave') return { midi: clamp(rootMidi + 12, 33, 55), ghost: false };
  if (target === 'fifth') {
    const pc = span.fifthPc ?? mod12(span.rootPc + 7);
    let m = rootMidi + mod12(pc - mod12(rootMidi));
    if (m - rootMidi > 7) m -= 12;
    return { midi: clamp(m, 30, 53), ghost: false };
  }
  if (target === 'third') {
    const pc = span.thirdPc ?? span.rootPc;
    let m = rootMidi + mod12(pc - mod12(rootMidi));
    if (m - rootMidi > 6) m -= 12;
    return { midi: clamp(m, 30, 53), ghost: false };
  }
  if (target === 'seventh') {
    const pc = span.seventhPc ?? span.rootPc;
    let m = rootMidi + mod12(pc - mod12(rootMidi));
    if (m - rootMidi > 10) m -= 12;
    return { midi: clamp(m, 30, 53), ghost: false };
  }

  const targetSpan = nextSpan || span;
  const nr = 31 + mod12(targetSpan.bassPc - mod12(31));
  const nextRoot = nr < 33 ? nr + 12 : nr;

  if (spPlan?.preserveModalColor) {
    const scale = span.scalePcs || [span.rootPc, span.fifthPc].filter((x) => x != null);
    const pc = scale[Math.floor(rng() * scale.length)] ?? span.rootPc;
    let m = nextRoot + mod12(pc - mod12(nextRoot));
    if (m - nextRoot > 6) m -= 12;
    return { midi: clamp(m, 30, 54), ghost: false };
  }
  if ((spPlan?.func === 'secondaryDom' || spPlan?.func === 'cadentialV') && spPlan.leadingTonePc != null) {
    let m = nextRoot + mod12(spPlan.leadingTonePc - mod12(nextRoot));
    if (m - nextRoot > 6) m -= 12;
    return { midi: clamp(m, 30, 54), ghost: false };
  }

  return { midi: clamp(nextRoot + (rng() < 0.6 ? -1 : 1), 30, 55), ghost: false };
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

  // 1. Compound meters (6/8 = 2 beats, 9/8 = 3 beats, 12/8 = 4 dotted-quarter beats)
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
    for (let bt = 0; bt < nBeats; bt++) {
      const gtrOff = style === 'reggae' ? 0.667 : 0;
      cloned.keys.push({ b: bt, d: 0.62, v: bt === 0 ? 0.74 : 0.68 });
      cloned.keys.push({ b: +(bt + 0.667).toFixed(3), d: 0.28, v: 0.64, anticipate: bt === nBeats - 1 });
      cloned.gtr.push({ b: +(bt + gtrOff).toFixed(3), d: style === 'reggae' ? 0.22 : 0.52, v: 0.70, mute: style === 'reggae' ? 0.35 : 0.14 });
    }
    return cloned;
  }

  // 2. Simple triple / duple (3/4 Waltz, 2/4)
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

  // 3. Odd / extended meters (5/4, 7/8, 6/4, etc.): extend cleanly past beat 4 so beats 4..bpb-1 never go silent!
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
 */
export function arrangeVocab(chart, opts = {}) {
  const seed = opts.seed ?? 1;
  const style = opts.style || chart.style || 'jazz';
  const playerEvents = opts.playerEvents || [];
  const pocket = createPocketClock(style, seed);
  const rng = mulberry32(mixSeed(seed, 'vocab:' + style));
  const formPlan = analyzeHarmonicArc(chart, { practiceSteady: !!opts.practiceSteady });
  const budget = buildBeatRegisterBudget(chart, playerEvents);
  const playerBars = analyzePlayerProfile(chart, playerEvents);
  const { chosen: voicingPath, candsPerSpan } = solveVoicingPath(
    chart,
    style,
    mulberry32(mixSeed(seed, 'voicing')),
    formPlan,
    budget,
  );

  const events = [];
  const totalLen = chart.totalSeconds;

  if (style === 'jazz') {
    const bank = getJazzCompBank();
    const drumBank = JAZZ_DRUM_CELLS;
    const baseDrum = drumBank[Math.floor(rng() * drumBank.length)];

    // Walk bass independently with multi-bar harmonic anticipation & zero future leakage
    generateJazzWalkingBass(chart, seed, pocket, totalLen, events, formPlan);

    // Keys + Drums comping & conversation across 2-bar phrases
    for (let b = 0; b < chart.bars.length; b += 2) {
      const chunkRng = mulberry32(mixSeed(seed, 'jazz-chunk:' + b));
      const barA = chart.bars[b];
      const barB = chart.bars[b + 1] || null;
      const isTurn = barA.isPhraseTurn || barB?.isPhraseTurn;
      const avgEnergy = ((barA.energy ?? 3) + (barB?.energy ?? barA.energy ?? 3)) * 0.5;

      // Select base comping cell purely from written chart/energy so later bars cannot leak back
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
        const eVel = 0.74 + energy * 0.065;
        let compHits = (cell.bars[subBar % cell.bars.length] || []).map((h) => ({ ...h }));

        // Extend conversational comping into extended odd bars (e.g. 5/4 Take Five)
        if (bar.beatsPerBar > 4.05 && !compHits.some((h) => h.beat >= 4)) {
          if (bar.beatsPerBar >= 4.8 && barRng() < 0.75) {
            compHits.push({ beat: 4.0, dur: 0.65, vel: 0.64 });
          }
        }
        if (energy <= 1 && compHits.length > 1) compHits = compHits.slice(0, 1);

        // Multi-chord bar guarantee (e.g., 4 chords in 1 bar)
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

        // Write piano chords using causal Viterbi + beat-level adaptation (#9, guide-tone relinquish, unmasking)
        for (let hi = 0; hi < compHits.length; hi++) {
          const hit = compHits[hi];
          if (hit.beat >= bar.beatsPerBar - 0.05) continue;
          const gb = bar.globalBeat + hit.beat;
          const slot = budget.hasPlayer ? budget.slotAt(gb) : null;
          const isNewSpanHit = bar.spans.some((sp) => Math.abs(sp.beatInBar - hit.beat) < 0.15);

          // Causal busy-player thinning without relying on bar-wide future density
          if (slot && !hit.gapAnswer) {
            if (slot.playerDense && hi > 0 && !isNewSpanHit) continue;
            if (slot.playerBusy && hi > 0 && (slot.playerActiveCount > 0 || barRng() < 0.72) && !isNewSpanHit) continue;
          }

          const lookupBeat = hit.anticipate ? bar.globalBeat + bar.beatsPerBar + 0.05 : gb + 0.01;
          const { idx: spanIdx, span } = spanAtBeat(chart, Math.min(chart.totalBeats - 0.01, lookupBeat));
          const voicing = adaptVoicingForBeat(
            voicingPath[spanIdx],
            candsPerSpan[spanIdx],
            span,
            slot,
            style,
            !!hit.gapAnswer || !!slot?.isGapAfterPlayer,
          );
          const t = pocket.mapTime(bar, hit.beat, 'keys');
          const jit = mulberry32(mixSeed(seed, `kj:${barIdx}:${hi}`))() - 0.5;
          const busyScale = slot?.playerDense ? 0.72 : (slot?.playerBusy ? 0.82 : 1.0);
          const vel = clamp(hit.vel * busyScale * eVel + jit * 0.06, 0.30, 0.92);
          const nextHitBeat = hi + 1 < compHits.length ? compHits[hi + 1].beat : bar.beatsPerBar + 0.35;
          const durSec = clamp(Math.min(hit.dur, Math.max(0.22, nextHitBeat - hit.beat - 0.06)) * bar.spb, 0.075, totalLen - t - 0.01);
          if (durSec < 0.065 || t >= totalLen - 0.07) continue;

          voicing.midis.forEach((n, ni) => {
            const nt = t + ni * 0.004;
            events.push({ inst: 'keys', k: 'on', n, t: nt, v: vel });
            events.push({ inst: 'keys', k: 'off', n, t: Math.min(totalLen - 0.004, nt + durSec), t0: nt });
          });
        }

        // Write Jazz Drums (Ride + 2/4 Pedal Hat + Feathered Kick + Conversational Snare)
        const dCell = barRng() < 0.72 ? baseDrum : drumBank[Math.floor(barRng() * drumBank.length)];
        const rideList = dCell.ride.slice();
        if (bar.beatsPerBar > 4.05) {
          for (let bt = 4; bt < Math.round(bar.beatsPerBar); bt++) {
            rideList.push({ beat: bt, p: 'R', v: 0.78 });
            if (bt + 0.667 < bar.beatsPerBar - 0.05) rideList.push({ beat: +(bt + 0.667).toFixed(3), p: 'R', v: 0.60 });
          }
        }
        for (const rHit of rideList) {
          if (rHit.beat >= bar.beatsPerBar - 0.05) continue;
          if (energy <= 1 && Math.abs(rHit.beat - Math.round(rHit.beat)) > 0.1) continue;
          events.push({
            inst: 'drums', k: 'hit', p: rHit.p,
            t: pocket.mapTime(bar, rHit.beat, 'drums', { piece: rHit.p }),
            v: clamp((rHit.v + (barRng() - 0.5) * 0.06) * eVel, 0.30, 0.94),
          });
        }
        for (let bt = 0; bt < bar.beatsPerBar; bt++) {
          if (bt % 2 === 1) {
            events.push({ inst: 'drums', k: 'hit', p: 'P', t: pocket.mapTime(bar, bt, 'drums', { piece: 'P' }), v: clamp(0.62 * eVel, 0.32, 0.85) });
          }
          events.push({ inst: 'drums', k: 'hit', p: 'K', t: pocket.mapTime(bar, bt, 'drums', { piece: 'K', ghost: true }), v: clamp((0.25 + (bt === 0 ? 0.06 : 0)) * eVel, 0.18, 0.45) });
        }

        // Restrain snare chatter when player is busy/dense on the beat
        const chatter = dCell.snareChatter[Math.floor(barRng() * dCell.snareChatter.length)] || [];
        const busyRatio = barBusyRatio(budget, bar);
        if (energy >= 2 && busyRatio < 0.6) {
          for (const ch of chatter) {
            if (ch.beat >= bar.beatsPerBar - 0.05) continue;
            if (budget.hasPlayer && budget.slotAt(bar.globalBeat + ch.beat).playerBusy) continue;
            events.push({
              inst: 'drums', k: 'hit', p: ch.p,
              t: pocket.mapTime(bar, ch.beat, 'drums', { piece: ch.p, ghost: ch.ghost }),
              v: clamp((ch.v + (barRng() - 0.5) * 0.06) * eVel, 0.16, 0.78),
            });
          }
        }

        // Crash at start of 8-bar chorus or peak sections (except bar 0)
        if (bar.secBarIdx === 0 && (bar.barIdx > 0 || energy >= 5)) {
          events.push({ inst: 'drums', k: 'hit', p: 'C', t: pocket.mapTime(bar, 0, 'drums', { piece: 'C' }), v: clamp(0.68 * eVel, 0.40, 0.90) });
        }
        // Turnaround pickup (steady mode preserves only major section endings)
        const allowTurnPickup = !formPlan.practiceSteady || bar.secBarIdx === bar.secBarCount - 1;
        if (energy >= 2 && allowTurnPickup && bar.secBarIdx === bar.secBarCount - 1 && !(budget.hasPlayer && budget.slotAt(bar.globalBeat + bar.beatsPerBar - 0.5).playerDense)) {
          events.push({ inst: 'drums', k: 'hit', p: 'S', t: pocket.mapTime(bar, bar.beatsPerBar - 0.333, 'drums', { piece: 'S' }), v: clamp(0.58 * eVel, 0.35, 0.85) });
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
    const basePocket = pocketBank[Math.floor(rng() * pocketBank.length)];

    for (let b = 0; b < chart.bars.length; b += 2) {
      const chunkRng = mulberry32(mixSeed(seed, `np:${style}:${b}`));
      const cell = (b === 0 || chunkRng() < 0.45) ? basePocket : pocketBank[Math.floor(chunkRng() * pocketBank.length)];

      for (let subBar = 0; subBar < 2; subBar++) {
        const barIdx = b + subBar;
        const bar = chart.bars[barIdx];
        if (!bar) break;
        const barRng = mulberry32(mixSeed(seed, `npbar:${style}:${barIdx}`));
        const pBar = playerBars[barIdx];
        const busyRatio = barBusyRatio(budget, bar);
        const energy = clamp(bar.energy ?? 3, 1, 5);
        const eVel = 0.72 + energy * 0.07;
        const rawPat = cell.bars[subBar % cell.bars.length];
        const pat = adaptPocketToMeter(rawPat, bar, style);

        // 1. Drums (kick + snare + cross-stick X + ride R + ghosts + hats + turnaround fill)
        for (const kBeat of pat.drums.K) {
          if (kBeat >= bar.beatsPerBar - 0.02) continue;
          if (energy <= 1 && kBeat > 0.1 && Math.abs(kBeat - 2) > 0.15) continue;
          events.push({
            inst: 'drums', k: 'hit', p: 'K',
            t: pocket.mapTime(bar, kBeat, 'drums', { piece: 'K' }),
            v: clamp((kBeat === 0 ? 0.92 : 0.84) * eVel, 0.40, 0.98),
          });
        }
        for (const sBeat of pat.drums.S) {
          if (sBeat >= bar.beatsPerBar - 0.02) continue;
          const snPiece = (energy <= 1 && !pat.drums.X?.length) ? 'X' : 'S';
          events.push({
            inst: 'drums', k: 'hit', p: snPiece,
            t: pocket.mapTime(bar, sBeat, 'drums', { piece: snPiece }),
            v: clamp((0.86 + (barRng() - 0.5) * 0.05) * eVel, 0.36, 0.96),
          });
        }
        for (const xBeat of (pat.drums.X || [])) {
          if (xBeat >= bar.beatsPerBar - 0.02) continue;
          events.push({
            inst: 'drums', k: 'hit', p: 'X',
            t: pocket.mapTime(bar, xBeat, 'drums', { piece: 'X' }),
            v: clamp((0.74 + (barRng() - 0.5) * 0.05) * eVel, 0.32, 0.92),
          });
        }
        if (energy >= 2 && busyRatio < 0.65) {
          for (const sgBeat of (pat.drums.S_ghost || [])) {
            if (sgBeat >= bar.beatsPerBar - 0.02) continue;
            if (budget.hasPlayer && budget.slotAt(bar.globalBeat + sgBeat).playerBusy) continue;
            if (barRng() < (energy === 2 ? 0.55 : 0.25)) continue;
            events.push({
              inst: 'drums', k: 'hit', p: 'S',
              t: pocket.mapTime(bar, sgBeat, 'drums', { piece: 'S', ghost: true }),
              v: clamp((0.20 + barRng() * 0.12) * eVel, 0.14, 0.42),
            });
          }
        }
        for (const hBeat of pat.drums.H) {
          if (hBeat >= bar.beatsPerBar - 0.02) continue;
          const down = Math.abs(hBeat - Math.round(hBeat)) < 0.05;
          if (energy <= 1 && !down) continue;
          events.push({
            inst: 'drums', k: 'hit', p: 'H',
            t: pocket.mapTime(bar, hBeat, 'drums', { piece: 'H' }),
            v: clamp(((down ? 0.68 : 0.44) + (barRng() - 0.5) * 0.05) * eVel, 0.24, 0.88),
          });
        }
        const rideList = (pat.drums.R || []).slice();
        if (!rideList.length && energy >= 4 && style !== 'bossa' && style !== 'reggae') {
          for (let bt = 0; bt < Math.round(bar.beatsPerBar); bt++) {
            rideList.push(bt);
            if (energy >= 5 && bt + 0.5 < bar.beatsPerBar - 0.02) rideList.push(bt + 0.5);
          }
        }
        for (const rBeat of rideList) {
          if (rBeat >= bar.beatsPerBar - 0.02) continue;
          const down = Math.abs(rBeat - Math.round(rBeat)) < 0.05;
          if (energy <= 1 && !down) continue;
          events.push({
            inst: 'drums', k: 'hit', p: 'R',
            t: pocket.mapTime(bar, rBeat, 'drums', { piece: 'R' }),
            v: clamp((down ? 0.66 : 0.50) * eVel, 0.28, 0.90),
          });
        }
        if (energy >= 2) {
          for (const oBeat of (pat.drums.O || [])) {
            if (oBeat >= bar.beatsPerBar - 0.02) continue;
            events.push({
              inst: 'drums', k: 'hit', p: 'O',
              t: pocket.mapTime(bar, oBeat, 'drums', { piece: 'O' }),
              v: clamp(0.58 * eVel, 0.30, 0.86),
            });
          }
        }
        if ((bar.secBarIdx === 0 && (bar.barIdx > 0 || energy >= 5)) || (energy >= 5 && bar.secBarIdx % 4 === 0 && bar.barIdx > 0)) {
          events.push({
            inst: 'drums', k: 'hit', p: 'C',
            t: pocket.mapTime(bar, 0, 'drums', { piece: 'C' }),
            v: clamp(0.72 * eVel, 0.42, 0.94),
          });
        }
        const allowSectionFill = !formPlan.practiceSteady || bar.barIdx === chart.bars.length - 1;
        if (energy >= 2 && allowSectionFill && bar.secBarIdx === bar.secBarCount - 1) {
          events.push({
            inst: 'drums', k: 'hit', p: style === 'bossa' ? 'X' : 'S',
            t: pocket.mapTime(bar, bar.beatsPerBar - 0.5, 'drums', { piece: style === 'bossa' ? 'X' : 'S' }),
            v: clamp(0.64 * eVel, 0.36, 0.90),
          });
          events.push({
            inst: 'drums', k: 'hit', p: style === 'bossa' ? 'X' : 'T',
            t: pocket.mapTime(bar, bar.beatsPerBar - 0.25, 'drums', { piece: style === 'bossa' ? 'X' : 'T' }),
            v: clamp(0.68 * eVel, 0.38, 0.92),
          });
        }

        // 2. Bass (locked to kick grid + exact chord span + harmonic function)
        const bassHits = energy <= 1
          ? pat.bass.filter((bs, bi) => bi === 0 || bs.b === 0 || Math.abs(bs.b - 2) < 0.08).slice(0, 3)
          : pat.bass;
        for (const bs of bassHits) {
          if (bs.b >= bar.beatsPerBar - 0.02) continue;
          const gb = bar.globalBeat + bs.b;
          const { idx: si, span } = spanAtBeat(chart, gb + 0.01);
          const nextSpan = chart.spans[(si + 1) % chart.spans.length];
          const lock = pat.drums.K.some((kb) => Math.abs(kb - bs.b) < 0.08);
          const { midi, ghost } = resolveBassTarget(bs.t, span, nextSpan, barRng, formPlan.spans[si]);
          const t = pocket.mapTime(bar, bs.b, 'bass', { lock });
          const dur = clamp((energy <= 1 ? Math.max(bs.d, 0.85) : bs.d) * bar.spb, 0.07, totalLen - t - 0.01);
          if (t < totalLen - 0.05) {
            events.push({
              inst: 'bass', k: 'on', n: midi, t,
              v: clamp(bs.v * eVel, 0.32, 0.98),
              ...(ghost ? { art: 'ghost' } : null),
            });
            events.push({ inst: 'bass', k: 'off', n: midi, t: Math.min(totalLen - 0.005, t + dur) });
          }
        }

        // 3. Keys (Causal Viterbi voice-led comping + beat-level adaptation + multi-chord bar guarantee)
        let keyHits = (energy <= 1
          ? pat.keys.filter((ks, ki) => ki === 0 || ks.b < 0.1 || Math.abs(ks.b - 2) < 0.15)
          : pat.keys).slice();
        if (bar.spans.length >= 2) {
          for (const sp of bar.spans) {
            if (!keyHits.some((h) => Math.abs(h.b - sp.beatInBar) < 0.35)) {
              keyHits.push({ b: sp.beatInBar, d: Math.max(0.28, sp.durBeats * 0.72), v: 0.68 });
            }
          }
          keyHits.sort((x, y) => x.b - y.b);
        }
        for (let ki = 0; ki < keyHits.length; ki++) {
          const ks = keyHits[ki];
          if (ks.b >= bar.beatsPerBar - 0.02) continue;
          const gb = bar.globalBeat + ks.b;
          const slot = budget.hasPlayer ? budget.slotAt(gb) : null;
          if (slot && slot.playerDense && ki > 0 && ks.b > 0.25) continue;

          const lookupBeat = ks.anticipate ? bar.globalBeat + bar.beatsPerBar + 0.05 : gb + 0.01;
          const { idx: spanIdx, span } = spanAtBeat(chart, Math.min(chart.totalBeats - 0.01, lookupBeat));
          const voicing = adaptVoicingForBeat(
            voicingPath[spanIdx],
            candsPerSpan[spanIdx],
            span,
            slot,
            style,
            !!slot?.isGapAfterPlayer,
          );
          const t = pocket.mapTime(bar, ks.b, 'keys');
          const jit = mulberry32(mixSeed(seed, `npkj:${style}:${barIdx}:${ki}`))() - 0.5;
          const pScale = slot ? (slot.playerDense ? 0.78 : (slot.playerBusy ? 0.85 : 1.0)) : (pBar.density > 0.45 ? 0.85 : 1.0);
          const vel = clamp((ks.v * pScale + jit * 0.05) * eVel, 0.30, 0.92);
          const durSec = clamp(ks.d * bar.spb, 0.08, totalLen - t - 0.01);
          if (t >= totalLen - 0.06) continue;

          if ((style === 'neosoul' || style === 'blues') && ks.grace && span.thirdPc != null && barRng() < 0.72) {
            const thirdNote = voicing.midis.find((m) => mod12(m) === span.thirdPc);
            if (thirdNote) {
              const gNote = thirdNote - 1;
              const gt = Math.max(0, t - 0.055);
              events.push({ inst: 'keys', k: 'on', n: gNote, t: gt, v: vel * 0.72 });
              events.push({ inst: 'keys', k: 'off', n: gNote, t: gt + 0.065, t0: gt });
            }
          }

          const roll = ks.roll || 0.006;
          voicing.midis.forEach((n, ni) => {
            const nt = t + ni * roll;
            if (nt >= totalLen - 0.05) return;
            events.push({ inst: 'keys', k: 'on', n, t: nt, v: vel });
            events.push({ inst: 'keys', k: 'off', n, t: Math.min(totalLen - 0.004, nt + durSec), t0: nt });
          });
        }

        // 4. Guitar (genre-specific comping with causal busy-player thinning)
        if (pat.gtr && opts.includeGuitar !== false) {
          const gtrHits = energy <= 1
            ? pat.gtr.filter((gs) => (gs.mute || 0) <= 0.5).slice(0, 2)
            : pat.gtr;
          for (let gi = 0; gi < gtrHits.length; gi++) {
            const gs = gtrHits[gi];
            if (gs.b >= bar.beatsPerBar - 0.02) continue;
            const gb = bar.globalBeat + gs.b;
            const slot = budget.hasPlayer ? budget.slotAt(gb) : null;
            if (slot && slot.playerDense && gi > 0 && gs.b > 0.25) continue;

            const { span } = spanAtBeat(chart, gb + 0.01);
            const t = pocket.mapTime(bar, gs.b, 'gtr');
            const gScale = slot ? (slot.playerDense ? 0.78 : (slot.playerBusy ? 0.88 : 1.0)) : 1.0;
            const jit = mulberry32(mixSeed(seed, `npgj:${style}:${barIdx}:${gi}`))() - 0.5;
            const vel = clamp((gs.v * gScale + jit * 0.06) * eVel, 0.24, 0.88);
            const open = (style === 'rock' || style === 'blues' || style === 'bossa')
              ? [50, 55, 59]
              : [55, 59, 64];
            const slotStart = (style === 'rock' || style === 'blues' || style === 'bossa') ? 2 : 3;
            const pcs = [span.thirdPc ?? span.rootPc, span.seventhPc ?? span.fifthPc ?? span.rootPc, span.tensionPcs?.[0] ?? span.rootPc];
            for (let si = 0; si < 3; si++) {
              const strIdx = slotStart + si;
              const pc = pcs[si];
              let fret = mod12(pc - mod12(open[si])) + (style === 'reggae' ? 6 : 4);
              if (fret > 12) fret -= 12;
              const midi = open[si] + Math.max(0, fret);
              const nt = t + si * (style === 'bossa' ? 0.009 : 0.005);
              if (nt >= totalLen - 0.04) continue;
              events.push({ inst: 'gtr', k: 'pluck', s: strIdx, n: midi, t: nt, v: vel, mute: gs.mute || 0.15 });
              events.push({ inst: 'gtr', k: 'damp', s: strIdx, t: Math.min(totalLen - 0.005, nt + gs.d * bar.spb), fast: (gs.mute || 0) > 0.5 });
            }
          }
        }
      }
    }
  }

  events.sort((a, b) => a.t - b.t || (a.k === 'off' ? -1 : 1));
  return {
    events,
    bars: chart.bars.length,
    barSec: chart.bars[0]?.beatsPerBar * chart.bars[0]?.spb || 2,
    stepSec: (chart.bars[0]?.spb || 0.5) / 4,
    length: totalLen,
    marks: [],
    formPlan: formPlan.summary,
  };
}
