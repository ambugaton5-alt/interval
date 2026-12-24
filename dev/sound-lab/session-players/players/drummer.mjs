/**
 * Interval · Session Drummer (Human Groove Corpus + Stereo Virtuosity/DRS Kit Renderer)
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRng } from '../session-chart.mjs';
import { loadStereoKit, SR } from '../bank-loader.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const GROOVE_PATH = path.resolve(__dirname, '../grooves/blues-shuffle-grooves.json');

let _cachedCorpus = null;
export function loadGrooveCorpus() {
  if (!_cachedCorpus) {
    _cachedCorpus = JSON.parse(fs.readFileSync(GROOVE_PATH, 'utf8'));
  }
  return _cachedCorpus;
}

function mkBq(type, freq, sr, q = 0.7071, gainDb = 0) {
  const f = Math.max(12, Math.min(sr * 0.46, freq));
  const w0 = (2 * Math.PI * f) / sr;
  const c = Math.cos(w0);
  const s = Math.sin(w0);
  const A = Math.pow(10, gainDb / 40);
  const al = s / (2 * Math.max(0.1, q));
  let b0 = 1, b1 = 0, b2 = 0, a0 = 1, a1 = 0, a2 = 0;
  if (type === 'hp') { b0 = (1 + c) / 2; b1 = -(1 + c); b2 = (1 + c) / 2; a0 = 1 + al; a1 = -2 * c; a2 = 1 - al; }
  else if (type === 'lp') { b0 = (1 - c) / 2; b1 = 1 - c; b2 = (1 - c) / 2; a0 = 1 + al; a1 = -2 * c; a2 = 1 - al; }
  else if (type === 'peak') { b0 = 1 + al * A; b1 = -2 * c; b2 = 1 - al * A; a0 = 1 + al / A; a1 = -2 * c; a2 = 1 - al / A; }
  else if (type === 'hs') {
    const sq = 2 * Math.sqrt(A) * al;
    b0 = A * ((A + 1) + (A - 1) * c + sq);
    b1 = -2 * A * ((A - 1) + (A + 1) * c);
    b2 = A * ((A + 1) + (A - 1) * c - sq);
    a0 = (A + 1) - (A - 1) * c + sq;
    a1 = 2 * ((A - 1) - (A + 1) * c);
    a2 = (A + 1) - (A - 1) * c - sq;
  }
  return { b0: b0 / a0, b1: b1 / a0, b2: b2 / a0, a1: a1 / a0, a2: a2 / a0, z1: 0, z2: 0 };
}

function tickBq(q, x) {
  const y = q.b0 * x + q.z1;
  q.z1 = q.b1 * x - q.a1 * y + q.z2;
  q.z2 = q.b2 * x - q.a2 * y;
  return y;
}

/**
 * Assemble a complete bar-by-bar human drum performance across any compiled chart.
 * Plays contiguous Magenta GMD phrases so hats/ride phrasing flows across 4-bar sections.
 */
