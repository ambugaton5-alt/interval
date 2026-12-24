/**
 * Interval · Session Chicago/Texas Blues Pianist & Suitcase Rhodes (v11)
 * Breathable open 3-note blues voicings (zero muddy major-2nd rubs), tight two-hand touch,
 * varied syncopated comping locked to the shared human swing clock, stepwise melodic
 * blues answers (zero octave-wrap jumps), and rich dynamic rendering for `moonlight`,
 * `meta`, `piano-hd`, and warm barky tube-driven `ep-hd` Suitcase Rhodes.
 */
import { createRng } from '../session-chart.mjs';
import { loadStereoInstrument, readCubic, selectZone, SR } from '../bank-loader.mjs';
import { hammers } from '../../pianist/hammer.mjs';
import { VALID_CHORD_INTERVALS } from './guitarist.mjs';

function mkBq(type, freq, sr, q = 0.7071, gainDb = 0) {
  const f = Math.max(12, Math.min(sr * 0.46, freq));
  const w0 = (2 * Math.PI * f) / sr, c = Math.cos(w0), s = Math.sin(w0);
  const A = Math.pow(10, gainDb / 40);
  const al = s / (2 * Math.max(0.1, q));
  let b0 = 1, b1 = 0, b2 = 0, a0 = 1, a1 = 0, a2 = 0;
  if (type === 'hp') { b0 = (1 + c) / 2; b1 = -(1 + c); b2 = (1 + c) / 2; a0 = 1 + al; a1 = -2 * c; a2 = 1 - al; }
  else if (type === 'lp') { b0 = (1 - c) / 2; b1 = 1 - c; b2 = (1 - c) / 2; a0 = 1 + al; a1 = -2 * c; a2 = 1 - al; }
  else if (type === 'peak') { b0 = 1 + al * A; b1 = -2 * c; b2 = 1 - al * A; a0 = 1 + al / A; a1 = -2 * c; a2 = 1 - al / A; }
  return { b0: b0 / a0, b1: b1 / a0, b2: b2 / a0, a1: a1 / a0, a2: a2 / a0, z1: 0, z2: 0 };
}
function tickBq(q, x) {
  const y = q.b0 * x + q.z1;
  q.z1 = q.b1 * x - q.a1 * y + q.z2;
  q.z2 = q.b2 * x - q.a2 * y;
  return y;
}

/**
 * Choose a breathable, open 3-note blues voicing (or clean 3–4 note grip on alt/dim/halfdim)
 * strictly inside `MIDI 50..74`, 100% inside `VALID_CHORD_INTERVALS(chord)`, >= 3 distinct PCs,
 * strongly preferring adjacent intervals >= 3 semitones to eliminate muddy major-2nd rubs.
 */
