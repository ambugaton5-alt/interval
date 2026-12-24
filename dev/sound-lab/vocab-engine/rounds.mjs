// Shared 6-Round Evaluation Suite (Canonical Charts + Baseline Song Converters + Player Takes)
import { mod12, parseChordSymbol, parsePitchClass, compileChart } from './ir.mjs';

export function buildPlayerTake(kind = 'busy') {
  const out = [];
  if (kind === 'sparse') {
    // Sparse low-register soloist: plays bars 1-2, rests bars 3-4, plays bar 5-6, rests bars 7-8
    const cells = [
      { b: 0.5, d: 0.8, m: 53 }, { b: 1.5, d: 1.1, m: 55 },
      { b: 4.5, d: 0.9, m: 57 }, { b: 5.5, d: 0.8, m: 55 },
      { b: 16.5, d: 1.0, m: 53 }, { b: 17.5, d: 1.0, m: 58 },
      { b: 21.0, d: 1.2, m: 55 },
    ];
    for (const c of cells) out.push({ globalBeat: c.b, dur: c.d, midi: c.m });
  } else {
    // Busy high-register soloist: active 8th-note phrases across bars 1-6 & 9-14 (E4..C5 = 64..74)
    const motif = [0, 0.5, 1.0, 1.667, 2.333, 2.667, 3.333];
    const pitches = [69, 72, 74, 70, 69, 67, 65];
    for (let bar = 0; bar < 16; bar++) {
      if (bar % 4 === 3) continue; // brief breath on bar 4, 8, 12, 16
      for (let k = 0; k < motif.length; k++) {
        out.push({ globalBeat: bar * 4 + motif[k], dur: 0.36, midi: pitches[(bar + k) % pitches.length] });
      }
    }
  }
  return out;
}

