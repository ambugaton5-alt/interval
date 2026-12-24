/**
 * Interval · Session Players Generalized Chart Parser & Ensemble Timeline
 * Supports arbitrary keys, tempos, chord qualities, altered dominants, diminished chords,
 * slash bass notes, and split-bar harmonic rhythm (2 chords per bar).
 */

const NOTE_PC = {
  C: 0, 'B#': 0,
  'C#': 1, Db: 1,
  D: 2,
  'D#': 3, Eb: 3,
  E: 4, Fb: 4,
  F: 5, 'E#': 5,
  'F#': 6, Gb: 6,
  G: 7,
  'G#': 8, Ab: 8,
  A: 9,
  'A#': 10, Bb: 10,
  B: 11, Cb: 11,
};

export const PC_NAMES_SHARP = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];

export const QUALITY_DEFS = {
  '7': { intervals: [0, 4, 7, 10], third: 4, fifth: 7, seventh: 10, ninth: 2, thirteenth: 9, bassThird: 4, family: 'dom' },
  '9': { intervals: [0, 4, 7, 10, 14], third: 4, fifth: 7, seventh: 10, ninth: 2, thirteenth: 9, bassThird: 4, family: 'dom' },
  '13': { intervals: [0, 4, 7, 10, 14, 21], third: 4, fifth: 7, seventh: 10, ninth: 2, thirteenth: 9, bassThird: 4, family: 'dom' },
  '7#9': { intervals: [0, 4, 7, 10, 15], third: 4, fifth: 7, seventh: 10, ninth: 3, thirteenth: 9, bassThird: 4, family: 'dom_alt' },
  '7b9': { intervals: [0, 4, 7, 10, 13], third: 4, fifth: 7, seventh: 10, ninth: 1, thirteenth: 8, bassThird: 4, family: 'dom_alt' },
  maj: { intervals: [0, 4, 7], third: 4, fifth: 7, seventh: 11, ninth: 2, thirteenth: 9, bassThird: 4, family: 'maj' },
  maj7: { intervals: [0, 4, 7, 11], third: 4, fifth: 7, seventh: 11, ninth: 2, thirteenth: 9, bassThird: 4, family: 'maj' },
  '6': { intervals: [0, 4, 7, 9], third: 4, fifth: 7, seventh: 9, ninth: 2, thirteenth: 9, bassThird: 4, family: 'maj' },
  m: { intervals: [0, 3, 7], third: 3, fifth: 7, seventh: 10, ninth: 2, thirteenth: 9, bassThird: 3, family: 'min' },
  m7: { intervals: [0, 3, 7, 10], third: 3, fifth: 7, seventh: 10, ninth: 2, thirteenth: 9, bassThird: 3, family: 'min' },
  m6: { intervals: [0, 3, 7, 9], third: 3, fifth: 7, seventh: 9, ninth: 2, thirteenth: 9, bassThird: 3, family: 'min' },
  dim7: { intervals: [0, 3, 6, 9], third: 3, fifth: 6, seventh: 9, ninth: 2, thirteenth: 9, bassThird: 3, family: 'dim' },
  m7b5: { intervals: [0, 3, 6, 10], third: 3, fifth: 6, seventh: 10, ninth: 2, thirteenth: 8, bassThird: 3, family: 'halfdim' },
};

