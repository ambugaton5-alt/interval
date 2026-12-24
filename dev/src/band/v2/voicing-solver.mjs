// Open Polyphonic Voicing & Counterpoint Solver (K=12 Beam Search + Strictly Causal Adaptation)
// Solves breathable 3-4 note pianist voicings, common-tone ties, lyrical soprano contour,
// outer-voice counterpoint safety, and 100%-chord-tone fretboard guitar grips.
// Pure isomorphic ES module.
import { clamp, mod12, mulberry32, mixSeed } from './ir.mjs';

export function voicingMean(v) {
  return v.reduce((a, b) => a + b, 0) / Math.max(1, v.length);
}

/**
 * Evaluate internal harmonic clarity & breathability of a single voicing.
 * Penalizes muddy close intervals below E3 (52) and unwanted 2nd rubs on clean/blues/bossa/rock chords.
 */
function internalSpreadPenalty(midis, span, style) {
  if (!midis || midis.length < 2) return 0;
  let pen = 0;
  const allowCluster = style === 'jazz' || style === 'neosoul' || span?.family === 'alt';
  for (let i = 1; i < midis.length; i++) {
    const gap = midis[i] - midis[i - 1];
    // Muddy low-register intervals below E3
    if (midis[i - 1] < 52 && gap < 5) pen += (5 - gap) * 1.4;
    if (midis[i - 1] < 48 && gap < 7) pen += 2.2;
    // Adjacent semitone rub
    if (gap === 1) pen += allowCluster ? 2.4 : 6.0;
    // Adjacent whole-step rub on non-jazz/neosoul styles (keeps blues/bossa/rock/reggae open & airy)
    if (gap === 2 && !allowCluster) pen += 2.2;
    // Excessive hole > 14 semitones between middle voices
    if (gap > 14) pen += (gap - 14) * 0.45;
  }
  const totalSpan = midis[midis.length - 1] - midis[0];
  if (totalSpan > 22) pen += (totalSpan - 22) * 0.55;
  if (midis.length >= 3 && totalSpan < 7 && !allowCluster) pen += 1.6;
  return pen;
}

/**
 * Generate stylistically idiomatic, open & breathable keyboard voicings for a chord span.
 * Preserves 100% guide-tone fidelity (3rd + 7th) by default plus tagged #9-safe and
 * guide-tone relinquishment shells used exclusively under active player cues.
 */
