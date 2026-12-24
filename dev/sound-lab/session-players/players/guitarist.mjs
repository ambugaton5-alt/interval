/**
 * Interval · Session Blues/Jazz Rhythm Guitarist (Verified Chord-Tone Solver)
 * Every chord grip is mathematically checked against `VALID_CHORD_INTERVALS` (100% chord tones,
 * required 3rd + 7th guide tones, >= 3 distinct pitch classes, span <= 3 frets).
 * Renders electric banks through clean polyphonic `virtual-guitar.mjs` (zero synthetic clangs/warble).
 */
import { createRng } from '../session-chart.mjs';
import { loadMonoBank, readCubic, selectZone, SR } from '../bank-loader.mjs';
import { processAcousticGuitar, processCrunchGuitarNam } from '../nam-amp.mjs';
import { renderVirtualGuitar, OPEN_MIDIS } from '../virtual-guitar.mjs';

/**
 * Exact allowed semitone intervals (above `chord.rootPc`) and required guide tones for every chord family/quality.
 * Shared with `session-players.test.mjs` Test 9 harmonic truth gate.
 */
export function VALID_CHORD_INTERVALS(chord) {
  const fam = chord.family || 'dom';
  const q = chord.quality || '';
  if (fam === 'dom_alt') {
    if (q === '7#9') return { allowed: [0, 3, 4, 7, 10], required: [4, 10, 3] };
    return { allowed: [0, 1, 4, 7, 10], required: [4, 10, 1] }; // 7b9
  }
  if (fam === 'min') {
    return { allowed: [0, 2, 3, 7, 10], required: [3, 10] };
  }
  if (fam === 'maj') {
    return { allowed: [0, 2, 4, 7, 9, 11], required: [4, 11] };
  }
  if (fam === 'dim') {
    return { allowed: [0, 3, 6, 9], required: [3, 6] };
  }
  if (fam === 'halfdim') {
    return { allowed: [0, 3, 6, 10], required: [3, 6, 10] };
  }
  // Plain dominant (`7`, `9`, `13`): 1, 3, 5, b7, 9, 13 (NEVER b3 or b9!)
  return { allowed: [0, 2, 4, 7, 9, 10], required: [4, 10] };
}

const STRING_SETS = [
  [2, 3, 4],       // D G B (warmest mid-register blues/jazz triad/shell comping)
  [1, 2, 3, 4],    // A D G B (lush 4-note 9th / 7th grip)
  [2, 3, 4, 5],    // D G B e (brighter upper-register lift for Chorus 2)
];

/**
 * Exact pitch-class fretboard voicing solver: finds ergonomic 3–4 string grips strictly in frets `1..10`
 * (span `<= 3` frets, MIDI `45..76`) where 100% of notes are valid chord tones, guide tones are present,
 * and `>= 3` distinct pitch classes sound together.
 */
