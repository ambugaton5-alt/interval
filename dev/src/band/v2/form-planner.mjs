// Multi-bar harmonic arc planner & causal beat-level register/density budget.
// Upgraded with 3-chord-window functional expression (authentic, deceptive, backdoor, tritoneSub,
// secondaryDom, plagal, modalVamp, chromaticLine) + enter/leave intensity for expressive arranging.
// Pure isomorphic ES module (zero Node-only imports).
import { clamp, mod12 } from './ir.mjs';

function chordSignature(span) {
  if (!span) return 'none';
  return `${span.rootPc}:${span.family || span.quality || 'maj'}`;
}

function guideResolutionBetween(span, nextSpan) {
  if (!span || !nextSpan) return null;
  const pairs = [
    [span.seventhPc, nextSpan.thirdPc],
    [span.thirdPc, nextSpan.seventhPc],
    [span.thirdPc, nextSpan.rootPc],
  ];
  for (const [fromPc, toPc] of pairs) {
    if (fromPc == null || toPc == null) continue;
    const diff = mod12(toPc - fromPc);
    if (diff === 1 || diff === 11) {
      return { fromPc, toPc };
    }
  }
  return null;
}

/**
 * Analyze multi-bar harmonic function, 3-chord-window cadential expression, modal vamps,
 * and section-level phrase roles (`establish` / `develop` / `contrast` / `return` / `cadence`).
 */