export function composeDrumTrack(chart, { seed = chart.seed } = {}) {
  const corpus = loadGrooveCorpus();
  const rng = createRng(seed + 101);
  const hatsPool = corpus.banks.hats;
  const ridePool = corpus.banks.ride;
  const fullFills = corpus.banks.fills.filter((f) => f.kind === 'full_bar');
  const halfFills = corpus.banks.fills.filter((f) => f.kind === 'half_bar');

  const events = [];
  let crashSide = 0;
  let hatCursor = 0;
  let rideCursor = 0;

  for (const bar of chart.bars) {
    const barOffsetSec = bar.tStart;

    if (bar.sectionRole === 'ending') {
      // Big warm ending hit: Kick + Stereo Crash
      events.push({
        t: Math.max(0, barOffsetSec + 0.002),
        barIdx: bar.barIdx,
        beatInBar: 0,
        lane: 'K',
        vel: 0.88,
        source: 'ending',
      });
      events.push({
        t: Math.max(0, barOffsetSec + 0.004),
        barIdx: bar.barIdx,
        beatInBar: 0,
        lane: 'C',
        side: crashSide++ & 1,
        vel: 0.64,
        source: 'ending',
      });
      continue;
    }

    let templateBar;
    let sourceTag;
    const isIntro = bar.sectionRole === 'intro';
    const useRide = bar.feel === 'ride' || bar.sectionRole === 'chorus2';
    const isMidTurn = bar.sectionRole !== 'intro' && bar.sectionBarCount >= 12 && bar.sectionBarIdx === 7;
    const isSecEnd = bar.isSectionEnd;

    if (isSecEnd) {
      if (isIntro) {
        const introFills = halfFills.filter((f) => f.source.includes('43_rock'));
        const iPool = introFills.length ? introFills : halfFills;
        templateBar = iPool[Math.floor(rng() * iPool.length)];
        sourceTag = templateBar.id;
      } else {
        const matchFills = fullFills.filter((f) => (useRide ? f.source.includes('20_rock') : f.source.includes('43_rock')));
        const fPool = matchFills.length ? matchFills : fullFills;
        templateBar = fPool[bar.barIdx % fPool.length];
        sourceTag = templateBar.id;
      }
    } else if (isMidTurn) {
      const matchHalf = halfFills.filter((f) => (useRide ? f.source.includes('20_rock') : f.source.includes('43_rock')));
      const hPool = matchHalf.length ? matchHalf : halfFills;
      templateBar = hPool[bar.barIdx % hPool.length];
      sourceTag = templateBar.id;
    } else if (useRide) {
      templateBar = ridePool[rideCursor % ridePool.length];
      rideCursor++;
      sourceTag = `${templateBar.source}#${templateBar.barIndex}`;
    } else {
      templateBar = hatsPool[hatCursor % hatsPool.length];
      hatCursor++;
      sourceTag = `${templateBar.source}#${templateBar.barIndex}`;
    }

    const velScale = isIntro ? 0.84 : (bar.sectionRole === 'chorus2' ? 1.00 : 0.94);

    // Subtle crash on Chorus 1 downbeat (after intro fill) and Chorus 2 ride lift downbeat
    if (bar.sectionBarIdx === 0 && (bar.sectionRole === 'chorus1' || bar.sectionRole === 'chorus2')) {
      events.push({
        t: Math.max(0, barOffsetSec + 0.003),
        barIdx: bar.barIdx,
        beatInBar: 0,
        lane: 'C',
        side: crashSide++ & 1,
        vel: bar.sectionRole === 'chorus2' ? 0.60 : 0.54,
        source: 'section_downbeat_crash',
      });
    }

    for (const ev of templateBar.events) {
      // Avoid double crash on beat 0 when section_downbeat_crash is injected
      if (ev.lane === 'C' && bar.sectionBarIdx === 0 && ev.beat < 0.15) continue;

      // Normalize per-lane velocities consistently across BOTH hats & ride banks
      // so Chorus 2 lifts cleanly instead of collapsing under spiky ride hits or weak kicks.
      let v = ev.vel * velScale;
      if (ev.lane === 'K') {
        if (ev.vel >= 0.34) {
          const u = Math.max(0, Math.min(1, (ev.vel - 0.34) / 0.66));
          v = isIntro ? (0.72 + u * 0.12) : (useRide ? (0.80 + u * 0.14) : (0.75 + u * 0.15));
        } else {
          const u = Math.max(0, Math.min(1, ev.vel / 0.34));
          v = 0.36 + u * 0.16;
        }
      } else if (ev.lane === 'S') {
        if (ev.vel >= 0.45) {
          const u = Math.max(0, Math.min(1, (ev.vel - 0.45) / 0.55));
          v = isIntro ? (0.74 + u * 0.11) : (useRide ? (0.85 + u * 0.12) : (0.82 + u * 0.12));
        } else {
          const u = Math.max(0, Math.min(1, ev.vel / 0.45));
          v = 0.18 + u * 0.20;
        }
      } else if (ev.lane === 'H' || ev.lane === 'P') {
        const u = Math.max(0, Math.min(1, ev.vel));
        v = 0.40 + u * 0.32;
      } else if (ev.lane === 'O') {
        const u = Math.max(0, Math.min(1, ev.vel));
        v = Math.min(0.66, 0.40 + u * 0.30);
      } else if (ev.lane === 'R' || ev.lane === 'B') {
        const u = Math.max(0, Math.min(1, ev.vel));
        const isDownbeat = (ev.beat % 1) < 0.35;
        v = isDownbeat ? (0.56 + u * 0.14) : (0.38 + u * 0.14);
      } else if (ev.lane === 'C') {
        v = Math.min(0.64, Math.max(0.42, ev.vel * 0.68));
      }
      const tAbs = Math.max(0.0005, barOffsetSec + ev.beat * chart.spb);
      if (tAbs < chart.durationSec - 0.5) {
        events.push({
          t: tAbs,
          barIdx: bar.barIdx,
          beatInBar: ev.beat,
          lane: ev.lane,
          side: ev.lane === 'C' ? (crashSide++ & 1) : 0,
          vel: Math.max(0.05, Math.min(1.0, v)),
          source: sourceTag,
        });
      }
    }
  }

  events.sort((a, b) => a.t - b.t);
  return { events, corpusStats: corpus.stats };
}

