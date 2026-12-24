/**
 * Interval · Session Finger Bassist (Blues Shuffle Walking + Split-Band Warm Tube Amp)
 * Generalized across arbitrary keys & chord progressions, locked in pocket behind human kicks.
 */
import { createRng } from '../session-chart.mjs';
import { loadMonoBank, readCubic, selectZone, SR } from '../bank-loader.mjs';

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

/** Map pitch class into authentic ergonomic finger bass range (E1 28 .. F2 41, max 43). */
function chooseBassRoot(pc, prevMidi = 33) {
  const cands = [];
  for (let m = 28; m <= 43; m++) {
    if (((m % 12) + 12) % 12 === ((pc % 12) + 12) % 12) cands.push(m);
  }
  if (!cands.length) return 28 + ((pc - 4 + 12) % 12);
  let best = cands[0];
  let bestCost = 1e9;
  for (const m of cands) {
    const cost = Math.abs(m - prevMidi) + (m < 30 ? 1.5 : 0) + (m > 41 ? 1.4 : 0);
    if (cost < bestCost) { bestCost = cost; best = m; }
  }
  return best;
}

/** Pick candidate step within `[lo, hi]` strictly bounded near `prevMidi` (never jumps > 7 semis). */
function fitStep(targetMidi, prevMidi, lo = 28, hi = 50) {
  const opts = [targetMidi, targetMidi - 12, targetMidi + 12].filter((m) => m >= lo && m <= hi);
  if (!opts.length) return Math.max(lo, Math.min(hi, targetMidi));
  opts.sort((a, b) => Math.abs(a - prevMidi) - Math.abs(b - prevMidi));
  return opts[0];
}

/** Choose nearest octave of `pc` to `refMidi` inside `[lo, hi]`. */
function nearestRootFor(pc, refMidi, lo = 28, hi = 46) {
  const cands = [];
  for (let m = lo; m <= hi; m++) {
    if (((m % 12) + 12) % 12 === ((pc % 12) + 12) % 12) cands.push(m);
  }
  if (!cands.length) return chooseBassRoot(pc, refMidi);
  cands.sort((a, b) => Math.abs(a - refMidi) - Math.abs(b - refMidi));
  return cands[0];
}

/** Smooth chromatic/scale approach strictly targeting `targetRootMidi` while staying close to `lastMidi`. */
function chooseApproach(lastMidi, targetRootMidi, rng) {
  const raw = [
    targetRootMidi - 1,
    targetRootMidi + 1,
    targetRootMidi - 2,
    targetRootMidi + 2,
  ].filter((m) => m >= 28 && m <= 50 && m !== lastMidi);
  if (!raw.length) return Math.max(28, Math.min(50, targetRootMidi - 1));
  raw.sort((a, b) => Math.abs(a - lastMidi) - Math.abs(b - lastMidi));
  if (raw.length >= 2 && Math.abs(raw[1] - lastMidi) <= 3 && rng() < 0.22) {
    return raw[1];
  }
  return raw[0];
}

/**
 * Compose authentic connected Chicago/Texas blues shuffle finger-bass lines locked to drummer kicks & swing.
 */
