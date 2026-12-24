// Multi-Bar Viterbi Voice-Leading, Player-Adaptive Comping, and Ensemble Realizer
import { clamp, mod12, mulberry32, mixSeed, resolveChord } from './ir.mjs';
import { createPocketClock } from './pocket.mjs';
import { JAZZ_COMP_CELLS, JAZZ_DRUM_CELLS, FUNK_POCKETS, NEOSOUL_POCKETS, loadExternalCorpus } from './vocab.mjs';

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
 * Guarantees 100% presence of defining guide tones (3rd + 7th) so D7 !== Dm7!
 */
export function generateCandidateVoicings(span, style = 'jazz') {
  const r = span.rootPc;
  const third = span.thirdPc;
  const fifth = span.fifthPc;
  const seventh = span.seventhPc;
  const t0 = span.tensionPcs?.[0];
  const t1 = span.tensionPcs?.[1];

  const minMidi = style === 'funk' ? 54 : 48;
  const maxMidi = style === 'funk' ? 79 : 76;
  const makeVoicing = (pcs, baseOct = 4, tag = 'A') => {
    const out = [];
    let cur = baseOct * 12 + pcs[0];
    while (cur < minMidi) cur += 12;
    while (cur > 65) cur -= 12;
    out.push(cur);
    for (let i = 1; i < pcs.length; i++) {
      let n = out[i - 1] + mod12(pcs[i] - mod12(out[i - 1]));
      if (n <= out[i - 1]) n += 12;
      out.push(n);
    }
    while (out[out.length - 1] > maxMidi && out[0] - 12 >= 45) {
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
    if (lo < minMidi - 3 || hi > maxMidi + 2) return false;
    const key = c.midis.join(',');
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

/**
 * Compute per-bar & per-span player telemetry (register & activity density) for true adaptation.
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

  // Mark gap bars immediately following active human phrases
  return byBar.map((b, i) => ({
    ...b,
    isGapAfterPlayer: b.density < 0.18 && i > 0 && byBar[i - 1].density > 0.35,
  }));
}

/**
 * Multi-bar Viterbi DP over all chord spans in the chart, explicitly reacting to soloist register!
 */
function solveVoicingPath(chart, style, playerEvents, rng) {
  const spans = chart.spans;
  const baseCenter = style === 'funk' ? 66 : style === 'neosoul' ? 61 : 60;
  const candsPerSpan = spans.map((sp) => generateCandidateVoicings(sp, style));

  // Precompute active player pitches per span
  const playerPerSpan = spans.map((sp) =>
    playerEvents.filter((ev) => ev.globalBeat < sp.globalBeat + sp.durBeats && ev.globalBeat + (ev.dur || 0.4) > sp.globalBeat),
  );

  // Viterbi DP
  const dp = [];
  const back = [];
  for (let i = 0; i < spans.length; i++) {
    const cands = candsPerSpan[i];
    const pHits = playerPerSpan[i];
    const pMidis = pHits.map((h) => h.midi).filter(Number.isFinite);
    const pMean = pMidis.length ? pMidis.reduce((a, b) => a + b, 0) / pMidis.length : null;
    // Duck piano register DOWN away from high soloist, or LIFT slightly if soloist plays low!
    const targetCenter = pMean == null ? baseCenter : (pMean >= 63 ? 54 : 66);

    const rowCost = [];
    const rowBack = [];
    for (let j = 0; j < cands.length; j++) {
      const v = cands[j].midis;
      const vMean = v.reduce((a, b) => a + b, 0) / v.length;
      let emit = Math.abs(vMean - targetCenter) * 0.48 + rng() * 0.65;

      // Explicit frequency unmasking penalty when soloist pitches collide within ±5 semitones
      if (pMidis.length) {
        let clashes = 0;
        for (const m of v) {
          for (const pm of pMidis) if (Math.abs(m - pm) <= 5) clashes++;
        }
        emit += clashes * 2.8;
      }

      if (i === 0) {
        rowCost.push(emit);
        rowBack.push(-1);
      } else {
        let bestCost = Infinity, bestPrev = 0;
        for (let k = 0; k < candsPerSpan[i - 1].length; k++) {
          const vl = voiceLeadCost(candsPerSpan[i - 1][k].midis, v);
          // Reward half-step guide-tone voice leading!
          let halfStepBonus = 0;
          for (const g of spans[i].guideTones) {
            if (candsPerSpan[i - 1][k].midis.some((pm) => Math.abs(mod12(pm) - g) === 1 || Math.abs(mod12(pm) - g) === 11)) {
              halfStepBonus += 0.35;
            }
          }
          const c = dp[i - 1][k] + vl - halfStepBonus + emit;
          if (c < bestCost) { bestCost = c; bestPrev = k; }
        }
        rowCost.push(bestCost);
        rowBack.push(bestPrev);
      }
    }
    dp.push(rowCost);
    back.push(rowBack);
  }

  const chosen = new Array(spans.length);
  let cur = dp[spans.length - 1].indexOf(Math.min(...dp[spans.length - 1]));
  for (let i = spans.length - 1; i >= 0; i--) {
    chosen[i] = candsPerSpan[i][cur];
    cur = back[i][cur];
  }
  return chosen;
}

/**
 * Multi-bar seeded walking bass engine for Jazz:
 * Supports 1, 2, 3, or 4 chords per bar, explicitly targets defining 3rds (F# on D7!),
 * and approaches the next span's bass root via half-step or fifth lead-in.
 */
function generateJazzWalkingBass(chart, seed, pocket, totalLength, events) {
  const rng = mulberry32(mixSeed(seed, 'walking-bass'));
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
    const bar = chart.bars[bIdx];
    const nextBar = chart.bars[(bIdx + 1) % chart.bars.length];
    const twoFeel = bIdx < 4 && rng() < 0.25; // occasional spacious 2-feel in bars 1-4
    let hitThirdThisBar = false;

    // Determine beat grid slots inside bar
    const stepBeats = twoFeel && bar.spans.length === 1 ? [0, 2] : Array.from({ length: Math.round(bar.beatsPerBar) }, (_, k) => k);
    for (let si = 0; si < stepBeats.length; si++) {
      const beat = stepBeats[si];
      const nextBeat = si + 1 < stepBeats.length ? stepBeats[si + 1] : bar.beatsPerBar;
      const gb = bar.globalBeat + beat;
      const { span } = spanAtBeat(chart, gb + 0.01);

      const isSpanStart = Math.abs(gb - span.globalBeat) < 0.12;
      const isLastBeforeChange = si === stepBeats.length - 1 ||
        spanAtBeat(chart, bar.globalBeat + nextBeat + 0.01).span !== span;

      // Determine upcoming target root for smooth approach notes
      let nextRootPc = nextBar.spans[0].bassPc;
      if (si + 1 < stepBeats.length) nextRootPc = spanAtBeat(chart, bar.globalBeat + nextBeat + 0.01).span.bassPc;
      else if (bIdx + 1 < chart.bars.length) nextRootPc = chart.bars[bIdx + 1].spans[0].bassPc;

      let chosenMidi;
      if (isSpanStart) {
        chosenMidi = pickNearest(span.bassPc, 31, 49, prevMidi);
        hitThirdThisBar = false;
      } else if (isLastBeforeChange && beat > 0.5) {
        // Chromatic half-step approach from above or below, or dominant 5th approach!
        const nextAnchor = pickNearest(nextRootPc, 31, 49, prevMidi);
        const dir = rng() < 0.55 ? -1 : 1;
        chosenMidi = clamp(rng() < 0.78 ? nextAnchor + dir : pickNearest(mod12(nextRootPc + 7), 31, 52, nextAnchor), 30, 54);
      } else {
        // Outline defining 3rd reliably on beats 2 or 3 (F# on D7, F on Dm7!)
        let pc;
        if (span.thirdPc != null && !hitThirdThisBar && (si === 2 || rng() < 0.68)) {
          pc = span.thirdPc;
        } else {
          const pool = [];
          if (span.thirdPc != null) pool.push(span.thirdPc, span.thirdPc);
          if (span.fifthPc != null) pool.push(span.fifthPc);
          if (span.seventhPc != null) pool.push(span.seventhPc);
          for (const spc of span.scalePcs) pool.push(spc);
          pc = pool[Math.floor(rng() * pool.length)];
        }
        const bias = prevMidi < 36 ? prevMidi + 4 : prevMidi > 48 ? prevMidi - 4 : prevMidi + (rng() < 0.5 ? 2 : -2);
        chosenMidi = pickNearest(pc, 30, 54, bias);
        if (chosenMidi === prevMidi && rng() < 0.75) {
          chosenMidi = pickNearest(span.thirdPc ?? span.fifthPc ?? span.rootPc, 30, 54, prevMidi + 3);
        }
      }
      if (span.thirdPc != null && mod12(chosenMidi) === span.thirdPc) hitThirdThisBar = true;

      const t = pocket.mapTime(bar, beat, 'bass');
      const rawDur = (nextBeat - beat) * bar.spb;
      // Optional ghosted swung skip pickup right before downbeat
      const addSkip = si === stepBeats.length - 1 && !twoFeel && rng() < 0.22;
      const dur = clamp(addSkip ? rawDur * 0.62 : rawDur * (0.86 + rng() * 0.08), 0.08, rawDur - 0.015);
      const vel = clamp((beat === 0 ? 0.88 : beat === 2 ? 0.83 : 0.75) + (rng() - 0.5) * 0.08, 0.55, 0.96);

      if (t < totalLength - 0.04) {
        events.push({ inst: 'bass', k: 'on', n: chosenMidi, t, v: vel });
        events.push({ inst: 'bass', k: 'off', n: chosenMidi, t: Math.min(totalLength - 0.005, t + dur) });
      }
      prevMidi = chosenMidi;

      if (addSkip && bar.beatsPerBar >= 3.5) {
        const skipBeat = beat + 0.667;
        const ts = pocket.mapTime(bar, skipBeat, 'bass');
        const nextAnchor = pickNearest(nextRootPc, 31, 49, prevMidi);
        const skipMidi = clamp(prevMidi + Math.sign(nextAnchor - prevMidi || 1), 30, 54);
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
 */
function resolveBassTarget(target, span, nextSpan, rng) {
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
  // Chromatic approach into upcoming chord root!
  const targetSpan = nextSpan || span;
  const nr = 31 + mod12(targetSpan.bassPc - mod12(31));
  const nextRoot = nr < 33 ? nr + 12 : nr;
  return { midi: clamp(nextRoot + (rng() < 0.6 ? -1 : 1), 30, 55), ghost: false };
}

/**
 * Compile Jazz, Funk, or Neo-Soul canonical charts via VocabEngine v2!
 */
export function arrangeVocab(chart, opts = {}) {
  const seed = opts.seed ?? 1;
  const style = opts.style || chart.style || 'jazz';
  const playerEvents = opts.playerEvents || [];
  const pocket = createPocketClock(style, seed);
  const rng = mulberry32(mixSeed(seed, 'vocab:' + style));
  const playerBars = analyzePlayerProfile(chart, playerEvents);
  const voicingPath = solveVoicingPath(chart, style, playerEvents, mulberry32(mixSeed(seed, 'voicing')));

  const spanIndexMap = new Map(chart.spans.map((s, idx) => [s, idx]));
  const events = [];
  const totalLen = chart.totalSeconds;

  if (style === 'jazz') {
    const bank = getJazzCompBank();
    const drumBank = JAZZ_DRUM_CELLS;
    const baseDrum = drumBank[Math.floor(rng() * drumBank.length)];

    // Walk bass independently with multi-bar contour coherence
    generateJazzWalkingBass(chart, seed, pocket, totalLen, events);

    // Keys + Drums comping & conversation across 2-bar phrases
    for (let b = 0; b < chart.bars.length; b += 2) {
      const barA = chart.bars[b];
      const barB = chart.bars[b + 1] || null;
      const pA = playerBars[b];
      const pB = barB ? playerBars[b + 1] : null;
      const maxDensity = Math.max(pA.density, pB?.density || 0);
      const hasGap = pA.isGapAfterPlayer || pB?.isGapAfterPlayer;
      const isTurn = barA.isPhraseTurn || barB?.isPhraseTurn;

      const wantTier = maxDensity > 0.42 ? 'sparse'
        : hasGap ? 'active'
        : isTurn ? 'turnaround'
        : (rng() < 0.7 ? 'conversational' : 'active');
      let pool = bank.filter((c) => c.density === wantTier);
      if (!pool.length) pool = bank;
      const cell = pool[Math.floor(rng() * pool.length)];

      for (let subBar = 0; subBar < 2; subBar++) {
        const bar = chart.bars[b + subBar];
        if (!bar) break;
        const pBar = playerBars[b + subBar];
        const compHits = (cell.bars[subBar % cell.bars.length] || []).slice();

        // If the bar contains multiple chord changes (e.g., 4 chords in 1 bar!), ensure each span is heard cleanly
        if (bar.spans.length >= 2) {
          for (const sp of bar.spans) {
            if (!compHits.some((h) => Math.abs(h.beat - sp.beatInBar) < 0.35)) {
              compHits.push({ beat: sp.beatInBar, dur: Math.max(0.28, sp.durBeats * 0.75), vel: 0.65 });
            }
          }
          compHits.sort((x, y) => x.beat - y.beat);
        }

        // Write piano chords using Viterbi-solved voicings
        for (let hi = 0; hi < compHits.length; hi++) {
          const hit = compHits[hi];
          if (hit.beat >= bar.beatsPerBar - 0.05) continue;
          const gb = bar.globalBeat + hit.beat;
          // If soloist is actively filling this beat loudly and this is an extra attack, duck density ~35%
          if (pBar.density > 0.45 && hi > 0 && rng() < 0.45) continue;

          const lookupBeat = hit.anticipate ? bar.globalBeat + bar.beatsPerBar + 0.05 : gb + 0.01;
          const { idx: spanIdx } = spanAtBeat(chart, Math.min(chart.totalBeats - 0.01, lookupBeat));
          const voicing = voicingPath[spanIdx];
          const t = pocket.mapTime(bar, hit.beat, 'keys');
          const vel = clamp(hit.vel * (pBar.density > 0.45 ? 0.84 : 1.0) + (rng() - 0.5) * 0.06, 0.36, 0.88);
          const nextHitBeat = hi + 1 < compHits.length ? compHits[hi + 1].beat : bar.beatsPerBar + 0.35;
          const durSec = clamp(Math.min(hit.dur, nextHitBeat - hit.beat - 0.06) * bar.spb, 0.075, totalLen - t - 0.01);
          if (durSec < 0.065 || t >= totalLen - 0.07) continue;

          voicing.midis.forEach((n, ni) => {
            const nt = t + ni * 0.004;
            events.push({ inst: 'keys', k: 'on', n, t: nt, v: vel });
            events.push({ inst: 'keys', k: 'off', n, t: Math.min(totalLen - 0.004, nt + durSec), t0: nt });
          });
        }

        // Write Jazz Drums (Ride + 2/4 Pedal Hat + Feathered Kick + Conversational Snare)
        const dCell = rng() < 0.72 ? baseDrum : drumBank[Math.floor(rng() * drumBank.length)];
        for (const rHit of dCell.ride) {
          if (rHit.beat >= bar.beatsPerBar - 0.05) continue;
          events.push({
            inst: 'drums', k: 'hit', p: rHit.p,
            t: pocket.mapTime(bar, rHit.beat, 'drums', { piece: rHit.p }),
            v: clamp(rHit.v + (rng() - 0.5) * 0.06, 0.4, 0.94),
          });
        }
        for (let bt = 0; bt < bar.beatsPerBar; bt++) {
          if (bt % 2 === 1) {
            events.push({ inst: 'drums', k: 'hit', p: 'P', t: pocket.mapTime(bar, bt, 'drums', { piece: 'P' }), v: 0.62 });
          }
          // Feathered quarter kick
          events.push({ inst: 'drums', k: 'hit', p: 'K', t: pocket.mapTime(bar, bt, 'drums', { piece: 'K', ghost: true }), v: 0.25 + (bt === 0 ? 0.06 : 0) });
        }
        // Conversational snare/kick chatter (restrained when soloist busy!)
        if (pBar.density < 0.5 || rng() < 0.35) {
          const chatter = dCell.snareChatter[Math.floor(rng() * dCell.snareChatter.length)] || [];
          for (const ch of chatter) {
            if (ch.beat >= bar.beatsPerBar - 0.05) continue;
            events.push({
              inst: 'drums', k: 'hit', p: ch.p,
              t: pocket.mapTime(bar, ch.beat, 'drums', { piece: ch.p, ghost: ch.ghost }),
              v: clamp(ch.v + (rng() - 0.5) * 0.06, 0.16, 0.72),
            });
          }
        }
        // Subtle crash at start of 8-bar chorus (except bar 0)
        if (bar.secBarIdx === 0 && bar.barIdx > 0) {
          events.push({ inst: 'drums', k: 'hit', p: 'C', t: pocket.mapTime(bar, 0, 'drums', { piece: 'C' }), v: 0.68 });
        }
        // Phrase turnaround snare pickup at bar 8 / bar 16
        if (bar.secBarIdx === bar.secBarCount - 1) {
          events.push({ inst: 'drums', k: 'hit', p: 'S', t: pocket.mapTime(bar, bar.beatsPerBar - 0.333, 'drums', { piece: 'S' }), v: 0.58 });
        }
      }
    }
  } else if (style === 'funk' || style === 'neosoul') {
    const pocketBank = style === 'funk' ? FUNK_POCKETS : NEOSOUL_POCKETS;
    const basePocket = pocketBank[Math.floor(rng() * pocketBank.length)];

    for (let b = 0; b < chart.bars.length; b += 2) {
      // Vary 2-bar pocket selection across choruses/seeds so takes don't clone each other
      const cell = (b === 0 || rng() < 0.45) ? basePocket : pocketBank[Math.floor(rng() * pocketBank.length)];

      for (let subBar = 0; subBar < 2; subBar++) {
        const bar = chart.bars[b + subBar];
        if (!bar) break;
        const pBar = playerBars[b + subBar];
        const pat = cell.bars[subBar % cell.bars.length];

        // 1. Drums (kick + snare + ghosts + hats + turnaround fill)
        for (const kBeat of pat.drums.K) {
          if (kBeat >= bar.beatsPerBar - 0.02) continue;
          events.push({ inst: 'drums', k: 'hit', p: 'K', t: pocket.mapTime(bar, kBeat, 'drums', { piece: 'K' }), v: kBeat === 0 ? 0.92 : 0.84 });
        }
        for (const sBeat of pat.drums.S) {
          if (sBeat >= bar.beatsPerBar - 0.02) continue;
          events.push({ inst: 'drums', k: 'hit', p: 'S', t: pocket.mapTime(bar, sBeat, 'drums', { piece: 'S' }), v: 0.86 + (rng() - 0.5) * 0.05 });
        }
        for (const sgBeat of (pat.drums.S_ghost || [])) {
          if (sgBeat >= bar.beatsPerBar - 0.02 || rng() < 0.25) continue;
          events.push({ inst: 'drums', k: 'hit', p: 'S', t: pocket.mapTime(bar, sgBeat, 'drums', { piece: 'S', ghost: true }), v: 0.20 + rng() * 0.12 });
        }
        for (const hBeat of pat.drums.H) {
          if (hBeat >= bar.beatsPerBar - 0.02) continue;
          const down = Math.abs(hBeat - Math.round(hBeat)) < 0.05;
          events.push({ inst: 'drums', k: 'hit', p: 'H', t: pocket.mapTime(bar, hBeat, 'drums', { piece: 'H' }), v: (down ? 0.68 : 0.44) + (rng() - 0.5) * 0.05 });
        }
        for (const oBeat of (pat.drums.O || [])) {
          if (oBeat >= bar.beatsPerBar - 0.02) continue;
          events.push({ inst: 'drums', k: 'hit', p: 'O', t: pocket.mapTime(bar, oBeat, 'drums', { piece: 'O' }), v: 0.58 });
        }
        if (bar.secBarIdx === 0 && bar.barIdx > 0) {
          events.push({ inst: 'drums', k: 'hit', p: 'C', t: pocket.mapTime(bar, 0, 'drums', { piece: 'C' }), v: 0.72 });
        }
        if (bar.secBarIdx === bar.secBarCount - 1) {
          events.push({ inst: 'drums', k: 'hit', p: 'S', t: pocket.mapTime(bar, bar.beatsPerBar - 0.5, 'drums', { piece: 'S' }), v: 0.64 });
          events.push({ inst: 'drums', k: 'hit', p: 'T', t: pocket.mapTime(bar, bar.beatsPerBar - 0.25, 'drums', { piece: 'T' }), v: 0.68 });
        }

        // 2. Bass (locked to kick grid + exact chord span at each step)
        for (const bs of pat.bass) {
          if (bs.b >= bar.beatsPerBar - 0.02) continue;
          const gb = bar.globalBeat + bs.b;
          const { idx: si, span } = spanAtBeat(chart, gb + 0.01);
          const nextSpan = chart.spans[(si + 1) % chart.spans.length];
          const lock = pat.drums.K.some((kb) => Math.abs(kb - bs.b) < 0.08);
          const { midi, ghost } = resolveBassTarget(bs.t, span, nextSpan, rng);
          const t = pocket.mapTime(bar, bs.b, 'bass', { lock });
          const dur = clamp(bs.d * bar.spb, 0.07, totalLen - t - 0.01);
          if (t < totalLen - 0.05) {
            events.push({ inst: 'bass', k: 'on', n: midi, t, v: bs.v, ...(ghost ? { art: 'ghost' } : null) });
            events.push({ inst: 'bass', k: 'off', n: midi, t: Math.min(totalLen - 0.005, t + dur) });
          }
        }

        // 3. Keys (Viterbi voice-led funk stabs / neo-soul gospel rolled chords & grace-note slides!)
        for (const ks of pat.keys) {
          if (ks.b >= bar.beatsPerBar - 0.02) continue;
          const lookupBeat = ks.anticipate ? bar.globalBeat + bar.beatsPerBar + 0.05 : bar.globalBeat + ks.b + 0.01;
          const { idx: spanIdx, span } = spanAtBeat(chart, Math.min(chart.totalBeats - 0.01, lookupBeat));
          const voicing = voicingPath[spanIdx];
          const t = pocket.mapTime(bar, ks.b, 'keys');
          const vel = clamp(ks.v * (pBar.density > 0.45 ? 0.85 : 1) + (rng() - 0.5) * 0.05, 0.38, 0.90);
          const durSec = clamp(ks.d * bar.spb, 0.08, totalLen - t - 0.01);
          if (t >= totalLen - 0.06) continue;

          // Gospel / Neo-Soul grace-note hammer-on slide into the 3rd!
          if (style === 'neosoul' && ks.grace && span.thirdPc != null && rng() < 0.72) {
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

        // 4. Clean Funk Guitar (complementary upper-register 3-string scratches & stabs)
        if (pat.gtr && opts.includeGuitar !== false) {
          for (const gs of pat.gtr) {
            if (gs.b >= bar.beatsPerBar - 0.02) continue;
            const gb = bar.globalBeat + gs.b;
            const { span } = spanAtBeat(chart, gb + 0.01);
            const t = pocket.mapTime(bar, gs.b, 'gtr');
            const vel = clamp(gs.v + (rng() - 0.5) * 0.06, 0.30, 0.86);
            // High 3-string upper triad/7th grip on strings 0..2 (e4, b3, g3 -> standard tuning 64, 59, 55)
            const open = [55, 59, 64]; // G3, B3, E4 (slots 3, 2, 1)
            const pcs = [span.thirdPc ?? span.rootPc, span.seventhPc ?? span.fifthPc ?? span.rootPc, span.tensionPcs?.[0] ?? span.rootPc];
            for (let si = 0; si < 3; si++) {
              const strIdx = 3 + si; // physical slots 3,4,5 (G3, B3, E4)
              const pc = pcs[si];
              let fret = mod12(pc - mod12(open[si])) + 5; // comfortable neck position frets 5..11
              if (fret > 12) fret -= 12;
              const midi = open[si] + fret;
              const nt = t + si * 0.005;
              if (nt >= totalLen - 0.04) continue;
              events.push({ inst: 'gtr', k: 'pluck', s: strIdx, n: midi, t: nt, v: vel, mute: gs.mute || 0.15 });
              events.push({ inst: 'gtr', k: 'damp', s: strIdx, t: Math.min(totalLen - 0.005, nt + gs.d * bar.spb), fast: gs.mute > 0.5 });
            }
          }
        }
      }
    }
  }

  // Sort chronologically for BandProcessor queue requirement
  events.sort((a, b) => a.t - b.t || (a.k === 'off' ? -1 : 1));
  return {
    events,
    bars: chart.bars.length,
    barSec: chart.bars[0]?.beatsPerBar * chart.bars[0]?.spb || 2,
    stepSec: (chart.bars[0]?.spb || 0.5) / 4,
    length: totalLen,
    marks: [],
  };
}
