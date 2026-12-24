// Specialist Polymetric & Progressive Metal Riff / Drum-Lock Engine
// Decouples an odd-length 16th-note Phrygian/Locrian riff cycle (e.g. 7/16 or 5/16)
// over a steady 4/4 cymbal + half-time snare anchor, truncating cleanly at hyperbar 4/8/16!
import { clamp, mulberry32, mixSeed } from './ir.mjs';
import { createPocketClock } from './pocket.mjs';

const STANDARD_LOW = 40; // E2 on string 0

// Odd-length 16th-note riff cells: each entry = { f: fret on low E string, m: 0 (ring power chord) | 1 (tight PM chug), v: velocity }
const RIFF_CYCLES = {
  7: [
    // 7/16 Djent / Meshuggah Phrygian displacement: RING! pm pm - RING(b2)! pm - RING! pm
    { f: 0, m: 0, v: 0.94, power: true },
    { f: 0, m: 1, v: 0.72 },
    { f: 0, m: 1, v: 0.78 },
    { f: 1, m: 0, v: 0.92, power: true },
    { f: 0, m: 1, v: 0.70 },
    { f: 3, m: 0, v: 0.88, power: true },
    { f: 0, m: 1, v: 0.76 },
  ],
  5: [
    // 5/16 aggressive syncopated gallop
    { f: 0, m: 0, v: 0.95, power: true },
    { f: 0, m: 1, v: 0.74 },
    { f: 0, m: 1, v: 0.78 },
    { f: 1, m: 0, v: 0.90, power: true },
    { f: -1, m: 0, v: 0 }, // tight rest gap!
  ],
};

/**
 * Compile a full dual-guitar, pick-bass, double-kick polymetric metal arrangement.
 */