function chooseOpenBluesVoicing(chord, prevVoicing = [55, 61, 64]) {
  const r = ((chord.rootPc % 12) + 12) % 12;
  const q = String(chord.quality || '');
  const { allowed } = VALID_CHORD_INTERVALS(chord);
  const allowedSet = new Set(allowed);

  // Curated idiomatic open blues pitch-class sets (all subsets of VALID_CHORD_INTERVALS)
  let templates;
  if (chord.family === 'dom_alt') {
    templates = q === '7#9'
      ? [[4, 10, 3], [4, 7, 10, 3]]
      : [[4, 10, 1], [4, 7, 10, 1]];
  } else if (chord.family === 'min') {
    templates = [[3, 10, 2], [3, 7, 10], [0, 3, 10]];
  } else if (chord.family === 'maj') {
    templates = [[4, 11, 2], [4, 7, 11], [0, 4, 11]];
  } else if (chord.family === 'dim') {
    templates = [[0, 3, 6, 9], [3, 6, 9]];
  } else if (chord.family === 'halfdim') {
    templates = [[3, 6, 10], [3, 6, 10, 0]];
  } else {
    // Plain dominant (`7`, `9`, `13`): spacious shell + color (NO cramped 4-note cluster!)
    templates = q.includes('13')
      ? [[4, 10, 9], [10, 2, 4], [4, 7, 10]]
      : [[4, 10, 2], [4, 7, 10], [10, 2, 4], [0, 4, 10]];
  }

  const prevCenter = prevVoicing.reduce((a, b) => a + b, 0) / Math.max(1, prevVoicing.length);
  const cands = [];

  for (const tpl of templates) {
    const pcs = [];
    for (const deg of tpl) {
      if (!allowedSet.has(deg)) continue;
      const pc = (r + deg) % 12;
      if (!pcs.includes(pc)) pcs.push(pc);
    }
    if (pcs.length < 3) continue;

    // Enumerate open inversions inside MIDI 50..74 (with span 7..16 semitones for airy breathing room)
    for (let inv = 0; inv < pcs.length; inv++) {
      const order = pcs.map((_, i) => pcs[(inv + i) % pcs.length]);
      for (let start = 50; start <= 64; start++) {
        let bass = start;
        while (((bass % 12) + 12) % 12 !== order[0]) bass++;
        if (bass > 65 || bass < 50) continue;
        const notes = [bass];
        let ok = true;
        for (let i = 1; i < order.length; i++) {
          let m = notes[i - 1] + 3; // encourage breathable >= minor-3rd spacing first
          while (((m % 12) + 12) % 12 !== order[i]) m++;
          if (m > 74) { ok = false; break; }
          notes.push(m);
        }
        if (!ok) continue;
        const span = notes[notes.length - 1] - notes[0];
        if (span > 16) continue;

        let minGap = 99;
        let rubPenalty = 0;
        for (let i = 1; i < notes.length; i++) {
          const gap = notes[i] - notes[i - 1];
          if (gap < minGap) minGap = gap;
          if (gap < 3) rubPenalty += 10.0;
          if (gap === 1) rubPenalty += 18.0;
        }
        const center = notes.reduce((a, b) => a + b, 0) / notes.length;
        // Voice-leading distance to previous chord + preference for warm open mid-register (~61)
        let vlCost = Math.abs(center - prevCenter) * 1.1;
        for (const n of notes) {
          const nearest = Math.min(...prevVoicing.map((p) => Math.abs(p - n)));
          vlCost += nearest * 0.25;
        }
        const cost = vlCost + rubPenalty + Math.abs(center - 61.5) * 0.35 + (span < 7 ? 2.5 : 0);
        cands.push({ notes, cost });
      }
    }
  }

  cands.sort((a, b) => a.cost - b.cost);
  if (cands.length) return cands[0].notes;

  // Safe fallback guaranteed valid pitch classes inside MIDI 50..74
  const fb = [];
  for (const deg of allowed) {
    const pc = (r + deg) % 12;
    let m = 54 + ((pc - 6 + 12) % 12);
    while (m < 50) m += 12;
    while (m > 74) m -= 12;
    if (!fb.some((x) => (x % 12) === pc)) fb.push(m);
    if (fb.length === 3) break;
  }
  return fb.sort((a, b) => a - b);
}

/** Find the pitch strictly inside `VALID_CHORD_INTERVALS(chord)` nearest to `targetMidi` (zero octave-wrap bugs). */
function nearestValidChordMidi(targetMidi, chord, lo = 60, hi = 76) {
  const r = ((chord.rootPc % 12) + 12) % 12;
  const { allowed } = VALID_CHORD_INTERVALS(chord);
  const allowedSet = new Set(allowed);
  let best = null;
  let bestD = 1e9;
  for (let m = lo; m <= hi; m++) {
    const iv = ((m - r) % 12 + 12) % 12;
    if (!allowedSet.has(iv)) continue;
    const d = Math.abs(m - targetMidi);
    if (d < bestD) { bestD = d; best = m; }
  }
  return best ?? targetMidi;
}

/** Build a stepwise chord-tone MIDI pitch from an exact chord degree near `anchor`. */
function degNear(chord, deg, anchor, lo = 62, hi = 75) {
  const pc = ((((chord.rootPc % 12) + 12) % 12) + deg) % 12;
  let best = null;
  let bestD = 1e9;
  for (let m = lo; m <= hi; m++) {
    if (((m % 12) + 12) % 12 !== pc) continue;
    const d = Math.abs(m - anchor);
    if (d < bestD) { bestD = d; best = m; }
  }
  return best ?? nearestValidChordMidi(anchor, chord, lo, hi);
}

/**
 * Compose authentic, soulful, varied Chicago/Texas blues piano comping & answers.
 * Zero beat-2-only walls, zero octave-wrap jumps, zero muddy clusters, zero Guitar collisions.
 */