/**
 * Render drum events through Interval's stereo kit (`punch` default, or `rock` / `virtuosity` / `drs` / `vintage`).
 * Includes gentler cymbal dynamic curve, progressive-LP hi-hat choke, sympathetic snare wires,
 * and warm stereo kit tone shaping.
 */
export function renderDrumTrack(drumPlan, chart, { kitName = 'punch', seed = chart.seed } = {}) {
  const kit = loadStereoKit(kitName);
  const totalFrames = Math.ceil(chart.durationSec * SR);
  const kickL = new Float64Array(totalFrames), kickR = new Float64Array(totalFrames);
  const snareL = new Float64Array(totalFrames), snareR = new Float64Array(totalFrames);
  const tomsL = new Float64Array(totalFrames), tomsR = new Float64Array(totalFrames);
  const cymL = new Float64Array(totalFrames), cymR = new Float64Array(totalFrames);
  const kickTrig = new Float64Array(totalFrames);
  const rng = createRng(seed + 202);

  const byLane = new Map();
  for (const z of kit.zones) {
    if (!byLane.has(z.lane)) byLane.set(z.lane, []);
    byLane.get(z.lane).push(z);
  }
  const snareZones = (byLane.get('S') || []).filter((z) => z.v >= 0.25 && z.v <= 0.65);

  const rrCursor = new Map();
  const placed = [];

  // Pre-collect choke frames for open hats (`H` or `P` closes prior `O`)
  const chokes = drumPlan.events
    .filter((e) => e.lane === 'H' || e.lane === 'P')
    .map((e) => Math.round(e.t * SR));

  for (const ev of drumPlan.events) {
    const startFrame = Math.round(ev.t * SR);
    if (startFrame < 0 || startFrame >= totalFrames - 64) continue;

    let cand = byLane.get(ev.lane) || byLane.get('H') || [];
    if (ev.lane === 'C' && cand.some((z) => z.side === ev.side)) {
      cand = cand.filter((z) => z.side === ev.side);
    }
    if (!cand.length) continue;

    const vTarget = ev.vel;
    let bestScore = 1e9;
    let pool = [];
    for (const z of cand) {
      const zv = z.v ?? 0.65;
      const d = Math.abs(zv - vTarget);
      if (d < bestScore - 0.08) {
        bestScore = d;
        pool = [z];
      } else if (d <= bestScore + 0.08) {
        pool.push(z);
      }
    }
    const rrKey = `${ev.lane}:${pool.length}:${bestScore.toFixed(2)}`;
    const rrIdx = (rrCursor.get(rrKey) ?? Math.floor(rng() * pool.length)) % pool.length;
    rrCursor.set(rrKey, rrIdx + 1);
    const zone = pool[rriOr(rrIdx)];

    const isCymbal = 'HOPRBC'.includes(ev.lane);
    const velExp = isCymbal ? 1.15 : 0.95;
    const rmsTarget = (kit.laneRmsTarget[ev.lane] ?? 0.024) * Math.pow(ev.vel, velExp);
    const peakCeil = isCymbal ? 0.26 : 0.90;
    const gain = Math.min(rmsTarget / zone.rms, peakCeil / zone.pk);

    const busL = ev.lane === 'K' ? kickL : (ev.lane === 'S' || ev.lane === 'X') ? snareL : ('TMF'.includes(ev.lane) ? tomsL : cymL);
    const busR = ev.lane === 'K' ? kickR : (ev.lane === 'S' || ev.lane === 'X') ? snareR : ('TMF'.includes(ev.lane) ? tomsR : cymR);

    let chokeFrame = Infinity;
    if (ev.lane === 'O') {
      const nxt = chokes.find((f) => f > startFrame + 64);
      if (nxt !== undefined) chokeFrame = nxt;
    }
    const chokeLen = Math.round(0.030 * SR);
    const endFadeLen = Math.round(0.015 * SR);
    const maxLen = Math.min(
      zone.len,
      totalFrames - startFrame,
      chokeFrame < Infinity ? (chokeFrame - startFrame + chokeLen) : zone.len,
    );

    let lowL = 0;
    let lowR = 0;
    for (let i = 0; i < maxLen; i++) {
      let l = kit.L[zone.start + i];
      let r = kit.R[zone.start + i];
      let g = gain;
      if (i < 6) g *= i / 6;
      if (i > maxLen - endFadeLen) {
        const u = (maxLen - i) / endFadeLen;
        g *= 0.5 - 0.5 * Math.cos(Math.PI * Math.max(0, u));
      }
      if (startFrame + i > chokeFrame) {
        const t = Math.min(1, (startFrame + i - chokeFrame) / chokeLen);
        const lpCoef = 0.92 - 0.80 * t;
        lowL += (l - lowL) * lpCoef;
        lowR += (r - lowR) * lpCoef;
        l = l + (lowL - l) * t;
        r = r + (lowR - r) * t;
        g *= 0.5 + 0.5 * Math.cos(Math.PI * t);
      }
      busL[startFrame + i] += l * g;
      busR[startFrame + i] += r * g;
    }

    if (ev.lane === 'K') {
      kickTrig[startFrame] = Math.max(kickTrig[startFrame], ev.vel);
    }

    // Subtle sympathetic snare-wire buzz under loud kicks/toms (routed to snare bus)
    if ((ev.lane === 'K' || ev.lane === 'T' || ev.lane === 'M' || ev.lane === 'F') && ev.vel > 0.45 && snareZones.length) {
      const sz = snareZones[Math.floor(rng() * snareZones.length)];
      const wireStart = Math.round(0.042 * SR);
      const wireLen = Math.min(sz.len - wireStart, Math.round(0.14 * SR), totalFrames - startFrame);
      if (wireLen > 256) {
        const wg = (0.0075 * ev.vel) / sz.rms;
        let hp = 0, prev = 0, lp = 0;
        const hpPole = Math.exp((-2 * Math.PI * 1350) / SR);
        const lpAlpha = 1 - Math.exp((-2 * Math.PI * 6200) / SR);
        for (let i = 0; i < wireLen; i++) {
          const x = 0.5 * (kit.L[sz.start + wireStart + i] + kit.R[sz.start + wireStart + i]);
          hp = hpPole * (hp + x - prev);
          prev = x;
          lp += lpAlpha * (hp - lp);
          const env = Math.min(1, i / (0.012 * SR)) * (1 - i / wireLen);
          const w = lp * wg * env;
          snareL[startFrame + i] += w;
          snareR[startFrame + i] += w;
        }
      }
    }

    placed.push({ ...ev, zoneV: zone.v });
  }

  // Per-sub-bus studio EQ (keeps kick punchy, snare woody & cracking, toms full, cymbals silky)
  const kHpL = mkBq('hp', 32, SR, 0.72), kHpR = mkBq('hp', 32, SR, 0.72);
  const kLoL = mkBq('peak', 62, SR, 0.95, 3.0), kLoR = mkBq('peak', 62, SR, 0.95, 3.0);
  const kMdL = mkBq('peak', 250, SR, 1.0, -2.8), kMdR = mkBq('peak', 250, SR, 1.0, -2.8);
  const kAtL = mkBq('peak', 2800, SR, 1.1, 1.8), kAtR = mkBq('peak', 2800, SR, 1.1, 1.8);

  const sHpL = mkBq('hp', 85, SR, 0.72), sHpR = mkBq('hp', 85, SR, 0.72);
  const sBdL = mkBq('peak', 190, SR, 1.1, 2.4), sBdR = mkBq('peak', 190, SR, 1.1, 2.4);
  const sBxL = mkBq('peak', 480, SR, 1.1, -1.4), sBxR = mkBq('peak', 480, SR, 1.1, -1.4);
  const sCrL = mkBq('peak', 3200, SR, 1.0, 2.0), sCrR = mkBq('peak', 3200, SR, 1.0, 2.0);

  const tHpL = mkBq('hp', 60, SR, 0.72), tHpR = mkBq('hp', 60, SR, 0.72);
  const tLoL = mkBq('peak', 110, SR, 0.9, 1.8), tLoR = mkBq('peak', 110, SR, 0.9, 1.8);
  const tBxL = mkBq('peak', 360, SR, 1.0, -1.8), tBxR = mkBq('peak', 360, SR, 1.0, -1.8);
  const tAtL = mkBq('peak', 3200, SR, 1.0, 1.2), tAtR = mkBq('peak', 3200, SR, 1.0, 1.2);

  const cHpL = mkBq('hp', 320, SR, 0.72), cHpR = mkBq('hp', 320, SR, 0.72);
  const cPkL = mkBq('peak', 6200, SR, 1.0, -2.6), cPkR = mkBq('peak', 6200, SR, 1.0, -2.6);
  const cHsL = mkBq('hs', 9500, SR, 0.71, -1.8), cHsR = mkBq('hs', 9500, SR, 0.71, -1.8);
  const cLpL = mkBq('lp', 14500, SR, 0.72), cLpR = mkBq('lp', 14500, SR, 0.72);

  const shellsL = new Float64Array(totalFrames), shellsR = new Float64Array(totalFrames);
  const outL = new Float64Array(totalFrames), outR = new Float64Array(totalFrames);
  for (let i = 0; i < totalFrames; i++) {
    const kl = tickBq(kAtL, tickBq(kMdL, tickBq(kLoL, tickBq(kHpL, kickL[i]))));
    const kr = tickBq(kAtR, tickBq(kMdR, tickBq(kLoR, tickBq(kHpR, kickR[i]))));
    const sl = tickBq(sCrL, tickBq(sBxL, tickBq(sBdL, tickBq(sHpL, snareL[i]))));
    const sr = tickBq(sCrR, tickBq(sBxR, tickBq(sBdR, tickBq(sHpR, snareR[i]))));
    const tl = tickBq(tAtL, tickBq(tBxL, tickBq(tLoL, tickBq(tHpL, tomsL[i]))));
    const tr = tickBq(tAtR, tickBq(tBxR, tickBq(tLoR, tickBq(tHpR, tomsR[i]))));
    const cl = tickBq(cLpL, tickBq(cHsL, tickBq(cPkL, tickBq(cHpL, cymL[i]))));
    const cr = tickBq(cLpR, tickBq(cHsR, tickBq(cPkR, tickBq(cHpR, cymR[i]))));
    shellsL[i] = kl + sl + tl;
    shellsR[i] = kr + sr + tr;
    cymL[i] = cl;
    cymR[i] = cr;
    outL[i] = shellsL[i] + cl;
    outR[i] = shellsR[i] + cr;
  }

  return { L: outL, R: outR, shellsL, shellsR, cymL, cymR, kickTrig, events: placed, kitName };

  function rriOr(v) {
    return v;
  }
}
