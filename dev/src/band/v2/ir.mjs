// Canonical Musical IR & Modal/Chord Theory Core for VocabEngine v2 (isolated prototype)

export const mod12 = (n) => ((n % 12) + 12) % 12;
export const clamp = (x, a, b) => (x < a ? a : x > b ? b : x);

export function mulberry32(seed, resume = false) {
  let a = resume ? seed : (seed >>> 0) || 1;
  const draw = () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  draw.fork = () => mulberry32(a, true);
  return draw;
}

export function mixSeed(seed, salt) {
  let h = (seed >>> 0) ^ 0x9e3779b9;
  const s = String(salt);
  for (let i = 0; i < s.length; i++) {
    h = Math.imul(h ^ s.charCodeAt(i), 0x85ebca6b) >>> 0;
  }
  return (h ^ (h >>> 13)) >>> 0 || 1;
}

export const PC_SHARPS = ['C', 'C♯', 'D', 'D♯', 'E', 'F', 'F♯', 'G', 'G♯', 'A', 'A♯', 'B'];
export const PC_FLATS  = ['C', 'D♭', 'D', 'E♭', 'E', 'F', 'G♭', 'G', 'A♭', 'A', 'B♭', 'B'];

const NOTE_MAP = {
  C: 0, 'C#': 1, Db: 1, D: 2, 'D#': 3, Eb: 3, E: 4, F: 5,
  'F#': 6, Gb: 6, G: 7, 'G#': 8, Ab: 8, A: 9, 'A#': 10, Bb: 10, B: 11,
};

export function parsePitchClass(name) {
  if (typeof name === 'number') return mod12(name);
  const clean = String(name || 'C').trim().replace(/♯/g, '#').replace(/♭/g, 'b');
  return NOTE_MAP[clean] ?? 0;
}

export function midiName(midi, flat = false) {
  const arr = flat ? PC_FLATS : PC_SHARPS;
  return arr[mod12(midi)] + (Math.floor(midi / 12) - 1);
}

export const MODE_STEPS = {
  major:            [0, 2, 4, 5, 7, 9, 11],
  ionian:           [0, 2, 4, 5, 7, 9, 11],
  dorian:           [0, 2, 3, 5, 7, 9, 10],
  phrygian:         [0, 1, 3, 5, 7, 8, 10],
  lydian:           [0, 2, 4, 6, 7, 9, 11],
  mixolydian:       [0, 2, 4, 5, 7, 9, 10],
  minor:            [0, 2, 3, 5, 7, 8, 10],
  aeolian:          [0, 2, 3, 5, 7, 8, 10],
  locrian:          [0, 1, 3, 5, 6, 8, 10],
  harmonicMinor:    [0, 2, 3, 5, 7, 8, 11],
  melodicMinor:     [0, 2, 3, 5, 7, 9, 11],
  phrygianDominant: [0, 1, 4, 5, 7, 8, 10],
};

