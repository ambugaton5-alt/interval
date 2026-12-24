// Phase 24A + 24.1 + 25: Live Virtual Band Adaptation, Forward Momentum, Dynamic Following & Syncopation Catching
// Pure isomorphic ES module: zero Node-only imports so band-v2.js bundles cleanly.
import { clamp } from './ir.mjs';

/**
 * Filter monotonic MIR notes strictly down to the current playback cycle [0, loopBeats)
 * so old pass-0 notes never wrap or pile onto beat 0 of pass-1 (while PartnerV2.sessionOracle retains long-term memory).
 */
export function filterCurrentCycleNotes(mirNotes, currentTotalBeat, totalBeats) {
  if (!Array.isArray(mirNotes) || !mirNotes.length) return [];
  const loopBeats = Math.max(1, Number(totalBeats) || 16);
  const nowBeat = Number.isFinite(currentTotalBeat) ? Math.max(0, currentTotalBeat) : null;
  if (nowBeat == null) {
    const lastStart = mirNotes[mirNotes.length - 1]?.startBeat ?? 0;
    const floor = Math.max(0, lastStart - loopBeats);
    return mirNotes
      .filter((n) => n && Number.isFinite(n.midi) && (n.startBeat ?? 0) >= floor)
      .slice(-24)
      .map((n) => ({
        globalBeat: Math.max(0, (n.startBeat ?? 0) % loopBeats),
        dur: Math.max(0.08, n.durBeats || 0.4),
        midi: n.midi,
        vel: n.vel ?? 0.76,
      }));
  }
  const passIdx = Math.floor(nowBeat / loopBeats);
  const passStartBeat = passIdx * loopBeats;
  const out = [];
  for (const n of mirNotes) {
    if (!n || !Number.isFinite(n.midi)) continue;
    const sb = Number(n.startBeat ?? 0);
    if (sb < passStartBeat || sb > nowBeat + 0.25) continue;
    const rel = sb - passStartBeat;
    if (rel < 0 || rel >= loopBeats) continue;
    out.push({
      globalBeat: clamp(rel, 0, Math.max(0, loopBeats - 0.05)),
      dur: Math.max(0.08, n.durBeats || 0.4),
      midi: n.midi,
      vel: n.vel ?? 0.76,
    });
  }
  return out.slice(-32);
}

/**
 * Filter monotonic MIR onset/strum events strictly down to the current playback cycle [0, loopBeats).
 */
export function filterCurrentCycleOnsets(mirOnsets, currentTotalBeat, totalBeats) {
  if (!Array.isArray(mirOnsets) || !mirOnsets.length) return [];
  const loopBeats = Math.max(1, Number(totalBeats) || 16);
  const nowBeat = Number.isFinite(currentTotalBeat) ? Math.max(0, currentTotalBeat) : null;
  if (nowBeat == null) {
    const lastStart = mirOnsets[mirOnsets.length - 1]?.startBeat ?? 0;
    const floor = Math.max(0, lastStart - loopBeats);
    return mirOnsets
      .filter((o) => o && Number.isFinite(o.startBeat) && o.startBeat >= floor)
      .slice(-32)
      .map((o) => ({
        globalBeat: Math.max(0, o.startBeat % loopBeats),
        dur: 0.28,
        vel: clamp(o.vel ?? 0.65, 0.1, 1),
        rms: o.rms ?? 0,
        poly: !!o.poly,
        midi: Number.isFinite(o.midi) && o.midi > 0 ? o.midi : null,
      }));
  }
  const passIdx = Math.floor(nowBeat / loopBeats);
  const passStartBeat = passIdx * loopBeats;
  const out = [];
  for (const o of mirOnsets) {
    if (!o || !Number.isFinite(o.startBeat)) continue;
    const sb = Number(o.startBeat);
    if (sb < passStartBeat || sb > nowBeat + 0.25) continue;
    const rel = sb - passStartBeat;
    if (rel < 0 || rel >= loopBeats) continue;
    out.push({
      globalBeat: clamp(rel, 0, Math.max(0, loopBeats - 0.05)),
      dur: 0.28,
      vel: clamp(o.vel ?? 0.65, 0.1, 1),
      rms: o.rms ?? 0,
      poly: !!o.poly,
      midi: Number.isFinite(o.midi) && o.midi > 0 ? o.midi : null,
    });
  }
  return out.slice(-40);
}

