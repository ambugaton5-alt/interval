// Deterministic Viterbi DP Melodic Phrase Planner for PartnerV2
// Plans singing, harmonically anchored, rhythmically breathing phrases over live chord charts.
// Pure isomorphic ES module.
import { clamp, mod12 } from './ir.mjs';
import { spanAtBeat } from './idioms.mjs';

function isStrongBeat(beatInBar) {
  const frac = beatInBar - Math.floor(beatInBar + 1e-6);
  return frac < 0.09 || Math.abs(frac - 0.5) < 0.06;
}

/**
 * Build candidate melodic pitches at a given chord span & beat position.
 * Strong beats favor chord tones & style colors; weak beats also admit chromatic approaches & scale tones.
 */
function buildPitchCandidates(span, nextSpan, beatInBar, range, style, isLast, isCadence) {
  const [lo, hi] = range;
  const chordSet = new Set(
    [span?.rootPc, span?.thirdPc, span?.fifthPc, span?.seventhPc].filter((x) => x != null),
  );
  const guideSet = new Set([span?.thirdPc, span?.seventhPc].filter((x) => x != null));
  const colorSet = new Set((span?.tensionPcs || []).filter((x) => x != null));
  const scaleSet = new Set((span?.scalePcs || [...chordSet]).filter((x) => x != null));

  // Style-specific expressive pitch classes (blue notes in blues/funk/jazz, Phrygian b2 in metal)
  const blueSet = new Set();
  if (span && (style === 'blues' || style === 'jazz' || style === 'funk' || style === 'neosoul')) {
    blueSet.add(mod12(span.rootPc + 3)); // b3 blue note
    blueSet.add(mod12(span.rootPc + 6)); // b5 blue note
  }
  if (span && style === 'metal') {
    blueSet.add(mod12(span.rootPc + 1)); // Phrygian b2
    blueSet.add(mod12(span.rootPc + 6)); // tritone tension
  }

  const nextTargets = new Set(
    [nextSpan?.rootPc, nextSpan?.thirdPc, nextSpan?.fifthPc].filter((x) => x != null),
  );
  const strong = isStrongBeat(beatInBar);
  const cands = [];

  for (let m = lo; m <= hi; m++) {
    const pc = mod12(m);
    const isChord = chordSet.has(pc);
    const isGuide = guideSet.has(pc);
    const isColor = colorSet.has(pc);
    const isScale = scaleSet.has(pc);
    const isBlue = blueSet.has(pc);
    const isApproach = !isChord && (nextTargets.has(mod12(pc + 1)) || nextTargets.has(mod12(pc - 1)));

    if (isLast) {
      // Landing note must be a stable chord tone or lyrical 9th (especially on cadences)
      if (!isChord && !(isColor && !isCadence)) continue;
    } else if (strong) {
      if (!isChord && !isColor && !isScale && !isBlue) continue;
    } else {
      if (!isChord && !isColor && !isScale && !isBlue && !isApproach) continue;
    }

    let nodeCost = 0;
    if (isGuide) nodeCost -= 1.4;
    else if (isChord) nodeCost -= 1.05;
    else if (isColor) nodeCost -= 0.45;
    else if (isBlue) nodeCost += strong ? 0.35 : -0.15;
    else if (isScale) nodeCost += strong ? 0.65 : 0.1;
    else if (isApproach) nodeCost += strong ? 2.6 : 0.25;

    if (isLast && isCadence) {
      if (pc === span?.thirdPc || pc === span?.rootPc) nodeCost -= 1.8;
      else if (pc === span?.fifthPc) nodeCost -= 0.8;
      else nodeCost += 1.2;
    }

    cands.push({ midi: m, pc, isChord, isGuide, isBlue, isApproach, nodeCost });
  }

  return cands.length ? cands : [{ midi: clamp(60 + (span?.rootPc || 0), lo, hi), pc: span?.rootPc || 0, isChord: true, isGuide: false, isBlue: false, isApproach: false, nodeCost: 0 }];
}

/**
 * Deterministic Viterbi DP melodic phrase planner over a sequence of rhythm slots.
 * Takes optional `hintNotes` (from Factor Oracle, user motif, or genre idiom) as soft contour priors
 * so recognizable motivic ideas stay coherent while every note sings against the live harmony.
 */
function barBeatAt(chart, globalBeat) {
  const bars = chart?.bars || [];
  for (let i = bars.length - 1; i >= 0; i--) {
    if (globalBeat >= bars[i].globalBeat - 1e-4) {
      return Math.max(0, globalBeat - bars[i].globalBeat);
    }
  }
  return Math.max(0, globalBeat % Math.max(1, chart?.bars?.[0]?.beatsPerBar || 4));
}