export const ROUNDS = [
  {
    id: 'jazz-p24',
    title: 'Phase 24 Jazz Swing (Gm9 · C13 · Fmaj9 · D7)',
    genre: 'Jazz Swing (120 bpm)',
    note: 'Dry piano, upright bass, jazz drums. Tests D7 F# targeting, comping variety, and 8-bar phrasing.',
    style: 'jazz',
    tempo: 120,
    meter: [4, 4],
    key: { tonic: 'F', mode: 'major' },
    band: {
      drums: { on: true, vol: 0.80, kit: 'jazz' },
      bass:  { on: true, vol: 0.84, voice: 'upright' },
      keys:  { on: true, vol: 0.78, voice: 'piano', part: 'comp' },
      gtr:   { on: false, vol: 0.0, voice: 'clean' },
      synth: { on: false, vol: 0.0 },
    },
    jamChoice: { mode: 'responsive', variation: 2, space: 1 },
    sections: [{
      name: 'Head', repeats: 2, tempo: 120, meter: [4, 4], key: { tonic: 'F', mode: 'major' },
      bars: [['Gm9'], ['C13'], ['Fmaj9'], ['D7'], ['Gm9'], ['C13'], ['Fmaj9'], ['F6']],
    }],
  },
  {
    id: 'jazz-adapt',
    title: 'Swapped Player Adaptation (Busy High Solo vs Sparse Low)',
    genre: 'Adaptive Jazz Trio (120 bpm)',
    note: 'Pairs VocabEngine reacting to a Busy High-Register soloist vs a Sparse Low-Register soloist (reference lead audible softly on guitar).',
    style: 'jazz',
    tempo: 120,
    meter: [4, 4],
    key: { tonic: 'F', mode: 'major' },
    swappedPair: true,
    band: {
      drums: { on: true, vol: 0.78, kit: 'jazz' },
      bass:  { on: true, vol: 0.84, voice: 'upright' },
      keys:  { on: true, vol: 0.78, voice: 'piano', part: 'comp' },
      gtr:   { on: true, vol: 0.42, voice: 'clean', part: 'none' }, // softly auditions the simulated human soloist
      synth: { on: false, vol: 0.0 },
    },
    jamChoice: { mode: 'responsive', variation: 2, space: 1 },
    sections: [{
      name: 'Head', repeats: 2, tempo: 120, meter: [4, 4], key: { tonic: 'F', mode: 'major' },
      bars: [['Gm9'], ['C13'], ['Fmaj9'], ['D7'], ['Gm9'], ['C13'], ['Fmaj9'], ['F6']],
    }],
  },
  {
    id: 'jazz-4chord',
    title: '4-Chord Turnaround Bar (Unlimited Harmonic Rhythm)',
    genre: 'Modern Jazz (132 bpm)',
    note: 'Bar 4 changes on every beat (Dm9 – G7b9 – Em7 – A7b13). Baseline reduces bar 4 to 2 chords due to hard 2-chord/bar ceiling.',
    style: 'jazz',
    tempo: 132,
    meter: [4, 4],
    key: { tonic: 'C', mode: 'major' },
    band: {
      drums: { on: true, vol: 0.80, kit: 'jazz' },
      bass:  { on: true, vol: 0.84, voice: 'upright' },
      keys:  { on: true, vol: 0.78, voice: 'piano', part: 'comp' },
      gtr:   { on: false, vol: 0.0, voice: 'clean' },
      synth: { on: false, vol: 0.0 },
    },
    jamChoice: { mode: 'responsive', variation: 2, space: 1 },
    sections: [{
      name: 'Chorus', repeats: 2, tempo: 132, meter: [4, 4], key: { tonic: 'C', mode: 'major' },
      bars: [
        ['Dm9'], ['G13'], ['Cmaj9', 'A7alt'], ['Dm9', 'G7b9', 'Em7', 'A7b13'],
        ['Fm7'], ['Bb13'], ['Ebmaj9'], ['Em7', 'A7'],
      ],
    }],
  },
  {
    id: 'funk-dorian',
    title: 'D Dorian Interlocking Funk Pocket',
    genre: 'Funk (104 bpm)',
    note: 'Interlocking EP, finger bass, clean guitar scratches & stabs, tight drums.',
    style: 'funk',
    tempo: 104,
    meter: [4, 4],
    key: { tonic: 'D', mode: 'dorian' },
    band: {
      drums: { on: true, vol: 0.82, kit: 'tight' },
      bass:  { on: true, vol: 0.86, voice: 'finger' },
      keys:  { on: true, vol: 0.74, voice: 'ep', part: 'comp' },
      gtr:   { on: true, vol: 0.68, voice: 'clean', part: 'funk' },
      synth: { on: false, vol: 0.0 },
    },
    jamChoice: { mode: 'responsive', variation: 2, space: 1 },
    sections: [{
      name: 'Vamp', repeats: 2, tempo: 104, meter: [4, 4], key: { tonic: 'D', mode: 'dorian' },
      bars: [['Dm9'], ['G13'], ['Dm9'], ['G13'], ['Bbmaj7'], ['A7#9'], ['Dm9'], ['G13']],
    }],
  },
  {
    id: 'neosoul-mediant',
    title: 'Chromatic Mediant Neo-Soul (Wide Beat Bin)',
    genre: 'Neo-Soul (82 bpm)',
    note: 'Ebmaj9 – Cm11 – Abmaj9#11 – G7alt – Fm11 – Bb13sus – Dbmaj9 – G7#5#9 with rolled Rhodes & late snare pocket.',
    style: 'neosoul',
    tempo: 82,
    meter: [4, 4],
    key: { tonic: 'Eb', mode: 'major' },
    band: {
      drums: { on: true, vol: 0.80, kit: 'vintage' },
      bass:  { on: true, vol: 0.85, voice: 'finger' },
      keys:  { on: true, vol: 0.80, voice: 'ep', part: 'comp' },
      gtr:   { on: false, vol: 0.0, voice: 'clean' },
      synth: { on: false, vol: 0.0 },
    },
    jamChoice: { mode: 'responsive', variation: 2, space: 1 },
    sections: [{
      name: 'Vamp', repeats: 2, tempo: 82, meter: [4, 4], key: { tonic: 'Eb', mode: 'major' },
      bars: [['Ebmaj9'], ['Cm11'], ['Abmaj9#11'], ['G7alt'], ['Fm11'], ['Bb13sus'], ['Dbmaj9'], ['G7#5#9']],
    }],
  },
  {
    id: 'metal-polymetric',
    title: 'Polymetric 7/16 Over 4/4 Progressive Metal',
    genre: 'Progressive Metal (148 bpm)',
    note: '7/16 Phrygian riff cycle anchored to a 4/4 ride/snare grid with hyperbar truncation, L/R dual heavy guitars, and locked double-kick/pick bass.',
    style: 'metal',
    tempo: 148,
    meter: [4, 4],
    key: { tonic: 'E', mode: 'phrygian' },
    band: {
      drums: { on: true, vol: 0.86, kit: 'metal' },
      bass:  { on: true, vol: 0.84, voice: 'pick' },
      keys:  { on: false, vol: 0.0, voice: 'piano' },
      gtr:   { on: true, vol: 0.82, voice: 'heavy', part: 'chug' },
      gtr2:  { on: true, vol: 0.82, voice: 'heavy', part: 'chug' },
    },
    jamChoice: null,
    sections: [{
      name: 'Riff', repeats: 2, tempo: 148, meter: [4, 4], key: { tonic: 'E', mode: 'phrygian' },
      polymeter: { cycleLen: 7 },
      bars: [['E5'], ['E5'], ['E5'], ['G5'], ['E5'], ['E5'], ['Bb5'], ['F5']],
    }],
  },
];

/**
 * Convert a canonical round into a Baseline-compatible song object for Interval's legacy arranger.
 * Respects Baseline's 2-chord-per-bar hard ceiling so Baseline won't throw unsupported-bar.
 */
export function toBaselineSong(round, seed = 7) {
  const tonicPc = parsePitchClass(round.key.tonic);
  const compiled = compileChart(round);
  const mapQ = (q) => ({ maj9: 'maj9', 'maj9#11': 'maj9', '7alt': '7', '7#5#9': '7', '7b13': '7', '7b9': '7', '7#9': '7', '13sus': '7sus4', m11: 'm7' }[q] || q);
  const baselineBars = compiled.bars.map((bar) => {
    const spans = bar.spans.length <= 2 ? bar.spans : [bar.spans[0], bar.spans[Math.floor(bar.spans.length / 2)]];
    return spans.map((sp) => ({ root: mod12(sp.rootPc - tonicPc), q: mapQ(sp.quality) }));
  });

  return {
    id: 'bench-' + round.id,
    title: round.title,
    key: { tonic: String(round.key.tonic).replace(/b/g, '♭').replace(/#/g, '♯'), mode: round.key.mode },
    tempo: round.tempo,
    meter: `${round.meter[0]}/${round.meter[1]}`,
    style: round.style,
    seed,
    band: JSON.parse(JSON.stringify(round.band)),
    sections: [{
      name: 'A',
      bars: baselineBars.length,
      energy: 2,
      chords: baselineBars,
    }],
    ...(round.jamChoice ? { jamResponse: { choice: { ...round.jamChoice } } } : null),
  };
}
