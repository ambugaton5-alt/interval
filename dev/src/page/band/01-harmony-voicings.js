
/* Interval Band: recorded instruments, arranger and progression library for Interval (see README in the band source). */
(() => {
const __mods = {};
__mods["theory"] = (() => {
// Music theory core: keys, chords, spelling, roman numerals, voicings.
// Pure functions, no DOM, no audio. Chords are stored relative to the key
// (root = semitones above the tonic) so a whole song transposes by changing one field.

const _IVP = (typeof window !== 'undefined' && window.IntervalPitch) || null;
const SHARP_NAMES = _IVP ? _IVP.SHARPS : ['C', 'C♯', 'D', 'D♯', 'E', 'F', 'F♯', 'G', 'G♯', 'A', 'A♯', 'B'];
const FLAT_NAMES = _IVP ? _IVP.FLATS : ['C', 'D♭', 'D', 'E♭', 'E', 'F', 'G♭', 'G', 'A♭', 'A', 'B♭', 'B'];
const TONICS = _IVP ? _IVP.TONICS : ['C', 'D♭', 'D', 'E♭', 'E', 'F', 'F♯', 'G', 'A♭', 'A', 'B♭', 'B'];

// Song keys. `rel` is the distance above the major key whose signature spells it (for ♯/♭ choice).
const MODES = {
  major: { name: 'Major', steps: [0, 2, 4, 5, 7, 9, 11], rel: 0 },
  minor: { name: 'Minor', steps: [0, 2, 3, 5, 7, 8, 10], rel: 9 },
  dorian: { name: 'Dorian', steps: [0, 2, 3, 5, 7, 9, 10], rel: 2 },
  mixolydian: { name: 'Mixolydian', steps: [0, 2, 4, 5, 7, 9, 10], rel: 7 },
  lydian: { name: 'Lydian', steps: [0, 2, 4, 6, 7, 9, 11], rel: 5 },
  phrygian: { name: 'Phrygian', steps: [0, 1, 3, 5, 7, 8, 10], rel: 4 },
  harmonicMinor: { name: 'Harmonic minor', steps: [0, 2, 3, 5, 7, 8, 11], rel: 9 },
  melodicMinor: { name: 'Melodic minor', steps: [0, 2, 3, 5, 7, 9, 11], rel: 9 },
  phrygianDominant: { name: 'Phrygian dominant', steps: [0, 1, 4, 5, 7, 8, 10], rel: 4 },
  locrian: { name: 'Locrian', steps: [0, 1, 3, 5, 6, 8, 10], rel: 11 },
};

const QUALITIES = {
  maj: { iv: [0, 4, 7], sfx: '', minor: false },
  min: { iv: [0, 3, 7], sfx: 'm', minor: true },
  dim: { iv: [0, 3, 6], sfx: '°', minor: true },
  aug: { iv: [0, 4, 8], sfx: '+', minor: false },
  sus2: { iv: [0, 2, 7], sfx: 'sus2', minor: false },
  sus4: { iv: [0, 5, 7], sfx: 'sus4', minor: false },
  '5': { iv: [0, 7], sfx: '5', minor: false },
  '7': { iv: [0, 4, 7, 10], sfx: '7', minor: false },
  maj7: { iv: [0, 4, 7, 11], sfx: 'maj7', minor: false },
  m7: { iv: [0, 3, 7, 10], sfx: 'm7', minor: true },
  m7b5: { iv: [0, 3, 6, 10], sfx: 'm7♭5', minor: true },
  '6': { iv: [0, 4, 7, 9], sfx: '6', minor: false },
  add9: { iv: [0, 4, 7, 14], sfx: 'add9', minor: false },
  madd9: { iv: [0, 3, 7, 14], sfx: 'm(add9)', minor: true },
  '9': { iv: [0, 4, 7, 10, 14], sfx: '9', minor: false },
  m9: { iv: [0, 3, 7, 10, 14], sfx: 'm9', minor: true },
  maj9: { iv: [0, 4, 7, 11, 14], sfx: 'maj9', minor: false },
  '7sus4': { iv: [0, 5, 7, 10], sfx: '7sus4', minor: false },
  m6: { iv: [0, 3, 7, 9], sfx: 'm6', minor: true },
  // colour chords; tones listed in the order a player keeps them (a voicing drops from the end)
  dim7: { iv: [0, 3, 6, 9], sfx: '°7', minor: true },
  mmaj7: { iv: [0, 3, 7, 11], sfx: 'm(maj7)', minor: true },
  aug7: { iv: [0, 4, 8, 10], sfx: '7♯5', minor: false },
  '7b9': { iv: [0, 4, 7, 10, 13], sfx: '7♭9', minor: false },
  '7#9': { iv: [0, 4, 7, 10, 15], sfx: '7♯9', minor: false },
  '13': { iv: [0, 4, 7, 10, 21, 14], sfx: '13', minor: false },
  maj7s11: { iv: [0, 4, 7, 11, 18], sfx: 'maj7♯11', minor: false },
  '69': { iv: [0, 4, 7, 9, 14], sfx: '6/9', minor: false },
  m11: { iv: [0, 3, 7, 10, 17, 14], sfx: 'm11', minor: true },
};

const mod12 = (n) => ((n % 12) + 12) % 12;

function tonicPc(key) {
  const i = TONICS.indexOf(key.tonic);
  if (i >= 0) return i;
  const j = SHARP_NAMES.indexOf(key.tonic);
  if (j >= 0) return j;
  const k = FLAT_NAMES.indexOf(key.tonic);
  if (k >= 0) return k;
  throw new Error('Unknown tonic ' + key.tonic);
}

/** Flat spelling for keys whose relative major has flats (F, B♭, E♭, A♭, D♭, G♭). */
function usesFlats(key) {
  const relMajor = mod12(tonicPc(key) - (MODES[key.mode] || MODES.major).rel);
  return [5, 10, 3, 8, 1, 6].includes(relMajor);
}

function pcName(pc, key) {
  return (usesFlats(key) ? FLAT_NAMES : SHARP_NAMES)[mod12(pc)];
}

function chordPcs(chord, key) {
  const t = tonicPc(key);
  const q = QUALITIES[chord.q] || QUALITIES.maj;
  return q.iv.map((i) => mod12(t + chord.root + i));
}

const LETTERS = _IVP ? _IVP.LETTERS : ['C', 'D', 'E', 'F', 'G', 'A', 'B'];
const LETTER_PC = [0, 2, 4, 5, 7, 9, 11];
// scale degree (0-based letter steps) for each semitone offset above the tonic
const DEGREE_OF = [0, 1, 1, 2, 2, 3, 3, 4, 5, 5, 6, 6];

/**
 * Spell a note that sits `offset` semitones above the tonic, choosing its letter
 * from the scale degree (so ♭VI in G is E♭, not D♯).
 */
function spellDegree(offset, key, raised = 0) {
  const off = mod12(offset);
  const t = tonicPc(key);
  const tonicLetter = LETTERS.indexOf(String(key.tonic)[0]);
  const flats = usesFlats(key);
  let deg = DEGREE_OF[off] - raised;
  if (off === 6 && !flats) deg = 3; // ♯IV in sharp keys
  const letter = (tonicLetter + deg) % 7;
  const pc = mod12(t + off);
  let acc = mod12(pc - LETTER_PC[letter]);
  if (acc > 6) acc -= 12;
  const mark = acc === 0 ? '' : acc === 1 ? '♯' : acc === 2 ? '𝄪' : acc === -1 ? '♭' : acc === -2 ? '𝄫' : null;
  if (mark === null || Math.abs(acc) > 1) return pcName(pc, key); // avoid double accidentals
  return LETTERS[letter] + mark;
}

// heavy library v1: a power chord a tritone above the tonic is the ♭V of a riff (B♭5 in E), never ♯IV, in any key.
const flatFive = (chord) => chord.q === '5' && mod12(chord.root) === 6;
function spellFlatFive(key) {
  const letter = (LETTERS.indexOf(String(key.tonic)[0]) + 4) % 7;
  const pc = mod12(tonicPc(key) + 6);
  let acc = mod12(pc - LETTER_PC[letter]);
  if (acc > 6) acc -= 12;
  return acc === 0 ? LETTERS[letter] : acc === -1 && letter !== 0 && letter !== 3 ? LETTERS[letter] + '♭' : pcName(pc, key); // no C♭5 or F♭5
}
// `up`: written with a sharp (#i°7), so it takes its letter from the degree below: E♭ E° Fm, never F♭°.
// Only while it is diminished: turned into a major chord in Write, it is ♭II again.
const raised = (chord) => (chord.up && /^(dim|m7b5)/.test(chord.q) ? 1 : 0);
function chordName(chord, key) {
  if (!chord) return '';
  const q = QUALITIES[chord.q] || QUALITIES.maj;
  let s = (flatFive(chord) ? spellFlatFive(key) : spellDegree(chord.root, key, raised(chord))) + q.sfx;
  if (chord.bass != null && mod12(chord.bass) !== mod12(chord.root)) s += '/' + spellDegree(chord.bass, key);
  return s;
}

const ROMAN = ['I', '♭II', 'II', '♭III', 'III', 'IV', '♯IV', 'V', '♭VI', 'VI', '♭VII', 'VII'];
// The degree a chord stands on, for its numeral here and its token in romanOf.
const degreeOf = (chord) => flatFive(chord) ? '♭V' : raised(chord) ? '♯' + ROMAN[mod12(chord.root) - 1] : ROMAN[mod12(chord.root)];
function romanName(chord) {
  if (!chord) return '';
  const q = QUALITIES[chord.q] || QUALITIES.maj;
  let r = degreeOf(chord);
  if (q.minor) r = r.replace(/[IV]+/, (m) => m.toLowerCase());
  const sfx = { dim: '°', aug: '+', '7': '7', maj7: 'maj7', m7: '7', m7b5: 'ø7', sus2: 'sus2', sus4: 'sus4', '5': '5', '6': '6', add9: 'add9', madd9: 'add9', '9': '9', m9: '9', maj9: 'maj9', '7sus4': '7sus4', m6: '6',
    dim7: '°7', mmaj7: '(maj7)', aug7: '+7', '7b9': '7♭9', '7#9': '7♯9', '13': '13', maj7s11: 'maj7♯11', '69': '6/9', m11: '11' }[chord.q] || '';
  return r + sfx;
}

/** Diatonic triads (and sevenths) for a key, as chord objects relative to the tonic. */
function diatonicChords(key, sevenths = false) {
  const steps = (MODES[key.mode] || MODES.major).steps;
  return steps.map((root, d) => {
    const third = mod12(steps[(d + 2) % 7] - root);
    const fifth = mod12(steps[(d + 4) % 7] - root);
    const seventh = mod12(steps[(d + 6) % 7] - root);
    let q = third === 4 ? (fifth === 8 ? 'aug' : 'maj') : fifth === 6 ? 'dim' : 'min';
    if (sevenths) {
      if (q === 'maj') q = seventh === 11 ? 'maj7' : '7';
      else if (q === 'min') q = 'm7';
      else if (q === 'dim') q = 'm7b5';
    }
    return { root, q };
  });
}

/** Common borrowed / chromatic chords worth one tap. */
function borrowedChords(key) {
  const major = (MODES[key.mode] || MODES.major).steps[2] === 4;
  return major
    ? [{ root: 10, q: 'maj' }, { root: 8, q: 'maj' }, { root: 5, q: 'min' }, { root: 2, q: 'maj' }, { root: 4, q: 'maj' }, { root: 3, q: 'maj' }]
    : [{ root: 7, q: 'maj' }, { root: 7, q: '7' }, { root: 5, q: 'maj' }, { root: 1, q: 'maj' }, { root: 0, q: 'maj' }, { root: 2, q: 'min' }];
}

/** Parse a chord symbol ("F#m7", "Bb/D", "Gsus4") into a key-relative chord. */
function parseChord(text, key) {
  const m = String(text).trim().replace(/♯/g, '#').replace(/♭/g, 'b').match(/^([A-Ga-g])([#b]?)(.*?)(?:\/([A-Ga-g])([#b]?))?$/);
  if (!m) return null;
  const letter = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  const pc = (l, acc) => mod12(letter[l.toUpperCase()] + (acc === '#' ? 1 : acc === 'b' ? -1 : 0));
  const rest = m[3].replace(/\s/g, '');
  const map = [['m7b5', 'm7b5'], ['ø', 'm7b5'], ['ø7', 'm7b5'], ['dim7', 'dim7'], ['°7', 'dim7'], ['m(maj7)', 'mmaj7'], ['mM7', 'mmaj7'], ['mmaj7', 'mmaj7'], ['7#5', 'aug7'], ['+7', 'aug7'], ['aug7', 'aug7'],
    ['7b9', '7b9'], ['7#9', '7#9'], ['13', '13'], ['maj7#11', 'maj7s11'], ['6/9', '69'], ['69', '69'], ['m11', 'm11'], ['maj9', 'maj9'], ['m9', 'm9'], ['m6', 'm6'], ['7sus4', '7sus4'], ['maj7', 'maj7'], ['M7', 'maj7'], ['m(add9)', 'madd9'], ['madd9', 'madd9'], ['add9', 'add9'], ['m7', 'm7'], ['min', 'min'], ['dim', 'dim'], ['°', 'dim'], ['aug', 'aug'], ['+', 'aug'], ['sus2', 'sus2'], ['sus4', 'sus4'], ['sus', 'sus4'], ['9', '9'], ['7', '7'], ['6', '6'], ['5', '5'], ['m', 'min'], ['', 'maj']];
  const hit = map.find(([s]) => rest === s);
  if (!hit) return null;
  const t = tonicPc(key);
  const chord = { root: mod12(pc(m[1], m[2]) - t), q: hit[1] };
  if (m[4]) chord.bass = mod12(pc(m[4], m[5]) - t);
  return chord;
}

// ───────────────────────── Guitar voicings ─────────────────────────

const STANDARD_TUNING = [40, 45, 50, 55, 59, 64]; // E2 A2 D3 G3 B3 E4, string index 0 = low E
// Conv 10 U2: ukulele tunings (index 0 = string 4 closest to chin, index 3 = string 1)
const UKE_TUNINGS = {
  high: [67, 60, 64, 69],     // G4 C4 E4 A4 (re-entrant)
  low: [55, 60, 64, 69],      // G3 C4 E4 A4 (linear Low-G)
  baritone: [50, 55, 59, 64], // D3 G3 B3 E4 (linear Baritone)
  d: [69, 62, 66, 71],        // A4 D4 F#4 B4 (re-entrant D-tuning)
};
// F-028: use the player's active guitar tuning (Drop D, downtuned, 7- or 8-string) when available
function activeGuitarTuning() {
  try {
    const cur = typeof window !== 'undefined' && window.IntervalInstruments && window.IntervalInstruments.current && window.IntervalInstruments.current();
    if (cur && cur.family === 'guitar' && Array.isArray(cur.midi) && cur.midi.length >= 6) return cur.midi;
  } catch {}
  return STANDARD_TUNING;
}
function activeUkeTuning(voice) {
  if (voice === 'baritone') return UKE_TUNINGS.baritone;
  try {
    const cur = typeof window !== 'undefined' && window.IntervalInstruments && window.IntervalInstruments.current && window.IntervalInstruments.current();
    if (cur && cur.family === 'ukulele' && Array.isArray(cur.midi) && cur.midi.length === 4) {
      if (voice === 'uke' && cur.tuning && cur.tuning.id === 'ukuleleBaritone') return UKE_TUNINGS.high;
      return cur.midi;
    }
  } catch {}
  return UKE_TUNINGS.high;
}
const ukeGripCache = new Map();
/** Conv 10 U2: re-entrant-aware 4-string ukulele grip solver (works on High-G, Low-G, Baritone & D-tuning). */
function ukuleleGrip(pcs, bassPc, near = 0, tuning = UKE_TUNINGS.high) {
  const k = pcs.join(',') + '|' + bassPc + '|' + near + '|' + tuning.join(',');
  if (ukeGripCache.has(k)) return ukeGripCache.get(k);
  const reent = tuning[0] > tuning[1];
  const need = new Set(pcs.length > 3 ? pcs.filter((_, i) => i !== 2 || pcs.length < 4) : pcs);
  const want = new Set(pcs);
  let best = null;
  for (let w = 0; w <= 10; w++) {
    const opts = tuning.map((open) => {
      const o = [];
      if (want.has(mod12(open))) o.push(0);
      for (let f = Math.max(1, w); f <= w + 3; f++) if (want.has(mod12(open + f))) o.push(f);
      return o;
    });
    if (opts.some((o) => !o.length)) continue;
    for (const f0 of opts[0]) for (const f1 of opts[1]) for (const f2 of opts[2]) for (const f3 of opts[3]) {
      const g = [f0, f1, f2, f3];
      const sounding = g.map((f, s) => tuning[s] + f);
      const present = new Set(sounding.map(mod12));
      let ok = true;
      for (const pc of need) if (!present.has(pc)) { ok = false; break; }
      if (!ok) continue;
      const fretted = g.filter((f) => f > 0);
      const minF = fretted.length ? Math.min(...fretted) : 0;
      const maxF = fretted.length ? Math.max(...fretted) : 0;
      if (maxF - minF > 3) continue;
      const opens = g.filter((f) => f === 0).length;
      const center = fretted.length ? (minF + maxF) / 2 : 0;
      const lowMidi = Math.min(...sounding);
      const lowIsBass = mod12(lowMidi) === mod12(bassPc);
      let score = (maxF - minF) * 0.55 + minF * 0.22 - opens * 0.35 + Math.abs(center - near) * 0.32;
      if (!reent && !lowIsBass) score += 0.9;
      if (reent && lowIsBass) score -= 0.2;
      if (!best || score < best.score) best = { frets: g, score };
    }
  }
  const res = best ? best.frets : [0, 0, 0, 0];
  ukeGripCache.set(k, res);
  return res;
}

const gripCache = new Map();

/**
 * Find a playable guitar grip for a chord on any 6-, 7-, or 8-string tuning.
 * Returns frets per string (index 0 = lowest string), -1 for a muted string.
 * Mutes are only allowed on the bass side so the grip can be strummed.
 */
function guitarGrip(pcs, bassPc, near = 0, tuning = STANDARD_TUNING) {
  const n = tuning.length;
  const k = pcs.join(',') + '|' + bassPc + '|' + near + '|' + tuning.join(',');
  if (gripCache.has(k)) return gripCache.get(k);
  const need = new Set(pcs.length > 3 ? pcs.filter((_, i) => i !== 2 || pcs.length < 4) : pcs); // a 7th chord may drop its fifth
  const want = new Set(pcs);
  let best = null;
  for (let w = 0; w <= 9; w++) {
    const opts = tuning.map((open) => {
      const o = [-1];
      if (want.has(mod12(open))) o.push(0);
      for (let f = Math.max(1, w); f <= w + 3; f++) if (want.has(mod12(open + f))) o.push(f);
      return o;
    });
    const cur = new Array(n);
    const minKeep = Math.max(1, n - 3);
    const rec = (s) => {
      if (s === n) { evaluate(cur.slice(), w); return; }
      for (const f of opts[s]) {
        if (f === -1 && s > 0 && cur[s - 1] !== -1) continue; // mutes only contiguous from the bass side
        if (f === -1 && s >= minKeep) continue; // keep at least 4 strings (or n-minKeep+1)
        cur[s] = f;
        rec(s + 1);
      }
    };
    rec(0);
  }
  function evaluate(g, w) {
    const sounding = g.map((f, s) => (f < 0 ? null : tuning[s] + f));
    const first = sounding.findIndex((n) => n != null);
    if (first < 0 || mod12(sounding[first]) !== mod12(bassPc)) return;
    const present = new Set(sounding.filter((n) => n != null).map(mod12));
    for (const pc of need) if (!present.has(pc)) return;
    const fretted = g.filter((f) => f > 0);
    const minF = fretted.length ? Math.min(...fretted) : 0;
    const maxF = fretted.length ? Math.max(...fretted) : 0;
    if (maxF - minF > 3) return;
    let fingers = fretted.length;
    let barre = false;
    if (fingers > 4) {
      const atMin = g.map((f, s) => (f === minF ? s : -1)).filter((s) => s >= 0);
      const lo = atMin[0];
      // a barre covers every string from its lowest to the top
      const ok = atMin.length >= 2 && g.slice(lo).every((f) => f >= minF || f === -1) && g.slice(lo).every((f) => f !== 0);
      if (!ok) return;
      fingers = fretted.length - atMin.length + 1;
      barre = true;
      if (fingers > 4) return;
    }
    const mutes = g.filter((f) => f < 0).length;
    const opens = g.filter((f) => f === 0).length;
    const center = fretted.length ? (minF + maxF) / 2 : 0;
    let score = mutes * 0.9 + (maxF - minF) * 0.6 + (barre ? 1.4 : 0) + minF * 0.18 - opens * 0.25 + Math.abs(center - near) * 0.35;
    // prefer the 3rd not doubled on top of a dense voicing
    const top = sounding[n - 1];
    if (top != null && mod12(top) === pcs[0]) score -= 0.15;
    if (!best || score < best.score) best = { frets: g, score, pos: w };
  }
  let out = best ? best.frets : null;
  // extended chords a hand can't reach: a guitarist drops the colour tone, then the seventh
  if (!out && pcs.length >= 4) out = guitarGrip(pcs.slice(0, pcs.length - 1), bassPc, near, tuning);
  gripCache.set(k, out);
  return out;
}

/** Power chord (root, fifth, octave) on the low strings, interval-aware for Drop D, downtuned, and 7/8-string guitars. */
function powerGrip(rootPc, tuning = STANDARD_TUNING, low = true) {
  const n = tuning.length;
  const g = new Array(n).fill(-1);
  const f0 = mod12(rootPc - tuning[0]);
  const f1 = n > 1 ? mod12(rootPc - tuning[1]) : 99;
  const s0 = (low && f0 <= 7) || n < 3 ? 0 : 1;
  const rFret = s0 === 0 ? f0 : f1;
  g[s0] = rFret;
  if (s0 + 1 < n) {
    const fifth = (tuning[s0] + rFret + 7) - tuning[s0 + 1];
    if (fifth >= 0 && fifth <= 15) g[s0 + 1] = fifth;
  }
  if (s0 + 2 < n) {
    const oct = (tuning[s0] + rFret + 12) - tuning[s0 + 2];
    if (oct >= 0 && oct <= 15) g[s0 + 2] = oct;
  }
  return g;
}

function gripNotes(frets, tuning = STANDARD_TUNING) {
  return frets.map((f, s) => (f < 0 ? null : tuning[s] + f));
}

// ───────────────────────── Keyboard voicings ─────────────────────────

/** Close-position voicing nearest `prev` (array of MIDI notes), between lo and hi. */
function keysVoicing(pcs, prev, lo = 52, hi = 79, maxNotes = 4) {
  // extended chords: a pianist drops the fifth before the colour tones
  const tones = pcs.length > maxNotes && pcs.length >= 4 ? pcs.filter((_, i) => i !== 2).slice(0, maxNotes) : pcs.slice(0, maxNotes);
  const cands = [];
  for (let base = lo; base <= hi; base++) {
    if (!tones.includes(mod12(base))) continue;
    // build upward from base taking each chord tone once
    const start = tones.indexOf(mod12(base));
    const v = [base];
    for (let i = 1; i < tones.length; i++) {
      const pc = tones[(start + i) % tones.length];
      let n = v[v.length - 1] + 1;
      while (mod12(n) !== pc) n++;
      v.push(n);
    }
    if (v[v.length - 1] <= hi) cands.push(v);
  }
  if (!cands.length) return tones.map((pc) => 60 + pc);
  const center = prev && prev.length ? prev.reduce((a, b) => a + b, 0) / prev.length : 64;
  let best = cands[0];
  let bs = Infinity;
  for (const v of cands) {
    const c = v.reduce((a, b) => a + b, 0) / v.length;
    let s = Math.abs(c - center);
    if (prev && prev.length) s = v.reduce((a, n) => a + Math.min(...prev.map((p) => Math.abs(p - n))), 0) / v.length + Math.abs(c - 64) * 0.15;
    if (s < bs) { bs = s; best = v; }
  }
  return best;
}

/** Bass note for a pitch class, near `prev`, kept in E1..G2-ish range. */
function bassNote(pc, prev = 36, lo = 28, hi = 47) {
  let best = null;
  for (let n = lo; n <= hi; n++) if (mod12(n) === mod12(pc) && (best == null || Math.abs(n - prev) < Math.abs(best - prev))) best = n;
  return best;
}

const midiToHz = (m) => 440 * Math.pow(2, (m - 69) / 12);

// ───────────────────────── Scales for soloing ─────────────────────────
// Intervals above the scale's own root. `deg` names each step for interval labels.
const SCALES = {
  ionian: { name: 'Ionian (major)', short: 'Ionian', steps: [0, 2, 4, 5, 7, 9, 11], fam: 0 },
  dorian: { name: 'Dorian', steps: [0, 2, 3, 5, 7, 9, 10], fam: 0 },
  phrygian: { name: 'Phrygian', steps: [0, 1, 3, 5, 7, 8, 10], fam: 0 },
  lydian: { name: 'Lydian', steps: [0, 2, 4, 6, 7, 9, 11], fam: 0 },
  mixolydian: { name: 'Mixolydian', steps: [0, 2, 4, 5, 7, 9, 10], fam: 0 },
  aeolian: { name: 'Aeolian (natural minor)', short: 'Aeolian', steps: [0, 2, 3, 5, 7, 8, 10], fam: 0 },
  locrian: { name: 'Locrian', steps: [0, 1, 3, 5, 6, 8, 10], fam: 0 },
  melodicMinor: { name: 'Melodic minor', steps: [0, 2, 3, 5, 7, 9, 11], fam: 1 },
  dorianb2: { name: 'Dorian ♭2', steps: [0, 1, 3, 5, 7, 9, 10], fam: 1 },
  lydianAug: { name: 'Lydian augmented', steps: [0, 2, 4, 6, 8, 9, 11], fam: 1 },
  lydianDom: { name: 'Lydian dominant', steps: [0, 2, 4, 6, 7, 9, 10], fam: 0.5 },
  mixob6: { name: 'Mixolydian ♭6', steps: [0, 2, 4, 5, 7, 8, 10], fam: 1 },
  locrian2: { name: 'Locrian ♮2', steps: [0, 2, 3, 5, 6, 8, 10], fam: 1 },
  altered: { name: 'Altered', steps: [0, 1, 3, 4, 6, 8, 10], fam: 1 },
  harmonicMinor: { name: 'Harmonic minor', steps: [0, 2, 3, 5, 7, 8, 11], fam: 1.5 },
  phrygianDom: { name: 'Phrygian dominant', steps: [0, 1, 4, 5, 7, 8, 10], fam: 1.5 },
  lydians2: { name: 'Lydian ♯2', steps: [0, 3, 4, 6, 7, 9, 11], fam: 1.8 },
  doubleHarmonic: { name: 'Double harmonic', steps: [0, 1, 4, 5, 7, 8, 11], fam: 2 },
  hungarianMinor: { name: 'Hungarian minor', steps: [0, 2, 3, 6, 7, 8, 11], fam: 2 },
  wholeTone: { name: 'Whole tone', steps: [0, 2, 4, 6, 8, 10], fam: 2 },
  dimHW: { name: 'Diminished (half–whole)', steps: [0, 1, 3, 4, 6, 7, 9, 10], fam: 2 },
  dimWH: { name: 'Diminished (whole–half)', steps: [0, 2, 3, 5, 6, 8, 9, 11], fam: 2 },
  majPent: { name: 'Major pentatonic', steps: [0, 2, 4, 7, 9], fam: 3 },
  minPent: { name: 'Minor pentatonic', steps: [0, 3, 5, 7, 10], fam: 3 },
  blues: { name: 'Blues scale', steps: [0, 3, 5, 6, 7, 10], fam: 3 },
  majBlues: { name: 'Major blues', steps: [0, 2, 3, 4, 7, 9], fam: 3 },
};
/** The scale a song key implies (its mode as a scale). */
const KEY_SCALE = { major: 'ionian', minor: 'aeolian', dorian: 'dorian', mixolydian: 'mixolydian', lydian: 'lydian', phrygian: 'phrygian', harmonicMinor: 'harmonicMinor', melodicMinor: 'melodicMinor', phrygianDominant: 'phrygianDom', locrian: 'locrian' };

const INTERVAL_NAMES = ['1', '♭2', '2', '♭3', '3', '4', '♭5', '5', '♭6', '6', '♭7', '7'];
/** Interval label of a pitch class above a root, in the scale's own spelling (♯4 in Lydian, ♯5 in augmented). */
function intervalName(semi, scaleSteps) {
  const s = mod12(semi);
  if (scaleSteps) {
    if (s === 6 && scaleSteps.includes(5) === false && scaleSteps.includes(7)) return '♯4';
    if (s === 8 && scaleSteps.includes(7) === false) return '♯5';
    if (s === 3 && scaleSteps.includes(4) && scaleSteps.includes(3)) return '♯2';
  }
  return INTERVAL_NAMES[s];
}

const CHORD_SCALE_CANDIDATES = Object.keys(SCALES).filter((k) => SCALES[k].fam < 3);

/**
 * The scale to play over a chord: it must contain every chord tone; among those, the one that keeps the
 * most notes of the song's key (so diatonic chords get the key's own modes, borrowed chords the nearest
 * colour), preferring the familiar families on ties. Returns { id, root (pc rel. tonic), pcs (rel. tonic) }.
 */
function chordScale(chord, key) {
  const steps = (MODES[key.mode] || MODES.major).steps;
  const keySet = new Set(steps);
  // the parallel major and minor: where borrowed chords borrow from
  const near = new Set([0, 2, 3, 4, 5, 7, 8, 9, 10, 11]);
  const iv = (QUALITIES[chord.q] || QUALITIES.maj).iv.map(mod12);
  const tones = new Set(iv.map((i) => mod12(chord.root + i)));
  if (chord.bass != null) tones.add(mod12(chord.bass));
  const has = (semi) => tones.has(mod12(chord.root + semi));
  // a scale keeps the chord's own third: no major 3rd over a minor chord, no minor 3rd over a major one
  const banned = has(3) && !has(4) ? mod12(chord.root + 4) : has(4) && !has(3) ? mod12(chord.root + 3) : -1;
  let best = null;
  for (const id of CHORD_SCALE_CANDIDATES) {
    const sc = SCALES[id];
    const pcs = sc.steps.map((x) => mod12(chord.root + x));
    const set = new Set(pcs);
    if (set.has(banned)) continue;
    let ok = true;
    for (const t of tones) if (!set.has(t)) { ok = false; break; }
    if (!ok) continue;
    let score = 0;
    for (const p of pcs) score += keySet.has(p) ? 10 : near.has(p) ? 6 : -12;
    // familiar families first; symmetric scales only when nothing else holds the chord
    score -= sc.fam * 5 + (pcs.length !== 7 ? 15 : 0);
    if (!best || score > best.score) best = { id, score, root: mod12(chord.root), pcs };
  }
  if (!best) best = { id: 'chromatic', root: mod12(chord.root), pcs: [...tones] };
  return best;
}

/** The notes to show while jamming over `chord`.
 *  lens: 'chord' (chord-scale), 'key' (the key's scale), 'pent' (pentatonic inside the chord-scale), 'tones' (arpeggio). */
function jamNotes(chord, key, lens = 'chord') {
  const iv = (QUALITIES[chord.q] || QUALITIES.maj).iv.map(mod12);
  const tones = [...new Set(iv.map((i) => mod12(chord.root + i)))];
  if (lens === 'key') {
    const id = KEY_SCALE[key.mode] || 'ionian';
    return { id, root: 0, pcs: SCALES[id].steps.slice(), tones };
  }
  const cs = chordScale(chord, key);
  if (lens === 'tones') return { id: 'arpeggio', root: cs.root, pcs: tones.slice(), tones };
  if (lens === 'pent') {
    const set = new Set(cs.pcs);
    const minorish = tones.includes(mod12(chord.root + 3)) && !tones.includes(mod12(chord.root + 4));
    for (const id of minorish ? ['minPent', 'majPent'] : ['majPent', 'minPent']) {
      const pcs = SCALES[id].steps.map((x) => mod12(chord.root + x));
      if (pcs.every((p) => set.has(p))) return { id, root: cs.root, pcs, tones };
    }
    // no pentatonic fits inside the chord-scale (altered, diminished colours): play the chord tones
    return { id: 'arpeggio', root: cs.root, pcs: tones.slice(), tones };
  }
  return { ...cs, tones };
}

/** Scale tones that clash with the chord (a half step above a chord tone): the "avoid" notes. */
function avoidNotes(pcs, tones) {
  const t = new Set(tones);
  return pcs.filter((p) => !t.has(p) && t.has(mod12(p - 1)));
}

return { SHARP_NAMES, FLAT_NAMES, TONICS, MODES, QUALITIES, mod12, tonicPc, usesFlats, pcName, chordPcs, spellDegree, chordName, degreeOf, romanName, diatonicChords, borrowedChords, parseChord, STANDARD_TUNING, UKE_TUNINGS, activeGuitarTuning, activeUkeTuning, guitarGrip, ukuleleGrip, powerGrip, gripNotes, keysVoicing, bassNote, midiToHz, SCALES, KEY_SCALE, intervalName, chordScale, jamNotes, avoidNotes };
})();
__mods["genres"] = (() => {
// More of the world for the band: odd and compound metres, and the genres that live in them.
// Same notation as styles.js. Drums: X accent, x normal, o soft, g ghost. Bass roles: R root, 5 fifth,
// 8 octave, 3 third, 6 sixth, b flat seven, A approach to the next chord, g ghost. Strum: D/U, d/u soft, C chop, m mute.
// Metres in eighths (5/8, 7/8, 9/8, 11/8) count their tempo in quarter notes: 7/8 at 120 is eighths at 240.