export function planMelodicPhrase({
  chart,
  startBeat = 0,
  slots = [],
  range = [52, 81],
  targetCentroid = 66,
  intent = 'develop',
  style = 'jazz',
  isCadence = false,
  avoidPlayerMidis = [],
  seed = 1,
} = {}) {
  if (!slots || !slots.length || !chart?.spans?.length) return [];

  const n = slots.length;
  const avoidSet = avoidPlayerMidis || [];
  const lattice = [];

  for (let i = 0; i < n; i++) {
    const sl = slots[i];
    const gb = startBeat + sl.beatOffset;
    const span = spanAtBeat(chart, gb);
    const nextGb = i + 1 < n ? startBeat + slots[i + 1].beatOffset : gb + 0.5;
    const nextSpan = spanAtBeat(chart, nextGb);
    const beatInBar = barBeatAt(chart, gb);
    const isLast = i === n - 1;
    const cands = buildPitchCandidates(span, nextSpan, beatInBar, range, style, isLast, isCadence || intent === 'cadence');

    // Arch target rises smoothly toward 60% of phrase and resolves down toward cadence
    const phase = n > 1 ? i / (n - 1) : 0.5;
    const archShift = intent === 'cadence'
      ? (1 - phase) * 3.5 - 1.5
      : Math.sin(phase * Math.PI) * 3.2 - 0.8;
    const localCenter = clamp(targetCentroid + archShift, range[0] + 4, range[1] - 4);

    // Apply per-slot hint, register arch, and player-clash repulsion
    const scored = cands.map((c) => {
      let cost = c.nodeCost + Math.abs(c.midi - localCenter) * 0.22;
      if (Number.isFinite(sl.midiHint)) {
        const dist = Math.abs(c.midi - sl.midiHint);
        const hintWeight = intent === 'echo' ? 0.55 : intent === 'develop' ? 0.38 : 0.22;
        cost += Math.min(12, dist) * hintWeight;
      }
      if (avoidSet.length) {
        for (const pm of avoidSet) {
          const d = Math.abs(c.midi - pm);
          if (d === 0) cost += 4.2;
          else if (d <= 2) cost += 2.6;
        }
      }
      // Tiny deterministic tie-breaker
      cost += (((c.midi * 31 + i * 17 + seed) & 15) / 160);
      return { ...c, baseCost: cost, span };
    });
    lattice.push(scored);
  }

  // Forward Viterbi DP
  const dp = lattice.map((col) => new Float64Array(col.length));
  const back = lattice.map((col) => new Int32Array(col.length).fill(-1));

  for (let j = 0; j < lattice[0].length; j++) {
    dp[0][j] = lattice[0][j].baseCost;
  }

  for (let i = 1; i < n; i++) {
    const prevCol = lattice[i - 1];
    const curCol = lattice[i];
    const hintDelta = slots[i].deltaFromPrev;
    const hasHintDelta = Number.isFinite(hintDelta) && hintDelta !== 0;

    for (let j = 0; j < curCol.length; j++) {
      const cur = curCol[j];
      let bestCost = Infinity;
      let bestPrev = 0;

      for (let k = 0; k < prevCol.length; k++) {
        const prev = prevCol[k];
        const delta = cur.midi - prev.midi;
        const absD = Math.abs(delta);
        let trans = 0;

        if (absD === 0) trans += (intent === 'echo' ? 0.55 : 1.45); // keep rhythmic repeats recognizable on echo
        else if (absD <= 2) trans -= 0.75; // lyrical stepwise motion
        else if (absD <= 4) trans -= 0.35; // warm 3rd skips
        else if (absD <= 7) trans += 0.35; // expressive 4th/5th leaps
        else if (absD <= 10) trans += 1.9;
        else trans += 4.8 + (absD - 10) * 0.6;

        // Big reward when weak-beat chromatic approach or blue note resolves by half-step into chord tone
        if ((prev.isApproach || prev.isBlue) && cur.isChord && absD === 1) {
          trans -= 2.2;
        }
        // Penalize unresolved chromatic approach jumping away
        if (prev.isApproach && absD > 2) {
          trans += 2.8;
        }
        // Soft contour preservation for echo/develop intents
        if (hasHintDelta) {
          const sameDir = Math.sign(delta) === Math.sign(hintDelta);
          trans += sameDir ? -0.55 : 0.75;
        }

        const total = dp[i - 1][k] + cur.baseCost + trans;
        if (total < bestCost) {
          bestCost = total;
          bestPrev = k;
        }
      }
      dp[i][j] = bestCost;
      back[i][j] = bestPrev;
    }
  }

  // Backtrack optimal melodic line
  let bestEnd = 0;
  for (let j = 1; j < lattice[n - 1].length; j++) {
    if (dp[n - 1][j] < dp[n - 1][bestEnd]) bestEnd = j;
  }
  const picked = new Array(n);
  let curIdx = bestEnd;
  for (let i = n - 1; i >= 0; i--) {
    picked[i] = lattice[i][curIdx];
    curIdx = back[i][curIdx];
    if (curIdx < 0) curIdx = 0;
  }

  return slots.map((sl, i) => {
    const p = picked[i];
    let bendSemis = sl.bendSemis || 0;
    // Expressive blues/rock guitar half-step micro-bend on held b3 blue notes
    if (!bendSemis && (style === 'blues' || style === 'rock') && p.isBlue && (sl.durBeats || 0.4) >= 0.65 && i < n - 1) {
      bendSemis = 0.5;
    }
    return {
      beatOffset: sl.beatOffset,
      durBeats: sl.durBeats ?? 0.45,
      midi: p.midi,
      vel: clamp(sl.vel ?? (i === n - 1 ? 0.76 : 0.78), 0.40, 0.94),
      bendSemis,
    };
  });
}