export function arrangeMetal(chart, opts = {}) {
  const seed = opts.seed ?? 1;
  const pocket = createPocketClock('metal', seed);
  const rng = mulberry32(mixSeed(seed, 'metal'));
  const events = [];
  const totalLen = chart.totalSeconds;

  const cycleLen = opts.cycleLen || 7;
  const cycle = RIFF_CYCLES[cycleLen] || RIFF_CYCLES[7];
  const riffShiftBars = [0, 0, 0, 0, 0, 0, 0, 0]; // pedal centre moves optionally per section bar (can shift in bar 7-8)

  for (let bIdx = 0; bIdx < chart.bars.length; bIdx++) {
    const bar = chart.bars[bIdx];
    const barMod4 = bar.secBarIdx % 4;
    const isPhraseEnd = barMod4 === 3;
    const isSectionEnd = bar.secBarIdx === bar.secBarCount - 1;
    const spb = bar.spb;
    const s16 = spb / 4;

    // 1. Steady 4/4 Cymbal & Backbeat Snare Anchor (keeps listener grounded across the 7/16 displacement!)
    for (let bt = 0; bt < bar.beatsPerBar; bt++) {
      const cymbal = (bt === 0 && barMod4 === 0) ? 'C' : 'R';
      events.push({
        inst: 'drums', k: 'hit', p: cymbal,
        t: pocket.mapTime(bar, bt, 'drums', { piece: cymbal }),
        v: bt === 0 ? 0.88 : 0.78,
      });
      // Half-time heavy snare slam on beat 3 (beat === 2), plus snare pickup fill at phrase ends
      if (bt === 2) {
        events.push({
          inst: 'drums', k: 'hit', p: 'S',
          t: pocket.mapTime(bar, bt, 'drums', { piece: 'S' }),
          v: 0.94,
        });
      }
    }

    // Turnaround drum fill on final beat of phrase (bar 4, 8, 12, 16)
    if (isPhraseEnd) {
      const fillOffsets = isSectionEnd ? [3.0, 3.25, 3.5, 3.75] : [3.25, 3.5, 3.75];
      const fillPieces = isSectionEnd ? ['S', 'T', 'M', 'F'] : ['S', 'S', 'F'];
      fillOffsets.forEach((fb, fi) => {
        const piece = fillPieces[fi % fillPieces.length];
        events.push({
          inst: 'drums', k: 'hit', p: piece,
          t: pocket.mapTime(bar, fb, 'drums', { piece }),
          v: 0.82 + fi * 0.04,
        });
      });
    }

    // 2. Decoupled Polymetric Riff Steps (16 steps per 4/4 bar)
    const stepsPerBar = Math.round(bar.beatsPerBar * 4);
    for (let step = 0; step < stepsPerBar; step++) {
      const beatInBar = step * 0.25;
      // Phrase-level hypermeter resets cleanly every 4 bars!
      const globalStepInPhrase = barMod4 * stepsPerBar + step;
      const isTurnTail = isPhraseEnd && step >= stepsPerBar - 4;

      let cell;
      if (isTurnTail) {
        // Explicit bar-4 turnaround tail: crisp Phrygian bIII -> bII -> E slam!
        if (step === stepsPerBar - 4) cell = { f: 3, m: 0, v: 0.92, power: true };
        else if (step === stepsPerBar - 2) cell = { f: 1, m: 0, v: 0.95, power: true };
        else continue;
      } else {
        cell = cycle[globalStepInPhrase % cycle.length];
      }

      if (!cell || cell.f < 0) continue;

      // Phrase-7/8 melodic twist in 2nd half of 8-bar section: alternate b2 with b6/b5 power chord
      const modalShift = (bar.secBarIdx % 8 === 6 && cell.f === 1) ? 5 : 0;
      const fret = cell.f + modalShift + (riffShiftBars[bar.secBarIdx % 8] || 0);
      const lowMidi = STANDARD_LOW + fret;
      const bassMidi = lowMidi - 12; // B1/E1 octave unison under heavy guitar!
      const muteAmt = cell.m ? 0.88 : 0.0;
      const durBeats = cell.m ? 0.22 : 0.44;

      // Dual-tracked rhythm guitars (gtr + gtr2) with independent human micro-timing
      for (const who of ['gtr', 'gtr2']) {
        const t = pocket.mapTime(bar, beatInBar, who);
        if (t >= totalLen - 0.04) continue;
        const v = clamp(cell.v + (rng() - 0.5) * 0.05, 0.55, 0.98);
        events.push({ inst: who, k: 'pluck', s: 0, n: lowMidi, t, v, mute: muteAmt, fr: fret });
        if (cell.power) {
          events.push({ inst: who, k: 'pluck', s: 1, n: lowMidi + 7, t: t + 0.002, v: v * 0.88, mute: muteAmt, fr: fret + 2 });
        }
        const dampT = Math.min(totalLen - 0.005, t + durBeats * spb);
        events.push({ inst: who, k: 'damp', s: 0, t: dampT, fast: !!cell.m, relMs: cell.m ? 22 : 85 });
        if (cell.power) {
          events.push({ inst: who, k: 'damp', s: 1, t: dampT, fast: !!cell.m, relMs: cell.m ? 22 : 85 });
        }
      }

      // Locked Double-Kick + Pick Bass
      const tk = pocket.mapTime(bar, beatInBar, 'drums', { piece: 'K' });
      const tb = pocket.mapTime(bar, beatInBar, 'bass');
      if (tk < totalLen - 0.03) {
        events.push({ inst: 'drums', k: 'hit', p: 'K', t: tk, v: cell.m ? 0.84 : 0.94 });
      }
      if (tb < totalLen - 0.04) {
        events.push({ inst: 'bass', k: 'on', n: bassMidi, t: tb, v: cell.m ? 0.78 : 0.92, low: bassMidi <= 40 });
        events.push({ inst: 'bass', k: 'off', n: bassMidi, t: Math.min(totalLen - 0.005, tb + durBeats * spb) });
      }
    }
  }

  events.sort((a, b) => a.t - b.t || (a.k === 'off' ? -1 : 1));
  return {
    events,
    bars: chart.bars.length,
    barSec: (chart.bars[0]?.beatsPerBar || 4) * (chart.bars[0]?.spb || 0.5),
    stepSec: (chart.bars[0]?.spb || 0.5) / 4,
    length: totalLen,
    marks: [],
  };
}