/**
 * Extract tail activity from the final `lookbackBeats` of the previous cycle
 * so bar-0 forward momentum flows seamlessly across loop boundaries without piling notes on beat 0.
 */
export function extractCarryInMomentum(mirNotes, mirOnsets, currentTotalBeat, totalBeats, lookbackBeats = 4) {
  const loopBeats = Math.max(1, Number(totalBeats) || 16);
  const nowBeat = Number.isFinite(currentTotalBeat) ? Math.max(0, currentTotalBeat) : null;
  if (nowBeat == null || nowBeat < loopBeats) return [];
  const passIdx = Math.floor(nowBeat / loopBeats);
  const passStartBeat = passIdx * loopBeats;
  const fromBeat = passStartBeat - Math.max(1, lookbackBeats);
  const out = [];
  if (Array.isArray(mirNotes)) {
    for (const n of mirNotes) {
      if (!n || !Number.isFinite(n.midi)) continue;
      const sb = Number(n.startBeat ?? 0);
      if (sb >= fromBeat && sb < passStartBeat) {
        out.push({
          sb: sb - passStartBeat, // negative relative beat (-lookbackBeats .. 0)
          dur: Math.max(0.08, n.durBeats || 0.4),
          midi: n.midi,
          vel: Number.isFinite(n.vel) ? clamp(n.vel, 0.08, 1) : 0.72,
          pitched: true,
        });
      }
    }
  }
  if (Array.isArray(mirOnsets)) {
    for (const o of mirOnsets) {
      if (!o || !Number.isFinite(o.startBeat)) continue;
      const sb = Number(o.startBeat);
      if (sb >= fromBeat && sb < passStartBeat) {
        const relSb = sb - passStartBeat;
        if (!out.some((x) => Math.abs(x.sb - relSb) <= 0.16)) {
          out.push({
            sb: relSb,
            dur: 0.28,
            midi: Number.isFinite(o.midi) && o.midi > 0 ? o.midi : null,
            vel: clamp(o.vel ?? 0.65, 0.1, 1),
            pitched: false,
          });
        }
      }
    }
  }
  return out;
}

/**
 * Map a player velocity/RMS envelope (0.12..1.0) into an energy shift (-1.5..+1.5)
 * and dynamic velocity scale (0.72..1.18), with a calm neutral deadband (0.45..0.78)
 * so moderate playing never makes the band jittery.
 */
function dynamicsFromVelocity(effVel) {
  if (!Number.isFinite(effVel)) {
    return { energyDelta: 0, dynVelScale: 1, dynamicLevel: 'steady' };
  }
  if (effVel < 0.45) {
    const energyDelta = +clamp((effVel - 0.52) * 3.8, -1.5, -0.25).toFixed(2);
    const dynVelScale = +clamp(0.68 + effVel * 0.62, 0.72, 0.96).toFixed(3);
    return { energyDelta, dynVelScale, dynamicLevel: 'soft' };
  }
  if (effVel > 0.78) {
    const energyDelta = +clamp((effVel - 0.72) * 4.5, 0.25, 1.5).toFixed(2);
    const dynVelScale = +clamp(0.98 + (effVel - 0.74) * 0.72, 1.02, 1.18).toFixed(3);
    return { energyDelta, dynVelScale, dynamicLevel: 'push' };
  }
  return { energyDelta: 0, dynVelScale: 1, dynamicLevel: 'steady' };
}

/**
 * Detect a clear off-beat syncopated accent (e.g., "and of 2" = 1.5, "and of 4" = 3.5, or swing skip)
 * inside a bar so the rhythm section can echo the player's rhythmic feel on the next bar.
 */