export function analyzeHarmonicArc(chart, opts = {}) {
  const spans = Array.isArray(chart?.spans) ? chart.spans : [];
  const bars = Array.isArray(chart?.bars) ? chart.bars : [];
  const practiceSteady = !!opts.practiceSteady;

  // 1. Classify functional pull across 3-chord windows (prevSpan -> sp -> nextSpan)
  const spanPlans = spans.map((sp, i) => {
    const prevSpan = spans.length ? spans[(i - 1 + spans.length) % spans.length] : null;
    const nextSpan = spans.length ? spans[(i + 1) % spans.length] : null;
    const isChartEnd = i === spans.length - 1;
    const tonicPc = sp.key?.tonicPc ?? chart?.defaultKey?.tonicPc ?? 0;
    const isDom = sp.family === 'dom' || sp.family === 'alt';
    const prevIsDom = !!(prevSpan && (prevSpan.family === 'dom' || prevSpan.family === 'alt'));
    const resolvesDown5th = !!(nextSpan && nextSpan.rootPc !== sp.rootPc && mod12(sp.rootPc - nextSpan.rootPc) === 7);
    const isTritoneSub = !!(isDom && nextSpan && mod12(sp.rootPc - nextSpan.rootPc) === 1);
    const isBackdoor = !!(isDom && nextSpan && mod12(nextSpan.rootPc - sp.rootPc) === 2 && nextSpan.rootPc === tonicPc);
    const isDeceptive = !!(isDom && nextSpan && (mod12(nextSpan.rootPc - sp.rootPc) === 2 || mod12(nextSpan.rootPc - sp.rootPc) === 1) && nextSpan.rootPc !== tonicPc && (nextSpan.family === 'min' || nextSpan.family === 'maj'));
    const isPlagal = !!(!isDom && nextSpan && mod12(sp.rootPc - tonicPc) === 5 && nextSpan.rootPc === tonicPc);
    const bassStep = nextSpan ? mod12(nextSpan.bassPc - sp.bassPc) : 0;
    const isChromaticBass = !!(nextSpan && (bassStep === 1 || bassStep === 11));
    const guideResolution = guideResolutionBetween(sp, nextSpan);

    let func = 'diatonicOrBorrowed';
    let pullTargetPc = null;
    let leadingTonePc = null;
    let cadenceKind = 'passing';

    if ((isDom && resolvesDown5th && nextSpan.rootPc === tonicPc) || isTritoneSub) {
      func = 'cadentialV';
      pullTargetPc = nextSpan.rootPc;
      leadingTonePc = sp.thirdPc ?? null;
      cadenceKind = isTritoneSub ? 'tritoneSub' : 'authentic';
    } else if (isBackdoor) {
      func = 'cadentialV';
      pullTargetPc = nextSpan.rootPc;
      leadingTonePc = sp.thirdPc ?? null;
      cadenceKind = 'backdoor';
    } else if (isDom && resolvesDown5th && nextSpan.rootPc !== tonicPc && sp.rootPc !== tonicPc) {
      func = 'secondaryDom';
      pullTargetPc = nextSpan.rootPc;
      leadingTonePc = sp.thirdPc ?? null;
      cadenceKind = 'secondaryDom';
    } else if (isDeceptive) {
      func = 'secondaryDom';
      pullTargetPc = nextSpan.rootPc;
      leadingTonePc = sp.thirdPc ?? null;
      cadenceKind = 'deceptive';
    } else if (
      (sp.family === 'min' || sp.family === 'hdim')
      && resolvesDown5th
      && nextSpan
      && (nextSpan.family === 'dom' || nextSpan.family === 'alt')
    ) {
      func = 'predominant';
      pullTargetPc = nextSpan.rootPc;
      leadingTonePc = null;
      cadenceKind = 'predominant';
    } else if (isPlagal) {
      cadenceKind = 'plagal';
      pullTargetPc = tonicPc;
    } else if (isChromaticBass) {
      cadenceKind = 'chromaticLine';
      pullTargetPc = nextSpan.bassPc;
    }

    // Arrival intensity (`enter`) and forward departure tension (`leave`)
    const arrivedFromV = !!(prevIsDom && (mod12(prevSpan.rootPc - sp.rootPc) === 7 || mod12(prevSpan.rootPc - sp.rootPc) === 1));
    const enter = arrivedFromV ? (sp.rootPc === tonicPc ? 0.92 : 0.78)
      : (sp.rootPc === tonicPc ? 0.68 : 0.54);
    const leave = func === 'cadentialV' ? 0.92
      : func === 'secondaryDom' ? 0.80
      : func === 'predominant' ? 0.68
      : cadenceKind === 'plagal' ? 0.62
      : cadenceKind === 'chromaticLine' ? 0.66
      : 0.44;

    return {
      spanIdx: i,
      barIdx: sp.barIdx ?? 0,
      func,
      cadenceKind,
      enter: +enter.toFixed(3),
      leave: +leave.toFixed(3),
      pullTargetPc,
      leadingTonePc,
      guideResolution,
      guideTargetPc: guideResolution?.toPc ?? nextSpan?.thirdPc ?? null,
      preserveModalColor: false,
      isChartEnd,
    };
  });

  // 2. Modal / dominant vamp & pedal protection:
  // (a) >= 3 consecutive bars on identical chord signature (including static E7/E9 funk & blues vamps), OR
  // (b) >= 4 consecutive bars containing <= 2 distinct signatures and zero resolving cadential/secondary dominants.
  const barSigs = bars.map((bar) => (bar.spans || []).map(chordSignature).join('+'));
  let runStart = 0;
  for (let b = 1; b <= bars.length; b++) {
    const sameSig = b < bars.length && barSigs[b] === barSigs[runStart] && !(bars[b].spans || []).some((s) => {
      const idx = spans.indexOf(s);
      const f = idx >= 0 ? spanPlans[idx].func : '';
      return f === 'cadentialV' || f === 'secondaryDom';
    });
    if (!sameSig) {
      const runLen = b - runStart;
      if (runLen >= 3) {
        for (let k = runStart; k < b; k++) {
          for (const sp of (bars[k].spans || [])) {
            const spPlan = spanPlans.find((p) => p.barIdx === k && p.spanIdx === spans.indexOf(sp));
            if (spPlan) {
              spPlan.func = 'modalVamp';
              spPlan.cadenceKind = 'modalVamp';
              spPlan.preserveModalColor = true;
              spPlan.pullTargetPc = null;
              spPlan.leadingTonePc = null;
              spPlan.leave = 0.34;
            }
          }
        }
      }
      runStart = b;
    }
  }

  // Also check 2-chord non-dominant oscillation runs (>= 4 bars)
  let oscStart = 0;
  while (oscStart < bars.length) {
    const pairSigs = new Set();
    let end = oscStart;
    while (end < bars.length) {
      const bar = bars[end];
      const hasDom = (bar.spans || []).some((s) => {
        const idx = spans.indexOf(s);
        const f = idx >= 0 ? spanPlans[idx].func : '';
        return f === 'cadentialV' || f === 'secondaryDom';
      });
      if (hasDom) break;
      const trial = new Set(pairSigs);
      for (const s of (bar.spans || [])) trial.add(chordSignature(s));
      if (trial.size > 2) break;
      for (const s of (bar.spans || [])) pairSigs.add(chordSignature(s));
      end++;
    }
    if (end - oscStart >= 4 && pairSigs.size <= 2) {
      for (let k = oscStart; k < end; k++) {
        for (const sp of (bars[k].spans || [])) {
          const idx = spans.indexOf(sp);
          if (idx >= 0) {
            spanPlans[idx].func = 'modalVamp';
            spanPlans[idx].cadenceKind = 'modalVamp';
            spanPlans[idx].preserveModalColor = true;
            spanPlans[idx].pullTargetPc = null;
            spanPlans[idx].leadingTonePc = null;
            spanPlans[idx].leave = 0.34;
          }
        }
      }
    }
    oscStart = Math.max(oscStart + 1, end + 1);
  }

  const barModalFlags = bars.map((bar) =>
    (bar.spans || []).length > 0 && (bar.spans || []).every((sp) => {
      const idx = spans.indexOf(sp);
      return idx >= 0 && spanPlans[idx].preserveModalColor;
    }),
  );
  const modalCount = barModalFlags.filter(Boolean).length;
  const isModalVamp = bars.length > 0 && (modalCount / bars.length) >= 0.75;

  // 3. Multi-bar section grouping & phraseRoles (establish / develop / contrast / return / cadence)
  const uniqueSections = new Set(bars.map((b) => b.si ?? 0));
  const groups = [];
  if (uniqueSections.size > 1) {
    let cur = [];
    for (let b = 0; b < bars.length; b++) {
      if (cur.length && (bars[b].si ?? 0) !== (bars[cur[0]].si ?? 0)) {
        groups.push(cur);
        cur = [b];
      } else {
        cur.push(b);
      }
    }
    if (cur.length) groups.push(cur);
  } else {
    const groupSize = bars.length >= 16 ? 8 : (bars.length >= 8 ? 4 : bars.length);
    for (let b = 0; b < bars.length; b += Math.max(1, groupSize)) {
      const g = [];
      for (let k = 0; k < groupSize && b + k < bars.length; k++) g.push(b + k);
      groups.push(g);
    }
  }

  const groupSigs = groups.map((g) => {
    const head = g.slice(0, Math.min(4, g.length));
    return head.map((bi) => chordSignature(bars[bi]?.spans?.[0])).join('|');
  });
  const openSig = groupSigs[0] || '';
  const openTonicPc = bars[0]?.spans?.[0]?.rootPc ?? bars[0]?.key?.tonicPc ?? chart?.defaultKey?.tonicPc ?? 0;

  let sawContrast = false;
  const barPlans = new Array(bars.length);

  for (let gi = 0; gi < groups.length; gi++) {
    const g = groups[gi];
    const sig = groupSigs[gi];
    const firstBar = bars[g[0]];
    const firstRoot = firstBar?.spans?.[0]?.rootPc;
    let baseRole = 'establish';

    if (gi === 0) {
      baseRole = 'establish';
    } else if (sig === openSig && !sawContrast && gi < groups.length - 1) {
      baseRole = 'develop';
    } else if ((sawContrast && (sig === openSig || (gi === groups.length - 1 && firstRoot === openTonicPc)))
      || (gi === groups.length - 1 && groups.length >= 3 && sig === openSig)) {
      baseRole = 'return';
    } else if (sig !== openSig || (firstBar?.secName || '').toLowerCase().includes('bridge') || gi === Math.max(1, groups.length - 2)) {
      baseRole = 'contrast';
      sawContrast = true;
    } else {
      baseRole = 'develop';
    }

    for (let k = 0; k < g.length; k++) {
      const bIdx = g[k];
      const bar = bars[bIdx];
      const isGroupLast = k === g.length - 1;
      const isPhraseEnd = (bar.secBarIdx % 4 === 3) || bar.secBarIdx === bar.secBarCount - 1;
      const barSpans = (bar.spans || []).map((sp) => spanPlans[spans.indexOf(sp)]).filter(Boolean);
      const hasPull = barSpans.some((p) => p.func === 'cadentialV' || p.func === 'secondaryDom');
      const phraseRole = (isGroupLast && baseRole !== 'return' && barSpans.some((p) => p.func === 'cadentialV'))
        ? 'cadence'
        : baseRole;

      let tension = 0.35;
      if (baseRole === 'develop') tension = 0.48;
      else if (baseRole === 'contrast') tension = 0.72;
      else if (baseRole === 'return') tension = k === 0 ? 0.38 : 0.46;
      if (isPhraseEnd) tension += 0.16;
      if (hasPull) tension += 0.14;
      if (barModalFlags[bIdx]) tension = Math.min(tension, 0.42);
      tension = +clamp(tension, 0.2, 0.95).toFixed(3);

      const recallBarIdx = (baseRole === 'return' && groups[0].length > 0)
        ? groups[0][Math.min(k, groups[0].length - 1)]
        : null;

      barPlans[bIdx] = {
        barIdx: bIdx,
        groupIdx: gi,
        phraseRole,
        baseRole,
        tension,
        recallBarIdx,
        isModalVamp: barModalFlags[bIdx],
        isPhraseEnd,
      };
    }
  }

  let secondaryDomCount = 0;
  let cadentialVCount = 0;
  for (const sp of spanPlans) {
    if (sp.func === 'secondaryDom') secondaryDomCount++;
    else if (sp.func === 'cadentialV') cadentialVCount++;
  }

  const summary = {
    barCount: bars.length,
    isModalVamp,
    practiceSteady,
    secondaryDomCount,
    cadentialVCount,
    hasReturn: barPlans.some((b) => b.phraseRole === 'return'),
    phraseRoles: barPlans.map((b) => b.phraseRole),
  };

  return {
    spans: spanPlans,
    bars: barPlans,
    isModalVamp,
    practiceSteady,
    summary,
  };
}