export function composeBassTrack(chart, drumPlan, { cues = null, seed = chart.seed } = {}) {
  const rng = createRng(seed + 303);
  const kicks = drumPlan.events.filter((e) => e.lane === 'K');
  const hatsOff = drumPlan.events.filter((e) => 'HOR'.includes(e.lane) && (e.beatInBar % 1) >= 0.50);

  const kickNear = (tTarget) => {
    let best = null;
    let bestD = 0.045;
    for (const k of kicks) {
      const d = Math.abs(k.t - tTarget);
      if (d < bestD) { bestD = d; best = k; }
    }
    return best;
  };

  const skipNear = (tTarget) => {
    let best = null;
    let bestD = 0.060;
    for (const h of hatsOff) {
      const d = Math.abs(h.t - tTarget);
      if (d < bestD) { bestD = d; best = h; }
    }
    return best;
  };

  const notes = [];
  let prevMidi = chooseBassRoot(chart.key.tonicPc, 33);

  for (const bar of chart.bars) {
    const spb = chart.spb;
    const isEnding = bar.sectionRole === 'ending';
    const isIntro = bar.sectionRole === 'intro';
    const isChorus2 = bar.sectionRole === 'chorus2';
    const ch0 = bar.chords[0];

    if (isEnding) {
      const rMidi = chooseBassRoot(ch0.bassPc, prevMidi);
      const tHit = bar.tStart + 0.004;
      notes.push({
        t: tHit,
        dur: Math.min(2.8, chart.durationSec - tHit - 0.15),
        midi: rMidi,
        vel: 0.86,
        art: 'norm',
        slideFrom: rMidi - 2 >= 28 ? rMidi - 2 : null,
        chord: ch0.symbol,
        barIdx: bar.barIdx,
      });
      continue;
    }

    const pushNote = (beatOffset, durBeats, rawMidi, vel, extra = {}) => {
      // Conversation cue: subtly clip beat-2 sustain after a heavy snare crack on beat 2 (`vel >= 0.88`)
      const adjDurBeats = (cues && Math.abs(beatOffset - 2) < 0.05 && cues.hasHeavySnareAt(bar.barIdx, 1.0, 0.88))
        ? Math.min(durBeats, 0.82)
        : durBeats;
      const midi = Math.max(28, Math.min(50, rawMidi));
      const rawT = bar.tStart + beatOffset * spb;
      let tNote;
      if (cues?.beatTime) {
        // Lock straight to shared human swing clock (+4 ms laid-back pocket behind kick/snare/hat)
        tNote = cues.beatTime(bar.barIdx, beatOffset) + 0.004 + (rng() - 0.5) * 0.002;
      } else {
        let pocketOffset = (rng() - 0.5) * 0.004;
        if (beatOffset === 0 || beatOffset === 2) {
          const k = kickNear(rawT);
          if (k) pocketOffset = (k.t - rawT) + (0.003 + rng() * 0.003); // 3–6 ms warm pocket behind kick
        } else if (extra.art === 'ghost' || extra.art === 'skip') {
          const sk = skipNear(rawT);
          if (sk) pocketOffset = (sk.t - rawT) + 0.002;
        }
        tNote = rawT + pocketOffset;
      }
      notes.push({
        t: Math.max(0.001, tNote),
        dur: Math.max(0.08, adjDurBeats * spb),
        midi,
        vel: Math.max(0.28, Math.min(0.92, vel)),
        art: extra.art || 'norm',
        slideFrom: extra.slideFrom ?? null,
        chord: extra.chord || ch0.symbol,
        barIdx: bar.barIdx,
      });
      prevMidi = midi;
    };

    const downVel = isIntro ? 0.78 : (isChorus2 ? 0.88 : 0.84);
    const backVel = isIntro ? 0.68 : (isChorus2 ? 0.76 : 0.72);
    const midVel = isIntro ? 0.76 : (isChorus2 ? 0.84 : 0.80);

    // Split bar (2 chords inside 1 bar, e.g. ['F#m7', 'B7'] or ['B7b9', 'E7'])
    if (bar.chords.length >= 2) {
      const [cA, cB] = bar.chords;
      const rA = chooseBassRoot(cA.bassPc, prevMidi);
      const rB = chooseBassRoot(cB.bassPc, rA);
      const nextR = bar.chords[1].nextSpan ? chooseBassRoot(bar.chords[1].nextSpan.bassPc, rB) : rA;

      pushNote(0, 0.94, rA, downVel, { chord: cA.symbol });
      pushNote(1, 0.90, chooseApproach(rA, rB, rng), backVel, { chord: cA.symbol });
      pushNote(2, 0.94, rB, midVel, { chord: cB.symbol });
      pushNote(3, 0.88, chooseApproach(rB, nextR, rng), backVel + 0.03, { chord: cB.symbol });
      continue;
    }

    // Whole-bar single chord — choose root nearest to previous ending pitch (eliminates cliff drops!)
    const r = chooseBassRoot(ch0.bassPc, prevMidi);
    const nextR = ch0.nextSpan ? chooseBassRoot(ch0.nextSpan.bassPc, r) : r;
    const staysTwoBars = ch0.nextSpan
      && ch0.nextSpan.rootPc === ch0.rootPc
      && ch0.nextSpan.family === ch0.family
      && bar.sectionBarIdx % 2 === 0;
    const wasContinued = ch0.prevSpan
      && ch0.prevSpan.rootPc === ch0.rootPc
      && ch0.prevSpan.family === ch0.family
      && ch0.prevSpan.durBeats >= 4
      && bar.sectionBarIdx % 2 === 1;

    const third = fitStep(r + ch0.bassThird, r);
    const fourth = fitStep(r + 5, third);
    const sharp4 = fitStep(r + 6, fourth);
    const fifth = fitStep(r + (ch0.fifth ?? 7), third);
    const sixth = fitStep(r + (ch0.family === 'dim' ? 6 : 9), fifth);
    const flat7 = fitStep(r + (ch0.family === 'maj' ? 11 : ch0.family === 'dim' ? 9 : 10), sixth);

    const doSlide = (
      (!isIntro && bar.sectionBarIdx === 0)
      || (bar.sectionRole === 'chorus1' && bar.sectionBarIdx === 4)
      || (isChorus2 && bar.sectionBarIdx === 8)
    ) && r - 2 >= 28;
    const endDur = bar.isSectionEnd && !isIntro ? 0.82 : 0.92;

    const flat6 = fitStep(r + 8, flat7);
    const upFourth = (((nextR - r) % 12) + 12) % 12 === 5;
    const isChorus1 = bar.sectionRole === 'chorus1';

    // 1. Classic 12-bar blues turnaround: Bar 11 (I7)
    //    Chorus 1: ascending R - 3 - 4 - #4 -> V7
    //    Chorus 2: descending R - b7 - 6 - b6 -> V7 (distinct second-chorus arc!)
    if (!isIntro && bar.sectionBarCount >= 12 && bar.sectionBarIdx === bar.sectionBarCount - 2 && ch0.rootPc === chart.key.tonicPc) {
      if (isChorus2) {
        const dn7 = r - 2 >= 28 ? r - 2 : flat7;
        const dn6 = r - 3 >= 28 ? r - 3 : sixth;
        const dnb6 = r - 4 >= 28 ? r - 4 : flat6;
        if (Math.abs(dn7 - r) <= 5 && Math.abs(dnb6 - nextR) <= 5) {
          pushNote(0, 0.88, r, downVel);
          pushNote(0.66, 0.26, r, 0.50, { art: 'skip' });
          pushNote(1, 0.92, dn7, backVel);
          pushNote(2, 0.90, dn6, midVel);
          pushNote(3, 0.90, dnb6, backVel + 0.04);
        } else {
          pushNote(0, 0.90, r, downVel);
          pushNote(0.66, 0.26, r, 0.50, { art: 'skip' });
          pushNote(1, 0.92, third, backVel);
          pushNote(2, 0.92, fourth, midVel);
          pushNote(3, 0.92, sharp4, backVel + 0.04);
        }
      } else {
        pushNote(0, 0.95, r, downVel);
        pushNote(1, 0.92, third, backVel);
        pushNote(2, 0.94, fourth, midVel);
        pushNote(3, 0.92, sharp4, backVel + 0.04);
      }
      continue;
    }

    // 2. Bar 12 turnaround V7 chord resolving smoothly into next chorus or Ending
    if (bar.isTurnaround && bar.sectionBarIdx === bar.sectionBarCount - 1) {
      if (isChorus2) {
        // Texas shuffle turnaround: V7: R - 3 - 5 - b7/approach
        const appV = chooseApproach(fifth, nextR, rng);
        pushNote(0, 0.92, r, downVel);
        pushNote(1, 0.90, third, backVel);
        pushNote(2, 0.90, fifth, midVel);
        pushNote(3, endDur, appV, backVel + 0.05);
        continue;
      }
      const m2 = fitStep(r + 2, r);
      const mb3 = fitStep(r + 3, m2);
      const lead = fitStep(r + 4, mb3);
      if (Math.abs(lead - nextR) <= 2) {
        pushNote(0, 0.95, r, downVel);
        pushNote(1, 0.92, m2, backVel);
        pushNote(2, 0.94, mb3, midVel);
        pushNote(3, endDur, lead, backVel + 0.05);
      } else {
        const down7 = r - 2 >= 28 ? r - 2 : fitStep(r + 5, r);
        const dn6 = r - 3 >= 28 ? r - 3 : fitStep(r + 3, down7);
        const app = chooseApproach(dn6, nextR, rng);
        pushNote(0, 0.95, r, downVel);
        pushNote(1, 0.92, down7, backVel);
        pushNote(2, 0.94, dn6, midVel);
        pushNote(3, endDur, app, backVel + 0.05);
      }
      continue;
    }

    // 3. 2-bar dominant chord (I7 or IV7): varied Chicago/Texas blues shuffle
    if (ch0.family === 'dom' && !wasContinued && staysTwoBars) {
      if (isChorus1 && bar.sectionBarIdx >= 4 && Math.abs(fifth - r) <= 7 && Math.abs(flat7 - fifth) <= 4) {
        // Blues variation: R - 5 - b7 - 6 (rolling shuffle tension)
        pushNote(0, 0.94, r, downVel, { slideFrom: doSlide ? r - 2 : null });
        pushNote(1, 0.92, fifth, backVel);
        pushNote(2, 0.92, flat7, midVel);
        pushNote(3, 0.90, sixth, backVel);
      } else {
        pushNote(0, isChorus2 ? 0.86 : 0.95, r, downVel, { slideFrom: doSlide ? r - 2 : null });
        if (isChorus2) {
          pushNote(0.66, 0.26, r, 0.52, { art: 'skip' });
        }
        pushNote(1, 0.92, third, backVel);
        pushNote(2, isChorus2 ? 0.86 : 0.94, fifth, midVel);
        if (isChorus2 && bar.sectionBarIdx % 4 === 0) {
          pushNote(2.66, 0.26, fifth, 0.49, { art: 'skip' });
        }
        pushNote(3, 0.90, sixth, backVel);
      }
      if ((isChorus2 || bar.sectionBarIdx === 3) && rng() < 0.70) {
        pushNote(3.66, 0.24, sixth, 0.44, { art: 'ghost' });
      }
    } else if (ch0.family === 'dom' && wasContinued) {
      pushNote(0, isChorus2 ? 0.88 : 0.95, flat7, downVel);
      if (isChorus2) {
        pushNote(0.66, 0.26, sixth, 0.49, { art: 'skip' });
      }
      // If high on the neck heading to a lower root (e.g. D7 -> A7, C3 -> A1), arpeggiate smoothly down!
      if (flat7 - nextR >= 10) {
        pushNote(1, 0.92, fifth, backVel);
        pushNote(2, 0.94, third, midVel);
        pushNote(3, endDur, r, backVel);
        if (!bar.isSectionEnd && (isChorus2 || bar.sectionBarIdx === 5) && rng() < 0.50) {
          pushNote(3.66, 0.24, r, 0.44, { art: 'ghost' });
        }
      } else {
        pushNote(1, 0.92, sixth, backVel);
        pushNote(2, 0.94, fifth, midVel);
        const targetNext = ch0.nextSpan ? chooseBassRoot(ch0.nextSpan.bassPc, fifth) : nextR;
        const app = chooseApproach(fifth, targetNext, rng);
        pushNote(3, endDur, app, backVel);
        if (!bar.isSectionEnd && (isChorus2 || bar.sectionBarIdx === 5) && rng() < 0.50) {
          pushNote(3.66, 0.24, app, 0.44, { art: 'ghost' });
        }
      }
    } else if (ch0.family === 'dim' || ch0.family === 'halfdim') {
      const d3 = fitStep(r + 3, r);
      const d5 = fitStep(r + 6, d3);
      pushNote(0, 0.95, r, downVel);
      pushNote(1, 0.92, d3, backVel);
      pushNote(2, 0.94, d5, midVel);
      pushNote(3, endDur, chooseApproach(d5, nextR, rng), backVel);
    } else if (ch0.family === 'min') {
      pushNote(0, 0.95, r, downVel);
      if (nextR < r && r - 5 >= 28) {
        // Walk smoothly downward (e.g. F#m7 -> B7: F#2 -> E2 -> C#2 -> C2 -> B1)
        const m7dn = r - 2;
        const m5dn = r - 5;
        pushNote(1, 0.92, m7dn, backVel);
        pushNote(2, 0.94, m5dn, midVel);
        pushNote(3, endDur, chooseApproach(m5dn, nextR, rng), backVel);
      } else {
        const m3 = fitStep(r + 3, r);
        const m5 = fitStep(r + 7, m3);
        const targetNext = ch0.nextSpan ? chooseBassRoot(ch0.nextSpan.bassPc, m5) : nextR;
        pushNote(1, 0.92, m3, backVel);
        pushNote(2, 0.94, m5, midVel);
        pushNote(3, endDur, chooseApproach(m5, targetNext, rng), backVel);
      }
    } else {
      // Single-bar dominant (quick change IV7, Bar 9 V7, Bar 10 IV7, Intro bars)
      const wantSkip = isChorus2 && (bar.sectionBarIdx === 8 || bar.sectionBarIdx === 9);
      pushNote(0, wantSkip ? 0.86 : 0.95, r, downVel, { slideFrom: doSlide ? r - 2 : null });
      if (wantSkip) {
        pushNote(0.66, 0.26, r, 0.52, { art: 'skip' });
      }
      if (nextR < r && r - 5 >= 28) {
        // Walk smoothly DOWNWARD toward lower target (e.g. D2 -> C2 -> B1 -> Bb1 -> A1!)
        const dn7 = r - 2;
        const dn6 = r - 3;
        pushNote(1, 0.92, dn7, backVel);
        pushNote(2, 0.92, dn6, midVel);
        pushNote(3, endDur, chooseApproach(dn6, nextR, rng), backVel);
      } else if (upFourth && !isIntro && Math.abs(sharp4 - nextR) <= 2 && Math.abs(third - r) <= 5) {
        // Chromatic walk-up R - 3 - 4 - #4 when climbing up a fourth (e.g. A -> D or D -> G)
        pushNote(1, 0.92, third, backVel);
        pushNote(2, 0.92, fourth, midVel);
        pushNote(3, endDur, sharp4, backVel + 0.03);
      } else if (isChorus1 && bar.sectionBarIdx % 3 === 1 && Math.abs(flat7 - fifth) <= 4) {
        // Rolling blues figure R - 5 - b7 - 6
        pushNote(1, 0.92, fifth, backVel);
        pushNote(2, 0.92, flat7, midVel);
        pushNote(3, endDur, chooseApproach(flat7, nextR, rng), backVel);
      } else {
        // Walk UPWARD toward higher target (e.g. A1 -> C#2 -> E2 -> Eb2 -> D2)
        const n2 = fitStep(r + 4, r);
        const n3 = fitStep(r + 7, n2);
        const app = chooseApproach(n3, nextR, rng);
        pushNote(1, 0.92, n2, backVel);
        pushNote(2, 0.94, n3, midVel);
        pushNote(3, endDur, app, backVel);
      }
      if (!isIntro && !bar.isSectionEnd && (bar.sectionBarIdx === 3 || (isChorus2 && bar.sectionBarIdx % 2 === 0))) {
        pushNote(3.66, 0.24, prevMidi, 0.44, { art: 'ghost' });
      }
    }
  }

  notes.sort((a, b) => a.t - b.t);
  return { notes };
}