function detectSyncopatedAccent(hits, barStartBeat, beatsPerBar, style = 'rock') {
  if (!Array.isArray(hits) || !hits.length) return null;
  const swung = style === 'jazz' || style === 'blues';
  let best = null;
  let bestScore = 0;
  for (const h of hits) {
    const vel = Number.isFinite(h.vel) ? h.vel : 0.72;
    if (vel < 0.70) continue;
    const rel = h.sb - barStartBeat;
    if (rel < 0.25 || rel >= beatsPerBar - 0.15) continue;
    const frac = rel - Math.floor(rel);
    const nearEighthOff = Math.abs(frac - 0.5) <= 0.14;
    const nearSwingOff = Math.abs(frac - 0.667) <= 0.14;
    if (!nearEighthOff && !nearSwingOff) continue;
    const qBeat = Math.floor(rel) + (swung ? 0.667 : 0.5);
    if (qBeat >= beatsPerBar - 0.12) continue;
    // Slightly prefer mid-bar/turnaround syncopations (1.5, 3.5)
    const score = vel + (Math.floor(rel) % 2 === 1 ? 0.12 : 0);
    if (score > bestScore) {
      bestScore = score;
      best = +qBeat.toFixed(3);
    }
  }
  return best;
}

/**
 * Analyze human live/foreground notes and unpitched guitar onsets against the chart
 * to produce bar-level adaptation directives shared across VocabEngine v2, Voicing Solver,
 * and Metal — including forward-projected momentum (with loop wrapping), blended dynamics,
 * and syncopated accent catching.
 */