// Defining chord structures: thirds, sevenths, extensions, fifths
export const CHORD_DEFS = {
  maj:      { third: 4, fifth: 7, seventh: null, tensions: [2, 9],     family: 'maj' },
  '6':      { third: 4, fifth: 7, seventh: 9,    tensions: [2],        family: 'maj' },
  '6/9':    { third: 4, fifth: 7, seventh: 9,    tensions: [2],        family: 'maj' },
  maj7:     { third: 4, fifth: 7, seventh: 11,   tensions: [2, 9],     family: 'maj' },
  maj9:     { third: 4, fifth: 7, seventh: 11,   tensions: [2, 9],     family: 'maj' },
  'maj9#11':{ third: 4, fifth: 7, seventh: 11,   tensions: [2, 6, 9],  family: 'maj' },
  add9:     { third: 4, fifth: 7, seventh: null, tensions: [2, 9],     family: 'maj' },
  min:      { third: 3, fifth: 7, seventh: null, tensions: [2, 5, 9],  family: 'min' },
  m6:       { third: 3, fifth: 7, seventh: 9,    tensions: [2, 5],     family: 'min' },
  m7:       { third: 3, fifth: 7, seventh: 10,   tensions: [2, 5, 9],  family: 'min' },
  min7:     { third: 3, fifth: 7, seventh: 10,   tensions: [2, 5, 9],  family: 'min' },
  m9:       { third: 3, fifth: 7, seventh: 10,   tensions: [2, 5, 9],  family: 'min' },
  min9:     { third: 3, fifth: 7, seventh: 10,   tensions: [2, 5, 9],  family: 'min' },
  m11:      { third: 3, fifth: 7, seventh: 10,   tensions: [5, 2],     family: 'min' },
  '7':      { third: 4, fifth: 7, seventh: 10,   tensions: [2, 9],     family: 'dom' },
  '9':      { third: 4, fifth: 7, seventh: 10,   tensions: [2, 9],     family: 'dom' },
  '13':     { third: 4, fifth: 7, seventh: 10,   tensions: [9, 2],     family: 'dom' },
  '7b9':    { third: 4, fifth: 7, seventh: 10,   tensions: [1, 8],     family: 'dom' },
  '7#9':    { third: 4, fifth: 7, seventh: 10,   tensions: [3, 8],     family: 'dom' },
  '7b13':   { third: 4, fifth: 7, seventh: 10,   tensions: [8, 2],     family: 'dom' },
  '7alt':   { third: 4, fifth: 6, seventh: 10,   tensions: [1, 3, 8],  family: 'alt' },
  '7#5#9':  { third: 4, fifth: 8, seventh: 10,   tensions: [3, 1],     family: 'alt' },
  '13sus':  { third: 5, fifth: 7, seventh: 10,   tensions: [2, 9],     family: 'sus' },
  sus4:     { third: 5, fifth: 7, seventh: null, tensions: [2, 10],    family: 'sus' },
  sus2:     { third: 2, fifth: 7, seventh: null, tensions: [9],        family: 'sus' },
  dim:      { third: 3, fifth: 6, seventh: null, tensions: [9],        family: 'dim' },
  dim7:     { third: 3, fifth: 6, seventh: 9,    tensions: [2],        family: 'dim' },
  m7b5:     { third: 3, fifth: 6, seventh: 10,   tensions: [2, 5, 8],  family: 'hdim' },
  '5':      { third: null, fifth: 7, seventh: null, tensions: [], family: 'pow' },
  aug:      { third: 4, fifth: 8, seventh: null, tensions: [], family: 'aug' },
  aug7:     { third: 4, fifth: 8, seventh: 10, tensions: [], family: 'alt' },
  madd9:    { third: 3, fifth: 7, seventh: null, tensions: [2], family: 'min' },
  mmaj7:    { third: 3, fifth: 7, seventh: 11, tensions: [2, 9], family: 'min' },
  maj7s11:  { third: 4, fifth: 7, seventh: 11, tensions: [6, 2, 9], family: 'maj' },
  '7sus4':  { third: 5, fifth: 7, seventh: 10, tensions: [], family: 'sus' },
};

// Written extensions belong to the chord. Other available colours stay optional.
const WRITTEN = {
  '6/9': [2], add9: [2], madd9: [2], maj9: [2], m9: [2], min9: [2], '9': [2],
  '13': [9, 2], '13sus': [9, 2], m11: [5, 2], '7b9': [1], '7#9': [3], '7b13': [8],
  '7#5#9': [3], maj7s11: [6], 'maj9#11': [2, 6],
};
const REL_ROOT_ALIASES = { '69': '6/9', 'maj7#11': 'maj7s11', 'mMaj7': 'mmaj7', '+': 'aug', '+7': 'aug7', maj6: '6', min6: 'm6', dom7: '7', hdim7: 'm7b5' };