/**
 * Purely causal half-beat player activity, register, gap, guide-tone & #9 clash tracker.
 */
export function buildBeatRegisterBudget(chart, playerEvents = []) {
  const step = 0.5;
  const totalBeats = Math.max(1, chart?.totalBeats || 4);
  const slotCount = Math.max(1, Math.ceil(totalBeats / step));
  const spans = chart?.spans || [];

  const normalized = [];
  for (const ev of (playerEvents || [])) {
    if (!ev || !Number.isFinite(ev.midi)) continue;
    const startBeat = ev.globalBeat ?? ev.startBeat ?? ev.beat;
    if (!Number.isFinite(startBeat)) continue;
    const dur = Math.max(0.08, ev.dur ?? ev.durBeats ?? 0.4);
    normalized.push({
      midi: ev.midi,
      pc: mod12(ev.midi),
      startBeat,
      endBeat: startBeat + dur,
      dur,
    });
  }
  normalized.sort((a, b) => a.startBeat - b.startBeat);

  const findSpan = (gb) => {
    for (let i = spans.length - 1; i >= 0; i--) {
      if (gb >= spans[i].globalBeat - 1e-4) return spans[i];
    }
    return spans[0] || null;
  };

  const slots = new Array(slotCount);
  const emptySlot = (gb) => ({
    gb,
    playerMidis: [],
    playerActiveCount: 0,
    playerBusy: false,
    playerDense: false,
    playerCentroid: null,
    playerBand: null,
    isGapAfterPlayer: false,
    carriedGuidePcs: [],
    sharp9Clash: null,
  });

  if (!normalized.length) {
    for (let i = 0; i < slotCount; i++) slots[i] = emptySlot(i * step);
  } else {
    for (let i = 0; i < slotCount; i++) {
      const gb = i * step;
      const span = findSpan(gb);

      // Strictly causal filter: ONLY inspect notes whose onset has already occurred by gb + 0.05
      const activeNotes = [];
      const recentOnsets = [];
      const recentlyEnded = [];

      for (const n of normalized) {
        if (n.startBeat > gb + 0.05) break;
        if (n.endBeat > gb - 0.02) activeNotes.push(n);
        if (n.startBeat >= gb - 1.25) recentOnsets.push(n);
        if (n.endBeat <= gb - 0.12 && n.endBeat >= gb - 2.4) recentlyEnded.push(n);
      }

      const playerMidis = activeNotes.map((n) => n.midi);
      const playerActiveCount = activeNotes.length;
      const playerBusy = playerActiveCount > 0 || recentOnsets.length >= 2;
      const playerDense = recentOnsets.length >= 3 || (playerActiveCount > 0 && recentOnsets.length >= 2);
      const centroidSource = playerMidis.length ? playerMidis : (playerBusy ? recentOnsets.map((n) => n.midi) : []);
      const playerCentroid = centroidSource.length
        ? +(centroidSource.reduce((a, b) => a + b, 0) / centroidSource.length).toFixed(2)
        : null;
      const playerBand = playerCentroid == null ? null : (playerCentroid < 58 ? 'low' : playerCentroid <= 68 ? 'mid' : 'high');
      const isGapAfterPlayer = playerActiveCount === 0 && recentOnsets.length === 0 && recentlyEnded.length > 0;

      const carriedGuidePcs = [];
      if (span) {
        for (const n of activeNotes) {
          if (n.midi >= 60 && (n.pc === span.thirdPc || n.pc === span.seventhPc)) {
            if (!carriedGuidePcs.includes(n.pc)) carriedGuidePcs.push(n.pc);
          }
        }
      }

      let sharp9Clash = null;
      if (span && (span.family === 'dom' || span.family === 'alt') && span.thirdPc != null) {
        const sharp9Pc = mod12(span.rootPc + 3);
        let lowestClash = null;
        for (const n of activeNotes) {
          if (n.pc === sharp9Pc && (lowestClash == null || n.midi < lowestClash)) {
            lowestClash = n.midi;
          }
        }
        if (lowestClash != null) {
          sharp9Clash = {
            playerMidi: lowestClash,
            thirdPc: span.thirdPc,
            maxThirdMidi: lowestClash - 7,
          };
        }
      }

      slots[i] = {
        gb,
        playerMidis,
        playerActiveCount,
        playerBusy,
        playerDense,
        playerCentroid,
        playerBand,
        isGapAfterPlayer,
        carriedGuidePcs,
        sharp9Clash,
      };
    }
  }

  return {
    step,
    totalBeats,
    hasPlayer: normalized.length > 0,
    slots,
    slotAt(gb) {
      const idx = clamp(Math.round((gb || 0) / step), 0, slots.length - 1);
      return slots[idx];
    },
    eventsInRange(startBeat, endBeat) {
      return normalized.filter((n) => n.startBeat < endBeat && n.endBeat > startBeat);
    },
  };
}