export function analyzeLivePlayerContext(chart, humanEvents = [], opts = {}) {
  const bars = chart?.bars || [];
  const bassMuted = !!opts.bassMuted;
  const style = opts.style || chart?.style || 'rock';
  const neutralBars = () => bars.map(() => ({
    dense: false,
    busy: false,
    playsBass: bassMuted,
    reinforceHarmony: bassMuted,
    compDensityScale: 1,
    velScale: 1,
    dynVelScale: 1,
    energyDelta: 0,
    dynamicLevel: 'steady',
    projected: false,
    quietDrumCue: false,
    openMetalGtr2: false,
    caughtAccentBeat: null,
  }));

  const validNotes = (Array.isArray(humanEvents) ? humanEvents : []).filter(
    (ev) => ev && Number.isFinite(ev.midi) && Number.isFinite(ev.globalBeat ?? ev.startBeat ?? ev.beat),
  );
  const rawOnsets = (Array.isArray(opts.onsetEvents) ? opts.onsetEvents : []).filter(
    (ev) => ev && Number.isFinite(ev.globalBeat ?? ev.startBeat ?? ev.beat),
  );
  const extraOnsets = rawOnsets.filter((o) => {
    const ob = o.globalBeat ?? o.startBeat ?? o.beat;
    return !validNotes.some((n) => Math.abs((n.globalBeat ?? n.startBeat ?? n.beat) - ob) <= 0.16);
  });
  const allActivity = [
    ...validNotes.map((ev) => ({
      sb: ev.globalBeat ?? ev.startBeat ?? ev.beat,
      dur: Math.max(0.08, ev.dur ?? ev.durBeats ?? 0.4),
      midi: ev.midi,
      vel: Number.isFinite(ev.vel) ? clamp(ev.vel, 0.08, 1) : 0.72,
      pitched: true,
    })),
    ...extraOnsets.map((ev) => ({
      sb: ev.globalBeat ?? ev.startBeat ?? ev.beat,
      dur: Math.max(0.12, ev.dur ?? 0.28),
      midi: Number.isFinite(ev.midi) && ev.midi > 0 ? ev.midi : null,
      vel: Number.isFinite(ev.vel) ? clamp(ev.vel, 0.08, 1) : 0.65,
      pitched: false,
    })),
  ];
  const prevTail = Array.isArray(opts.prevTailActivity) ? opts.prevTailActivity : [];

  if (!allActivity.length && !prevTail.length) {
    return {
      active: false,
      playerPlaysBass: bassMuted,
      playerCentroid: null,
      playerDensity: 0,
      playerDynVel: null,
      dynamicLevel: 'steady',
      projectedBars: 0,
      caughtAccents: 0,
      barAdapt: neutralBars(),
    };
  }

  const pitchedMidis = allActivity.filter((ev) => ev.midi != null).map((ev) => ev.midi);
  const globalCentroid = pitchedMidis.length
    ? +(pitchedMidis.reduce((a, b) => a + b, 0) / pitchedMidis.length).toFixed(2)
    : null;
  const bassHits = pitchedMidis.filter((m) => m < 50).length;
  const playerPlaysBass = bassMuted || (pitchedMidis.length > 0 && globalCentroid < 50 && bassHits >= Math.max(1, Math.ceil(pitchedMidis.length * 0.5)));
  const totalBeats = Math.max(1, chart?.totalBeats || bars.reduce((s, b) => s + (b.beatsPerBar || 4), 0));
  const playerDensity = +clamp(allActivity.length / (totalBeats * 1.5), 0, 1).toFixed(3);
  const hasRecentDyn = Number.isFinite(opts.recentDynVel);
  const blendVel = (mean) => {
    if (mean == null) return hasRecentDyn ? clamp(opts.recentDynVel, 0.08, 1) : null;
    return hasRecentDyn ? (0.5 * mean + 0.5 * clamp(opts.recentDynVel, 0.08, 1)) : mean;
  };
  const globalDynVel = +(
    hasRecentDyn
      ? clamp(opts.recentDynVel, 0.08, 1)
      : (allActivity.length ? allActivity.reduce((s, e) => s + e.vel, 0) / allActivity.length : 0.65)
  ).toFixed(3);

  const barAdapt = bars.map((bar) => {
    const b0 = bar.globalBeat;
    const b1 = b0 + (bar.beatsPerBar || 4);
    const hits = allActivity.filter((ev) => ev.sb < b1 && (ev.sb + ev.dur) > b0 - 0.12);
    const activeBeats = hits.reduce((s, h) => s + Math.min(2, Math.max(0.12, h.dur)), 0);
    const density = clamp(activeBeats / Math.max(1, bar.beatsPerBar || 4), 0, 1);
    const dense = hits.length >= 4 || density >= 0.62;
    const busy = dense || hits.length >= 2 || density >= 0.30;
    const barPitched = hits.filter((h) => h.midi != null);
    const barMean = barPitched.length ? barPitched.reduce((a, h) => a + h.midi, 0) / barPitched.length : null;
    const playsBass = bassMuted || (barMean != null && barMean < 50);
    const reinforceHarmony = playsBass || playerPlaysBass;
    const barMeanVel = hits.length ? hits.reduce((a, h) => a + h.vel, 0) / hits.length : null;
    const dyn = dynamicsFromVelocity(barMeanVel != null ? blendVel(barMeanVel) : null);
    return {
      dense,
      busy,
      playsBass,
      reinforceHarmony,
      compDensityScale: dense ? 0.48 : busy ? 0.72 : 1,
      velScale: dense ? 0.72 : busy ? 0.84 : 1,
      dynVelScale: dyn.dynVelScale,
      energyDelta: dyn.energyDelta,
      dynamicLevel: dyn.dynamicLevel,
      projected: false,
      quietDrumCue: dense || busy,
      openMetalGtr2: (dense || busy) && (barMean == null || barMean >= 55),
      caughtAccentBeat: null,
    };
  });

  // Echo clear syncopated player accents into the following bar (wraps if looping)
  let caughtAccents = 0;
  for (let i = 0; i < bars.length; i++) {
    const bar = bars[i];
    const b0 = bar.globalBeat;
    const b1 = b0 + (bar.beatsPerBar || 4);
    const hits = allActivity.filter((ev) => ev.sb >= b0 && ev.sb < b1);
    const accent = detectSyncopatedAccent(hits, b0, bar.beatsPerBar || 4, style);
    if (accent != null) {
      const nextIdx = i + 1 < bars.length ? i + 1 : (opts.looping ? 0 : -1);
      if (nextIdx >= 0 && barAdapt[nextIdx].caughtAccentBeat == null && accent < (bars[nextIdx].beatsPerBar || 4) - 0.12) {
        barAdapt[nextIdx].caughtAccentBeat = accent;
        caughtAccents++;
      }
    }
  }

  // Forward-projected player momentum: carry recent 1-bar rolling state into curBar+1 and curBar+2
  // (wrapping across loop boundary when opts.looping is true, and pulling carry-in tail at bar 0).
  let projectedBars = 0;
  let globalDynamicLevel = dynamicsFromVelocity(globalDynVel).dynamicLevel;
  const hasPlayhead = Number.isFinite(opts.currentBeat);
  if (hasPlayhead && bars.length > 0) {
    const anchorBeat = clamp(Number(opts.currentBeat), 0, totalBeats);
    let curBarIdx = bars.findIndex((b) => anchorBeat >= b.globalBeat && anchorBeat < b.globalBeat + (b.beatsPerBar || 4));
    if (curBarIdx < 0) curBarIdx = Math.max(0, bars.length - 1);
    const bpb = bars[curBarIdx]?.beatsPerBar || 4;
    const winStart = anchorBeat - bpb;
    const combined = prevTail.length ? [...prevTail, ...allActivity] : allActivity;
    const recent = combined.filter((ev) => ev.sb >= winStart - 0.15 && ev.sb <= anchorBeat + 0.15);

    if (recent.length > 0) {
      const latestEnd = recent.reduce((mx, e) => Math.max(mx, e.sb + e.dur), -99);
      const silenceBeats = Math.max(0, anchorBeat - latestEnd);
      if (silenceBeats <= bpb * 1.25) {
        const fresh = clamp(1 - silenceBeats / (bpb * 1.5), 0.25, 1.0);
        const recActiveBeats = recent.reduce((s, h) => s + Math.min(2, Math.max(0.12, h.dur)), 0);
        const recDensity = clamp(recActiveBeats / Math.max(1, bpb), 0, 1);
        const recDense = recent.length >= 4 || recDensity >= 0.62;
        const recBusy = recDense || recent.length >= 2 || recDensity >= 0.30;
        const recPitched = recent.filter((h) => h.midi != null);
        const recMeanMidi = recPitched.length ? recPitched.reduce((a, h) => a + h.midi, 0) / recPitched.length : null;
        const recMeanVel = recent.reduce((a, h) => a + h.vel, 0) / recent.length;
        const recDyn = dynamicsFromVelocity(blendVel(recMeanVel));
        globalDynamicLevel = recDyn.dynamicLevel;

        const decayWeights = [0.85 * fresh, 0.50 * fresh];
        for (let step = 1; step <= 2; step++) {
          let targetIdx = curBarIdx + step;
          if (targetIdx >= bars.length) {
            if (!opts.looping) break;
            targetIdx = targetIdx % bars.length;
            if (targetIdx === curBarIdx) break;
          }
          const w = decayWeights[step - 1];
          const cur = barAdapt[targetIdx];
          if (!cur || cur.dense) continue;
          const projDense = recDense && w >= 0.55;
          const projBusy = projDense || (recBusy && w >= 0.35);
          const projEnergyDelta = +(recDyn.energyDelta * w).toFixed(2);
          const projDynVelScale = +(1 + (recDyn.dynVelScale - 1) * w).toFixed(3);
          const appliedEnergy = Math.abs(projEnergyDelta) > Math.abs(cur.energyDelta);
          if (projBusy || appliedEnergy) {
            barAdapt[targetIdx] = {
              ...cur,
              dense: cur.dense || projDense,
              busy: cur.busy || projBusy,
              compDensityScale: projDense ? Math.min(cur.compDensityScale, 0.54) : projBusy ? Math.min(cur.compDensityScale, 0.76) : cur.compDensityScale,
              velScale: projDense ? Math.min(cur.velScale, 0.76) : projBusy ? Math.min(cur.velScale, 0.86) : cur.velScale,
              dynVelScale: appliedEnergy ? projDynVelScale : cur.dynVelScale,
              energyDelta: appliedEnergy ? projEnergyDelta : cur.energyDelta,
              dynamicLevel: appliedEnergy ? recDyn.dynamicLevel : cur.dynamicLevel,
              projected: true,
              quietDrumCue: cur.quietDrumCue || projBusy,
              openMetalGtr2: cur.openMetalGtr2 || (projBusy && (recMeanMidi == null || recMeanMidi >= 55)),
            };
            projectedBars++;
          }
        }
      }
    }
  }

  return {
    active: true,
    playerPlaysBass,
    playerCentroid: globalCentroid,
    playerDensity,
    playerDynVel: globalDynVel,
    dynamicLevel: globalDynamicLevel,
    projectedBars,
    caughtAccents,
    barAdapt,
  };
}