export function generateOpenVoicings(span, style = 'jazz') {
  const r = span.rootPc;
  const third = span.thirdPc;
  const fifth = span.fifthPc;
  const seventh = span.seventhPc;
  const t0 = span.extensionPcs?.[0] ?? (seventh != null ? span.tensionPcs?.[0] : null);
  const t1 = span.tensionPcs?.[1];

  const minMidi = style === 'reggae' ? 56 : style === 'funk' ? 54 : style === 'rock' ? 52 : 48;
  const maxMidi = (style === 'funk' || style === 'reggae') ? 79 : style === 'rock' ? 78 : 76;

  const makeVoicing = (pcs, baseOct = 4, tag = 'A', minLo = 45, maxTop = maxMidi, drop2 = false) => {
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
    if (drop2 && out.length >= 3) {
      const idx = out.length - 2;
      const dropped = out[idx] - 12;
      if (dropped >= minLo) {
        out[idx] = dropped;
        out.sort((a, b) => a - b);
      }
    }
    while (out[out.length - 1] > maxTop && out[0] - 12 >= minLo) {
      for (let i = 0; i < out.length; i++) out[i] -= 12;
    }
    return { midis: out, tag };
  };

  const cands = [];
  if (third != null && seventh != null) {
    // Open 3-note breathable shells (v11 studio blues/jazz/bossa signature: clean, resonant, zero mud)
    const open3A = [third, seventh, t0 ?? fifth ?? r].filter((v, i, a) => v != null && a.indexOf(v) === i);
    const open3B = [seventh, third, t1 ?? fifth ?? t0 ?? r].filter((v, i, a) => v != null && a.indexOf(v) === i);
    // Open 10th / wide spread (e.g. Root/7th low + 3rd + 9th/13th upper)
    const wideA = [third, seventh, t0 ?? r, t1 ?? fifth].filter((v, i, a) => v != null && a.indexOf(v) === i);
    const wideB = [seventh, t0 ?? fifth ?? r, third, t1 ?? r].filter((v, i, a) => v != null && a.indexOf(v) === i);
    // Classic Bill Evans rootless Type A & B
    const aPcs = [third, fifth ?? t0 ?? r, seventh, t0 ?? r].filter((v, i, a) => v != null && a.indexOf(v) === i);
    const bPcs = [seventh, t0 ?? r, third, t1 ?? fifth ?? r].filter((v, i, a) => v != null && a.indexOf(v) === i);

    for (const oct of [3, 4, 5]) {
      cands.push(makeVoicing(open3A, oct, 'openShellA'));
      cands.push(makeVoicing(open3B, oct, 'openShellB'));
      cands.push(makeVoicing(aPcs, oct, 'typeA', 46, maxMidi, style === 'blues' || style === 'bossa'));
      cands.push(makeVoicing(bPcs, oct, 'typeB', 46, maxMidi, style === 'blues' || style === 'bossa'));
      if (wideA.length >= 3) cands.push(makeVoicing(wideA, oct, 'drop2A', 46, maxMidi, true));
      if (wideB.length >= 3) cands.push(makeVoicing(wideB, oct, 'drop2B', 46, maxMidi, true));
      // Rooted 3-note shell reserved for player-takes-bass / muted-bass harmony reinforcement (Phase 24A)
      if (r !== third && r !== seventh) {
        cands.push(makeVoicing([r, third, seventh], oct, 'rootedShellA', 45, maxMidi));
        cands.push(makeVoicing([r, seventh, third], oct, 'rootedShellB', 45, maxMidi));
      }
    }

    // Blues / Gospel signature open 3-note dominant shell + 6/9 (no close-rub 7th-against-root clash)
    if (style === 'blues') {
      const sixPc = mod12(r + 9);
      const b1 = [third, seventh, sixPc].filter((v, i, a) => v != null && a.indexOf(v) === i);
      const b2 = [seventh, third, t0 ?? sixPc].filter((v, i, a) => v != null && a.indexOf(v) === i);
      for (const oct of [3, 4]) {
        cands.push(makeVoicing(b1, oct, 'bluesOpenA', 48, 74, false));
        cands.push(makeVoicing(b2, oct, 'bluesOpenB', 48, 74, false));
      }
    }

    // Low-register #9-safe dominant guide-tone shells (e.g. F#3-C4 or C3-F#3 under player's F4!)
    if (span.family === 'dom' || span.family === 'alt') {
      for (const oct of [2, 3, 4]) {
        cands.push(makeVoicing([third, seventh], oct, 'sharp9Safe', 40, 66));
        cands.push(makeVoicing([seventh, third], oct, 'sharp9Safe', 40, 66));
        if (fifth != null) cands.push(makeVoicing([third, fifth, seventh], oct, 'sharp9Safe', 40, 66));
      }
    }

    // Relinquishment shells (used ONLY when upper-register player carries 3rd or 7th at midi >= 60)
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

    // Rich neo-soul / gospel open quartal & add9 voicings
    if (style === 'neosoul') {
      const nsPcs = [third, seventh, t0 ?? r, t1 ?? fifth].filter((v, i, a) => v != null && a.indexOf(v) === i);
      for (const oct of [3, 4]) {
        const v = makeVoicing(nsPcs, oct, 'neosoul', 45, 76, true);
        if (!v.midis.includes(48 + r) && 48 + r >= 46 && 48 + r < v.midis[0] - 4) v.midis.unshift(48 + r);
        cands.push(v);
      }
    }
  } else {
    // Triads / sus / power chords (open & close inversions)
    const pcs = [r, third, fifth, t0].filter((v, i, a) => v != null && a.indexOf(v) === i);
    for (const oct of [3, 4, 5]) {
      cands.push(makeVoicing(pcs, oct, 'triad0'));
      if (pcs.length >= 3) {
        cands.push(makeVoicing([pcs[1], pcs[2], pcs[0], ...pcs.slice(3)], oct, 'triad1'));
        cands.push(makeVoicing([pcs[2], pcs[0], pcs[1], ...pcs.slice(3)], oct, 'triad2'));
        cands.push(makeVoicing(pcs, oct, 'triadOpen', 48, maxMidi, true));
      }
    }
  }

  // Keep the written colour present even when rootless shells are legal.
  const colours = [...(span.extensionPcs || [])];
  if (span.quality === 'aug7') colours.push(fifth);
  if (colours.length) {
    const pcs = [...new Set([third, seventh, ...colours, ...(seventh == null ? [r, fifth] : [])].filter(n => n != null))];
    for (let i = 0; i < pcs.length; i++) {
      const order = pcs.slice().sort((a, b) => mod12(a - pcs[i]) - mod12(b - pcs[i]));
      cands.push(makeVoicing(order, 4, 'written'));
    }
  }
  const seen = new Set();
  const filtered = cands.filter((c) => {
    // If the player carries a guide or the band has no bass, place the
    // extension above the lower shell. Keep the handoff and the colour.
    if (/^(relinquish|rootedShell)/.test(c.tag)) {
      for (const pc of colours) if (!c.midis.some(n => mod12(n) === pc)) {
        const note = 60 + mod12(pc);
        c.midis.push(note);
        c.midis.sort((a,b) => a-b);
      }
    }
    if (colours.some(pc => !c.midis.some(n => mod12(n) === pc))) return false;
    const lo = c.midis[0], hi = c.midis[c.midis.length - 1];
    const minAllow = c.tag === 'sharp9Safe' ? 40 : minMidi - 4;
    if (lo < minAllow || hi > maxMidi + 2) return false;
    const key = `${c.tag}:${c.midis.join(',')}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
  return filtered.length
    ? filtered
    : [makeVoicing([r, third ?? fifth, seventh].filter((v, i, a) => v != null && a.indexOf(v) === i), 4, 'fallback')];
}

/**
 * Polyphonic voice-leading & counterpoint transition cost between adjacent chord voicings.
 */
export function voiceLeadCost(prevMidis, nextMidis, nextSpan = null, style = 'jazz') {
  let sum = 0;
  let commonTones = 0;
  for (const m of nextMidis) {
    let best = 99;
    for (const p of prevMidis) {
      const d = Math.abs(m - p);
      if (d < best) best = d;
    }
    if (best === 0) commonTones++;
    sum += best;
  }
  const centroidDiff = Math.abs(voicingMean(nextMidis) - voicingMean(prevMidis));

  // Soprano (top voice) lyrical melody contour: stepwise motion preferred; huge leaps strongly penalized
  const prevTop = prevMidis[prevMidis.length - 1];
  const nextTop = nextMidis[nextMidis.length - 1];
  const topJump = Math.abs(nextTop - prevTop);
  let topCost = 0;
  if (topJump === 1 || topJump === 2) topCost = -0.85; // singing stepwise soprano!
  else if (topJump === 0) topCost = -0.30;
  else if (topJump > 5) topCost = (topJump - 5) * 1.55 + (topJump > 8 ? (topJump - 8) * 1.8 : 0);

  // Outer-voice parallel 5ths/octaves penalty
  let parallelPen = 0;
  const prevBot = prevMidis[0], nextBot = nextMidis[0];
  const dBot = nextBot - prevBot, dTop = nextTop - prevTop;
  if (dBot !== 0 && Math.sign(dBot) === Math.sign(dTop)) {
    const ivPrev = mod12(prevTop - prevBot);
    const ivNext = mod12(nextTop - nextBot);
    if ((ivPrev === 7 && ivNext === 7) || (ivPrev === 0 && ivNext === 0)) parallelPen = 1.8;
  }

  // Half-step guide-tone resolution reward (7th->3rd, 3rd->7th)
  let guideBonus = 0;
  if (nextSpan?.guideTones) {
    for (const g of nextSpan.guideTones) {
      if (prevMidis.some((pm) => { const d = mod12(g - mod12(pm)); return d === 1 || d === 11; })) {
        guideBonus += 0.45;
      }
    }
  }

  // Common-tone anchor reward (subtle smooth connection)
  const commonBonus = Math.min(2, commonTones) * (style === 'neosoul' || style === 'bossa' ? 0.55 : 0.35);

  return sum / Math.max(1, nextMidis.length) + centroidDiff * 0.38 + topCost + parallelPen - guideBonus - commonBonus;
}

export function scoreCandidateForSlot(cand, span, slot, baseCenter, preferLower = false, style = 'jazz', spanPlan = null) {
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
  // Subtle harmonic arc elevation: lift soprano register gently on high-pull dominants/contrasts
  if (spanPlan && !pMean && !preferLower) {
    if (spanPlan.leave >= 0.78) targetCenter += 1.4;
    else if (spanPlan.cadenceKind === 'deceptive') targetCenter -= 1.0;
  }

  let cost = Math.abs(vMean - targetCenter) * 0.46 + internalSpreadPenalty(v, span, style);

  // Breathable 3-note preference on blues/bossa/funk for studio clarity
  if ((style === 'blues' || style === 'bossa') && v.length === 3) cost -= 0.75;
  if (style === 'blues' && String(cand.tag || '').startsWith('bluesOpen')) cost -= 0.65;

  // Guard: never drop a guide tone when player is not carrying an upper guide tone
  if (!hasCarried && isRelinquish) {
    cost += 16.0;
  }

  // Phase 24A: When player takes the bass register (< MIDI 50 or bass muted), keep root + 3rd/7th clarity unmistakable;
  // otherwise prefer rootless Bill Evans / open shells so piano never crowds the bassist's root.
  const isRootedShell = String(cand.tag || '').startsWith('rootedShell');
  if (slot?.reinforceHarmony && span) {
    const hasRoot = v.some((m) => mod12(m) === span.rootPc);
    const hasGuide = (span.thirdPc != null && v.some((m) => mod12(m) === span.thirdPc))
      || (span.seventhPc != null && v.some((m) => mod12(m) === span.seventhPc));
    if (hasRoot && hasGuide) cost -= 5.5;
    else if (!hasRoot) cost += 6.0;
  } else if (isRootedShell) {
    cost += 4.2;
  }

  // Reserve bare 2-note sharp9Safe shells for active #9 clashes or dense player crowding
  // (when player is quiet, jazz/neosoul pianists play lush 3-4 note voicings, then thin cleanly under dense solos!)
  if (cand.tag === 'sharp9Safe' && !slot?.sharp9Clash && !slot?.playerDense) {
    cost += 5.5;
  }
  if (slot?.playerDense) {
    if (v.length <= 2) cost -= 2.4;
    else if (v.length >= 4) cost += 2.2;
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
        cost -= 10.5;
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
 * Strictly causal K=12 beam-search multi-bar voicing planner with chart-only backward lookahead.
 * Zero future player leakage: Step A sees ONLY the written chart; Step B expands K=12 causal beams
 * forward using only already-started player notes (`budget.slotAt(sp.globalBeat)`).
 */
export function solveOpenVoicingPath(chart, style, rng, formPlan, budget, beamWidth = 12) {
  const spans = chart.spans || [];
  if (!spans.length) return { chosen: [], candsPerSpan: [] };

  const baseCenter = style === 'reggae' ? 67 : style === 'funk' ? 65 : style === 'rock' ? 63 : style === 'neosoul' ? 61 : style === 'blues' ? 59 : 60;
  const candsPerSpan = spans.map((sp) => generateOpenVoicings(sp, style));
  const noisePerSpan = spans.map((sp, i) => {
    const spRng = mulberry32(mixSeed(Math.round(rng() * 1e6), 'vp:' + i));
    return candsPerSpan[i].map(() => spRng() * 0.42);
  });

  // Step A: Chart-only backward DP cost-to-go (zero playerEvents => strictly causal!)
  const chartFuture = Array.from({ length: spans.length }, (_, i) => new Float64Array(candsPerSpan[i].length));
  for (let i = spans.length - 2; i >= 0; i--) {
    const cCur = candsPerSpan[i];
    const cNext = candsPerSpan[i + 1];
    const spNext = spans[i + 1];
    for (let j = 0; j < cCur.length; j++) {
      let bestNext = Infinity;
      for (let k = 0; k < cNext.length; k++) {
        const relGuard = String(cNext[k].tag || '').startsWith('relinquish') ? 16.0 : 0;
        const nextMean = voicingMean(cNext[k].midis);
        const stepCost = voiceLeadCost(cCur[j].midis, cNext[k].midis, spNext, style)
          + Math.abs(nextMean - baseCenter) * 0.24
          + internalSpreadPenalty(cNext[k].midis, spNext, style) * 0.5
          + relGuard + chartFuture[i + 1][k] * 0.45;
        if (stepCost < bestNext) bestNext = stepCost;
      }
      chartFuture[i][j] = bestNext;
    }
  }

  // Step B: True K-beam DP when no live player is present (eliminates greedy local voice-leading traps);
  // strictly causal forward commit when budget.hasPlayer is true (preserves zero future player leakage).
  const chosen = new Array(spans.length);
  const firstVoicingByBar = new Map();

  if (!budget?.hasPlayer && beamWidth > 1) {
    const K = Math.max(1, beamWidth);
    const bar0Plan = formPlan?.bars?.[spans[0].barIdx];
    const sp0Plan = formPlan?.spans?.[0] || null;
    let beam = candsPerSpan[0].map((cand, j) => ({
      spanIdx: 0,
      candIdx: j,
      cand,
      cost: scoreCandidateForSlot(cand, spans[0], null, baseCenter, false, style, sp0Plan)
        + chartFuture[0][j] * 0.45
        + noisePerSpan[0][j],
      staticTopRun: 0,
      prev: null,
      barFirsts: new Map([[spans[0].barIdx, cand]]),
    }));
    beam.sort((a, b) => a.cost - b.cost);
    beam = beam.slice(0, K);

    for (let i = 1; i < spans.length; i++) {
      const sp = spans[i];
      const spPlan = formPlan?.spans?.[i] || null;
      const cands = candsPerSpan[i];
      const barPlan = formPlan?.bars?.[sp.barIdx];
      const nextBeam = [];

      for (const state of beam) {
        const prevPlayed = state.cand;
        const prevTop = prevPlayed.midis[prevPlayed.midis.length - 1];
        const recallVoicing = (barPlan?.recallBarIdx != null) ? state.barFirsts.get(barPlan.recallBarIdx) : null;
        const recallMean = recallVoicing ? voicingMean(recallVoicing.midis) : null;

        for (let j = 0; j < cands.length; j++) {
          const cand = cands[j];
          let stepCost = scoreCandidateForSlot(cand, sp, null, baseCenter, false, style, spPlan)
            + voiceLeadCost(prevPlayed.midis, cand.midis, sp, style)
            + noisePerSpan[i][j];
          const nextTop = cand.midis[cand.midis.length - 1];
          const nextStatic = nextTop === prevTop ? state.staticTopRun + 1 : 0;
          if (!barPlan?.isModalVamp && nextTop === prevTop && state.staticTopRun >= 3) {
            stepCost += 1.25;
          }
          if (recallVoicing) {
            if (cand.tag === recallVoicing.tag) stepCost -= 1.1;
            if (Math.abs(voicingMean(cand.midis) - recallMean) <= 2.5) stepCost -= 1.2;
          }
          const barFirsts = state.barFirsts.has(sp.barIdx) ? state.barFirsts : new Map(state.barFirsts).set(sp.barIdx, cand);
          nextBeam.push({
            spanIdx: i,
            candIdx: j,
            cand,
            cost: state.cost + stepCost,
            staticTopRun: nextStatic,
            prev: state,
            barFirsts,
          });
        }
      }
      nextBeam.sort((a, b) => a.cost - b.cost);
      // Keep top-K distinct current candidate voicings where possible for diversity
      const kept = [];
      const seenCand = new Set();
      for (const st of nextBeam) {
        if (kept.length >= K) break;
        if (!seenCand.has(st.candIdx) || nextBeam.length <= K) {
          kept.push(st);
          seenCand.add(st.candIdx);
        }
      }
      beam = kept.length ? kept : nextBeam.slice(0, K);
    }

    const bestPath = new Array(spans.length);
    let cur = beam[0];
    while (cur) {
      bestPath[cur.spanIdx] = cur.cand;
      cur = cur.prev;
    }
    for (let i = 0; i < spans.length; i++) {
      const prevPlayed = i > 0 ? bestPath[i - 1] : null;
      const tiedPitches = prevPlayed
        ? bestPath[i].midis.filter((m) => prevPlayed.midis.includes(m))
        : [];
      chosen[i] = { ...bestPath[i], tiedPitches };
    }
    return { chosen, candsPerSpan };
  }

  let staticTopRun = 0;
  for (let i = 0; i < spans.length; i++) {
    const sp = spans[i];
    const spPlan = formPlan?.spans?.[i] || null;
    const cands = candsPerSpan[i];
    const onsetSlot = budget?.hasPlayer ? budget.slotAt(sp.globalBeat) : null;
    const barPlan = formPlan?.bars?.[sp.barIdx];
    const recallVoicing = (barPlan?.recallBarIdx != null) ? firstVoicingByBar.get(barPlan.recallBarIdx) : null;
    const recallMean = recallVoicing ? voicingMean(recallVoicing.midis) : null;
    const prevPlayed = i > 0 ? chosen[i - 1] : null;
    const prevTop = prevPlayed ? prevPlayed.midis[prevPlayed.midis.length - 1] : null;

    let bestCost = Infinity;
    let bestCand = cands[0];

    for (let j = 0; j < cands.length; j++) {
      const cand = cands[j];
      let cost = scoreCandidateForSlot(cand, sp, onsetSlot, baseCenter, false, style, spPlan)
        + chartFuture[i][j] * 0.45
        + noisePerSpan[i][j];

      if (prevPlayed) {
        cost += voiceLeadCost(prevPlayed.midis, cand.midis, sp, style);
        const nextTop = cand.midis[cand.midis.length - 1];
        if (!barPlan?.isModalVamp && nextTop === prevTop && staticTopRun >= 3) {
          cost += 1.25;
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

    const bestTop = bestCand.midis[bestCand.midis.length - 1];
    staticTopRun = (prevTop != null && bestTop === prevTop) ? staticTopRun + 1 : 0;
    const tiedPitches = prevPlayed
      ? bestCand.midis.filter((m) => prevPlayed.midis.includes(m))
      : [];
    chosen[i] = { ...bestCand, tiedPitches };
    if (!firstVoicingByBar.has(sp.barIdx)) firstVoicingByBar.set(sp.barIdx, chosen[i]);
  }

  return { chosen, candsPerSpan };
}

/**
 * Dynamically re-voice an individual comp hit on a causal half-beat slot when
 * mid-bar player activity triggers #9 cross-relation, upper-register guide-tone
 * relinquishment, unmasking, or a lower-register gap answer.
 */
export function adaptOpenVoicingForBeat(baseVoicing, cands, span, slot, style = 'jazz', preferLower = false, spanPlan = null) {
  if (!cands || !cands.length) return baseVoicing;
  if (!slot && !preferLower) return baseVoicing;
  const needsAdapt = preferLower
    || !!slot?.reinforceHarmony
    || !!slot?.sharp9Clash
    || (slot?.carriedGuidePcs?.length > 0)
    || (slot?.playerMidis?.length > 0);
  if (!needsAdapt) return baseVoicing;

  const baseCenter = style === 'reggae' ? 67 : style === 'funk' ? 65 : style === 'rock' ? 63 : style === 'neosoul' ? 61 : style === 'blues' ? 59 : 60;
  let best = baseVoicing;
  let bestCost = Infinity;

  for (const cand of cands) {
    const c = scoreCandidateForSlot(cand, span, slot, baseCenter, preferLower, style, spanPlan)
      + voiceLeadCost(baseVoicing.midis, cand.midis, span, style) * 0.25;
    if (c < bestCost) {
      bestCost = c;
      best = cand;
    }
  }
  return best;
}

/**
 * Emit humanized piano/EP comp events for a voicing with:
 * - Natural per-finger micro-roll (5..9 ms, bottom-to-top)
 * - Soft-layer `lv` velocity shading (0 = velvety pp/mp, 1 = warm mf, 2 = bright f)
 * - Gentle top-voice singing weight (+4% velocity on melody voice)
 */
export function emitKeyboardVoicing(events, voicing, { t, durSec, vel, totalLen, roll = 0.0065, style = 'jazz', isPad = false, softTies = false }) {
  const midis = voicing?.midis || [];
  if (!midis.length || t >= totalLen - 0.055 || durSec < 0.06) return;
  const tiedSet = softTies && Array.isArray(voicing?.tiedPitches) && voicing.tiedPitches.length
    ? new Set(voicing.tiedPitches)
    : null;
  // Normalized 0..1 dynamic touch layer for playInst() (velvety soft layer on quiet comping, warm mf in middle)
  const lv = +(vel < 0.56 ? clamp(vel * 0.88, 0.28, 0.48) : vel < 0.77 ? clamp(vel * 0.94, 0.52, 0.72) : clamp(vel, 0.76, 0.94)).toFixed(3);
  const baseRoll = style === 'neosoul' ? Math.max(roll, 0.009)
    : style === 'bossa' ? Math.max(roll, 0.008)
    : style === 'blues' ? Math.max(roll, 0.0055)
    : roll;

  for (let ni = 0; ni < midis.length; ni++) {
    const n = midis[ni];
    const isTied = !!(tiedSet && tiedSet.has(n));
    const nt = t + ni * (isTied ? baseRoll * 0.6 : baseRoll);
    if (nt >= totalLen - 0.045) continue;
    const isTop = ni === midis.length - 1;
    const isBot = ni === 0;
    const tieScale = isTied ? 0.80 : 1.0;
    const voiceVel = clamp(vel * (isTop ? 1.04 : isBot ? 0.96 : 0.94) * tieScale, 0.24, 0.94);
    const evOn = { inst: 'keys', k: 'on', n, t: nt, v: +voiceVel.toFixed(3), lv, ...(isTied ? { tie: true } : null) };
    if (isPad) evOn.atk = 22;
    events.push(evOn);
    events.push({ inst: 'keys', k: 'off', n, t: Math.min(totalLen - 0.004, nt + durSec), t0: nt });
  }
}

/**
 * Verified 100%-chord-tone playable fretboard guitar chord grip helper.
 * Picks idiomatic string sets & fret positions that avoid clashing with piano's mid-range.
 */
export function solveGuitarChordGrip(span, hand, { timeSec = 0, style = 'rock', preferHigh = false } = {}) {
  const pcs = [];
  if (span.thirdPc != null) pcs.push(span.thirdPc);
  if (span.seventhPc != null) pcs.push(span.seventhPc);
  else if (span.fifthPc != null) pcs.push(span.fifthPc);
  if (style === 'funk' || style === 'reggae') {
    // A compact upper-string grip can put an inferred ninth a semitone
    // below a minor third. Leave optional colour to the open keyboard part.
    pcs.push(span.extensionPcs?.[0] ?? (pcs.includes(span.fifthPc) ? span.rootPc : span.fifthPc) ?? span.rootPc);
  } else {
    pcs.push(span.rootPc);
    if (span.fifthPc != null && !pcs.includes(span.fifthPc) && style === 'rock') pcs.push(span.fifthPc);
  }
  const uniq = pcs.filter((v, i, a) => v != null && a.indexOf(v) === i).slice(0, 3);
  const warmMid = !preferHigh && (style === 'rock' || style === 'blues' || style === 'bossa');
  return hand.placeChordGrip(uniq, {
    timeSec,
    minStr: warmMid ? 2 : 3,
    maxStr: warmMid ? 4 : 5,
    minFret: style === 'reggae' ? 5 : preferHigh ? 5 : 3,
    maxFret: 11,
    maxSpan: 4,
  });
}