export function parseChordSymbol(raw) {
  const sym = String(raw).trim();
  const slashIdx = sym.indexOf('/');
  const main = slashIdx >= 0 ? sym.slice(0, slashIdx) : sym;
  const slashStr = slashIdx >= 0 ? sym.slice(slashIdx + 1) : null;

  const m = main.match(/^([A-G](?:#|b)?)(.*)$/);
  if (!m) throw new Error(`Invalid chord symbol: "${raw}"`);
  const [, rootName, rawQ] = m;
  const rootPc = NOTE_PC[rootName];
  if (rootPc === undefined) throw new Error(`Unknown root pitch class: "${rootName}"`);

  const q = rawQ === '' ? 'maj' : rawQ;
  const def = QUALITY_DEFS[q];
  if (!def) throw new Error(`Unsupported chord quality "${q}" in "${raw}"`);

  let bassPc = rootPc;
  if (slashStr) {
    if (NOTE_PC[slashStr] === undefined) throw new Error(`Unknown slash bass "${slashStr}" in "${raw}"`);
    bassPc = NOTE_PC[slashStr];
  }

  return {
    symbol: sym,
    rootName,
    rootPc,
    bassPc,
    quality: q,
    ...def,
    pcs: def.intervals.map((iv) => (rootPc + iv) % 12),
  };
}

export function createRng(seed = 1962) {
  let s = (seed >>> 0) || 1;
  return () => {
    s = (s + 0x6D2B79F5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Compile any blues-shuffle song chart spec into flat bar/span structures with exact timing.
 */
export function compileChart(spec) {
  const bpm = spec.tempo || 104;
  const beatsPerBar = spec.beatsPerBar || 4;
  const spb = 60 / bpm;
  const barSec = spb * beatsPerBar;
  const bars = [];
  const spans = [];

  let barIdx = 0;
  let secIdx = 0;
  for (const sec of spec.sections || []) {
    const secRole = sec.role || 'chorus1';
    const energy = sec.energy ?? 3;
    const feel = sec.feel || (secRole === 'chorus2' ? 'ride' : 'hats');
    for (let i = 0; i < (sec.bars || []).length; i++) {
      const entry = sec.bars[i];
      const cell = Array.isArray(entry) ? entry : [entry];
      const chords = cell.map((sym, ci) => {
        const parsed = parseChordSymbol(sym);
        const durBeats = beatsPerBar / cell.length;
        const beatStart = barIdx * beatsPerBar + ci * durBeats;
        const beatEnd = beatStart + durBeats;
        const span = {
          barIdx,
          subIdx: ci,
          sectionIdx: secIdx,
          sectionName: sec.name,
          sectionRole: secRole,
          feel,
          energy,
          beatStart,
          beatEnd,
          durBeats,
          tStart: beatStart * spb,
          tEnd: beatEnd * spb,
          ...parsed,
        };
        return span;
      });

      const bar = {
        barIdx,
        sectionBarIdx: i,
        sectionBarCount: sec.bars.length,
        sectionName: sec.name,
        sectionRole: secRole,
        feel,
        energy,
        beatStart: barIdx * beatsPerBar,
        beatEnd: (barIdx + 1) * beatsPerBar,
        tStart: barIdx * barSec,
        tEnd: (barIdx + 1) * barSec,
        isTurnaround: i >= sec.bars.length - 2 && secRole !== 'ending',
        isSectionEnd: i === sec.bars.length - 1,
        isTransitionBar: secRole !== 'ending' && (
          i === sec.bars.length - 1 ||
          (secRole !== 'intro' && sec.bars.length >= 12 && i === 7)
        ),
        chords,
      };
      bars.push(bar);
      for (const ch of chords) spans.push(ch);
      barIdx++;
    }
    secIdx++;
  }

  for (let i = 0; i < spans.length; i++) {
    spans[i].spanIdx = i;
    spans[i].nextSpan = spans[i + 1] || null;
    spans[i].prevSpan = spans[i - 1] || null;
  }

  const totalBars = bars.length;
  // Add 3.6 seconds of natural cymbal/amp/piano decay tail past last bar
  const durationSec = totalBars * barSec + 3.6;

  return {
    id: spec.id,
    title: spec.title,
    key: spec.key,
    tempo: bpm,
    beatsPerBar,
    spb,
    barSec,
    totalBars,
    durationSec,
    seed: spec.seed ?? 1962,
    bars,
    spans,
  };
}

/**
 * Built-in test charts:
 * 1) 28-bar Flagship Chicago Shuffle in A (4-bar intro + two 12-bar choruses + ending hit)
 * 2) 16-bar Custom Jazz-Blues Shuffle in E (proves generalized chord adaptability)
 */
export const CHARTS = {
  'chicago-shuffle-A': {
    id: 'chicago-shuffle-A',
    title: 'West Side Shuffle in A (28-Bar Flagship)',
    key: { tonic: 'A', tonicPc: 9, mode: 'blues' },
    tempo: 104,
    beatsPerBar: 4,
    seed: 1962,
    sections: [
      {
        name: 'Intro Turnaround',
        role: 'intro',
        energy: 2,
        feel: 'hats',
        bars: ['A7', 'D7', 'A7', 'E7'],
      },
      {
        name: 'Chorus 1 (Pocket Hats)',
        role: 'chorus1',
        energy: 3,
        feel: 'hats',
        bars: ['A7', 'D7', 'A7', 'A7', 'D7', 'D7', 'A7', 'A7', 'E7', 'D7', 'A7', 'E7'],
      },
      {
        name: 'Chorus 2 (Ride Lift)',
        role: 'chorus2',
        energy: 4,
        feel: 'ride',
        bars: ['A7', 'D7', 'A7', 'A7', 'D7', 'D7', 'A7', 'A7', 'E7', 'D7', 'A7', 'E7'],
      },
      {
        name: 'Ending',
        role: 'ending',
        energy: 4,
        feel: 'ending',
        bars: ['A13'],
      },
    ],
  },

  'texas-shuffle-E-custom': {
    id: 'texas-shuffle-E-custom',
    title: 'Custom Changes Jazz-Blues Shuffle in E',
    key: { tonic: 'E', tonicPc: 4, mode: 'blues' },
    tempo: 114,
    beatsPerBar: 4,
    seed: 1974,
    sections: [
      {
        name: 'Intro',
        role: 'intro',
        energy: 2,
        feel: 'hats',
        bars: ['E7', 'A7', 'E7', 'B7'],
      },
      {
        name: 'Chorus (Custom Changes)',
        role: 'chorus2',
        energy: 4,
        feel: 'ride',
        bars: [
          'E7', 'A7', 'E7', ['B7b9', 'E7'],
          'A7', 'A#dim7', 'E7', 'C#7',
          'F#m7', 'B7', ['E7', 'C#7'], ['F#m7', 'B7'],
        ],
      },
      {
        name: 'Ending',
        role: 'ending',
        energy: 4,
        feel: 'ending',
        bars: ['E13'],
      },
    ],
  },
};