export function parseChordSymbol(sym, keyCtx = { tonicPc: 0, mode: 'major' }) {
  const raw = String(sym || 'C').trim().replace(/♯/g, '#').replace(/♭/g, 'b');
  const slashIdx = raw.search(/\/[A-G][#b]?$/);
  const main = slashIdx >= 0 ? raw.slice(0, slashIdx) : raw;
  const bassStr = slashIdx >= 0 ? raw.slice(slashIdx + 1) : null;
  const m = /^([A-G](?:#|b)?)(.*)$/.exec(main);
  if (!m) throw new Error(`Invalid chord symbol: ${sym}`);
  const rootPc = parsePitchClass(m[1]);
  let q = m[2] || 'maj';
  if (q === 'm') q = 'min';
  if (REL_ROOT_ALIASES[q]) q = REL_ROOT_ALIASES[q];
  if (!CHORD_DEFS[q]) throw new Error(`Unsupported chord quality "${q}" in ${sym}`);
  const bassPc = bassStr ? parsePitchClass(bassStr) : rootPc;
  return { symbol: raw, rootPc, bassPc, quality: q };
}

export function resolveChord(span, keyCtx = { tonicPc: 0, mode: 'major' }) {
  const q = REL_ROOT_ALIASES[span.quality] || span.quality || 'maj';
  const def = CHORD_DEFS[q] || CHORD_DEFS.maj;
  const r = mod12(span.rootPc);
  const bassPc = span.bassPc != null ? mod12(span.bassPc) : r;

  const thirdPc = def.third != null ? mod12(r + def.third) : null;
  const fifthPc = def.fifth != null ? mod12(r + def.fifth) : null;
  const seventhPc = def.seventh != null ? mod12(r + def.seventh) : null;
  const guideTones = [];
  if (thirdPc != null) guideTones.push(thirdPc);
  if (seventhPc != null) guideTones.push(seventhPc);
  const tensionPcs = def.tensions.map((t) => mod12(r + t));

  const chordPcs = [r];
  if (thirdPc != null) chordPcs.push(thirdPc);
  if (fifthPc != null) chordPcs.push(fifthPc);
  if (seventhPc != null) chordPcs.push(seventhPc);
  const extensionPcs = (WRITTEN[q] || []).map(t => mod12(r + t));
  chordPcs.push(...extensionPcs);
  const optionalPcs = tensionPcs.filter(pc => !chordPcs.includes(pc));

  // Build chord-coherent scale (blends key mode with explicit chord alterations so D7 in F major uses F# not F!)
  const keySteps = (MODE_STEPS[keyCtx.mode] || MODE_STEPS.major).map((s) => mod12((keyCtx.tonicPc || 0) + s));
  let scaleBase;
  if (q === 'mmaj7') scaleBase = MODE_STEPS.melodicMinor;
  else if (q === 'aug') scaleBase = [0, 2, 4, 6, 8, 10];
  else if (q === '7sus4' || q === '13sus') scaleBase = [0, 2, 5, 7, 9, 10];
  else if (q === '7b9' || q === '7#9') scaleBase = [0, q === '7b9' ? 1 : 3, 4, 5, 7, 8, 10];
  else if (def.family === 'dom') scaleBase = [0, 2, 4, 5, 7, 9, 10]; // Mixolydian
  else if (def.family === 'alt') scaleBase = [0, 1, 3, 4, 6, 8, 10]; // Altered
  else if (def.family === 'hdim') scaleBase = [0, 2, 3, 5, 6, 8, 10]; // Locrian #2
  else if (def.family === 'dim') scaleBase = [0, 2, 3, 5, 6, 8, 9, 11]; // WH dim
  else if (def.family === 'min') scaleBase = keySteps.includes(mod12(r + 9)) ? [0, 2, 3, 5, 7, 9, 10] : [0, 2, 3, 5, 7, 8, 10];
  else if (q === 'maj9#11' || q === 'maj7s11') scaleBase = [0, 2, 4, 6, 7, 9, 11]; // Lydian
  else scaleBase = [0, 2, 4, 5, 7, 9, 11];

  const scalePcs = scaleBase.map((st) => mod12(r + st));
  for (const tp of chordPcs) if (!scalePcs.includes(tp)) scalePcs.push(tp);

  return {
    ...span,
    quality: q,
    rootPc: r,
    bassPc,
    thirdPc,
    fifthPc,
    seventhPc,
    guideTones,
    tensionPcs,
    extensionPcs,
    optionalPcs,
    chordPcs,
    scalePcs,
    family: def.family,
    avoidPc: def.family === 'maj' ? mod12(r + 5) : null,
  };
}

/**
 * Compile a multi-section canonical chart into a flat bar/span timeline.
 * Supports unlimited chords per bar & per-section meter/tempo/key.
 */
export function compileChart(chart) {
  const defaultKey = {
    tonicPc: parsePitchClass(chart.key?.tonic ?? 'C'),
    mode: chart.key?.mode || 'major',
  };
  const sections = chart.sections || [{
    name: 'A',
    repeats: 1,
    meter: chart.meter || [4, 4],
    tempo: chart.tempo || 120,
    key: defaultKey,
    bars: chart.bars,
  }];

  const timelineBars = [];
  const spans = [];
  let globalBeat = 0;
  let globalSec = 0;
  let barIdx = 0;

  for (const sec of sections) {
    const repeats = sec.repeats || 1;
    const meter = sec.meter || chart.meter || [4, 4];
    const beatsPerBar = meter[0] * (4 / meter[1]);
    const tempo = sec.tempo || chart.tempo || 120;
    const secKey = sec.key ? { tonicPc: parsePitchClass(sec.key.tonic ?? sec.key.tonicPc ?? 0), mode: sec.key.mode || defaultKey.mode } : defaultKey;

    for (let rep = 0; rep < repeats; rep++) {
      for (let b = 0; b < sec.bars.length; b++) {
        const rawBar = sec.bars[b];
        const rawChords = Array.isArray(rawBar) ? rawBar : (rawBar.chords || [rawBar]);
        const n = rawChords.length;
        const barSpans = rawChords.map((c, ci) => {
          const parsed = typeof c === 'string' ? parseChordSymbol(c, secKey) : { ...c, rootPc: parsePitchClass(c.rootPc ?? c.root ?? 0) };
          const beatInBar = c.beat != null ? c.beat : (ci * beatsPerBar) / n;
          const durBeats = c.dur != null ? c.dur : beatsPerBar / n;
          const resolved = resolveChord(parsed, secKey);
          const span = {
            ...resolved,
            barIdx,
            secName: sec.name || 'A',
            secRep: rep,
            secBarIdx: b,
            secBarCount: sec.bars.length,
            isSectionTurn: b === sec.bars.length - 1,
            isPhraseTurn: (b % 4 === 3) || b === sec.bars.length - 1,
            meter,
            beatsPerBar,
            tempo,
            key: secKey,
            beatInBar,
            durBeats,
            globalBeat: globalBeat + beatInBar,
            tStart: globalSec + (beatInBar * 60) / tempo,
            tEnd: globalSec + ((beatInBar + durBeats) * 60) / tempo,
            spb: 60 / tempo,
          };
          spans.push(span);
          return span;
        });

        timelineBars.push({
          barIdx,
          secName: sec.name || 'A',
          secBarIdx: b,
          secBarCount: sec.bars.length,
          formRole: sec.formRole || 'chorus',
          meter,
          beatsPerBar,
          tempo,
          spb: 60 / tempo,
          key: secKey,
          globalBeat,
          tStart: globalSec,
          tEnd: globalSec + (beatsPerBar * 60) / tempo,
          spans: barSpans,
          polymeter: sec.polymeter || null,
        });

        globalBeat += beatsPerBar;
        globalSec += (beatsPerBar * 60) / tempo;
        barIdx++;
      }
    }
  }

  return {
    id: chart.id,
    title: chart.title,
    style: chart.style || 'jazz',
    bars: timelineBars,
    spans,
    totalBeats: globalBeat,
    totalSeconds: globalSec,
  };
}