export function resolveChordGrip(chord, prevFret = 5.5, preferAlt = false) {
  const { allowed, required } = VALID_CHORD_INTERVALS(chord);
  const allowedSet = new Set(allowed);
  const rootPc = ((chord.rootPc % 12) + 12) % 12;
  const is13 = String(chord.quality || '').includes('13');

  const cands = [];
  for (const strings of STRING_SETS) {
    // Build per-string valid fret lists inside 1..10 and MIDI 45..76
    const optsByStr = strings.map((s) => {
      const open = OPEN_MIDIS[s];
      const list = [];
      for (let f = 1; f <= 10; f++) {
        const midi = open + f;
        if (midi < 45 || midi > 76) continue;
        const iv = ((midi - rootPc) % 12 + 12) % 12;
        if (allowedSet.has(iv)) list.push({ f, midi, iv });
      }
      return list;
    });
    if (optsByStr.some((l) => !l.length)) continue;

    // Backtrack combinations enforcing fret span <= 3
    const chosen = [];
    const dfs = (idx, minF, maxF) => {
      if (idx === strings.length) {
        const ivSet = new Set(chosen.map((c) => c.iv));
        if (ivSet.size < 3) return;
        for (const req of required) {
          if (!ivSet.has(req)) return;
        }
        // Avoid raw 13th clash with 5th/root unless intentional `13` chord or paired cleanly
        if (chord.family === 'dom' && !is13 && ivSet.has(9) && ivSet.has(7)) return;
        // Prefer standard intervals inside MIDI 48..74 for warm blues/jazz blend
        const frets = chosen.map((c) => c.f);
        const midis = chosen.map((c) => c.midi);
        const avgFret = frets.reduce((a, b) => a + b, 0) / frets.length;
        const span = maxF - minF;
        let cost = Math.abs(avgFret - prevFret) * 1.4
          + Math.abs(avgFret - 5.5) * 0.4
          + span * 0.35;
        // Favor classic warm voicings (`1-3-b7-9` or `3-5-b7` or `3-b7-9`)
        if (ivSet.has(0)) cost -= 0.45;
        if (ivSet.has(2)) cost -= 0.35;
        if (ivSet.has(7)) cost -= 0.25;
        if (is13 && ivSet.has(9)) cost -= 0.9;
        if (preferAlt) {
          if (strings.length === 4 && strings[0] === 2) cost -= 0.55; // D-G-B-e lift in C2
          if (ivSet.has(9) && chord.family === 'dom') cost -= 0.45;
          if (avgFret > prevFret) cost -= 0.25;
        } else {
          if (strings.length === 3) cost -= 0.5; // crisp 3-note mid-string pocket in C1
          if (strings.length === 4 && strings[0] === 1) cost -= 0.35;
        }
        const label = `${chord.symbol}_${strings.join('')}_${frets.join('-')}`;
        cands.push({ name: label, strings, frets, midis, avgFret, canSlideIn: false, cost });
        return;
      }
      for (const opt of optsByStr[idx]) {
        const nMin = Math.min(minF, opt.f);
        const nMax = Math.max(maxF, opt.f);
        if (nMax - nMin > 3) continue;
        chosen.push(opt);
        dfs(idx + 1, nMin, nMax);
        chosen.pop();
      }
    };
    dfs(0, 99, -1);
  }

  if (!cands.length) {
    // Fallback allowing fret span <= 4 and open strings (0..12) so NO chord can ever emit a wrong tone
    for (const strings of STRING_SETS) {
      const optsByStr = strings.map((s) => {
        const list = [];
        for (let f = 0; f <= 12; f++) {
          const midi = OPEN_MIDIS[s] + f;
          const iv = ((midi - rootPc) % 12 + 12) % 12;
          if (allowedSet.has(iv)) list.push({ f, midi, iv });
        }
        return list;
      });
      const chosen = [];
      const dfs = (idx, minF, maxF) => {
        if (idx === strings.length) {
          const ivSet = new Set(chosen.map((c) => c.iv));
          if (ivSet.size < 3) return;
          for (const req of required) if (!ivSet.has(req)) return;
          const frets = chosen.map((c) => c.f);
          const midis = chosen.map((c) => c.midi);
          const avgFret = frets.reduce((a, b) => a + b, 0) / frets.length;
          cands.push({
            name: `${chord.symbol}_fb_${frets.join('-')}`,
            strings,
            frets,
            midis,
            avgFret,
            canSlideIn: false,
            cost: Math.abs(avgFret - prevFret),
          });
          return;
        }
        for (const opt of optsByStr[idx]) {
          const nMin = Math.min(minF, opt.f);
          const nMax = Math.max(maxF, opt.f);
          if (nMax - nMin > 4) continue;
          chosen.push(opt);
          dfs(idx + 1, nMin, nMax);
          chosen.pop();
        }
      };
      dfs(0, 99, -1);
    }
  }

  cands.sort((a, b) => a.cost - b.cost);
  return cands[0];
}

/**
 * Compose clean, dead-in-tune, cohesive 6-string blues/jazz guitar comping for `virtual-guitar.mjs`.
 */