export function composePianoTrack(chart, { cues = null, seed = chart.seed } = {}) {
  const rng = createRng(seed + 707);
  const events = [];
  const pedals = [];
  let prevVoicing = [55, 61, 64];

  const beatAt = (barIdx, barT, beatOff) => (cues?.beatTime ? cues.beatTime(barIdx, beatOff) : (barT + beatOff * chart.spb));

  const pushNote = (t, durBeats, midi, vel, chord, barIdx) => {
    events.push({
      t: Math.max(0.002, t),
      dur: Math.max(0.06, durBeats * chart.spb),
      midi,
      vel: Math.min(0.86, Math.max(0.28, vel)),
      chord: chord.symbol,
      barIdx,
    });
  };

  /**
   * Strike a voicing with tight, natural two-hand touch (`spread: 0.005..0.009 s`).
   * Automatically adds a brief clean damper-pedal catch on sustained landings (`durBeats >= 1.2`),
   * releasing before the next bar's harmony so nothing ever blurs across chord changes.
   */
  const addChordStrike = (barT, beatOff, durBeats, voicing, vel, chord, barIdx, {
    spread = 0.006,
    topAccent = 1.07,
    pedal = true,
  } = {}) => {
    const jitter = cues?.beatTime ? (rng() - 0.5) * 0.0025 : (rng() - 0.5) * 0.005;
    const t0 = Math.max(0.004, beatAt(barIdx, barT, beatOff) + jitter);

    voicing.forEach((midi, idx) => {
      const isTop = idx === voicing.length - 1;
      const shapeMul = isTop ? topAccent : (0.86 + idx * 0.05);
      const nVel = Math.min(0.84, Math.max(0.32, vel * shapeMul * (0.96 + rng() * 0.07)));
      pushNote(t0 + idx * spread, durBeats, midi, nVel, chord, barIdx);
    });

    if (pedal && durBeats >= 1.15) {
      const barEnd = barT + chart.beatsPerBar * chart.spb - 0.06;
      const pEnd = Math.min(chart.durationSec - 0.15, barEnd, t0 + durBeats * chart.spb * 0.92);
      if (pEnd > t0 + 0.12) {
        pedals.push({ start: t0 + 0.015, end: pEnd });
      }
    }
  };

  /** Crisp 2–3 note upper blues stab for swung anticipations & conversational fills. */
  const addUpperStab = (barT, beatOff, durBeats, voicing, vel, chord, barIdx) => {
    const grip = voicing.length >= 3 ? voicing : chooseOpenBluesVoicing(chord, voicing);
    addChordStrike(barT, beatOff, durBeats, grip, vel, chord, barIdx, {
      spread: 0.005,
      topAccent: 1.09,
      pedal: false,
    });
  };

  /**
   * Stepwise, singing blues-piano phrase strictly anchored inside `MIDI 64..74`
   * (`max consecutive leap <= 5` semitones, zero octave-wrap jumps, 100% valid chord tones).
   */
  const addBluesPianoPhrase = (barT, startBeat, chord, vel, barIdx, style = 'soul_lift') => {
    const { allowed } = VALID_CHORD_INTERVALS(chord);
    const has = (d) => allowed.includes(d);
    const deg5 = has(7) ? 7 : (has(6) ? 6 : 0);
    const deg6 = has(9) ? 9 : (has(10) ? 10 : (has(1) ? 1 : (has(3) ? 3 : deg5)));
    const deg3 = has(4) ? 4 : (has(3) ? 3 : deg5);
    const deg2 = has(2) ? 2 : (has(1) ? 1 : (has(3) ? 3 : 0));

    let rawNotes;
    if (style === 'gospel_turn') {
      // Syncopated 4-note descending sigh: 1 -> 6 -> 5 -> 3 (max leap <= 4 semis!)
      const p0 = degNear(chord, 0, 71, 67, 74);
      const p1 = degNear(chord, deg6, p0 - 2, p0 - 5, p0 - 1);
      const p2 = degNear(chord, deg5, p1 - 2, p1 - 4, p1 - 1);
      const p3 = degNear(chord, deg3, p2 - 3, p2 - 5, p2 - 1);
      rawNotes = [
        [startBeat, p0, 0.56, 0.94],
        [startBeat + 0.66, p1, 0.30, 0.88],
        [startBeat + 1.00, p2, 0.54, 0.92],
        [startBeat + 1.66, p3, 0.34, 0.84],
      ];
    } else if (style === 'blues_sigh') {
      // Soulful held sigh: 3 -> 2 -> 1 (held cleanly!)
      const p0 = degNear(chord, deg3, 69, 65, 74);
      const p1 = degNear(chord, deg2, p0 - 2, p0 - 4, p0 - 1);
      const p2 = degNear(chord, 0, p1 - 2, p1 - 4, p1 - 1);
      rawNotes = [
        [startBeat, p0, 0.58, 0.92],
        [startBeat + 0.66, p1, 0.32, 0.86],
        [startBeat + 1.00, p2, 0.86, 0.98],
      ];
    } else {
      // `soul_lift`: warm rising pickup 5 -> 6 -> 1 (held cleanly!)
      const p0 = degNear(chord, deg5, 67, 62, 71);
      const p1 = degNear(chord, deg6, p0 + 2, p0 + 1, p0 + 4);
      const p2 = degNear(chord, 0, p1 + 2, p1 + 1, p1 + 5);
      rawNotes = [
        [startBeat, p0, 0.54, 0.86],
        [startBeat + 0.66, p1, 0.30, 0.92],
        [startBeat + 1.00, p2, 0.86, 1.00],
      ];
    }

    // Safety guard: guarantee every consecutive leap <= 5 semitones and every pitch valid
    let prevM = null;
    for (const [bt, m, dur, vm] of rawNotes) {
      let safeM = nearestValidChordMidi(m, chord, 60, 76);
      if (prevM != null && Math.abs(safeM - prevM) > 5) {
        safeM = nearestValidChordMidi(prevM + Math.sign(safeM - prevM) * 3, chord, Math.max(60, prevM - 5), Math.min(76, prevM + 5));
      }
      prevM = safeM;
      pushNote(beatAt(barIdx, barT, bt) + (rng() - 0.5) * 0.0025, dur, safeM, vel * vm, chord, barIdx);
    }
  };

  for (const bar of chart.bars) {
    const ch0 = bar.chords[0];
    const voicing0 = chooseOpenBluesVoicing(ch0, prevVoicing);
    prevVoicing = voicing0;

    if (bar.sectionRole === 'ending') {
      addChordStrike(bar.tStart, 0, 6.8, voicing0, 0.72, ch0, bar.barIdx, { spread: 0.014, topAccent: 1.06, pedal: false });
      const topR = degNear(ch0, 0, 72, 68, 76);
      pushNote(bar.tStart + 0.45 * chart.spb, 4.8, topR, 0.58, ch0, bar.barIdx);
      pedals.push({ start: bar.tStart + 0.02, end: Math.min(chart.durationSec - 0.20, bar.tStart + 3.4) });
      continue;
    }

    // Split bar (2 chords in 1 bar): trade pockets off Guitar's beat 1 / 3 anchors
    if (bar.chords.length >= 2) {
      const [cA, cB] = bar.chords;
      const vA = chooseOpenBluesVoicing(cA, prevVoicing);
      const vB = chooseOpenBluesVoicing(cB, vA);
      prevVoicing = vB;
      const isFillBar = cues ? cues.fillBars.has(bar.barIdx) : bar.isSectionEnd;
      const pA = cues ? cues.findOpenPocket(bar.barIdx, [0.665, 1.0], { avoidFillEnd: false }) : 1.0;
      if (pA != null) addChordStrike(bar.tStart, pA, 0.70, vA, 0.58, cA, bar.barIdx, { spread: 0.006, pedal: false });
      if (!isFillBar) {
        const pB = cues ? cues.findOpenPocket(bar.barIdx, [2.665, 3.0], { avoidFillEnd: false }) : 3.0;
        if (pB != null) addChordStrike(bar.tStart, pB, 0.72, vB, 0.62, cB, bar.barIdx, { spread: 0.006, pedal: false });
      }
      continue;
    }

    if (bar.sectionRole === 'intro') {
      // Bars 1–2 tacet so drums + bass + guitar establish the groove cleanly
      if (bar.sectionBarIdx <= 1) continue;
      if (bar.sectionBarIdx === 2) {
        addChordStrike(bar.tStart, 1.0, 1.45, voicing0, 0.52, ch0, bar.barIdx, { spread: 0.008, pedal: true });
        addUpperStab(bar.tStart, 3.66, 0.30, voicing0, 0.50, ch0, bar.barIdx);
      } else {
        addChordStrike(bar.tStart, 1.0, 0.62, voicing0, 0.56, ch0, bar.barIdx, { spread: 0.006, pedal: false });
        if (!cues || !cues.isGuitarBusy(bar.barIdx, 2.0, 0.30)) {
          addBluesPianoPhrase(bar.tStart, 2.0, ch0, 0.62, bar.barIdx, 'soul_lift');
        }
      }
      continue;
    }

    const isChorus2 = bar.sectionRole === 'chorus2';
    const sb = bar.sectionBarIdx;
    const isFill = cues ? cues.fillBars.has(bar.barIdx) : bar.isSectionEnd;

    if (!isChorus2) {
      // Chorus 1 (varied 2-bar Chicago blues piano comping — crisp stabs, swung pushes, breathing room)
      if (isFill) {
        addChordStrike(bar.tStart, 1.0, 0.65, voicing0, 0.60, ch0, bar.barIdx, { spread: 0.006, pedal: false });
      } else if (sb === 3 || sb === 7) {
        addChordStrike(bar.tStart, 1.0, 0.62, voicing0, 0.58, ch0, bar.barIdx, { spread: 0.006, pedal: false });
        if (!cues || !cues.isGuitarBusy(bar.barIdx, 2.0, 0.30)) {
          addBluesPianoPhrase(bar.tStart, 2.0, ch0, 0.64, bar.barIdx, sb === 3 ? 'soul_lift' : 'gospel_turn');
        }
      } else if (sb === 10) {
        // Turnaround Bar 11: light breathable backbeat stab under guitar's descending double-stop
        addUpperStab(bar.tStart, 1.0, 0.55, voicing0, 0.54, ch0, bar.barIdx);
      } else {
        const pat = sb % 4;
        if (pat === 0) {
          // Crisp backbeat stab + warm pedaled landing on beat 4 (beatIdx 3.0)
          addUpperStab(bar.tStart, 1.0, 0.58, voicing0, 0.58, ch0, bar.barIdx);
          addChordStrike(bar.tStart, 3.0, 1.25, voicing0, 0.54, ch0, bar.barIdx, { spread: 0.007, pedal: true });
        } else if (pat === 1) {
          // Swung offbeat anticipation + light breath + pickup push into next bar
          addUpperStab(bar.tStart, 1.66, 0.38, voicing0, 0.56, ch0, bar.barIdx);
          addUpperStab(bar.tStart, 3.66, 0.30, voicing0, 0.52, ch0, bar.barIdx);
        } else if (pat === 2) {
          // Warm pedaled backbeat chord + crisp swung bounce on 3.66
          addChordStrike(bar.tStart, 1.0, 1.55, voicing0, 0.56, ch0, bar.barIdx, { spread: 0.008, pedal: true });
          addUpperStab(bar.tStart, 3.66, 0.30, voicing0, 0.50, ch0, bar.barIdx);
        } else {
          // Spacey conversational bounce on 2.66 -> warm beat 4 landing
          addUpperStab(bar.tStart, 2.66, 0.30, voicing0, 0.54, ch0, bar.barIdx);
          addChordStrike(bar.tStart, 3.0, 0.90, voicing0, 0.58, ch0, bar.barIdx, { spread: 0.006, pedal: false });
        }
      }
    } else {
      // Chorus 2 (livelier Otis Spann / Reese Wynans syncopated blues lift)
      if (isFill) {
        addChordStrike(bar.tStart, 1.0, 0.65, voicing0, 0.66, ch0, bar.barIdx, { spread: 0.006, pedal: false });
      } else if (sb === 3 || sb === 7) {
        addChordStrike(bar.tStart, 1.0, 0.62, voicing0, 0.64, ch0, bar.barIdx, { spread: 0.006, pedal: false });
        if (!cues || !cues.isGuitarBusy(bar.barIdx, 2.0, 0.30)) {
          addBluesPianoPhrase(bar.tStart, 2.0, ch0, 0.72, bar.barIdx, sb === 7 ? 'blues_sigh' : 'gospel_turn');
        }
      } else if (sb === 10) {
        addUpperStab(bar.tStart, 1.0, 0.58, voicing0, 0.62, ch0, bar.barIdx);
      } else {
        const pat = sb % 4;
        if (pat === 0) {
          // Warm backbeat stab + pedaled beat-4 landing (strictly clear of guitar 1/3 anchors)
          addUpperStab(bar.tStart, 1.0, 0.52, voicing0, 0.64, ch0, bar.barIdx);
          addChordStrike(bar.tStart, 3.0, 1.25, voicing0, 0.62, ch0, bar.barIdx, { spread: 0.007, pedal: true });
        } else if (pat === 1) {
          // Driving syncopated bounce: 1.0 + 2.66 + 3.66
          addUpperStab(bar.tStart, 1.0, 0.44, voicing0, 0.66, ch0, bar.barIdx);
          addUpperStab(bar.tStart, 2.66, 0.28, voicing0, 0.58, ch0, bar.barIdx);
          addUpperStab(bar.tStart, 3.66, 0.30, voicing0, 0.60, ch0, bar.barIdx);
        } else if (pat === 2) {
          // Punchy comping push: 1.0 + 3.0 + 3.66
          addUpperStab(bar.tStart, 1.0, 0.60, voicing0, 0.64, ch0, bar.barIdx);
          addUpperStab(bar.tStart, 3.0, 0.48, voicing0, 0.60, ch0, bar.barIdx);
          addUpperStab(bar.tStart, 3.66, 0.30, voicing0, 0.58, ch0, bar.barIdx);
        } else {
          // Conversational lift: 1.0 + 2.66 -> warm pedaled 3.0
          addUpperStab(bar.tStart, 1.0, 0.48, voicing0, 0.64, ch0, bar.barIdx);
          addUpperStab(bar.tStart, 2.66, 0.28, voicing0, 0.56, ch0, bar.barIdx);
          addChordStrike(bar.tStart, 3.0, 0.95, voicing0, 0.62, ch0, bar.barIdx, { spread: 0.007, pedal: true });
        }
      }
    }
  }

  events.sort((a, b) => a.t - b.t);
  return { events, pedals };
}