/**
 * Render monophonic bass (`voice`: 'finger' -> bass-hd, 'pick' -> pick-hd, 'upright' -> upright-hd)
 * (decoded at 48 kHz -> step = 1.0 * 2^(ds/12)) with progressive damping and voice-specific amp/EQ.
 */
export function renderBassTrack(bassPlan, chart, { voice = 'finger', seed = chart.seed } = {}) {
  const bankName = voice === 'pick' ? 'pick-hd' : (voice === 'upright' ? 'upright-hd' : 'bass-hd');
  const bank = loadMonoBank(bankName);
  const totalFrames = Math.ceil(chart.durationSec * SR);
  const dry = new Float64Array(totalFrames);
  const rng = createRng(seed + 404);
  const rrMap = new Map();

  const sorted = bassPlan.notes;
  const relFrames = Math.round((voice === 'upright' ? 0.036 : 0.018) * SR);
  const openStrings = [28, 33, 38, 43];
  const pickPos = (midi) => {
    let best = { string: 0, fret: Math.max(0, midi - 28), cost: 1e9 };
    for (let s = 0; s < openStrings.length; s++) {
      const f = midi - openStrings[s];
      if (f < 0 || f > 15) continue;
      const cost = Math.abs(f - 5) * 0.35 + (f > 10 ? 2.5 : 0);
      if (cost < best.cost) best = { string: s, fret: f, cost };
    }
    return best;
  };

  for (let ni = 0; ni < sorted.length; ni++) {
    const ev = sorted[ni];
    const startFrame = Math.round(ev.t * SR);
    if (startFrame < 0 || startFrame >= totalFrames - 64) continue;

    const nextStart = ni + 1 < sorted.length ? Math.round(sorted[ni + 1].t * SR) : totalFrames;
    const isGhost = ev.art === 'ghost';
    const isSkip = ev.art === 'skip';
    const rawDurF = Math.round(ev.dur * SR);
    const durF = Math.min(rawDurF, Math.max(Math.round(0.055 * SR), nextStart - startFrame - 36));

    const pitchLookup = Math.max(23, Math.min(71, ev.midi));
    const zones = bank.zones.filter((z) => pitchLookup >= z.lo && pitchLookup <= z.hi);
    if (!zones.length) continue;

    const z = selectZone(zones, ev.vel, rrMap, `${bankName}:${pitchLookup}`, rng);
    if (!z) continue;

    const startMidi = ev.slideFrom != null ? ev.slideFrom : ev.midi;
    const deltaSemi = ev.midi - startMidi;
    // Decoded .f32 caches are ALREADY at SR (48 kHz) — ratio MUST be 1.0!
    const baseStep = Math.pow(2, (startMidi - z.root + (z.tune || 0) / 100) / 12);
    const slideWait = Math.round(0.022 * SR);
    const slideDur = deltaSemi !== 0 ? Math.min(durF - Math.round(0.04 * SR), Math.round(0.058 * SR)) : 0;

    // Ergonomic string/fret warmth & alternating finger/pick touch
    const pos = pickPos(ev.midi);
    const touchGain = (ni % 2 === 1) ? 0.96 : 1.00;
    const stringLpHz = voice === 'pick'
      ? (2600 + pos.string * 340 + Math.max(0, 8 - pos.fret) * 60)
      : voice === 'upright'
        ? 4600
        : (1850 + pos.string * 340 + Math.max(0, 8 - pos.fret) * 65);
    const stringLp = mkBq('lp', stringLpHz, SR, 0.74);

    // Match after-hours/bass.mjs calibration (~0.080 RMS into split-band tube stage)
    const targetRms = isGhost ? 0.040 : isSkip ? (0.064 * Math.pow(ev.vel, 1.02)) : (0.082 * Math.pow(ev.vel, 1.02));
    const gain = (targetRms / z.rms) * touchGain;

    let ghostLp = 0;
    let relLp = 0;
    const ghostAlpha = 1 - Math.exp((-2 * Math.PI * 360) / SR);
    let cursor = z.start;
    const tensionDecay = 0.045 * SR;

    for (let i = 0; i < durF + relFrames && startFrame + i < totalFrames; i++) {
      if (cursor + 3 >= bank.pcm.length || cursor - z.start >= z.len) break;
      let s = readCubic(bank.pcm, cursor);
      s = tickBq(stringLp, s);
      if (isGhost) {
        ghostLp += ghostAlpha * (s - ghostLp);
        s = ghostLp * 1.15;
      }
      let env = 1;
      if (i < 42) {
        env = i / 42;
      } else if (i >= durF) {
        const u = Math.min(1, (i - durF) / Math.max(1, relFrames));
        const dampCoef = 0.88 - 0.78 * u;
        relLp += (s - relLp) * dampCoef;
        s = s + (relLp - s) * u;
        env = 0.5 + 0.5 * Math.cos(Math.PI * u);
      } else {
        relLp = s;
      }
      dry[startFrame + i] += s * gain * env;

      let semiShift = 0;
      if (slideDur > 0 && i > slideWait) {
        const u = Math.min(1, (i - slideWait) / slideDur);
        const eased = u * u * (3 - 2 * u);
        semiShift = deltaSemi * eased;
      }
      const tensionDrop = 1.0 + (voice === 'upright' ? 0.0014 : 0.0022) * ev.vel * Math.exp(-i / tensionDecay);
      cursor += baseStep * Math.pow(2, semiShift / 12) * tensionDrop;
    }
  }

  const out = new Float64Array(totalFrames);

  if (voice === 'upright') {
    // Natural acoustic double bass EQ (no tube fuzz): HP 34 Hz, -1.4 dB @ 170 Hz, +1.0 dB @ 720 Hz, LP 5200 Hz
    const hpf = mkBq('hp', 34, SR, 0.72);
    const mud = mkBq('peak', 170, SR, 0.86, -1.4);
    const wood = mkBq('peak', 720, SR, 0.90, 1.0);
    const lpf = mkBq('lp', 5200, SR, 0.70);
    for (let i = 0; i < totalFrames; i++) {
      out[i] = tickBq(lpf, tickBq(wood, tickBq(mud, tickBq(hpf, dry[i])))) * 1.45;
    }
    return { mono: out, dry, notes: sorted, voice, bankName };
  }

  const isPick = voice === 'pick';
  // Split-band tube amp (finger: B-15 vintage 15"; pick: classic/rock growl matching bassrigs.json)
  const splitLp = mkBq('lp', isPick ? 175 : 210, SR, 0.74);
  const hpf = mkBq('hp', 36, SR, 0.74);
  const warmLow = mkBq('peak', isPick ? 115 : 82, SR, 0.95, isPick ? 1.6 : 1.4);
  const clearMud = mkBq('peak', isPick ? 230 : 215, SR, 1.0, isPick ? -1.4 : -1.8);
  const throat = mkBq('peak', isPick ? 900 : 460, SR, 1.05, isPick ? 2.4 : 1.8);
  const growl = mkBq('peak', isPick ? 1800 : 880, SR, 1.15, isPick ? 1.2 : 3.4);
  const cabRoll = mkBq('peak', isPick ? 3400 : 2800, SR, 0.85, isPick ? -1.8 : -2.8);
  const lpf = mkBq('lp', isPick ? 4400 : 3800, SR, 0.72);

  let lowEnv = 0;
  let edgeEnv = 0;
  const lowAtt = 1 - Math.exp(-1 / (0.012 * SR));
  const lowRel = 1 - Math.exp(-1 / (0.160 * SR));
  const edgeAtt = 1 - Math.exp(-1 / (0.004 * SR));
  const edgeRel = 1 - Math.exp(-1 / (0.095 * SR));
  const drive = isPick ? 7.2 : 4.2;
  for (let i = 0; i < totalFrames; i++) {
    const s = dry[i];
    const low = tickBq(splitLp, s);
    const edge = s - low;

    const al = Math.abs(low);
    lowEnv += (al - lowEnv) * (al > lowEnv ? lowAtt : lowRel);
    const cleanLow = low / (1 + 2.4 * lowEnv);

    const ae = Math.abs(edge);
    edgeEnv += (ae - edgeEnv) * (ae > edgeEnv ? edgeAtt : edgeRel);
    const asym = Math.tanh(drive * edge + 0.10 * drive * edge * edge) / drive;
    const warmEdge = (0.18 * edge + (isPick ? 0.98 : 0.85) * asym) / (1 + 1.6 * edgeEnv);

    const sat = cleanLow + warmEdge;
    out[i] = tickBq(lpf, tickBq(cabRoll, tickBq(growl, tickBq(throat, tickBq(clearMud, tickBq(warmLow, tickBq(hpf, sat))))))) * 1.48;
  }

  return { mono: out, dry, notes: sorted, voice, bankName };
}