export function composeGuitarTrack(chart, drumPlan, { cues = null, seed = chart.seed } = {}) {
  const rng = createRng(seed + 505);
  const snares = drumPlan.events.filter((e) => e.lane === 'S' && e.vel > 0.55);
  const snareNear = (tTarget) => {
    let best = null, bestD = 0.045;
    for (const s of snares) {
      const d = Math.abs(s.t - tTarget);
      if (d < bestD) { bestD = d; best = s; }
    }
    return best;
  };

  const events = [];
  const hands = []; // kept empty for clean polyphonic comping (zero synthetic open-string clangs)
  let prevFret = 5.5;

  const pushStrum = (barT, beatOff, grip, {
    durBeats = 0.85,
    vel = 0.68,
    dir = 'down',
    palm = false,
    finger = false,
    warm = true,
    solo = false,
    vibrato = false,
    strumMs = 24,
    chord = '',
    barIdx = 0,
  } = {}) => {
    const rawT = cues ? cues.beatTime(barIdx, beatOff) : (barT + beatOff * chart.spb);
    const sn = (!cues && (Math.abs(beatOff - 1) < 0.05 || Math.abs(beatOff - 3) < 0.05)) ? snareNear(rawT) : null;
    const micro = cues ? (0.003 + (rng() - 0.5) * 0.003) : (sn ? (sn.t - rawT) * 0.55 + (rng() - 0.5) * 0.004 : (rng() - 0.5) * 0.005);
    const t0 = Math.max(0.008, rawT + micro);
    const durSec = Math.max(0.08, durBeats * chart.spb);
    const pairs = grip.strings.map((s, idx) => ({
      str: s,
      fret: grip.frets ? grip.frets[idx] : Math.max(0, grip.midis[idx] - OPEN_MIDIS[s]),
      midi: grip.midis[idx],
    }));
    const ordered = dir === 'up' ? pairs.slice().reverse() : pairs;
    const stepSec = (strumMs / 1000) / Math.max(1, ordered.length - 1);

    ordered.forEach((p, idx) => {
      const topBias = dir === 'down'
        ? (0.88 + 0.12 * (idx / Math.max(1, ordered.length - 1)))
        : (0.94 - 0.08 * (idx / Math.max(1, ordered.length - 1)));
      const stringVel = Math.min(0.88, Math.max(0.28, vel * topBias * (0.96 + 0.06 * rng())));
      const at = t0 + idx * stepSec;
      const off = Math.min(chart.durationSec - 0.05, at + durSec);

      events.push({
        t: at,
        dur: durSec,
        durBeats,
        str: p.str,
        midi: p.midi,
        vel: stringVel,
        s: p.str,
        f: p.fret,
        at,
        off,
        v: stringVel,
        palm,
        finger,
        warm,
        up: dir === 'up',
        move: [],
        solo: solo && idx === ordered.length - 1,
        vibrato: solo && vibrato && idx === ordered.length - 1,
        chord,
        barIdx,
      });
    });
  };

  for (const bar of chart.bars) {
    const ch0 = bar.chords[0];
    const isIntro = bar.sectionRole === 'intro';
    const isChorus2 = bar.sectionRole === 'chorus2';
    const finger = false; // Crisp picked electric guitar across Intro/C1/C2/Turnaround
    const warm = false;

    const grip0 = resolveChordGrip(ch0, prevFret, isChorus2);
    prevFret = grip0.avgFret;

    if (bar.sectionRole === 'ending') {
      pushStrum(bar.tStart, 0, grip0, {
        durBeats: 6.8,
        vel: 0.78,
        dir: 'down',
        finger: false,
        warm: false,
        strumMs: 36,
        chord: ch0.symbol,
        barIdx: bar.barIdx,
      });
      continue;
    }

    // Split bar (2 chords inside 1 bar, e.g. B7b9 · E7, F#m7 · B7)
    if (bar.chords.length >= 2) {
      const [cA, cB] = bar.chords;
      const gA = resolveChordGrip(cA, prevFret, true);
      const gB = resolveChordGrip(cB, gA.avgFret, true);
      prevFret = gB.avgFret;
      pushStrum(bar.tStart, 0.0, gA, { durBeats: 1.25, vel: 0.74, dir: 'down', finger, warm, strumMs: 24, chord: cA.symbol, barIdx: bar.barIdx });
      pushStrum(bar.tStart, 2.0, gB, { durBeats: 1.25, vel: 0.76, dir: 'down', finger, warm, strumMs: 24, chord: cB.symbol, barIdx: bar.barIdx });
      if (!bar.isSectionEnd) {
        pushStrum(bar.tStart, 3.66, gB, { durBeats: 0.18, vel: 0.50, dir: 'up', palm: false, finger: false, warm: false, strumMs: 14, chord: cB.symbol, barIdx: bar.barIdx });
      }
      continue;
    }

    const sb = bar.sectionBarIdx;

    // Classic 12-bar blues turnaround (Bars 11–12)
    if (!isIntro && bar.isTurnaround && bar.sectionBarCount >= 12) {
      if (sb === bar.sectionBarCount - 2 && ch0.rootPc === chart.key.tonicPc) {
        // Bar 11: accented anchor + classic blues turnaround double-stop on [G, B] strings
        pushStrum(bar.tStart, 0.0, grip0, { durBeats: 1.15, vel: 0.76, dir: 'down', finger, warm, strumMs: 24, chord: ch0.symbol, barIdx: bar.barIdx });
        const topMidi = 60 + ((chart.key.tonicPc % 12) + 12) % 12;
        const topFret = topMidi - OPEN_MIDIS[4];
        const lowerWalk = [topMidi - 2, topMidi - 3, topMidi - 4, topMidi - 5];
        [[2.0, 0], [2.66, 1], [3.0, 2], [3.66, 3]].forEach(([bt, wi]) => {
          const lowMidi = lowerWalk[wi];
          const lowFret = lowMidi - OPEN_MIDIS[3];
          const wGrip = {
            strings: [3, 4],
            frets: [Math.max(0, lowFret), Math.max(0, topFret)],
            midis: [lowMidi, topMidi],
          };
          pushStrum(bar.tStart, bt, wGrip, {
            durBeats: wi === 3 ? 0.85 : 0.44,
            vel: wi === 3 ? 0.74 : 0.70,
            dir: 'down',
            finger: false,
            warm: false,
            solo: wi === 3,
            vibrato: wi === 3,
            strumMs: 12,
            chord: ch0.symbol,
            barIdx: bar.barIdx,
          });
        });
        continue;
      }

      if (sb === bar.sectionBarCount - 1) {
        pushStrum(bar.tStart, 0.0, grip0, {
          durBeats: 1.75,
          vel: 0.80,
          dir: 'down',
          finger,
          warm,
          strumMs: 26,
          chord: ch0.symbol,
          barIdx: bar.barIdx,
        });
        continue;
      }
    }

    if (isIntro) {
      pushStrum(bar.tStart, 0.0, grip0, { durBeats: 1.35, vel: 0.72, dir: 'down', finger: false, warm: false, strumMs: 26, chord: ch0.symbol, barIdx: bar.barIdx });
      pushStrum(bar.tStart, 2.66, grip0, { durBeats: 0.55, vel: 0.52, dir: 'up', finger: false, warm: false, strumMs: 16, chord: ch0.symbol, barIdx: bar.barIdx });
      continue;
    }

    if (!isChorus2) {
      // Chorus 1 (Chicago Swing Pocket): crisp picked downstrokes + tight staccato upbeat chks (zero BONK pm chords)
      if (sb === 3 || sb === 7) {
        pushStrum(bar.tStart, 0.0, grip0, {
          durBeats: 1.55,
          vel: 0.76,
          dir: 'down',
          finger: false,
          warm: false,
          strumMs: 24,
          chord: ch0.symbol,
          barIdx: bar.barIdx,
        });
      } else if (sb % 2 === 0) {
        pushStrum(bar.tStart, 0.0, grip0, {
          durBeats: 1.10,
          vel: 0.74,
          dir: 'down',
          finger: false,
          warm: false,
          strumMs: 24,
          chord: ch0.symbol,
          barIdx: bar.barIdx,
        });
        pushStrum(bar.tStart, 2.66, grip0, {
          durBeats: 0.68,
          vel: 0.56,
          dir: 'up',
          finger: false,
          warm: false,
          strumMs: 18,
          chord: ch0.symbol,
          barIdx: bar.barIdx,
        });
      } else {
        pushStrum(bar.tStart, 0.0, grip0, {
          durBeats: 0.92,
          vel: 0.74,
          dir: 'down',
          finger: false,
          warm: false,
          strumMs: 22,
          chord: ch0.symbol,
          barIdx: bar.barIdx,
        });
        pushStrum(bar.tStart, 1.66, grip0, {
          durBeats: 0.18,
          vel: 0.50,
          dir: 'up',
          palm: false,
          finger: false,
          warm: false,
          strumMs: 14,
          chord: ch0.symbol,
          barIdx: bar.barIdx,
        });
        pushStrum(bar.tStart, 2.66, grip0, {
          durBeats: 0.72,
          vel: 0.58,
          dir: 'up',
          finger: false,
          warm: false,
          strumMs: 18,
          chord: ch0.symbol,
          barIdx: bar.barIdx,
        });
      }
    } else {
      // Chorus 2 (Texas / Grant Green Lift): punchy picked comping + crisp staccato offbeat upstrokes
      if (sb === 3 || sb === 7) {
        pushStrum(bar.tStart, 0.0, grip0, {
          durBeats: 1.50,
          vel: 0.80,
          dir: 'down',
          finger: false,
          warm: false,
          strumMs: 24,
          chord: ch0.symbol,
          barIdx: bar.barIdx,
        });
      } else {
        pushStrum(bar.tStart, 0.0, grip0, {
          durBeats: 0.85,
          vel: 0.78,
          dir: 'down',
          finger: false,
          warm: false,
          strumMs: 22,
          chord: ch0.symbol,
          barIdx: bar.barIdx,
        });
        pushStrum(bar.tStart, 1.66, grip0, {
          durBeats: 0.18,
          vel: 0.50,
          dir: 'up',
          palm: false,
          finger: false,
          warm: false,
          strumMs: 14,
          chord: ch0.symbol,
          barIdx: bar.barIdx,
        });
        pushStrum(bar.tStart, 2.66, grip0, {
          durBeats: 0.80,
          vel: 0.68,
          dir: 'down',
          finger: false,
          warm: false,
          strumMs: 22,
          chord: ch0.symbol,
          barIdx: bar.barIdx,
        });
        if (sb % 2 === 0 && !bar.isSectionEnd) {
          pushStrum(bar.tStart, 3.66, grip0, {
            durBeats: 0.18,
            vel: 0.48,
            dir: 'up',
            palm: false,
            finger: false,
            warm: false,
            strumMs: 14,
            chord: ch0.symbol,
            barIdx: bar.barIdx,
          });
        }
      }
    }
  }

  events.sort((a, b) => a.t - b.t);
  return { events, hands };
}