/**
 * Render vetted keyboard bank (`moonlight`, `meta`, `piano-hd`, or barky Suitcase `ep-hd`).
 */
export function renderPianoTrack(pianoPlan, chart, { bankName = 'moonlight', seed = chart.seed } = {}) {
  const bank = loadStereoInstrument(bankName);
  const isEp = bankName === 'ep-hd';
  const totalFrames = Math.ceil(chart.durationSec * SR);
  const L = new Float64Array(totalFrames);
  const R = new Float64Array(totalFrames);
  const rng = createRng(seed + 808);
  const rrMap = new Map();

  const byMidi = new Map();
  for (let i = 0; i < pianoPlan.events.length; i++) {
    const e = pianoPlan.events[i];
    if (!byMidi.has(e.midi)) byMidi.set(e.midi, []);
    byMidi.get(e.midi).push({ ...e, _idx: i });
  }

  const resolved = [];
  for (const list of byMidi.values()) {
    for (let i = 0; i < list.length; i++) {
      const e = list[i];
      const f0 = Math.round(e.t * SR);
      const rawEnd = e.t + e.dur;
      const ped = pianoPlan.pedals.find((p) => rawEnd >= p.start && rawEnd <= p.end);
      const heldUntil = ped ? ped.end : rawEnd;
      const nextSame = list[i + 1] ? list[i + 1].t : chart.durationSec;
      const dampT = Math.min(heldUntil, nextSame);
      const dampF = Math.min(totalFrames - 32, Math.max(f0 + 48, Math.round(dampT * SR)));
      const tailF = Math.round(((isEp ? 0.22 : 0.28) - 0.002 * Math.max(0, e.midi - 45)) * SR);
      const stopF = Math.min(totalFrames, dampF + tailF, Math.round((nextSame + 0.025) * SR));
      resolved.push({ ...e, f0, dampF, stopF });
    }
  }

  resolved.sort((a, b) => a.f0 - b.f0);
  const hammerPlan = resolved.map((e) => ({
    frame: e.f0,
    endFrame: e.dampF,
    damp: e.dampF,
    n: e.midi,
    v: e.vel,
  }));
  const shadeHammer = isEp ? null : hammers({ rate: SR });

  for (let idx = 0; idx < resolved.length; idx++) {
    const e = resolved[idx];
    if (e.f0 < 0 || e.f0 >= totalFrames - 64) continue;
    const pitchZones = bank.zones.filter((cand) => e.midi >= cand.lo && e.midi <= cand.hi);
    // Drive `ep-hd` Suitcase Rhodes into warm barky layers 3–4 (0.56..0.82) instead of thin sine-bell layers 1–2
    const selVel = isEp ? Math.min(0.92, Math.max(0.56, e.vel * 1.18)) : e.vel;
    const z = selectZone(pitchZones.length ? pitchZones : bank.zones, selVel, rrMap, `${bankName}:${e.midi}`, rng);
    if (!z) continue;

    const pL = bank.partsL[z.part || 0];
    const pR = bank.partsR[z.part || 0];
    const step = Math.pow(2, (e.midi - z.root + (z.tune || 0) / 100) / 12);
    const startOffsetFrames = Math.floor(z.contact / step);
    const fStart = Math.max(0, e.f0 - startOffsetFrames);
    const targetRms = (isEp ? 0.082 : 0.072) * Math.pow(e.vel, isEp ? 1.08 : 1.24);
    const gain = Math.min(targetRms / z.rms, 0.50);
    const hm = shadeHammer ? shadeHammer(hammerPlan[idx], idx, hammerPlan) : null;

    let cur = z.start;
    const playStop = Math.min(totalFrames, e.stopF, fStart + Math.floor((z.len - 6) / step));
    for (let f = fStart; f < playStop; f++) {
      if (cur + 3 >= Math.min(pL.length, pR.length)) break;
      let env = Math.min(1, (f - fStart) / 36);
      if (f >= e.dampF) {
        const u = (f - e.dampF) / Math.max(1, playStop - e.dampF);
        env *= Math.exp(-6.2 * Math.pow(u, 1.2));
      }
      if (playStop - f < 96) {
        env *= (playStop - f) / 96;
      }
      let l = readCubic(pL, cur);
      let r = readCubic(pR, cur);
      if (hm && f < hm.end) {
        l = hm.filter(0, f, l);
        r = hm.filter(1, f, r);
      }
      const mid = 0.5 * (l + r);
      const side = 0.5 * (l - r) * (isEp ? 0.0 : 0.62);
      L[f] += (mid + side) * gain * env;
      R[f] += (mid - side) * gain * env;
      cur += step;
    }
  }

  if (isEp) {
    // Barky tube-warmed Suitcase Rhodes (pure centered stereo, ZERO autopan wobble)
    const hpL = mkBq('hp', 110, SR, 0.7071), hpR = mkBq('hp', 110, SR, 0.7071);
    const warmL = mkBq('peak', 220, SR, 0.85, 2.0), warmR = mkBq('peak', 220, SR, 0.85, 2.0);
    const boxL = mkBq('peak', 520, SR, 1.1, -1.8), boxR = mkBq('peak', 520, SR, 1.1, -1.8);
    const barkL = mkBq('peak', 1600, SR, 0.90, 1.6), barkR = mkBq('peak', 1600, SR, 0.90, 1.6);
    const lpL = mkBq('lp', 5800, SR, 0.70), lpR = mkBq('lp', 5800, SR, 0.70);
    for (let i = 0; i < totalFrames; i++) {
      const xl = tickBq(lpL, tickBq(barkL, tickBq(boxL, tickBq(warmL, tickBq(hpL, L[i])))));
      const xr = tickBq(lpR, tickBq(barkR, tickBq(boxR, tickBq(warmR, tickBq(hpR, R[i])))));
      L[i] = Math.tanh(xl * 1.85 + 0.06 * xl * xl) / 1.55;
      R[i] = Math.tanh(xr * 1.85 + 0.06 * xr * xr) / 1.55;
    }
  } else {
    // Warm woody blues acoustic grand / studio piano EQ
    const hpL = mkBq('hp', 95, SR, 0.7071), hpR = mkBq('hp', 95, SR, 0.7071);
    const warmL = mkBq('peak', 260, SR, 0.85, 1.4), warmR = mkBq('peak', 260, SR, 0.85, 1.4);
    const boxL = mkBq('peak', 420, SR, 1.1, -1.8), boxR = mkBq('peak', 420, SR, 1.1, -1.8);
    const presL = mkBq('peak', 1900, SR, 0.85, 1.2), presR = mkBq('peak', 1900, SR, 0.85, 1.2);
    const lpL = mkBq('lp', 8400, SR, 0.70), lpR = mkBq('lp', 8400, SR, 0.70);
    for (let i = 0; i < totalFrames; i++) {
      L[i] = tickBq(lpL, tickBq(presL, tickBq(boxL, tickBq(warmL, tickBq(hpL, L[i])))));
      R[i] = tickBq(lpR, tickBq(presR, tickBq(boxR, tickBq(warmR, tickBq(hpR, R[i])))));
    }
  }

  return { L, R, events: pianoPlan.events, bankName };
}