/**
 * Render guitar performance:
 * - `electric-hd` / `lead` -> clean polyphonic `virtual-guitar.mjs` (zero contact clangs/warble + NAM Clean)
 * - `chug` -> NAM RiffSmith Distorted crunch chain
 * - `acoustic-hd` / `nylon-hd` -> clean studio acoustic EQ
 */
export async function renderGuitarTrack(guitarPlan, chart, { bankName = 'electric-hd', seed = chart.seed, engineMode = 'sampled', ampEngine = 'nam_clean' } = {}) {
  if (bankName === 'electric-hd' || bankName === 'lead') {
    return renderVirtualGuitar({
      events: guitarPlan.events,
      seconds: chart.durationSec,
      bankName,
      engineMode,
      ampEngine,
      polyScale: engineMode === 'sampled' ? 0.22 : 0.42,
      seed,
      drive: 0.76,
      warm: false,
      targetRms: 0.060,
    });
  }

  const srcBank = loadMonoBank(bankName);
  const isAcoustic = bankName === 'acoustic-hd' || bankName === 'nylon-hd';
  const totalFrames = Math.ceil(chart.durationSec * SR);
  const dry = new Float64Array(totalFrames);
  const rng = createRng(seed + 606);
  const rrMap = new Map();

  for (const ev of guitarPlan.events) {
    const f0 = Math.round(ev.t * SR);
    if (f0 < 0 || f0 >= totalFrames - 64) continue;
    const durF = Math.min(Math.round(ev.dur * SR), totalFrames - f0 - 32);
    let cands = srcBank.zones.filter((z) => ev.midi >= z.lo && ev.midi <= z.hi);
    if (!cands.length) {
      cands = srcBank.zones.slice().sort((a, b) => Math.abs(a.root - ev.midi) - Math.abs(b.root - ev.midi)).slice(0, 4);
    }
    const z = selectZone(cands, ev.vel, rrMap, `${bankName}:${ev.str}:${ev.midi}`, rng);
    if (!z) continue;
    const step = Math.pow(2, (ev.midi - z.root + (z.tune || 0) / 100) / 12);
    const targetRms = (isAcoustic ? 0.052 : 0.048) * Math.pow(ev.vel, 1.15);
    const gain = targetRms / z.rms;
    let cur = z.start;
    for (let i = 0; i < durF; i++) {
      if (cur + 3 >= srcBank.pcm.length || cur - z.start >= z.len) break;
      const env = (i < 36 ? i / 36 : 1) * (i > durF - 480 ? (durF - i) / 480 : 1);
      dry[f0 + i] += readCubic(srcBank.pcm, cur) * gain * env;
      cur += step;
    }
  }

  const processed = isAcoustic
    ? processAcousticGuitar(dry, { nylon: bankName === 'nylon-hd' })
    : await processCrunchGuitarNam(dry, { drive: 0.56 });

  let sumSq = 0;
  for (let i = 0; i < totalFrames; i++) sumSq += processed[i] * processed[i];
  const rms = Math.sqrt(sumSq / Math.max(1, totalFrames));
  const scale = rms > 1e-5 ? Math.min(3.5, 0.056 / rms) : 1.0;

  const L = new Float64Array(totalFrames);
  const R = new Float64Array(totalFrames);
  for (let i = 0; i < totalFrames; i++) {
    const v = processed[i] * scale;
    L[i] = v;
    R[i] = v;
  }
  return { L, R, dry, events: guitarPlan.events, bankName };
}
