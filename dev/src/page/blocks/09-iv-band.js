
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

const METERS_MORE = {
  '12/8': { beats: 4, label: '12/8', unit: 'dotted quarter', qpm: 1.5 },
  '5/4': { beats: 5, label: '5/4', unit: 'quarter', groups: [3, 2] },
  '7/4': { beats: 7, label: '7/4', unit: 'quarter', groups: [4, 3] },
  '5/8': { beats: 5, label: '5/8', unit: 'eighth', scale: 0.5, groups: [3, 2] },
  '7/8': { beats: 7, label: '7/8', unit: 'eighth', scale: 0.5, groups: [2, 2, 3] },
  '9/8': { beats: 9, label: '9/8', unit: 'eighth', scale: 0.5, groups: [2, 2, 2, 3] },
  '11/8': { beats: 11, label: '11/8', unit: 'eighth', scale: 0.5, groups: [3, 3, 3, 2] },
  // added with the drum machine; their grooves are written from the grouping (meterGroove)
  '2/4': { beats: 2, label: '2/4', unit: 'quarter' },
  '6/4': { beats: 6, label: '6/4', unit: 'quarter', groups: [3, 3] },
  '8/8': { beats: 8, label: '8/8', unit: 'eighth', scale: 0.5, groups: [3, 3, 2] },
  '10/8': { beats: 10, label: '10/8', unit: 'eighth', scale: 0.5, groups: [3, 3, 2, 2] },
  '13/8': { beats: 13, label: '13/8', unit: 'eighth', scale: 0.5, groups: [3, 3, 3, 2, 2] },
  '15/8': { beats: 15, label: '15/8', unit: 'eighth', scale: 0.5, groups: [3, 3, 3, 2, 2, 2] },
};

// One groove per metre, for any style that has no pattern of its own in it.
const METER_GROOVES_MORE = {
  '12/8': {
    sub: 3,
    drums: {
      low: { K: 'x.....x.....', X: '...o.....o..', H: 'xooxooxooxoo' },
      mid: { K: 'x.....x..x..', S: '...x.....x..', H: 'xooxooxooxoo' },
      high: { K: 'x....xx..x..', S: '...X.....X.g', R: 'XooxooXooxoo' },
    },
    bass: { low: 'R.....5.....', mid: 'R..5..8..5.A', high: 'R.35.5R.35.A' },
    strum: { low: 'D...........', mid: 'D..D..D..D..', high: 'D.uD.uD.uD.u' },
  },
  '5/4': {
    sub: 4,
    drums: {
      low: { K: 'x...........x.......', X: '........o.......o...', H: 'o.o.o.o.o.o.o.o.o.o.' },
      mid: { K: 'x.....x.....x.......', S: '........x.......x...', H: 'x.o.x.o.x.o.x.o.x.o.' },
      high: { K: 'x.....x.x...x.x.....', S: '........X.......X..g', H: 'x.x.x.x.x.x.x.x.x.x.' },
    },
    bass: { low: 'R...........5.......', mid: 'R.......5...R...5...', high: 'R...R.5.R...R.5.8.5A' },
    strum: { low: 'D...........D.......', mid: 'D...D.U.D...D...D.U.', high: 'D.D.D.U.D.U.D.D.D.U.' },
  },
  '7/4': {
    sub: 4,
    drums: {
      low: { K: 'x...............x...........', X: '........o...........o.......', H: 'o.o.o.o.o.o.o.o.o.o.o.o.o.o.' },
      mid: { K: 'x.....x.........x.......x...', S: '........x...........x.......', H: 'x.o.x.o.x.o.x.o.x.o.x.o.x.o.' },
      high: { K: 'x.....x.x.......x...x...x...', S: '........X...........X.....g.', H: 'x.x.x.x.x.x.x.x.x.x.x.x.x.x.' },
    },
    bass: { low: 'R...............5...........', mid: 'R.......5.......R.......5...', high: 'R...R.5.R...5.8.R...R.5.R..A' },
    strum: { low: 'D...............D...........', mid: 'D...D.U.D...D.U.D...D.U.D.U.', high: 'D.D.D.U.D.D.D.U.D.D.D.U.D.U.' },
  },
  '5/8': {
    sub: 2,
    drums: {
      low: { K: 'x.........', X: '......o...', H: 'X.o.o.X.o.' },
      mid: { K: 'x.........', S: '......x...', H: 'X.o.o.X.o.' },
      high: { K: 'x...o.....', S: '......X..g', H: 'X.x.o.X.x.' },
    },
    bass: { low: 'R.........', mid: 'R.....5...', high: 'R.3...5.8.' },
    strum: { low: 'D.........', mid: 'D.....D...', high: 'D.U.u.D.U.' },
  },
  '7/8': {
    sub: 2,
    drums: {
      low: { K: 'x.......x.....', X: '....o.......o.', H: 'x.x.x.x.x.x.x.' },
      mid: { K: 'x.......x.....', S: '....x.......x.', H: 'x.x.x.x.x.x.x.' },
      high: { K: 'x.x.....x.x...', S: '....X.......X.', H: 'X.x.X.x.X.x.x.' },
    },
    bass: { low: 'R.......5.....', mid: 'R...5...R.....', high: 'R.R.5...R.R.5A' },
    strum: { low: 'D.......D.....', mid: 'D...D...D...U.', high: 'D.U.D.U.D.U.U.' },
  },
  '9/8': {
    sub: 2,
    drums: {
      low: { K: 'x...........x.....', X: '....o.......o.....', H: 'x.x.x.x.x.x.x.x.x.' },
      mid: { K: 'x.......x...x.....', S: '....x...........x.', H: 'x.x.x.x.x.x.x.x.x.' },
      high: { K: 'x.x.....x...x.x...', S: '....X.......X...X.', H: 'X.x.X.x.X.x.X.x.x.' },
    },
    bass: { low: 'R...........5.....', mid: 'R.......5...R.....', high: 'R...R...5...R.5.A.' },
    strum: { low: 'D...........D.....', mid: 'D...D...D...D.....', high: 'D.U.D.U.D.U.D.U.U.' },
  },
  '11/8': {
    sub: 2,
    drums: {
      low: { K: 'x...........x.........', X: '......o...........o...', H: 'x.x.x.x.x.x.x.x.x.x.x.' },
      mid: { K: 'x...........x.........', S: '......x...........x...', H: 'x.x.x.x.x.x.x.x.x.x.x.' },
      high: { K: 'x.x.........x.x.......', S: '......X...........X..g', H: 'X.x.x.X.x.x.X.x.x.X.x.' },
    },
    bass: { low: 'R...........5.........', mid: 'R.....R.....5.....R...', high: 'R...R.R...5.5...R.R.A.' },
    strum: { low: 'D...........D.........', mid: 'D.....D.....D.....D...', high: 'D.U.U.D.U.U.D.U.U.D.U.' },
  },
};

// Genres. Each names the sounds a player of that genre would reach for; presets inherit them.
const STYLES_MORE = {
  jazz: {
    name: 'Jazz Swing', desc: 'Ride and walking bass, comping piano', tempo: 150, meters: ['4/4'], sub: 3, swing: 0, genre: 'Jazz & Blues',
    drums: {
      low: { R: 'x..x.xx..x.x', P: '...x.....x..', K: 'o.....o.....' },
      mid: { R: 'x..x.xx..x.x', P: '...x.....x..', K: 'o..o..o..o..', S: '.....g.....g' },
      high: { R: 'X..x.xX..x.x', P: '...x.....x..', K: 'o..o..o..o.x', S: '..g..x..g.gX' },
    },
    bass: { low: 'R.....5.....', mid: 'R..3..5..A..', high: 'R..3..5..A..' },
    gtr: { part: 'none', voice: 'clean', on: false }, keys: { part: 'comp', voice: 'piano' },
    strum: { low: 'D....D......', mid: 'D....D...D..', high: '..D..D..D.D.' },
  },
  jazzwaltz: {
    name: 'Jazz Waltz', desc: 'Three in a bar, swung', tempo: 132, meters: ['3/4'], sub: 3, swing: 0, genre: 'Jazz & Blues',
    drums: {
      low: { R: 'x..x.xx..', P: '...x.....', K: 'o........' },
      mid: { R: 'x..x.xx..', P: '...x..x..', K: 'o........', S: '.....g...' },
      high: { R: 'X..x.xx..', P: '...x..x..', K: 'o.....o..', S: '..g..x..g' },
    },
    bass: { low: 'R........', mid: 'R..5..A..', high: 'R..3..5.A' },
    gtr: { part: 'none', voice: 'clean', on: false }, keys: { part: 'comp', voice: 'piano' },
    strum: { low: 'D........', mid: 'D.....D..', high: '...D..D..' },
  },
  gospel: {
    name: 'Gospel 12/8', desc: 'Church triplets, organ and piano', tempo: 66, meters: ['12/8'], sub: 3, swing: 0, genre: 'Soul, Funk & Gospel',
    drums: {
      low: { K: 'x.....x.....', X: '...o.....o..', H: 'xooxooxooxoo' },
      mid: { K: 'x.....x..x..', S: '...x.....x..', H: 'xooxooxooxoo', Q: '...x.....x..' },
      high: { K: 'x....xx..x.x', S: '...X.....X.g', R: 'XooxooXooxoo', Q: '...x.....x..' },
    },
    bass: { low: 'R.....5.....', mid: 'R..5..8..5.A', high: 'R.35.5R.35.A' },
    gtr: { part: 'none', voice: 'clean', on: false }, keys: { part: 'block', voice: 'o_gospel' },
    strum: { low: 'D...........', mid: 'D..D..D..D..', high: 'D.dD.dD.dD.d' },
  },
  slowblues: {
    name: 'Slow Blues 12/8', desc: 'Late-night triplet blues', tempo: 60, meters: ['12/8'], sub: 3, swing: 0, genre: 'Jazz & Blues',
    drums: {
      low: { K: 'x.....x.....', X: '...o.....o..', R: 'xooxooxooxoo' },
      mid: { K: 'x.....x..x..', S: '...x.....x..', H: 'xooxooxooxoo' },
      high: { K: 'x....xx..x..', S: '...X.....X.g', R: 'XooxooXooxoo' },
    },
    bass: { low: 'R.....5.....', mid: 'R..3..5..6.A', high: 'R.35.6b.65.A' },
    gtr: { part: 'arp', voice: 'clean' }, keys: { part: 'pad', voice: 'o_jazz' },
    strum: { low: 'D...........', mid: 'D..D..D..D..', high: 'D.uD.uD.uD.u' },
  },
  twostep: {
    name: 'Country Two-Step', desc: 'Boom-chick bass, snare on two and four', tempo: 116, meters: ['4/4', '3/4'], sub: 4, swing: 0.06, genre: 'Folk & Country',
    drums: {
      low: { K: 'x.......x.......', X: '....x.......x...', H: 'o.o.o.o.o.o.o.o.' },
      mid: { K: 'x.......x.......', S: '....x.......x...', H: 'x.o.x.o.x.o.x.o.' },
      high: { K: 'x.......x.x.....', S: '....X.......X...', H: 'x.xxx.xxx.xxx.xx' },
    },
    bass: { low: 'R.......5.......', mid: 'R...5...R...5...', high: 'R...5...R...5..A' },
    gtr: { part: 'strum', voice: 'acoustic' }, keys: { part: 'comp', voice: 'piano', on: false },
    strum: { low: 'D.......D.......', mid: 'D...D.U.D...D.U.', high: 'D.U.D.U.D.U.D.U.' },
  },
  punk: {
    name: 'Punk', desc: 'Fast eighths, power chords', tempo: 176, meters: ['4/4'], sub: 4, swing: 0, genre: 'Rock, Punk & Prog',
    drums: {
      low: { K: 'x.......x.......', S: '....x.......x...', H: 'x.x.x.x.x.x.x.x.' },
      mid: { K: 'x.x...x.x.x...x.', S: '....X.......X...', H: 'x.x.x.x.x.x.x.x.' },
      high: { K: 'x...x...x...x...', S: '..X...X...X...X.', R: 'x.x.x.x.x.x.x.x.' },
    },
    bass: { low: 'R.......R.......', mid: 'R.R.R.R.R.R.R.R.', high: 'R.R.R.R.R.R.R.R.' },
    gtr: { part: 'power', voice: 'crunch' }, keys: { part: 'none', voice: 'o_combo', on: false },
    strum: { low: 'D.......D.......', mid: 'D.D.D.D.D.D.D.D.', high: 'D.D.D.D.D.D.D.D.' },
  },
  disco: {
    name: 'Disco', desc: 'Four on the floor, octave bass, strings', tempo: 118, meters: ['4/4'], sub: 4, swing: 0, genre: 'Electronic & Dance',
    drums: {
      low: { K: 'x...x...x...x...', H: '..x...x...x...x.' },
      mid: { K: 'x...x...x...x...', S: '....x.......x...', O: '..x...x...x...x.', H: 'x...x...x...x...' },
      high: { K: 'x...x...x...x...', S: '....X.......X...', O: '..x...x...x...x.', H: 'xx.xxx.xxx.xxx.x', Q: '....x.......x...' },
    },
    bass: { low: 'R.......R.......', mid: 'R.8.R.8.R.8.R.8.', high: 'R.8.R.8.R.8.R.8A' },
    gtr: { part: 'funk', voice: 'clean' }, keys: { part: 'pad', voice: 'strings' },
    strum: { low: '....C.......C...', mid: 'm.m.C.m.m.m.C.m.', high: 'mmmmCmmmmmmmCmmm' },
  },
  house: {
    name: 'House', desc: 'Kick on every beat, offbeat bass, piano stabs', tempo: 124, meters: ['4/4'], sub: 4, swing: 0.04, swingUnit: 16, genre: 'Electronic & Dance',
    drums: {
      low: { K: 'x...x...x...x...', O: '..x...x...x...x.' },
      mid: { K: 'x...x...x...x...', L: '....x.......x...', O: '..x...x...x...x.', H: 'x.x.x.x.x.x.x.x.' },
      high: { K: 'x...x...x...x...', L: '....x.......x...', O: '..x...x...x...x.', H: 'xxxxxxxxxxxxxxxx', Y: 'x.x.x.x.x.x.x.x.' },
    },
    bass: { low: '..R...R...R...R.', mid: '..R...R...R.8.R.', high: '..R.8.R...R.8.RA' },
    gtr: { part: 'none', voice: 'clean', on: false }, keys: { part: 'comp', voice: 'piano' },
    strum: { low: 'D...............', mid: '..D...D.....D...', high: '..D..DD...D..D..' },
  },
  afrobeat: {
    name: 'Afrobeat', desc: 'Interlocking guitar, open hats, organ', tempo: 108, meters: ['4/4'], sub: 4, swing: 0.06, swingUnit: 16, genre: 'World',
    drums: {
      low: { K: 'x.....x...x.....', X: '....x.......x...', H: 'x.xx.xx.x.xx.xx.' },
      mid: { K: 'x.....x...x...x.', S: '....x..g.g..x...', H: 'x.xx.xx.x.xx.xx.', O: '.......x.......x' },
      high: { K: 'x.x...x...x...x.', S: '....X..g.g..X..g', H: 'x.xx.xx.x.xx.xx.', O: '.......x.......x', Y: 'xxxxxxxxxxxxxxxx' },
    },
    bass: { low: 'R.....5...R.....', mid: 'R..5..R...R.5.A.', high: 'R.g5..Rg.8R.5.A.' },
    gtr: { part: 'funk', voice: 'clean' }, keys: { part: 'comp', voice: 'o_combo' },
    strum: { low: '..m.C...m...C...', mid: 'm.mmC.m.m.mmC.m.', high: 'mmmmCmmmmmmmCmmm' },
  },
  samba: {
    name: 'Samba', desc: 'Surdo pulse, nylon comping', tempo: 100, meters: ['4/4'], sub: 4, swing: 0.04, swingUnit: 16, genre: 'Latin & Brazilian',
    drums: {
      low: { K: 'x.......x.......', Y: 'xoxoxoxoxoxoxoxo' },
      mid: { K: 'x..xx...x..xx...', X: 'x.xx.x.x.xx.x.x.', Y: 'xoxoxoxoxoxoxoxo' },
      high: { K: 'x..xx..xx..xx..x', S: 'x.xx.x.x.xx.x.x.', Y: 'xoxoxoxoxoxoxoxo', Q: '..x...x...x...x.' },
    },
    bass: { low: 'R.......5.......', mid: 'R..5R...5..5R...', high: 'R..5R..55..5R..A' },
    gtr: { part: 'strum', voice: 'nylon' }, keys: { part: 'none', voice: 'piano', on: false },
    strum: { low: 'D.......D.......', mid: 'D.UD.U.UD.UD.U.U', high: 'D.UD.U.UD.UD.U.U' },
  },
  salsa: {
    name: 'Salsa', desc: 'Clave, tumbao bass, piano montuno', tempo: 96, meters: ['4/4'], sub: 4, swing: 0, genre: 'Latin & Brazilian',
    drums: {
      low: { X: '..x.x...x..x..x.', B: 'x.x.x.x.x.x.x.x.' },
      mid: { X: '..x.x...x..x..x.', B: 'x.xxx.x.x.xxx.x.', K: '...x.......x....', M: '......x.......x.' },
      high: { X: '..x.x...x..x..x.', B: 'x.xxx.x.x.xxx.x.', K: '...x.......x....', M: '......xx......xx', T: '....x.......x...' },
    },
    bass: { low: '......R.....5...', mid: '......R.....5...', high: '......R...R.5..A' },
    gtr: { part: 'none', voice: 'nylon', on: false }, keys: { part: 'arp', voice: 'piano' },
    strum: { low: 'D.......D.......', mid: 'D.D..D.DD..D.D..', high: 'D.D..D.DD..D.D..' },
  },
  cumbia: {
    name: 'Cumbia', desc: 'Güiro, offbeat bell, rolling bass', tempo: 92, meters: ['4/4'], sub: 4, swing: 0, genre: 'Latin & Brazilian',
    drums: {
      low: { K: 'x.......x.......', Y: 'x.xxx.xxx.xxx.xx' },
      mid: { K: 'x.......x.......', Y: 'x.xxx.xxx.xxx.xx', B: '..x...x...x...x.', X: '....x.......x...' },
      high: { K: 'x.....x.x.....x.', Y: 'x.xxx.xxx.xxx.xx', B: '..x...x...x...x.', S: '....x.......x...' },
    },
    bass: { low: 'R.......5.......', mid: 'R.....5.R.....5.', high: 'R...5.5.R...5.5A' },
    gtr: { part: 'strum', voice: 'clean' }, keys: { part: 'comp', voice: 'o_combo' },
    strum: { low: '..D...D...D...D.', mid: '..D...D...D...D.', high: '..DU..DU..DU..DU' },
  },
  rumba: {
    name: 'Rumba Flamenca', desc: 'Palmas and nylon rumba strum', tempo: 112, meters: ['4/4'], sub: 4, swing: 0, genre: 'Latin & Brazilian',
    drums: {
      low: { L: '....x.......x...', Y: 'x.x.x.x.x.x.x.x.' },
      mid: { L: '..x.x...x.x.x...', K: 'x.....x...x.....', X: '....x.......x...' },
      high: { L: '..x.x...x.x.x...', K: 'x.....x...x.....', S: '....x.......x...', Y: 'xxxxxxxxxxxxxxxx' },
    },
    bass: { low: 'R.......5.......', mid: 'R...5.R...R.5...', high: 'R...5.R...R.5..A' },
    gtr: { part: 'strum', voice: 'nylon' }, keys: { part: 'none', voice: 'piano', on: false },
    strum: { low: 'D.......D.......', mid: 'D.DU.UD.D.DU.UD.', high: 'DUDU.UDUDUDU.UDU' },
  },
  synthwave: {
    name: 'Synthwave Outrun', desc: 'Driving 16th outrun bass, gated snare, pulse arpeggio over warm pads', tempo: 108, meters: ['4/4'], sub: 4, swing: 0, genre: 'Electronic & Dance',
    drums: {
      low: { K: 'x.......x.......', H: 'x.x.x.x.x.x.x.x.' },
      mid: { K: 'x...x...x...x...', S: '....X.......X...', H: 'x.x.x.x.x.x.x.x.' },
      high: { K: 'x...x...x...x...', S: '....X.......X...', H: 'xxxxxxxxxxxxxxxx', L: '....x.......x...' },
    },
    bass: { low: 'R.R.R.R.R.R.R.R.', mid: 'RRRRRRRRRRRRRRRR', high: 'R8R8R8R8R8R8R8R8' },
    gtr: { part: 'none', voice: 'clean', on: false }, keys: { part: 'pad', voice: 'p_warm' }, synth: { part: 'arp', voice: 'a_pulse' },
    strum: { low: 'D...............', mid: 'D.......D.......', high: 'D...D...D...D...' },
  },
  dreamwave: {
    name: 'Synthwave Dreamwave', desc: 'Spacious half-feel pads, warm round bass and shimmering glass arps', tempo: 94, meters: ['4/4'], sub: 4, swing: 0, genre: 'Electronic & Dance',
    drums: {
      low: { K: 'x...............', X: '........o.......', H: 'x...o...x...o...' },
      mid: { K: 'x.........x.....', S: '........X.......', H: 'x...o...x...o...' },
      high: { K: 'x.......x.x.....', S: '........X.......', H: 'x.o.x.o.x.o.x.o.' },
    },
    bass: { low: 'R...............', mid: 'R.........5.....', high: 'R.......5...8...' },
    gtr: { part: 'none', voice: 'clean', on: false }, keys: { part: 'pad', voice: 'p_glass' }, synth: { part: 'arp', voice: 'a_glass' },
    strum: { low: 'D...............', mid: 'D.......D.......', high: 'D.......D...U...' },
  },
  bluegrass: {
    name: 'Bluegrass String Band', desc: 'Drumless cut-time boom-chuck acoustic guitar and two-feel upright bass', tempo: 114, meters: ['4/4'], sub: 4, swing: 0, drumsOn: false, genre: 'Folk & Country',
    drums: {
      low: { X: '....o.......o...' },
      mid: { X: '....o.......o...' },
      high: { X: '....x.......x...' },
    },
    bass: { low: 'R.......5.......', mid: 'R.......5.....A.', high: 'R...3...5...6..A' },
    gtr: { part: 'strum', voice: 'acoustic' }, keys: { part: 'none', voice: 'piano', on: false },
    strum: { low: 'D...u...D...u...', mid: 'D...D.u.D...D.u.', high: 'D.u.D.u.D.u.D.u.' },
  },
  math58: {
    name: 'Math Rock 5/8', desc: 'Crisp 3+2 interlocking clean arpeggios and accented tight kit', tempo: 138, meters: ['5/8'], sub: 2, swing: 0, genre: 'Odd time',
    drums: {
      low: { K: 'x.........', X: '......o...', H: 'X.o.o.X.o.' },
      mid: { K: 'x.........', S: '......x...', H: 'X.o.o.X.o.' },
      high: { K: 'x...o.....', S: '......X..g', H: 'X.x.o.X.x.' },
    },
    bass: { low: 'R.........', mid: 'R.....5...', high: 'R.3...5.8.' },
    gtr: { part: 'arp', voice: 'clean' }, keys: { part: 'comp', voice: 'ep' },
    strum: { low: 'D.........', mid: 'D.....D...', high: 'D.U.u.D.U.' },
  },
  hiphop: {
    name: 'Boom Bap', desc: 'Swung kick and snare, dusty keys', tempo: 88, meters: ['4/4'], sub: 4, swing: 0.36, swingUnit: 16, laidBack: 5, genre: 'Electronic & Dance',
    drums: {
      low: { K: 'x......x..x.....', S: '....x.......x...', H: 'x...x...x...x...' },
      mid: { K: 'x......x..x.....', S: '....X.......X...', H: 'x.x.x.x.x.x.x.x.' },
      high: { K: 'x......x.xx...x.', S: '....X.......X..g', H: 'x.x.x.x.x.x.x.xo' },
    },
    bass: { low: 'R.........R.....', mid: 'R......R..R.....', high: 'R......R.gR...5.' },
    gtr: { part: 'none', voice: 'clean', on: false }, keys: { part: 'comp', voice: 'ep' },
    strum: { low: 'D...............', mid: 'D.....D.........', high: 'D.....D...D.....' },
  },
  trap: {
    name: 'Trap', desc: 'Half-time snare, rolling hats, 808 bass', tempo: 140, meters: ['4/4'], sub: 4, swing: 0, genre: 'Electronic & Dance',
    drums: {
      low: { K: 'x.........x.....', S: '........X.......', H: 'x.x.x.x.x.x.x.x.' },
      mid: { K: 'x......x..x.....', S: '........X.......', H: 'x.x.x.xxx.x.x.xx' },
      high: { K: 'x......x..x..x..', S: '........X.......', L: '........x.......', H: 'xxx.x.xxxxx.x.xx' },
    },
    bass: { low: 'R.........R.....', mid: 'R......R..R.....', high: 'R......R..R..R..' },
    gtr: { part: 'none', voice: 'clean', on: false }, keys: { part: 'pad', voice: 'p_dark' }, synth: { part: 'riff', voice: 'k_bell' },
    strum: { low: 'D...............', mid: 'D.......D.......', high: 'D...D...D...D...' },
  },
  ska: {
    name: 'Ska', desc: 'Offbeat skank, walking bass', tempo: 160, meters: ['4/4'], sub: 4, swing: 0, genre: 'Reggae & Caribbean',
    drums: {
      low: { K: 'x.......x.......', X: '....x.......x...', H: '..x...x...x...x.' },
      mid: { K: 'x.......x.......', S: '....x.......x...', H: '..x...x...x...x.' },
      high: { K: 'x...x...x...x...', S: '....X.......X...', H: 'x.x.x.x.x.x.x.x.', O: '..x...x...x...x.' },
    },
    bass: { low: 'R.......5.......', mid: 'R...3...5...6...', high: 'R.3.5.6.8.6.5.3.' },
    gtr: { part: 'strum', voice: 'clean' }, keys: { part: 'comp', voice: 'o_combo' },
    strum: { low: '..D.......D.....', mid: '..D...D...D...D.', high: '..D...D...D...D.' },
  },
  dembow: {
    name: 'Reggaeton', desc: 'Dembow riddim, synth bass', tempo: 95, meters: ['4/4'], sub: 4, swing: 0, genre: 'Reggae & Caribbean',
    drums: {
      low: { K: 'x...x...x...x...', S: '...x......x.....' },
      mid: { K: 'x...x...x...x...', S: '...x..x....x..x.', H: 'x.x.x.x.x.x.x.x.' },
      high: { K: 'x...x...x...x...', S: '...x..x....x..x.', H: 'xxxxxxxxxxxxxxxx', L: '...x..x....x..x.' },
    },
    bass: { low: 'R.......R.......', mid: 'R..R....R..R....', high: 'R..R..R.R..R..RA' },
    gtr: { part: 'none', voice: 'nylon', on: false }, keys: { part: 'pad', voice: 'p_air' }, synth: { part: 'riff', voice: 'k_pluck' },
    strum: { low: 'D...............', mid: 'D..D....D..D....', high: 'D..D..D.D..D..D.' },
  },
  celtic: {
    name: 'Celtic 6/8', desc: 'Jig lilt, bodhrán and strummed acoustic', tempo: 112, meters: ['6/8'], sub: 6, swing: 0, genre: 'World',
    drums: {
      low: { K: 'x.....x.....', Y: 'x.x.x.x.x.x.' },
      mid: { K: 'x.....x.....', M: 'x.ox.ox.ox.o', Y: 'x.x.x.x.x.x.' },
      high: { K: 'x...x.x.....', M: 'X.ox.oX.ox.o', T: '....x.....x.', Y: 'x.x.x.x.x.x.' },
    },
    bass: { low: 'R...........', mid: 'R.....5.....', high: 'R...5.R...5A' },
    gtr: { part: 'strum', voice: 'acoustic' }, keys: { part: 'none', voice: 'strings', on: false },
    strum: { low: 'D.....D.....', mid: 'D.uD.uD.uD.u', high: 'D.uD.uD.uD.u' },
  },
  prog: {
    name: 'Odd-time Rock', desc: 'Prog and math rock in sevens, fives and nines', tempo: 120, meters: ['7/8'], sub: 2, swing: 0, genre: 'Odd time',
    drums: {
      low: { K: 'x.......x.....', X: '....o.......o.', H: 'x.x.x.x.x.x.x.' },
      mid: { K: 'x.......x.....', S: '....x.......x.', H: 'x.x.x.x.x.x.x.' },
      high: { K: 'x.x.....x.x...', S: '....X.......X.', R: 'X.x.X.x.X.x.x.' },
    },
    bass: { low: 'R.......5.....', mid: 'R...5...R.R...', high: 'R.R.5...R.R.5A' },
    gtr: { part: 'power', voice: 'crunch' }, keys: { part: 'pad', voice: 'o_rock' },
    strum: { low: 'D.......D.....', mid: 'D...D...D...U.', high: 'D.U.D.U.D.U.U.' },
  },

  // ── heavy library v1 (1 Dec 2026): ten heavy and progressive bands. Guitar strum letters on the power and chug
  // parts: P is a palm-muted stroke, anything else rings. The bass's K follows the kick. ──
  thrash: {
    name: 'Thrash Metal', desc: 'Downpicked eighths, the skank beat, double kick when it lifts', tempo: 184, meters: ['4/4'], sub: 4, swing: 0, genre: 'Metal',
    drums: {
      low: { K: 'x.......x.x.....', S: '........X.......', H: 'x.x.x.x.x.x.x.x.' },
      mid: { K: 'x...x...x...x...', S: '..X...X...X...X.', H: 'x.x.x.x.x.x.x.x.' },
      high: { K: 'x.x.x.x.x.x.x.x.', S: '..X...X...X...X.', C: 'x...x...x...x...' },
    },
    bass: { low: 'K', mid: 'R.R.R.R.R.R.R.R.', high: 'R.R.R.R.R.R.R.R.' },
    gtr: { part: 'chug', voice: 'heavy' }, keys: { part: 'none', voice: 'strings', on: false },
    strum: { low: 'A.....P.A.P.....', mid: 'A.P.P.P.A.P.P.P.', high: 'A.PPA.PPA.PPA.PP' },
  },
  nwobhm: {
    name: 'Classic Metal Gallop', desc: 'Galloping bass and guitars, a straight beat on top', tempo: 160, meters: ['4/4'], sub: 4, swing: 0, genre: 'Metal',
    drums: {
      low: { K: 'x.......x.......', S: '....x.......x...', H: 'x.x.x.x.x.x.x.x.' },
      mid: { K: 'x.....x.x.....x.', S: '....X.......X...', H: 'x.x.x.x.x.x.x.x.' },
      high: { K: 'x.xxx.xxx.xxx.xx', S: '....X.......X...', R: 'x.x.x.x.x.x.x.x.' },
    },
    bass: { low: 'R.......R.......', mid: 'R.RRR.RRR.RRR.RR', high: 'R.RRR.RRR.RRR.RR' },
    gtr: { part: 'chug', voice: 'crunch' }, keys: { part: 'none', voice: 'strings', on: false },
    strum: { low: 'A.......A.......', mid: 'A.PPP.PPP.PPP.PP', high: 'A.PPA.PPA.PPA.PP' },
  },
  powermetal: {
    name: 'Power Metal', desc: 'Racing double kick, sixteenth-note guitars, strings behind', tempo: 168, meters: ['4/4'], sub: 4, swing: 0, genre: 'Metal',
    drums: {
      low: { K: 'x.......x.......', S: '....x.......x...', H: 'x.x.x.x.x.x.x.x.' },
      mid: { K: 'xxxxxxxxxxxxxxxx', S: '....X.......X...', R: 'x.x.x.x.x.x.x.x.' },
      high: { K: 'xxxxxxxxxxxxxxxx', S: '....X.......X...', C: 'X...x...X...x...' },
    },
    bass: { low: 'R.......R.......', mid: 'R.R.R.R.R.R.R.R.', high: 'R.R.R.R.R.R.R.R.' },
    gtr: { part: 'chug', voice: 'heavy' }, keys: { part: 'pad', voice: 'strings' },
    strum: { low: 'A.......A.......', mid: 'APPPPPPPAPPPPPPP', high: 'APPPAPPPAPPPAPPP' },
  },
  doom: {
    name: 'Doom', desc: 'Slow and enormous: ringing power chords, half-time drums', tempo: 66, meters: ['4/4'], sub: 4, swing: 0, genre: 'Metal',
    drums: {
      low: { K: 'x...............', S: '........X.......', R: 'x.......x.......' },
      mid: { K: 'x.......x.x.....', S: '........X.......', R: 'x...x...x...x...' },
      high: { K: 'x.....x.x.x.....', S: '........X.......', C: 'X...x...x...x...' },
    },
    bass: { low: 'R...............', mid: 'K', high: 'K' },
    gtr: { part: 'power', voice: 'heavy' }, keys: { part: 'pad', voice: 'o_rock', on: false },
    strum: { low: 'A...............', mid: 'A.......A.......', high: 'A.....A.A.......' },
  },
  stoner: {
    name: 'Stoner Rock', desc: 'Fuzz riffs with the sixteenths leaning back', tempo: 104, meters: ['4/4'], sub: 4, swing: 0.1, swingUnit: 16, genre: 'Rock, Punk & Prog',
    drums: {
      low: { K: 'x.........x.....', S: '....x.......x...', H: 'x.x.x.x.x.x.x.x.' },
      mid: { K: 'x..x..x...x.x...', S: '....X.......X...', H: 'x.x.x.x.x.x.x.x.' },
      high: { K: 'x..x..x...x.x..x', S: '....X.......X...', R: 'x.x.x.x.x.x.x.x.' },
    },
    bass: { low: 'K', mid: 'K', high: 'K' },
    gtr: { part: 'power', voice: 'heavy', lock: 'kick' }, keys: { part: 'pad', voice: 'o_rock', on: false },
    strum: { low: 'A.........A.....', mid: 'A..A..A...A.A...', high: 'A..A..A...A.A..A' },
  },
  death: {
    name: 'Death Metal', desc: 'Tremolo-picked riffs over double kick and blast beats', tempo: 190, meters: ['4/4'], sub: 4, swing: 0, genre: 'Metal',
    drums: {
      low: { K: 'x.xx....x.xx....', S: '........X.......', C: 'x...x...x...x...' },
      mid: { K: 'xxxxxxxxxxxxxxxx', S: '....X.......X...', R: 'x.x.x.x.x.x.x.x.' },
      high: { K: 'x.x.x.x.x.x.x.x.', S: '.x.x.x.x.x.x.x.x', R: 'x.x.x.x.x.x.x.x.' },
    },
    bass: { low: 'K', mid: 'R.R.R.R.R.R.R.R.', high: 'R.R.R.R.R.R.R.R.' },
    gtr: { part: 'chug', voice: 'heavy' }, keys: { part: 'none', voice: 'strings', on: false },
    strum: { low: 'A.PP....A.PP....', mid: 'APPPPPPPAPPPPPPP', high: 'APPPAPPPAPPPAPPP' },
  },
  blackmetal: {
    name: 'Black Metal', desc: 'Tremolo-strummed minor chords, blast beats, a cold hall', tempo: 150, meters: ['4/4'], sub: 4, swing: 0, genre: 'Metal',
    drums: {
      low: { K: 'x.......x.......', S: '....x.......x...', R: 'x.x.x.x.x.x.x.x.' },
      mid: { K: 'xxxxxxxxxxxxxxxx', S: '....X.......X...', R: 'x...x...x...x...' },
      high: { K: 'x.x.x.x.x.x.x.x.', S: '.x.x.x.x.x.x.x.x', R: 'x.x.x.x.x.x.x.x.' },
    },
    bass: { low: 'R.......R.......', mid: 'R.R.R.R.R.R.R.R.', high: 'R.R.R.R.R.R.R.R.' },
    gtr: { part: 'strum', voice: 'heavy' }, keys: { part: 'pad', voice: 'strings', on: false },
    strum: { low: 'D...D...D...D...', mid: 'DUDUDUDUDUDUDUDU', high: 'DUDUDUDUDUDUDUDU' },
  },
  djent: {
    name: 'Djent', desc: 'Syncopated low chugs locked to the kick, the hands in half-time', tempo: 120, meters: ['4/4'], sub: 4, swing: 0, genre: 'Metal',
    drums: {
      low: { K: 'x..x..x.........', S: '........X.......', H: 'x...x...x...x...' },
      mid: { K: 'x.xx..x..x.x..x.', S: '........X.......', C: 'x...x...x...x...' },
      high: { K: 'xx.x.xx.x.xx.x.x', S: '........X.......', C: 'x.x.x.x.x.x.x.x.' },
    },
    bass: { low: 'K', mid: 'K', high: 'K' },
    gtr: { part: 'chug', voice: 'heavy', lock: 'kick' }, keys: { part: 'pad', voice: 'strings', on: false },
    strum: { low: 'A..P..P.........', mid: 'P.PP..A..P.P..A.', high: 'PP.P.PA.P.PP.A.P' },
  },
  thall: {
    name: 'Thall', desc: 'Subterranean B0 downtuned chugs, dissonant pitch-bends, cavernous half-time collapse', tempo: 76, meters: ['4/4'], sub: 4, swing: 0, genre: 'Metal',
    downtune: -12, bassLo: 23, thall: true,
    drums: {
      low: { K: 'X.........x.....', S: '........X.......', C: 'X...............' },
      mid: { K: 'X..x..X.x...x.X.', S: '........X.......', H: 'X...x...X...x...', C: 'X...............' },
      high: { K: 'X.xx..X..x.X..xx', S: '........X.......', C: 'X...x...X...x...', R: '..x...x...x...x.' },
    },
    bass: { low: 'K', mid: 'K', high: 'K' },
    gtr: { part: 'chug', voice: 'heavy', lock: 'kick' }, keys: { part: 'pad', voice: 'p_dark', on: true },
    strum: { low: 'A.........P.....', mid: 'A..P..P.A...P.A.', high: 'A.PP..A..P.A..PP' },
  },
  hardcore: {
    name: 'Hardcore Punk', desc: 'The D-beat: kick on one, the and of two, the and of three', tempo: 188, meters: ['4/4'], sub: 4, swing: 0, genre: 'Rock, Punk & Prog',
    drums: {
      low: { K: 'x.........x.....', S: '........X.......', H: 'x.x.x.x.x.x.x.x.' },
      mid: { K: 'x.....x...x.....', S: '....X.......X...', O: 'x.x.x.x.x.x.x.x.' },
      high: { K: 'x.....x...x.....', S: '....X.......X...', C: 'x.x.x.x.x.x.x.x.' },
    },
    bass: { low: 'R.......R.......', mid: 'R.R.R.R.R.R.R.R.', high: 'R.R.R.R.R.R.R.R.' },
    gtr: { part: 'power', voice: 'crunch' }, keys: { part: 'none', voice: 'o_combo', on: false },
    strum: { low: 'A.......A.......', mid: 'A.A.A.A.A.A.A.A.', high: 'A.A.A.A.A.A.A.A.' },
  },
  prog70s: {
    name: 'Symphonic Prog', desc: 'Organ, string pads and a bass that plays tunes', tempo: 104, meters: ['4/4'], sub: 4, swing: 0, genre: 'Rock, Punk & Prog',
    drums: {
      low: { K: 'x.........x.....', X: '....o.......o...', H: 'x.x.x.x.x.x.x.x.' },
      mid: { K: 'x.....x.x.x.....', S: '....x.......x..g', H: 'x.x.x.x.x.x.x.x.' },
      high: { K: 'x.x...x.x.x...x.', S: '....X.......X.gg', R: 'X.x.x.x.X.x.x.x.' },
    },
    bass: { low: 'R.......5.......', mid: 'R...5...8...5.3.', high: 'R.8.5.8.R.8.5.3A' },
    gtr: { part: 'arp', voice: 'clean' }, keys: { part: 'pad', voice: 'o_rock' }, synth: { voice: 'p_strings', part: 'pad' },
    strum: { low: 'D.......D.......', mid: 'D...D.U...U.D...', high: 'D.DUD.U.D.DUD.U.' },
  },

  // ── synth styles (synth engine v1, 29 Nov 2026): each played on the machines that made it ──
  synthpop: {
    name: 'Synth-pop', desc: 'Drum machine, pulsing bass, poly synth chords and a square lead that answers', tempo: 118, meters: ['4/4'], sub: 4, swing: 0, genre: 'Pop & Indie',
    drums: {
      low: { K: 'x.......x.......', X: '....x.......x...', H: 'x.x.x.x.x.x.x.x.' },
      mid: { K: 'x.....x.x.......', S: '....x.......x...', H: 'x.x.x.x.x.x.x.x.' },
      high: { K: 'x.....x.x.x.....', S: '....X.......X...', L: '....x.......x...', H: 'xoxoxoxoxoxoxoxo', O: '..............x.' },
    },
    drumsB: { mid: { K: 'x.....x.x.....x.' }, high: { K: 'x.....x.x.x...x.', S: '....X.......X.x.' } },
    bass: { low: 'R...R...R...R...', mid: 'R.R.R.R.R.R.R.R.', high: 'R.R8R.R.R.R8R.5.' },
    gtr: { part: 'funk', voice: 'clean', on: false }, keys: { part: 'pad', voice: 'k_poly' }, synth: { part: 'answer', voice: 'l_square' },
    strum: { low: 'D.......D.......', mid: '....C.......C...', high: '..C...C...C...C.' },
  },
  italo: {
    name: 'Italo Disco', desc: 'Octave bass, four on the floor, a pulse arpeggio and a string machine', tempo: 120, meters: ['4/4'], sub: 4, swing: 0, genre: 'Electronic & Dance',
    drums: {
      low: { K: 'x...x...x...x...', H: 'x.x.x.x.x.x.x.x.' },
      mid: { K: 'x...x...x...x...', S: '....x.......x...', O: '..x...x...x...x.' },
      high: { K: 'x...x...x...x...', S: '....X.......X...', L: '....x.......x...', O: '..x...x...x...x.', H: 'x.xxx.xxx.xxx.xx', B: '...x......x..x..' },
    },
    bass: { low: 'R.8.R.8.R.8.R.8.', mid: 'R.8.R.8.R.8.R.8.', high: 'R8R8R8R8R8R8R858' },
    gtr: { part: 'none', voice: 'clean', on: false }, keys: { part: 'pad', voice: 'p_strings' }, synth: { part: 'arp', voice: 'a_pulse' },
    strum: { low: 'D...............', mid: '..D...D...D...D.', high: '..D...D...D...D.' },
  },
  citypop: {
    name: 'City Pop', desc: 'Tokyo, 1982: slap bass, FM keys, cutting guitar, a mallet line that answers', tempo: 104, meters: ['4/4'], sub: 4, swing: 0, genre: 'Pop & Indie',
    drums: {
      low: { K: 'x.....x...x.....', X: '....x.......x...', H: 'x.x.x.x.x.x.x.x.' },
      mid: { K: 'x.....x...x.....', S: '....x..g....x...', H: 'xoxoxoxoxoxoxoxo' },
      high: { K: 'x.x...x...x..x..', S: '....X..g.g..X...', H: 'xoxoxoxoxoxoxo..', O: '..............x.', Q: '....x.......x...' },
    },
    bass: { low: 'R.......R.....5.', mid: 'R..8..R.R.5..8.A', high: 'R.8g.8R.gR.58.6A' },
    gtr: { part: 'funk', voice: 'clean' }, keys: { part: 'comp', voice: 'k_fmep' }, synth: { part: 'answer', voice: 'k_mallet' },
    strum: { low: 'D.......D.......', mid: 'm.m.C.m.m.m.C.m.', high: 'mmmmCmmmmmmmCmmm' },
  },
  gfunk: {
    name: 'G-funk', desc: 'West Coast, 1993: a slow bounce, a sliding mono bass, a high sine lead that answers', tempo: 92, meters: ['4/4'], sub: 4, swing: 0.32, swingUnit: 16, laidBack: 4, genre: 'Electronic & Dance',
    drums: {
      low: { K: 'x.........x.....', L: '....x.......x...', H: 'x.x.x.x.x.x.x.x.' },
      mid: { K: 'x.....x...x.....', S: '....x.......x...', L: '....x.......x...', H: 'x.xox.xox.xox.xo' },
      high: { K: 'x.x...x...x..x..', S: '....X.......X...', L: '....x.......x...', H: 'xoxoxoxoxoxoxoxo', O: '..............x.' },
    },
    bass: { low: 'R.........R.....', mid: 'R.....R..8R..5.A', high: 'R..8..R.8R..5.bA' },
    gtr: { part: 'funk', voice: 'clean', on: false }, keys: { part: 'comp', voice: 'ep' }, synth: { part: 'answer', voice: 'l_sine' },
    strum: { low: 'D.........D.....', mid: 'D.....D...D.....', high: 'D..U..D...D..U..' },
  },
  trance: {
    name: 'Trance', desc: 'Four on the floor, a rolling offbeat bass, supersaw chords and a gated arp', tempo: 138, meters: ['4/4'], sub: 4, swing: 0, genre: 'Electronic & Dance',
    drums: {
      low: { K: 'x...x...x...x...', O: '..x...x...x...x.' },
      mid: { K: 'x...x...x...x...', L: '....x.......x...', O: '..x...x...x...x.', H: 'x.x.x.x.x.x.x.x.' },
      high: { K: 'x...x...x...x...', L: '....x.......x...', O: '..x...x...x...x.', H: 'xxxxxxxxxxxxxxxx', Q: 'x.x.x.x.x.x.x.x.' },
    },
    bass: { low: '..R...R...R...R.', mid: '.RRR.RRR.RRR.RRR', high: '.RRR.RR8.RRR.R8R' },
    gtr: { part: 'none', voice: 'clean', on: false }, keys: { part: 'pad', voice: 'k_super' }, synth: { part: 'arp', voice: 'a_trance' },
    strum: { low: 'D...............', mid: '..D...D...D...D.', high: '..D...D...D...D.' },
  },
  acid: {
    name: 'Acid House', desc: 'Chicago, 1987: a squelching bass line that slides, a drum machine and organ stabs', tempo: 124, meters: ['4/4'], sub: 4, swing: 0.06, swingUnit: 16, genre: 'Electronic & Dance',
    drums: {
      low: { K: 'x...x...x...x...', O: '..x...x...x...x.' },
      mid: { K: 'x...x...x...x...', L: '....x.......x...', O: '..x...x...x...x.', H: 'x.x.x.x.x.x.x.x.' },
      high: { K: 'x...x...x...x...', L: '....x.......x...', O: '..x...x...x...x.', H: 'xxxxxxxxxxxxxxxx', R: 'x.x.x.x.x.x.x.x.' },
    },
    bass: { low: 'R.R.R8R.R.R.R8R.', mid: 'R.R8.RbR.R8.R5bR', high: 'RR8R.bR8RRbR8.5R' },
    gtr: { part: 'none', voice: 'clean', on: false }, keys: { part: 'comp', voice: 'k_stab', on: false }, synth: { part: 'stabs', voice: 'k_stab' },
    strum: { low: 'D...............', mid: '..D...D...D...D.', high: '..D..DD...D..D..' },
  },
  chiptune: {
    name: 'Chiptune', desc: 'An 8-bit console: a square-wave lead, a pulse arpeggio, a triangle bass and noise drums', tempo: 150, meters: ['4/4', '3/4'], sub: 4, swing: 0, genre: 'Electronic & Dance',
    drums: {
      low: { K: 'x.......x.......', S: '....x.......x...', H: 'x.x.x.x.x.x.x.x.' },
      mid: { K: 'x.....x.x.......', S: '....x.......x...', H: 'x.x.x.x.x.x.x.x.' },
      high: { K: 'x.x...x.x.x.....', S: '....x.......x.x.', H: 'xxxxxxxxxxxxxxxx' },
    },
    bass: { low: 'R.......R.......', mid: 'R.R.8.R.R.R.8.R.', high: 'R8R8R8R8R8R8R858' },
    gtr: { part: 'none', voice: 'clean', on: false }, keys: { part: 'arp', voice: 'c_square' }, synth: { part: 'lead', voice: 'l_chip' },
    strum: { low: 'D...............', mid: 'D.......D.......', high: 'D...D...D...D...' },
  },
  electropop: {
    name: 'Electropop', desc: 'Modern synth pop: a sub bass, chords that pump with the kick, plucks', tempo: 120, meters: ['4/4'], sub: 4, swing: 0, genre: 'Pop & Indie',
    drums: {
      low: { K: 'x.......x.......', L: '....x.......x...', H: '..x...x...x...x.' },
      mid: { K: 'x.....x...x.....', S: '....x.......x...', L: '....x.......x...', H: 'x.x.x.x.x.x.x.x.' },
      high: { K: 'x...x...x...x...', S: '....x.......x...', L: '....X.......X...', H: 'xxxxxxxxxxxxxxxx', O: '..x...x...x...x.' },
    },
    bass: { low: 'R.......R.......', mid: 'R.....R...R.....', high: 'R..R..R...R..R..' },
    gtr: { part: 'arp', voice: 'clean', on: false }, keys: { part: 'pad', voice: 'k_future' }, synth: { part: 'arp', voice: 'k_pluck' },
    strum: { low: 'D...............', mid: 'D.....D...D.....', high: 'D..D..D...D..D..' },
  },
};

// Sounds each genre reaches for. The recorded kit suits acoustic genres; electronic genres get a drum machine.
// every acoustic style plays a recorded kit; only machine genres keep the drum machine
const KIT_MORE = {
  rock: 'rock', punk: 'rock', prog: 'rock', indie: 'rock', shuffle: 'rock',
  metal: 'punch', funk: 'tight', disco: 'tight', ska: 'tight', reggae: 'tight', afrobeat: 'tight', salsa: 'tight', cumbia: 'tight',
  motown: 'vintage', neosoul: 'vintage', hiphop: 'vintage', slowblues: 'virtuosity',
  jazz: 'jazz', jazzwaltz: 'jazz', bossa: 'jazz', folk: 'jazz',
  // band polish v1: the two kits added in quality v5. Lo-fi hip-hop on the kit recorded through one old microphone;
  // the songs that leave the drums bare (ballads, 6/8 soul, gospel, country) on Virtuosity, whose every stroke is its own
  lofi: 'lofi', ballad: 'virtuosity', sixeight: 'virtuosity', gospel: 'virtuosity', country: 'virtuosity', twostep: 'virtuosity',
  // the drum machines (synth engine v1): each machine genre on the machine that made it
  house: 'e909', synthwave: 'e80s', dreamwave: 'e80s', trap: 'e808', dembow: 'e808', synthpop: 'e80s', italo: 'e808', gfunk: 'e808', trance: 'e909', acid: 'e909',
  chiptune: 'chip', electropop: 'e909', citypop: 'tight', math58: 'tight', bluegrass: 'vintage',
  // Punch is the heavy default. Metal remains available for older saves.
  thrash: 'punch', nwobhm: 'punch', powermetal: 'punch', doom: 'punch', death: 'punch', blackmetal: 'punch', djent: 'punch', thall: 'punch',
  stoner: 'rock', hardcore: 'rock', prog70s: 'rock',
};
const BASS_MORE = { thrash: 'pick', nwobhm: 'pick', powermetal: 'pick', doom: 'pick', stoner: 'pick', death: 'pick', blackmetal: 'pick', djent: 'pick', thall: 'pick', hardcore: 'pick', prog70s: 'pick', math58: 'pick', bluegrass: 'upright', dreamwave: 'b_round', jazz: 'upright', jazzwaltz: 'upright', slowblues: 'finger', samba: 'upright', salsa: 'upright', rumba: 'upright', house: 'b_house', synthwave: 'b_outrun', trap: 'b_808', dembow: 'b_808', hiphop: 'b_sub', synthpop: 'b_pulse', italo: 'b_outrun', citypop: 'b_fm', gfunk: 'b_round', trance: 'b_round', acid: 'b_acid', chiptune: 'b_chip', electropop: 'b_sub', punk: 'pick', prog: 'pick', disco: 'finger', celtic: 'upright', cumbia: 'finger', gospel: 'finger', ska: 'finger', afrobeat: 'finger', twostep: 'finger' };

// The synth player: what each style would reach for (styles that play it by default name it themselves). [sound, part]
const SYNTH_FOR = {
  pop: ['p_air', 'pad'], ballad: ['p_strings', 'pad'], funk: ['l_saw', 'answer'], shuffle: ['l_saw', 'answer'], folk: ['p_air', 'pad'],
  rock: ['p_strings', 'pad'], metal: ['p_dark', 'pad'], indie: ['a_glass', 'arp'], sixeight: ['p_strings', 'pad'], neosoul: ['l_sine', 'answer'],
  country: ['p_air', 'pad'], motown: ['p_strings', 'pad'], reggae: ['l_square', 'answer'], bossa: ['p_air', 'pad'], lofi: ['a_bell', 'arp'],
  jazz: ['p_air', 'pad'], jazzwaltz: ['p_air', 'pad'], gospel: ['p_strings', 'pad'], slowblues: ['l_saw', 'answer'], twostep: ['p_air', 'pad'],
  punk: ['l_square', 'riff'], disco: ['k_brass', 'stabs'], house: ['k_stab', 'stabs'], afrobeat: ['k_brass', 'answer'], samba: ['p_air', 'pad'],
  salsa: ['k_brass', 'stabs'], cumbia: ['l_square', 'answer'], rumba: ['p_air', 'pad'], hiphop: ['l_sine', 'answer'], ska: ['k_brass', 'answer'],
  celtic: ['p_air', 'pad'], prog: ['l_saw', 'answer'],
  thrash: ['p_dark', 'pad'], nwobhm: ['l_saw', 'answer'], powermetal: ['p_strings', 'pad'], doom: ['p_dark', 'pad'], stoner: ['l_saw', 'answer'],
  death: ['p_dark', 'pad'], blackmetal: ['p_dark', 'pad'], djent: ['p_air', 'pad'], thall: ['p_dark', 'pad'], hardcore: ['l_square', 'riff'],
};

// Every style's family, for the preset shelf and the style picker.
const STYLE_GENRE = {
  pop: 'Pop & Indie', ballad: 'Pop & Indie', indie: 'Pop & Indie', funk: 'Soul, Funk & Gospel', shuffle: 'Jazz & Blues', folk: 'Folk & Country',
  rock: 'Rock, Punk & Prog', metal: 'Metal', sixeight: 'Soul, Funk & Gospel', neosoul: 'Soul, Funk & Gospel', country: 'Folk & Country',
  motown: 'Soul, Funk & Gospel', reggae: 'Reggae & Caribbean', bossa: 'Latin & Brazilian', lofi: 'Electronic & Dance',
};

return { METERS_MORE, METER_GROOVES_MORE, STYLES_MORE, KIT_MORE, BASS_MORE, SYNTH_FOR, STYLE_GENRE };
})();
__mods["styles"] = (() => {
const { METERS_MORE, METER_GROOVES_MORE, STYLES_MORE } = __mods["genres"];
// Style library: grooves, bass roles, guitar and keys parts.
// Patterns are strings over the bar's step grid. Velocity symbols:
//   X accent  x normal  o soft  g ghost  . rest
// Grid: `sub` steps per beat (4 = sixteenths, 3 = triplets / 6/8 eighths... see METERS).

const METERS = {
  '4/4': { beats: 4, label: '4/4', unit: 'quarter' },
  '3/4': { beats: 3, label: '3/4', unit: 'quarter' },
  '6/8': { beats: 2, label: '6/8', unit: 'dotted quarter' },
};

const VEL = { X: 118, x: 96, o: 70, g: 38 };

// Drum lanes: K kick, S snare, X side-stick, H closed hat, O open hat, P pedal hat,
// R ride, B ride bell, C crash, T tom hi, M tom mid, F floor tom, L clap, Z brush swirl.
// Each style: low / mid / high groove (selected from section energy 1–2 / 3 / 4–5).

const STYLES = {
  pop: {
    name: 'Pop Rock', desc: 'Driving eighths, big chorus', tempo: 112, meters: ['4/4'], sub: 4, swing: 0,
    drums: {
      low: { K: 'x.......x.o.....', X: '....x.......x...', H: 'o.o.o.o.o.o.o.o.' },
      mid: { K: 'x.....x.x.......', S: '....x.......x...', H: 'x.o.x.o.x.o.x.o.' },
      high: { K: 'x.....x.x.x.....', S: '....X..g....X...', O: 'x.x.x.x.x.x.x.x.', Q: '....x.......x...' },
    },
    drumsB: {
      low: { K: 'x.......x.o...o.' },
      mid: { K: 'x.....x.x.....x.', H: 'x.o.x.o.x.o.x...', O: '..............x.' },
      high: { K: 'x.....x.x.x...x.', S: '....X..g....X.g.' },
    },
    bass: { low: 'R.......R.......', mid: 'R.R.R.R.R.R.R.RA', high: 'R.R.R.R.R.R.8.RA' },
    gtr: { part: 'strum', voice: 'acoustic' }, keys: { part: 'pad', voice: 'p_warm' },
    strum: { low: 'D.......D...D.U.', mid: 'D...D.U..UD.D.U.', high: 'D.D.D.U.D.DUD.U.' },
  },
  ballad: {
    name: 'Ballad', desc: 'Slow, open, lots of room', tempo: 72, meters: ['4/4', '3/4', '6/8'], sub: 4, swing: 0,
    drums: {
      low: { K: 'x...............', X: '........o.......', H: 'o...o...o...o...' },
      mid: { K: 'x.........x.....', X: '........x.......', H: 'x.o.x.o.x.o.x.o.' },
      high: { K: 'x.........x.....', S: '........X.......', R: 'x...x...x...x...' },
    },
    bass: { low: 'R...............', mid: 'R.......5.......', high: 'R.......R...5...' },
    gtr: { part: 'arp', voice: 'nylon', on: false }, keys: { part: 'ballad', voice: 'piano' }, drumBal: { H: 0.8, O: 0.85, Q: 0.7 },
    strum: { low: 'D...............', mid: 'D.......D.......', high: 'D...D...D.U.D...' },
  },
  funk: {
    name: 'Funk', desc: 'Sixteenth pocket, ghost notes', tempo: 100, meters: ['4/4'], sub: 4, swing: 0.08,
    drums: {
      low: { K: 'x.....x...x.....', S: '....x..g.g..x..g', H: 'xoxoxoxoxoxoxoxo' },
      mid: { K: 'x.x...x...x..x..', S: '....X..g.g..X..g', H: 'xoxoxoxoxoxoxoxo' },
      high: { K: 'x.x...x...x..x..', S: '....X..g.g.gX..g', H: 'xoxoxoxXxoxoxoxo' },
    },
    bass: { low: 'R.....R...R.....', mid: 'R..g8.R...R.g.5A', high: 'R.g8..Rg8.R.g5RA' },
    gtr: { part: 'funk', voice: 'clean' }, keys: { part: 'comp', voice: 'ep' },
    strum: { low: '....C.......C...', mid: 'm.m.C.m.m.mmC.m.', high: 'mmmmCmmmmmmmCmmm' },
  },
  shuffle: {
    name: 'Blues Shuffle', desc: 'Triplet swing, boogie bass', tempo: 96, meters: ['4/4'], sub: 3, swing: 0,
    drums: {
      low: { K: 'x.....x.....', X: '...x.....x..', R: 'x.xx.xx.xx.x' },
      mid: { K: 'x.....x.....', S: '...x.....x..', H: 'x.xx.xx.xx.x' },
      high: { K: 'x..x..x..x..', S: '...X.....X..', R: 'X.xX.xX.xX.x' },
    },
    bass: { low: 'R.....5.....', mid: 'R.35.6b.65.3', high: 'R.35.6b.65.3' },
    gtr: { part: 'boogie', voice: 'crunch' }, keys: { part: 'comp', voice: 'o_jazz' },
    strum: { low: 'D.....D.....', mid: 'D..d.uD..d.u', high: 'D.uD.uD.uD.u' },
  },
  folk: {
    name: 'Folk', desc: 'Boom-chick, fingerpicked', tempo: 104, meters: ['4/4', '3/4'], sub: 4, swing: 0,
    drums: {
      low: { K: '................', Z: 'x...x...x...x...' },
      mid: { K: 'x.......x.......', X: '....x.......x...', Y: 'x.o.x.o.x.o.x.o.' },
      high: { K: 'x.......x.......', S: '....x.......x...', H: 'x.o.x.o.x.o.x.o.', Q: '....x.......x...' },
    },
    bass: { low: 'R.......5.......', mid: 'R.......5.......', high: 'R...5...R...5..A' },
    gtr: { part: 'travis', voice: 'acoustic' }, keys: { part: 'block', voice: 'piano', on: false },
    strum: { low: 'D.......D.......', mid: 'D...D.U.D...D.U.', high: 'D.D.D.U.D.DUD.U.' },
  },
  rock: {
    name: 'Hard Rock', desc: 'Power chords, wide guitars', tempo: 132, meters: ['4/4'], sub: 4, swing: 0,
    drums: {
      low: { K: 'x.......x.......', S: '....x.......x...', H: 'x.x.x.x.x.x.x.x.' },
      mid: { K: 'x.x.....x.x.....', S: '....X.......X...', H: 'x.x.x.x.x.x.x.x.' },
      high: { K: 'x.x...x.x.x...x.', S: '....X.......X...', R: 'X.x.X.x.X.x.X.x.' },
    },
    bass: { low: 'R.......R.......', mid: 'R.R.R.R.R.R.R.R.', high: 'R.R.R.R.R.R.R.R.' },
    gtr: { part: 'power', voice: 'crunch' }, keys: { part: 'pad', voice: 'o_rock', on: false },
    strum: { low: 'A...............', mid: 'PPPPAPPPPPPPAPPP', high: 'APAPAPAPAPAPAPAP' },
  },
  metal: {
    name: 'Metal', desc: 'Tight chugs, double kick', tempo: 150, meters: ['4/4'], sub: 4, swing: 0,
    drums: {
      low: { K: 'x.....x.x.......', S: '....X.......X...', H: 'x.x.x.x.x.x.x.x.' },
      mid: { K: 'xxxxxxxxxxxxxxxx', S: '....X.......X...', R: 'x...x...x...x...' },
      high: { K: 'xxxxxxxxxxxxxxxx', S: '....X.......X...', C: 'X...x...X...x...' },
    },
    bass: { low: 'K', mid: 'K', high: 'K' },
    gtr: { part: 'chug', voice: 'heavy', lock: 'kick' }, keys: { part: 'pad', voice: 'strings', on: false },
    strum: { low: 'A.....P.P.......', mid: 'PPPPAPPPPPPPAPPP', high: 'PPPPPPPPPPPPPPPP' },
  },
  indie: {
    name: 'Indie Drive', desc: 'Motorik pulse, chiming arpeggios', tempo: 124, meters: ['4/4'], sub: 4, swing: 0,
    drums: {
      low: { K: 'x...x...x...x...', H: 'o.o.o.o.o.o.o.o.' },
      mid: { K: 'x.x.x...x.x.x...', S: '....x.......x...', H: 'x.x.x.x.x.x.x.x.' },
      high: { K: 'x.x.x.x.x.x.x.x.', S: '....X.......X...', O: 'x.x.x.x.x.x.x.x.' },
    },
    bass: { low: 'R.R.R.R.R.R.R.R.', mid: 'R.R.R.R.R.R.R.R.', high: 'R.R.R.R.R.R.R.8.' },
    gtr: { part: 'arp', voice: 'clean' }, keys: { part: 'pad', voice: 'p_air' },
    strum: { low: 'D.......D.......', mid: 'D...D.U..UD.D.U.', high: 'D.DUD.DUD.DUD.DU' },
  },
  sixeight: {
    name: '6/8 Soul', desc: 'Rolling triplet ballad', tempo: 58, meters: ['6/8'], sub: 6, swing: 0,
    drums: {
      low: { K: 'x...........', X: '......o.....', H: 'o.o.o.o.o.o.' },
      mid: { K: 'x.....x.....', S: '......x.....', H: 'x.o.o.x.o.o.' },
      high: { K: 'x...x.x.....', S: '......X.....', R: 'x.x.x.x.x.x.' },
    },
    bass: { low: 'R...........', mid: 'R.....5.....', high: 'R...5.R...3A' },
    gtr: { part: 'arp', voice: 'clean' }, keys: { part: 'pad', voice: 'o_soft' }, drumBal: { H: 0.8, O: 0.85, Q: 0.7 }, cleanDrive: 0.55,
    strum: { low: 'D...........', mid: 'D.....D.....', high: 'D.u.d.D.u.d.' },
  },
  neosoul: {
    name: 'Neo-Soul', desc: 'Lazy pocket, Rhodes, extended chords', tempo: 84, meters: ['4/4'], sub: 4, swing: 0.36, swingUnit: 16, laidBack: 9,
    drums: {
      low: { K: 'x.......x.x.....', X: '....x.......x...', H: 'x.o.x.o.x.o.x.o.' },
      mid: { K: 'x.....x...x..x..', S: '....x..g....x.g.', H: 'xoxoxoxoxoxoxoxo' },
      high: { K: 'x.x...x...x..x..', S: '....X..g.g..X.g.', H: 'xoxoxoxXxoxoxoxo' },
    },
    drumsB: { mid: { K: 'x.....x...x...x.', S: '....x..g....x.gg' } },
    bass: { low: 'R.........R.....', mid: 'R.....R..gR.5..A', high: 'R..8..R.gR..5.6A' },
    gtr: { part: 'arp', voice: 'clean', on: false }, keys: { part: 'comp', voice: 'ep' }, drumBal: { H: 0.8, O: 0.85, Q: 0.7 }, cleanDrive: 0.55,
    strum: { low: 'D.........D.....', mid: 'D.....D.U.....D.', high: 'D..U..D.U..D..U.' },
  },
  country: {
    name: 'Americana', desc: 'Train beat, boom-chick bass', tempo: 112, meters: ['4/4', '3/4'], sub: 4, swing: 0.1,
    drums: {
      low: { K: 'x.......x.......', X: '....x.......x...', Y: 'x.o.x.o.x.o.x.o.' },
      mid: { K: 'x.......x.......', S: 'ggggxgggggggxggg', H: 'x...x...x...x...' },
      high: { K: 'x.......x.......', S: '....X.......X...', H: 'x.x.x.x.x.x.x.x.', Q: 'x.x.x.x.x.x.x.x.' },
    },
    bass: { low: 'R.......5.......', mid: 'R...5...R...5...', high: 'R...5...R...5.3A' },
    gtr: { part: 'strum', voice: 'acoustic' }, keys: { part: 'comp', voice: 'piano', on: false },
    strum: { low: 'D.......D...D.U.', mid: 'D...D.U.D...D.U.', high: 'D.U.D.U.D.U.D.UU' },
  },
  motown: {
    name: 'Motown Soul', desc: 'Snare on every beat, melodic bass', tempo: 118, meters: ['4/4'], sub: 4, swing: 0,
    drums: {
      low: { K: 'x.......x.......', X: '....x.......x...', H: 'x.x.x.x.x.x.x.x.' },
      mid: { K: 'x.....x.x.......', S: 'x...x...x...x...', H: 'x.x.x.x.x.x.x.x.', Q: '....x.......x...' },
      high: { K: 'x.x...x.x.x.....', S: 'X...X...X...X...', H: 'x.x.x.x.x.x.x.x.', Q: 'x.x.X.x.x.x.X.x.' },
    },
    bass: { low: 'R.......5.......', mid: 'R..5R.8.R..6.5A.', high: 'R.58R.8.R..63.A.' },
    gtr: { part: 'strum', voice: 'clean' }, keys: { part: 'pulse', voice: 'piano' }, drumBal: { H: 0.8, O: 0.85, Q: 0.7 }, cleanDrive: 0.55,
    strum: { low: '....C.......C...', mid: '....C.......C...', high: '..C.C...C.C.C...' },
  },
  reggae: {
    name: 'Reggae', desc: 'One-drop, offbeat skank', tempo: 76, meters: ['4/4'], sub: 4, swing: 0.15,
    drums: {
      low: { K: '........x.......', X: '........x.......', H: 'x.x.x.x.x.x.x.x.' },
      mid: { K: '........x.......', X: '........x.......', H: 'x.xox.xox.xox.xo' },
      high: { K: 'x...x...x...x...', S: '........x.......', H: 'x.x.x.x.x.x.x.x.' },
    },
    bass: { low: 'R.......R...5...', mid: '..R.R...R.5.6...', high: 'R.R...R.5.5.6.A.' },
    gtr: { part: 'strum', voice: 'clean' }, keys: { part: 'bubble', voice: 'o_bubble' },
    strum: { low: '....C.......C...', mid: '....C.......C...', high: '..C...C...C...C.' },
  },
  bossa: {
    name: 'Bossa Nova', desc: 'Nylon comping, cross-stick clave', tempo: 132, meters: ['4/4'], sub: 4, swing: 0,
    drums: {
      low: { K: 'o..o....o..o....', X: 'x..x..x...x..x..', Y: 'o.o.o.o.o.o.o.o.' },
      mid: { K: 'o..oo..oo..oo..o', X: 'x..x..x...x..x..', H: 'oooooooooooooooo' },
      high: { K: 'x..ox..ox..ox..o', X: 'x..x..x...x..x..', R: 'x.oxx.oxx.oxx.ox' },
    },
    bass: { low: 'R.......5.......', mid: 'R..5....R..5....', high: 'R..5R..5R..5R..5' },
    gtr: { part: 'strum', voice: 'nylon' }, keys: { part: 'comp', voice: 'piano', on: false },
    strum: { low: 'D.....U.....U...', mid: 'D..U..U...U..U..', high: 'D..U..U.D.U..U..' },
  },
  lofi: {
    name: 'Lo-fi Hip-Hop', desc: 'Dusty swung beat, jazzy keys', tempo: 78, meters: ['4/4'], sub: 4, swing: 0.42, swingUnit: 16, laidBack: 6,
    drums: {
      low: { K: 'x.........x.....', S: '....x.......x...', H: 'x.o.x.o.x.o.x.o.' },
      mid: { K: 'x.....x...x.....', S: '....x.......x...', H: 'x.xox.xox.xox.xo' },
      high: { K: 'x.....x.x.x.....', S: '....X.......X..g', H: 'xoxoxoxoxoxoxoxo' },
    },
    drumsB: { mid: { K: 'x.....x...x..x..' }, high: { K: 'x.....x.x.x..x..' } },
    bass: { low: 'R.........R.....', mid: 'R.....R...R..5..', high: 'R.....R.R.R..5.A' },
    gtr: { part: 'arp', voice: 'clean', on: false }, keys: { part: 'comp', voice: 'ep' },
    strum: { low: 'D...........D...', mid: 'D.....D...D.....', high: 'D..U..D...D..U..' },
  },
};

// Grooves for meters a style doesn't define natively (3/4 and 6/8 fallbacks).
const METER_GROOVES = {
  '3/4': {
    sub: 4,
    drums: {
      low: { K: 'x...........', X: '....o...o...', H: 'o.o.o.o.o.o.' },
      mid: { K: 'x...........', S: '....x...x...', H: 'x.o.x.o.x.o.' },
      high: { K: 'x.....x.....', S: '....X...X...', R: 'x...x...x...' },
    },
    bass: { low: 'R...........', mid: 'R.......5...', high: 'R...5...R...' },
    strum: { low: 'D...........', mid: 'D...D.U.D.U.', high: 'D.D.D.U.D.U.' },
  },
  '6/8': {
    sub: 6,
    drums: STYLES.sixeight.drums, bass: STYLES.sixeight.bass, strum: STYLES.sixeight.strum,
  },
};

// Picking patterns for arpeggios: entries are string-role indices
// b = bass (lowest chord string), 1.. = strings above the bass in grip order, '.' rest.
const ARP = {
  16: { low: 'b...2...3...4...', mid: 'b.2.3.4.5.4.3.2.', high: 'b.3.2.4.3.5.4.3.' },
  12: { low: 'b.....3.....', mid: 'b.3.4.5.4.3.', high: 'b34534b34534' },
};

// Travis picking: thumb alternates bass strings, fingers pinch the top.
const TRAVIS = { 16: 'b.5.a.4.b.5.a.4.', 12: 'b.5.a.4.b.5.' };

// Builds: crescendo into a bigger section (velocities are scaled up across the bar by the arranger).
const BUILD_FILLS = {
  16: [
    { K: 'x.......x.......', S: '........x.x.xxxx' },
    { K: 'x...x...x...x...', S: 'x.x.x.x.xxxxxxxx' },
    { K: 'x.......x.......', S: '........xxxx', T: '............xx..', F: '..............xx' },
  ],
  12: [{ K: 'x.....x.....', S: '......xxxxxx' }],
};
// Drop-downs into a quieter section: a light, short figure.
const SOFT_FILLS = {
  16: [{ K: 'x...............', S: '............o.o.' }, { K: 'x.......x.......', X: '....x.......x.x.' }],
  12: [{ K: 'x...........', S: '.........o.o' }],
};

const DRUM_FILLS = {
  16: [
    { K: 'x...............', S: '........o.x.x.X.' },
    { K: 'x.......x.......', S: '....x...X.x.....', T: '............x...', M: '.............x..', F: '..............xx' },
    { K: 'x...............', S: '........xoxo....', T: '............x.x.', F: '..............xx' },
    { K: 'x...x...x...x...', S: '....x.......xxxX' },
  ],
  12: [
    { K: 'x...........', S: '......x.x.X.' },
    { K: 'x...........', S: '......x..x..', T: '.........x..', F: '..........xx' },
  ],
};

// ── band director v1: genre fills ──
// A fill is written as steps separated by spaces, each step "." or lane+velocity pairs ("SxKx" = snare and kick).
// They are written on a sixteenth grid (g16) or a triplet grid (g12) and placed at the end of a bar; `fillPattern`
// fits one to any grid. Sizes are in beats: .5 is a pickup into the next bar, 1 a beat, 2 half a bar, 4 a whole bar.
// Sources: stock fills per style (Drummer's Bible; train beat: the snare roll's last two strokes on the floor tom with
// the kick going on; one drop: toms and laid-back hats, crashes barely used; jazz: the ride keeps time through a fill
// and a kick "bomb" sets up the one; salsa: the abanico, a short roll into a rimshot, before a new section).
const FILL_FAMILY = {
  pop: 'rock', rock: 'rock', indie: 'rock', punk: 'rock', ska: 'rock', citypop: 'rock', motown: 'rock', prog: 'rock', nwobhm: 'rock', stoner: 'rock', hardcore: 'rock', prog70s: 'rock',
  shuffle: 'shuffle', slowblues: 'shuffle', gospel: 'shuffle', sixeight: 'shuffle',
  jazz: 'jazz', jazzwaltz: 'jazz',
  funk: 'funk', neosoul: 'funk', afrobeat: 'funk', gfunk: 'funk', disco: 'funk',
  bossa: 'latin', samba: 'latin', salsa: 'latin', cumbia: 'latin', rumba: 'latin',
  reggae: 'reggae',
  country: 'country', twostep: 'country',
  metal: 'metal', thrash: 'metal', powermetal: 'metal', doom: 'metal', death: 'metal', blackmetal: 'metal', djent: 'metal', thall: 'metal',
  house: 'electronic', trance: 'electronic', acid: 'electronic', synthwave: 'electronic', synthpop: 'electronic', electropop: 'electronic', italo: 'electronic', chiptune: 'electronic', trap: 'electronic', dembow: 'electronic',
  hiphop: 'hiphop', lofi: 'hiphop',
  ballad: 'soft', folk: 'soft', celtic: 'soft',
};
/** How each family fills: its grid, which lanes keep time through a fill, whether it crashes into the one, how loud. */
const FILL_TRAITS = {
  rock: { grid: 16, keep: '', crash: true, vel: 1, kickUnder: true },
  shuffle: { grid: 12, keep: '', crash: true, vel: 0.95, kickUnder: false },
  jazz: { grid: 12, keep: 'RBP', crash: true, vel: 0.82, kickUnder: false },
  funk: { grid: 16, keep: '', crash: true, vel: 0.95, kickUnder: false },
  latin: { grid: 16, keep: 'BY', crash: true, vel: 0.85, kickUnder: false },
  reggae: { grid: 16, keep: '', crash: false, vel: 0.9, kickUnder: false },
  country: { grid: 16, keep: '', crash: true, vel: 0.92, kickUnder: true },
  metal: { grid: 16, keep: '', crash: true, vel: 1, kickUnder: false },
  electronic: { grid: 16, keep: 'K', crash: true, vel: 0.95, kickUnder: false },
  hiphop: { grid: 16, keep: '', crash: false, vel: 0.9, kickUnder: false },
  soft: { grid: 16, keep: '', crash: false, vel: 0.75, kickUnder: false },
};
const GENRE_FILLS = {
  rock: {
    16: {
      0.5: ['Sx SX', 'So Sx'],
      1: ['Sx Sx Sx SX', 'Sx Sx Tx Fx', 'Tx Tx Fx FX', 'SX . Sx Sx'],
      2: ['Sx . Sx Sx Sx Sx Sx SX', 'Sx Sx Tx Tx Mx Mx Fx FX', 'SX . Tx . Mx . FX Fx', 'So Sx Sx Sx Tx Tx Fx FX'],
      4: ['Sx . Sx . Sx Sx Sx Sx Tx Tx Tx Tx Fx Fx Fx FX', 'Sx . Sx Sx Sx . Sx Sx Tx . Tx Tx Fx Fx Fx FX'],
    },
  },
  shuffle: {
    12: {
      0.5: ['. SX', 'Sx SX'],
      1: ['Sx Sx SX', 'Sx Tx FX', 'So Sx SX', 'Sx . SX'],
      2: ['Sx . Sx Sx . SX', 'Sx Sx Sx Tx Tx FX', 'So Sx Sx Sx Sx SX', 'Sx . Tx Mx . FX'],
      4: ['Sx . Sx Sx . Sx Tx . Tx Fx . FX', 'So So So Sx Sx Sx Sx Sx Sx SX SX SX'],
    },
  },
  jazz: {
    12: {
      0.5: ['. KX', 'So Sx'],
      1: ['So Sx SX', 'Sx . KX', 'Sg So Sx'],
      2: ['Sx . Sx Sx Tx FX', 'So . Sx Kx Sx KX', 'Sx Sx Tx . Fx KX'],
      4: ['Sx . Sx . Sx Sx Tx . Tx Fx . KX', 'So Sx So Sx So Sx Sx Sx Sx Tx Fx FX'],
    },
  },
  funk: {
    16: {
      0.5: ['Sg SX', 'Ox .'],
      1: ['Sg Sx Sg SX', 'SX Kx Sg Sx', 'Sx Sg Kx SX'],
      2: ['Sg Sx Sg Sx Kx Sx Sg SX', 'SX . Sg Sx Tx Sg Fx FX', 'Sx Kx Sx Kx Sx Sx Kx SX'],
      4: ['Sg Sx Sg Sx Sg Sx Sg Sx Sx Sx Kx Sx Sx Kx Sx SX'],
    },
  },
  latin: {
    16: {
      0.5: ['So SX', 'Xo Xx'],
      1: ['So So Sx SX', 'Tx Tx Fx Fx', 'Xo Xo Xx Xx'],
      2: ['Sx . Sx Sx Tx . Fx FX', 'So So So So Sx Sx Sx SX', 'Tx Tx Mx Mx Fx Fx FX .'],
      4: ['Sx . Sx . Tx . Tx . Mx . Mx . Fx Fx Fx FX'],
    },
  },
  reggae: {
    16: {
      0.5: ['Ho Hx', 'Tx .'],
      1: ['Tx . Mx Fx', 'Ho Hx Ho Hx', 'Tx Tx Fx .'],
      2: ['. . Tx Tx Mx Mx Fx .', 'Xx . Xx . Tx Tx Fx Fx'],
      4: ['Xo . . . Xx . . . Tx . Tx . Fx . Fx .'],
    },
  },
  country: {
    16: {
      0.5: ['Sx Sx'],
      1: ['Sx Sx Fx Fx', 'Sx So Sx Sx'],
      2: ['Sx So Sx So Sx So FX FX', 'Sx Sx Sx Sx Tx Tx Fx Fx'],
      4: ['Sx So Sx So Sx So Sx So Sx Sx Sx Sx Tx Tx FX FX'],
    },
  },
  metal: {
    16: {
      0.5: ['KxSx KxSX'],
      1: ['KxSx KxSx KxTx KxFX', 'KxTx KxTx KxFx KxFX'],
      2: ['KxSx KxSx KxSx KxSx KxTx KxTx KxFx KxFX', 'KxTx KxTx KxMx KxMx KxFx KxFx KxFx KxFX'],
      4: ['KxSx KxSx KxSx KxSx KxTx KxTx KxTx KxTx KxMx KxMx KxMx KxMx KxFx KxFx KxFx KxFX'],
    },
  },
  electronic: {
    16: {
      0.5: ['Sx SX', 'Lx LX'],
      1: ['Sx Sx Sx SX', 'Lx Lx Lx LX'],
      2: ['Sx . Sx . Sx Sx Sx SX', 'Lx . Lx . Lx Lx Lx LX'],
      4: ['Sx . . . Sx . . . Sx . Sx . Sx Sx Sx SX'],
    },
  },
  hiphop: {
    16: {
      0.5: ['. SX', 'Sx .'],
      1: ['Sx . . SX', '. . Sx .'],
      2: ['. . . . Sx . . SX', 'Kx . . . . . Sx .'],
      4: ['Kx . . . . . . . Sx . . . . . Sx SX'],
    },
  },
  soft: {
    16: {
      0.5: ['Xo Xo', 'To To'],
      1: ['To To Fo Fx', 'Xo . Xo Xx'],
      2: ['Xo . Xo . To To Fo Fx', 'So So So So So Sx Sx Sx'],
      4: ['Xo . . . Xo . Xo . To . To . Fo Fo Fx Fx'],
    },
  },
};
const FILL_SIZES = [0.5, 1, 2, 4];
/** The fill family of a style (its drummer's habits). */
const fillFamily = (styleId) => FILL_FAMILY[styleId] || 'rock';
/** Parse a fill and fit it to `n` steps (`sub` steps per beat), as lanes of pattern characters. */
function fillPattern(fam, sub, beats, pick = 0) {
  const tr = FILL_TRAITS[fam] || FILL_TRAITS.rock;
  const bank = (GENRE_FILLS[fam] || GENRE_FILLS.rock)[tr.grid];
  // the largest written size that fits (a 3/4 bar takes the half-bar fill, then the groove keeps the first beat)
  const want = FILL_SIZES.filter((x) => x <= beats + 1e-9);
  const size = want.length ? want[want.length - 1] : 0.5;
  const list = bank[size] || bank[1];
  const src = list[Math.abs(pick | 0) % list.length].trim().split(/\s+/);
  const gsub = tr.grid === 12 ? 3 : 4;
  const n = Math.max(1, Math.round(size * sub));
  const lanes = {};
  src.forEach((tok, i) => {
    if (tok === '.') return;
    // time inside the fill (0..1) to the target grid; a step that lands where another already is moves on
    const at = Math.min(n - 1, Math.round((i / (size * gsub)) * n));
    for (let j = 0; j + 1 < tok.length + 1; j += 2) {
      const lane = tok[j], v = tok[j + 1];
      if (!lane || !v) continue;
      const row = (lanes[lane] = lanes[lane] || Array(n).fill('.'));
      let k = at; while (k < n - 1 && row[k] !== '.') k++;
      row[k] = v;
    }
  });
  // a rock or country drummer keeps the kick on the beats under a fill
  if (tr.kickUnder && size >= 1) { const K = (lanes.K = lanes.K || Array(n).fill('.')); for (let b = 0; b < size; b++) { const k = Math.round(b * sub); if (k < n && K[k] === '.') K[k] = 'x'; } }
  return { size, len: n, lanes: Object.fromEntries(Object.entries(lanes).map(([k, v]) => [k, v.join('')])), traits: tr };
}

const GTR_VOICES = { acoustic: 'Steel acoustic', nylon: 'Nylon', uke: 'Ukulele', baritone: 'Baritone ukulele', clean: 'Clean electric', crunch: 'Crunch electric', heavy: 'High-gain electric' };
const GTR_PARTS = { strum: 'Strum', uke_chunk: 'Ukulele chunk', uke_split: 'Formby split stroke', uke_fan: 'Triplet / fan stroke', uke_tima: 'T-I-M-A fingerpick', arp: 'Arpeggio', travis: 'Fingerpicked', finger: 'Fingerpicked (pattern)', power: 'Power chords', chug: 'Palm-muted chugs', funk: 'Funk scratch', boogie: 'Boogie riff', none: 'Off' };
const STRUM_PRESETS = {
  oldfaithful: { label: 'Old Faithful (D, D-U, U-D-U)', pat16: 'D...D.U...U.D.U.', pat12: 'D..D.U..UD.U' },
  tresillo: { label: 'Tresillo (3-3-2)', pat16: 'D.....D.....D...', pat12: 'D...D...D...' },
  quarters: { label: 'Quarter strums', pat16: 'D...D...D...D...', pat12: 'D..D..D..D..' },
  straight8: { label: 'Straight eighths', pat16: 'D.U.D.U.D.U.D.U.', pat12: 'D.UD.UD.UD.U' },
};
const STRUM_ALIAS = { island: 'oldfaithful', 'old-faithful': 'oldfaithful', old_faithful: 'oldfaithful', '3-3-2': 'tresillo', '332': 'tresillo' };
function resolveStrum(id, steps) {
  if (!id || typeof id !== 'string') return null;
  const key = id.trim().toLowerCase();
  const preset = STRUM_PRESETS[key] || STRUM_PRESETS[STRUM_ALIAS[key]];
  if (preset) return steps === 12 ? preset.pat12 : preset.pat16;
  return /^[DUduACmPX.]{4,}$/.test(id.trim()) ? id.trim() : null;
}
// ── synth catalogue (written by dev/tools/synth_catalogue.mjs.txt from the engine's presets: do not edit by hand) ──
/** Every synth preset: [name, role, 1 when it is played with two hands like a piano]. */
const SYNTHS = {
  b_round: ['Round mono bass', 'bass'],
  b_acid: ['Acid line', 'bass'],
  b_808: ['808 sub', 'bass'],
  b_fm: ['FM slap bass', 'bass'],
  b_pulse: ['Pulse bass', 'bass'],
  b_outrun: ['Outrun bass', 'bass'],
  b_reese: ['Reese bass', 'bass'],
  b_house: ['Deep house bass', 'bass'],
  b_organ: ['Organ bass', 'bass'],
  b_sub: ['Deep sub', 'bass'],
  b_chip: ['Chip bass', 'bass'],
  o_jazz: ['Tonewheel organ', 'organ'],
  o_gospel: ['Gospel organ', 'organ'],
  o_rock: ['Rock organ', 'organ'],
  o_soft: ['Soft organ', 'organ'],
  o_bubble: ['Reggae organ', 'organ'],
  o_combo: ['Combo organ', 'organ'],
  p_warm: ['Warm pad', 'pad'],
  p_strings: ['String machine', 'pad'],
  p_phase: ['Phased strings', 'pad'],
  p_air: ['Air pad', 'pad'],
  p_dark: ['Dark pad', 'pad'],
  p_glass: ['Glass pad', 'pad'],
  p_choir: ['Vocal pad', 'pad'],
  k_fmep: ['FM electric piano', 'keys', 1],
  k_bell: ['FM bell', 'keys', 1],
  k_mallet: ['FM mallets', 'keys', 1],
  k_poly: ['Poly synth', 'keys'],
  k_brass: ['Poly brass', 'brass'],
  k_stab: ['House organ stab', 'keys'],
  k_super: ['Supersaw chords', 'keys'],
  k_future: ['Future chords', 'keys'],
  k_pluck: ['Synth pluck', 'arp'],
  k_dusty: ['Dusty keys', 'keys', 1],
  l_saw: ['Saw lead', 'lead'],
  l_square: ['Square lead', 'lead'],
  l_sine: ['Sine lead', 'lead'],
  l_hoover: ['Rave hoover', 'lead'],
  l_super: ['Supersaw lead', 'lead'],
  l_chip: ['Chip lead', 'chip'],
  l_chip12: ['Chip thin lead', 'chip'],
  c_wave: ['Chip wave', 'chip'],
  c_square: ['Chip square', 'chip'],
  a_pulse: ['Pulse arp', 'arp'],
  a_trance: ['Trance pluck', 'arp'],
  a_bell: ['Bell arp', 'arp'],
  a_glass: ['Glass arp', 'arp'],
  k_clav: ['FM clavinet', 'keys', 1],
  k_rave: ['Rave stab', 'keys'],
  k_hits: ['Brass hits', 'brass'],
  p_sweep: ['Sweep pad', 'pad'],
  p_tape: ['Tape pad', 'pad'],
  l_fat: ['Fat mono lead', 'lead'],
  l_soft: ['Soft square lead', 'lead'],
  a_seq: ['Berlin sequence', 'arp'],
  c_tri: ['Chip triangle', 'chip'],
};
/** The drum machines. */
const MACHINES = {
  e808: '808 drum machine',
  e909: '909 drum machine',
  e80s: '80s drum machine',
  rbox: 'Rhythm box',
  chip: '8-bit console',
};
/** How each player's sounds are grouped in a menu. */
const VOICE_GROUPS = {
  drums: [['Recorded kits', ['drs', 'rock', 'tight', 'punch', 'metal', 'virtuosity', 'vintage', 'lofi', 'jazz']], ['Drum machines', ['e808', 'e909', 'e80s', 'rbox', 'chip']]],
  bass: [['Recorded', ['finger', 'pick', 'upright']], ['Synth bass', ['b_round', 'b_acid', 'b_808', 'b_fm', 'b_pulse', 'b_outrun', 'b_reese', 'b_house', 'b_organ', 'b_sub', 'b_chip']]],
  keys: [['Recorded', ['piano', 'moonlight', 'meta', 'ep', 'strings']], ['Organs', ['o_jazz', 'o_gospel', 'o_rock', 'o_soft', 'o_bubble', 'o_combo']], ['Synth keys', ['k_fmep', 'k_bell', 'k_mallet', 'k_dusty', 'k_clav', 'k_poly', 'k_stab', 'k_super', 'k_future', 'k_rave', 'k_brass', 'k_hits']], ['Pads', ['p_warm', 'p_strings', 'p_phase', 'p_air', 'p_dark', 'p_glass', 'p_choir', 'p_sweep', 'p_tape']], ['8-bit', ['c_wave', 'c_square']]],
  synth: [['Recorded', ['strings']], ['Leads', ['l_saw', 'l_square', 'l_sine', 'l_hoover', 'l_super', 'l_fat', 'l_soft']], ['Arps and plucks', ['k_pluck', 'a_pulse', 'a_trance', 'a_bell', 'a_glass', 'a_seq']], ['Chords and brass', ['k_fmep', 'k_bell', 'k_mallet', 'k_poly', 'k_stab', 'k_super', 'k_future', 'k_dusty', 'k_clav', 'k_rave', 'k_brass', 'k_hits']], ['Pads', ['p_warm', 'p_strings', 'p_phase', 'p_air', 'p_dark', 'p_glass', 'p_choir', 'p_sweep', 'p_tape']], ['8-bit', ['l_chip', 'l_chip12', 'c_wave', 'c_square', 'c_tri']], ['Organs', ['o_jazz', 'o_gospel', 'o_rock', 'o_soft', 'o_bubble', 'o_combo']]],
};
// ── end of synth catalogue ──
// band v2 (6 Dec 2026): synths standing in for acoustic instruments are off the menus until a recorded one passes
// Owner's ear (research/instruments.md); a song or a style that already plays one keeps it
const VOICE_HIDDEN = new Set(['k_clav', 'k_mallet', 'k_brass', 'k_hits']);
const synthsFor = (player) => Object.fromEntries(VOICE_GROUPS[player].flatMap(([, ids]) => ids).filter((id) => SYNTHS[id]).map((id) => [id, SYNTHS[id][0]]));
// recorded bass, guitar and keyboards (audio-rule v1), and the synth engine's presets (synth engine v1, 29 Nov 2026)
const BASS_VOICES = { finger: 'Finger bass', pick: 'Pick bass', upright: 'Upright', ...synthsFor('bass') };
const KEYS_VOICES = { piano: 'Grand piano', moonlight: 'Moonlight grand', meta: 'Upright piano', ep: 'Electric piano', strings: 'String section', ...synthsFor('keys') };
/** The synth player: a fifth band member for leads, answers, riffs, arpeggios, stabs and pads. */
const SYNTH_VOICES = { strings: 'String section', ...synthsFor('synth') }; // the recorded section can be the fifth player (strings v2)
const SYNTH_PARTS = { lead: 'Lead line (calls and answers)', answer: 'Answers the band', riff: 'Riff', arp: 'Arpeggio', chip: 'Fast arpeggio (8-bit)', stabs: 'Offbeat stabs', pad: 'Sustained', none: 'Off' };
/** Sounds older saves name by the old synth voices, and the presets that play them now. */
const VOICE_ALIAS = { organ: 'o_jazz', pad: 'p_warm', synth: 'b_round' };
/** A synth preset's role (bass, organ, pad, keys, brass, arp, lead, chip), or null for a recorded sound. */
const synthRole = (id) => (SYNTHS[id] ? SYNTHS[id][1] : null);
const KEYS_PARTS = { pad: 'Sustained', block: 'Block chords', ballad: 'Ballad (broken left hand)', pulse: 'Eighth-note pulse', comp: 'Rhythmic comp', arp: 'Arpeggio', bubble: 'Organ bubble (reggae)', none: 'Off' };
const KITS = { drs: 'Studio kit', rock: 'Rock room kit', tight: 'Tight kit', punch: 'Punch kit', metal: 'Metal kit', virtuosity: 'Virtuosity kit', vintage: 'Vintage kit', lofi: 'Lo-fi kit', jazz: 'Brush kit', ...MACHINES };
/** Kit ids from older saves (the electronic kit is the 808 now). */
const KIT_ALIAS = { studio: 'drs', electronic: 'e808' };
const BUSY = { '-1': 'Simpler', '0': 'As written', '1': 'Busier' };

// the wider world: odd and compound metres, and more genres (genres.js)
Object.assign(METERS, METERS_MORE);
Object.assign(METER_GROOVES, METER_GROOVES_MORE);
Object.assign(STYLES, STYLES_MORE);
// band polish v1 (1 Dec 2026): the fourth bar of each four-bar phrase. Only pop, neo-soul, lo-fi and synth-pop had a
// variation (drumsB); every other style played the same bar until a section ended, which is what makes a backing track
// sound like a loop. Each style now turns its phrase round the way its drummers do: a kick or snare pickup into the
// one, an open hat on the last "and", a comping snare and a dropped bomb in jazz, a rim pickup in a one-drop, a
// timbale or bodhrán flourish. Only the lanes that change are written; a section's last bar still takes the fill.
// The table is turns.json (3 KB), fetched when the band is first asked to play (ensureTurns), so the page's first load
// does not carry it; if it cannot be fetched the grooves play as they did.
let turnsState = 0, turnsP = null;
function ensureTurns() {
  if (!turnsP) {
    turnsState = 1;
    const got = fetch(new URL('turns.json?v=@@HASH:turns.json@@', document.baseURI).href).then((r) => (r.ok ? r.json() : {}))
      .then((T) => { for (const id in T) if (STYLES[id] && !STYLES[id].drumsB) STYLES[id].drumsB = T[id]; }).catch(() => {});
    // band moments v1: what a band may do of its own accord (moments.js: the table and Jam's director, 9 KB) comes the
    // same way; without it the band plays as written
    // (?v=2: bump it when the page asks the file for something new. Its name carries no hash, F-023, so a browser may
    // hold an older copy.)
    const mo = new Promise((res) => { if (window.IntervalMoments) return res(); const sc = document.createElement('script'); sc.src = new URL('moments.js?v=@@HASH:moments.js@@', document.baseURI).href; sc.onload = sc.onerror = res; document.head.appendChild(sc); })
      .then(() => { const M = window.IntervalMoments; if (M && M.table && M.table.pat && M.table.who) MOMENTS = M.table; }).catch(() => {});
    // bass rigs v1: each style's bass rig (bassrigs.json) comes the same way; without it the bass plays its old chain
    const br = fetch(new URL('bassrigs.json?v=@@HASH:bassrigs.json@@', document.baseURI).href).then((r) => (r.ok ? r.json() : null)).then((j) => { if (j && j.rigs && j.for) BASSRIGS = j; }).catch(() => {});
    // Optional embellishments may arrive late. The brain chooses the pitches,
    // so missing its deadline must never select a different arrangement.
    const extras = Promise.race([Promise.all([got, mo, br]), new Promise(r => setTimeout(r, 4000))]);
    const brain = new Promise(resolve => {
      if (window.IntervalBrain) return resolve();
      const sc = document.createElement('script');
      sc.src = new URL('music-brain.js?v=@@HASH:music-brain.js@@', document.baseURI).href;
      const timer = setTimeout(resolve, 15000);
      sc.onload = sc.onerror = () => { clearTimeout(timer); resolve(); };
      document.head.appendChild(sc);
    });
    turnsP = Promise.all([extras, brain]).then(() => {
      turnsState = window.IntervalBrain ? 2 : 0;
      if (!turnsState) turnsP = null;
    });
  }
  return turnsP;
}
const turnsReady = () => turnsState === 2;
let MOMENTS = null;
const moments = (set) => (set !== undefined ? (MOMENTS = set) : MOMENTS);
let BASSRIGS = null;
const bassRigs = (set) => (set !== undefined ? (BASSRIGS = set) : BASSRIGS);


return { ensureTurns, turnsReady, moments, bassRigs, FILL_FAMILY, FILL_TRAITS, GENRE_FILLS, fillFamily, fillPattern, METERS, VEL, STYLES, METER_GROOVES, ARP, TRAVIS, DRUM_FILLS, BUILD_FILLS, SOFT_FILLS, GTR_VOICES, GTR_PARTS, STRUM_PRESETS, STRUM_ALIAS, resolveStrum, BASS_VOICES, KEYS_VOICES, KEYS_PARTS, SYNTH_VOICES, SYNTH_PARTS, SYNTHS, MACHINES, VOICE_GROUPS, VOICE_HIDDEN, VOICE_ALIAS, synthRole, KITS, KIT_ALIAS, BUSY };
})();
// The chart, transport and editor agree on up to four chords per bar.
// Check the full draft before selecting a section or replacing a saved song.
function barIssue(song) {
  if (!Array.isArray(song?.sections)) return null;
  for (const [si, sec] of song.sections.entries()) {
    const bi = Array.isArray(sec?.chords)
      ? sec.chords.findIndex(cell => Array.isArray(cell) && cell.length > 4)
      : typeof sec?.roman === 'string' ? sec.roman.trim().split(/\s+/).findIndex(bar => bar.split(',').length > 4) : -1;
    if (bi >= 0) return `Section ${si + 1}, bar ${bi + 1} has more than four chords. Jam can play up to four per bar.`;
  }
  return null;
}
function checkBars(song) {
  const issue = barIssue(song);
  if (issue) throw Object.assign(new RangeError(issue), { code: 'unsupported-bar' });
}

const scoreSource = Symbol.for('interval.score.source');
__mods["arranger"] = (() => {
// The arranger (performance compiler): song + style + seed → a deterministic list of
// timed performance events for the engine, plus a timeline for the UI.
// Same input → same events → same hash. "Tight" feel adds no timing or velocity changes.

const { chordPcs, chordName, guitarGrip, ukuleleGrip, powerGrip, gripNotes, keysVoicing, bassNote, mod12, STANDARD_TUNING, activeGuitarTuning, activeUkeTuning, QUALITIES, tonicPc } = __mods["theory"];
const { STYLES, METERS, METER_GROOVES, VEL, ARP, TRAVIS, DRUM_FILLS, BUILD_FILLS, SOFT_FILLS, SYNTHS, VOICE_ALIAS, synthRole, fillFamily, fillPattern, moments, FILL_FAMILY, resolveStrum } = __mods["styles"];
const { MODES } = __mods["theory"];

// ── the synth player's lines (synth engine v1) ──
// Calls and answers are written for a four-beat bar, in beats: [onset, length]. A section keeps one motif, so its hook
// comes back; each bar fits it to its own chord.
const SYN_CALLS = [
  [[0, 0.5], [0.5, 0.5], [1, 1], [2, 1.5]], [[0, 0.75], [0.75, 0.25], [1, 0.5], [1.5, 1.5]], [[0.5, 0.5], [1, 0.5], [1.5, 0.5], [2, 2]],
  [[0, 1.5], [1.5, 0.5], [2, 2]], [[0, 0.5], [0.5, 0.5], [1, 0.5], [1.5, 0.5], [2, 1]], [[0, 0.5], [1, 0.5], [1.5, 1], [3, 0.5], [3.5, 0.5]],
];
const SYN_ANSWERS = [
  [[2, 0.5], [2.5, 0.5], [3, 1]], [[2.5, 0.5], [3, 0.5], [3.5, 0.5]], [[2, 0.25], [2.25, 0.25], [2.5, 0.5], [3, 1]],
  [[1.5, 0.5], [2, 0.5], [2.5, 0.5], [3, 0.75]], [[2, 0.75], [2.75, 0.25], [3, 1]], [[2.5, 0.25], [2.75, 0.25], [3, 0.25], [3.25, 0.75]],
];
// scale steps from the first note (the last note always lands on a chord tone)
const SYN_CONTOURS = [[0, 1, 2, 1, 0], [0, -1, -2, -1, 0], [2, 1, 0, -1, -2], [0, 2, 1, 3, 2], [0, 0, 1, -1, 0], [4, 3, 2, 1, 0], [0, 1, 0, -2, -1], [0, 2, 4, 3, 2]];
// riffs: chord-tone roles over the bar, as in the bass patterns (R root, 3 third, 5 fifth, 8 octave, b seventh, 6, 9, 4 from the scale)
const SYN_RIFF = { low: 'R.....5.....8...', mid: 'R..5..8.R..5..3.', high: 'R.58.R5.8.R.5.3.' };
// where each kind of synth sounds, and how much of a bass line slides (a mono synth glides into the next note)
const SYN_CENTER = { lead: 74, chip: 76, arp: 72, keys: 74, brass: 70, pad: 70, organ: 70, bass: 48 };
const BASS_GLIDE = { b_acid: 0.3, b_808: 0.18, b_round: 0.12, b_reese: 0.1 };
function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** A musician's timing: one slow correlated drift plus small per-note jitter. */
class Feel {
  constructor(seed, amount, driftMs, jitterMs) {
    this.rng = mulberry32(seed);
    this.amount = amount;
    this.driftMs = driftMs;
    this.jitterMs = jitterMs;
    this.drift = 0;
  }
  gauss() {
    const u = Math.max(1e-9, this.rng());
    const v = this.rng();
    return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
  }
  beat() {
    if (!this.amount) return;
    this.drift = Math.max(-1, Math.min(1, this.drift * 0.85 + this.gauss() * 0.35));
  }
  offset(pin = 1) {
    if (!this.amount) return 0;
    return ((this.drift * this.driftMs + this.gauss() * this.jitterMs) * this.amount * pin) / 1000;
  }
  vel(v) {
    if (!this.amount) return v;
    return Math.max(0.05, Math.min(1, v * (1 + this.gauss() * 0.045 * this.amount)));
  }
}

/** A song's grouping of its bar (beats per group), when it counts the bar its own way. */
const STD_GROUPS = {
  '4/4': ['2,2', '4'],
  '3/4': ['3'],
  '2/4': ['2'],
  '6/8': ['2', '3,3'],
  '12/8': ['4', '3,3,3,3'],
};
function regrouped(song) {
  const m = song.meter || '4/4';
  const def = (METERS[m] || {}).groups;
  const g = song.groups;
  if (!Array.isArray(g) || !g.length) return null;
  const beats = (METERS[m] || METERS['4/4']).beats;
  if (g.reduce((a, b) => a + b, 0) !== beats) return null;
  const sig = g.join();
  if (def && sig === def.join()) return null;
  if (STD_GROUPS[m] && STD_GROUPS[m].includes(sig)) return null;
  return g;
}
function grooveFor(song) {
  const style = STYLES[song.style] || STYLES.pop;
  const meter = song.meter || '4/4';
  const rg = regrouped(song);
  if (!rg && style.meters.includes(meter)) return { sub: style.sub, drums: style.drums, drumsB: style.drumsB, bass: style.bass, strum: style.strum, style, meter };
  const g = (!rg && METER_GROOVES[meter]) || meterGroove(meter, rg || (METERS[meter] || {}).groups);
  return { sub: g.sub, drums: g.drums, drumsB: null, bass: g.bass, strum: g.strum, style, meter };
}
/** A plain groove written from a metre's grouping: kick and backbeat alternate on the group starts,
 *  hats keep the pulse, bass and strum mark the groups. Used where no groove is written for the metre. */
const GEN_GROOVES = {};
function meterGroove(meter, groups) {
  const m = METERS[meter] || METERS['4/4'];
  const key = `${meter}|${(groups || []).join('+')}`;
  if (GEN_GROOVES[key]) return GEN_GROOVES[key];
  const beats = m.beats;
  const sub = m.unit === 'eighth' ? 2 : m.unit === 'dotted quarter' ? (beats === 2 ? 6 : 3) : 4;
  const steps = beats * sub;
  const gr = groups && groups.reduce((a, b) => a + b, 0) === beats ? groups : m.unit === 'eighth' ? [beats] : Array(beats).fill(1);
  const G = [];
  { let at = 0; for (const n of gr) { G.push({ at: at * sub, n, end: (at + n) * sub }); at += n; } }
  const blank = () => Array(steps).fill('.');
  const put = (a, i, c) => { if (i >= 0 && i < steps) a[i] = c; };
  const fill = (a, i, c) => { if (i >= 0 && i < steps && a[i] === '.') a[i] = c; };
  const half = sub % 2 === 0 && m.unit !== 'eighth' ? sub / 2 : 0;
  const isStart = (i) => G.some((g) => g.at === i);
  const drums = {}, bass = {}, strum = {};
  for (const lv of ['low', 'mid', 'high']) {
    const K = blank(), B = blank(), H = blank();
    const back = lv === 'low' ? 'o' : lv === 'high' ? 'X' : 'x';
    G.forEach((g, i) => {
      if (i % 2 === 0) { if (lv !== 'low' || i === 0) put(K, g.at, 'x'); }
      else put(B, g.at, back);
      if (lv === 'high' && g.n >= 3) fill(K, g.at + 2 * sub, 'x');
    });
    if (G.length > 1 && G.length % 2 === 1 && G[G.length - 1].n >= 3) put(B, G[G.length - 1].end - sub, back);
    if (lv === 'high') G.forEach((g, i) => { if (i % 2 === 1) fill(B, g.at - 1, 'g'); });
    for (let b = 0; b < beats; b++) {
      put(H, b * sub, lv === 'low' ? 'o' : lv === 'high' && isStart(b * sub) ? 'X' : 'x');
      if (lv !== 'low' && half) put(H, b * sub + half, 'o');
    }
    drums[lv] = { K: K.join(''), [lv === 'low' ? 'X' : 'S']: B.join(''), H: H.join('') };
    const bs = blank(), st = blank();
    G.forEach((g, i) => {
      if (lv === 'low') { if (i === 0) put(bs, g.at, 'R'); else if (i === Math.floor(G.length / 2)) put(bs, g.at, '5'); }
      else { put(bs, g.at, i % 2 === 0 ? 'R' : '5'); if (lv === 'high' && g.n >= 2) fill(bs, g.at + sub, i % 2 ? '8' : 'R'); }
      if (lv === 'low') { if (i === 0 || i === Math.floor(G.length / 2)) put(st, g.at, 'D'); }
      else put(st, g.at, 'D');
    });
    if (lv === 'high') fill(bs, steps - (half || 1), 'A');
    if (lv !== 'low') for (let b = 0; b < beats; b++) {
      const i = b * sub;
      if (half) { if (lv === 'high') fill(st, i, 'D'); fill(st, i + half, 'U'); }
      else if (!isStart(i)) fill(st, i, lv === 'high' ? 'U' : '.');
    }
    bass[lv] = bs.join(''); strum[lv] = st.join('');
  }
  return (GEN_GROOVES[key] = { sub, drums, bass, strum });
}

const LEVELS = ['low', 'mid', 'high'];
/** Pattern level for a section's energy, shifted by a player's busyness (−1 simpler … +1 busier). */
function levelFor(energy, busy = 0) {
  const i = energy <= 2 ? 0 : energy === 3 ? 1 : 2;
  return LEVELS[Math.max(0, Math.min(2, i + (busy | 0)))];
}

/** Metric accent: players lean on downbeats and ease off the in-between notes. */
// ── the hand v1 (5 Dec 2026; dev/project/research/strum-anatomy.md) ──
// How a strummed stroke is played, from 2,447 measured strokes by six players. The arranger says what (chord, pattern,
// strength); the hand says how: which strings, how fast the sweep, how loud, how early or late, when the fretting
// hand lets go. A player has a habit for each place in a pattern, drawn once and kept; what changes from bar to bar is
// slow (the bar a little louder or softer, the time drifting) or occasional (a string more or less at one end).
// Strings missed at the bass end and at the treble end, by direction (shares of strokes missing 0, 1, 2, 3):
const HAND_MISS = { D: [[0.6, 0.28, 0.09, 0.03], [0.79, 0.15, 0.06]], U: [[0.42, 0.36, 0.17, 0.05], [0.86, 0.09, 0.04, 0.01]] };
const HAND_GAP = { D: 0.0066, U: 0.0068 }; // seconds from one string to the next (each string's own channel): 23 ms down, 24 ms up across four strings or more
const HAND_BALANCE = 1.2;                 // dB: each place's own balance between the strings (measured scatter is 3 dB a string; kept as a habit, not redrawn)
const HAND_CONTRAST = 0.55;                // how much of a pattern's written loud-and-soft the hand keeps
const HAND_LIFT = 0.33;                    // a gap this long or longer and a fretted shape is let go before the next stroke
// Inside one stroke, from GuitarSet's per-string recordings (2,633 clean sweeps; each string against its own usual level):
// the first string hit is a little under, the middle of the sweep is strongest and the last string is weakest, in both
// directions (HAND_SHAPE: dB at the first, middle and last place). A quiet downstroke leans on the strings it meets
// first and a loud one follows through to the last; upstrokes lean slightly the other way (HAND_TILT: dB of first over
// last for each dB the stroke is over the player's plain downstroke). A downstroke crosses the strings evenly; an
// upstroke starts slower and ends faster (HAND_RUN: the gap's size at the start and end of the sweep).
// (The measured shapes are -0.3, +0.9, -1.1 down and -0.5, +0.8, -0.8 up around the stroke's mean; they sit 0.7 dB lower
// here so a stroke is as loud in the mix as it was when its strings fell away from the written strength.)
const HAND_SHAPE = { D: [-1.0, 0.2, -1.8], U: [-1.2, 0.1, -1.5] };
const HAND_TILT = { D: -0.45, U: 0.14 };
const HAND_RUN = { D: [1, 1], U: [1.25, 0.7] };
function handShape(dir, j, n) { const c = HAND_SHAPE[dir], x = n > 1 ? (j / (n - 1)) * (c.length - 1) : 1, i = Math.min(c.length - 2, Math.floor(x)); return c[i] + (c[i + 1] - c[i]) * (x - i); }
/** One sweep of n strings: when each is hit (seconds from the first) and how loud (dB against the stroke). `over`: the
 *  stroke's loudness against a plain downstroke, dB; `jit()`: a unit of scatter for the gaps, or nothing. */
function handSweep(dir, n, gap, over, jit) {
  const offs = [0], dbs = [], tilt = Math.max(-2.5, Math.min(2.5, HAND_TILT[dir] * over)), R = HAND_RUN[dir];
  for (let j = 0; j < n; j++) {
    dbs.push(handShape(dir, j, n) + (n > 1 ? tilt * (0.5 - j / (n - 1)) : 0));
    if (j) offs.push(offs[j - 1] + gap * (R[0] + (R[1] - R[0]) * (n > 2 ? (j - 1) / (n - 2) : 0.5)) * (1 + (jit ? 0.04 * jit() : 0)));
  }
  return { offs, dbs };
}
function handDraw(r, w) { let x = r(), i = 0; for (; i < w.length - 1; i++) { x -= w[i]; if (x < 0) break; } return i; }
function handGauss(r) { return Math.sqrt(-2 * Math.log(Math.max(1e-9, r()))) * Math.cos(2 * Math.PI * r()); }
function newHand(seed) { return { rng: mulberry32(seed), habits: {}, drift: 0, barDb: 0, bar: -1 }; }

function accent(st, sub) {
  if (st % sub === 0) return (st / sub) % 2 === 0 ? 1.05 : 1.0;
  if (sub === 4 && st % 2 === 0) return 0.92;
  return 0.85;
}

/** Repeat or cut a pattern string to `n` steps. */
function fit(p, n) {
  if (!p) return '.'.repeat(n);
  let s = p;
  while (s.length < n) s += p;
  return s.slice(0, n);
}

/** Swing warp of a position within the beat (0..1). */
/** The swing ratio (long to short) the ride plays at a tempo, measured on the Groove MIDI Dataset's swung recordings
 *  (rhythm slice 1, ADR-058): the log of the ratio falls linearly from 2.7:1 at 100 bpm to 1.5:1 at 290, held between
 *  1:1 and 3:1; comping keeps 75% of it in the log, a lead 55%. groove.js `swingRatio` is the same (groove_test). */
function swingCurve(bpm, role = 'ride') { const l0 = Math.log(2.7), l1 = Math.log(1.5), ride = Math.max(1, Math.min(3, Math.exp(l0 + ((l1 - l0) * (bpm - 100)) / 190))); return Math.exp(Math.log(ride) * (role === 'comp' ? 0.75 : role === 'lead' ? 0.55 : 1)); }
function swingWarp(x, amount, unit) {
  if (!amount) return x;
  const warp = (y, m) => (y <= 0.5 ? (y / 0.5) * m : m + ((y - 0.5) / 0.5) * (1 - m));
  if (unit === 16) {
    const half = x < 0.5 ? 0 : 0.5;
    return half + warp((x - half) * 2, 0.5 + amount / 6) / 2;
  }
  return warp(x, 0.5 + amount / 6);
}

/** Expand the song's sections into a flat list of bars with chord segments. */
/**
 * One bar of a user beat. Beat: { bars, steps, lanes: { K: { s: 'x...', len? } }, ext: { 'K:5': { c, r, n, f, e } } }
 * c = chance %, r = repeats, n = nudge (% of a step), f = 'fill' | 'nofill', e = every n-th time round.
 * Chance is decided by a seeded generator, so the same song always plays the same way.
 */
function beatBar(beat, barIndex, steps, fillBar, seed) {
  const total = (beat.bars || 1) * steps;
  const ext = beat.ext || {};
  const ownFill = Object.values(ext).some((x) => x && x.f === 'fill');
  const pat = {}, outExt = {};
  const rnd = mulberry32((seed * 977 + barIndex * 131) >>> 0);
  for (const lane in beat.lanes || {}) {
    const row = beat.lanes[lane];
    if (!row || row.mute) continue;
    const s = row.s || '';
    const len = Math.max(1, Math.min(total, row.len || total));
    let out = '';
    for (let st = 0; st < steps; st++) {
      const gs = barIndex * steps + st;
      const i = gs % len;
      let c = s[i] || '.';
      const x = ext[lane + ':' + i];
      if (c !== '.' && x) {
        if (x.f === 'fill' && !fillBar) c = '.';
        else if (x.f === 'nofill' && fillBar) c = '.';
        else if (x.e > 1 && Math.floor(gs / len) % x.e !== x.e - 1) c = '.';
        else if (x.c != null && x.c < 100 && rnd() * 100 >= x.c) c = '.';
        if (c !== '.' && (x.r > 1 || x.n || x.t > 1 || x.fl)) outExt[lane + ':' + st] = { r: x.r, n: x.n, t: x.t, fl: x.fl };
      }
      out += c;
    }
    pat[lane] = out;
  }
  return { pat, ext: outExt, ownFill: ownFill && fillBar };
}

/** A beat that starts as a copy of the style's groove at a given energy. */
function beatFromStyle(song, energy, busy = 0) {
  const g = grooveFor(song);
  const steps = METERS[song.meter || '4/4'].beats * g.sub;
  const lvl = levelFor(energy, busy);
  const lanes = {};
  for (const lane in g.drums[lvl]) lanes[lane] = { s: fit(g.drums[lvl][lane], steps) };
  return { bars: 1, steps, lanes, ext: {} };
}

function songBars(song, opts = {}) {
  checkBars(song);
  const selected = opts.only ?? (song.sections.length === 1 ? 0 : null);
  const meter = METERS[song.sections[selected]?.meter] || METERS[song.meter || '4/4'];
  const bars = [];
  let last = { root: 0, q: 'maj' };
  // An empty cell can hold the last chord of an earlier section. Resolve
  // those cells before selecting the bars that belong to this pass.
  for (const [si, sec] of song.sections.entries()) {
    if (opts.only != null && si > opts.only) break;
    if (!sec) continue;
    for (let b = 0; b < sec.bars; b++) {
      const cell = (sec.chords && sec.chords[b]) || [null];
      const segs = (Array.isArray(cell) && cell.length ? cell : [null]).map((c) => {
        const v = c || last;
        last = v;
        return v;
      });
      if (opts.only == null || si === opts.only)
        bars.push({ si, bi: b, segs, last: b === sec.bars - 1, energy: sec.energy || 3, sec });
    }
  }
  return { bars, beats: meter.beats };
}

// The stopped chart and the performance must resolve borrowed chords with
// the same neighbours. A section loop has a different last neighbour.
function soundingBars(song, opts = {}) {
  const { bars, beats } = songBars(song, opts);
  const brain = typeof window !== 'undefined' && window.IntervalBrain;
  const level = opts.spice ?? song.spice ?? (typeof window !== 'undefined' && window.IntervalBand?.prefs?.spice);
  const spice = Math.max(0, Math.min(2, Number(level) || 0));
  if (spice && bars.length && brain?.reharmonizeProgression) {
    const resolved = brain.reharmonizeProgression(bars, song.key, spice);
    for (const [i, bar] of bars.entries()) if (resolved[i]) {
      // Brain names these two extensions differently from the band. Unknown
      // qualities otherwise fall back to a major triad at playback.
      bar.segs = resolved[i].segs.map(c => c.q === 'min7' || c.q === 'min6'
        ? { ...c, q: c.q === 'min7' ? 'm7' : 'm6' } : c);
    }
  }
  return { bars, beats, spice };
}

function hash(events) {
  let h = 0x811c9dc5;
  for (const e of events) {
    const s = `${e.t.toFixed(5)}|${e.inst}|${e.k}|${e.n ?? ''}|${e.p ?? ''}|${e.s ?? ''}|${(e.v ?? 0).toFixed(3)}|${e.mute ?? ''}`;
    for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619) >>> 0;
  }
  return h.toString(16).padStart(8, '0');
}

// ── the organist (organ v2, 6 Dec 2026) ──
// What an organist does besides the notes. Drawbars: a registration for each level of the song (energy 1-2, 3, 4, 5;
// the energy-3 one is the preset's own sound), pulled at the downbeat of a section. The rotary: switched to fast a beat
// or so before the section that needs it, so the horn is up to speed on the downbeat, and back to slow on the downbeat
// of a calmer one (the rotors coast down over several seconds, the bloom players use); fast on the last held chord of a
// gospel or rock song. The expression pedal: a level per energy, a crescendo through the bar before a louder section, a
// small swell into held chords in the quiet parts. Gospel and rock moves: a palm glissando up the scale into a loud
// section, and a grace smear (the top note crushed from a semitone below) on some chord changes.
// reg: drawbar strings, padded with 0 (one string: the same at every energy); perc: bit i on for registration i (third harmonic, fast); fast: the energy
// that wants the fast rotor; smear, gliss: how often (0 to 1); hold: fast on the final chord; ex: the pedal set back
// (the bubble plays four times the notes of a skank and sits under the band, not on it).
const ORGANIST = {
  o_jazz: { reg: ['838', '888', '888', '8886'], perc: 0b1110, fast: 4, smear: 0.25 },
  o_gospel: { reg: ['0088', '888800008', '888800008', '888888888'], fast: 5, smear: 0.35, gliss: 0.7, hold: 1 },
  o_rock: { reg: ['888', '8888', '8888', '888808008'], fast: 5, smear: 0.15, gliss: 0.5, hold: 1 },
  o_soft: { reg: ['0066', '0086', '0088', '608800400'], fast: 9 },
  o_bubble: { reg: ['6088'], fast: 9, ex: -0.12 },
};
// the pedal per energy; 0.8 is each preset's calibrated level. Quiet sections sit only a little under it (Owner, 6 Dec:
// the organ "a little too low in the mix" in a few clips at the first setting, 0.62 to 0.72).
const ORG_EXPR = [0.74, 0.74, 0.8, 0.84, 0.9, 0.96];
const orgReg = (O, e) => { const i = Math.min(e <= 2 ? 0 : e - 2, O.reg.length - 1); return { bars: Array.from(O.reg[i].padEnd(9, '0'), Number), perc: O.perc >> i & 1 ? { h: 3, fast: true } : null }; };
/**
 * Arrange a song.
 * opts: { only: sectionIndex, countIn: bars, ending: bool }
 * returns { events, marks, length, secPerBeat, beatsPerBar, hash }
 */
// ── band moments v1 (3 Dec 2026; Owner: "unexpected genre specific band moments in jam and call and response:
// breakdowns, etc.") ──
// A band that only ever plays its chart sounds like a loop. Now and then a real one does something of its own, and
// what it does depends on the music: a metal band drops into a breakdown or half-time, bursts into a blast or a gallop,
// or lets one guitar play the riff alone before everyone crashes back in; a blues band plays stop-time; a funk band
// leaves the drums alone for two bars; a house track pulls the kick and builds a riser. The figures (drums, guitar
// rhythm, bass), who may play which and how often are data: the table in moments.js.
// A moment is carried by a director's bar plan (`moment: { kind, v, i }`), so Call and answer's director (partner.js)
// and Jam's own (moments.js) ask for them the same way and the arranger plays them the same way. The table and Jam's
// director are moments.js, loaded with the turns at the first play, so the page's first load carries neither.
const momentBar = (m, id) => {
  const T = m && moments() && moments().pat[m.kind]; if (!T) return null;
  const list = T[id] || T[FILL_FAMILY[id] || 'rock'] || T['*']; if (!list) return null;
  const ph = list[(m.v | 0) % list.length];
  return ph[(m.i | 0) % ph.length];
};
// Symbol keys survive a tempo-only spread but never a song save or export.
const rehearsal = Symbol('ensemble rehearsal');
const NEURAL_GM_DRUM = {
  35: 'K', 36: 'K', 37: 'X', 38: 'S', 39: 'X', 40: 'S',
  41: 'F', 42: 'H', 43: 'F', 44: 'H', 45: 'M', 46: 'O',
  47: 'M', 48: 'T', 49: 'C', 50: 'T', 51: 'R', 52: 'C',
  53: 'R', 55: 'C', 57: 'C', 59: 'R',
};
const NEURAL_GTR_OPEN = [40, 45, 50, 55, 59, 64];

function sectionRunsFromMarks(song, arr) {
  const marks = Array.isArray(arr?.marks) ? arr.marks : [];
  if (!marks.length) return [];
  const byBar = new Map();
  for (const m of marks) {
    const bi = m.bar ?? 0;
    if (!byBar.has(bi)) byBar.set(bi, m);
  }
  const barKeys = [...byBar.keys()].sort((a, b) => a - b);
  const runs = [];
  for (let i = 0; i < barKeys.length; i++) {
    const m = byBar.get(barKeys[i]);
    const si = m.si ?? 0;
    const sec = song?.sections?.[si];
    const meterId = sec?.meter && METERS[sec.meter] ? sec.meter : (song?.meter || '4/4');
    const meter = METERS[meterId] || METERS['4/4'];
    const tempo = Number.isFinite(sec?.tempo) ? sec.tempo : (song?.tempo || 100);
    const estSpb = (60 / tempo) * (meter.scale || 1);
    const estBarSec = meter.beats * estSpb;
    const bStart = m.t ?? 0;
    const nextM = i + 1 < barKeys.length ? byBar.get(barKeys[i + 1]) : null;
    const bEnd = nextM ? Math.max(bStart + 0.05, nextM.t ?? (bStart + estBarSec)) : (bStart + estBarSec);
    const barSpb = (bEnd - bStart) / Math.max(1, meter.beats);
    const last = runs[runs.length - 1];
    if (last && last.si === si && (m.bi == null || m.bi > last.lastBi)) {
      last.end = bEnd;
      last.lastBarStart = bStart;
      last.lastBarEnd = bEnd;
      last.lastBi = m.bi ?? (last.lastBi + 1);
      last.lastBarSpb = barSpb;
      last.lastChord = m.chord || last.lastChord;
    } else {
      runs.push({
        si,
        sec,
        start: bStart,
        end: bEnd,
        spb: barSpb,
        beats: meter.beats,
        lastBarStart: bStart,
        lastBarEnd: bEnd,
        lastBi: m.bi ?? 0,
        lastBarSpb: barSpb,
        firstChord: m.chord || { root: 0, q: 'maj' },
        lastChord: m.chord || { root: 0, q: 'maj' },
      });
    }
  }
  return runs;
}

function applyNeuralOverlays(song, opts, arr) {
  const sections = song?.sections;
  if (!Array.isArray(sections) || !sections.some((s) => s?.neural?.notes?.length)) return arr;
  const runs = sectionRunsFromMarks(song, arr);
  if (!runs.length) return arr;
  const band = song.band || {};
  let events = arr.events.slice();
  let changed = false;

  for (const run of runs) {
    const neural = run.sec?.neural;
    if (!neural || !Array.isArray(neural.notes) || !neural.notes.length) continue;
    const parts = new Set(Array.isArray(neural.parts) && neural.parts.length ? neural.parts : ['keys']);
    const secStart = run.start;
    const secEnd = run.end;
    const spb = run.spb;
    const replacedMatch = (inst) => parts.has(inst === 'gtr2' ? 'gtr' : inst);

    events = events.filter((ev) => {
      if (!replacedMatch(ev.inst)) return true;
      if (ev.t >= secStart - 0.01 && ev.t < secEnd - 0.01) {
        // Keep early off/damp events for notes triggered before this section, clamped cleanly at secStart
        if ((ev.k === 'off' || ev.k === 'damp') && ev.t0 != null && ev.t0 < secStart - 0.01) {
          ev.t = Math.max(ev.t0 + 0.02, secStart - 0.004);
          return true;
        }
        return false;
      }
      return true;
    });

    const stringBusyUntil = [0, 0, 0, 0, 0, 0];
    for (const n of neural.notes) {
      const track = n.is_drum ? 'drums' : (n.track || 'keys');
      if (!parts.has(track)) continue;
      if (band[track] && band[track].on === false) continue;
      if (run.sec?.mute?.[track]) continue;
      const t = secStart + (Number(n.start_beat) || 0) * spb;
      if (!Number.isFinite(t) || t < secStart - 0.005 || t >= secEnd - 0.02) continue;
      const durSec = Math.max(0.05, (Number(n.dur_beats) || 0.25) * spb);
      const endT = Math.min(secEnd - 0.004, t + durSec);
      const v = Math.max(0.25, Math.min(0.98, Number(n.vel) || 0.78));
      const midi = Math.max(0, Math.min(127, Number(n.midi) | 0));

      if (track === 'drums') {
        events.push({ inst: 'drums', k: 'hit', p: NEURAL_GM_DRUM[midi] || 'H', t, v: Math.min(0.95, v * 0.92) });
      } else if (track === 'gtr') {
        let bestS = 0, bestScore = Infinity;
        for (let s = 0; s < 6; s++) {
          const busyPenalty = stringBusyUntil[s] > t ? 100 : 0;
          const score = busyPenalty + Math.abs(midi - (NEURAL_GTR_OPEN[s] + 5));
          if (score < bestScore) { bestScore = score; bestS = s; }
        }
        stringBusyUntil[bestS] = endT;
        events.push({ inst: 'gtr', k: 'pluck', s: bestS, n: midi, t, v, mute: 0.02 });
        events.push({ inst: 'gtr', k: 'damp', s: bestS, t: endT, fast: false, relMs: 85 });
      } else {
        events.push({ inst: track, k: 'on', n: midi, t, v });
        events.push({ inst: track, k: 'off', n: midi, t: endT, t0: t });
      }
      changed = true;
    }
  }

  if (!changed) return arr;
  const rank = (e) => (e.k === 'off' || e.k === 'damp' ? 0 : 1);
  events.sort((a, b) => a.t - b.t || rank(a) - rank(b));
  return { ...arr, events, hash: hash(events) };
}

function applyFormTransitions(song, opts, arr) {
  const sections = song?.sections;
  if (!Array.isArray(sections) || !sections.some((s) => s?.transition && s.transition !== 'auto')) return arr;
  const runs = sectionRunsFromMarks(song, arr);
  if (!runs.length) return arr;
  const band = song.band || {};
  let events = arr.events.slice();
  let changed = false;

  for (let ri = 0; ri < runs.length; ri++) {
    const run = runs[ri];
    const trans = run.sec?.transition;
    if (!trans || trans === 'auto') continue;
    const hasNext = ri + 1 < runs.length;
    const barStart = run.lastBarStart;
    const barEnd = run.lastBarEnd;
    const spb = run.lastBarSpb;
    const mute = run.sec?.mute || {};
    const drumsOk = band.drums?.on !== false && !mute.drums;
    const bassOk = band.bass?.on !== false && !mute.bass;

    if (trans === 'none') {
      const cutFrom = Math.max(barStart, barEnd - spb * 1.5);
      events = events.filter((ev) => !(ev.inst === 'drums' && ev.t >= cutFrom && ev.t < barEnd - 0.02 && (ev.p === 'T' || ev.p === 'M' || ev.p === 'F' || ev.p === 'C')));
      changed = true;
    } else if (trans === 'break') {
      const cutT = barStart + Math.min(spb * 1.08, (barEnd - barStart) * 0.45);
      const nextEvs = [];
      for (const ev of events) {
        if (ev.inst !== 'click' && ev.t >= cutT && ev.t < barEnd - 0.015) {
          if ((ev.k === 'off' || ev.k === 'damp') && (ev.t0 == null || ev.t0 < cutT)) {
            nextEvs.push({ ...ev, t: cutT });
          }
          continue;
        }
        nextEvs.push(ev);
      }
      events = nextEvs;
      for (const lane of ['gtr', 'gtr2']) events.push({ inst: lane, k: 'damp', s: -1, t: cutT, fast: true });
      events.push({ inst: 'bass', k: 'off', n: -1, t: cutT });
      events.push({ inst: 'keys', k: 'off', n: -1, t: cutT });
      events.push({ inst: 'synth', k: 'off', n: -1, t: cutT });
      if (drumsOk) {
        events.push({ inst: 'drums', k: 'hit', p: 'C', t: barStart, v: 0.90 });
        if (hasNext) {
          events.push({ inst: 'drums', k: 'hit', p: 'C', t: barEnd, v: 0.94 });
          events.push({ inst: 'drums', k: 'hit', p: 'K', t: barEnd, v: 0.95 });
        }
      }
      changed = true;
    } else if (trans === 'push') {
      const fillStart = Math.max(barStart, barEnd - spb);
      if (drumsOk) {
        events = events.filter((ev) => !(ev.inst === 'drums' && ev.t >= fillStart + spb * 0.4 && ev.t < barEnd - 0.015));
        events.push({ inst: 'drums', k: 'hit', p: 'S', t: barEnd - spb * 0.5, v: 0.86 });
        events.push({ inst: 'drums', k: 'hit', p: 'T', t: barEnd - spb * 0.25, v: 0.90 });
        if (hasNext) {
          events.push({ inst: 'drums', k: 'hit', p: 'C', t: barEnd, v: 0.92 });
          events.push({ inst: 'drums', k: 'hit', p: 'K', t: barEnd, v: 0.94 });
        }
      }
      if (bassOk) {
        const nextChord = hasNext ? runs[ri + 1].firstChord : run.firstChord;
        const keyCtx = song.key || { tonic: 0, mode: 'major' };
        const targetPc = mod12(tonicPc(keyCtx) + ((nextChord?.bass ?? nextChord?.root) || 0));
        const leadMidi = bassNote(mod12(targetPc - 1), 40);
        const tPush = barEnd - spb * 0.5;
        events.push({ inst: 'bass', k: 'on', n: leadMidi, t: tPush, v: 0.84, art: 'pluck' });
        events.push({ inst: 'bass', k: 'off', n: leadMidi, t: Math.max(tPush + 0.05, barEnd - 0.01), t0: tPush });
      }
      changed = true;
    } else if (trans === 'fill') {
      const fillStart = Math.max(barStart, barEnd - spb);
      if (drumsOk) {
        events = events.filter((ev) => !(ev.inst === 'drums' && ev.t >= fillStart && ev.t < barEnd - 0.015));
        const seq = [['S', 0, 0.80], ['T', 0.25, 0.84], ['M', 0.5, 0.88], ['F', 0.75, 0.94]];
        for (const [p, frac, v] of seq) {
          const tf = fillStart + frac * spb;
          if (tf < barEnd - 0.01) events.push({ inst: 'drums', k: 'hit', p, t: tf, v });
        }
        if (hasNext) {
          events.push({ inst: 'drums', k: 'hit', p: 'C', t: barEnd, v: 0.95 });
          events.push({ inst: 'drums', k: 'hit', p: 'K', t: barEnd, v: 0.95 });
        }
      }
      changed = true;
    }
  }

  if (!changed) return arr;
  const rank = (e) => (e.k === 'off' || e.k === 'damp' ? 0 : 1);
  events.sort((a, b) => a.t - b.t || rank(a) - rank(b));
  return { ...arr, events, hash: hash(events) };
}

// One choice for the picker, the banks to load and the sounding chart.
function guitarStudy(song) {
  const funk = song?.trackV2Id==='v2:funk-pocket' && song.style==='funk' && song.meter==='4/4';
  const slow = song?.trackV2Id==='v2:blues-slow-128' && song.style==='slowblues' && song.meter==='12/8';
  if (!funk && !slow) return null;
  const g = song.band?.gtr;
  return { funk, slow, lead: !!(g?.on && g.vol && g.voice==='clean' && !g.pack) };
}

const scoreBar = Symbol.for('interval.score.bar');
const scoreHands = Symbol.for('interval.score.hands');

// On a sustained change, the organ gets the opening of the bar and
// the guitar gets the answer. The drum triplets continue underneath.
const organAnswers = ['.....23.2...', '......3.2.b.', '....b23.....', '.....2..3...'];
function maybeVocabV2(song, opts, arr) {
  if (opts._v2Inner) return arr;
  let cur = arr;
  const mode = opts.engine || (typeof window !== 'undefined' && window.IntervalBand?.prefs?.engine) || 'v2';
  if (mode === 'v2') {
    const v2 = typeof globalThis !== 'undefined' ? globalThis.IntervalBandV2 : null;
    if (v2 && typeof v2.arrange === 'function') {
      try {
        const req = song && song[rehearsal];
        const idiom = STYLES[song.style] || STYLES.pop;
        const styleParts = { gtr: idiom.gtr.part, keys: idiom.keys.part };
        const next = v2.arrange(song, { ...opts, styleParts, rehearsalForeground: req?.foreground }, arr);
        if (next && Array.isArray(next.events)) cur = next;
      } catch (e) {
        try { console.warn('[interval] band-v2 fallback:', e && e.message); } catch (_) {}
      }
    }
  }
  cur = applyNeuralOverlays(song, opts, cur);
  cur = applyFormTransitions(song, opts, cur);
  return cur;
}
function forSection(song, sec) {
  return {
    ...song,
    tempo: Number.isFinite(sec?.tempo) ? sec.tempo : song.tempo,
    meter: sec?.meter && METERS[sec.meter] ? sec.meter : song.meter,
    key: sec?.key && (sec.key.tonic != null || sec.key.mode) ? { ...song.key, ...sec.key } : song.key,
  };
}
function countClicks(song, count, beats, spb, push) {
  const groupStarts = new Set([0]);
  let at = 0;
  for (const n of regrouped(song) || METERS[song.meter || '4/4']?.groups || []) {
    groupStarts.add(at); at += n;
  }
  for (let b = 0; b < count; b++) for (let i = 0; i < beats; i++)
    push({ t: b * (beats * spb) + i * spb, inst: 'click', k: 'tick', accent: groupStarts.has(i), v: i === 0 ? 0.9 : groupStarts.has(i) ? 0.8 : 0.7 });
}

// The band chooses the bass register, grips, fills and replies in the
// context of the full song. Select their performance after those choices.
function excerpt(song, opts) {
  const source = song[scoreSource], si = opts.only ?? 0;
  const sections = opts.only == null ? song.sections : [song.sections[si]];
  const at = source === true ? { si, bi: 0 } : sections[0].origin;
  const full = { ...song, [scoreSource]: null };
  if (source !== true) {
    if (!at || source.signature && source.signature !== JSON.stringify([song.key, song.meter, song.sections])) return null;
    const ratio = source.ratio ?? 1;
    full.sections = source.sections.map(s => s.tempo ? { ...s, tempo: s.tempo * ratio } : s);
    if (song.sections.length === 1) {
      const sec = song.sections[0];
      if (sec.key) full.key = source.key;
      if (sec.meter) full.meter = source.meter;
      if (sec.tempo) full.tempo = source.tempo * ratio;
    }
  }
  const score = arrange(full, { ...opts, only: null, entry: null, countIn: 0, chorus: 0, barOffset: 0 });
  const begin = score.marks.find(m => m.si === at.si && m.bi === at.bi);
  if (!begin) return null;
  const bars = sections.reduce((n, sec) => n + sec.bars, 0);
  const first = begin.bar, last = first + bars;
  const start = begin.t, end = score.marks.find(m => m.bar === last)?.t ?? score.length;
  const beatsPerBar = begin.beatsPerBar ?? score.beatsPerBar, secPerBeat = begin.secPerBeat ?? score.secPerBeat;
  const barSec = beatsPerBar * secPerBeat, countIn = (opts.countIn || 0) * barSec;
  const length = countIn + (end - start);
  const inside = b => b >= first && b < last;
  const marks = score.marks.filter(m => inside(m.bar)).map(m => ({
    ...m, t: countIn + (m.t - start), bar: m.bar - first, si: si + m.si - at.si,
    bi: m.si === at.si ? m.bi - at.bi : m.bi,
  }));
  const events = [], attacks = new Map(), controls = new Map();
  const owns = e => e[scoreBar] == null ? e.t >= start && e.t < end : inside(e[scoreBar]);
  const time = t => Math.min(length, Math.max(countIn, countIn + (t - start)));
  const put = (e, t0) => events.push({ ...e, t: time(e.t), ...(t0 != null && { t0: time(t0) }),
    ...(e[scoreBar] != null && { [scoreBar]: Math.max(0, Math.min(bars - 1, e[scoreBar] - first)) }) });
  countClicks(forSection(song, sections[0]), opts.countIn || 0, beatsPerBar, secPerBeat, e => events.push(e));
  for (const e of score.events) {
    // An early pick belongs to its written bar. Follow its release even
    // over the barline. A tied note already sounding needs one new attack.
    const voice = e.inst + ':' + (e.s ?? e.n);
    if (e.k === 'on' || e.k === 'pluck') {
      attacks.set(voice + ':' + e.t, e);
      attacks.set(voice, e); // a swept string can move a few ms after its damp was written
    }
    if (e.t0 != null) {
      const attack = attacks.get(voice + ':' + e.t0) ?? attacks.get(voice);
      if (!attack) continue;
      if (!owns(attack)) {
        if (attack.t >= start || e.t <= start) continue;
        put(attack);
      }
      put(e, attack.t);
    } else if (owns(e)) put(e);
    else if (e.t < start && ['reg','rot','expr'].includes(e.k)) controls.set(e.k, e);
  }
  for (const e of controls.values()) put(e);
  const rank = e => e.k === 'off' || e.k === 'damp' ? 0 : 1;
  events.sort((a,b) => a.t - b.t || rank(a) - rank(b));
  return { ...score, marks, events, bars, length, beatsPerBar, secPerBeat, barSec, countIn,
    hash: hash(events), [scoreSource]: song };
}
function arrange(song, opts = {}) {
  checkBars(song);
  if (song[scoreSource] && !opts.ending && !opts.direct && !opts.gap && !opts.ensemble && !song[rehearsal]) {
    const cut = excerpt(song, opts);
    if (cut) return cut;
  }
  const hasSecOverride = song.sections.length > 1 && song.sections.some((sec) =>
    (Number.isFinite(sec?.tempo) && sec.tempo !== song.tempo)
    || (sec?.meter && METERS[sec.meter] && sec.meter !== (song.meter || '4/4'))
    || (sec?.key && ((sec.key.tonic != null && sec.key.tonic !== song.key?.tonic) || (sec.key.mode && sec.key.mode !== song.key?.mode)))
  );
  if (hasSecOverride && opts.only == null) {
    const events = [];
    const marks = [];
    const barEnergies = [];
    let tOffset = 0;
    let barOffset = 0;
    let firstPart = null;
    for (let si = 0; si < song.sections.length; si++) {
      const sec = song.sections[si];
      const part = arrange(song, {
        ...opts,
        _v2Inner: true,
        only: si,
        countIn: si === 0 ? (opts.countIn || 0) : 0,
        ending: si === song.sections.length - 1 ? !!opts.ending : false,
      });
      if (!firstPart) firstPart = part;
      for (const ev of part.events) {
        const copy = { ...ev, t: ev.t + tOffset };
        if (copy[scoreBar] != null) copy[scoreBar] += barOffset;
        if (copy.t0 != null) copy.t0 += tOffset;
        events.push(copy);
      }
      for (const m of part.marks) {
        marks.push({ ...m, t: m.t + tOffset, bar: m.bar + barOffset,
          beatsPerBar: part.beatsPerBar, secPerBeat: part.secPerBeat });
      }
      if (Array.isArray(part._barEnergies)) barEnergies.push(...part._barEnergies);
      else barEnergies.push(...Array(part.bars || 0).fill(sec?.energy || 3));
      tOffset += part.length;
      barOffset += part.bars;
    }
    const rank = (e) => (e.k === 'off' || e.k === 'damp' ? 0 : 1);
    events.sort((a, b) => a.t - b.t || rank(a) - rank(b));
    return maybeVocabV2(song, { ...opts, barEnergies }, {
      events,
      marks,
      length: tOffset,
      secPerBeat: firstPart?.secPerBeat || (60 / (song.tempo || 100)),
      beatsPerBar: firstPart?.beatsPerBar || 4,
      barSec: firstPart?.barSec || 2.4,
      countIn: firstPart?.countIn || 0,
      bars: barOffset,
      hash: hash(events),
      brain: firstPart?.brain || null,
    });
  }
  // A single section counts in and plays at exactly the same local key,
  // tempo and metre as the corresponding part of the complete arrangement.
  if (opts.only != null || song.sections.length === 1) song = forSection(song, song.sections[opts.only ?? 0]);
  const g = grooveFor(song);
  const style = g.style;
  const grouped = !!regrouped(song) || g.drums !== style.drums;
  const { bars, beats, spice: _spice } = soundingBars(song, opts);
  // band director v1: in a loop, a director (Call and answer) can shape each bar of this pass: energy, fills, crashes,
  // stop-time, breaks, a thinner band. Without one the arrangement is exactly as before.
  const _cond = opts.conductor || (typeof window !== 'undefined' && window.__ivConductor)
    || (typeof _conductor !== 'undefined' ? _conductor : null)
    || (() => {
      try {
        const a = typeof window !== 'undefined' && window.IntervalBand && window.IntervalBand.prefs && window.IntervalBand.prefs.arc;
        if (a && a !== 'flat' && window.IntervalBrain && window.IntervalBrain.EnergyConductor) {
          window.__ivConductor = new window.IntervalBrain.EnergyConductor({ arc: a });
          return window.__ivConductor;
        }
      } catch (e) {}
      return null;
    })();
  const dir = opts.direct && Array.isArray(opts.direct.bars) ? opts.direct
    : (_cond && _cond.isActive() ? _cond.directBars(bars.length, opts.chorusIndex) : null);
  if (dir) bars.forEach((b, i) => { const D = dir.bars[i]; if (D && D.de) b.energy = Math.max(1, Math.min(5, (b.energy || 3) + D.de)); });
  const sub = g.sub;
  const steps = beats * sub;
  // metres counted in eighths keep their tempo in quarter notes: an eighth lasts half a beat
  const spb = (60 / song.tempo) * ((METERS[song.meter || '4/4'] || {}).scale || 1);
  const stepSec = spb / sub;
  const barSec = beats * spb;
  const swing = song.swing != null ? song.swing : style.swing;
  // a library groove brings its own swing unit (hip-hop, go-go and garage swing sixteenths, a shuffle swings eighths)
  const grooveUnit = (() => {
    if (song.swing == null || !__mods.rhythms) return 0;
    for (const sec of song.sections || []) {
      const b = sec.beat && song.patterns && song.patterns[sec.beat];
      const r = b && b.from && __mods.rhythms.rhythmById(b.from);
      if (r && r.swing != null) return r.swingUnit || 8;
    }
    return 0;
  })();
  const swingUnit = grooveUnit || style.swingUnit || (song.style === 'funk' ? 16 : 8);
  // rhythm slice 1: a measured style's Loose is another drummer, not more randomness (ADR-060)
  // slice 3 (ADR-063): an unset timing is the style's ear default (the score's feelOf), Tight where his ear has not picked
  // Natural; the score is the page's own version (its address carries its hash), so feelOf and feelFor are there with it
  const GR = typeof window !== 'undefined' && window.IntervalGroove, sFeel = GR ? GR.feelOf(song) : song.feel;
  const human = sFeel === 'tight' ? 0 : sFeel === 'loose' && !(GR && GR.feelFor(song.style)) ? 1.8 : 1;
  const band = song.band;
  const seed = song.seed >>> 0 || 1;
  // rhythm engine v1 (phase 5): feel is a layer, measured or none. The players' random drift and
  // jitter go (fixed random displacement lowered groove ratings: Senn et al. 2016, 2017); their written laid-back
  // backbeat stays, and loudness keeps its small variation. A measured template (groove.js, feel.json) replaces this.
  const feel = {
    drums: new Feel(seed * 7 + 1, human, 0, 0),
    bass: new Feel(seed * 7 + 2, human, 0, 0),
    gtr: new Feel(seed * 7 + 3, human, 0, 0),
    gtr2: new Feel(seed * 7 + 4, human, 0, 0),
    keys: new Feel(seed * 7 + 5, human, 0, 0),
    synth: new Feel(seed * 7 + 6, human * 0.35, 0, 0), // sequenced: tighter than the players
  };
  // rhythm engine v1 (phase 5): swing follows the tempo, as drummers' does (Friberg & Sundström 2002): a style written
  // in triplets in 4/4 or 3/4 (jazz's ride on the "let") swings at the ride's measured ratio for this tempo, and the
  // comping players at less of it; a style whose eighths swing by an amount keeps that amount at its own tempo and
  // follows the curve away from it. Sixteenth swing (MPC) is a machine's and stays as written.
  const curveOn = !!song.tempo;
  const tripSwing = curveOn && sub === 3 && ['4/4', '3/4'].includes(song.meter || '4/4');
  const tripShare = { ride: 0, comp: 0 };
  if (tripSwing) for (const r of ['ride', 'comp']) { const x = swingCurve(song.tempo, r); tripShare[r] = x / (1 + x); }
  const swingAt = (role) => {
    if (!(swing > 0 && swingUnit === 8 && song.tempo && style.tempo)) return swing;
    const home = Math.log(swingCurve(style.tempo, 'ride')), here = Math.log(swingCurve(song.tempo, role));
    const r0 = (0.5 + swing / 6) / (0.5 - swing / 6), r = home > 1e-6 ? Math.exp(Math.log(r0) * (here / home)) : r0;
    return Math.max(0, Math.min(1.5, (r / (1 + r) - 0.5) * 6));
  };
  const swingRole = { ride: swingAt('ride'), comp: swingAt('comp') };
  const events = [];
  const marks = [];
  // a style's drum balance (drumBal: lane -> a lighter touch): soul's hats and tambourine are played softer (Owner, 6 Dec,
  // on Motown and 6/8 soul: "High hats and tambourine a little too high in mix")
  const dBal = style.drumBal;
  const push = dBal ? (e) => { if (e.inst === 'drums' && dBal[e.p] && e.v != null) e.v *= dBal[e.p]; events.push(e); } : (e) => events.push(e);
  const countIn = opts.countIn || 0;
  const t0 = countIn * barSec;
  const stepTime = (barStart, step, role = 'comp') => {
    const beat = Math.floor(step / sub);
    const frac = (step % sub) / sub;
    let w = sub === 4 ? swingWarp(frac, swingRole[role], swingUnit) : frac;
    if (tripSwing) { const k = step % 3, m = tripShare[role]; w = k === 2 ? m : k === 1 ? m / 2 : 0; }
    return barStart + (beat + w) * spb;
  };
  // rhythm slice 1 (ADR-060): the score (groove.js `bandFeel`, with feel.json) says where a measured
  // drummer puts each hit (until feel.json arrives, Natural as Tight); null before the score arrives and outside 4/4.
  const FX = GR ? GR.bandFeel({ song, sub, spb, stepTime, R: __mods.rhythms }) : null;
  // Music Brain v2: harmonic syntax, Viterbi voice-leading, phrase expression & coupled 1/f pocket
  const BRAIN = typeof window !== 'undefined' && window.IntervalBrain ? window.IntervalBrain : null;
  const study = guitarStudy(song);
  const hands = BRAIN?.heavyHands?.(song, band, stepSec, tonicPc(song.key));
  const tuning = hands?.tuning(activeGuitarTuning(), tonicPc(song.key));
  const clean = band.gtr.on && band.gtr.voice === 'clean' && !band.gtr.pack;
  const compound = sub % 3 === 0 && (g.meter === '12/8' || g.meter === '6/8');
  const neck = clean && (tuning || activeGuitarTuning());
  const comp = neck?.length === 6 && BRAIN?.electricGuitar?.(neck).comp;
  // B02: segment-level chord stream so split-bar chords never fall back to bar-0-only planning or mismatched telemetry
  const brainSegChords = [];
  const barSegOffset = [];
  for (let i = 0; i < bars.length; i++) {
    barSegOffset.push(brainSegChords.length);
    const segList = (bars[i].segs && bars[i].segs.length) ? bars[i].segs : [{ root: 0, q: 'maj' }];
    for (let j = 0; j < segList.length; j++) {
      const ch = segList[j] || { root: 0, q: 'maj' };
      brainSegChords.push({ bar: i, seg: j, root: ch.root || 0, quality: ch.q || 'maj', q: ch.q || 'maj', bass: ch.bass, phraseEnd: ch.phraseEnd, _chord: ch });
    }
  }
  const brainKey = { tonic: tonicPc(song.key), mode: (song.key && song.key.mode) || 'major' };
  const loop = opts.loop ?? !opts.ending;
  // The new score can be rehearsed through the same arranger as playback.
  // Never change a saved performance implicitly. Each layer can be isolated.
  const source = opts.ensemble ?? song[rehearsal];
  // Keep the player's selected bank for playback. All three pianos share a performance.
  const keysVoice = band.keys.voice === 'moonlight' || band.keys.voice === 'meta'
    ? 'piano' : VOICE_ALIAS[band.keys.voice] || band.keys.voice;
  const jam = BRAIN?.jamResponse?.(source?.jam?.choice, {
    song, bars, beats, sub, pass:source?.pass || 0, voice:keysVoice, style, dir, loop, spb,
    // The trio can play its own fill at a conductor cue. Keep authored fills intact.
    autoFill:dir !== opts.direct && _cond instanceof BRAIN.EnergyConductor
  });
  const request = source?.jam ? jam?.request : source;
  const ensemble = !!(request && BRAIN && BRAIN.shapeSegments);
  const layer = name => ensemble && request[name] !== false;
  const planKeys = layer('keys'), planBass = layer('bass');
  const trioJam = jam?.trio;
  const expressive = planKeys && request.memory === true && band.keys.on &&
    (keysVoice === 'piano' || keysVoice === 'ep') && typeof BRAIN.playPiano === 'function';
  const bassLo = style.bassLo || 28, bassHi = style.bassLo ? style.bassLo + 12 : 47;
  const gripPos = song.style === 'funk' ? 7 : 0;
  const gt = layer('guitar') && band.gtr.on && !['heavy', 'crunch', 'uke', 'baritone'].includes(band.gtr.voice)
    && style.gtr.lock !== 'kick' ? activeGuitarTuning() : null;
  const context = ensemble ? BRAIN.segmentContext(brainSegChords, bars, dir, beats, opts, band, style, song, brainKey, chordPcs, guitarGrip, gripPos, gt, trioJam, expressive, request, barSegOffset) : null;
  const brainAnalysis = BRAIN && bars.length ? BRAIN.analyzeProgression(brainSegChords, brainKey, { loop }) : null;
  const brainGuides = BRAIN && bars.length && typeof BRAIN.guideToneThreads === 'function'
    ? BRAIN.guideToneThreads(bars, song.key, chordPcs, { loop }) : null;
  const form = layer('form') && brainAnalysis ? BRAIN.shapeSegments(context, brainAnalysis, loop) : null;
  const memory = expressive ? BRAIN.rememberPhrases(context, keysVoice === 'piano'
    ? { key:brainKey, style:song.style, loop } : undefined) : null;
  const brainExpr = BRAIN && brainAnalysis ? BRAIN.planPhraseExpression(brainAnalysis, { energy: (bars[0] && bars[0].energy) || 3, form }) : null;
  const brainBass = BRAIN && brainSegChords.length && band.bass && band.bass.on
    ? BRAIN.solveBassLine(brainSegChords.map((sc) => mod12(tonicPc(song.key) + (sc.bass ?? sc.root ?? 0))),
      planBass ? { ensemble: true, loop, lo: bassLo, hi: bassHi, prefer: style.bassLo ? bassLo + 4 : 36,
        rests: context.map(row => !row.bass) } : { lo: 28, hi: 48 })
    : null;
  // A rehearsal request is transient. Keep custom parts, tuning, stops,
  // directed figures and unsupported charts on the existing arranger.
  const electric = ensemble && request.taste === true && ['neosoul','funk'].includes(song.style) && gt && gt.length === 6 &&
    gt.every((n, s) => n === STANDARD_TUNING[s]) && band.gtr.voice === 'clean' && !band.gtr.double &&
    beats === 4 && sub === 4 && (song.meter || '4/4') === '4/4' &&
    context.every(r => !r.guitar || (r.bass && ['strum','funk'].includes(r.part))) &&
    !dir?.bars.some(d => d?.moment || d?.stop || d?.tacet)
    ? BRAIN.electricGuitar?.(gt) : null;
  const taste = electric?.plan(song.style, context, loop);
  const brainGrips = taste?.active ? taste.parts.map(row => {
    if (!row) return null;
    const frets = Array(6).fill(-1);
    for (const n of row.grip.notes) frets[n.s] = n.f;
    return frets;
  }) : gt && gt.length === 6 ? BRAIN.solveGuitarGrips(context, { tuning: gt, loop }) : null;
  // Written keyboard accompaniment sits under the lead. Carry its register
  // into pad sections, partial previews and the ending of the same chart.
  const backing = !planKeys && Object.values(song.patterns || {}).some(p => BRAIN?.writtenPart?.(p,'keys',0,steps));
  // Under a rhythm guitar keep the organ on its middle manual. A high
  // registration plus the generic keyboard's octave jump masks the pick.
  const organBed = !planKeys && band.gtr.on && synthRole(keysVoice) === 'organ';
  const brainKeys = BRAIN && brainSegChords.length && band.keys && band.keys.on
    ? BRAIN.solveKeysVoicings(brainSegChords.map((sc) => chordPcs(sc._chord, song.key)), planKeys ? {
        ensemble: true, lo: 52, hi: 79, loop, memory,
        parts: context.map((row, i) => ({ ...row, low: row.bass ? brainBass?.[i]?.midi : null,
          doubles: brainGrips?.[i]?.flatMap((f, s) => f < 0 ? [] : [gt[s] + f]) }))
      } : organBed ? { lo: 50, hi: 69, maxNotes: 4, loop } : backing ? { lo: 50, hi: 65, maxNotes: 3, loop } : {
        lo: 52, hi: 79, maxNotes: 4, loop,
        avoidLo: band.gtr && band.gtr.on ? 52 : 0,
        avoidHi: band.gtr && band.gtr.on ? 64 : 0,
      })
    : null;
  // The trio is an explicit rehearsal. Never displace a written beat,
  // special figure or a requested keyboard performance.
  const trio = (trioJam || taste?.active) && ['steady','responsive'].includes(request.response) &&
    !memory && planKeys && planBass && brainKeys && brainBass && (trioJam || keysVoice === 'piano') && band.bass.voice === 'finger' &&
    bars.every(b => !b.sec.beat && (b.sec.parts?.keys || band.keys.part || style.keys.part) === 'comp') &&
    (trioJam || !dir?.bars.some(d => d?.fill)) ? BRAIN.rhythmSection?.({
      mode:request.response,style:song.style,rows:context,low:brainBass,keys:brainKeys,jam,
      foreground:request.foreground,band,loop,spb,human
    }) : null;
  const brainClock = BRAIN && !FX && human > 0 && typeof BRAIN.CoupledPocketClock === 'function'
    ? new BRAIN.CoupledPocketClock(seed, song.style, song.tempo || 120)
    : null;

  // count-in clicks; in odd metres the first beat of each group is accented, so the 2+2+3 is audible before the band
  countClicks(song, countIn, beats, spb, push);
  if (dir && dir.intro && countIn > 0 && band.drums.on) {
    // band director v1: the drummer sets up the first downbeat (the last beat of the count-in), the band lands on the one
    const fp = fillPattern(fillFamily(song.style), sub, Math.min(1, beats), dir.intro.pick || 0);
    const st0 = countIn * steps - fp.len;
    for (const lane in fp.lanes) for (let k = 0; k < fp.len; k++) { const c = fp.lanes[lane][k]; if (c !== '.' && VEL[c]) push({ t: Math.max(0, (Math.floor((st0 + k) / steps) * barSec) + ((st0 + k) % steps) * stepSec), inst: 'drums', k: 'hit', p: lane, v: Math.min(1, (VEL[c] / 127) * 0.8 * fp.traits.vel) }); }
  }

  const keyCtx = song.key;
  const doubleGtr = band.gtr.on && (band.gtr.voice === 'crunch' || band.gtr.voice === 'heavy') && ['power', 'chug', 'boogie'].includes(band.gtr.part || style.gtr.part);
  let prevKeys = null;
  let padHeld = new Map(); // sustained pad notes still sounding: note → its off event (so a repeated note ties over)
  const keysOff = new Map(); // each keys note's off event, by pitch (and short bowing): a later note never outlives its successor's start
  const keyPairs = planKeys ? new Map() : null;
  const segmentKeys = slot => planKeys || backing ? brainKeys?.[slot] : null;
  // the synth engine's voices (old saves name the old synths: organ, pad, synth)
  const phraseGroups = memory && (regrouped(song) || (METERS[song.meter] || {}).groups);
  const writePiano = ({ notes, stats }, slot) => {
    if (slot != null) memory[slot].performance = stats;
    for (const { n, t, off, v } of notes) {
      const on = { t, inst: 'keys', k: 'on', n, v };
      const end = { t: off, inst: 'keys', k: 'off', n, t0: t };
      keyPairs.set(on, { nk: n, off: end });
      push(on);
      push(end);
    }
  };
  const bassVoice = VOICE_ALIAS[band.bass.voice] || band.bass.voice;
  const syBass = synthRole(bassVoice) === 'bass';
  const syn = band.synth || { on: false };
  const synVoice = VOICE_ALIAS[syn.voice] || syn.voice;
  let prevSyn = null, synHeld = new Map(), rotFast = null;
  const synOff = new Map(); // the synth player's offs by key, as keysOff
  const orgState = { reg: '', expr: -1 }, orgRnd = mulberry32((seed * 7919 + 17) >>> 0);
  const motifs = new Map();
  const motifOf = (si) => {
    if (!motifs.has(si)) {
      // a motif per section, different for each style and section name (a chorus is not its verse)
      let h = seed * 101 + si * 13 + 7;
      for (const ch of String(song.style) + '|' + ((song.sections[si] || {}).name || '')) h = Math.imul(h ^ ch.charCodeAt(0), 2654435761) >>> 0;
      const r = mulberry32(h), pick = (a) => a[Math.floor(r() * a.length)];
      motifs.set(si, { call: pick(SYN_CALLS), call2: pick(SYN_CALLS), answer: pick(SYN_ANSWERS), answer2: pick(SYN_ANSWERS), cc: pick(SYN_CONTOURS), ac: pick(SYN_CONTOURS), ac2: pick(SYN_CONTOURS), glide: Math.floor(r() * 4) });
    }
    return motifs.get(si);
  };
  let prevBass = style.bassLo ? style.bassLo + 4 : 36;
  const gtrState = { gtr: { ringing: new Array(6).fill(false), hand: newHand(seed * 17 + 7) }, gtr2: { ringing: new Array(6).fill(false), hand: newHand(seed * 17 + 11) } };
  const sqRng = mulberry32(seed * 13 + 5);

  const gap = opts.gap && opts.gap.play > 0 && opts.gap.rest > 0 ? opts.gap : null;
  bars.forEach((chart, idx) => {
    // Keep transport marks local. Every written part (including the two
    // guitar hands) reads the source bar, even through a cut of a cut.
    const origin = chart.sec.origin;
    const bar = origin ? { ...chart, bi: origin.bi + chart.bi } : chart;
    const sourceSection = origin?.si ?? bar.si;
    const barStart = t0 + idx * barSec;
    const evStart = events.length;
    const level = levelFor(bar.energy);
    const bExpr = brainExpr ? brainExpr[barSegOffset[idx]] : null;
    const _bMul = bExpr && Number.isFinite(bExpr.dynScale ?? bExpr.velMul) ? (bExpr.dynScale ?? bExpr.velMul) : 1;
    const velScale = (0.72 + 0.07 * bar.energy) * (form ? 1 : Math.max(0.92, Math.min(1.08, _bMul)));
    const D = dir ? dir.bars[idx] || null : null;
    // band moments v1 + Music Brain v2 rational-fraction meter adaptation (3/4, 5/4, 6/8, 7/8, 12/8, 5/8)
    const _rawM = D && D.moment && !(bar.sec.beat && song.patterns && song.patterns[bar.sec.beat]) ? momentBar(D.moment, song.style) : null;
    const M = _rawM ? (steps === 16 ? _rawM : (BRAIN ? BRAIN.adaptMomentToMeter(_rawM, { steps, beats, label: song.meter || '4/4', groups: regrouped(song) || (METERS[song.meter || '4/4'] || {}).groups }) : null)) : null;
    // band director v1: stop-time and a break silence every player; the hits are written at the end of the bar
    const stopped = !!(D && (D.stop || D.tacet));
    let mute = stopped ? { drums: true, bass: true, gtr: true, keys: true, synth: true } : D && D.mute ? { ...(bar.sec.mute || {}), ...D.mute } : bar.sec.mute || {};
    if (jam?.arc?.(idx)?.leaveKeys) mute = {...mute, keys:true};
    const next = bars[idx + 1];
    const half = Math.round(steps / 2 / sub) * sub;
    const nSegs = bar.segs.length;
    const segBounds = [0];
    for (let i = 1; i < nSegs; i++) {
      const snapped = Math.round((steps * i) / nSegs / sub) * sub;
      const exact = Math.round((steps * i) / nSegs);
      const lo = segBounds[i - 1] + 1;
      const hi = steps - (nSegs - i);
      segBounds.push(snapped >= lo && snapped <= hi ? snapped : Math.max(lo, Math.min(hi, exact)));
    }
    segBounds.push(steps);
    const segs = bar.segs.map((c, i) => ({
      chord: c,
      from: segBounds[i],
      to: Math.max(segBounds[i] + 1, segBounds[i + 1]),
    }));
    // A picked note can lean into the beat. On a cold seek it still
    // belongs to the requested chord. Only move attacks owned by that
    // segment, never the preceding player's pickup or a retired off.
    const entry = ensemble && opts.entry?.si === bar.si && opts.entry.bi === chart.bi ? segs[opts.entry.seg] : null;
    const entryTime = entry ? barStart + entry.from * stepSec : null;
    const chordAt = (step) => (segs.find((s) => step >= s.from && step < s.to) || segs[0]).chord;
    // in a directed loop the last bar leads into the loop's first (the bass walks there, approach notes aim there)
    const nextChord = next ? next.segs[0] : (planBass ? loop : dir) && bars.length ? bars[0].segs[0] : null;
    segs.forEach((s, seg) => marks.push({ t: barStart + s.from * stepSec, si: chart.si, bi: chart.bi, bar: idx, seg, name: chordName(s.chord, keyCtx), chord: s.chord, ...(jam && {response:jam.mark?.(idx,context,barSegOffset) || jam.status}) }));
    for (const f of Object.values(feel)) for (let i = 0; i < beats; i++) f.beat();

    // ── drums ──
    const dLevel = levelFor(bar.energy, band.drums.busy);
    const fB = FX ? FX.bar(bar) : null; // rhythm slice 1: a bar whose drummer was measured (no written laid-back backbeat)
    const fC = fB && fB.tpl ? fB.comp : null; // slice 3 (ADR-081): guitar and keys strokes start in the drummer's pocket
    let drumPat = {};
    const beat = bar.sec.beat && song.patterns ? song.patterns[bar.sec.beat] : null;
    const following = song.sections[bar.si + 1];
    const nextE = next?.energy ?? (origin ? (bar.bi + 1 === origin.bars ? origin.nextEnergy : null)
      : !hasSecOverride && following ? following.energy || 3 : null);
    let isFill = D ? !!(D.fill && band.drums.on && !mute.drums) : bar.last && nextE != null && bar.energy >= 2 && bar.sec.fill !== false && band.drums.on && !mute.drums;
    const group = !isFill && !beat && !M && jam?.arc?.(idx)?.group;
    let stepExt = null;
    if (beat) {
      // the user's own beat: conditions decide what plays in this bar
      const r = beatBar(beat, bar.bi, steps, isFill, seed * 31 + sourceSection);
      drumPat = r.pat; stepExt = r.ext;
      if (r.ownFill) isFill = false; // the beat brings its own fill
    } else {
      const base = M ? M.d : g.drums[dLevel];
      for (const lane in base) drumPat[lane] = fit(base[lane], steps);
      // The live swing player owns the fourth-bar pickup too. Apply it
      // after the optional turns table, never over a written fill.
      if (!M && !isFill && g.drumsB && g.drumsB[dLevel] && bar.bi % 4 === 3) for (const lane in g.drumsB[dLevel]) drumPat[lane] = fit(g.drumsB[dLevel][lane], steps);
      if (group && dLevel!=='low') drumPat = {...group.drums};
      if (!M && !isFill) jam?.swingKit?.(idx,drumPat,dLevel);
    }
    if (D && D.moment && D.moment.kind === 'alone') drumPat = {}; // band moments v1: one player alone; the drummer only sets up the return
    const kickPlayed = drumPat.K || ''; // kick lock v1: the bar's kick before a fill or a crash is laid over it
    const pocket = hands?.pocket && beat && kickPlayed.length === steps;
    if (pocket && beat.performance?.recallBar === bar.bi && !beat.ext && segs.length === 1 &&
        segs[0].chord.root === beat.score?.[bar.bi]?.root && segs[0].chord.q === '5' &&
        kickPlayed.replace(/[^.]/g,'P') === beat.hands?.chug?.[bar.bi]) {
      marks.at(-1)[Symbol.for('interval.score.recall')] = true;
    }
    const writtenPart = name => BRAIN?.writtenPart?.(beat, name, bar.bi, steps);
    // Give the listening arranger only the lanes this bar actually read.
    // Keep the identity through a pickup that leans across a barline.
    const writtenBass = writtenPart('bass');
    const writtenKeys = writtenPart('keys');
    // Carry the played parts into Band v2, including ordinary chord loops
    // and user beats with no catalogue id. An absent part can still be filled.
    const guitarPart = bar.sec.parts?.gtr || band.gtr.part || style.gtr.part;
    const writtenGuitar = writtenPart(guitarPart);
    const exchange = !beat && !M && !group && !stopped && !bar.sec.riff && segs.length === 1 &&
      steps === 12 && sub === 3 && compound && comp && guitarPart === 'arp' &&
      !song.strum && !band.gtr.strum && !mute.gtr && !mute.keys && band.gtr.vol &&
      band.keys.on && band.keys.vol && organBed && ORGANIST[keysVoice] &&
      (bar.sec.parts?.keys || band.keys.part) === 'pad';
    const answer = exchange && organAnswers[bar.bi % organAnswers.length];
    const handoff = answer ? stepTime(barStart, answer.search(/[^.]/)) - .09 : null;
    marks.at(-segs.length)[scoreHands] = { ...study, groove: !beat && !!STYLES[song.style], grouped,
      bass: !!writtenBass, keys: !!writtenKeys, guitar: !!writtenGuitar };
    const fillKind = !isFill ? null : D ? D.fill.kind || 'normal' : nextE > bar.energy ? 'build' : nextE < bar.energy - 1 ? 'soft' : 'normal';
    let fillCut = steps === 16 ? 8 : Math.round(steps / 2), fillVel = 1;
    if (isFill && D) {
      // band director v1: the style's own fill, as long as the moment asks (a pickup, a beat, half a bar, the bar)
      const fp = fillPattern(fillFamily(song.style), sub, Math.min(beats, D.fill.beats || 1), D.fill.pick || 0);
      fillCut = steps - fp.len; fillVel = fp.traits.vel * (D.fill.vel || 1);
      const keep = fp.traits.keep;
      if (fillKind === 'drop') {
        // a hip-hop drop: the beat falls away for the fill's length, a snare or kick marks the way back
        for (const lane of Object.keys(drumPat)) if (lane !== 'S' && lane !== 'L') drumPat[lane] = drumPat[lane].slice(0, fillCut) + '.'.repeat(steps - fillCut);
      } else for (const lane of Object.keys(drumPat)) if (!keep.includes(lane)) drumPat[lane] = drumPat[lane].slice(0, fillCut) + '.'.repeat(steps - fillCut);
      for (const lane in fp.lanes) { const cur = drumPat[lane] || '.'.repeat(steps); drumPat[lane] = cur.slice(0, fillCut) + fp.lanes[lane]; }
    } else if (isFill) {
      const bank = fillKind === 'build' ? BUILD_FILLS : fillKind === 'soft' ? SOFT_FILLS : DRUM_FILLS;
      const fills = bank[steps] || bank[16];
      const fill = fills[(sourceSection * 3 + seed) % fills.length];
      const cut = steps === 16 ? 8 : Math.round(steps / 2);
      for (const lane of Object.keys(drumPat)) if (['S', 'X', 'K', 'T', 'M', 'F'].includes(lane)) drumPat[lane] = drumPat[lane].slice(0, cut) + '.'.repeat(steps - cut);
      for (const lane in fill) {
        const f = fit(fill[lane], steps);
        const cur = drumPat[lane] || '.'.repeat(steps);
        drumPat[lane] = cur.slice(0, cut) + f.slice(cut);
      }
      // hats keep time through the fill's first half only
      for (const lane of ['H', 'O', 'R']) if (drumPat[lane]) drumPat[lane] = drumPat[lane].slice(0, cut) + '.'.repeat(steps - cut);
    }
    const secStart = bar.bi === 0;
    if (D) {
      if (D.crash && !stopped) { drumPat.C = 'X' + (drumPat.C || '.'.repeat(steps)).slice(1); drumPat.K = 'X' + (drumPat.K || '.'.repeat(steps)).slice(1); }
    } else if (!(group && song.style==='reggae') && secStart && (bar.energy >= 4 || (bar.energy >= 3 && (idx > 0 || (!hasSecOverride && sourceSection > 0))))) {
      drumPat.C = 'X' + (drumPat.C || '.'.repeat(steps)).slice(1);
      drumPat.K = 'X' + (drumPat.K || '.'.repeat(steps)).slice(1);
    }
    if (!trio && band.drums.on && !mute.drums) {
      const laidBack = style.laidBack ?? (song.style === 'ballad' || song.style === 'sixeight' ? 5 : song.style === 'funk' ? 3 : 0);
      const cut = steps === 16 ? 8 : Math.round(steps / 2);
      for (const lane in drumPat) {
        const p = drumPat[lane];
        const timeKeeper = 'HORYQP'.includes(lane);
        let tupTo = 0;
        for (let st = 0; st < steps; st++) {
          const c = p[st];
          if (c === '.' || !VEL[c] || st < tupTo) continue;
          // Keep the open accent, then the ride, then the closed hat.
          // A player's sequencer beat may deliberately layer all three.
          if (!beat && (lane === 'H' || lane === 'R') &&
              (VEL[drumPat.O?.[st]] || (lane === 'H' && VEL[drumPat.R?.[st]]))) continue;
          const x = stepExt && stepExt[lane + ':' + st];
          const pin = st === 0 ? 0.3 : 1;
          const fT = fB && !(isFill && st >= fillCut); // a fill plays as written (fill templates come later)
          let t = stepTime(barStart, st, 'ride') + feel.drums.offset(pin) + (fT ? fB.off(lane, st) : 0) + (x && x.n ? (x.n / 100) * stepSec : 0);
          if (x && x.t > 1 && st % sub === 0) {
            // rhythm engine v1 (sequencer depth): a tuplet, x.t even hits across this beat, in place of the lane's
            // other steps in it (a triplet in a sixteenth beat; a quintuplet; a sextuplet)
            const v0 = (VEL[c] / 127) * velScale;
            for (let k = 0; k < x.t; k++) push({ t: t + (k * spb) / x.t, inst: 'drums', k: 'hit', p: lane, v: feel.drums.vel(Math.min(1, v0 * (k ? 0.84 : 1))) });
            tupTo = st + sub;
            continue;
          }
          if (x && x.fl) {
            // a flam (one grace note) or a drag (two), just ahead of the hit and much softer; one on the very first
            // downbeat of a pass falls before the pass and is not played
            const g = Math.max(0.018, Math.min(0.032, stepSec * 0.3)), v0 = (VEL[c] / 127) * velScale * 0.4;
            for (let k = x.fl > 1 ? 2 : 1; k >= 1; k--) if (t - g * k >= 0) push({ t: t - g * k, inst: 'drums', k: 'hit', p: lane, v: feel.drums.vel(Math.min(1, v0)) });
          }
          if (x && x.r > 1) {
            // ratchet: the step is split into repeats that ease off
            let v0 = (VEL[c] / 127) * velScale;
            for (let k = 0; k < x.r; k++) push({ t: t + (k * stepSec) / x.r, inst: 'drums', k: 'hit', p: lane, v: feel.drums.vel(Math.min(1, v0 * (1 - k * 0.12))) });
            continue;
          }
          if ((lane === 'S' || lane === 'X') && human && !fB) t += (laidBack * human) / 1000;
          let v = (VEL[c] / 127) * velScale;
          if (timeKeeper) v *= fT ? fB.acc(lane, st, accent(st, sub)) : accent(st, sub);
          // builds swell toward the next section
          if (fillKind === 'build' && st >= fillCut && 'SKTMF'.includes(lane)) v *= 0.7 + 0.45 * ((st - fillCut) / Math.max(1, steps - fillCut));
          if (D && isFill && st >= fillCut && 'SKTMFXLO'.includes(lane)) v *= fillVel;
          if (D && D.moment && D.moment.r) v *= D.moment.r[0] + ((D.moment.r[1] - D.moment.r[0]) * st) / steps; // a riser swells
          push({ t, inst: 'drums', k: 'hit', p: lane, v: feel.drums.vel(Math.min(1, v)) });
        }
      }
    }

    // rhythm slice 1: the bass, and chugs written on the kick, sit with the drummer's kick wherever his template puts it
    const fK = fB && band.drums.on && !mute.drums ? (st) => (isFill && st >= fillCut ? 0 : fB.kick(st)) : null;
    // ── bass ──
    if (!trio && band.bass.on && !mute.bass) {
      const bLevel = levelFor(bar.energy, band.bass.busy);
      let bp = writtenBass || (M && M.b) || (group && bLevel!=='low' && group.bass) || g.bass[bLevel] || 'R';
      let roles;
      if (bp === 'K') {
        const kp = drumPat.K || fit(g.drums[bLevel].K, steps);
        roles = Array.from(kp, (c) => (c === '.' ? '.' : 'R'));
        if (bLevel === 'high' && !pocket) roles = roles.map((r, i) => (r === 'R' && i % 2 === 1 ? '.' : r)); // 8ths under a 16th double-kick
        if (pocket) hands.bassHits(roles, kickPlayed, bar);
      } else roles = Array.from(fit(bp, steps));
      // walk up into a new section: two scale steps on the last beat (a bass player's pickup)
      const pickup = !writtenBass && !pocket && (D ? !!(D.walk && nextChord) : bar.last && next && next.si !== bar.si) && bLevel !== 'low' && !['metal', 'reggae'].includes(song.style) && !(next && (next.sec.mute || {}).bass);
      let walk = null;
      if (pickup) {
        const lb = (beats - 1) * sub;
        for (let st = lb; st < steps; st++) roles[st] = '.';
        const half = Math.max(1, Math.round(sub / 2));
        roles[lb] = 'W'; roles[lb + half] = 'W';
        const scale = (MODES[keyCtx.mode] || MODES.major).steps;
        const nr = mod12(nextChord.bass ?? nextChord.root);
        let idx = scale.indexOf(nr);
        if (idx < 0) idx = scale.findIndex((x) => x > nr) % 7;
        walk = [scale[(idx + 5) % 7], scale[(idx + 6) % 7]];
      }
      if (!writtenBass && !pocket && !M?.b && !bar.sec.riff && segs.length > 1) {
        for (const seg of segs) roles[seg.from] = 'R';
      }
      let wi = 0;
      const hits = roles.map((r, i) => (r !== '.' ? i : -1)).filter((i) => i >= 0);
      const bRng = mulberry32(seed * 41 + idx * 7 + 3);
      const walking = jam?.walk && !writtenBass && !walk && bp==='R..3..5..A..'
        ? segs.map((_,i)=>jam.walk(context,brainBass,barSegOffset[idx]+i)) : null;
      let lastOff = null, lastSt = -99;
      hits.forEach((st, hi) => {
        const r = roles[st];
        const ch = chordAt(st);
        const pcs = chordPcs(ch, keyCtx);
        const root = mod12(tonicPc(keyCtx) + (ch.bass != null ? ch.bass : ch.root));
        const chordRoot = mod12(tonicPc(keyCtx) + ch.root);
        const iv = (QUALITIES[ch.q] || QUALITIES.maj).iv;
        const fifth = iv[2] ?? 7;
        const activeSegIdx = Math.max(0, segs.findIndex((s) => st >= s.from && st < s.to));
        const activeSeg = segs[activeSegIdx] || segs[0];
        const bSegSlot = barSegOffset[idx] + activeSegIdx;
        let approach = null;
        let pc = root;
        let octave = 0;
        let ghost = false;
        if (r === '5') pc = chordRoot + fifth;
        else if (r === '8') { pc = root; octave = 12; }
        else if (r === '3') pc = chordRoot + (iv[1] ?? 0);
        else if (r === '6') pc = chordRoot + 9;
        else if (r === 'b') pc = chordRoot + 10;
        else if (r === 'g') ghost = true;
        else if (r === 'W') pc = tonicPc(keyCtx) + walk[wi++];
        else if (r === 'A') {
          const nxt = hits[hi + 1] != null ? chordAt(hits[hi + 1]) : nextChord;
          if (planBass) {
            const to = context[(bSegSlot + 1) % context.length];
            const moving = nxt && mod12(tonicPc(keyCtx) + (nxt.bass ?? nxt.root)) === to.bassPc && to.bassPc !== root;
            const tight = style.gtr.lock === 'kick' || style.thall || style.bassLo;
            // Keep the written approach slot. Don't double a section walk,
            // target a tacet bass or anticipate the start of a finite song.
            if (moving && !tight && !walk && !ch.phraseEnd) approach = brainBass[bSegSlot].approach;
            pc = chordRoot + fifth;
          } else if (nxt && (nxt.root !== ch.root || nxt.q !== ch.q)) pc = mod12(tonicPc(keyCtx) + (nxt.bass ?? nxt.root)) - 1;
          else pc = chordRoot + 7;
        }
        const bBassHit = st === activeSeg.from && r === 'R' && brainBass && brainBass[bSegSlot] != null ? brainBass[bSegSlot] : null;
        let n = bBassHit != null
          ? (typeof bBassHit === 'number' ? bBassHit : (typeof bBassHit.midi === 'number' ? bBassHit.midi : bassNote(mod12(pc), prevBass, bassLo, bassHi)))
          : bassNote(mod12(pc), prevBass, bassLo, bassHi);
        if (approach != null) n = approach;
        if (style.bassLo) { while (n > bassHi && n - 12 >= bassLo) n -= 12; }
        if (r === 'W') { const target = bassNote(mod12(tonicPc(keyCtx) + (nextChord.bass ?? nextChord.root)), prevBass, bassLo, bassHi); while (n > target) n -= 12; while (n < target - 9) n += 12; while (n < bassLo) n += 12; }
        // Keep the picked bass below the twin lines, including the low E.
        if (writtenBass && beat.duet && bassVoice === 'pick') n = 28 + mod12(n-28);
        if (r === 'R' || r === 'A') prevBass = n;
        n += octave;
        if (r === '5' && n - prevBass > 7 && (!planBass || n - 12 >= bassLo)) n -= 12;
        const pitch=walking?.[activeSegIdx]?.[(st-activeSeg.from)/sub];
        if (pitch!=null) prevBass=n=pitch;
        const nextSt = hits[hi + 1] != null ? hits[hi + 1] : steps;
        const segEnd = segs.find((s) => st >= s.from && st < s.to).to;
        let durSteps = Math.min(nextSt, segEnd) - st;
        const stac = ghost || song.style === 'funk' || song.style === 'metal';
        let dur = durSteps * stepSec * (style.thall ? (durSteps >= 3 ? 0.9 : 0.62) : (stac ? 0.55 : 0.94));
        if (writtenBass) dur = durSteps * stepSec * (r === 'g' ? .38 : r === '5' ? .67 : st % sub ? .75 : .91);
        if (ghost) dur = Math.min(dur, stepSec * 0.6);
        const _bOff = brainClock ? Math.max(-0.012, Math.min(0.012, brainClock.offsetSec('bass', idx, st / sub, false))) : 0;
        const t = stepTime(barStart, st) + feel.drums.offset(st === 0 ? 0.3 : 1) * 0.8 + feel.bass.offset() * 0.4 + (fK ? fK(st) : 0) + _bOff;
        const v = feel.bass.vel((ghost ? 0.4 : r === 'R' && st % sub === 0 ? 0.86 : 0.76) * velScale * (ghost ? 1 : accent(st, sub)));
        // an 808 or a sub rings to the next note
        if (syBass && (bassVoice === 'b_808' || bassVoice === 'b_sub') && !ghost) dur = durSteps * stepSec * 0.98;
        const on = { t: activeSeg === entry ? Math.max(entryTime, t) : t, inst: 'bass', k: 'on', n, v, art: ghost ? 'ghost' : 'pluck' }, off = { t: t + dur, inst: 'bass', k: 'off', n };
        if (syBass && !ghost) {
          // a synth line: an acid line accents its strong steps; a mono synth slides into a near note (the note before
          // holds on into it, so the engine glides)
          if (bassVoice === 'b_acid' && bRng() < (st % sub === 0 ? 0.55 : 0.18)) on.acc = true;
          const gl = BASS_GLIDE[bassVoice] || 0;
          if (gl && lastOff && lastOff.n !== n && st - lastSt <= sub && Math.abs(n - lastOff.n) <= 12 && bRng() < gl) { on.slide = true; lastOff.t = Math.max(lastOff.t, t + 0.025); }
        }
        if (pitch!=null) on.v*=[.87,.88,.94,.82][hi];
        hands?.bass(on, off, kickPlayed, st, bar);
        off.t0 = on.t;
        push(on); push(off);
        lastOff = off; lastSt = st;
      });
    }

    // ── guitar(s) ──
    const gLevel = levelFor(bar.energy, band.gtr.busy);
    if (band.gtr.on && !mute.gtr && !trioJam && !taste?.active) {
      const part = guitarPart;
      const acousticDouble = band.gtr.double !== false && (band.gtr.voice === 'acoustic' || band.gtr.voice === 'nylon') && part === 'strum' && bar.energy >= 4;
      const players = band.gtr.double !== false && ((doubleGtr && bar.energy >= 3) || acousticDouble || (band.gtr.double && bar.energy >= 3)) ? ['gtr', 'gtr2'] : ['gtr'];
      for (const who of players) guitarBar(who, part);
      // the left hand moving between chords on an acoustic: an occasional squeak in quieter passages
      const acoustic = band.gtr.voice === 'acoustic';
      if (acoustic && gLevel !== 'high' && idx > 0) {
        const prevChord = bars[idx - 1].segs[bars[idx - 1].segs.length - 1];
        const ch = segs[0].chord;
        if ((prevChord.root !== ch.root || prevChord.q !== ch.q) && sqRng() < 0.35) push({ t: barStart - 0.05 - sqRng() * 0.04, inst: 'gtr', k: 'squeak', v: 0.35 + sqRng() * 0.4 });
      }
    }

    function guitarBar(who, part) {
      const f = feel[who];
      const st8 = gtrState[who];
      const scored = writtenGuitar;
      const customStrum = resolveStrum(band.gtr.strum || song.strum, steps);
      let pat = (customStrum ? fit(customStrum, steps) : null) || scored || (group && ['strum','funk'].includes(part) && group.gtr) || fit((g.strum && g.strum[gLevel]) || 'D', steps);
      // band moments v1: the figure's own guitar rhythm ('K': on its kick, a kick after a gap rings, the rest are muted)
      if (M && M.g && (part === 'power' || part === 'chug' || part === 'strum')) {
        const sk = moments().strokes; if (sk) pat = fit(sk(M, kickPlayed, part), steps);
      }
      // kick lock v1: a band whose chugs are written on its kick (gtr.lock: 'kick') keeps them on the kick that is
      // playing. When that is not the kick the pattern was written against (a beat or groove the player chose, the
      // drummer set busier or quieter than the guitarist), every kick is a muted stroke, the written accents that
      // still land on a kick ring, and nothing is played where the kick is silent. With the written kick the written
      // pattern plays, unchanged.
      if (style.gtr.lock === 'kick' && (part === 'chug' || part === 'power') && band.drums.on && !mute.drums && kickPlayed.length === steps) {
        const written = fit(((g.drums && g.drums[gLevel]) || {}).K || '', steps);
        if (kickPlayed !== written && /[^.]/.test(kickPlayed)) pat = Array.from(kickPlayed, (c, i) => (c === '.' ? '.' : pat[i] === 'A' ? 'A' : 'P')).join('');
      }
      // riffs v1 (Phase 3 step 3): a heavy guitar part that moves. Where the band has riffs (moments.js: the `riffs`
      // table and riffAt, which chooses and places the notes), a section may be played as one: the accents of a power
      // or chug part leave the root for other notes of the song's mode. Not at low energy, in a bar with two chords,
      // or under a director's figure. No table, no riffs: the part plays as it always did.
      const RT = !M && (part === 'power' || part === 'chug') && gLevel !== 'low' && segs.length === 1 ? moments() : null;
      // A finished tune keeps the riff it was heard with. In a loop or a lesson the guitar stays on the written chord.
      const riff = song.trackV2Id && !scored && !customStrum && RT && RT.riffAt ? RT.riffAt(__mods, song, { ...bar, si: sourceSection }, steps) : null;
      if (riff && riff.pat) pat = fit(riff.pat, steps);
      const isUkePart = part === 'uke_chunk' || part === 'uke_split' || part === 'uke_fan' || part === 'uke_tima';
      const isUke = band.gtr.voice === 'uke' || band.gtr.voice === 'baritone' || isUkePart;
      if (pocket && (part === 'chug' || part === 'power')) pat = part === 'power' ? kickPlayed.replace(/[^.]/g, 'A') : kickPlayed;
      // Outside the finished tunes, a sparse pattern still plays every chord written in the bar.
      if (!song.trackV2Id && !customStrum && !scored && segs.length > 1 && (part === 'chug' || part === 'power')) {
        const hits = Array.from(pat);
        for (const seg of segs) if (hits[seg.from] === '.') hits[seg.from] = 'A';
        pat = hits.join('');
      }
      const gtrTunNow = isUke ? activeUkeTuning(band.gtr.voice === 'baritone' ? 'baritone' : 'uke') : tuning || activeGuitarTuning();
      const gripFor = (ch, near) => {
        const pcs = chordPcs(ch, keyCtx);
        const bassPc = mod12(tonicPc(keyCtx) + (ch.bass != null ? ch.bass : ch.root));
        if (isUke) return ukuleleGrip(pcs, bassPc, near, gtrTunNow);
        return guitarGrip(pcs, bassPc, near, gtrTunNow) || guitarGrip(pcs, pcs[0], near, gtrTunNow) || powerGrip(pcs[0], gtrTunNow);
      };
      const pluck = (t, s, fret, v, muteAmt = 0, lv = null, midiShift = 0, up = false, lead = null) => {
        // heavy guitar v1: a power chord or a chug names its fret, so the engine can play that position's recording
        const event = { t, inst: who, k: 'pluck', s, n: (gtrTunNow[s] ?? STANDARD_TUNING[s] ?? 40) + fret + midiShift, v: lv != null ? Math.max(0.05, Math.min(1, v)) : f.vel(v), mute: muteAmt, ...(lv != null ? { lv } : null), ...(part === 'power' || part === 'chug' ? { fr: fret } : null) };
        // A symbol follows the scheduler's local spread into IntervalNib.
        // Structured clone omits it from both audio workers and saved data.
        if (up) event[Symbol.for('interval.ink.upstroke')] = true;
        if (lead) event.lead = lead;
        else hands?.take(event);
        push(event);
        st8.ringing[s] = event;
      };
      const chunkHit = (t, frets, v) => {
        const midS = Math.min(frets.length - 1, Math.max(0, Math.floor(frets.length / 2)));
        const n = (gtrTunNow[midS] ?? 64) + Math.max(0, frets[midS] || 0);
        for (let s = 0; s < 6; s++) st8.ringing[s] = false;
        push({ t, inst: who, k: 'chunk', n, v: Math.max(0.12, Math.min(1, v)) });
      };
      const damp = (t, s, fast) => {
        if (!st8.ringing[s]) return;
        const relMs = (part === 'chug' || part === 'power') && fast ? 22
          : (song.style === 'funk' || song.style === 'reggae' || song.style === 'ska') ? 42
          : fast ? 32
          : (song.style === 'ambient' || song.style === 'ballad' || song.style === 'shoegaze') ? 165
          : 95;
        const off = { t, inst: who, k: 'damp', s, fast: !!fast, relMs, t0: st8.ringing[s].t };
        if (st8.ringing[s].lead) off.lead = st8.ringing[s].lead;
        push(off);
        st8.ringing[s] = false;
      };
      // Each guitar has its own durations, rests and fret choices. An
      // edited change, strum or meter gives the bar back to the normal part.
      const duet = beat?.duet?.[bar.bi];
      const upper = who === 'gtr';
      const line = duet?.[upper ? 1 : 2];
      const carry = st8.lead;
      st8.lead = null;
      if (Array.isArray(line) && line.length && line.length <= 32 && !(line.length % 2) &&
          song.style === 'nwobhm' && keyCtx.mode === 'minor' && band.gtr.voice === 'heavy' &&
          part === 'power' && !customStrum && !scored && !bar.sec.riff && steps === 16 &&
          segs.length === 1 && segs[0].chord.root === duet[0] && segs[0].chord.q === '5' &&
          line.every((n,i) => Number.isInteger(n) && (i%2 ? n>0 : n===0 || n>=48 && n<=80)) &&
          line.reduce((sum,n,i) => sum + (i%2 ? n : 0),0) === 16) {
        const pulse = beat.hands?.rhythm?.[bar.bi];
        const backing = typeof pulse === 'string' && /^[AP.]{16}$/.test(pulse);
        // One separate rhythm hand. It follows the chart even when either
        // lead sits out. Leave all three parts to the normal editor on edits.
        if (backing && upper) {
          const tonic = tonicPc(keyCtx);
          const chord = powerGrip(mod12(tonic+duet[0]),gtrTunNow);
          const pedal = duet[0]===7 ? chord : powerGrip(tonic,gtrTunNow);
          for (let st=0; st<16; st++) {
            if (pulse[st]==='.') continue;
            const muted = pulse[st]==='P', shape = muted ? pedal : chord;
            const root = shape.findIndex(f=>f>=0);
            let next = st+1;
            while (next<16 && pulse[next]==='.') next++;
            const up = st%4===3;
            const t = stepTime(barStart,st) + (up ? .004 : .001);
            const strength = !muted ? .94 : up ? .76 : st%4 ? .81 : .88;
            const stop = stepTime(barStart,next) - (muted ? .012 : .021);
            for (let s=root; s<=root+(muted?0:1) && s<shape.length; s++) {
              const fr=shape[s];
              if (fr<0) continue;
              const hit = {t:t+(s-root)*.003,inst:'rhythm',k:'pluck',s,fr,n:gtrTunNow[s]+fr,
                v:Math.min(1,strength*velScale*(s===root?1:.81)),mute:muted ? (up ? .86 : .81) : 0};
              if (up) hit[Symbol.for('interval.ink.upstroke')] = true;
              hands?.take(hit);
              push(hit);
              push({inst:'rhythm',k:'damp',s,t:stop,t0:hit.t,relMs:muted?19:53});
            }
          }
        }
        if ((backing && song.playerRole==='twin-rhythm') ||
            song.playerRole === (upper ? 'twin-upper' : 'twin-lower')) return;
        const shift = mod12(tonicPc(keyCtx) - 4 + 6) - 6;
        let position = carry?.fr ?? (upper ? 10 : 9), st = 0, prior = carry;
        for (let i=0; i<line.length; i+=2) {
          const count = line[i+1], from = st;
          st += count;
          if (!line[i]) { prior = null; continue; }
          const n = line[i] + shift;
          // Prepare the bend on a string that can also play its target.
          const lift = upper && Array.isArray(beat.bends) && beat.bends.some(b=>b?.[0]===bar.bi && b[1]===st && b[2]===2);
          let string = -1, cost = Infinity;
          for (let s=0; s<gtrTunNow.length; s++) {
            const fret = n - gtrTunNow[s];
            if (fret<0 || fret>20) continue;
            // Keep the line in the two recorded positions when reachable.
            const move = Math.abs(fret-position) + (fret<8 || fret+(lift?2:0)>15 ? 8 : 0) + (prior && s!==prior.s ? 1.7 : 0);
            if (move<cost) { string=s; cost=move; }
          }
          if (string < 0) continue;
          const t = stepTime(barStart,from) + (upper ? .002 : .008) + f.offset(.35);
          const fret = n-gtrTunNow[string];
          const same = prior?.s === string;
          const interval = prior ? n-prior.n : 0;
          const dir = Math.sign(interval);
          const slur = same && dir && Math.abs(prior.n-n)<=2;
          const strength = count>=6 ? .87 : slur ? (upper ? .76 : .70) : from%4===0 ? .84 : .77;
          // Carry a connected line across the bar, including the leading
          // tone into the final E. Lift the hand before a written rest.
          const duration = count*stepSec - (line[i+2]===0 ? .024 : .006);
          pluck(t,string,fret,strength*velScale,0,null,0,!!(from%4),{dir,same:+same,duration,backed:backing});
          prior = st8.ringing[string];
          if (slur) {
            prior.swellMs = count>=6 ? 7 : 11;
            if (upper && Array.isArray(beat.bends) && beat.bends.some(b=>b?.[0]===bar.bi && b[1]===from && b[2]===interval))
              prior.lead.move = interval;
          }
          damp(t+duration,string,count<3);
          position = fret;
        }
        st8.lead = prior;
        return;
      }
      const strum = (t, frets, dir, v, muteAmt, nStrings, lv = null) => {
        const strings = frets.map((fr, s) => (fr >= 0 ? s : -1)).filter((s) => s >= 0);
        let use = dir === 'U' ? strings.slice().reverse().slice(0, nStrings || 4) : strings;
        const sweep = Math.max(0.006, 0.03 - v * 0.016) * (dir === 'U' ? 0.8 : 1);
        // strings not in this grip stop when the hand moves
        for (let s = 0; s < 6; s++) if (frets[s] < 0) damp(t - 0.012, s, true);
        use.forEach((s, i) => pluck(t + (sweep * i) / Math.max(1, use.length - 1), s, frets[s], v * (1 - i * 0.035), muteAmt, lv, 0, dir === 'U'));
      };

      // the hand v1: one touch for the bar (every string of every stroke from one recorded dynamic), and the stroke
      const clips = comp && !customStrum && part === 'funk';
      const touch = clips ? .39 + .035 * bar.energy : .52 + .06 * bar.energy;
      // (not the high-gain voice: its strokes are hit hard and whole, and its level after the amp follows the written strength)
      const hd = st8.hand, hum = Math.min(1, human), handOn = band.gtr.voice !== 'heavy';
      if (hd.bar !== idx) { hd.bar = idx; hd.barDb = 0.7 * hd.barDb + handGauss(hd.rng) * 0.6; }
      const stroke = (t, frets, st, c, v, nextT, first) => {
        const down = c !== 'U' && c !== 'u', soft = c === 'd' || c === 'u', d = down ? 'D' : 'U', r = hd.rng;
        const key = bar.si + '|' + pat + '|' + st;
        const h = hd.habits[key] || (hd.habits[key] = { lo: handDraw(r, HAND_MISS[d][0]) + (soft && down ? 1 : 0), hi: handDraw(r, HAND_MISS[d][1]) + (soft && !down ? 1 : 0), db: handGauss(r) * 0.8, dt: handGauss(r) * 0.004, gap: HAND_GAP[d] * Math.exp(handGauss(r) * 0.1), lift: 0.8 + r() * 0.1, bal: [0, 0, 0, 0, 0, 0].map(() => handGauss(r) * HAND_BALANCE) });
        const strings = frets.map((fr, s) => (fr >= 0 ? s : -1)).filter((s) => s >= 0);
        let lo = h.lo, hi = h.hi;
        if (r() < 0.22) { if (r() < 0.5) lo = Math.max(0, lo + (r() < 0.5 ? -1 : 1)); else hi = Math.max(0, hi + (r() < 0.5 ? -1 : 1)); }
        if (first || c === 'A') lo = 0; // a new chord, the bar's first stroke and an accent state the bass
        const least = Math.min(strings.length, soft ? 2 : 3);
        while (strings.length - lo - hi < least) { if (lo > 0 && (down || hi === 0)) lo--; else hi--; }
        const use = strings.slice(lo, strings.length - hi), order = down ? use : use.slice().reverse();
        hd.drift = 0.85 * hd.drift + handGauss(r) * 0.0015;
        // written strengths put an upstroke 5 to 6 dB under a downstroke; players put it about 2 under. Keep the plain
        // downstroke where it is written and bring the rest 45% of the way to it.
        const ref = 0.88 * velScale, vw = ref * Math.pow(Math.max(0.05, v) / ref, HAND_CONTRAST);
        const db = (h.db + hd.barDb + handGauss(r) * 0.5) * hum, vs = vw * Math.pow(10, db / 27);
        const gap = h.gap * Math.exp(handGauss(r) * 0.06) * Math.pow(10, -(db + 27 * Math.log10(Math.max(0.2, v) / 0.7)) / 60);
        const { offs, dbs } = handSweep(d, order.length, gap, db + 27 * Math.log10(vw / ref), () => handGauss(r));
        // the middle of the sweep sits on the beat
        const start = Math.max(0, t + (h.dt + hd.drift) * hum - offs[offs.length - 1] / 2);
        for (let s = 0; s < 6; s++) if (frets[s] < 0) damp(start - 0.012, s, true);
        order.forEach((s, j) => pluck(start + offs[j], s, frets[s], vs * Math.pow(10, (dbs[j] + h.bal[s] * hum) / 27), 0, touch, 0, !down));
        // between strokes: a shape with no open string is let go when there is time to (the chord falls about 20 dB)
        if (nextT - t >= HAND_LIFT && !strings.some((s) => frets[s] === 0)) { const tl = t + (nextT - t) * h.lift; strings.forEach((s, j) => damp(tl + j * 0.0015, s, false)); }
      };

      if (part === 'uke_chunk' || part === 'uke_split' || part === 'uke_fan') {
        // Conv 10 U2: authentic ukulele accompanist stroke parts (chunk backbeat, Formby split stroke, triplet/fan stroke)
        const UKE_PATS = {
          uke_chunk: {
            16: { low: 'D...X...D...X...', mid: 'D...X.u..uX.u...', high: 'D.u.X.u..uX.u.u.' },
            12: { low: 'D..X..D..X..', mid: 'D.uX.uD.uX.u', high: 'D.uX.uD.uX.u' },
          },
          uke_split: {
            16: { low: 'D.u.X.u.D.u.X.u.', mid: 'D.u.t.u.D.u.X.u.', high: 'D.u.X.u.t.u.X.u.' },
            12: { low: 'D.uX.uD.uX.u', mid: 'D.ut.uD.uX.u', high: 'D.uX.ut.uX.u' },
          },
          uke_fan: {
            16: { low: 'D...F...D...F...', mid: 'D.u.F.u.D.u.F.u.', high: 'F.u.X.u.F.u.X.u.' },
            12: { low: 'D..F..D..F..', mid: 'D.uF.uD.uF.u', high: 'F.uX.uF.uX.u' },
          },
        };
        const uTable = (UKE_PATS[part][steps] || UKE_PATS[part][16]);
        const uPat = fit(uTable[gLevel] || uTable.mid, steps);
        segs.forEach((seg) => {
          const frets = gripFor(seg.chord, gripPos);
          for (let st = seg.from; st < seg.to; st++) {
            const c = uPat[st];
            if (c === '.') continue;
            const t = stepTime(barStart, st) + f.offset(st === 0 ? 0.4 : 1) + (fC ? fC(st) : 0);
            const baseV = velScale * accent(st, sub) * (who === 'gtr2' ? 0.94 : 1);
            if (c === 'X') {
              chunkHit(t, frets, 0.84 * baseV);
            } else if (c === 't') {
              // Formby split thumb catch: crisp thumb on string 4 (s=0) + light upper catch
              pluck(t, 0, frets[0], 0.72 * baseV, 0.12, touch);
              if (frets.length >= 4) pluck(t + 0.012, 3, frets[3], 0.44 * baseV, 0.08, touch);
            } else if (c === 'F') {
              // Triplet / fan flourish: Index down -> Thumb down -> Index up inside one step
              const dt = Math.max(0.032, stepSec * 0.34);
              strum(t, frets, 'D', 0.84 * baseV, 0, 4, touch);
              pluck(t + dt, 0, frets[0], 0.68 * baseV, 0, touch);
              strum(t + dt * 2, frets, 'U', 0.66 * baseV, 0, 3, touch);
            } else {
              let nx = st + 1; while (nx < steps && uPat[nx] === '.') nx++;
              const v = (c === 'D' ? 0.84 : 0.62) * baseV;
              stroke(t, frets, st, c, v, stepTime(barStart, nx), st === seg.from);
            }
          }
        });
      } else if (part === 'uke_tima') {
        // Conv 10 U2: authentic 4-string T-I-M-A fingerpicking (0=G string/Thumb, 1=C/Index, 2=E/Middle, 3=A/Ring)
        const TIMA = {
          16: { low: '0.1.2.3.0.1.2.3.', mid: '0.1.2.3.1.2.3.1.', high: '0123213201232132' },
          12: { low: '0.1.2.3.2.1.', mid: '012321012321', high: '012312012321' },
        };
        const tPat = fit(((TIMA[steps] || TIMA[16])[gLevel]) || TIMA[16].mid, steps);
        segs.forEach((seg) => {
          const frets = gripFor(seg.chord, gripPos);
          for (let st = seg.from; st < seg.to; st++) {
            const c = tPat[st];
            if (c === '.') continue;
            const s = Math.min(frets.length - 1, Number(c));
            if (!(s >= 0) || frets[s] < 0) continue;
            const t = stepTime(barStart, st) + f.offset(st === 0 ? 0.4 : 1);
            const isThumb = s === 0;
            pluck(t, s, frets[s], (isThumb ? 0.80 : 0.64) * velScale * accent(st, sub), 0, touch);
          }
        });
      } else if (part === 'strum' || part === 'funk') {
        segs.forEach((seg, j) => {
          const frets = (clips && comp(chordPcs(seg.chord, keyCtx), true)) ||
            (!riff && brainGrips?.[barSegOffset[idx] + j]) || gripFor(seg.chord, part === 'funk' ? 7 : gripPos);
          const start = events.length;
          const top = part === 'funk' ? frets.map((fr, s) => (s < 2 ? -1 : fr)) : frets;
          for (let st = seg.from; st < seg.to; st++) {
            const c = pat[st];
            if (c === '.') continue;
            const t = stepTime(barStart, st) + f.offset(st === 0 ? 0.4 : 1) + (fC ? fC(st) : 0);
            const down = c === 'D' || c === 'd' || c === 'C' || c === 'A' || (c === 'm' && st % 2 === 0);
            const v = (c === 'D' || c === 'A' || c === 'C' ? 0.88 : c === 'U' ? 0.68 : 0.5) *
              velScale * accent(st, sub) * (who === 'gtr2' ? 0.94 : 1) * (clips ? .71 : 1);
            if ((c === 'm' || c === 'X') && isUke) chunkHit(t, top, Math.max(0.65, v * 1.2));
            else if (c === 'm') strum(t, top, down ? 'D' : 'U', v, 1, 4, handOn ? touch : null);
            else if (!handOn) {
              strum(t, top, down ? 'D' : 'U', v, 0, 4);
              if (c === 'C') for (let s = 0; s < 6; s++) if (top[s] >= 0) damp(t + stepSec * 0.9, s, true);
            } else {
              let nx = st + 1; while (nx < steps && pat[nx] === '.') nx++;
              const chop = c === 'C' || clips;
              const direction = chop && part === 'funk' && st%2 ? 'U' : c;
              stroke(t, top, st, direction, v, chop ? t : stepTime(barStart, nx), st === seg.from);
              if (chop) for (let s = 0; s < 6; s++) if (top[s] >= 0) damp(t + stepSec * (c==='U' ? .64 : .9), s, true);
            }
          }
          if (seg === entry) for (let i = start; i < events.length; i++) {
            if (events[i].k === 'pluck' && events[i].t < entryTime) events[i].t = entryTime;
          }
        });
      } else if (part === 'arp' || part === 'travis' || part === 'finger') {
        const FINGER6 = {
          16: { low: 'b...1.2.3.2.1...', mid: 'b.1.2.3.2.1.2.3.', high: 'b.123.21b.123.21' },
          12: { low: 'b.1.2.3.2.1.', mid: 'b12321b12321', high: 'b12321b12321' },
        };
        const FINGER4 = {
          16: { low: '0.1.2.3.0.1.2.3.', mid: '0.1.2.3.1.2.3.1.', high: '0123213201232132' },
          12: { low: '0.1.2.3.2.1.', mid: '012321012321', high: '012312012321' },
        };
        // Leave headroom in the amp for the slow arpeggio. Dig in on
        // the second chorus without pulling down the soloist's fader.
        const slow = compound && comp && part === 'arp';
        const touch = slow ? (bar.energy>=4 ? .88 : .74) : 1;
        const ap = scored || answer || (part === 'finger'
          ? fit(((isUke ? FINGER4 : FINGER6)[steps] || (isUke ? FINGER4 : FINGER6)[16])[gLevel], steps)
          : part === 'arp' ? fit((ARP[steps] || ARP[16])[gLevel], steps) : fit(TRAVIS[steps] || TRAVIS[16], steps));
        segs.forEach((seg) => {
          const frets = (slow && comp(chordPcs(seg.chord, keyCtx), false)) || gripFor(seg.chord, gripPos);
          const sounding = frets.map((fr, s) => (fr >= 0 ? s : -1)).filter((s) => s >= 0);
          const bassS = sounding[0];
          const trebles = sounding.slice(-3);
          for (let s = 0; s < 6; s++) if (frets[s] < 0) damp(stepTime(barStart, seg.from) - 0.01, s, true);
          for (let st = seg.from; st < seg.to; st++) {
            const c = ap[st];
            if (c === '.') continue;
            let s;
            if (part === 'finger' && isUke) s = Math.min(frets.length - 1, Number(c));
            else if (c === 'b') s = bassS;
            else if (c === 'a') s = sounding[Math.min(sounding.length - 1, sounding.indexOf(bassS) + (bassS === 0 ? 2 : 1))];
            else if (part === 'finger') s = trebles[Math.min(trebles.length - 1, Math.max(0, Number(c) - 1))];
            else if (part === 'travis') s = Math.min(5, Number(c) - 1);
            else if (!scored && sounding.length > 1) {
              // A five-string figure on a smaller grip turns back through
              // the chord instead of repeating the highest note in place.
              const top = sounding.length - 1;
              s = sounding[top - Math.abs((Number(c) - 1) % (top * 2) - top)];
            } else s = sounding[Math.min(sounding.length - 1, Number(c) - 1)];
            if (s == null || frets[s] < 0) continue;
            const t = stepTime(barStart, st) + f.offset(st === 0 ? 0.4 : 1);
            const isBass = c === 'b' || c === 'a' || (part === 'finger' && isUke && s === 0);
            const attack = seg === entry ? Math.max(entryTime, t) : t;
            const velocity = (isBass ? .80 : .62) * velScale * touch * (part === 'finger' ? accent(st, sub) : 1);
            pluck(attack, s, frets[s], velocity, part === 'travis' && isBass ? .35 : 0);
            if (slow) {
              // Lift the finger as the next string speaks. Never carry the
              // old seventh over a change, even at a split chord or loop.
              let next = st + 1;
              while (next < seg.to && ap[next] === '.') next++;
              const lift = Math.min(t + stepSec * 3.3, barStart + next * stepSec + .045,
                barStart + seg.to * stepSec - .085);
              // Brush a neighbouring third or sixth on an exposed upbeat.
              // Keep the written onset and leave the next chord clear.
              const release = Math.max(attack + .025, lift);
              if (!isBass && st % sub && next - st >= sub && release - attack > .16) {
                const other = sounding.find(j => j > s && [3,4,8,9].includes(
                  gtrTunNow[j] + frets[j] - gtrTunNow[s] - frets[s]));
                if (other != null) {
                  pluck(attack + .012, other, frets[other], velocity * .78);
                  damp(release - .018, other, false);
                }
              }
              damp(release, s, false);
            }
            if (part === 'travis' && st === seg.from && gLevel !== 'low') pluck(t + 0.004, 5, frets[5] >= 0 ? frets[5] : 0, 0.55 * velScale);
          }
        });
      } else if (part === 'power' || part === 'chug') {
        segs.forEach((seg) => {
          const pcs = chordPcs(seg.chord, keyCtx);
          const rootPc = mod12(tonicPc(keyCtx) + (seg.chord.bass != null ? seg.chord.bass : seg.chord.root));
          const chugTun = gtrTunNow;
          const frets = powerGrip(rootPc, chugTun, true);
          // Outside the finished tunes, the upper string plays the chord's own fifth, flat or sharp, and rests when a slash note has none.
          const above = frets.findIndex((fr) => fr >= 0) + 1;
          if (!song.trackV2Id && frets[above] >= 0 && !pcs.some((pc) => mod12(pc - rootPc) === 7)) {
            const bend = pcs.some((pc) => mod12(pc - rootPc) === 6) ? -1 : pcs.some((pc) => mod12(pc - rootPc) === 8) ? 1 : 0;
            if (seg.chord.bass == null && bend) frets[above] = frets[above] + bend < 0 ? -1 : frets[above] + bend;
            else if (seg.chord.bass != null) frets[above] = -1;
          }
          let dt = style.downtune || 0;
          if (dt) {
            const s0 = frets.findIndex((fr) => fr >= 0);
            if (s0 >= 0) {
              const base = (chugTun[s0] ?? STANDARD_TUNING[s0] ?? 40) + frets[s0];
              while (base + dt > 34 && base + dt - 12 >= 23) dt -= 12;
            }
          }
          for (let st = seg.from; st < seg.to; st++) {
            const c = pat[st];
            if (c === '.') {
              // Thall noise-gate choke: pitch-black dead stop right after a hit
              if (style.thall && st > seg.from && pat[st - 1] !== '.') {
                const tDamp = stepTime(barStart, st) - 0.008;
                for (let s = 0; s < 6; s++) damp(tDamp, s, true);
              }
              continue;
            }
            const t = stepTime(barStart, st) + f.offset(st === 0 ? 0.3 : 0.7) + (fK && style.gtr.lock === 'kick' && (kickPlayed[st] || '.') !== '.' ? fK(st) : fC ? fC(st) : 0);
            const pm = c === 'P' || (pocket && part === 'chug');
            const v = (pm ? 0.8 : 0.95) * velScale;
            if (riff && !pm && !style.thall) { const grip = riff.grip(c, seg.chord, frets); if (grip) { strum(t, grip, 'D', v, 0, 3); continue; } }
            if (part === 'chug' && pm) {
              if (hands?.stroke(who, bar, pat, st, t, frets, v, pluck, damp, gLevel !== 'low', gtrTunNow)) continue;
              // chug: just the root string (plus fifth at higher energy), tightly muted
              const s0 = frets.findIndex((fr) => fr >= 0);
              for (let s = 0; s < 6; s++) if (s !== s0 && s !== s0 + 1) damp(t - 0.005, s, true);
              pluck(t, s0, frets[s0], v, style.thall ? 0.91 : 0.88, null, dt);
              // The pick catches more of the fifth on the accent. On the
              // quicker answers brush it lightly and let the low string lead.
              const brush = band.gtr.voice !== 'heavy' ? .9 : st % 4 === 0 ? .82 : who === 'gtr2' ? .46 : .58;
              if (gLevel !== 'low' && frets[s0 + 1] >= 0) pluck(t + 0.003, s0 + 1, frets[s0 + 1], v * brush, style.thall ? 0.91 : 0.88, null, dt);
            } else if (style.thall) {
              // Thall ringing accent: subterranean root + fifth + dissonant b9/tritone grind + pitch-pedal bend
              const s0 = frets.findIndex((fr) => fr >= 0);
              for (let s = 0; s < 6; s++) if (frets[s] < 0) damp(t - 0.008, s, true);
              if (s0 >= 0) {
                pluck(t, s0, frets[s0], Math.min(1, v * 1.04), 0, null, dt);
                if (frets[s0 + 1] >= 0) pluck(t + 0.004, s0 + 1, frets[s0 + 1], v * 0.92, 0, null, dt);
                if (frets[s0 + 2] >= 0) {
                  // On double-tracked gtr2 or off-beat lurches, grind a minor-2nd (+13) or tritone (+6) dissonance
                  const diss = (who === 'gtr2' && gLevel === 'high') ? 1 : (st > 0 && gLevel !== 'low') ? -6 : 0;
                  pluck(t + 0.008, s0 + 2, frets[s0 + 2], v * 0.8, 0, null, dt + diss);
                }
                // Iconic Buster Odeholm pitch-shifter dive or +1 semitone whine on held accents
                const held = st + 1 < seg.to && pat[st + 1] === '.';
                if (held) {
                  const bendT = t + stepSec * 0.42;
                  const lastAccent = st >= steps - 4 && gLevel === 'high';
                  const semi = lastAccent ? -12 : st === 0 ? -1 : 1;
                  const glide = lastAccent ? 140 : st === 0 ? 95 : 70;
                  push({ t: bendT, inst: who, k: 'bend', s: s0, semi, glide });
                  if (frets[s0 + 1] >= 0) push({ t: bendT, inst: who, k: 'bend', s: s0 + 1, semi, glide });
                  if (frets[s0 + 2] >= 0) push({ t: bendT, inst: who, k: 'bend', s: s0 + 2, semi, glide });
                }
              }
            } else if (dt) {
              const strings = frets.map((fr, s) => (fr >= 0 ? s : -1)).filter((s) => s >= 0);
              for (let s = 0; s < 6; s++) if (frets[s] < 0) damp(t - 0.012, s, true);
              strings.forEach((s, i) => pluck(t + (0.012 * i) / Math.max(1, strings.length - 1), s, frets[s], v * (1 - i * 0.035), pm ? 0.75 : 0, null, dt));
            } else strum(t, frets, 'D', v, pm ? 0.75 : 0, 3);
          }
        });
      } else if (part === 'boogie') {
        segs.forEach((seg) => {
          const rootPc = mod12(tonicPc(keyCtx) + seg.chord.root);
          let s0 = 0;
          const chugTun = activeGuitarTuning();
          let fr = mod12(rootPc - chugTun[0]);
          if (fr > 5) { s0 = 1; fr = mod12(rootPc - chugTun[1]); }
          const shape = gLevel === 'high' ? [2, 2, 4, 4, 5, 5, 4, 4] : [2, 2, 4, 4, 2, 2, 4, 4];
          const swung = sub === 3 ? [0, 2, 3, 5, 6, 8, 9, 11] : [0, 2, 4, 6, 8, 10, 12, 14];
          swung.forEach((st, i) => {
            if (st < seg.from || st >= seg.to) return;
            const t = stepTime(barStart, st) + f.offset(st === 0 ? 0.3 : 1);
            const v = (i % 2 === 0 ? 0.85 : 0.7) * velScale;
            pluck(t, s0, fr, v, 0.4);
            pluck(t + 0.006, s0 + 1, fr + shape[i], v * 0.95, 0.4);
          });
        });
      }
    }

    // Write expressive piano after the other players. It can answer the
    // actual strokes and fills without advancing another player's clock.
    const hand = memory ? [] : null;
    // ── keys ──
    if (!trio && band.keys.on && !mute.keys) {
      const part = (bar.sec.parts && bar.sec.parts.keys) || band.keys.part || style.keys.part;
      const kLevel = levelFor(bar.energy, band.keys.busy);
      const f = feel.keys;
      const kRole = synthRole(keysVoice);
      // strings v2: the string section bows each part its own way (kArt: sus, spic, pizz, trem) and can swell into a
      // held chord (kAtk, seconds): long notes sustained, soft ones eased in; eighths and comping spiccato; a quiet
      // arpeggio and a ballad's left hand pizzicato; the bar before a louder section tremolo, the classic build
      const bowed = keysVoice === 'strings';
      let kArt = null, kAtk = 0, keyStart = -Infinity;
      // in a high-gain band the section digs in to be heard (Power Metal, chosen by Owner at this level); the guitar's
      // sound names the genre, so this holds with the guitar muted too
      // and in an acoustic band it plays under the guitar, not over it (Owner, the folk ground: "a little too loud")
      // (a level, `g`, not a harder bow: the bow's dynamic is the section's, `lv`, so a chord never flips between the
      // soft and the loud recording on a whim of velocity; Owner, round three: "the dynamics still feel stilted")
      const bowG = !bowed ? 1 : band.gtr.voice === 'acoustic' || band.gtr.voice === 'nylon' ? 0.42 : 1;
      const bowLv = bar.energy <= 2 ? 0.4 : 0.9;
      const note = (t, n, v, len) => {
        if (t < keyStart) { len = Math.max(.01, len - (keyStart - t)); t = keyStart; }
        const on = { t, inst: 'keys', k: 'on', n, v: Math.min(1, v) }; if (kArt) { on.art = kArt; on.lv = bowLv; if (bowG !== 1) on.g = bowG; if (kAtk) on.atk = kAtk; if (kAtk <= 0.03 && kArt !== 'spic' && kArt !== 'pizz') on.sk = 1; } push(on); const off = { t: t + len, inst: 'keys', k: 'off', n }; const nk = kArt === 'spic' || kArt === 'pizz' ? (off.art = kArt) + n : n;
        // the same key struck again: the earlier note ends there (its off would otherwise land after the new note's
        // start and silence it)
        if (keyPairs) keyPairs.set(on, { nk, off });
        else {
          const was = keysOff.get(nk);
          if (was && was.t > t) was.t = Math.max(t - 0.002, was.t0 ?? 0);
          keysOff.set(nk, off);
        }
        off.t0 = t;
        push(off); return off; };
      const sUp = bowed && !!next && next.si !== bar.si && next.energy > bar.energy && next.energy >= 4;
      const piano = keysVoice === 'piano' || keysVoice === 'ep' || !!(SYNTHS[keysVoice] && SYNTHS[keysVoice][2]);
      const O = kRole === 'organ' ? ORGANIST[keysVoice] : null;
      const supporting = O && band.gtr.on && !mute.gtr && guitarPart !== 'none' && ['pad','block','comp'].includes(part);
      // a grace smear into the top of some chords: the top note crushed from a semitone below
      const smearTop = (vc) => (O && O.smear && orgRnd() < O.smear * (bar.energy >= 3 ? 1 : 0.5) ? Math.max(...vc) : -1);
      if (O) {
        const turn = next && next.si !== bar.si, ne = next ? next.energy : bar.energy;
        // drawbars at the section's downbeat (and the song's first bar, whatever the organ was left on)
        const rg = orgReg(O, bar.energy);
        // Behind a guitarist, draw less of the high mixture and the 16'
        // bass partial. Save the bright, percussive registration for solos.
        if (supporting) {
          rg.bars[0] = Math.min(5, rg.bars[0]);
          // Keep the 5⅓' fifth behind the 8' pitch in a close chord.
          if (compound) rg.bars[1] = Math.min(2, rg.bars[1]);
          for (let i = 3; i < 9; i++) rg.bars[i] = Math.min(rg.bars[i], i === 3 ? 5 : 2);
          rg.perc = null;
        }
        const scanner = supporting ? 'C1' : undefined;
        const rk = rg.bars.join('') + !!rg.perc + (scanner || '');
        if (rk !== orgState.reg) { push({ t: barStart, inst: 'keys', k: 'reg', bars: rg.bars, perc: rg.perc, scanner }); orgState.reg = rk; }
        // the rotary: up a beat ahead of a fast section, down on the downbeat of a slow one, fast on a final hold
        const want = bar.energy >= O.fast;
        if (want !== rotFast) { push({ t: barStart, inst: 'keys', k: 'rot', fast: want }); rotFast = want; }
        if (turn && ne >= O.fast && !rotFast) { push({ t: barStart + Math.max(0, barSec - Math.max(spb, 0.7)), inst: 'keys', k: 'rot', fast: true }); rotFast = true; }
        // the pedal: this bar's level, then a crescendo (or an easing off) through the last bar of a section
        const ex = (ORG_EXPR[bar.energy] || 0.8) + (O.ex || 0);
        const breathe = supporting && compound;
        if (!breathe && orgState.expr !== ex) { push({ t: barStart, inst: 'keys', k: 'expr', v: ex, sec: 0.25 }); orgState.expr = ex; }
        if (breathe) {
          // The tonewheel has no velocity-sensitive attack. Ease the
          // expression pedal into long chords, then make room for a reply.
          const start = part === 'comp' ? (writtenKeys || fit(g.strum[kLevel], steps)).search(/[DCU]/) : 0;
          if (start >= 0) {
            const at = stepTime(barStart, start);
            const space = handoff == null ? (steps - start) * stepSec : handoff - at;
            push({ t: barStart, inst: 'keys', k: 'expr', v: ex * .66, sec: .055 });
            push({ t: at + Math.min(.08, space * .16), inst: 'keys', k: 'expr', v: ex, sec: Math.min(.32, space * .18) });
            push({ t: at + space * .64, inst: 'keys', k: 'expr', v: ex * .72, sec: Math.min(.24, space * .14) });
            orgState.expr = -1;
          }
        } else if (turn && ne !== bar.energy) {
          const nx = (ORG_EXPR[ne] || 0.8) + (O.ex || 0), up = ne > bar.energy;
          push({ t: barStart + (up ? 0 : barSec / 2), inst: 'keys', k: 'expr', v: up ? Math.min(1, nx + 0.06) : nx, sec: up ? barSec : barSec / 2 });
          orgState.expr = -1;
        }
        // a palm glissando up the scale into a louder section: the last beat, landing just before the downbeat
        if (O.gliss && turn && ne >= 4 && ne > bar.energy && !writtenKeys && orgRnd() < O.gliss) {
          const sc = (MODES[keyCtx.mode] || MODES.major).steps.map((x) => mod12(tonicPc(keyCtx) + x));
          const run = [];
          for (let n = 65; n <= 86; n++) if (sc.includes(mod12(n))) run.push(n);
          const w = Math.min(spb, 0.42), at = barStart + barSec - w - 0.02;
          run.forEach((n, i) => note(at + (w * i) / run.length, n, 0.55 + 0.3 * (i / run.length), 0.06));
        }
      }
      // bowed and blown sounds hold a common tone across the change instead of re-attacking it
      const sustains = !piano && (keysVoice === 'strings' || (!!kRole && kRole !== 'arp' && kRole !== 'chip'));
      segs.forEach((seg, segIdx) => {
        const pcs = chordPcs(seg.chord, keyCtx);
        const kSlot = barSegOffset[idx] + segIdx;
        keyStart = seg === entry ? entryTime : -Infinity;
        if (seg === entry) padHeld = new Map();
        const count = bar.energy >= 4 ? 4 : 3;
        let voicing = segmentKeys(kSlot);
        if (!voicing) {
          voicing = brainKeys?.[kSlot] || keysVoicing(pcs, prevKeys, 52, 79, count);
          if (voicing.length > count) {
            // Preserve the third and seventh through every inversion.
            // The bass can cover the root when the fifth is altered.
            const fifth = mod12(pcs[0] + 7);
            const omit = pcs.includes(fifth) ? fifth : pcs[0];
            voicing = voicing.filter(n => mod12(n) !== omit).slice(0, count);
          }
        }
        prevKeys = voicing;
        const segT = stepTime(barStart, seg.from);
        // the segment ends where its last step ends (stepTime of the fractional step seg.to - 0.001 is already the next
        // step's time, so adding a step ran every held chord a sixteenth into the next one: the overlap soured the
        // change, defeated the ties, and the old chord's late note-off then silenced the re-struck note. Owner, strings
        // v2 rounds three and four: "sour overlap", "goes quiet or silences at strange times")
        const segEnd = handoff ?? (stepTime(barStart, seg.to - 1) + stepSec);
        const lhRoot = bassNote(mod12(tonicPc(keyCtx) + (seg.chord.bass ?? seg.chord.root)), 45, band.bass.on ? 40 : 33, band.bass.on ? 52 : 45);
        const fifth = lhRoot + 7;
        if (memory && !context[kSlot].rest && ['comp','block','ballad','pad','pulse','arp'].includes(part)) {
          const r = context[kSlot];
          hand.push({ slot: kSlot, from: seg.from, to: seg.to, pitches: voicing, pcs, part,
            bass: r.bass, left: lhRoot, low: bassNote(r.bassPc, 42, 33, 47),
            energy: r.energy, recall: memory[kSlot], written: r.top != null,
            approach: ['authentic','plagal','deceptive','tonicization'].includes(brainAnalysis?.[kSlot]?.cadence) });
          return;
        }
        // the way this part is bowed, and how long a sustained note takes to swell in: only a slow song's quiet pad eases
        // in, and gently (Owner, 6 Dec: Disco's "attack glides in too slowly for the song" at a third of a second)
        if (bowed) { kArt = part === 'arp' ? (kLevel === 'low' ? 'pizz' : 'spic') : /^(pulse|comp|bubble)$/.test(part) ? 'spic' : sUp && part !== 'ballad' ? 'trem' : 'sus'; kAtk = kArt === 'trem' ? 0.08 : kArt !== 'sus' ? 0 : part === 'pad' && song.tempo < 80 ? (bar.energy <= 2 ? 0.12 : 0.06) : part === 'ballad' ? 0.1 : 0.03; }
        if (part === 'pad') {
          const trem = sUp;
          // a loud, straight, quick song: the top line drives in spiccato octaves (below), and the held chord steps back
          // under them (Owner, round five: "the sustains are loud in the mix, and the stabs are quiet")
          const drive = bowed && !trem && bar.energy >= 4 && sub === 4 && (swing || 0) < 0.1 && song.tempo >= 100;
          const v = (0.5 + bar.energy * 0.06) * f.vel(1) * (trem ? 1.12 : drive ? 0.7 : 1);
          const held = new Map();
          const sm = smearTop(voicing);
          // a held chord lets go as the next arrives (the 0.13 s overlap of round three soured the changes)
          const tail = 0.03;
          voicing.forEach((n, i) => {
            const prev = sustains && !trem ? padHeld.get(n) : null;
            if (prev && Math.abs(prev.t - (segT + tail)) < 0.08) { prev.t = segEnd + tail; held.set(n, prev); return; }
            const t = segT + f.offset(0.5) + i * 0.004, d = n === sm ? 0.06 : 0;
            if (d) note(t, n - 1, v * 0.9, 0.07);
            held.set(n, note(t + d, n, v, segEnd + tail - segT - d));
          });
          padHeld = trem ? new Map() : held;
          if (bar.energy >= 4 || (piano && !band.bass.on)) note(segT + f.offset(0.5), piano ? lhRoot : voicing[0] - 12, v * 0.8, segEnd + tail - segT);
          if (drive) {
            // a loud, straight, quick song: the top line drives in spiccato octaves over the held chord (disco's string
            // chops, symphonic metal's ostinato), eighths, the downbeats leaned on
            kArt = 'spic'; kAtk = 0;
            const top = Math.max(...voicing);
            for (let st = seg.from; st < seg.to; st += 2) { const t = stepTime(barStart, st) + f.offset(1); for (const n of [top, top + 12]) note(t, n, f.vel(0.55 * velScale * accent(st, sub)), stepSec * 1.6); }
          }
        } else if (part === 'block') {
          // half-note chords with the root under them; pedal lifts at the chord change
          const v = (0.48 + bar.energy * 0.06);
          const hits = seg.to - seg.from >= steps && kLevel !== 'low' ? [seg.from, seg.from + Math.round(steps / 2)] : [seg.from];
          hits.forEach((st, k) => {
            const t = stepTime(barStart, st) + f.offset(0.6) + (fC ? fC(st) : 0);
            const len = segEnd + 0.02 - t;
            const sm = k ? -1 : smearTop(voicing);
            voicing.forEach((n, i) => { const d = n === sm ? 0.06 : 0; if (d) note(t + i * 0.006, n - 1, f.vel(v * 0.9), 0.07); note(t + i * 0.006 + d, n, f.vel(v * (k ? 0.85 : 1)), len - d); });
            note(t, lhRoot, f.vel(v * 0.9), len);
          });
        } else if (part === 'ballad') {
          // broken left hand under a held right-hand chord
          const v = 0.42 + bar.energy * 0.06;
          const t0 = segT + f.offset(0.5);
          voicing.forEach((n, i) => note(t0 + 0.01 + i * 0.012, n, f.vel(v * 0.85), segEnd + 0.02 - t0));
          if (bowed) { kArt = 'pizz'; kAtk = 0; } // the cellos pluck the broken left hand
          const fig = kLevel === 'low' ? [lhRoot, fifth] : kLevel === 'mid' ? [lhRoot, fifth, lhRoot + 12, fifth] : [lhRoot, fifth, lhRoot + 12, lhRoot + 12 + ((QUALITIES[seg.chord.q] || QUALITIES.maj).iv[1] || 4), fifth + 12, lhRoot + 12, fifth];
          const every = Math.max(1, Math.round(((seg.to - seg.from) / fig.length)));
          for (let k = 0; k < fig.length; k++) {
            const st = seg.from + k * every;
            if (st >= seg.to) break;
            const t = stepTime(barStart, st) + f.offset(1);
            note(t, fig[k], f.vel(v * (k === 0 ? 0.95 : 0.7) * accent(st, sub)), segEnd + 0.02 - t);
          }
        } else if (part === 'pulse') {
          // eighth-note chords, the left hand on the strong beats
          const v = 0.45 + bar.energy * 0.05;
          const every = sub === 4 ? 2 : sub === 3 ? 3 : 3;
          for (let st = seg.from; st < seg.to; st += every) {
            const t = stepTime(barStart, st) + f.offset(1) + (fC ? fC(st) : 0);
            const len = stepSec * every * 0.8;
            voicing.forEach((n) => note(t, n, f.vel(v * accent(st, sub)), len));
            if (st % (sub * 2) === 0) note(t, lhRoot, f.vel(v * 0.9), stepSec * sub * 1.8);
          }
        } else if (part === 'comp') {
          const pat = writtenKeys || fit(g.strum[kLevel], steps);
          for (let st = seg.from; st < seg.to; st++) {
            const c = pat[st];
            if (c === '.' || c === 'm' || c === 'u' || c === 'd') continue;
            const t = stepTime(barStart, st) + f.offset(1) + (fC ? fC(st) : 0);
            const clipped = keysVoice === 'ep' && guitarPart === 'funk';
            const gate = clipped ? (c === 'C' ? 1.1 : .85) : c === 'C' ? 1.5 : writtenKeys ? c === 'D' ? 7.4 : 3.2 : 2.2;
            const len = Math.min(stepSec * gate, segEnd - t);
            const v = (c === 'U' ? 0.5 : 0.68) * velScale * accent(st, sub);
            voicing.forEach((n, i) => note(t + (piano ? i * 0.003 : 0), n, f.vel(v), len));
            if (piano && st === seg.from && !band.bass.on) note(t, lhRoot, f.vel(v), segEnd - t);
          }
        } else if (part === 'bubble') {
          // the reggae organ bubble: a low chord on the e and the a of each beat framing a higher one on the &, all
          // short and right on the grid (a triplet feel: low on the second triplet, high on the third)
                    const lo = voicing.slice(0, 3).map((n) => n - 12), hiQ = sub === 3 ? 2 : sub / 2;
          for (let st = seg.from; st < seg.to; st++) {
            const q = st % sub;
            if (!q || (kLevel === 'low' && q !== hiQ)) continue;
            const t = stepTime(barStart, st) + f.offset(1);
            (q === hiQ ? voicing : lo).forEach((n) => note(t, n, f.vel((q === hiQ ? 0.62 : 0.54) * velScale), stepSec * 0.55));
          }
        } else if (part === 'arp') {
          const notes = voicing.concat(voicing[0] + 12);
          const order = notes.concat(notes.slice(1, -1).reverse());
          let i = 0;
          const every = sub === 4 ? (kLevel === 'high' ? 1 : 2) : sub === 6 ? 2 : 1;
          for (let st = seg.from; st < seg.to; st += every) {
            const n = order[i++ % order.length];
            const t = stepTime(barStart, st) + f.offset(1);
            note(t, n, f.vel(0.55 * velScale * accent(st, sub)), stepSec * every * 1.6);
          }
        }
      });
    }

    // ── synth ── (synth engine v1: the fifth player, for lines that call and answer, riffs, arpeggios, stabs and pads)
    // (a resting string section comes in on a tremolo in the bar before the louder section, the classic entrance)
    if (syn.on && synVoice && !mute.synth && !(synVoice === 'strings' && bar.energy <= 2 && band.keys.on && !mute.keys && !(next && next.si !== bar.si && next.energy > bar.energy && next.energy >= 4))) {
      const part = (bar.sec.parts && bar.sec.parts.synth) || syn.part || 'pad';
      const sLevel = levelFor(bar.energy, syn.busy);
      const f = feel.synth;
      const sRole = synthRole(synVoice);
      const mono = sRole === 'lead' || sRole === 'bass';
      // strings v2: the string section as the fifth player, bowed the way its part asks (a pad sustained, tremolo in the
      // bar before a louder section; stabs, riffs and loud arpeggios spiccato, quiet ones pizzicato; a line legato), the
      // recorded dynamic the section's; beside another chordal player it rests in the quiet sections and enters as the
      // song lifts, as an arranger brings the strings in at the first chorus
      const sBow = synVoice === 'strings';
      const sArt = !sBow ? null : part === 'pad' ? (next && next.si !== bar.si && next.energy > bar.energy && next.energy >= 4 ? 'trem' : 'sus') : part === 'stabs' || part === 'riff' ? 'spic' : part === 'arp' || part === 'chip' ? (sLevel === 'low' ? 'pizz' : 'spic') : 'sus';
      const snote = (t, n, v, len, x) => {
        const on = { t, inst: 'synth', k: 'on', n, v: Math.max(0.05, Math.min(1, v)) }; if (x) Object.assign(on, x);
        if (sArt) { on.art = sArt; on.lv = bar.energy <= 2 ? 0.4 : 0.9; if (sArt === 'sus' || sArt === 'trem') { if (song.tempo < 80 && bar.energy <= 2 && part === 'pad') on.atk = 0.12; else { on.atk = 0.03; on.sk = 1; } } }
        push(on); const off = { t: t + len, inst: 'synth', k: 'off', n };
        const nk = sArt === 'spic' || sArt === 'pizz' ? (off.art = sArt) + n : n, was = synOff.get(nk);
        if (was && was.t > t) was.t = Math.max(t - 0.002, was.t0 ?? 0); off.t0 = t; synOff.set(nk, off);
        push(off); return off; };
      const tAt = (st) => stepTime(barStart, Math.floor(st)) + (st - Math.floor(st)) * stepSec;
      const scale = (MODES[keyCtx.mode] || MODES.major).steps.map((x) => mod12(tonicPc(keyCtx) + x));
      segs.forEach((seg) => {
        const pcs = chordPcs(seg.chord, keyCtx);
        const segT = stepTime(barStart, seg.from);
        // the segment ends where its last step ends (stepTime of the fractional step seg.to - 0.001 is already the next
        // step's time, so adding a step ran every held chord a sixteenth into the next one: the overlap soured the
        // change, defeated the ties, and the old chord's late note-off then silenced the re-struck note. Owner, strings
        // v2 rounds three and four: "sour overlap", "goes quiet or silences at strange times")
        const segEnd = stepTime(barStart, seg.to - 1) + stepSec;
        const root = mod12(tonicPc(keyCtx) + seg.chord.root);
        const qiv = (QUALITIES[seg.chord.q] || QUALITIES.maj).iv;
        if (part === 'pad' || part === 'stabs') {
          let voicing = keysVoicing(pcs, prevSyn, part === 'pad' ? 55 : 60, part === 'pad' ? 81 : 84, part === 'pad' && bar.energy >= 4 ? 4 : 3);
          prevSyn = voicing;
          if (mono) voicing = [voicing[voicing.length - 1]];
          if (part === 'pad') {
            const v = (0.48 + bar.energy * 0.05) * f.vel(1);
            const held = new Map();
            voicing.forEach((n, i) => {
              const prev = synHeld.get(n);
              if (prev && Math.abs(prev.t - (segT + 0.03)) < 0.08) { prev.t = segEnd + 0.03; held.set(n, prev); return; }
              held.set(n, snote(segT + f.offset(0.5) + i * 0.003, n, v, segEnd + 0.03 - segT));
            });
            synHeld = held;
          } else {
            // the off-beat of every beat (every other one when it is quiet), and a push into the next at full energy
            const off8 = sub % 2 === 0 ? sub / 2 : sub === 3 ? 2 : 1;
            for (let b = 0; b < beats; b++) {
              const st0 = b * sub + off8;
              if (st0 < seg.from || st0 >= seg.to || (sLevel === 'low' && b % 2 === 0)) continue;
              const t = stepTime(barStart, st0) + f.offset(0.6);
              const v = 0.62 * velScale * (b % 2 ? 1 : 0.9);
              voicing.forEach((n) => snote(t, n, f.vel(v), Math.max(0.04, Math.min(stepSec * (sub === 4 ? 1.3 : 1.1), segEnd - t))));
              if (sLevel === 'high' && sub === 4 && b % 2 === 1 && st0 + 1 < seg.to) { const t2 = stepTime(barStart, st0 + 1); voicing.forEach((n) => snote(t2, n, f.vel(v * 0.8), stepSec * 0.9)); }
            }
          }
        } else if (part === 'arp' || part === 'chip') {
          // the chord's tones from its root (between A3 and G#4) up through two octaves
          const ivs = [...new Set(pcs.map((pc) => mod12(pc - root)))].sort((a, b) => a - b);
          const base = 57 + mod12(root - 9) + (sRole === 'chip' || part === 'chip' ? 12 : 0);
          const pool = []; for (let o = 0; o < 3; o++) for (const iv of ivs) pool.push(base + iv + 12 * o);
          const k = ivs.length;
          // an 8-bit arpeggio plays the chord in turn so fast it sounds as one chord (32nds on a sixteenth grid)
          const seq = part === 'chip' ? (sLevel === 'high' ? [0, 1, 2, k] : [0, 1, 2]) : sLevel === 'low' ? [0, 1, 2, 1] : sLevel === 'mid' ? [0, 1, 2, k, 2, 1] : [0, 2, k, k + 1, k + 2, k + 1, k, 2];
          const every = part === 'chip' ? (sub === 4 ? 0.5 : 1 / 3) : sub === 4 && sLevel === 'low' ? 2 : 1;
          let i = 0;
          for (let st0 = seg.from; st0 < seg.to - 1e-6; st0 += every) {
            const n = pool[Math.min(pool.length - 1, seq[i++ % seq.length])];
            const t = tAt(st0) + f.offset(0.4);
            snote(t, n, f.vel((part === 'chip' ? 0.62 : 0.58) * velScale * (every >= 1 ? accent(st0, sub) : 1)), stepSec * every * (part === 'chip' ? 0.9 : mono ? 0.8 : 0.55));
          }
        } else if (part === 'riff') {
          const pat = fit((style.synthRiff || SYN_RIFF)[sLevel], steps);
          const r0 = 60 + root;
          const near = (semi) => { const pc = mod12(root + semi); return scale.includes(pc) ? semi : scale.includes(mod12(pc - 1)) ? semi - 1 : semi + 1; };
          const iv = { R: 0, 3: qiv[1] || 4, 5: qiv[2] || 7, 8: 12, b: qiv.find((x) => x >= 9 && x <= 11) ?? near(10), 6: near(9), 9: near(14), 4: near(5) };
          for (let st0 = seg.from; st0 < seg.to; st0++) {
            const c = pat[st0];
            if (!(c in iv)) continue;
            let nx = st0 + 1; while (nx < seg.to && !(pat[nx] in iv)) nx++;
            const t = stepTime(barStart, st0) + f.offset(0.5);
            snote(t, r0 + iv[c], f.vel(0.62 * velScale * accent(st0, sub)), Math.max(stepSec * 0.5, (stepTime(barStart, nx) - t) * (mono ? 0.92 : 0.8)));
          }
        }
      });
      if (part === 'answer' || part === 'lead') {
        // call and answer: a line on the even bars of a phrase and its answer on the odd ones ('lead'), or only the
        // answers, in the space the band leaves at the end of a bar ('answer')
        const m = motifOf(bar.si);
        const isAnswer = bar.bi % 2 === 1;
        const play = part === 'lead' || (isAnswer && (sLevel !== 'low' || bar.bi % 4 === 3));
        if (play) {
          // the second answer of a four-bar phrase varies the first (question, answer, question, a different answer)
          const second = bar.bi % 4 === 3;
          const cells = part === 'lead' ? (isAnswer ? m.call2 : m.call) : second ? m.answer2 : m.answer;
          const contour = isAnswer ? (second ? m.ac2 : m.ac) : m.cc;
          const k = beats / 4;
          const center = SYN_CENTER[sRole] || 72;
          const ladder = []; for (let n = center - 15; n <= center + 15; n++) if (scale.includes(mod12(n))) ladder.push(n);
          const chordPcsAt = (st) => chordPcs(chordAt(Math.min(steps - 1, st)), keyCtx);
          const toneNear = (n, pcsSet) => { let best = n, d = 99; for (let x = n - 4; x <= n + 4; x++) if (pcsSet.includes(mod12(x)) && Math.abs(x - n) < d) { d = Math.abs(x - n); best = x; } return best; };
          const st0 = Math.round(cells[0][0] * k * sub);
          const startTone = toneNear(center, chordPcsAt(st0));
          let si0 = ladder.indexOf(startTone); if (si0 < 0) si0 = ladder.findIndex((x) => x >= startTone);
          const notes = [];
          cells.forEach(([at, len], j) => {
            const st = at * k * sub;
            if (st >= steps) return;
            let n = ladder[Math.max(0, Math.min(ladder.length - 1, si0 + contour[j % contour.length]))];
            const last = j === cells.length - 1;
            // on the beat, and at the end, the line lands on the chord (the last note of a section's last bar on its root)
            if (last || Number.isInteger(at)) n = toneNear(n, last && bar.last ? [mod12(tonicPc(keyCtx) + chordAt(Math.min(steps - 1, Math.floor(st))).root)] : chordPcsAt(Math.floor(st)));
            // a line that repeats a note too much stands still: step on instead (toward the contour), still on the chord where it lands
            const prev = notes.length ? notes[notes.length - 1].n : null;
            if (prev === n && (j > 1 && notes[notes.length - 2].n === n || last)) {
              const dir = (contour[j % contour.length] - contour[(j + contour.length - 1) % contour.length]) >= 0 ? 1 : -1;
              const li = ladder.indexOf(n); let alt = ladder[Math.max(0, Math.min(ladder.length - 1, li + dir))] ?? n;
              if (last || Number.isInteger(at)) { const pcsSet = chordPcsAt(Math.floor(st)); for (let x = 1; x <= 7; x++) { const c = n + dir * x; if (pcsSet.includes(mod12(c))) { alt = c; break; } } }
              n = alt;
            }
            notes.push({ st, len: Math.min(len * k * sub, steps - st), n });
          });
          notes.forEach((x, j) => {
            const t = tAt(x.st) + f.offset(0.7);
            const glide = mono && j === m.glide % Math.max(1, notes.length - 1) && j + 1 < notes.length && notes[j + 1].n !== x.n;
            const v = (j === 0 ? 0.78 : Number.isInteger(x.st / sub) ? 0.72 : 0.64) * velScale / 0.93;
            snote(t, x.n, f.vel(v), x.len * stepSec * (glide ? 1.08 : mono ? 0.9 : 0.85));
          });
        }
      }
    }

    if (hand?.length) {
      const grid = Array.from({ length: steps + 1 }, (_, st) => stepTime(barStart, st));
      const sounding = events.slice(evStart).filter(e => e.inst !== 'keys' && ['pluck','on','hit'].includes(e.k));
      for (const segment of hand) {
        const played = BRAIN.playPiano({ ...segment, grid, sub, groups: phraseGroups, band: sounding, swing:request.swing,
          phrase:jam?.arc?.(idx),group,
          style: song.style, voice: keysVoice, tight: sFeel === 'tight', busy: band.keys.busy || 0,
          dynamics: 1 }, { comp: fC, previous: memory[segment.recall.source]?.performance });
        writePiano(played, segment.slot);
      }
    }

    const section = trio?.play({offset:barSegOffset[idx],mute,fill:isFill,entry:segs.indexOf(entry),
      grid:Array.from({length:17},(_,k)=>stepTime(barStart,k)),
      ride:Array.from({length:17},(_,k)=>stepTime(barStart,k,'ride')),push,writePiano});
    const handNotes = section ? [] : null;
    if (taste?.active && !mute.gtr) {
      const sounding = events.slice(evStart);
      if (section) sounding.push(...section.preview);
      for (const [j, seg] of segs.entries()) {
        const grid = Array.from({length:seg.to - seg.from + 1}, (_, k) => stepTime(barStart, seg.from + k));
        const { notes } = electric.perform(taste, barSegOffset[idx] + j,
          { grid, band: sounding, busy: band.gtr.busy, foreground: request.foreground });
        section?.touch(notes);
        electric.schedule(notes, push, song.style);
        handNotes?.push(...notes);
      }
    }
    section?.finish(handNotes);

    // ── band director v1: stop-time and breaks ──
    // Stop-time: the whole band hits together on the given beats and is silent between (the soloist fills the
    // space); a break: the band stops for the bar, after an optional hit on the one.
    if (stopped) {
      const hitBeats = D.stop ? D.stop.hits || [0] : D.tacet.hit ? [0] : [];
      // what was ringing stops with the band
      for (const lane of ['gtr', 'gtr2']) if (band[lane === 'gtr2' ? 'gtr' : lane] && band.gtr.on) { push({ t: barStart - 0.004, inst: lane, k: 'damp', s: -1 }); gtrState[lane].ringing.fill(false); }
      if (band.bass.on) push({ t: barStart - 0.004, inst: 'bass', k: 'off', n: -1 });
      if (syn.on) { push({ t: barStart - 0.004, inst: 'synth', k: 'off', n: -1 }); synHeld = new Map(); }
      padHeld = new Map();
      const hv = (D.stop && D.stop.vel) || 1;
      hitBeats.forEach((hb, hi) => {
        const st = Math.max(0, Math.min(steps - 1, Math.round(hb * sub)));
        const t = stepTime(barStart, st);
        const ch = chordAt(st);
        const pcs = chordPcs(ch, keyCtx);
        const last = hi === hitBeats.length - 1;
        const len = Math.min(spb * (last ? 0.55 : 0.4), ((hitBeats[hi + 1] != null ? hitBeats[hi + 1] * spb : beats * spb) - hb * spb) * 0.8);
        if (band.drums.on && !(bar.sec.mute || {}).drums) {
          push({ t, inst: 'drums', k: 'hit', p: 'K', v: Math.min(1, 0.92 * hv) });
          push({ t, inst: 'drums', k: 'hit', p: hi === 0 && D.stop && D.stop.crash !== false ? 'C' : 'S', v: Math.min(1, (hi === 0 ? 0.9 : 0.8) * hv) });
        }
        if (band.bass.on && !(bar.sec.mute || {}).bass) {
          const n = bassNote(mod12(tonicPc(keyCtx) + (ch.bass != null ? ch.bass : ch.root)), prevBass);
          push({ t, inst: 'bass', k: 'on', n, v: Math.min(1, 0.86 * hv), art: 'pluck' }); push({ t: t + len, inst: 'bass', k: 'off', n });
        }
        const kPart = (bar.sec.parts && bar.sec.parts.keys) || band.keys.part || style.keys.part;
        if (band.keys.on && kPart !== 'none' && !(bar.sec.mute || {}).keys) {
          const segIdx = Math.max(0, segs.findIndex((s) => st >= s.from && st < s.to));
          const v = segmentKeys(barSegOffset[idx] + segIdx) || keysVoicing(pcs, prevKeys);
          prevKeys = v;
          v.forEach((n, i) => { push({ t: t + i * 0.004, inst: 'keys', k: 'on', n, v: Math.min(1, 0.62 * hv) }); push({ t: t + len, inst: 'keys', k: 'off', n }); });
        }
        const gPart = (bar.sec.parts && bar.sec.parts.gtr) || band.gtr.part || style.gtr.part;
        if (band.gtr.on && gPart !== 'none' && !(bar.sec.mute || {}).gtr) {
          const gtrTun = activeGuitarTuning();
          const frets = guitarGrip(pcs, mod12(tonicPc(keyCtx) + ch.root), gripPos, gtrTun) || powerGrip(pcs[0], gtrTun);
          frets.forEach((fr, sI) => fr >= 0 && push({ t: t + sI * 0.008, inst: 'gtr', k: 'pluck', s: sI, n: gtrTun[sI] + fr, v: Math.min(1, 0.85 * hv), mute: 0 }));
          push({ t: t + len, inst: 'gtr', k: 'damp', s: -1 });
        }
        const sPart = (bar.sec.parts && bar.sec.parts.synth) || syn.part || 'pad';
        if (syn.on && synVoice && (sPart === 'pad' || sPart === 'stabs') && !(bar.sec.mute || {}).synth) {
          const v = keysVoicing(pcs, prevSyn, 55, 81, 3); prevSyn = v;
          v.forEach((n) => { push({ t, inst: 'synth', k: 'on', n, v: Math.min(1, 0.6 * hv) }); push({ t: t + len, inst: 'synth', k: 'off', n }); });
        }
      });
    }

    // Keep anticipations and trailing releases attached to the written bar.
    // Symbol fields stay local to the arranger and are never serialized.
    for (let i = evStart; i < events.length; i++) {
      const e = events[i];
      e[scoreBar] = idx;
    }
    if (form || beat?.performance) BRAIN?.performBar?.(events, evStart, steps === 16 ? beat : null, bar,
      brainKey, song.style, barStart, stepSec, form && brainExpr, barSegOffset[idx],
      segs.length > 1 ? stepTime(barStart, segs[1].from) - Math.min(.035, stepSec / 2) : Infinity);
    // The stop is a held band chord with quiet time on the ride. Leave
    // edits alone and withdraw the invitation if a new attack fills the gap.
    if (beat?.performance?.cut === 1 && steps === 16 && segs.length === 1 &&
        !Object.keys(beat.ext || {}).length && drumPat.K?.[0] === 'X' &&
        Object.entries(drumPat).every(([lane,row]) => lane==='R' ? /^.(?:\.{3}[.gx]){3}\.{3}$/.test(row) : !/[^.]/.test(row.slice(1)))) {
      let open = true;
      for (let i = evStart; i < events.length; i++) {
        const e = events[i];
        if (e.inst === 'drums' && e.p === 'R') e.v *= .67;
        else if (e.t > barStart + stepSec && ['pluck','on','hit'].includes(e.k)) open = false;
      }
      if (open) marks.at(-1)[Symbol.for('interval.score.cut')] = true;
    }
    // ── click ──
    const gi = (opts.barOffset || 0) + idx;
    const inGap = gap && gi % (gap.play + gap.rest) >= gap.play;
    if (inGap) {
      // practice gap: the band drops out and only the click keeps time
      events.length = evStart;
      for (let i = 0; i < beats; i++) push({ t: barStart + i * spb, inst: 'click', k: 'tick', accent: i === 0, v: 0.85 });
      for (const lane of ['gtr', 'gtr2']) push({ t: barStart, inst: lane, k: 'damp', s: -1 });
      push({ t: barStart, inst: 'bass', k: 'off', n: -1 });
      push({ t: barStart, inst: 'synth', k: 'off', n: -1 });
    } else if (song.click) for (let i = 0; i < beats; i++) push({ t: barStart + i * spb, inst: 'click', k: 'tick', accent: i === 0, v: 0.8 });
  });

  if (jam?.request) {
    const guide = jam.guideLine(context);
    jam.status.guide = !!guide && source.jam.choice.guide;
    if (guide || jam.trade || jam.pad) {
      // Replace complete keyboard pairs before adding the written ending.
      // Neither a pad tail nor an old off may cross a player's entrance.
      let keep = 0;
      for (const e of events) if (e.inst !== 'keys') events[keep++] = e;
      events.length = keep;
      jam.score(context, guide, t0, stepTime, writePiano, trioJam);
    }
    jam.finish(events,t0);
  }

  let length = t0 + bars.length * barSec;

  // ── ending: hold (default ring), button (crisp staccato stop), or tag (cadence pickup + tonic ring) ──
  if (opts.ending && bars.length) {
    const lastBar = bars[bars.length - 1];
    const ch = lastBar.segs[lastBar.segs.length - 1];
    const endStyle = song.endingStyle === 'button' || song.endingStyle === 'tag' ? song.endingStyle : 'hold';
    const finalD = dir?.bars[bars.length - 1];
    const rest = gap && ((opts.barOffset || 0) + bars.length - 1) % (gap.play + gap.rest) >= gap.play;
    const tag = role => !layer('ending') || !(rest || finalD?.tacet ||
      (finalD?.mute?.[role] ?? lastBar.sec.mute?.[role]) || lastBar.sec.parts?.[role] === 'none');
    const ending = trio?.ending;

    if (endStyle === 'button') {
      const t = length;
      const pcs = chordPcs(ch, keyCtx);
      const stac = Math.min(0.24, spb * 0.45);
      if (band.drums.on && tag('drums')) {
        push({ t, inst: 'drums', k: 'hit', p: 'K', v: 0.98 });
        push({ t, inst: 'drums', k: 'hit', p: 'C', v: 0.96 });
        push({ t, inst: 'drums', k: 'hit', p: 'S', v: 0.90 });
      }
      if (band.bass.on && tag('bass')) {
        const note = (planBass ? brainBass[brainBass.length - 1].midi : null) ?? bassNote(mod12(tonicPc(keyCtx) + (ch.bass ?? ch.root)), prevBass);
        const n = hands ? hands.register(note) : note;
        const hit = { t, inst: 'bass', k: 'on', n, v: 0.92, art: 'pluck' };
        push(hands?.bassBank?.(hit, stac) ?? hit);
        push({ t: t + stac, inst: 'bass', k: 'off', n });
      }
      if (!trioJam && band.gtr.on && tag('gtr') && (band.gtr.part || style.gtr.part) !== 'none') {
        const gtrTun = tuning || activeGuitarTuning();
        const tagBass = mod12(tonicPc(keyCtx) + (layer('ending') ? ch.bass ?? ch.root : ch.root));
        const frets = tuning ? powerGrip(tagBass, tuning) : (taste?.active && brainGrips.at(-1)) || guitarGrip(pcs, tagBass, 0, gtrTun) || powerGrip(pcs[0], gtrTun);
        frets.forEach((fr, s) => fr >= 0 && push({ t: t + s * 0.008, inst: 'gtr', k: 'pluck', s, n: gtrTun[s] + fr, v: 0.90, mute: 0.15 }));
        push({ t: t + Math.min(0.22, spb * 0.4), inst: 'gtr', k: 'damp', s: -1, fast: true });
      }
      if (band.keys.on && tag('keys') && (band.keys.part || style.keys.part) !== 'none') {
        const v = ending?.keys || segmentKeys(brainSegChords.length - 1) || keysVoicing(pcs, prevKeys);
        v.forEach((n) => { push({ t, inst: 'keys', k: 'on', n, v: 0.72 }); push({ t: t + stac, inst: 'keys', k: 'off', n }); });
      }
      if (syn.on && synVoice && tag('synth') && (syn.part || 'pad') !== 'none') {
        const v = keysVoicing(pcs, prevSyn, 55, 81);
        v.forEach((n) => { push({ t, inst: 'synth', k: 'on', n, v: 0.68 }); push({ t: t + stac, inst: 'synth', k: 'off', n }); });
      }
      length += Math.max(barSec * 0.75, 1.0);
    } else if (endStyle === 'tag') {
      const tTag = length;
      const tFinal = length + barSec;
      const minorMode = MODES[keyCtx.mode]?.steps?.[2] === 3;
      const tonicCh = { root: 0, q: minorMode ? 'm7' : (ch.q === 'maj7' || ch.q === 'maj9' ? ch.q : 'maj') };
      const domCh = { root: 7, q: '7' };
      const domPcs = chordPcs(domCh, keyCtx);
      const tonPcs = chordPcs(tonicCh, keyCtx);
      const hitOffsets = beats >= 4 ? [0, 2.0, 2.5, 3.5] : (beats === 3 ? [0, 1.5, 2.5] : [0, Math.max(0.5, beats - 0.5)]);
      const gtrTun = tuning || activeGuitarTuning();

      hitOffsets.forEach((bo, hi) => {
        const th = tTag + bo * spb;
        const isPickup = hi >= hitOffsets.length - 2;
        const hPcs = isPickup ? domPcs : tonPcs;
        const hRoot = isPickup ? mod12(tonicPc(keyCtx) + 7) : tonicPc(keyCtx);
        const dur = Math.min(0.32, spb * 0.45);
        if (band.drums.on && tag('drums')) {
          push({ t: th, inst: 'drums', k: 'hit', p: hi === 0 ? 'C' : 'S', v: 0.84 + hi * 0.03 });
          push({ t: th, inst: 'drums', k: 'hit', p: 'K', v: 0.90 });
        }
        if (band.bass.on && tag('bass')) {
          const bn = bassNote(hRoot, prevBass);
          push({ t: th, inst: 'bass', k: 'on', n: bn, v: 0.86, art: 'pluck' });
          push({ t: th + dur, inst: 'bass', k: 'off', n: bn });
        }
        if (!trioJam && band.gtr.on && tag('gtr') && (band.gtr.part || style.gtr.part) !== 'none') {
          const frets = tuning ? powerGrip(hRoot, tuning) : guitarGrip(hPcs, hRoot, 0, gtrTun) || powerGrip(hPcs[0], gtrTun);
          frets.forEach((fr, s) => fr >= 0 && push({ t: th + s * 0.008, inst: 'gtr', k: 'pluck', s, n: gtrTun[s] + fr, v: 0.80, mute: 0.12 }));
          push({ t: th + dur, inst: 'gtr', k: 'damp', s: -1, fast: true });
        }
        if (band.keys.on && tag('keys') && (band.keys.part || style.keys.part) !== 'none') {
          const kv = keysVoicing(hPcs, prevKeys);
          kv.forEach((n) => { push({ t: th, inst: 'keys', k: 'on', n, v: 0.64 }); push({ t: th + dur, inst: 'keys', k: 'off', n }); });
        }
      });

      // Resolved tonic ring on final downbeat
      if (band.drums.on && tag('drums')) {
        push({ t: tFinal, inst: 'drums', k: 'hit', p: 'K', v: 0.96 });
        push({ t: tFinal, inst: 'drums', k: 'hit', p: 'C', v: 0.96 });
      }
      if (band.bass.on && tag('bass')) {
        const bn = bassNote(tonicPc(keyCtx), prevBass);
        push({ t: tFinal, inst: 'bass', k: 'on', n: bn, v: 0.90, art: 'pluck' });
        push({ t: tFinal + barSec * 1.4, inst: 'bass', k: 'off', n: bn });
      }
      if (!trioJam && band.gtr.on && tag('gtr') && (band.gtr.part || style.gtr.part) !== 'none') {
        const frets = tuning ? powerGrip(tonicPc(keyCtx), tuning) : guitarGrip(tonPcs, tonicPc(keyCtx), 0, gtrTun) || powerGrip(tonPcs[0], gtrTun);
        frets.forEach((fr, s) => fr >= 0 && push({ t: tFinal + s * 0.012, inst: 'gtr', k: 'pluck', s, n: gtrTun[s] + fr, v: 0.86, mute: 0 }));
        push({ t: tFinal + barSec * 1.45, inst: 'gtr', k: 'damp', s: -1 });
      }
      if (band.keys.on && tag('keys') && (band.keys.part || style.keys.part) !== 'none') {
        const kv = keysVoicing(tonPcs, prevKeys);
        kv.forEach((n) => { push({ t: tFinal, inst: 'keys', k: 'on', n, v: 0.66 }); push({ t: tFinal + barSec * 1.45, inst: 'keys', k: 'off', n }); });
      }
      if (syn.on && synVoice && tag('synth') && (syn.part || 'pad') !== 'none') {
        const sv = keysVoicing(tonPcs, prevSyn, 55, 81);
        sv.forEach((n) => { push({ t: tFinal, inst: 'synth', k: 'on', n, v: 0.64 }); push({ t: tFinal + barSec * 1.45, inst: 'synth', k: 'off', n }); });
      }
      length += barSec * 2.5;
    } else {
      const t = length;
      const pcs = chordPcs(ch, keyCtx);
      if (band.drums.on && tag('drums')) {
        push({ t, inst: 'drums', k: 'hit', p: 'K', v: ending?.kick ?? 0.95 });
        push({ t, inst: 'drums', k: 'hit', p: ending ? 'H' : 'C', v: ending?.hat ?? 0.95 });
      }
      if (band.bass.on && tag('bass')) {
        const note = (planBass ? brainBass[brainBass.length - 1].midi : null) ?? bassNote(mod12(tonicPc(keyCtx) + (ch.bass ?? ch.root)), prevBass);
        const n = hands ? hands.register(note) : note;
        const hit = { t, inst: 'bass', k: 'on', n, v: ending?.bass ?? 0.85, art: 'pluck' };
        push(hands?.bassBank?.(hit, barSec * 1.5) ?? hit);
        push({ t: t + barSec * 1.5, inst: 'bass', k: 'off', n });
      }
      if (!trioJam && band.gtr.on && tag('gtr') && (band.gtr.part || style.gtr.part) !== 'none') {
        const gtrTun = tuning || activeGuitarTuning();
        const tagBass = mod12(tonicPc(keyCtx) + (layer('ending') ? ch.bass ?? ch.root : ch.root));
        const frets = tuning ? powerGrip(tagBass, tuning) : (taste?.active && brainGrips.at(-1)) || guitarGrip(pcs, tagBass, 0, gtrTun) || powerGrip(pcs[0], gtrTun);
        frets.forEach((fr, s) => fr >= 0 && push({ t: t + s * 0.012, inst: 'gtr', k: 'pluck', s, n: gtrTun[s] + fr, v: 0.85, mute: 0 }));
        push({ t: t + barSec * 1.6, inst: 'gtr', k: 'damp', s: -1 });
      }
      if (band.keys.on && tag('keys') && (band.keys.part || style.keys.part) !== 'none') {
        const v = ending?.keys || segmentKeys(brainSegChords.length - 1) || keysVoicing(pcs, prevKeys);
        if (ending?.resolve) writePiano(ending.resolve(t));
        else if (memory && layer('ending')) {
          const i = context.length - 1, r = context[i];
          writePiano(BRAIN.playPiano({ grid: [t, t + barSec * 1.5], sub: 1, from: 0, to: 1,
            pitches: v, pcs, part: 'block', bass: r.bass, low: bassNote(r.bassPc, 42, 33, 47),
            voice: keysVoice, energy: r.energy, recall: memory[i], band: [], style: song.style,
            ending: true, dynamics: .92 }, {}));
        } else v.forEach((n) => { push({ t, inst: 'keys', k: 'on', n, v: 0.6 }); push({ t: t + barSec * 1.5, inst: 'keys', k: 'off', n }); });
        const O = synthRole(keysVoice) === 'organ' && ORGANIST[keysVoice];
        if (O && O.hold) { push({ t: t - 0.05, inst: 'keys', k: 'rot', fast: true }); push({ t, inst: 'keys', k: 'expr', v: 0.97, sec: barSec }); }
      }
      if (syn.on && synVoice && tag('synth') && (syn.part || 'pad') !== 'none') {
        const sRole = synthRole(synVoice);
        const line = sRole === 'lead' || sRole === 'bass' || ['answer', 'lead', 'riff'].includes(syn.part);
        const v = line ? [(SYN_CENTER[sRole] || 72) - 6 + mod12(tonicPc(keyCtx) + ch.root - (SYN_CENTER[sRole] || 72) + 6)] : keysVoicing(pcs, prevSyn, 55, 81);
        v.forEach((n) => { push({ t, inst: 'synth', k: 'on', n, v: 0.62 }); push({ t: t + barSec * 1.5, inst: 'synth', k: 'off', n }); });
      }
      length += barSec * 2;
    }
  }

  // An organ glissando is written before its comping. Resolve releases
  // in performance order, after ties, rehearsal gaps and final hits.
  if (keyPairs) {
    const sorted = events.filter(e => e.inst === 'keys' && e.k === 'on').sort((a, b) => a.t - b.t);
    for (const on of sorted) {
      const pair = keyPairs.get(on), nk = pair?.nk ?? on.n;
      const prev = keysOff.get(nk);
      if (prev && prev.t > on.t) prev.t = Math.max((prev.t0 + on.t) / 2, on.t - .002);
      if (pair) keysOff.set(nk, pair.off);
      else keysOff.delete(nk);
    }
  }
  // Guard against any non-finite timestamp/velocity poisoning the audio scheduler
  for (let i = events.length - 1; i >= 0; i--) {
    const ev = events[i];
    if (!Number.isFinite(ev.t)) events.splice(i, 1);
    else if (ev.v != null && !Number.isFinite(ev.v)) ev.v = 0.7;
  }
  const rank = (e) => (e.k === 'off' || e.k === 'damp' ? 0 : 1);
  events.sort((a, b) => a.t - b.t || rank(a) - rank(b));
  for (const e of events) if (e.t < 0) e.t = 0;
  // Foreground spans are in song beats, excluding count-in. Hearing
  // the changes is independent of whether a keyboard player is present.
  const conversation = ensemble && request.conversation === true && BRAIN.playEnsemble
    ? BRAIN.playEnsemble(events, { style: song.style, key: brainKey, loop, beats, spb, t0,
        rows: context.map((r, i) => ({ ...r, rest: false, phraseEnd: brainSegChords[i].phraseEnd })),
        foreground: request.foreground, lock: style.gtr.lock === 'kick',
        voices: { keys: keysVoice, synth: synVoice, bass: band.bass.voice, gtr: band.gtr.voice, gtr2: band.gtr.voice } })
    : null;
  if (conversation?.cuts) events.sort((a, b) => a.t - b.t || rank(a) - rank(b));
  const brain = brainAnalysis ? { analysis: brainAnalysis, segmentAnalysis: brainAnalysis, expr: brainExpr, guides: brainGuides, spice: _spice, barSegOffset, loop } : null;
  if (brain) {
    if (jam) brain.response = jam.status;
    if (ensemble) brain.ensemble = { form, keys: brainKeys, bass: brainBass, guitar: brainGrips };
    if (taste) brain.ensemble.taste = taste;
    if (trio) brain.ensemble.response = trio.report;
    if (memory) brain.ensemble.memory = memory;
    if (conversation) brain.ensemble.conversation = conversation;
    try { BRAIN.emitTelemetry({ ...brain, style: song.style, bars: bars.length, segments: brainSegChords.length }); } catch (_) {}
  }
  const barEnergies = bars.map((b) => b.energy);
  if (opts._v2Inner) {
    return { events, marks, length, secPerBeat: spb, beatsPerBar: beats, barSec, countIn: t0, bars: bars.length, hash: hash(events), brain, _barEnergies: barEnergies };
  }
  return maybeVocabV2(song, { ...opts, barEnergies }, { events, marks, length, secPerBeat: spb, beatsPerBar: beats, barSec, countIn: t0, bars: bars.length, hash: hash(events), brain });
}

return { mulberry32, guitarStudy, grooveFor, levelFor, beatBar, beatFromStyle, forSection, songBars, soundingBars, arrange, rehearsal, momentBar, swingCurve, hand: { gap: HAND_GAP, sweep: handSweep } };
})();
__mods["songs"] = (() => {
// Song model, progression presets and starting templates.
const { KIT_MORE, BASS_MORE, SYNTH_FOR } = __mods["genres"];
const { STYLES, METERS, VOICE_ALIAS, KIT_ALIAS, SYNTHS } = __mods["styles"];
const { MODES } = __mods["theory"];
const C = (root, q = 'maj', bass) => (bass == null ? { root, q } : { root, q, bass });
const bars = (...chords) => chords.map((c) => (Array.isArray(c) ? c : [c]));

/**
 * Roman-numeral chord notation, relative to the key:  "I V/7 vi7 IVmaj7"  — one token per bar,
 * "ii7,V7" for two chords in a bar, "-" to hold. Upper case = major, lower = minor; ♭ written as b.
 * Suffixes: 7 maj7 9 maj9 6 69 13 11 sus2 sus4 7sus4 add9 5 ° °7 ø + +7 7b9 7#9 maj7#11 (lower-case maj7 = minor-major 7).  Slash = bass on a degree of the key (in C: V/7 = G/B, IV/1 = F/C, I/b7 = C/B♭).
 */
const DEG = { I: 0, II: 2, III: 4, IV: 5, V: 7, VI: 9, VII: 11 };
function rn(text) {
  return text.trim().split(/\s+/).map((bar) => (bar === '-' ? [null] : bar.split(',').map(parseRoman)));
}
function parseRoman(tok) {
  const m = /^([b#]?)([IViv]+)([^/]*)(?:\/([b#]?)(\d))?$/.exec(tok);
  if (!m) throw new Error('Bad chord ' + tok);
  const [, acc, num, sfx, bacc, bdeg] = m;
  const minor = num === num.toLowerCase();
  const root = (DEG[num.toUpperCase()] + (acc === 'b' ? -1 : acc === '#' ? 1 : 0) + 12) % 12;
  const Q = minor
    ? { '': 'min', 7: 'm7', 9: 'm9', 6: 'm6', 11: 'm11', add9: 'madd9', '°': 'dim', '°7': 'dim7', ø: 'm7b5', ø7: 'm7b5', 5: '5', sus2: 'sus2', sus4: 'sus4', maj7: 'mmaj7' }
    : { '': 'maj', 7: '7', maj7: 'maj7', 9: '9', maj9: 'maj9', 6: '6', 69: '69', 13: '13', sus2: 'sus2', sus4: 'sus4', '7sus4': '7sus4', add9: 'add9', 5: '5', '+': 'aug', '+7': 'aug7', '7b9': '7b9', '7#9': '7#9', 'maj7#11': 'maj7s11' };
  const q = Q[sfx];
  if (!q) throw new Error('Bad quality ' + tok);
  const c = { root, q };
  if (acc === '#' && [1, 3, 8, 10].includes(root)) c.up = 1;
  if (bdeg) c.bass = ([0, 2, 4, 5, 7, 9, 11][Number(bdeg) - 1] + (bacc === 'b' ? -1 : bacc === '#' ? 1 : 0) + 12) % 12;
  return c;
}

// Progressions are written relative to the tonic, so they work in any key.
const PROGRESSIONS = [
  { id: 'axis', name: 'I – V – vi – IV', note: 'The pop workhorse', mode: 'major', bars: bars(C(0), C(7), C(9, 'min'), C(5)) },
  { id: 'doowop', name: 'I – vi – IV – V', note: '50s doo-wop', mode: 'major', bars: bars(C(0), C(9, 'min'), C(5), C(7)) },
  { id: 'punk', name: 'vi – IV – I – V', note: 'Minor-feel pop', mode: 'major', bars: bars(C(9, 'min'), C(5), C(0), C(7)) },
  { id: 'lift', name: 'IV – I – V – vi', note: 'Chorus lift', mode: 'major', bars: bars(C(5), C(0), C(7), C(9, 'min')) },
  { id: 'royal', name: 'IV – V – iii – vi', note: 'Royal road', mode: 'major', bars: bars(C(5), C(7), C(4, 'min'), C(9, 'min')) },
  { id: 'canon', name: 'I – V – vi – iii – IV – I – IV – V', note: 'Pachelbel', mode: 'major', bars: bars(C(0), C(7), C(9, 'min'), C(4, 'min'), C(5), C(0), C(5), C(7)) },
  { id: 'mixo', name: 'I – ♭VII – IV – I', note: 'Classic rock', mode: 'major', bars: bars(C(0), C(10), C(5), C(0)) },
  { id: 'plagal', name: 'I – IV', note: 'Two-chord vamp', mode: 'major', bars: bars(C(0), C(5)) },
  { id: 'jazz', name: 'ii7 – V7 – Imaj7', note: 'Jazz cadence', mode: 'major', bars: bars(C(2, 'm7'), C(7, '7'), C(0, 'maj7'), C(0, 'maj7')) },
  { id: 'blues', name: '12-bar blues', note: 'I7 IV7 V7', mode: 'any', bars: bars(C(0, '7'), C(0, '7'), C(0, '7'), C(0, '7'), C(5, '7'), C(5, '7'), C(0, '7'), C(0, '7'), C(7, '7'), C(5, '7'), C(0, '7'), C(7, '7')) },
  { id: 'aeolian', name: 'i – ♭VI – ♭III – ♭VII', note: 'Epic minor', mode: 'minor', bars: bars(C(0, 'min'), C(8), C(3), C(10)) },
  { id: 'andalusian', name: 'i – ♭VII – ♭VI – V', note: 'Andalusian cadence', mode: 'minor', bars: bars(C(0, 'min'), C(10), C(8), C(7)) },
  { id: 'minorpop', name: 'i – ♭VI – ♭VII – i', note: 'Minor anthem', mode: 'minor', bars: bars(C(0, 'min'), C(8), C(10), C(0, 'min')) },
  { id: 'dorian', name: 'i7 – IV7', note: 'Dorian groove', mode: 'minor', bars: bars(C(0, 'm7'), C(5, '7')) },
  { id: 'minorblues', name: 'i – iv – v', note: 'Minor blues turn', mode: 'minor', bars: bars(C(0, 'min'), C(5, 'min'), C(7, 'min'), C(0, 'min')) },
  { id: 'heavy', name: 'i – ♭VI – ♭VII – ♭VII', note: 'Heavy riff bed', mode: 'minor', bars: bars(C(0, '5'), C(8, '5'), C(10, '5'), C(10, '5')) },
  { id: 'minoriv', name: 'IV – iv – I – I', note: 'Borrowed minor four', mode: 'major', bars: rn('IV iv I I') },
  { id: 'stepdown', name: 'I – V/7 – vi – IV', note: 'Descending bass line', mode: 'major', bars: rn('I V/7 vi IV') },
  { id: 'motown', name: 'I – vi – ii7 – V7', note: 'Soul turnaround', mode: 'major', bars: rn('I vi ii7 V7') },
  { id: 'neosoul', name: 'ii9 – V7sus4 – Imaj9 – vi9', note: 'Neo-soul loop', mode: 'major', bars: rn('ii9 V7sus4 Imaj9 vi9') },
  { id: 'twoofus', name: 'IVmaj7 – III7 – vi7 – v7 I7', note: 'Royal road, jazz-pop', mode: 'major', bars: rn('IVmaj7 III7 vi7 v7,I7') },
  { id: 'bossa', name: 'Imaj7 – II7 – ii7 – V7', note: 'Bossa turnaround', mode: 'major', bars: rn('Imaj7 II7 ii7 V7') },
  { id: 'aeolianrise', name: '♭VI – ♭VII – i – i', note: 'Minor lift', mode: 'minor', bars: rn('bVI bVII i i') },
];

let nextId = 1;
const newId = () => 's' + (Date.now().toString(36) + (nextId++).toString(36)).slice(-7);

/** Fill a section's bars by repeating a progression. */
function fillBars(prog, count) {
  const out = [];
  for (let i = 0; i < count; i++) out.push(prog.bars[i % prog.bars.length].map((c) => ({ ...c })));
  return out;
}

function section(name, prog, barsCount, energy, extra = {}) {
  const p = typeof prog === 'string' ? PROGRESSIONS.find((x) => x.id === prog) || { bars: rn(prog) } : prog;
  return { id: newId(), name, bars: barsCount, energy, chords: fillBars(p, barsCount), ...extra };
}

// acoustic genres start on the recorded kit; electronic, jazz and vintage genres on the kit that suits them
const KIT_FOR = { ...KIT_MORE };
const BASS_FOR = { rock: 'pick', metal: 'pick', ballad: 'upright', sixeight: 'finger', bossa: 'upright', lofi: 'upright', ...BASS_MORE };

// library commission (28 Nov 2026). Reverb sends by genre: metal and punk stay tight and dry, jazz gets a real room, reggae and
// dance music a plate, gospel and synthwave a hall, lo-fi stays close. Unlisted styles keep the old mix.
const MIX_FOR = {
  // heavy library v1: fast metal stays dry so the kicks stay apart; doom and black metal get the room they are known for
  thrash: { drums: 0.09, gtr: 0.06 }, nwobhm: { drums: 0.12, gtr: 0.08 }, powermetal: { drums: 0.1, gtr: 0.07, keys: 0.22 }, death: { drums: 0.08, gtr: 0.05 },
  djent: { drums: 0.09, gtr: 0.05 }, hardcore: { drums: 0.1, gtr: 0.06 }, stoner: { drums: 0.14, gtr: 0.1 }, doom: { drums: 0.2, gtr: 0.16 },
  blackmetal: { drums: 0.16, gtr: 0.2, keys: 0.26 }, prog70s: { drums: 0.14, gtr: 0.14, keys: 0.2, synth: 0.26 },
  metal: { drums: 0.09, gtr: 0.06, keys: 0.14 }, punk: { drums: 0.1, gtr: 0.06, keys: 0.14 }, rock: { drums: 0.13, gtr: 0.09 }, prog: { drums: 0.13, gtr: 0.09 },
  jazz: { drums: 0.2, gtr: 0.12, keys: 0.16 }, jazzwaltz: { drums: 0.2, gtr: 0.12, keys: 0.16 },
  ballad: { drums: 0.2, gtr: 0.18, keys: 0.26 }, sixeight: { drums: 0.2, keys: 0.24 }, gospel: { drums: 0.2, keys: 0.24 }, slowblues: { drums: 0.34, gtr: 0.11, keys: 0.16 },
  funk: { drums: 0.07, bass: 0, gtr: 0.04, keys: 0.07 },
  reggae: { drums: 0.2, bass: 0, gtr: 0.18, keys: 0.16 }, ska: { drums: 0.16, bass: 0, gtr: 0.16 },
  hiphop: { drums: 0.07, keys: 0.18 }, trap: { drums: 0.06, keys: 0.2 }, dembow: { drums: 0.06, keys: 0.18 }, house: { drums: 0.07, keys: 0.2 }, disco: { drums: 0.12, keys: 0.22 },
  lofi: { drums: 0.08, gtr: 0.12, keys: 0.14 }, synthwave: { drums: 0.24, keys: 0.3, synth: 0.26 }, dreamwave: { drums: 0.22, keys: 0.34, synth: 0.32 }, bluegrass: { drums: 0.0, gtr: 0.12, bass: 0.06 }, math58: { drums: 0.1, gtr: 0.1, keys: 0.14 },
  // the synth styles: machines are dry; the 80s styles and trance want space around the synths
  synthpop: { drums: 0.16, keys: 0.24, synth: 0.24 }, italo: { drums: 0.12, keys: 0.26, synth: 0.22 }, citypop: { drums: 0.14, gtr: 0.12, keys: 0.2, synth: 0.2 },
  gfunk: { drums: 0.06, keys: 0.16, synth: 0.24 }, trance: { drums: 0.08, keys: 0.3, synth: 0.26 }, acid: { drums: 0.06, keys: 0.16, synth: 0.18 },
  chiptune: { drums: 0.02, bass: 0, keys: 0.06, synth: 0.08 }, electropop: { drums: 0.08, keys: 0.22, synth: 0.2 },
  bossa: { drums: 0.14, gtr: 0.12, keys: 0.18 }, samba: { drums: 0.14, gtr: 0.12, keys: 0.18 },
};
const REVERB_FOR = { doom: 'hall', blackmetal: 'hall', prog70s: 'plate', ballad: 'plate', sixeight: 'plate', motown: 'plate', reggae: 'plate', ska: 'plate', hiphop: 'plate', trap: 'plate', dembow: 'plate', house: 'plate', disco: 'plate', gospel: 'hall', synthwave: 'hall', dreamwave: 'hall',
  synthpop: 'plate', italo: 'plate', citypop: 'plate', gfunk: 'plate', trance: 'hall', acid: 'room', chiptune: 'room', electropop: 'plate', bluegrass: 'room', math58: 'room' };

function defaultBand(styleId) {
  const st = STYLES[styleId] || STYLES.pop;
  const mix = (pan, rev) => ({ pan, rev, tone: 0, busy: 0 });
  // groove styles: guitar and keys answer each other from opposite sides
  const split = ['funk', 'neosoul', 'motown', 'reggae', 'lofi', 'jazz', 'jazzwaltz', 'bossa', 'samba', 'afrobeat', 'ska', 'disco', 'math58'].includes(styleId);
  const m = MIX_FOR[styleId] || {};
  const sf = SYNTH_FOR[styleId] || ['p_warm', 'pad'];
  const sy = st.synth ? { voice: st.synth.voice, part: st.synth.part, on: st.synth.on ?? true } : { voice: sf[0], part: sf[1], on: false };
  return {
    drums: { on: st.drumsOn ?? true, kit: KIT_FOR[styleId] || 'drs', vol: 0.8, ...mix(0, m.drums ?? 0.16) },
    bass: { on: true, voice: BASS_FOR[styleId] || 'finger', vol: 0.8, ...mix(0, m.bass ?? 0.03) },
    gtr: { on: st.gtr.on ?? st.gtr.part !== 'none', voice: st.gtr.voice, part: st.gtr.part === 'none' ? 'strum' : st.gtr.part, vol: 0.8, ...mix(split ? -0.35 : 0, m.gtr ?? 0.14) },
    keys: { on: st.keys.on ?? st.keys.part !== 'none', voice: st.keys.voice, part: st.keys.part === 'none' ? 'pad' : st.keys.part, vol: 0.7, ...mix(split ? 0.5 : 0.32, m.keys ?? 0.2) },
    // the synth player sits across from the keys; a style that names its synth plays it, the others keep one ready
    synth: { on: !!sy.on, voice: sy.voice, part: sy.part, vol: 0.6, ...mix(split ? -0.55 : -0.3, m.synth ?? 0.2) },
  };
}

// Starting points written the way session players would chart them: real cadences, inversions for
// smooth bass lines, borrowed colours, and forms that build. Every chord stays editable.
const S = section;
const TEMPLATES = [
  {
    id: 'folk', name: 'Indie Folk', desc: 'D major, 96 bpm. Fingerpicked verses open into a strummed chorus',
    make: () => song('Untitled', 'D', 'major', 'folk', '4/4', [
      S('Intro', 'Iadd9 IVmaj7 Iadd9 IVmaj7', 4, 1, { mute: { drums: true, bass: true } }),
      S('Verse', 'I V/7 vi7 IVmaj7 I V/7 IV IV', 8, 2),
      S('Pre-chorus', 'ii7 IV vi7 Vsus4,V', 4, 3),
      S('Chorus', 'IV I/3 V vi IV I/3 Vsus4,V I', 8, 4, { parts: { gtr: 'strum' } }),
      S('Verse', 'I V/7 vi7 IVmaj7 I V/7 IV IV', 8, 2),
      S('Pre-chorus', 'ii7 IV vi7 Vsus4,V', 4, 3),
      S('Chorus', 'IV I/3 V vi IV I/3 Vsus4,V I', 8, 4, { parts: { gtr: 'strum' } }),
      S('Bridge', 'vi IV I V/7 vi IV ii7 Vsus4,V', 8, 3),
      S('Chorus', 'IV I/3 V vi IV I/3 Vsus4,V I', 8, 5, { parts: { gtr: 'strum' } }),
      S('Outro', 'IVmaj7 Iadd9 IVmaj7 Iadd9', 4, 1, { mute: { drums: true } }),
    ], { tempo: 96 }),
  },
  {
    id: 'pop', name: 'Modern Pop', desc: 'B♭ major, 100 bpm. Stepwise verse, borrowed minor four in the chorus',
    make: () => song('Untitled', 'B♭', 'major', 'pop', '4/4', [
      S('Intro', 'I I/3 IV IV', 4, 2, { mute: { bass: true } }),
      S('Verse', 'I I/3 IV IV I I/3 ii7 IVmaj7', 8, 3),
      S('Pre-chorus', 'vi V/7 IV Vsus4', 4, 3),
      S('Chorus', 'IV iv I vi IV iv Vsus4 V', 8, 4),
      S('Verse', 'I I/3 IV IV I I/3 ii7 IVmaj7', 8, 3),
      S('Pre-chorus', 'vi V/7 IV Vsus4', 4, 3),
      S('Chorus', 'IV iv I vi IV iv Vsus4 V', 8, 4),
      S('Bridge', 'ii7 iii7 IVmaj7 IVmaj7 ii7 iii7 IV Vsus4', 8, 2),
      S('Chorus', 'IV iv I vi IV iv Vsus4 V', 8, 5),
      S('Outro', 'IV iv I I', 4, 2),
    ], { tempo: 100, keysVoice: 'piano', keysPart: 'pulse' }),
  },
  {
    id: 'ballad', name: 'Piano Ballad', desc: 'C major, 70 bpm. Walking-down bass and a lifting chorus',
    make: () => song('Untitled', 'C', 'major', 'ballad', '4/4', [
      S('Intro', 'I V/7 vi V', 4, 1, { mute: { drums: true, bass: true } }),
      S('Verse', 'I V/7 vi V IV I/3 ii7 Vsus4,V', 8, 2),
      S('Chorus', 'IV V iii7 vi ii7 I/3 IV Vsus4,V', 8, 4),
      S('Verse', 'I V/7 vi V IV I/3 ii7 Vsus4,V', 8, 2),
      S('Chorus', 'IV V iii7 vi ii7 I/3 IV Vsus4,V', 8, 4),
      S('Bridge', 'vi iii IV I/3 ii7 I/3 IV V', 8, 3),
      S('Chorus', 'IV V iii7 vi ii7 I/3 IV Vsus4,V', 8, 5),
      S('Outro', 'IV I/3 IV I', 4, 1, { mute: { drums: true } }),
    ], { tempo: 70, mix: { keys: 1.0, drums: 0.62, bass: 0.72 } }),
  },
  {
    id: 'soul68', name: '6/8 Soul', desc: 'E♭ major, 58 bpm. Gospel-tinged changes in a slow triplet roll',
    make: () => song('Untitled', 'E♭', 'major', 'sixeight', '6/8', [
      S('Verse', 'I iii7 vi7 IVmaj7,V I iii7 ii7 Vsus4,V', 8, 2),
      S('Chorus', 'IVmaj7 V/4 iii7 vi7 ii7 V7sus4 I I', 8, 4),
      S('Verse', 'I iii7 vi7 IVmaj7,V I iii7 ii7 Vsus4,V', 8, 2),
      S('Chorus', 'IVmaj7 V/4 iii7 vi7 ii7 V7sus4 I I', 8, 5),
      S('Tag', 'IVmaj7 iv6 I I', 4, 2),
    ], { tempo: 58, keysVoice: 'o_gospel' }),
  },
  {
    id: 'neosoul', name: 'Neo-Soul', desc: 'E♭ major, 84 bpm. Rhodes over ninth chords, swung sixteenths',
    make: () => song('Untitled', 'E♭', 'major', 'neosoul', '4/4', [
      S('Intro', 'Imaj9 vi9 ii9 V7sus4', 4, 2, { mute: { drums: true } }),
      S('Verse', 'Imaj9 vi9 ii9 V7sus4 Imaj9 vi9 ii9 V7sus4,V7', 8, 3),
      S('Chorus', 'IVmaj7 iii7 vi9 vi9 IVmaj7 III7 vi9 V7sus4', 8, 4),
      S('Verse', 'Imaj9 vi9 ii9 V7sus4 Imaj9 vi9 ii9 V7sus4,V7', 8, 3),
      S('Chorus', 'IVmaj7 iii7 vi9 vi9 IVmaj7 III7 vi9 V7sus4', 8, 4),
      S('Outro', 'IVmaj7 iv6 Imaj9 Imaj9', 4, 2),
    ], { tempo: 84 }),
  },
  {
    id: 'americana', name: 'Americana', desc: 'G major, 112 bpm. Train beat, ♭VII turnaround',
    make: () => song('Untitled', 'G', 'major', 'country', '4/4', [
      S('Intro', 'I bVII IV I', 4, 2),
      S('Verse', 'I I IV I I I V V', 8, 3),
      S('Chorus', 'IV I V vi IV I V I', 8, 4),
      S('Verse', 'I I IV I I I V V', 8, 3),
      S('Chorus', 'IV I V vi IV I V I', 8, 4),
      S('Bridge', 'vi V IV I/3 ii V/7 IV V', 8, 3),
      S('Chorus', 'IV I V vi IV I V I', 8, 5),
      S('Outro', 'I bVII IV I', 4, 2),
    ], { tempo: 112 }),
  },
  {
    id: 'motown', name: 'Motown Soul', desc: 'C major, 118 bpm. Four on the snare, melodic bass, tambourine',
    make: () => song('Untitled', 'C', 'major', 'motown', '4/4', [
      S('Intro', 'I vi ii7 V7', 4, 3),
      S('Verse', 'I vi ii7 V7 I vi ii7 V7', 8, 3),
      S('Chorus', 'IV V iii vi IV V I I', 8, 4),
      S('Verse', 'I vi ii7 V7 I vi ii7 V7', 8, 3),
      S('Chorus', 'IV V iii vi IV V I I', 8, 4),
      S('Bridge', 'ii7 iii7 IVmaj7 V7sus4,V7', 4, 3),
      S('Chorus', 'IV V iii vi IV V I I', 8, 5),
    ], { tempo: 118 }),
  },
  {
    id: 'altrock', name: 'Alt Rock', desc: 'E minor, 132 bpm. Brooding verse, big major-side chorus',
    make: () => song('Untitled', 'E', 'minor', 'rock', '4/4', [
      S('Intro', 'i i bVI bVII', 4, 3, { mute: { bass: true } }),
      S('Verse', 'i i bVI bVI i i bVI bVII', 8, 3),
      S('Chorus', 'bIII bVII iv bVI bIII bVII iv V', 8, 5),
      S('Verse', 'i i bVI bVI i i bVI bVII', 8, 3),
      S('Chorus', 'bIII bVII iv bVI bIII bVII iv V', 8, 5),
      S('Bridge', 'bVI bVII bVI bVII bVI bVII V V', 8, 4),
      S('Chorus', 'bIII bVII iv bVI bIII bVII iv V', 8, 5),
      S('Outro', 'i bVI bVII i', 4, 3),
    ], { tempo: 132 }),
  },
  {
    id: 'blues', name: '12-Bar Blues', desc: 'A, 96 bpm shuffle. Quick change and a real turnaround',
    make: () => song('Untitled', 'A', 'major', 'shuffle', '4/4', [
      S('Intro', 'V7 IV7 I7,IV7 I7,V7', 4, 3),
      S('Chorus 1', 'I7 IV7 I7 I7 IV7 IV7 I7 I7 V7 IV7 I7,IV7 I7,V7', 12, 3),
      S('Chorus 2', 'I7 IV7 I7 I7 IV7 IV7 I7 I7 V7 IV7 I7,IV7 I7,V7', 12, 4),
      S('Chorus 3', 'I7 IV7 I7 I7 IV7 IV7 I7 I7 V7 IV7 I7,IV7 I7,V7', 12, 5),
    ], { tempo: 96 }),
  },
  {
    id: 'funk', name: 'Funk', desc: 'E dorian, 100 bpm. Two-chord vamp with a lifting B section',
    make: () => song('Untitled', 'E', 'dorian', 'funk', '4/4', [
      S('Groove', 'i7 i7 IV9 IV9 i7 i7 IV9 IV9', 8, 3),
      S('B section', 'bVImaj7 bVII7 i7 i7 bVImaj7 bVII7 IV9 IV9', 8, 4),
      S('Groove', 'i7 i7 IV9 IV9 i7 i7 IV9 IV9', 8, 4),
      S('Break', 'i7 i7 i7 i7', 4, 2),
    ], { tempo: 100 }),
  },
  {
    id: 'reggae', name: 'Reggae', desc: 'G major, 76 bpm. One-drop with an offbeat skank',
    make: () => song('Untitled', 'G', 'major', 'reggae', '4/4', [
      S('Intro', 'I IV I V', 4, 2),
      S('Verse', 'I IV I V I IV I V', 8, 3),
      S('Chorus', 'IV V I vi IV V I I', 8, 4),
      S('Verse', 'I IV I V I IV I V', 8, 3),
      S('Chorus', 'IV V I vi IV V I I', 8, 4),
    ], { tempo: 76 }),
  },
  {
    id: 'bossa', name: 'Bossa Nova', desc: 'F major, 132 bpm. Nylon guitar over jazz changes',
    make: () => song('Untitled', 'F', 'major', 'bossa', '4/4', [
      S('A', 'Imaj7 Imaj7 II7 II7 ii7 V7 Imaj7 V7', 8, 3),
      S('A', 'Imaj7 Imaj7 II7 II7 ii7 V7 Imaj7 Imaj7', 8, 3),
      S('B', 'IVmaj7 IVmaj7 iv7 bVII7 iii7 VI7 ii7 V7', 8, 4),
      S('A', 'Imaj7 Imaj7 II7 II7 ii7 V7 Imaj7 Imaj7', 8, 3),
    ], { tempo: 132 }),
  },
  {
    id: 'lofi', name: 'Lo-fi Hip-Hop', desc: 'A♭ major, 78 bpm. Royal-road loop on electric piano',
    make: () => song('Untitled', 'A♭', 'major', 'lofi', '4/4', [
      S('Intro', 'IVmaj7 III7 vi7 v7,I7', 4, 2, { mute: { drums: true, bass: true } }),
      S('Loop A', 'IVmaj7 III7 vi7 v7,I7 IVmaj7 III7 vi7 v7,I7', 8, 3),
      S('Loop B', 'ii9 V7sus4 Imaj9 vi9 ii9 V7sus4 Imaj9 Imaj9', 8, 4),
      S('Loop A', 'IVmaj7 III7 vi7 v7,I7 IVmaj7 III7 vi7 v7,I7', 8, 3),
    ], { tempo: 78 }),
  },
  {
    id: 'metal', name: 'Metal', desc: 'E minor, 150 bpm. Phrygian riffing and a half-time breakdown',
    make: () => song('Untitled', 'E', 'minor', 'metal', '4/4', [
      S('Riff', 'i5 i5 bII5 i5 i5 i5 bVII5 bVI5', 8, 3),
      S('Verse', 'i5 bVI5 bVII5 i5 i5 bVI5 bII5 bII5', 8, 4),
      S('Chorus', 'bVI bIII bVII i bVI bIII bVII V', 8, 5),
      S('Breakdown', 'i5 i5 i5 bII5', 4, 2),
      S('Chorus', 'bVI bIII bVII i bVI bIII bVII V', 8, 5),
    ], { tempo: 150 }),
  },
];

function song(title, tonic, mode, style, meter, sections, opts = {}) {
  const band = defaultBand(style);
  if (opts.keysVoice) { band.keys.voice = VOICE_ALIAS[opts.keysVoice] || opts.keysVoice; band.keys.on = true; }
  if (opts.keysPart) band.keys.part = opts.keysPart;
  if (opts.synth) Object.assign(band.synth, { on: true }, opts.synth);
  if (opts.mix) for (const k in opts.mix) band[k].vol = opts.mix[k];
  return {
    v: 1,
    title,
    key: { tonic, mode },
    tempo: opts.tempo || (STYLES[style] || STYLES.pop).tempo,
    meter,
    style,
    swing: null,
    feel: null, // slice 3 (ADR-063): unset until the player picks a timing; it plays its style's ear default (groove.js feelOf)
    click: false,
    seed: 1 + Math.floor(Math.random() * 1e6),
    room: 0.35,
    sections,
    reverb: REVERB_FOR[style] || 'room',
    band,
  };
}

function blankSong() {
  return TEMPLATES[0].make();
}

function normalizeRiff(r) {
  if (!r || typeof r !== 'object' || !Array.isArray(r.steps) || !r.steps.length) return null;
  const len = Math.max(2, Math.min(16, (r.len | 0) || r.steps.length));
  const steps = r.steps.slice(0, 16).map((st) => {
    const f = st && Number.isFinite(Number(st.f)) ? Math.max(-1, Math.min(18, Number(st.f) | 0)) : -1;
    const out = { f, m: st && st.m ? 1 : 0, power: !!(st && st.power) };
    if (st && Number.isFinite(Number(st.v))) out.v = Math.max(0.2, Math.min(1, Number(st.v)));
    return out;
  });
  return { ...(r.name ? { name: String(r.name).slice(0, 40) } : {}), len, steps };
}

function normalizeNeural(n) {
  if (!n || typeof n !== 'object' || !Array.isArray(n.notes) || !n.notes.length) return null;
  const validParts = ['drums', 'bass', 'gtr', 'keys', 'synth'];
  const parts = Array.isArray(n.parts) ? n.parts.filter((p) => validParts.includes(p)) : ['keys'];
  const notes = [];
  for (const x of n.notes.slice(0, 900)) {
    if (!x || !Number.isFinite(Number(x.start_beat)) || !Number.isFinite(Number(x.midi))) continue;
    const tr = x.is_drum ? 'drums' : (validParts.includes(x.track) ? x.track : 'keys');
    notes.push({
      track: tr,
      is_drum: !!(x.is_drum || tr === 'drums'),
      midi: Math.max(0, Math.min(127, Number(x.midi) | 0)),
      start_beat: Math.max(0, Number(x.start_beat)),
      dur_beats: Math.max(0.06, Math.min(32, Number(x.dur_beats) || 0.25)),
      vel: Math.max(0.2, Math.min(1, Number(x.vel) || 0.78)),
    });
  }
  if (!notes.length) return null;
  return {
    mode: ['accompany', 'infill', 'continue'].includes(n.mode) ? n.mode : 'accompany',
    seed: Number.isFinite(Number(n.seed)) ? (Number(n.seed) | 0) : 11,
    guard: Number.isFinite(Number(n.guard)) ? Math.max(0, Math.min(1, Number(n.guard))) : 0.9,
    parts: parts.length ? parts : ['keys'],
    notes,
  };
}

/** Validate/repair a loaded song (old or hand-edited files). Never throws. */
function normalizeSong(s) {
  checkBars(s);
  const base = blankSong();
  if (!s || typeof s !== 'object') return base;
  const out = { ...base, ...s };
  out.key = { ...base.key, ...(s.key || {}) };
  out.band = { ...defaultBand(out.style), ...(s.band || {}) };
  for (const k of ['drums', 'bass', 'gtr', 'keys', 'synth']) out.band[k] = { ...defaultBand(out.style)[k], ...((s.band || {})[k] || {}) };
  if (KIT_ALIAS[out.band.drums.kit]) out.band.drums.kit = KIT_ALIAS[out.band.drums.kit]; // retired kits: the studio kit's recorded twin, the electronic kit's 808
  // the old synthesized voices: organ, pad and synth bass are synth presets now
  for (const k of ['bass', 'keys', 'synth']) if (VOICE_ALIAS[out.band[k].voice]) out.band[k].voice = VOICE_ALIAS[out.band[k].voice];
  const validTrans = { fill: 1, push: 1, break: 1, none: 1 };
  out.sections = Array.isArray(s.sections) && s.sections.length ? s.sections.map((x) => {
    const riff = normalizeRiff(x.riff);
    const neural = normalizeNeural(x.neural);
    // The Stage writer can supply more than 32 explicit bars. Keep the
    // legacy limit on implicit repeats without cutting off written chords.
    const limit = Array.isArray(x.chords) ? Math.max(32, x.chords.length) : 32;
    return {
      id: x.id || newId(), name: x.name || 'Section', bars: Math.max(1, Math.min(limit, x.bars | 0 || 4)), energy: Math.max(1, Math.min(5, x.energy | 0 || 3)), chords: Array.isArray(x.chords) ? x.chords : [], mute: x.mute || {}, fill: x.fill,
      ...(x.parts ? { parts: x.parts } : {}),
      ...(x.beat ? { beat: x.beat } : {}),
      ...(Number.isInteger(x.origin?.si) && x.origin.si >= 0 && Number.isInteger(x.origin.bi) &&
        x.origin.bi >= 0 && x.origin.bi < x.origin.bars && Number.isInteger(x.origin.bars) &&
        (x.origin.nextEnergy == null || Number.isFinite(x.origin.nextEnergy)) ? { origin: x.origin } : {}),
      ...(x.prog ? { prog: x.prog } : {}),
      ...(Number.isFinite(x.tempo) ? { tempo: Math.max(40, Math.min(240, x.tempo)) } : {}),
      ...(x.meter && METERS[x.meter] ? { meter: x.meter } : {}),
      ...(x.key && (x.key.tonic != null || MODES[x.key.mode]) ? { key: x.key } : {}),
      ...(x.transition && validTrans[x.transition] ? { transition: x.transition } : {}),
      ...(riff ? { riff } : {}),
      ...(neural ? { neural } : {}),
    };
  }) : base.sections;
  if (out.endingStyle != null && !['hold', 'tag', 'button'].includes(out.endingStyle)) delete out.endingStyle;
  if (!STYLES[out.style]) out.style = 'pop';
  if (!MODES[out.key.mode]) out.key.mode = 'major';
  if (!out.patterns || typeof out.patterns !== 'object') out.patterns = {};
  for (const sec of out.sections) if (sec.beat && !out.patterns[sec.beat]) delete sec.beat;
  out.tempo = Math.max(40, Math.min(240, Number(out.tempo) || 100));
  return out;
}

// ── more presets: every genre the band can play, odd metres included ──
TEMPLATES.push(
  { id: 'jazzstd', name: 'Jazz Standard', desc: 'B♭ major, 150 bpm. Walking bass and ride under ii–V–I changes',
    make: () => song('Untitled', 'B♭', 'major', 'jazz', '4/4', [
      S('Head A', 'ii7 V7 Imaj7 IVmaj7 viiø7 III7 vi7 vi7', 8, 3),
      S('Head B', 'viiø7 III7 vi7 vi7 ii7 V7 Imaj7 Imaj7', 8, 3),
      S('Solos A', 'ii7 V7 Imaj7 IVmaj7 viiø7 III7 vi7 vi7', 8, 4),
      S('Solos B', 'viiø7 III7 vi7 vi7 ii7 V7 Imaj7 Imaj7', 8, 4),
      S('Head out', 'ii7 V7 Imaj7 IVmaj7 viiø7 III7 vi7 vi7', 8, 3),
    ], { tempo: 150 }) },
  { id: 'jazzwaltz', name: 'Jazz Waltz', desc: 'F major, 132 bpm. Swung three, cycling ii–Vs',
    make: () => song('Untitled', 'F', 'major', 'jazzwaltz', '3/4', [
      S('A', 'Imaj7 vi7 ii7 V7 Imaj7 vi7 ii7 V7', 8, 2),
      S('B', 'iii7 VI7 ii7 V7 iii7 VI7 ii7 V7', 8, 3),
      S('A', 'Imaj7 vi7 ii7 V7 Imaj7 vi7 ii7 V7', 8, 3),
      S('Solos', 'iii7 VI7 ii7 V7 iii7 VI7 ii7 V7', 8, 4),
    ], { tempo: 132 }) },
  { id: 'gospel', name: 'Gospel 12/8', desc: 'A♭ major, 66 bpm. Church triplets, organ swells and a rising vamp',
    make: () => song('Untitled', 'A♭', 'major', 'gospel', '12/8', [
      S('Verse', 'I I/3 IV IV I V/7 vi V', 8, 2),
      S('Chorus', 'IV V iii7 vi7 ii7 V7 I I', 8, 4),
      S('Verse', 'I I/3 IV IV I V/7 vi V', 8, 3),
      S('Vamp', 'IV I/3 ii7 I', 4, 5),
    ], { tempo: 66 }) },
  { id: 'slowblues', name: 'Slow Blues', desc: 'A, 60 bpm in 12/8. Three choruses that build',
    make: () => song('Untitled', 'A', 'major', 'slowblues', '12/8', [
      S('Chorus 1', 'I7 IV7 I7 I7 IV7 IV7 I7 I7 V7 IV7 I7 V7', 12, 2),
      S('Chorus 2', 'I7 IV7 I7 I7 IV7 IV7 I7 I7 V7 IV7 I7 V7', 12, 3),
      S('Chorus 3', 'I7 IV7 I7 I7 IV7 IV7 I7 I7 V7 IV7 I7 V7', 12, 4),
    ], { tempo: 60 }) },
  { id: 'twostep', name: 'Country Two-Step', desc: 'G major, 116 bpm. Boom-chick bass and a singalong chorus',
    make: () => song('Untitled', 'G', 'major', 'twostep', '4/4', [
      S('Intro', 'I I V V', 4, 2),
      S('Verse', 'I I IV IV I I V V', 8, 3),
      S('Chorus', 'IV IV I I V V I I', 8, 4),
      S('Verse', 'I I IV IV I I V V', 8, 3),
      S('Chorus', 'IV IV I I V V I I', 8, 5),
      S('Outro', 'IV V I I', 4, 3),
    ], { tempo: 116 }) },
  { id: 'poppunk', name: 'Pop Punk', desc: 'D major, 172 bpm. Fast eighths, a breakdown, one last chorus',
    make: () => song('Untitled', 'D', 'major', 'punk', '4/4', [
      S('Intro', 'I V vi IV', 4, 4),
      S('Verse', 'I V vi IV I V vi IV', 8, 3),
      S('Pre-chorus', 'ii IV V V', 4, 4),
      S('Chorus', 'IV I V vi IV I V V', 8, 5),
      S('Breakdown', 'vi IV vi V', 4, 2),
      S('Chorus', 'IV I V vi IV I V I', 8, 5),
    ], { tempo: 172 }) },
  { id: 'disco', name: 'Disco', desc: 'A dorian, 118 bpm. Octave bass, string pads, a filtered break',
    make: () => song('Untitled', 'A', 'dorian', 'disco', '4/4', [
      S('Intro', 'i7 IV7 i7 IV7', 4, 2),
      S('Verse', 'i7 IV7 i7 IV7 i7 IV7 bVIImaj7 bVIImaj7', 8, 3),
      S('Chorus', 'bIIImaj7 IV7 i7 i7 bIIImaj7 IV7 i7 i7', 8, 4),
      S('Break', 'i7 i7 IV7 IV7', 4, 1),
      S('Chorus', 'bIIImaj7 IV7 i7 i7 bIIImaj7 IV7 i7 i7', 8, 5),
    ], { tempo: 118 }) },
  { id: 'house', name: 'Deep House', desc: 'F minor, 122 bpm. Minor ninths, offbeat bass, a long drop',
    make: () => song('Untitled', 'F', 'minor', 'house', '4/4', [
      S('Intro', 'i9 i9 iv9 iv9', 4, 2),
      S('Groove', 'i9 iv9 i9 iv9 bVImaj7 bVII7 i9 i9', 8, 3),
      S('Break', 'bVImaj7 bVImaj7 bVII7 bVII7', 4, 1),
      S('Drop', 'i9 iv9 i9 iv9 bVImaj7 bVII7 i9 i9', 8, 5),
    ], { tempo: 122 }) },
  { id: 'afrobeat', name: 'Afrobeat', desc: 'E dorian, 108 bpm. Two-chord vamp, horn-section B, organ',
    make: () => song('Untitled', 'E', 'dorian', 'afrobeat', '4/4', [
      S('Vamp', 'i7 IV7 i7 IV7', 4, 2),
      S('A', 'i7 IV7 i7 IV7 i7 IV7 i7 IV7', 8, 3),
      S('B', 'bVII bVII IV IV bVII bVII IV7 IV7', 8, 4),
      S('Break', 'i7 i7 i7 i7', 4, 2),
      S('A', 'i7 IV7 i7 IV7 i7 IV7 i7 IV7', 8, 5),
    ], { tempo: 108 }) },
  { id: 'samba', name: 'Samba', desc: 'D major, 100 bpm. Nylon comping over a surdo pulse',
    make: () => song('Untitled', 'D', 'major', 'samba', '4/4', [
      S('A', 'Imaj7 VI7 ii7 V7 Imaj7 VI7 ii7 V7', 8, 3),
      S('B', 'IVmaj7 iv7 iii7 VI7 ii7 V7 Imaj7 Imaj7', 8, 4),
      S('A', 'Imaj7 VI7 ii7 V7 Imaj7 VI7 ii7 V7', 8, 4),
      S('B', 'IVmaj7 iv7 iii7 VI7 ii7 V7 Imaj7 Imaj7', 8, 5),
    ], { tempo: 100 }) },
  { id: 'salsa', name: 'Salsa', desc: 'C major, 96 bpm (two-feel). Clave, tumbao and a piano montuno',
    make: () => song('Untitled', 'C', 'major', 'salsa', '4/4', [
      S('Intro', 'I IV V IV', 4, 2),
      S('Montuno', 'I IV V IV I IV V IV', 8, 3),
      S('Coro', 'ii7 V7 I I ii7 V7 I I', 8, 4),
      S('Mambo', 'I IV V IV I IV V IV', 8, 5),
    ], { tempo: 96 }) },
  { id: 'cumbia', name: 'Cumbia', desc: 'A minor, 92 bpm. Güiro, organ and a rolling bass',
    make: () => song('Untitled', 'A', 'minor', 'cumbia', '4/4', [
      S('Intro', 'i i V V', 4, 2),
      S('Verse', 'i iv V i i iv V i', 8, 3),
      S('Chorus', 'bVII bIII V i bVII bIII V i', 8, 4),
      S('Verse', 'i iv V i i iv V i', 8, 4),
    ], { tempo: 92 }) },
  { id: 'rumba', name: 'Rumba Flamenca', desc: 'A minor, 112 bpm. Andalusian cadence, palmas, nylon',
    make: () => song('Untitled', 'A', 'minor', 'rumba', '4/4', [
      S('Verse', 'i bVII bVI V i bVII bVI V', 8, 3),
      S('Chorus', 'iv i V i iv i bVI V', 8, 4),
      S('Falseta', 'i bVII bVI V', 4, 2),
      S('Chorus', 'iv i V i iv i bVI V', 8, 5),
    ], { tempo: 112 }) },
  { id: 'synthwave', name: 'Synthwave', desc: 'A minor, 100 bpm. Night-drive pads, an eighth-note bass and a pulse arpeggio',
    make: () => song('Untitled', 'A', 'minor', 'synthwave', '4/4', [
      S('Intro', 'i bVI bIII bVII', 4, 2),
      S('Verse', 'i bVI bIII bVII i bVI bIII bVII', 8, 3),
      S('Chorus', 'bVI bVII i i bVI bVII bIII V', 8, 4),
      S('Outro', 'i bVI bIII bVII', 4, 2),
    ], { tempo: 100 }) },
  { id: 'boombap', name: 'Boom Bap', desc: 'C minor, 88 bpm. Swung drums, Rhodes, a hook that lifts',
    make: () => song('Untitled', 'C', 'minor', 'hiphop', '4/4', [
      S('Intro', 'i7 bVImaj7 iv7 V7', 4, 2),
      S('Verse', 'i7 bVImaj7 iv7 V7 i7 bVImaj7 iv7 V7', 8, 3),
      S('Hook', 'bVImaj7 bVII7 i7 i7 bVImaj7 bVII7 iv7 V7', 8, 4),
      S('Verse', 'i7 bVImaj7 iv7 V7 i7 bVImaj7 iv7 V7', 8, 3),
    ], { tempo: 88 }) },
  { id: 'trap', name: 'Trap', desc: 'F♯ minor, 140 bpm. Half-time snare, 808s, dark pads',
    make: () => song('Untitled', 'F♯', 'minor', 'trap', '4/4', [
      S('Intro', 'i i bVI bVI', 4, 2),
      S('Verse', 'i i bVI V i i bVI V', 8, 3),
      S('Hook', 'bVI bVII i i bVI bVII i i', 8, 4),
      S('Verse', 'i i bVI V i i bVI V', 8, 3),
      S('Hook', 'bVI bVII i i bVI bVII i i', 8, 5),
    ], { tempo: 140 }) },
  { id: 'ska', name: 'Ska', desc: 'B♭ major, 160 bpm. Offbeat skank and walking bass',
    make: () => song('Untitled', 'B♭', 'major', 'ska', '4/4', [
      S('Verse', 'I vi ii V I vi ii V', 8, 3),
      S('Chorus', 'IV V I vi IV V I I', 8, 4),
      S('Verse', 'I vi ii V I vi ii V', 8, 3),
      S('Chorus', 'IV V I vi IV V I I', 8, 5),
    ], { tempo: 160 }) },
  { id: 'reggaeton', name: 'Reggaeton', desc: 'B minor, 95 bpm. Dembow riddim under a minor loop',
    make: () => song('Untitled', 'B', 'minor', 'dembow', '4/4', [
      S('Intro', 'i bVI bIII bVII', 4, 2),
      S('Verse', 'i bVI bIII bVII i bVI bIII bVII', 8, 3),
      S('Coro', 'bVI bVII i i bVI bVII i i', 8, 4),
      S('Verse', 'i bVI bIII bVII i bVI bIII bVII', 8, 4),
    ], { tempo: 95 }) },
  { id: 'celtic', name: 'Celtic Jig', desc: 'D mixolydian, 112 bpm in 6/8. A and B parts, twice round',
    make: () => song('Untitled', 'D', 'mixolydian', 'celtic', '6/8', [
      S('A', 'I I bVII bVII I I bVII I', 8, 3),
      S('B', 'I IV I bVII I IV bVII I', 8, 4),
      S('A', 'I I bVII bVII I I bVII I', 8, 4),
      S('B', 'I IV I bVII I IV bVII I', 8, 5),
    ], { tempo: 112 }) },
  { id: 'prog78', name: 'Seven-Eight Prog', desc: 'E minor, 7/8 at 120. Short-short-long riffing and a big chorus',
    make: () => song('Untitled', 'E', 'minor', 'prog', '7/8', [
      S('Riff', 'i i bVI bVII', 4, 3),
      S('Verse', 'i bVI bIII bVII i bVI bIII V', 8, 3),
      S('Chorus', 'bVI bVII i i bVI bVII V V', 8, 4),
      S('Riff', 'i i bVI bVII', 4, 5),
    ], { tempo: 120 }) },
  { id: 'fivefour', name: 'Five-Four Groove', desc: 'D dorian, 5/4 at 116. A three-plus-two vamp to solo over',
    make: () => song('Untitled', 'D', 'dorian', 'funk', '5/4', [
      S('A', 'i7 IV7 i7 IV7', 4, 3),
      S('B', 'bIIImaj7 IV7 v7 i7', 4, 4),
      S('Solos', 'i7 IV7 i7 IV7 bIIImaj7 IV7 v7 i7', 8, 4),
      S('A', 'i7 IV7 i7 IV7', 4, 3),
    ], { tempo: 116 }) },
  { id: 'sevenfour', name: 'Seven-Four Blues', desc: 'A minor, 7/4 at 112. A minor blues that never quite lands',
    make: () => song('Untitled', 'A', 'minor', 'rock', '7/4', [
      S('Head', 'i7 i7 iv7 i7 v7 iv7 i7 v7', 8, 3),
      S('Solos', 'i7 i7 iv7 i7 v7 iv7 i7 v7', 8, 4),
      S('Head', 'i7 i7 iv7 i7 v7 iv7 i7 v7', 8, 3),
    ], { tempo: 112 }) },
  { id: 'nineeight', name: 'Nine-Eight Dance', desc: 'D phrygian dominant, 9/8 at 110. A Turkish nine, two-two-two-three',
    make: () => song('Untitled', 'D', 'phrygianDominant', 'rumba', '9/8', [
      S('A', 'I bII I bII iv bII I I', 8, 3),
      S('B', 'iv iv I I bVII bII I I', 8, 4),
      S('A', 'I bII I bII iv bII I I', 8, 5),
    ], { tempo: 110 }) },
  { id: 'math58', name: 'Math Rock 5/8', desc: 'A major, 5/8 at 140. Bright sevenths in a three-plus-two',
    make: () => song('Untitled', 'A', 'major', 'indie', '5/8', [
      S('A', 'Imaj7 IVmaj7 vi7 V', 4, 3),
      S('B', 'IVmaj7 V iii7 vi7', 4, 4),
      S('A', 'Imaj7 IVmaj7 vi7 V', 4, 4),
      S('Outro', 'IVmaj7 V Imaj7 Imaj7', 4, 3),
    ], { tempo: 140 }) },
  { id: 'eleven8', name: 'Eleven-Eight', desc: 'E minor, 11/8 at 132. Three threes and a two',
    make: () => song('Untitled', 'E', 'minor', 'prog', '11/8', [
      S('A', 'i bVII bVI bVII', 4, 3),
      S('B', 'iv bVI bVII i', 4, 4),
      S('A', 'i bVII bVI V', 4, 5),
    ], { tempo: 132 }) },
  { id: 'folkwaltz', name: 'Folk Waltz', desc: 'G major, 96 bpm in 3/4. Fingerpicked and gentle',
    make: () => song('Untitled', 'G', 'major', 'folk', '3/4', [
      S('Verse', 'I IV I V I IV V I', 8, 2),
      S('Chorus', 'IV I V I IV I V I', 8, 3),
      S('Verse', 'I IV I V I IV V I', 8, 3),
      S('Chorus', 'IV I V I IV I V I', 8, 4),
    ], { tempo: 96 }) },
);
// the family each preset belongs to, for the preset shelf
const TEMPLATE_GENRE = {
  folk: 'Folk & Country', pop: 'Pop & Indie', ballad: 'Pop & Indie', soul68: 'Soul, Funk & Gospel', neosoul: 'Soul, Funk & Gospel', americana: 'Folk & Country',
  motown: 'Soul, Funk & Gospel', altrock: 'Rock, Punk & Prog', blues: 'Jazz & Blues', funk: 'Soul, Funk & Gospel', reggae: 'Reggae & Caribbean', bossa: 'Latin & Brazilian',
  lofi: 'Electronic & Dance', metal: 'Metal', jazzstd: 'Jazz & Blues', jazzwaltz: 'Jazz & Blues', gospel: 'Soul, Funk & Gospel', slowblues: 'Jazz & Blues',
  twostep: 'Folk & Country', poppunk: 'Rock, Punk & Prog', disco: 'Electronic & Dance', house: 'Electronic & Dance', afrobeat: 'World', samba: 'Latin & Brazilian',
  salsa: 'Latin & Brazilian', cumbia: 'Latin & Brazilian', rumba: 'Latin & Brazilian', synthwave: 'Electronic & Dance', boombap: 'Electronic & Dance',
  trap: 'Electronic & Dance', ska: 'Reggae & Caribbean', reggaeton: 'Reggae & Caribbean', celtic: 'World', prog78: 'Odd time', fivefour: 'Odd time',
  sevenfour: 'Odd time', nineeight: 'Odd time', math58: 'Odd time', eleven8: 'Odd time', folkwaltz: 'Folk & Country',
};
// ── heavy library v1 (1 Dec 2026): ten heavy and progressive tracks ──
Object.assign(TEMPLATE_GENRE, { thrash: 'Metal', nwobhm: 'Metal', powermetal: 'Metal', doom: 'Metal', stoner: 'Rock, Punk & Prog',
  deathmetal: 'Metal', blackmetal: 'Metal', djent: 'Metal', hardcore: 'Rock, Punk & Prog', symphprog: 'Rock, Punk & Prog' });
TEMPLATES.push(
  { id: 'thrash', name: 'Thrash Metal', desc: 'E minor, 184 bpm. A downpicked riff, a skank-beat verse and a half-time mosh part',
    make: () => song('Untitled', 'E', 'minor', 'thrash', '4/4', [
      S('Intro', 'i5 i5 i5 i5,bII5', 4, 2),
      S('Riff', 'i5,bII5 i5 i5,bII5 bV5 i5,bII5 i5 bIII5,bII5 i5', 8, 4),
      S('Verse', 'i5 i5 bVI5 bVII5 i5 i5 bVI5 bV5', 8, 3),
      S('Chorus', 'bVI5 bVII5 i5 i5 bVI5 bVII5 bII5 bII5', 8, 5),
      S('Mosh', 'i5 i5,bIII5 i5 bII5', 4, 2),
      S('Chorus', 'bVI5 bVII5 i5 i5 bVI5 bVII5 i5 i5', 8, 5),
    ], { tempo: 184 }) },
  { id: 'nwobhm', name: 'Classic Metal Gallop', desc: 'E minor, 160 bpm. Galloping verses and a chorus that lifts to the relative major',
    make: () => song('Untitled', 'E', 'minor', 'nwobhm', '4/4', [
      S('Intro', 'i5 bVI5 bVII5 i5', 4, 3),
      S('Verse', 'i5 i5 bVI5 bVII5 i5 i5 bVI5 bVII5', 8, 3),
      S('Pre-chorus', 'iv iv V V', 4, 4),
      S('Chorus', 'bIII bVII i bVI bIII bVII i i', 8, 5),
      S('Solo', 'i5 bVII5 bVI5 bVII5 i5 bVII5 bVI5 V', 8, 4),
      S('Chorus', 'bIII bVII i bVI bVI bVII i i', 8, 5),
    ], { tempo: 160 }) },
  { id: 'powermetal', name: 'Power Metal', desc: 'D minor, 168 bpm. Double kick throughout and a circle-of-fifths solo',
    make: () => song('Untitled', 'D', 'minor', 'powermetal', '4/4', [
      S('Intro', 'i bVI bVII i', 4, 3),
      S('Verse', 'i5 i5 bVI5 bVII5 i5 i5 bVI5 bVII5', 8, 3),
      S('Pre-chorus', 'iv iv V V', 4, 4),
      S('Chorus', 'bIII bVII i bVI bIII bVII V V', 8, 5),
      S('Solo', 'i iv bVII bIII bVI ii° V V', 8, 4),
      S('Chorus', 'bIII bVII i bVI bVI bVII i i', 8, 5),
    ], { tempo: 168 }) },
  { id: 'doom', name: 'Doom', desc: 'D Phrygian, 66 bpm. One riff, played slowly enough to hear every string',
    make: () => song('Untitled', 'D', 'phrygian', 'doom', '4/4', [
      S('Dirge', 'i5 i5 bIII5 bII5', 4, 2),
      S('Riff', 'i5 bIII5 bII5 i5 i5 bIII5 bV5 bV5', 8, 3),
      S('Lift', 'bVI5 bVI5 bVII5 bVII5 i5 i5 i5 bII5', 8, 5),
      S('Riff', 'i5 bIII5 bII5 i5 i5 bIII5 bII5 i5', 8, 3),
      S('Dirge', 'i5 i5 bIII5 bII5', 4, 1),
    ], { tempo: 66 }) },
  { id: 'stoner', name: 'Stoner Rock', desc: 'E Dorian, 104 bpm. A blues-scale riff, a swung verse and room to jam',
    make: () => song('Untitled', 'E', 'dorian', 'stoner', '4/4', [
      S('Riff', 'i5 bIII5,IV5 i5 bIII5,bV5', 4, 3),
      S('Verse', 'i5 i5 bVII5 IV5 i5 i5 bVII5 IV5', 8, 3),
      S('Chorus', 'bVII5 IV5 i5 i5 bVII5 IV5 bIII5 bIII5', 8, 5),
      S('Jam', 'i7 IV7 i7 IV7 i7 IV7 bVII bVII', 8, 4),
      S('Riff', 'i5 bIII5,IV5 i5 bIII5,bV5', 4, 3),
    ], { tempo: 104 }) },
  { id: 'deathmetal', name: 'Death Metal', desc: 'E Phrygian, 190 bpm. Blast beats, a tremolo-picked verse and a half-time groove',
    make: () => song('Untitled', 'E', 'phrygian', 'death', '4/4', [
      S('Blast', 'i5,bII5 i5,bV5 i5,bII5 bIII5,III5', 4, 5),
      S('Verse', 'i5 i5 bII5 bII5 i5 i5 bV5 IV5', 8, 4),
      S('Groove', 'i5 i5,bIII5 i5 bII5', 4, 2),
      S('Blast', 'i5,bII5 i5,bV5 i5,bII5 bIII5,III5', 4, 5),
      S('Verse', 'i5 i5 bII5 bII5 i5 i5 bV5 bII5', 8, 4),
    ], { tempo: 190 }) },
  { id: 'blackmetal', name: 'Black Metal', desc: 'A minor, 150 bpm. Tremolo-strummed minor chords over blast beats, then a march',
    make: () => song('Untitled', 'A', 'minor', 'blackmetal', '4/4', [
      S('Intro', 'i bvi i bvi', 4, 2, { mute: { drums: true } }),
      S('Blast', 'i bVI bIII v i bVI bIII v', 8, 5),
      S('March', 'i i bvi bvi iv iv i i', 8, 3),
      S('Blast', 'i bVI bIII v i bVI bvi bvi', 8, 5),
      S('Outro', 'i bvi i bvi', 4, 1),
    ], { tempo: 150 }) },
  { id: 'djent', name: 'Djent', desc: 'E Phrygian, 120 bpm. Low syncopated chugs, a wide chorus and a breakdown',
    make: () => song('Untitled', 'E', 'phrygian', 'djent', '4/4', [
      S('Riff', 'i5 i5 i5,bII5 bVII5,bII5', 4, 3),
      S('Verse', 'i5 i5 i5 bII5 i5 i5 bVI5 bVII5', 8, 3),
      S('Chorus', 'bVI bVII i i bVI bVII bIII bIII', 8, 5),
      S('Breakdown', 'i5 i5 i5 bII5,bV5', 4, 2),
      S('Chorus', 'bVI bVII i i bVI bVII i i', 8, 5),
    ], { tempo: 120 }) },
  { id: 'hardcore', name: 'Hardcore Punk', desc: 'E minor, 188 bpm. D-beat verses and a half-time part for the pit',
    make: () => song('Untitled', 'E', 'minor', 'hardcore', '4/4', [
      S('Intro', 'i5 bIII5 i5 bVII5', 4, 3),
      S('Verse', 'i5 bIII5 i5 bVII5 i5 bIII5 bVI5 bVII5', 8, 4),
      S('Chorus', 'bVI5 bVII5 i5 i5 bVI5 bVII5 i5 i5', 8, 5),
      S('Half-time', 'i5 i5 bII5 bII5', 4, 2),
      S('Chorus', 'bVI5 bVII5 i5 i5 bVI5 bVII5 i5 i5', 8, 5),
    ], { tempo: 188 }) },
  { id: 'symphprog', name: 'Symphonic Prog', desc: 'D Mixolydian, 104 bpm. Organ and strings, a pedal-point overture, borrowed chords in the bridge',
    make: () => song('Untitled', 'D', 'mixolydian', 'prog70s', '4/4', [
      S('Overture', 'I bVII/1 IV/1 I', 4, 2, { mute: { drums: true } }),
      S('Verse', 'I bVII IV I I bVII bVI bVII', 8, 3),
      S('Bridge', 'bIII bVII IV I bIII bVII bVI V', 8, 4),
      S('Theme', 'IV V I I IV V vi vi', 8, 5),
      S('Coda', 'I bVI bVII I', 4, 3),
    ], { tempo: 104 }) },
);
// ── library commission (28 Nov 2026): three idioms the shelf was missing ──
TEMPLATES.push(
  { id: 'mbaqanga', name: 'Mbaqanga', desc: 'C major, 120 bpm. The marabi cycle that never stops turning, interlocking guitar and organ',
    make: () => song('Untitled', 'C', 'major', 'afrobeat', '4/4', [
      S('Intro', 'I IV I/5 V', 4, 2, { mute: { drums: true } }),
      S('Cycle', 'I IV I/5 V I IV I/5 V', 8, 3),
      S('Lift', 'IV IV I/5 I/5 V V I I', 8, 4),
      S('Cycle', 'I IV I/5 V I IV I/5 V', 8, 4),
      S('Break', 'I IV I/5 V', 4, 2),
      S('Cycle', 'I IV I/5 V I IV I/5 V', 8, 5),
    ], { tempo: 120 }) },
  { id: 'ground', name: 'Divisions on a Ground', desc: 'D minor, 96 bpm. The passamezzo antico four times over, each round busier: improvise your own divisions on it',
    make: () => song('Untitled', 'D', 'minor', 'folk', '4/4', [
      S('Ground', 'i bVII i V bIII bVII i,V i', 8, 1, { mute: { drums: true } }),
      S('Division 1', 'i bVII i V bIII bVII i,V i', 8, 2, { mute: { drums: true } }),
      S('Division 2', 'i bVII i V bIII bVII i,V i', 8, 3, { mute: { drums: true } }),
      S('Division 3', 'i bVII i V bIII bVII i,V i', 8, 4, { mute: { drums: true } }),
    ], { tempo: 96, keysVoice: 'strings', keysPart: 'pad' }) },
  { id: 'birdblues', name: 'Bebop Blues', desc: 'F major, 160 bpm. The Bird blues: head, two solo choruses, head',
    make: () => song('Untitled', 'F', 'major', 'jazz', '4/4', [
      S('Head', 'Imaj7 viiø7,III7 vi7,II7 v7,I7 IV7 iv7,bVII7 iii7,VI7 biii7,bVI7 ii7 V7 I7,VI7 ii7,V7', 12, 3),
      S('Solo 1', 'Imaj7 viiø7,III7 vi7,II7 v7,I7 IV7 iv7,bVII7 iii7,VI7 biii7,bVI7 ii7 V7 I7,VI7 ii7,V7', 12, 3),
      S('Solo 2', 'Imaj7 viiø7,III7 vi7,II7 v7,I7 IV7 iv7,bVII7 iii7,VI7 biii7,bVI7 ii7 V7 I7,VI7 ii7,V7', 12, 4),
      S('Head', 'Imaj7 viiø7,III7 vi7,II7 v7,I7 IV7 iv7,bVII7 iii7,VI7 biii7,bVI7 ii7 V7 I7,VI7 ii7,V7', 12, 3),
    ], { tempo: 160 }) },
);
Object.assign(TEMPLATE_GENRE, { mbaqanga: 'World', ground: 'Folk & Country', birdblues: 'Jazz & Blues' });
// ── synth engine v1 (29 Nov 2026): a starting point for each synth style, written the way those records were ──
TEMPLATES.push(
  { id: 'synthpop', name: 'Synth-pop', desc: 'D major, 118 bpm. Verses on vi–IV–I–V, a chorus that lifts, a square lead answering every line',
    make: () => song('Untitled', 'D', 'major', 'synthpop', '4/4', [
      S('Intro', 'vi IV I V', 4, 2),
      S('Verse', 'vi IV I V vi IV I V', 8, 3),
      S('Pre-chorus', 'ii7 IV Vsus4 V', 4, 3),
      S('Chorus', 'I V vi IV I V IV V', 8, 4),
      S('Verse', 'vi IV I V vi IV I V', 8, 3),
      S('Chorus', 'I V vi IV I V IV V', 8, 5),
      S('Outro', 'vi IV I I', 4, 2),
    ], { tempo: 118 }) },
  { id: 'italo', name: 'Italo Disco', desc: 'A minor, 120 bpm. An octave bass under a loop that never resolves, then the circle of fifths',
    make: () => song('Untitled', 'A', 'minor', 'italo', '4/4', [
      S('Intro', 'i bVI bVII i', 4, 2, { mute: { synth: true } }),
      S('Verse', 'i bVI bVII i i bVI bVII V', 8, 3),
      S('Chorus', 'i iv bVII bIII bVI iiø7 V7 i', 8, 4),
      S('Verse', 'i bVI bVII i i bVI bVII V', 8, 3),
      S('Chorus', 'i iv bVII bIII bVI iiø7 V7 i', 8, 5),
    ], { tempo: 120 }) },
  { id: 'citypop', name: 'City Pop', desc: 'E major, 104 bpm. The royal road in major sevenths: slap bass, FM keys, a mallet line between the phrases',
    make: () => song('Untitled', 'E', 'major', 'citypop', '4/4', [
      S('Intro', 'IVmaj7 III7 vi7 v7,I7', 4, 2),
      S('Verse', 'IVmaj7 III7 vi7 v7,I7 IVmaj7 III7 vi7 vi7', 8, 3),
      S('Chorus', 'IVmaj7 V/4 iii7 vi7 ii7 V7sus4 Imaj7 Imaj7', 8, 4),
      S('Verse', 'IVmaj7 III7 vi7 v7,I7 IVmaj7 III7 vi7 vi7', 8, 3),
      S('Chorus', 'IVmaj7 V/4 iii7 vi7 ii7 V7sus4 Imaj7 Imaj7', 8, 5),
    ], { tempo: 104 }) },
  { id: 'gfunk', name: 'G-funk', desc: 'E dorian, 92 bpm. A minor-seventh bounce, a bass that slides, a high sine lead that answers',
    make: () => song('Untitled', 'E', 'dorian', 'gfunk', '4/4', [
      S('Intro', 'i7 i7 IV7 IV7', 4, 2),
      S('Verse', 'i7 IV7 i7 IV7 i7 IV7 bVII7 bVII7', 8, 3),
      S('Hook', 'bVImaj7 bVII7 i7 i7 bVImaj7 bVII7 i7 IV7', 8, 4),
      S('Verse', 'i7 IV7 i7 IV7 i7 IV7 bVII7 bVII7', 8, 3),
      S('Hook', 'bVImaj7 bVII7 i7 i7 bVImaj7 bVII7 i7 IV7', 8, 4),
    ], { tempo: 92 }) },
  { id: 'trance', name: 'Trance', desc: 'A minor, 138 bpm. The breakdown is the point: pads alone, then the arp, then the kick comes back',
    make: () => song('Untitled', 'A', 'minor', 'trance', '4/4', [
      S('Intro', 'i i bVI bVI i i bVI bVI', 8, 2, { mute: { synth: true } }),
      S('Build', 'i bVI bIII bVII i bVI bIII bVII', 8, 3),
      S('Breakdown', 'bVI bVII i i bVI bVII bIII bIII', 8, 1, { mute: { drums: true, bass: true } }),
      S('Rise', 'bVI bVII i i', 4, 3, { mute: { bass: true } }),
      S('Drop', 'i bVI bIII bVII i bVI bIII bVII', 8, 5),
    ], { tempo: 138 }) },
  { id: 'acidhouse', name: 'Acid House', desc: 'C minor, 124 bpm. Mostly one chord: the bass line does everything, slides and all',
    make: () => song('Untitled', 'C', 'minor', 'acid', '4/4', [
      S('Intro', 'i i i i', 4, 2, { mute: { synth: true } }),
      S('Jack', 'i i i i i i i i', 8, 3),
      S('Squelch', 'i i iv iv i i bVII bVII', 8, 4),
      S('Break', 'i i i i', 4, 1, { mute: { drums: true } }),
      S('Jack', 'i i i i i i iv iv', 8, 5),
    ], { tempo: 124 }) },
  { id: 'chiptune', name: 'Chiptune', desc: 'C major, 150 bpm. A stage theme: a square-wave tune over a pulse arpeggio and a triangle bass',
    make: () => song('Untitled', 'C', 'major', 'chiptune', '4/4', [
      S('Intro', 'I V vi IV', 4, 2),
      S('A', 'I V vi IV I V IV V', 8, 3),
      S('B', 'vi IV I V vi IV bVII V', 8, 4),
      S('A', 'I V vi IV I V IV V', 8, 4),
      S('Ending', 'IV V I I', 4, 5),
    ], { tempo: 150 }) },
  { id: 'electropop', name: 'Electropop', desc: 'G major, 120 bpm. A sub bass, chords that pump with the kick, a drop that goes four on the floor',
    make: () => song('Untitled', 'G', 'major', 'electropop', '4/4', [
      S('Intro', 'IV V vi vi', 4, 2),
      S('Verse', 'vi IV I V vi IV I V', 8, 3),
      S('Pre-chorus', 'IV IV V V', 4, 3),
      S('Drop', 'vi IV I V vi IV I V', 8, 5),
      S('Verse', 'vi IV I V vi IV I V', 8, 3),
      S('Drop', 'vi IV I V vi IV I V', 8, 5),
    ], { tempo: 120 }) },
);
Object.assign(TEMPLATE_GENRE, { synthpop: 'Pop & Indie', italo: 'Electronic & Dance', citypop: 'Pop & Indie', gfunk: 'Electronic & Dance', trance: 'Electronic & Dance', acidhouse: 'Electronic & Dance', chiptune: 'Electronic & Dance', electropop: 'Pop & Indie' });

for (const t of TEMPLATES) t.genre = TEMPLATE_GENRE[t.id] || 'Pop & Indie';

return { rn, PROGRESSIONS, newId, fillBars, section, defaultBand, TEMPLATES, song, blankSong, normalizeSong, TEMPLATE_GENRE };
})();
__mods["progressions"] = (() => {
// The progression library: what bands actually play, from the four-chord workhorses to the
// genuinely strange. Written in Roman numerals (see rn() in songs.js), so every entry works in any key.
//   rarity  common: the backbone of a genre · interesting: a known move with a twist · exotic: rare colours
//   mode    the key it lives in (sets the song's key mode when you use it)
//   scale   optional: the scale players reach for over the whole thing (the jam view's "Key" lens)
//   style   the band style that suits it; tempo in bpm
//   name    catalogue title. The compact startup list falls back to numerals until hydration.
//   aka     optional: other names and well-known places it is heard, for search
// Edition 2 (library commission, 28 Nov 2026): duplicates merged (old ids still resolve through ALIASES),
// styles matched to the band's newer genre styles, forms corrected, and the historic grounds, marabi
// cycle, Bird blues and Lady Bird turnaround added. Every entry is a harmonic idiom, not a copy of a song;
// titles in `aka` are there so people can find a sound they already know.
const { rn } = __mods["songs"];
const GENRES = ['Pop', 'Rock', 'Metal', 'Prog', 'Punk & Indie', 'Blues', 'Jazz', 'Soul & R&B', 'Funk', 'Gospel', 'Folk & Country', 'Latin', 'Flamenco', 'Reggae & Caribbean', 'African', 'Balkan & Middle East', 'Electronic', 'Lo-fi & Hip-hop', 'Film & Game', 'Classical & Early', 'J-pop & Anime'];
const RARITY = { common: 'Common', interesting: 'Interesting', exotic: 'Exotic' };

const P = (id, roman, mode, rarity, genres, mood, why, style, tempo, extra = {}) => ({ id, roman, mode, rarity, genres, mood, why, style, tempo, ...extra });

// L0b-L2 (Conv 06): full 169-progression catalogue lives in dev/src/band/progressions.json -> band-catalogue.json
// (lazy-loaded on first tap / Jam library open). This compact 33-row seed preserves synchronous pilot, loop,
// Call & Answer, and non-4/4 parity while cutting ~26 KB from first-load index.html.
const LIB = [
  P('axis', 'I V vi IV', 'major', 'common', ["Pop","Rock","Punk & Indie","Electronic"], 'Uplifting', '', 'pop', 112, {"aka":["four chords","pop punk","let it be"]}),
  P('blues12', 'I7 I7 I7 I7 IV7 IV7 I7 I7 V7 IV7 I7 V7', 'major', 'common', ["Blues","Rock","Jazz"], 'Gritty', '', 'shuffle', 96, {"scale":"blues","name":"Twelve-bar blues","aka":["12 bar","shuffle"]}),
  P('mixorock', 'I bVII IV I', 'major', 'common', ["Rock","Folk & Country","Pop"], 'Swagger', '', 'rock', 126, {"scale":"mixolydian","aka":["double plagal","hey jude coda","mixolydian"]}),
  P('epic', 'i bVI bIII bVII', 'minor', 'common', ["Rock","Film & Game","Electronic","Pop","Latin"], 'Epic', '', 'rock', 120, {"aka":["aeolian","reggaeton","synthwave","night drive"]}),
  P('andalusian', 'i bVII bVI V', 'minor', 'common', ["Flamenco","Rock","Latin","Classical & Early"], 'Dramatic', '', 'rumba', 112, {"scale":"harmonicMinor","aka":["hit the road jack","flamenco","phrygian cadence"]}),
  P('dorianvamp', 'i7 IV7', 'dorian', 'common', ["Funk","Rock","Soul & R&B","Latin","African"], 'Cool groove', '', 'funk', 100, {"scale":"dorian","aka":["oye como va","afrobeat vamp","dorian"]}),
  P('iiVI', 'ii7 V7 Imaj7 Imaj7', 'major', 'common', ["Jazz","Soul & R&B","Latin"], 'Sophisticated', '', 'jazz', 132, {"aka":["two five one","ii v i","guide tones"]}),
  P('doowop', 'I vi IV V', 'major', 'common', ["Pop","Soul & R&B"], 'Nostalgic', '', 'motown', 118, {"aka":["50s progression","stand by me","ice cream changes"]}),
  P('lushpair', 'Imaj7 IVmaj7', 'major', 'common', ["Lo-fi & Hip-hop","Soul & R&B","Pop"], 'Dreamy', '', 'lofi', 78),
  P('royal', 'IVmaj7 V7 iii7 vi7', 'major', 'common', ["J-pop & Anime","Pop","Soul & R&B"], 'Yearning', '', 'pop', 104, {"aka":["royal road","odo shinko","anime"]}),
  P('minorblues', 'i7 i7 i7 i7 iv7 iv7 i7 i7 bVI7 V7 i7 V7', 'minor', 'common', ["Blues","Jazz","Rock"], 'Brooding', '', 'shuffle', 84, {"scale":"minPent","name":"Minor twelve-bar blues"}),
  P('sensitive', 'vi IV I V', 'major', 'common', ["Pop","Rock","Punk & Indie","Electronic"], 'Bittersweet', '', 'pop', 104, {"aka":["sensitive female","kpop","edm"]}),
  P('pachelbel', 'I V vi iii IV I IV V', 'major', 'common', ["Classical & Early","Pop"], 'Graceful', '', 'ballad', 70, {"name":"Pachelbel's Canon","aka":["canon in d","pachelbel"]}),
  P('cadence', 'I IV V I', 'major', 'common', ["Folk & Country","Gospel","Classical & Early"], 'Resolved', '', 'folk', 100),
  P('slow128', 'I7 IV7 I7 I7 IV7 IV7 I7 I7 V7 IV7 I7 V7', 'major', 'common', ["Blues"], 'Aching', '', 'slowblues', 60, {"meter":"12/8","scale":"blues","name":"Slow twelve-bar in 12/8"}),
  P('aeolianvamp', 'i bVII bVI bVII', 'minor', 'common', ["Rock","Electronic","Film & Game"], 'Brooding drive', '', 'indie', 118, {"aka":["all along the watchtower","synthwave"]}),
  P('heavy', 'i5 bVI5 bVII5 i5', 'minor', 'common', ["Metal","Rock"], 'Heavy', '', 'metal', 150, {"scale":"minPent"}),
  P('onechord', 'I9 I9 I9 I9', 'mixolydian', 'common', ["Funk","Soul & R&B"], 'Hypnotic', '', 'funk', 104, {"scale":"mixolydian","aka":["e9 vamp","one chord","james brown"]}),
  P('autumn', 'ii7 V7 Imaj7 IVmaj7 viiø7 III7 vi7 vi7', 'major', 'common', ["Jazz","Latin"], 'Melancholy, flowing', '', 'jazz', 126, {"name":"Major and minor ii–V–Is","aka":["autumn leaves","circle"]}),
  P('bossa', 'Imaj7 II7 ii7 V7', 'major', 'common', ["Latin","Jazz"], 'Breezy', '', 'bossa', 132, {"aka":["bossa nova"]}),
  P('reggae', 'I IV V IV', 'major', 'common', ["Reggae & Caribbean"], 'Laid back', '', 'reggae', 76, {"name":"I – IV – V – IV, one drop"}),
  P('jazzwaltzlib', 'Imaj7 vi7 ii7 V7', 'major', 'common', ["Jazz"], 'Lilting', '', 'jazzwaltz', 132, {"meter":"3/4","name":"I – vi – ii – V in 3/4"}),
  P('creep', 'I III IV iv', 'major', 'interesting', ["Rock","Punk & Indie","Pop"], 'Haunted', '', 'indie', 92, {"aka":["creep"]}),
  P('lydian', 'I II', 'lydian', 'interesting', ["Film & Game","Pop","Rock","Prog"], 'Wonder', '', 'indie', 100, {"scale":"lydian"}),
  P('tritonesub', 'ii7 bII7 Imaj7 Imaj7', 'major', 'interesting', ["Jazz","Latin","Soul & R&B"], 'Slinky', '', 'jazz', 132, {"aka":["tritone substitution"]}),
  P('backdoor', 'iv7 bVII7 Imaj7 Imaj7', 'major', 'interesting', ["Jazz","Soul & R&B","Pop"], 'Warm surprise', '', 'motown', 104, {"aka":["backdoor two five"]}),
  P('folia', 'i V i bVII bIII bVII i V', 'harmonicMinor', 'interesting', ["Classical & Early","Flamenco"], 'Courtly', '', 'ballad', 96, {"meter":"3/4","name":"La Folia","aka":["folia","sarabande","baroque"]}),
  P('romanesca', 'bIII bVII i V bIII bVII i,V i', 'harmonicMinor', 'interesting', ["Classical & Early","Folk & Country"], 'Wistful, ancient', '', 'folk', 96, {"meter":"3/4","name":"Romanesca","aka":["greensleeves","renaissance","ground"]}),
  P('sevenrock', 'i bVI bIII bVII', 'minor', 'interesting', ["Rock","Metal"], 'Lopsided, driving', '', 'prog', 120, {"meter":"7/8","name":"i – ♭VI – ♭III – ♭VII in 7/8"}),
  P('fivedorian', 'i7 IV7 i7 IV7', 'dorian', 'interesting', ["Jazz","Funk","Prog"], 'Loping', '', 'funk', 116, {"meter":"5/4","scale":"dorian","name":"Dorian vamp in 5/4"}),
  P('karsilama', 'I bII I bII', 'phrygianDominant', 'exotic', ["Balkan & Middle East"], 'Spiralling', '', 'folk', 110, {"meter":"9/8","scale":"phrygianDom","name":"I – ♭II in 9/8, karşılama","aka":["karsilama","turkish","hijaz"]}),
  P('balkan', 'i iv V i', 'harmonicMinor', 'exotic', ["Balkan & Middle East","Folk & Country"], 'Wild, dancing', '', 'folk', 140, {"meter":"7/8","name":"i – iv – V – i in 7/8","aka":["ruchenitsa","bulgarian","balkan"]}),
  P('sevenriff', 'i5 i5 bVII5 bVI5', 'minor', 'interesting', ["Prog","Metal","Rock"], 'Lopsided', '', 'prog', 132, {"meter":"7/8","scale":"aeolian","name":"Seven-eight minor riff"}),
];

// Earlier editions had the same chords filed more than once. Their ids still open the entry that replaced them,
// so saved jams, the Jam shelf and Call and answer keep working.
const ALIASES = {
  punk: 'axis', kpop: 'sensitive', anime: 'royal', ivi: 'lift',
  mixovamp: 'mixorock', celtic: 'celticmix', dorianjam: 'dorianvamp', afrovamp: 'dorianvamp',
  punkfast: 'threechord', montuno: 'salsamontuno', bolero: 'minorcadence', countrybasic: 'twostep',
  synthmin: 'epic', reggaetonloop: 'epic', synthwave: 'aeolianvamp', houseninths: 'house',
  minoriiVi: 'minoriiv', phrygianvamp: 'phrygianmetal', rhythmA: 'rhythm', chromaticmed: 'mediantshift',
};

const toEntry = (p) => ({ ...p, bars: rn(p.roman), name: p.name || p.roman.replace(/,/g, ' ').split(/\s+/).join(' – ').replace(/b/g, '♭').replace(/#/g, '♯') });
const PROGRESSIONS_LIB = LIB.filter((p) => !p.hidden).map(toEntry);
// Desktop discovery and legacy lookup are separate. Old lib: links, saved
// songs and the full catalogue can still resolve after the picker changes.
const desktop = window.location?.hostname === '127.0.0.1' &&
  new URLSearchParams(window.location.search).get('desktop') === '1' &&
  !new URLSearchParams(window.location.search).has('phone');
const sessions = desktop ? [
  { id:'quickchange', name:'Texas Shuffle', track:'v2:blues-shuffle', aka:['quick change','12 bar'],
    roman:'I7 IV7 I7 I7 IV7 IV7 I7 I7 V7 IV7 I7 V7', mood:'Restless', tempo:114,
    why:'Move to IV7 in bar two. Its third sits a half step below the seventh of I7.' },
  { id:'longv', name:'Long V Blues', track:'v2:long-v-blues', aka:['slow change','12 bar'],
    roman:'I7 I7 I7 I7 IV7 IV7 I7 I7 V7 V7 I7 V7', mood:'Laid back', tempo:96,
    why:'Stay on I7 for four bars. Hold V7 through bars nine and ten, then land on I7.' },
].map(p=>toEntry({mode:'major', rarity:'common', genres:['Blues'], style:'shuffle', ...p})) : null;
const byId = new Map(PROGRESSIONS_LIB.map((p) => [p.id, p]));
const progById = (id) => sessions?.find(p => p.id === id) || byId.get(id) || byId.get(ALIASES[id]) || null;

/** Hydrate full catalogue JSON (band-catalogue.json) in-place, preserving canonical order and existing references. */
function hydrateCatalogue(cat) {
  if (!cat || !Array.isArray(cat.progressions)) return PROGRESSIONS_LIB.length;
  if (cat.aliases) Object.assign(ALIASES, cat.aliases);
  if (Array.isArray(cat.genres) && cat.genres.length && !GENRES.length) GENRES.push(...cat.genres);
  const ordered = [];
  for (const raw of cat.progressions) {
    if (!raw || raw.hidden) continue;
    let entry = byId.get(raw.id);
    if (!entry) {
      entry = toEntry(raw);
      byId.set(entry.id, entry);
    } else {
      // The initial rows are already referenced by Jam before the full catalogue arrives.
      entry.name = raw.name || entry.name;
      entry.countVariant = raw.countVariant;
      if (!entry.why && raw.why) entry.why = raw.why;
    }
    ordered.push(entry);
  }
  PROGRESSIONS_LIB.length = 0;
  for (const e of ordered) PROGRESSIONS_LIB.push(e);
  return PROGRESSIONS_LIB.length;
}

/** Search and filter the library. */
function searchProgressions({ q = '', genre = null, rarity = null } = {}, rows = PROGRESSIONS_LIB) {
  const t = q.trim().toLowerCase().replace(/♭/g, 'b').replace(/♯/g, '#').replace(/\s+[–—-]\s+/g, ' ');
  return rows.filter((p) => (!genre || p.genres.includes(genre)) && (!rarity || p.rarity === rarity)
    && (!t || [p.name, p.roman, p.mood, p.why, p.genres.join(' '), p.mode, (p.aka || []).join(' ')].join(' ').toLowerCase().replace(/♭/g, 'b').replace(/♯/g, '#').includes(t)));
}

return { GENRES, RARITY, PROGRESSIONS_LIB, progById, searchProgressions, ALIASES, hydrateCatalogue, sessions };
})();
__mods["transport"] = (() => {
// Transport: the single clock owner on the main thread.
// Converts arranged seconds into engine frames, feeds the worklet a rolling horizon,
// handles loops, live edits, tempo changes, stop, audition and the playhead.
const { arrange } = __mods["arranger"];
const { bassRigs, STYLES } = __mods["styles"];
const { chordPcs, guitarGrip, powerGrip, STANDARD_TUNING, activeGuitarTuning, keysVoicing, mod12, tonicPc, bassNote } = __mods["theory"];
const HORIZON = 0.6; // seconds of events queued ahead
const LEAD = 0.08; // first downbeat delay after pressing play
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

/** Engine settings for a song (shared by live playback and export). */
// Parts differ hugely in loudness (a fingerpicked line vs a full strum); an engineer would ride
// the fader. Measured offsets so switching parts keeps the instrument's place in the mix.
const PART_GAIN_DB = {
  gtr: { strum: 0, arp: 6.5, travis: 6.5, power: -2.5, chug: -2.5, funk: 1, boogie: -2.5 },
  keys: { pad: 0, block: -1.5, ballad: 0.5, pulse: -3.5, comp: -1.5, arp: 2.5 },
  // the synth player: a line that answers stands out a little; pads sit back (measured against the keys' pad)
  synth: { pad: -1, stabs: -2, arp: 0, chip: -1, riff: 0.5, answer: 1.5, lead: 1 },
};
// Level trims by style, measured offline (dev/tools/render.mjs --styles): the loud outliers come down to about
// -13.5 LUFS and the quiet ones come up by at most 1 dB, so switching styles does not jump the level.
const STYLE_TRIM_DB = { ballad: 1, bossa: 0.5, folk: 1, lofi: 1, reggae: 1, shuffle: 0.9, celtic: -1.3, cumbia: -0.9, indie: -2.3, sixeight: -2.1, slowblues: -2,
  house: -0.5, trap: -0.5, dembow: -0.5, trance: -0.6, acid: -0.5, chiptune: -1.3, electropop: -0.3 };
// quality v3: what studio sound changes in the mix itself (a denser room, sympathetic strings), and the open strings of
// the instrument in the player's hands for the second. Standard sends studio: false and the engine does what it did.
function studioConfig() {
  let studio = false, open = null;
  try { studio = !!(window.IntervalQuality && window.IntervalQuality.is('audio', 'studio')); } catch {}
  try { const c = studio && window.IntervalInstruments && window.IntervalInstruments.current(); if (c && c.open && c.open.length) open = c.open.slice(0, 8); } catch {}
  return open ? { studio, open } : { studio };
}
// bass rigs v1: which rig the bass guitar plays through: the style's, from bassrigs.json (fetched with the turns;
// until it arrives, the one chain every style shared). A song or a lesson can name one (band.bass.rig; 'none' keeps
// that chain). A synth bass has none. The rig goes to the engine whole, its level and the bass's place in the mix in it.
function bassRigFor(song) {
  const J = bassRigs(), b = (song.band && song.band.bass) || {};
  const id = !J ? null : b.rig ? (b.rig === 'none' ? null : b.rig) : !b.pack && !['finger', 'pick', 'upright'].includes(b.voice) ? null : J.for[song.style] || J.for['*'];
  const R = id && J.rigs[id];
  return R ? { ...R, id, trim: (R.trim || 0) + (J.mix || 0) } : null;
}
function guitarRigFor(msg) {
  return msg.rigId || window.IntervalBand?.prefs?.rig ||
    window.IntervalBrain?.rigForStyle?.(msg.style, msg.voices.gtr, 'gtr');
}
function configMessage(song) {
  const b = song.band;
  // Printed at authoring time. Mutes, user faders and rests cannot
  // trigger automatic gain changes. The click bypasses this master.
  const offset = song.mixChain?.performanceDb;
  const level = Number.isFinite(offset) ? Math.max(-2, Math.min(3.5, offset)) : 0;
  // Chords sum at the input of a shared amp. Use the same headroom for a
  // progression, a saved chart and a catalogue tune with that stock rig.
  const clean = b.gtr?.voice === 'clean' && !b.gtr.pack;
  const cd = clean && STYLES[song.style]?.cleanDrive;
  const rig = clean && guitarRigFor({rigId:song.rigId, style:song.style, voices:{gtr:b.gtr.voice}});
  const clipped = rig === 'clean_studio_funk';
  const pair = clipped || rig === 'edge_breakup_blues';
  const pg = (k) => Math.pow(10, (((PART_GAIN_DB[k] || {})[(b[k] || {}).part] || 0)) / 20);
  const sy = b.synth || { on: false, voice: null, vol: 0 };
  const ch = (k) => { const x = k === 'synth' ? sy : b[k]; return { vol: x.on ? x.vol * pg(k) : 0, pan: x.pan ?? 0, rev: x.rev ?? 0.15, tone: x.tone ?? 0 }; };
  return {
    type: 'config',
    ...studioConfig(),
    voices: { gtr: b.gtr.voice, bass: b.bass.voice, keys: b.keys.voice, kit: b.drums.kit, synth: sy.on ? sy.voice : null, gtrSample: !!b.gtr.pack, bassSample: !!b.bass.pack, keysSample: !!b.keys.pack, drumsSample: !!b.drums.pack },
    gtrOn: !!(b.gtr && b.gtr.on), rigId: song.rigId || null,
    style: song.style, tempo: song.tempo, bassRig: bassRigFor(song),
    ampDrive: pair ? (clipped ? .054 : .034) : cd || 1,
    replyDrive: pair ? (clipped ? .075 : .12) : 0,
    harmony: !!(b.gtr.on && b.gtr.duet && b.gtr.voice === 'heavy'),
    room: song.room, reverb: song.reverb || 'room',
    bleed: typeof prefs !== 'undefined' && prefs && typeof prefs.bleed === 'number' ? prefs.bleed : 0.075,
    mix: {
      drums: ch('drums'), bass: ch('bass'), gtr: ch('gtr'), gtr2: ch('gtr'), keys: ch('keys'), synth: ch('synth'), click: { vol: song.clickVol ?? 0.6 },
      master: (song.master ?? 1.6) * Math.pow(10, ((STYLE_TRIM_DB[song.style] || 0) + level) / 20), room: song.room, phoneBass: !!song.phoneBass, glue: song.glue ?? 1, tone: song.tone ?? 0,
    },
  };
}

/** rhythm engine v1: the click's recorded voice (W woodblock, V claves, or a kit lane such as X), when the rhythm engine
 *  is switched on (blocks/67-iv-rhythm-hook.js); null keeps the synthesized tick, exactly as before. */
function clickVoice() { try { const R = window.IntervalRhythm; return R && R.on && R.clickVoice ? R.clickVoice() : null; } catch (e) { return null; } }

// Live improvisation keeps the chart and clock, even with no backing.
function liveDuet(state) {
  const mode = state?.choice?.mode;
  // The backing is a playing choice. A slow or lost input must never
  // start the accompaniment. Chart-only rehearsals retain their mix.
  return (mode === 'responsive' || mode === 'trade') &&
    (state.fullBand === false || (state.fullBand == null && !!window.IntervalListen?.getDiagnostics?.().active));
}

// Use the same voice for sample loading and playback without writing
// the temporary solo sound into the saved mix or the backing score.
function playbackBand(song) {
  const { band } = song;
  const keys = band.keys;
  const jam = song[__mods.arranger.rehearsal]?.jam;
  const duet = liveDuet(jam);
  if (keys?.on && keys.voice === 'p_warm' && !keys.pack && duet) {
    return { ...band, keys: { ...keys, voice: 'piano', pan: 0 } };
  }
  // Plain backing and a keyboard turn do not need the solo recordings.
  if (!duet && !jam?.voice && ['trade','responsive'].includes(jam?.choice?.mode)) {
    const study = __mods.arranger.guitarStudy(song);
    if (study?.slow && study.lead) return {...band, gtr:{...band.gtr, singing:true}};
  }
  return band;
}

class Transport {
  constructor(workletUrl, source) {
    this.workletUrl = workletUrl;
    this.source = source;
    this.ctx = null;
    this.node = null;
    this.gen = 0;
    this.playing = false;
    this.listeners = new Set();
    this.frame = 0;
    // quality v5: a change of sound quality puts the recorded rooms in or takes them out (roomHook)
    try { window.addEventListener('iv-quality', (e) => { if (e.detail && e.detail.kind === 'audio' && this.node) this.roomHook(); }); } catch (e) {}
    this.lastPosAt = 0;
    this.limiting = 1;
  }

  /**
   * Must run synchronously inside a user gesture (pointerdown/click/keydown).
   * Creates and resumes the context in the gesture, which is what Safari/iOS and
   * WebViews require; later awaits would lose the activation.
   */
  unlock() {
    try { if (navigator.audioSession && navigator.audioSession.type !== 'playback') navigator.audioSession.type = 'playback'; } catch {}
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) { this.setStatus('error', 'This browser has no Web Audio.'); return; }
      try { this.ctx = window.IntervalQuality ? window.IntervalQuality.newContext(AC) : new AC({ latencyHint: 'interactive' }); } catch { this.ctx = new AC(); }
      this.ctx.onstatechange = () => {
        if (this.ctx.state !== 'running' && this.playing) this.stop();
        this.refreshStatus();
      };
      document.addEventListener('visibilitychange', () => { if (document.hidden && this.playing) this.stop(); if (document.hidden && this.ctx && this.ctx.state === 'running') { try { this.ctx.suspend(); } catch {} } }); // audio-lean v1: nothing plays hidden
      this.setStatus('starting');
    }
    if (this.ctx.state === 'running' && this.unlocked) return;
    if (this.ctx.state !== 'running') { try { this.ctx.resume(); } catch {} }
    this.unlocked = this.ctx.state === 'running';
    // a one-sample buffer started inside the gesture is the classic WebKit unlock
    try {
      const b = this.ctx.createBuffer(1, 1, this.ctx.sampleRate);
      const s = this.ctx.createBufferSource();
      s.buffer = b; s.connect(this.ctx.destination); s.start(0);
    } catch {}
  }

  /** iOS before 17 sends Web Audio to the ringer channel, so the silent switch mutes it.
   *  A looping silent <audio> element moves the page onto the media channel. */
  iosMediaChannel(on) {
    const ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    if (!ios) return;
    if (!this.silentEl) {
      const sr = 8000, n = sr / 2, buf = new ArrayBuffer(44 + n * 2), v = new DataView(buf);
      const w = (o, str) => { for (let i = 0; i < str.length; i++) v.setUint8(o + i, str.charCodeAt(i)); };
      w(0, 'RIFF'); v.setUint32(4, 36 + n * 2, true); w(8, 'WAVEfmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
      v.setUint32(24, sr, true); v.setUint32(28, sr * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); w(36, 'data'); v.setUint32(40, n * 2, true);
      const el = document.createElement('audio');
      el.setAttribute('x-webkit-airplay', 'deny'); el.preload = 'auto'; el.loop = true; el.playsInline = true;
      el.src = URL.createObjectURL(new Blob([buf], { type: 'audio/wav' }));
      this.silentEl = el;
    }
    try { if (on) { const p = this.silentEl.play(); if (p && p.catch) p.catch(() => {}); } else this.silentEl.pause(); } catch {}
  }

  ensure() {
    if (!this.ctx) this.unlock(); // not in a gesture: may stay suspended, status will say so
    if (!this.ready) this.ready = this.init().catch((err) => { this.ready = null; this.setStatus('error', err.message || String(err)); throw err; });
    return this.ready.then(async () => {
      if (this.ctx.state !== 'running') {
        try { await Promise.race([this.ctx.resume(), wait(1500)]); } catch {}
      }
      this.refreshStatus();
      if (this.ctx.state !== 'running') throw new Error('The browser is holding audio. Tap Play again.');
    });
  }

  async init() {
    let node = null, why = '';
    try {
      await Promise.race([this.loadWorklet(), wait(3500).then(() => { throw new Error('worklet load timed out'); })]);
      node = new AudioWorkletNode(this.ctx, 'band-engine', { numberOfInputs: 3, numberOfOutputs: 3, outputChannelCount: [2, 2, 2] });
      node.onprocessorerror = () => this.toFallback('engine error in audio thread');
    } catch (err) {
      why = String(err.message || err).replace(/(blob|data):\S+/g, '$1 URL').slice(0, 140);
    }
    if (!node) {
      if (!window.__makeBandProcessor) throw new Error('Audio engine could not load: ' + why);
      node = this.scriptNode();
      this.fallbackWhy = why;
    }
    this.attach(node);
    this.watchdog();
  }

  attach(node) {
    if (this.node && this.node.disconnect) try { this.node.disconnect(); } catch {}
    this.node = node;
    this.fallback = !!node._sp;
    node.port.postMessage({ type: 'monitor', volume: this.volume ?? 0.8, initial: true });
    // A silent master still has a smoothing tail. Gate the final live output,
    // including a replacement engine after compatibility fallback.
    if (!this.outputGate || this.outputGate.context !== this.ctx) {
      this.outputGate = this.ctx.createGain();
      this.outputGate.gain.value = this.muted ? 0 : 1;
      this.outputGate.connect(this.ctx.destination);
    }
    node.connect(this.outputGate);
    // the captured amp (fw-amp) wires itself between the engine's second output and its input
    try { if (window.IntervalAmp) { if (node._sp) window.IntervalAmp.detach(); else window.IntervalAmp.attach(this, node); } } catch (e) {}
    this.roomHook();
    node.port.onmessage = (e) => {
      const d = e.data;
      if (d.type === 'pos') { this.frame = d.frame; this.lastPosAt = performance.now(); this.limiting = d.gr; this.peak = d.peak || 0; if (this.status !== 'ready' && this.status !== 'compat') this.refreshStatus(); }
    };
    // replay state the engine needs, then anything sent while it was loading
    if (this.pendingConfig) node.port.postMessage(this.pendingConfig);
    for (const z of this.zoneLog || []) node.port.postMessage(z.msg);
    // trust 2 A2: a recording still loading when the engine starts is sent when it arrives; if it fails, its own caller
    // hears (postInst); this copy must not surface as an unhandled error
    for (const it of this.instLog || []) this.sendInst(it, node).catch(() => {});
    const q = this.queue || []; this.queue = [];
    for (const m of q) this.send(m.msg, m.transfer, m.contact);
    this.refreshStatus();
  }

  /** quality v5: in Studio sound the room and hall are recorded places (studio-room.js, loaded only then), wired
   *  between the engine's third output and its second input. Standard, or the main-thread engine: the engine's room. */
  roomHook() {
    const node = this.node, on = !!node && !node._sp && studioConfig().studio;
    if (!on) { if (this.room) { try { this.room.detach(); } catch (e) {} } this.room = null; this.roomNode = null; return; }
    if (this.roomNode === node) return; // attached, or on its way
    const at = node; this.roomNode = node;
    import(new URL('studio-room.js', document.baseURI).href).then((m) => {
      if (this.node !== at || !studioConfig().studio) { if (this.roomNode === at) this.roomNode = null; return; }
      this.room = m;
      const c = this.pendingConfig || {};
      m.config({ reverb: c.reverb || 'room', room: c.room ?? 0.35 }); // what the song asks for, before it is wired
      m.attach(this, at);
    }).catch((e) => { this.roomNode = null; try { console.warn('[interval] recorded rooms did not load:', e && e.message); } catch {} });
  }

  toFallback(why) {
    if (this.fallback || !window.__makeBandProcessor) { this.setStatus('error', why); return; }
    this.fallbackWhy = why;
    const wasPlaying = this.playing;
    this.attach(this.scriptNode());
    if (wasPlaying && this.song) this.play(this.song, this.opts);
  }

  /** If the worklet never reports a position while the context runs, swap to the main-thread engine. */
  watchdog() {
    clearTimeout(this.dogTimer);
    let since = 0;
    const check = () => {
      if (!this.ctx || this.fallback) return;
      if (this.ctx.state !== 'running') { since = 0; this.dogTimer = setTimeout(check, 400); return; }
      if (!since) since = performance.now();
      if (this.lastPosAt >= since) return; // the audio thread is alive
      if (performance.now() - since > 1500) { this.toFallback('audio thread silent'); return; }
      this.dogTimer = setTimeout(check, 250);
    };
    this.dogTimer = setTimeout(check, 250);
  }

  setStatus(status, detail) {
    this.status = status; this.statusDetail = detail || '';
    for (const fn of this.statusListeners || []) fn(this);
  }

  refreshStatus() {
    if (!this.ctx) return this.setStatus('idle');
    if (this.status === 'error') return;
    if (!this.node) return this.setStatus('starting');
    if (this.ctx.state !== 'running') return this.setStatus('blocked', this.ctx.state);
    this.setStatus(this.fallback ? 'compat' : 'ready', this.fallback ? this.fallbackWhy : '');
  }

  onStatus(fn) { (this.statusListeners = this.statusListeners || new Set()).add(fn); return () => this.statusListeners.delete(fn); }

  /** Diagnostic: a plain oscillator straight to the speakers, bypassing the engine. */
  testTone() {
    this.unlock();
    const c = this.ctx; if (!c) return;
    const t = c.currentTime + 0.02;
    const o = c.createOscillator(), g = c.createGain();
    o.type = 'triangle';
    o.frequency.setValueAtTime(440, t); o.frequency.setValueAtTime(660, t + 0.18);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.25, t + 0.01); g.gain.setValueAtTime(0.25, t + 0.32); g.gain.linearRampToValueAtTime(0, t + 0.4);
    o.connect(g); g.connect(c.destination); o.start(t); o.stop(t + 0.42);
  }

  diagnostics() {
    const c = this.ctx;
    return {
      status: this.status || 'idle', detail: this.statusDetail || '',
      state: c ? c.state : 'none', engine: this.node ? (this.fallback ? 'main thread' : 'audio worklet') : 'not loaded',
      sampleRate: c ? c.sampleRate : 0, latencyMs: c ? Math.round(((c.baseLatency || 0) + (c.outputLatency || 0)) * 1000) : 0,
      reporting: this.lastPosAt && performance.now() - this.lastPosAt < 600, peak: this.peak || 0,
      audioSession: navigator.audioSession ? navigator.audioSession.type : 'n/a',
    };
  }

  async loadWorklet() {
    if (!this.ctx.audioWorklet || typeof AudioWorkletNode === 'undefined') throw new Error('AudioWorklet unavailable');
    try {
      await this.ctx.audioWorklet.addModule(this.workletUrl);
    } catch (err) {
      // opaque origins (file://, some sandboxes) refuse blob: worklets; a data: URL sometimes works
      if (!this.source) throw err;
      const b64 = btoa(unescape(encodeURIComponent(this.source)));
      await this.ctx.audioWorklet.addModule('data:text/javascript;base64,' + b64);
    }
  }

  /** Another module into the engine's audio thread (the synth engine, synth.js), from its text as the engine loads. */
  async addModuleText(text) {
    const url = URL.createObjectURL(new Blob([text], { type: 'text/javascript' }));
    try { await this.ctx.audioWorklet.addModule(url); } catch (err) {
      const b64 = btoa(unescape(encodeURIComponent(text)));
      await this.ctx.audioWorklet.addModule('data:text/javascript;base64,' + b64);
    } finally { URL.revokeObjectURL(url); }
  }

  scriptNode() {
    const P = window.__makeBandProcessor(this.ctx.sampleRate);
    const eng = new P();
    // one input channel: some WebKit builds never fire onaudioprocess on a 0-input node
    const sp = this.ctx.createScriptProcessor(2048, 1, 2);
    const port = { onmessage: null, postMessage: (m) => eng.port.onmessage({ data: m }) };
    eng.port.postMessage = (m) => port.onmessage && port.onmessage({ data: m });
    const bl = new Float32Array(128), br = new Float32Array(128);
    const sr = this.ctx.sampleRate;
    let clock = -1;
    sp.onaudioprocess = (e) => {
      const L = e.outputBuffer.getChannelData(0), R = e.outputBuffer.numberOfChannels > 1 ? e.outputBuffer.getChannelData(1) : L;
      // playbackTime is missing in some engines; keep our own clock and resync if it drifts
      const pt = typeof e.playbackTime === 'number' && isFinite(e.playbackTime) && e.playbackTime > 0 ? e.playbackTime : this.ctx.currentTime;
      const want = Math.round(pt * sr);
      if (clock < 0 || Math.abs(clock - want) > L.length * 2) clock = want;
      eng.frame = clock;
      for (let i = 0; i < L.length; i += 128) {
        eng.process([], [[bl, br]]);
        L.set(bl, i); if (R !== L) R.set(br, i);
      }
      clock += L.length;
    };
    const keep = this.ctx.createGain(); keep.gain.value = 0; // silent input keeps the node pulled on every engine
    try { const src = this.ctx.createConstantSource ? this.ctx.createConstantSource() : null; if (src) { src.connect(keep); src.start(); } } catch {}
    keep.connect(sp);
    return { port, connect: (d) => sp.connect(d), disconnect: () => { try { sp.disconnect(); keep.disconnect(); } catch {} }, _sp: sp };
  }

  get sr() { return this.ctx ? this.ctx.sampleRate : 48000; }

  post(msg, transfer, contact) {
    if (msg.type === 'config' && msg.voices && msg.voices.gtr && window.IntervalAmp) {
      try {
        const gtrActive = msg.gtrOn !== false && (!msg.mix || !msg.mix.gtr || msg.mix.gtr.vol > 0);
        const _bpm = msg.tempo || msg.bpm;
        if (_bpm && window.IntervalAmp.setBpm) window.IntervalAmp.setBpm(_bpm);
        if (gtrActive && window.IntervalAmp.setRig) {
          const _rig = guitarRigFor(msg);
          if (_rig) window.IntervalAmp.setRig(_rig);
        }
        window.IntervalAmp.voice(gtrActive ? msg.voices.gtr : 'none');
      } catch (e) {}
    }
    if (msg.type === 'config' && this.room && (msg.reverb || msg.room != null)) { try { this.room.config(msg); } catch (e) {} } // quality v5
    if (msg.type === 'events' && window.IntervalAmp && window.IntervalAmp.activity) window.IntervalAmp.activity(msg.list, this); // audio-lean v1
    if (msg.type === 'events') { const cv = clickVoice(); if (cv) for (const e of msg.list) if (e.inst === 'click' && !e.voice) e.voice = cv; window.IntervalMoments?.heard?.(this, msg.list); } // rhythm engine v1; jam light v2 (moments.js)
    // config and zones are state: keep the latest so a replacement engine can be rebuilt
    if (msg.type === 'config') this.pendingConfig = { ...(this.pendingConfig || {}), ...msg, mix: { ...((this.pendingConfig || {}).mix || {}), ...(msg.mix || {}) } };
    if (msg.type === 'zones') { this.zoneLog = (this.zoneLog || []).filter((z) => z.msg.inst !== msg.inst); this.zoneLog.push({ msg }); transfer = []; }
    if (msg.type === 'kit') { this.zoneLog = (this.zoneLog || []).filter((z) => !(z.msg.type === 'kit' && z.msg.id === msg.id)); this.zoneLog.push({ msg }); transfer = []; }
    if (!this.node) {
      if (msg.type !== 'config' && msg.type !== 'zones' && msg.type !== 'kit') (this.queue = this.queue || []).push({ msg, transfer, contact });
      return;
    }
    this.send(msg, transfer, contact);
  }

  // Board references stay on the main thread, including during cold starts.
  // Observe the actual frames and velocities, independent of grouped chord lamps.
  send(msg, transfer, contact) {
    this.node.port.postMessage(msg, transfer || []);
    try {
      if (msg.type === 'events' && msg.gen === this.gen) window.IntervalNib?.events?.(this, msg.list, contact);
      else if (msg.type === 'retire' || msg.type === 'drop') window.IntervalNib?.stop?.(this);
    } catch {} // An unavailable renderer must never interrupt the audio queue.
  }

  /** A recorded instrument: `make` decodes a fresh engine message (its PCM is transferred, not copied,
   *  so a rebuilt engine decodes again from the cached bytes). Resolves when the engine has it. */
  postInst(id, make, remake) {
    this.instLog = (this.instLog || []).filter((x) => x.id !== id);
    const it = { id, make: remake || make, pending: make() };
    this.instLog.push(it);
    it.pending.catch(() => { this.instLog = this.instLog.filter((x) => x !== it); });
    return this.node ? this.sendInst(it, this.node) : it.pending.then(() => {});
  }
  /** kit-bytes v1: forget a logged sound (a dropped kit): a rebuilt engine is not sent it, nor is a decode in flight. */
  dropInst(id) { for (const x of this.instLog || []) if (x.id === id) x.dropped = true; this.instLog = (this.instLog || []).filter((x) => x.id !== id); }
  async sendInst(it, node) {
    const m = await (it.pending || it.make());
    it.pending = null;
    if (this.node !== node || it.dropped) return;
    node.port.postMessage(m, node._sp ? [] : [m.pcm.buffer]);
  }

  /** Engine frame currently leaving the speaker (best estimate). */
  nowFrame() {
    if (!this.ctx) return 0;
    const ts = this.ctx.getOutputTimestamp ? this.ctx.getOutputTimestamp() : null;
    const est = this.ctx.currentTime - (this.ctx.outputLatency || this.ctx.baseLatency || 0);
    // pulse fix (6 Dec 2026): some phones report an output timestamp that stands still or sits far from the audio
    // context's own time while sound plays (Owner: the click played, the metronome's bead never moved). The timestamp
    // is used only while it agrees with the context's time within half a second.
    if (ts && ts.contextTime > 0 && ts.performanceTime) {
      const t = ts.contextTime + (performance.now() - ts.performanceTime) / 1000;
      if (Math.abs(t - est) < 0.5) return Math.max(0, t * this.sr);
    }
    return Math.max(0, est * this.sr);
  }

  /** Engine frame at which new events can still be scheduled safely. */
  scheduleFrame() {
    return Math.ceil((this.ctx.currentTime + 0.03) * this.sr);
  }

  configure(song) {
    const band = playbackBand(song);
    // Arming the input after Play skipped the normal sample preparation.
    if (this.playing && band !== song.band && !window.IntervalBand?.instState?.piano) {
      window.IntervalBand?.ensureSounds?.(band, 9000, song.rigId);
    }
    this.post(configMessage(band === song.band ? song : { ...song, band }));
  }

  /**
   * Play. opts: { from: sectionIndex, loop: bool, countIn: bars }
   * Looping plays only `from`; otherwise plays from `from` to the end with an ending.
   */
  async play(song, opts = {}) {
    checkBars(song);
    this.iosMediaChannel(true); // still inside the gesture here
    this.tempoBoost = 0;
    await this.ensure();
    if (!opts.plan && !window.IntervalBrain) await __mods.styles.ensureTurns();
    // trust 2 A2 (F-062): Stop pressed while the audio was waking wins; it started anyway when the context was ready
    if (opts.alive && !opts.alive()) return false;
    if (!opts.plan && !window.IntervalBrain) throw new Error('Couldn’t load the arrangement. Try Play again.');
    this.stopInternal(25);
    this.session = opts.openSession?.() || null;
    if (opts.openSession) opts = { ...opts, openSession: null };
    this.song = song;
    this.opts = opts;
    this.configure(song);
    this.gen++;
    this.playing = true;
    this.cycle = 0;
    this.prevArr = null;
    try { window.IntervalBandV2?.onTransportStart?.(song); } catch (_) {}
    this.build(song);
    const startSec = this.countIn?.[0]?.t ?? this.offsetSec;
    this.startFrame = this.scheduleFrame() + Math.round(LEAD * this.sr) - Math.round(startSec * this.sr);
    this.sentUntil = startSec - 1e-9;
    this.tick();
    clearInterval(this.timer);
    this.timer = setInterval(() => this.tick(), 90);
    this.emit();
  }

  build(song) {
    const o = this.opts;
    // Repeat the same excerpt until an edit (including tempo or players)
    // supplies another performance. Drop the first pass's jump or count.
    if (this.cycle && this.arr?.[scoreSource] === song && !this.arr.countIn && !song.practice) {
      this.offsetSec = 0; this.countIn = []; this.events = this.arr.events; this.ei = 0;
      return;
    }
    // rhythm engine v1 (one clock): a plan is a loop the rhythm engine wrote (groove.js `plan`): the metronome, a
    // practice drill's bars, any rhythm document. Asked for again at every pass, so a change lands at the next loop.
    if (o.plan) {
      let a = null; try { a = o.plan(this.cycle, this); } catch (e) { a = null; }
      if (!a || !(a.length > 0)) a = { events: [], marks: [{ t: 0, si: 0, bi: 0 }], length: 2, barSec: 2, beatsPerBar: 4, secPerBeat: 0.5, countIn: 0 };
      this.arr = a; this.offsetSec = 0; this.countIn = []; this.events = a.events; this.ei = 0;
      return;
    }
    // Lookahead can build the next pass before it is heard. Latch at
    // scheduling time, including rebuilds for live tempo/mix changes.
    const state = song[__mods.arranger.rehearsal]?.jam;
    const duet = liveDuet(state);
    const newPass = o.response?.cycle !== this.cycle;
    if (!state) o.response = undefined;
    else if (newPass || o.response.duet !== duet) {
      // Entering Trade always begins with the call, even if the previous
      // mode ran for an odd number of passes. A mix edit keeps the turn.
      const prior = o.response?.jam.choice, choice = state.choice;
      const resume = prior && prior.mode === choice?.mode && (prior.turn || 2) === (choice.turn || 2);
      o.response = {jam:{choice,voice:state.voice},cycle:this.cycle,duet,pass:resume ? o.response.pass + Number(newPass) : 0};
    }
    const ensemble = o.response;
    // A duet uses the listening arranger for this performance only.
    // Classic stays selected for ordinary Jam and exported arrangements.
    const engine = duet || song.trackV2Id === 'v2:low-tide' ? 'v2' : undefined;
    // The selected response owns its whole scheduled pass. An optional
    // Jam moment must not take the player's turn. Written directs still run.
    const directed = typeof song.direct === 'function' &&
      !(song.direct.autoJam && ensemble?.jam?.choice);
    const entry = this.cycle === 0 && (o.jump || (!o.loop && o.from))
      ? { si: o.from || 0, bi: o.jump?.bar ?? 0, seg: o.jump?.half ?? 0 } : null;
    if (o.loop) {
      // practice: gaps where the band drops out, and a tempo that climbs every few loops
      const pr = song.practice || {};
      const sec = song.sections[o.from || 0];
      const tempo = Math.min(240, song.tempo + (this.tempoBoost || 0));
      // band director v1: a loop can be directed pass by pass (Call and answer); the plan for this pass is asked for here
      let direct = null;
      if (directed) { try { direct = song.direct(this.cycle, { only: o.from || 0 }); } catch (e) { direct = null; } }
      this.arr = arrange(tempo === song.tempo ? song : { ...song, tempo }, { realtime: true, engine, ensemble, chorus: this.cycle, only: o.from || 0, countIn: this.cycle === 0 ? o.countIn || 0 : 0, gap: o.gap || (pr.gaps ? pr.gapSpec : null), barOffset: this.cycle * (sec ? sec.bars : 0), direct, entry });
      this.offsetSec = 0;
      this.countIn = [];
    } else {
      // band moments v1: a looping song may be directed pass by pass too (Jam's director; the first pass is as written)
      let direct = null;
      if (o.loopSong && directed) { try { direct = song.direct(this.cycle, {}); } catch (e) { direct = null; } }
      this.arr = arrange(song, { realtime: true, engine, ensemble, chorus: o.loopSong ? this.cycle : 0, countIn: 0, ending: !o.loopSong, direct, entry });
      const first = this.arr.marks.find((m) => m.si === (o.from || 0));
      this.offsetSec = first ? first.t : 0;
      this.countIn = [];
    }
    if (this.cycle === 0 && o.jump) {
      const target = this.arr.marks.find((mark) => mark.si === (o.from || 0) &&
        mark.bi === o.jump.bar && mark.seg === o.jump.half);
      if (target) this.offsetSec = target.t;
    }
    // Place the count after resolving the actual start, even when that
    // start is the second harmony of a bar. Ordinary section loops
    // already carry their clicks and any written drum pickup in the score.
    if (this.cycle === 0 && o.countIn) {
      if (!o.loop) {
        // A jump may begin after a change of speed or metre.
        const mark = this.arr.marks.find(m => Math.abs(m.t - this.offsetSec) < 1e-6);
        const beats = mark?.beatsPerBar ?? this.arr.beatsPerBar, spb = mark?.secPerBeat ?? this.arr.secPerBeat;
        for (let b = 0; b < o.countIn; b++) for (let i = 0; i < beats; i++) {
          this.countIn.push({ t: this.offsetSec - ((o.countIn - b) * beats - i) * spb,
            inst: 'click', k: 'tick', accent: i === 0, v: .9 });
        }
      } else if (this.offsetSec > this.arr.countIn) {
        this.countIn = this.arr.events.filter(e => e.inst === 'click' && e.t < this.arr.countIn)
          .map(e => ({ ...e, t: e.t + this.offsetSec - this.arr.countIn }));
      } else if (this.offsetSec === this.arr.countIn) this.offsetSec = 0;
    }
    // The scheduler looks back one count-in from the requested mark.
    // Previous sections are not part of that count-in.
    this.events = this.countIn.length && this.offsetSec > 0
      ? this.arr.events.filter(e => e.t >= this.offsetSec) : this.arr.events;
    this.ei = 0;
    // Prepared backing (Texas Shuffle) bypasses the event queue.
    if (this.session && (duet || !this.session.accepts(this.arr, song, o))) this.stopSession(25);
    this.session?.setMix(song);
  }

  /** Re-arrange after an edit while playing; tempo changes keep the same bar position. */
  update(song) {
    checkBars(song);
    if (this.playing && this.session?.defer(song)) return;
    this.configure(song);
    if (!this.playing) { this.song = song; return; }
    const oldBar = this.arr.barSec;
    const oldPos = (this.scheduleFrame() - this.startFrame) / this.sr;
    // A held chord can outlast the queue horizon. Send its outstanding
    // releases before invalidating this arrangement's pending attacks.
    const releases = [];
    for (let i = this.ei; i < this.events.length; i++) {
      const e = this.events[i];
      if (e.inst === 'keys' && e.k === 'off' && e.t0 <= this.sentUntil && e.t > this.sentUntil)
        releases.push({ ...e, f: this.startFrame + Math.round(e.t * this.sr) });
    }
    if (releases.length) this.post({ type: 'events', gen: this.gen, list: releases });
    // Keep the heard prefix of a reply, never the cancelled lookahead.
    window.IntervalBandV2?.observeTransport?.([], this.nowFrame(), true);
    this.song = song;
    this.build(song);
    this.post({ type: 'drop', gen: ++this.gen });
    if (Math.abs(this.arr.barSec - oldBar) > 1e-9) {
      const bars = oldPos / oldBar;
      this.startFrame = this.scheduleFrame() - Math.round(bars * this.arr.barSec * this.sr);
      this.sentUntil = bars * this.arr.barSec;
    } else {
      this.sentUntil = Math.max(oldPos, 0);
    }
    this.ei = 0;
  }

  stopSession(ms) {
    this.session?.stop(ms);
    this.session = null;
  }

  // Keep the native click, keys and partner on the original clock. The
  // three session voices replace only their respective accompaniment lanes.
  scheduleSession(until, list) {
    // Trade is scored here. Short replies join after this filter on
    // their own input-driven queue. Never play a written pickup over it.
    const response = this.opts?.response;
    if (response?.duet) {
      const start = Math.max(this.offsetSec || 0, this.arr.countIn || 0);
      const trade = response.jam.choice.mode === 'trade';
      return list.filter(e => (trade && e.partner) || (e.inst === 'click' && e.t < start));
    }
    if (!this.session) return list;
    try {
      this.session.schedule(until, window.IntervalBandV2);
      return list.filter(e => e.partner || !['drums', 'bass', 'gtr', 'gtr2'].includes(e.inst));
    } catch (e) {
      this.stopSession(10);
      console.warn('Returning to Band v2.', e);
      return list;
    }
  }

  tick() {
    if (!this.playing || !this.ctx) return;
    const nowSec = (this.scheduleFrame() - this.startFrame) / this.sr;
    const until = nowSec + HORIZON;
    // Glitch-free forward horizon splice when live audio input notes arrive during an active pass:
    // keep already-scheduled attacks <= this.sentUntil untouched (no `drop`, no rewind),
    // preserve every pending release across keys/bass/gtr/gtr2, and stream future bars from `refreshed`.
    const v2 = typeof window !== 'undefined' ? window.IntervalBandV2 : null;
    // Arming input or changing the accompaniment during Play must also
    // retire the backing already queued beyond the current audio frame.
    if (this.opts?.response && this.opts.response.duet !== liveDuet(this.song[__mods.arranger.rehearsal]?.jam)) {
      v2?.observeTransport?.([], this.nowFrame(), true);
      this.post({ type: 'retire', gen: ++this.gen, fade: 25 });
      this.configure(this.song);
      this.build(this.song);
      this.sentUntil = nowSec - 1e-9;
    }
    let spliced = false;
    if (v2 && typeof v2.maybeRefreshLiveTurn === 'function' && this.arr && !this.arr[scoreSource] && this.song) {
      const refreshed = v2.maybeRefreshLiveTurn(this.song, { arr: this.arr, nowSec, cycle: this.cycle, prepared: !!this.session });
      if (refreshed && Array.isArray(refreshed.events)) {
        const releases = [];
        for (let j = this.ei; j < this.events.length; j++) {
          const e = this.events[j];
          if ((e.k === 'off' || e.k === 'damp') && (e.inst === 'keys' || e.inst === 'bass' || e.inst === 'gtr' || e.inst === 'gtr2' || e.inst === 'synth')
            && e.t0 != null && e.t0 <= this.sentUntil && e.t > this.sentUntil) {
            releases.push({ ...e, f: this.startFrame + Math.round(e.t * this.sr) });
          }
        }
        if (releases.length) this.post({ type: 'events', gen: this.gen, list: this.scheduleSession(until, releases) });
        this.arr = refreshed;
        this.events = this.countIn.length && this.offsetSec > 0
          ? refreshed.events.filter((e) => e.t >= this.offsetSec) : refreshed.events;
        this.ei = 0;
        spliced = true;
      }
    }
    const list = [];
    const sr = this.sr;
    const pushAll = (evs) => {
      for (const e of evs) {
        if (e.t <= this.sentUntil || e.t > until) continue;
        list.push({ ...e, f: this.startFrame + Math.round(e.t * sr) });
      }
    };
    if (this.countIn && this.countIn.length && this.cycle === 0) pushAll(this.countIn);
    // events are sorted: advance a cursor
    while (this.ei < this.events.length && this.events[this.ei].t <= this.sentUntil) this.ei++;
    let i = this.ei;
    while (i < this.events.length && this.events[i].t <= until) {
      const e = this.events[i++];
      // After a live splice, never emit orphaned off/damp events whose attack came from the skipped window
      if (spliced && (e.k === 'off' || e.k === 'damp') && e.t0 != null && e.t0 <= this.sentUntil) continue;
      list.push({ ...e, f: this.startFrame + Math.round(e.t * sr) });
    }
    this.ei = i;
    let scheduled = this.scheduleSession(until, list);
    if (v2?.scheduleReplies) scheduled = v2.scheduleReplies(this, scheduled);
    this.sentUntil = until;
    v2?.observeTransport?.(scheduled, this.nowFrame());
    if (scheduled.length) this.post({ type: 'events', gen: this.gen, list: scheduled });

    if (until >= this.arr.length) {
      if (this.opts.loop || this.opts.loopSong) {
        // next cycle starts exactly where this one ends; edits made meanwhile are picked up here
        const len = this.arr.length;
        // the finishing pass's events past its end (note-offs of the last chord) still belong to it
        const tail = [];
        for (let j = this.ei; j < this.events.length; j++) { const e = this.events[j]; tail.push({ ...e, f: this.startFrame + Math.round(e.t * sr) }); }
        if (tail.length) this.post({ type: 'events', gen: this.gen, list: this.scheduleSession(until, tail) });
        // keep the finishing cycle so position() still reads it until its audio has played
        this.prevArr = this.arr; this.prevStart = this.startFrame;
        this.startFrame += Math.round(len * sr);
        this.sentUntil -= len;
        this.cycle++;
        const sp = this.song.practice && this.song.practice.speed ? this.song.practice : null;
        if (sp && this.cycle % (sp.speedEvery || 2) === 0) this.tempoBoost = Math.min((sp.speedMax || 240) - this.song.tempo, (this.tempoBoost || 0) + (sp.speedStep || 4));
        this.build(this.song);
        // loop seam: carry the new pass's first events (already inside the horizon, so the cursor would skip them)
        const carry = [];
        while (this.ei < this.events.length && this.events[this.ei].t <= this.sentUntil) {
          const e = this.events[this.ei++];
          carry.push({ ...e, f: this.startFrame + Math.round(e.t * sr) });
        }
        const next = this.scheduleSession(this.sentUntil, carry);
        v2?.observeTransport?.(next, this.nowFrame());
        if (next.length) this.post({ type: 'events', gen: this.gen, list: next });
      } else if (nowSec > this.arr.length + 0.3) {
        this.stopSession(10);
        this.playing = false;
        clearInterval(this.timer);
        this.emit();
      }
    }
  }

  stopInternal(fade) {
    if (this.playing) window.IntervalBandV2?.observeTransport?.([], this.nowFrame(), true);
    this.stopSession(fade);
    clearInterval(this.timer);
    if (this.node) {
      this.gen++;
      this.post({ type: 'retire', gen: this.gen, fade });
    }
  }

  stop(fade = 40) {
    this.stopInternal(fade);
    this.playing = false;
    clearTimeout(this.mediaTimer);
    this.mediaTimer = setTimeout(() => { if (!this.playing) this.iosMediaChannel(false); }, 4000);
    this.emit();
  }

  /** Where the music is right now, for the UI. */
  position() {
    if (!this.playing || !this.arr) return null;
    let sec = (this.nowFrame() - this.startFrame) / this.sr;
    let arr = this.arr;
    // the scheduler runs ahead: at a loop seam the audio is still in the previous cycle
    if (sec < 0 && this.prevArr && (this.opts.loop || this.opts.loopSong)) { arr = this.prevArr; sec = (this.nowFrame() - this.prevStart) / this.sr; }
    if (arr === this.arr && this.cycle === 0 && this.countIn?.length && sec < this.offsetSec - 1e-6) {
      return { sec, mark: null, arr, inCountIn: true, countInElapsed: sec - this.countIn[0].t, frac: 0 };
    }
    const marks = arr.marks;
    let m = null;
    for (let i = 0; i < marks.length; i++) { if (marks[i].t <= sec + 1e-6) m = marks[i]; else break; }
    const loopLen = arr.length;
    return { sec, mark: m, arr, inCountIn: m == null || sec < (this.opts.loop ? arr.countIn : 0), frac: loopLen ? sec / loopLen : 0 };
  }

  /** Play a chord or note immediately (audition). */
  /** Play one drum hit now (auditioning a row in the beat editor). */
  async drumHit(song, lane, v = 0.85) {
    if (!this.playing) this.iosMediaChannel(true);
    await this.ensure();
    this.configure(song);
    this.post({ type: 'events', gen: this.gen, list: [{ inst: 'drums', k: 'hit', p: lane, v, f: this.scheduleFrame() }] });
  }

  async audition(song, chord) {
    if (!this.playing) this.iosMediaChannel(true);
    await this.ensure();
    this.configure(song);
    const key = song.key;
    const pcs = chordPcs(chord, key);
    const list = [];
    const b = song.band;
    const bassPc = mod12(tonicPc(key) + (chord.bass ?? chord.root));
    if (b.gtr.on || (!b.keys.on)) {
      const gtrTun = activeGuitarTuning();
      const frets = guitarGrip(pcs, bassPc, 0, gtrTun) || powerGrip(pcs[0], gtrTun);
      for (let s = 0; s < gtrTun.length; s++) list.push({ inst: 'gtr', k: 'damp', s, fast: true, t: 0 });
      frets.forEach((fr, s) => { if (fr >= 0) list.push({ inst: 'gtr', k: 'pluck', s, n: gtrTun[s] + fr, v: 0.75, mute: 0, delay: s * 0.014 }); });
    } else {
      const v = keysVoicing(pcs, null);
      v.forEach((n) => list.push({ inst: 'keys', k: 'on', n, v: 0.6 }));
      this.auditionOff = v;
    }
    if (b.bass.on) list.push({ inst: 'bass', k: 'on', n: bassNote(bassPc, 36), v: 0.7, art: 'pluck' });
    const f0 = this.scheduleFrame();
    const evs = list.map((e) => ({ ...e, f: f0 + Math.round((e.delay || 0) * this.sr) }));
    this.post({ type: 'events', gen: this.gen, list: evs });
    clearTimeout(this.offTimer);
    this.offTimer = setTimeout(() => {
      const off = [];
      if (this.auditionOff) { this.auditionOff.forEach((n) => off.push({ inst: 'keys', k: 'off', n })); this.auditionOff = null; }
      off.push({ inst: 'gtr', k: 'damp', s: -1 });
      if (!this.playing) this.post({ type: 'events', gen: this.gen, list: off.map((e) => ({ ...e, f: this.scheduleFrame() })) });
    }, 1600);
  }

  sendZones(inst, zones) {
    const transfer = [];
    const plain = zones.map((z) => { const pcm = z.pcm.slice(); transfer.push(pcm.buffer); return { ...z, pcm }; });
    this.post({ type: 'zones', inst, zones: plain }, transfer);
  }

  on(fn) { this.listeners.add(fn); return () => this.listeners.delete(fn); }
  emit() { for (const fn of this.listeners) fn(this); }
}

return { configMessage, guitarRigFor, studioConfig, Transport, clickVoice, liveDuet, playbackBand };
})();
__mods["kits"] = (() => {
// Recorded drum kits: a stereo recording of every hit plus a JSON map, served beside the page.
// Decoded once (no audio context or user gesture needed) and kept as interleaved 16-bit PCM.

const cache = new Map();
// main-lean v1: decoded audio is turned into 16-bit PCM 2^18 frames at a time, with a turn of the event loop between
// slices (a MessageChannel message: not throttled when the page is hidden) so taps are answered while it unpacks
const PCM_SLICE = 1 << 18;
const breathe = (() => {
  let mc = null; const q = [];
  return () => new Promise((res) => {
    if (!mc) { mc = new MessageChannel(); mc.port1.onmessage = () => { const f = q.shift(); if (f) f(); }; }
    q.push(res); mc.port2.postMessage(0);
  });
})();
// pcm-turns v1: one decode-and-convert at a time across kits and instrument parts (side by side they held each
// other's decoded audio, and a Jam cold start peaked about 45 MB higher)
const pcmTurn = (() => { let tail = Promise.resolve(); return (fn) => { const run = tail.then(fn, fn); tail = run.then(() => {}, () => {}); return run; }; })();

const RECORDED_KITS = {
  drs: { file: 'kits/drs', name: 'Studio kit', note: 'DRSKit by the DrumGizmo team and DRSDrums, CC-BY-4.0' },
  punch: { file: 'kits/punch', name: 'Punch kit', note: 'DRSKit by the DrumGizmo team and DRSDrums, CC-BY-4.0 (Interval mix)' },
  rock: { file: 'kits/rock', name: 'Rock room kit', note: 'DRSKit by the DrumGizmo team and DRSDrums, CC-BY-4.0 (room mix)' },
  tight: { file: 'kits/tight', name: 'Tight kit', note: 'DRSKit by the DrumGizmo team and DRSDrums, CC-BY-4.0 (close-mic mix)' },
  // heavy library v1: MuldjordKit (a Tama Superstar with two kick drums), from dev/tools/make_kit_muldjord.py.txt
  metal: { file: 'kits/metal', name: 'Metal kit', note: 'MuldjordKit by Lars Muldjord and the DrumGizmo team, CC-BY-4.0 (close-mic mix)' },
  jazz: { file: 'kits/jazz', name: 'Brush kit', note: 'DRSKit by the DrumGizmo team and DRSDrums, CC-BY-4.0 (brushes)' },
  vintage: { file: 'kits/vintage', name: 'Vintage kit', note: 'Gogodze Phu Vol II by Karoryfer Lecolds, CC0; cymbals from DRSKit, CC-BY-4.0' },
  // quality v4: Virtuosity Drums (Versilian Studios and Karoryfer Samples, CC0), from dev/tools/make_kit.py.txt
  virtuosity: { file: 'kits/virtuosity', name: 'Virtuosity kit', note: 'Virtuosity Drums by Versilian Studios and Karoryfer Samples, CC0' },
  lofi: { file: 'kits/lofi', name: 'Lo-fi kit', note: 'Virtuosity Drums through its vintage microphone, by Versilian Studios and Karoryfer Samples, CC0' },
  // tambourine, shaker and brush taps for any recorded kit that has none of its own
  perc: { file: 'kits/perc', name: 'Percussion', shared: true, note: 'VSCO-2 CE / VCSL by Versilian Studios, CC0; brush taps from DRSKit, CC-BY-4.0' },
  // rhythm engine v1: the metronome's recorded woodblock and claves (dev/tools/make_click.py.txt), loaded when a click wants them
  click: { file: 'kits/click', name: 'Metronome clicks', shared: true, note: 'Woodblock and claves: VCSL by Versilian Studios, CC0' },
};
// Player and offline inventory must agree on both the map and the audio.
// Twin Gallop uses frets 8–15. Keep the bend reel and skip the four unused positions.
function recordingFiles(pack, meta) {
  const rev = pack === 'kits/punch' || pack === 'inst/strokes' ? '?v=2' : '';
  const audio = pack.startsWith('kits/') ? [pack + '.mp3' + rev] : (meta?.parts || []).map(pt => {
    if (pack === 'inst/lead-takes' && !pt.bends && !(pt.frets?.[0] >= 8 && pt.frets[1] <= 15)) return null;
    return 'inst/' + pt.file + rev;
  });
  return { map: pack + '.json' + rev, audio };
}

/** Forget a kit's cached bytes (the engine is told separately). */
function dropKit(id) { cache.delete(id); }

// kit-bytes v1: the compressed bytes stay cached here; every load decodes afresh, and the decoded PCM goes to the
// engine (transferred) or to an export, not into a page-side cache (it was about 30 MB a kit)
function fetchKit(id) {
  if (cache.has(id)) return cache.get(id);
  const def = RECORDED_KITS[id];
  const p = (async () => {
    if (!def) throw new Error('Unknown kit ' + id);
    const { map, audio } = recordingFiles(def.file);
    const [meta, bytes] = await Promise.all([
      fetch(map).then((r) => { if (!r.ok) throw new Error('kit map ' + r.status); return r.json(); }),
      fetch(audio[0]).then((r) => { if (!r.ok) throw new Error('kit audio ' + r.status); return r.arrayBuffer(); }),
    ]);
    return { meta, bytes };
  })();
  cache.set(id, p);
  p.catch(() => cache.delete(id));
  return p;
}

/** Load and decode a recorded kit. Resolves to { id, sr, zones, pcm, meta } or rejects if unavailable. */
function loadKit(id) {
  return (async () => {
    const { meta, bytes } = await fetchKit(id);
    const flac = bytes.slice(0); // decodeAudioData detaches its input
    const OAC = window.OfflineAudioContext || window.webkitOfflineAudioContext;
    const { sr, shift, pcm } = await pcmTurn(async () => { // pcm-turns v1
      const ctx = new OAC(2, 128, meta.sr);
      const buf = await new Promise((res, rej) => { const q = ctx.decodeAudioData(flac, res, rej); if (q && q.then) q.then(res, rej); });
      const L = buf.getChannelData(0), R = buf.numberOfChannels > 1 ? buf.getChannelData(1) : L;
      const shift = markShift(L, meta.mark || 0);
      const pcm = new Int16Array(L.length * 2);
      for (let i0 = 0; i0 < L.length; i0 += PCM_SLICE) { // main-lean v1
        if (i0) await breathe();
        for (let i = i0, i1 = Math.min(L.length, i0 + PCM_SLICE); i < i1; i++) {
          pcm[2 * i] = Math.max(-32768, Math.min(32767, Math.round(L[i] * 32767)));
          pcm[2 * i + 1] = Math.max(-32768, Math.min(32767, Math.round(R[i] * 32767)));
        }
      }
      return { sr: buf.sampleRate, shift, pcm };
    });
    return { id, sr, zones: meta.zones.map((z) => ({ ...z, start: z.start + shift })), pcm, meta };
  })();
}

/** Codecs add a few hundred samples of delay (and decoders differ in trimming it): find the alignment mark. */
function markShift(L, mark) {
  if (!mark) return 0;
  let best = 0, at = mark;
  for (let i = Math.max(0, mark - 3000); i < Math.min(L.length, mark + 3000); i++) { const a = Math.abs(L[i]); if (a > best) { best = a; at = i; } }
  return at - mark;
}

/** The engine message for a loaded kit. */
const kitMessage = (k) => ({ type: 'kit', id: k.id, sr: k.sr, zones: k.zones, pcm: k.pcm, rev: k.meta && k.meta.rev, sref: k.meta && k.meta.sref });

// ───────────────────────── recorded melodic instruments ─────────────────────────
// Each is a JSON zone map plus a few MP3 parts. The compressed bytes stay cached here; the
// decoded PCM is handed (transferred) to the engine, and rebuilt from the bytes if it needs it again.

/** Which recorded instrument (if any) plays a band part's chosen voice. */
const REC_FOR = { synth: { strings: 'strings' }, keys: { piano: 'piano', moonlight: 'moonlight', meta: 'meta', ep: 'ep', strings: 'strings' }, gtr: { acoustic: 'acoustic', nylon: 'nylon', uke: 'uke', baritone: 'nylon', clean: 'electric', crunch: 'electric', heavy: 'electric' }, bass: { finger: 'bass', pick: 'bass', upright: 'bass' } }; // audio-rule v1 + Conv 10 U2: baritone uke uses nylon set through mahogany baritone body EQ
// Decode and audit the same IDs the band can request. Settings lists all
// credits without loading audio. Individual maps credit the precise takes.
const RECORDED_INSTS = Object.fromEntries(Object.values(REC_FOR).flatMap(voices =>
  Object.values(voices).map(name => [name, {name}])));

const instBytes = new Map();
function fetchInst(id) {
  if (instBytes.has(id)) return instBytes.get(id);
  const p = (async () => {
    const pack = 'inst/' + id;
    const meta = await fetch(recordingFiles(pack).map, id.endsWith('-hd') ? { priority: 'low' } : undefined).then((r) => { if (!r.ok) throw new Error('inst map ' + r.status); return r.json(); });
    if (RECORDED_INSTS[id]) RECORDED_INSTS[id].credit = meta.attribution;
    const parts = await Promise.all(recordingFiles(pack, meta).audio.map(url => url && fetch(url).then((r) => { if (!r.ok) throw new Error('inst audio ' + r.status); return r.arrayBuffer(); })));
    return { meta, parts };
  })();
  instBytes.set(id, p);
  p.catch(() => instBytes.delete(id));
  return p;
}

/** Decode a recorded instrument into a fresh engine message ({type:'inst', ..., pcm}). Parts decode one at a time. */
async function instMessage(id, file = id) {
  // quality v2: `file` is the map to decode (the studio set of an instrument is inst/<id>-hd); the engine knows it as `id`
  const { meta, parts } = await fetchInst(file);
  const OAC = window.OfflineAudioContext || window.webkitOfflineAudioContext;
  const ch = meta.channels;
  let total = 0;
  for (let i = 0; i < parts.length; i++) if (parts[i]) total += meta.parts[i].frames;
  const pcm = new Int16Array((total + 8192 * parts.length) * ch);
  const offs = [];
  let at = 0;
  for (let i = 0; i < parts.length; i++) if (parts[i]) await pcmTurn(async () => { // pcm-turns v1
    const ctx = new OAC(ch, 128, meta.sr);
    const bytes = parts[i].slice(0); // decodeAudioData detaches its input
    const buf = await new Promise((res, rej) => { const q = ctx.decodeAudioData(bytes, res, rej); if (q && q.then) q.then(res, rej); });
    const chans = [];
    for (let c = 0; c < ch; c++) chans.push(buf.getChannelData(Math.min(c, buf.numberOfChannels - 1)));
    const n = Math.min(chans[0].length, pcm.length / ch - at);
    for (let k0 = 0; k0 < n; k0 += PCM_SLICE) { // main-lean v1: the same arithmetic, a channel pair at a time
      if (k0) await breathe();
      const k1 = Math.min(n, k0 + PCM_SLICE);
      if (ch === 2) {
        const A = chans[0], B = chans[1];
        for (let k = k0, o = (at + k0) * 2; k < k1; k++, o += 2) {
          const x = A[k] * 32767, y = B[k] * 32767;
          pcm[o] = x > 32767 ? 32767 : x < -32768 ? -32768 : x; pcm[o + 1] = y > 32767 ? 32767 : y < -32768 ? -32768 : y;
        }
      } else for (let k = k0; k < k1; k++) for (let c = 0; c < ch; c++) { const x = chans[c][k] * 32767; pcm[(at + k) * ch + c] = x > 32767 ? 32767 : x < -32768 ? -32768 : x; }
    }
    offs[i] = at + markShift(chans[0], meta.mark);
    at += n;
  });
  const zones = [];
  for (const z of meta.zones) if (offs[z.part] != null) {
    const zone = { ...z, start: z.start + offs[z.part] };
    if (id === 'lead-takes') { zone.lo = zone.hi = z.root; zone.v = .8; }
    zones.push(zone);
  }
  return { type: 'inst', id, sr: meta.sr, ch, rel: meta.rel, layers: meta.layers, gainDb: meta.gainDb || 0, zones, pcm };
}

return { RECORDED_KITS, dropKit, loadKit, markShift, kitMessage, RECORDED_INSTS, REC_FOR, instMessage, recordingFiles };
})();
__mods["exporters"] = (() => {
// Exports: WAV (rendered by the same engine code in a Worker), Standard MIDI File, song JSON.
const { METERS, SYNTHS } = __mods["styles"];
const { arrange } = __mods["arranger"];
function wavBlob(L, R, sr) {
  const n = L.length;
  const buf = new ArrayBuffer(44 + n * 4);
  const d = new DataView(buf);
  const w = (o, s) => { for (let i = 0; i < s.length; i++) d.setUint8(o + i, s.charCodeAt(i)); };
  w(0, 'RIFF'); d.setUint32(4, 36 + n * 4, true); w(8, 'WAVE'); w(12, 'fmt ');
  d.setUint32(16, 16, true); d.setUint16(20, 1, true); d.setUint16(22, 2, true); d.setUint32(24, sr, true);
  d.setUint32(28, sr * 4, true); d.setUint16(32, 4, true); d.setUint16(34, 16, true); w(36, 'data'); d.setUint32(40, n * 4, true);
  let o = 44;
  for (let i = 0; i < n; i++) {
    // triangular dither to 16-bit
    const dl = (Math.random() - Math.random()) / 32768, dr = (Math.random() - Math.random()) / 32768;
    d.setInt16(o, Math.max(-32768, Math.min(32767, Math.round((L[i] + dl) * 32767))), true);
    d.setInt16(o + 2, Math.max(-32768, Math.min(32767, Math.round((R[i] + dr) * 32767))), true);
    o += 4;
  }
  return new Blob([buf], { type: 'audio/wav' });
}

/**
 * Render the whole song offline in a Worker using the engine source text.
 * onProgress(0..1). Resolves to a WAV Blob.
 */
/** quality v3 (studio sound): render a song through the captured amps. The worker below runs the engine alone, so
 *  an electric guitar came out through the engine's modelled amp whatever the band was playing through. studio-export.js
 *  (fetched only for this) builds the live graph on an offline context instead: engine, a capture per guitar, the
 *  one-block return. Resolves to null wherever that cannot be done; the caller then renders as before. */
async function renderWavAmped(song, engineSource, config, zones, onProgress, withAmp = true, plan) {
  const A = window.IntervalAmp;
  if (withAmp) await A?.ensureRigs?.();
  const amp = withAmp && A?.offlineSpec
    ? A.offlineSpec(song.band.gtr.voice, plan ? config.rigId : __mods.transport.guitarRigFor(config), song.tempo) : null;
  // quality v5: the recorded room or hall, as heard (studio-room.js); the plate is the engine's own
  const type = song.reverb || 'room', room = config.studio && (type === 'room' || type === 'hall') && typeof ConvolverNode !== 'undefined'
    ? { type, amount: song.room ?? 0.35, mod: await import(new URL('studio-room.js', document.baseURI).href) } : null;
  if (!amp && !room) return null;
  const sr = 48000, arr = plan || arrange(song, { ending: true, direct: song.directOnce });
  const m = await import(new URL('studio-export.js', document.baseURI).href);
  return m.render({ engineSource, config, zones, sr, amp, room, onProgress, wavBlob, events: arr.events.map((e) => ({ ...e, f: Math.round(e.t * sr) + 256 })), frames: Math.ceil(((arr.length + 0.5) * sr) / 128) * 128 });
}
function renderWav(song, engineSource, config, zones, onProgress, plan) {
  const sr = 48000;
  const arr = plan || arrange(song, { ending: true, direct: song.directOnce });
  const events = arr.events.map((e) => ({ ...e, f: Math.round(e.t * sr) + 256 }));
  const seconds = arr.length + 0.5;
  const workerSrc = `
    self.sampleRate = ${sr};
    ${engineSource}
    self.onmessage = (m) => {
      const { events, config, zones, seconds } = m.data;
      const P = self.__BandProcessor;
      const e = new P();
      e.port.postMessage = () => {};
      e.port.onmessage({ data: config });
      for (const z of zones) e.port.onmessage({ data: z });
      e.port.onmessage({ data: { type: 'events', gen: 0, list: events } });
      const n = Math.ceil(seconds * ${sr} / 128) * 128;
      const L = new Float32Array(n), R = new Float32Array(n);
      const bl = new Float32Array(128), br = new Float32Array(128);
      for (let i = 0; i < n; i += 128) {
        e.process([], [[bl, br]]);
        L.set(bl, i); R.set(br, i);
        if ((i & 0x3ffff) === 0) self.postMessage({ progress: i / n });
      }
      self.postMessage({ done: true, L, R }, [L.buffer, R.buffer]);
    };`;
  const url = URL.createObjectURL(new Blob([workerSrc], { type: 'text/javascript' }));
  return new Promise((resolve, reject) => {
    const wk = new Worker(url);
    wk.onerror = (e) => { wk.terminate(); URL.revokeObjectURL(url); reject(new Error(e.message || 'Render failed')); };
    wk.onmessage = (m) => {
      if (m.data.progress != null) onProgress && onProgress(m.data.progress);
      if (m.data.done) {
        wk.terminate();
        URL.revokeObjectURL(url);
        onProgress && onProgress(1);
        resolve(wavBlob(m.data.L, m.data.R, sr));
      }
    };
    wk.postMessage({ events, config, zones: zones || [], seconds });
  });
}

// ───────────────── MIDI ─────────────────

// keep the work v1: every lane has its own General MIDI note. The tambourine (Q) and the shaker (Y) had none and fell
// through to the kick's 36, so an exported groove played them as bass drum. 54 is GM's tambourine, 70 its maracas.
const GM_NOTE = { K: 36, S: 38, X: 37, H: 42, O: 46, P: 44, R: 51, B: 53, C: 49, T: 50, M: 47, F: 43, L: 39, Z: 40, Q: 54, Y: 70 };

function vlq(n) {
  const bytes = [n & 0x7f];
  while ((n >>= 7)) bytes.unshift((n & 0x7f) | 0x80);
  return bytes;
}

function track(name, evs) {
  // evs: [{tick, bytes}]
  evs.sort((a, b) => a.tick - b.tick || (a.order || 0) - (b.order || 0));
  const out = [];
  const nameBytes = Array.from(new TextEncoder().encode(name));
  out.push(0, 0xff, 0x03, ...vlq(nameBytes.length), ...nameBytes);
  let last = 0;
  for (const e of evs) {
    out.push(...vlq(Math.max(0, e.tick - last)), ...e.bytes);
    last = Math.max(last, e.tick);
  }
  out.push(0, 0xff, 0x2f, 0);
  return [0x4d, 0x54, 0x72, 0x6b, (out.length >>> 24) & 255, (out.length >>> 16) & 255, (out.length >>> 8) & 255, out.length & 255, ...out];
}

const GM_ROLE = { bass: 38, organ: 16, pad: 89, keys: 90, brass: 62, arp: 81, lead: 81, chip: 80 };
const GM_SYNTH = { b_acid: 39, b_fm: 37, b_808: 38, o_rock: 18, o_gospel: 16, o_combo: 17, p_strings: 50, p_choir: 91, p_glass: 94, p_air: 88, p_dark: 95,
  k_fmep: 5, k_bell: 14, k_mallet: 11, k_dusty: 4, k_stab: 16, k_pluck: 81, l_square: 80, l_sine: 80, l_chip: 80, l_chip12: 80, c_square: 80 };
function midiBlob(song, plan) {
  const arr = plan || arrange(song, { ending: true, direct: song.directOnce });
  const PPQ = 480;
  const meterBeats = /^\d+\/\d+$/.test(song.meter || '') ? song.meter.split('/').map(Number) : [4, 4];
  // in 6/8 the song tempo counts dotted quarters
  const qpm = song.tempo * ((METERS[song.meter] || {}).qpm || (song.meter === '6/8' ? 1.5 : 1));
  const clock = arr.loopExport?.clock;
  const tick = (sec) => {
    const c = clock?.findLast(point => point.at <= sec);
    return Math.round((c ? c.elapsed + (sec-c.at)*c.ratio : sec) * qpm * PPQ / 60);
  };
  const tempo = (t,ratio) => {
    const us = Math.round(60000000 / (qpm*ratio));
    return {tick:tick(t),bytes:[0xff,0x51,3,us>>16 & 255,us>>8 & 255,us & 255]};
  };
  const conductor = [
    tempo(0,clock?.[0].ratio ?? 1),
    { tick: 0, bytes: [0xff, 0x58, 0x04, meterBeats[0], Math.log2(meterBeats[1]), 24, 8] },
  ];
  for (const c of clock?.slice(1) || []) conductor.push(tempo(c.at,c.ratio));
  let lastSi = -1, lastPass;
  for (const m of arr.marks) {
    if (m.si !== lastSi || m.pass !== lastPass) {
      const txt = Array.from(new TextEncoder().encode(song.sections[m.si].name));
      conductor.push({ tick: tick(m.t), bytes: [0xff, 0x06, ...vlq(txt.length), ...txt] });
      lastSi = m.si;
      lastPass = m.pass;
    }
  }
  const tracks = { drums: [], bass: [], gtr: [], gtr2: [], rhythm: [], keys: [], synth: [] };
  const guitars = { gtr:1, gtr2:4, rhythm:5 };
  const ringing = { gtr: [], gtr2: [], rhythm: [] };
  const v = (x) => Math.max(1, Math.min(127, Math.round(x * 127)));
  for (const e of arr.events) {
    const t = tick(e.t);
    if (e.inst === 'drums') {
      const n = GM_NOTE[e.p] ?? 36;
      tracks.drums.push({ tick: t, bytes: [0x99, n, v(e.v)], order: 1 });
      tracks.drums.push({ tick: t + 60, bytes: [0x89, n, 0], order: 0 });
    } else if (e.inst === 'bass') {
      if (e.n >= 0) tracks.bass.push({ tick: t, bytes: e.k === 'on' ? [0x90, e.n, v(e.v)] : [0x80, e.n, 0], order: e.k === 'on' ? 1 : 0 });
    } else if (e.inst === 'keys') {
      if (e.k === 'rot') tracks.keys.push({ tick: t, bytes: [0xb2, 1, e.fast === true ? 127 : 0], order: 0 }); // the rotary's speed on the mod wheel
      else if (e.k === 'expr') tracks.keys.push({ tick: t, bytes: [0xb2, 11, Math.round(e.v * 127)], order: 0 }); // the swell pedal is expression
      else if (e.k === 'reg') continue;
      else tracks.keys.push({ tick: t, bytes: e.k === 'on' ? [0x92, e.n, v(e.v)] : [0x82, e.n, 0], order: e.k === 'on' ? 1 : 0 });
    } else if (e.inst === 'synth') {
      if (e.n >= 0) tracks.synth.push({ tick: t, bytes: e.k === 'on' ? [0x93, e.n, v(e.v)] : [0x83, e.n, 0], order: e.k === 'on' ? 1 : 0 });
    } else if (e.inst === 'gtr' || e.inst === 'gtr2' || e.inst === 'rhythm') {
      // Only omit the doubled rhythm take. Independent harmony and
      // answer notes need their own channel and note-off ownership.
      if (e.inst==='gtr2' && !e.lead && !e.partner) continue;
      const r = ringing[e.inst], lane = tracks[e.inst], ch = guitars[e.inst];
      const end = (s) => { if (r[s] != null) { lane.push({ tick: t, bytes: [0x80+ch, r[s], 0], order: 0 }); r[s] = null; } };
      if (e.k === 'pluck') {
        end(e.s);
        lane.push({ tick: t, bytes: [0x90+ch, e.n, v(e.v * (1 - (e.mute || 0) * 0.3))], order: 1 });
        r[e.s] = e.n;
        if (e.mute > 0.5) { lane.push({ tick: t + 80, bytes: [0x80+ch, e.n, 0], order: 0 }); r[e.s] = null; }
      } else if (e.k === 'chunk') {
        for (let s = 0; s < 6; s++) end(s);
        const cn = e.n || 64;
        lane.push({ tick: t, bytes: [0x90+ch, cn, Math.max(1, Math.min(127, Math.round((e.v || 0.7) * 90)))], order: 1 });
        lane.push({ tick: t + 45, bytes: [0x80+ch, cn, 0], order: 0 });
      } else if (e.k === 'damp') {
        if (e.s < 0) for (let s = 0; s < 6; s++) end(s); else end(e.s);
      }
    }
  }
  const endT = tick(arr.length);
  // A last bar of silence still belongs to the exported loop.
  if (arr.loopExport) conductor.push({tick:endT, bytes:[0xff,0x06,3,69,110,100]}); // End
  for (const id in guitars) for (const note of ringing[id]) if (note!=null)
    tracks[id].push({tick:endT,bytes:[0x80+guitars[id],note,0]});
  // General MIDI programs: the recorded sounds by name, a synth preset by its role
  const gm = (id, own) => own[id] ?? GM_SYNTH[id] ?? GM_ROLE[(SYNTHS[id] || [])[1]] ?? 0;
  const programs = {
    bass: [0xc0, gm(song.band.bass.voice, { finger: 33, pick: 34, upright: 32, synth: 38 }) || 33],
    gtr: [0xc1, { acoustic: 25, nylon: 24, uke: 24, baritone: 24, clean: 27, crunch: 29, heavy: 30 }[song.band.gtr.voice] ?? 25],
    keys: [0xc2, gm(song.band.keys.voice, { piano: 0, moonlight: 0, meta: 0, ep: 4, organ: 16, pad: 89, strings: 48 })],
    synth: [0xc3, gm((song.band.synth || {}).voice, {}) || 80],
  };
  for (const id of ['gtr2','rhythm']) programs[id] = [0xc0+guitars[id], programs.gtr[1]];
  for (const k in programs) tracks[k].push({ tick: 0, bytes: programs[k], order: -1 });
  const names = { drums: 'Drums', bass: 'Bass', gtr: 'Guitar', gtr2: 'Second guitar', rhythm: 'Rhythm guitar', keys: 'Keys', synth: 'Synth' };
  const chunks = [track(song.title || 'Song', conductor)];
  for (const k in tracks) if (tracks[k].length > 1 || (k === 'drums' && tracks[k].length)) chunks.push(track(names[k], tracks[k]));
  const header = [0x4d, 0x54, 0x68, 0x64, 0, 0, 0, 6, 0, 1, 0, chunks.length, (PPQ >> 8) & 255, PPQ & 255];
  return new Blob([new Uint8Array([...header, ...chunks.flat()])], { type: 'audio/midi' });
}

function download(blob, name) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = name;
  document.body.appendChild(a);
  a.click();
  setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 2000);
}

// ───────────────── saving files ─────────────────

const CRC = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
function crc32(u8) { let c = 0xffffffff; for (let i = 0; i < u8.length; i++) c = CRC[(c ^ u8[i]) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; }

/** A stored (uncompressed) zip of [{name, data: Uint8Array}]. */
function zipBlob(files) {
  const parts = [], central = [];
  let offset = 0;
  for (const f of files) {
    const name = new TextEncoder().encode(f.name);
    const crc = crc32(f.data);
    const head = new DataView(new ArrayBuffer(30));
    head.setUint32(0, 0x04034b50, true); head.setUint16(4, 20, true); head.setUint32(14, crc, true);
    head.setUint32(18, f.data.length, true); head.setUint32(22, f.data.length, true); head.setUint16(26, name.length, true);
    parts.push(new Uint8Array(head.buffer), name, f.data);
    const cd = new DataView(new ArrayBuffer(46));
    cd.setUint32(0, 0x02014b50, true); cd.setUint16(4, 20, true); cd.setUint16(6, 20, true); cd.setUint32(16, crc, true);
    cd.setUint32(20, f.data.length, true); cd.setUint32(24, f.data.length, true); cd.setUint16(28, name.length, true); cd.setUint32(42, offset, true);
    central.push(new Uint8Array(cd.buffer), name);
    offset += 30 + name.length + f.data.length;
  }
  const cdSize = central.reduce((a, b) => a + b.length, 0);
  const end = new DataView(new ArrayBuffer(22));
  end.setUint32(0, 0x06054b50, true); end.setUint16(8, files.length, true); end.setUint16(10, files.length, true);
  end.setUint32(12, cdSize, true); end.setUint32(16, offset, true);
  return new Blob([...parts, ...central, new Uint8Array(end.buffer)], { type: 'application/zip' });
}

let hostDownloads;
async function host() {
  if (hostDownloads !== undefined) return hostDownloads;
  hostDownloads = null;
  try { if (window.claude && window.claude.use) hostDownloads = await Promise.race([window.claude.use('downloads'), new Promise((r) => setTimeout(() => r(null), 1500))]); } catch { hostDownloads = null; }
  return hostDownloads;
}

const HOST_OK = ['json', 'zip', 'txt', 'csv', 'webm', 'mp4'];

/** Save files: a normal download in a browser tab; through the host when embedded. */
async function saveFiles(files, zipName) {
  const d = await host();
  if (d) {
    const single = files.length === 1 && HOST_OK.includes(files[0].name.split('.').pop());
    const name = single ? files[0].name : zipName;
    const blob = single ? files[0].blob : zipBlob(await Promise.all(files.map(async (f) => ({ name: f.name, data: new Uint8Array(await f.blob.arrayBuffer()) }))));
    return IntervalStore.saveBlob(blob, name, d);
  }
  // inside Claude without the downloads capability, a plain download goes nowhere: say so instead
  if (window.claude && window.claude.use && window.top !== window) throw { code: 'unavailable', message: 'Saving files isn’t switched on for this page yet (it needs the artifact’s “downloads” capability).' };
  let result = 'confirmed';
  for (const f of files) {
    const state = await IntervalStore.saveBlob(f.blob, f.name);
    if (state === 'requested') result = state;
    else if (state !== 'confirmed') return state;
  }
  return result;
}

return { wavBlob, renderWav, renderWavAmped, midiBlob, download, zipBlob, saveFiles };
})();
__mods["rhythms"] = (() => {
// The rhythm library: grooves from across the world, each a starting point for the Rhythm Station.
// One bar per groove, on the metre's own grid: 4/4 and 3/4 in sixteenths (16, 12 steps), 6/8 in sixteenths
// (12), 12/8 in eighth-note triplets (12), 5/4 and 7/4 in sixteenths (20, 28), and 5/8 7/8 9/8 11/8 in
// sixteenths (10, 14, 18, 22). Clave-based Latin and Caribbean grooves follow the usual cut-time
// convention: the whole two-bar clave fits in one bar of sixteenths.
//   swing      the feel the whole band takes on, on the arranger's scale: 0 straight … 1 full triplet
//              (the off-beat lands at 50% + swing/6 of the beat: 0.24 ≈ 54%, 0.48 ≈ 58%, 0.72 ≈ 62%, 1 ≈ 67%)
//   swingUnit  16 when the sixteenths swing (MPC-style hip-hop, go-go, garage); eighths otherwise
// Lanes: K kick, S snare, X side stick, L clap, H hat, O open hat, P pedal hat, R ride, B bell/cowbell,
// C crash, T M F toms, Q tambourine, Y shaker/güiro, Z brush. Velocity: X accent, x, o soft, g ghost.
// A lane can be { s, len } to cycle on its own length (polymeter). Per-step extras (ext, 'LANE:step'):
// c = chance %, n = nudge (% of a step, + is late), e = only every n-th time round, r = repeats.
// Edition 2 (library commission, 28 Nov 2026): swing values rescaled to the arranger's 0..1 scale (the old
// 0.33 "triplet" values played at about 55%), the half-time shuffle and train beat corrected, the cáscara
// corrected to the 2–3 clave it sits on, pocket (late backbeats, ghost-note chance, phrase variations) added
// where players do it, and Balkan, Middle Eastern, Caribbean and polyrhythm grooves added.

const RHYTHM_GENRES = ['Rock', 'Pop', 'Metal & Punk', 'Funk & Soul', 'Hip-hop & R&B', 'Electronic', 'Jazz', 'Blues', 'Country & Folk', 'Latin', 'Brazilian', 'Caribbean', 'African', 'Middle Eastern', 'Balkan & Anatolian', 'Odd time', 'Polyrhythm'];

const G = (id, name, genre, meter, lanes, extra = {}) => ({ id, name, genre, meter, lanes, ...extra });

const RHYTHMS = [
  // ── rock ──
  G('rock8', 'Straight rock', 'Rock', '4/4', { K: 'x.......x.x...x.', S: '....x.......x...', H: 'x.x.x.x.x.x.x.x.' }, { ext: { 'K:14': { e: 2 } }, note: 'The backbeat everything else is measured against; every second bar the kick pushes into the next. 90–140 bpm' }),
  G('rockopen', 'Rock, open hat', 'Rock', '4/4', { K: 'x.....x.x.......', S: '....x.......x...', H: 'x.x.x.x.x.x.x...', O: '..............x.' }, { note: 'The open hat on the last off-beat lifts every bar into the next' }),
  G('rock16', 'Sixteenth rock', 'Rock', '4/4', { K: 'x.....x.x.....x.', S: '....x.......x...', H: 'xoxoxoxoxoxoxoxo' }, { note: 'One-handed sixteenths on the hat, accents on the eighths. 80–110 bpm' }),
  G('halftime', 'Half-time', 'Rock', '4/4', { K: 'x.........x.....', S: '........X.......', H: 'x.x.x.x.x.x.x.x.' }, { note: 'Snare on three: the bar feels twice as long' }),
  G('motorik', 'Motorik', 'Rock', '4/4', { K: 'x...x...x.x.x...', S: '....x.......x...', H: 'x.x.x.x.x.x.x.x.' }, { note: 'The krautrock pulse that never lets go. 120–150 bpm' }),
  G('tomrock', 'Floor-tom rock', 'Rock', '4/4', { K: 'x.....x...x.....', S: '....x.......x...', F: 'x.x.x.x.x.x.x.x.' }, { note: 'Time on the floor tom instead of the hat: big and tribal' }),
  G('grunge', 'Ride-heavy grunge', 'Rock', '4/4', { K: 'x..x..x...x.....', S: '....X.......X...', R: 'x.x.x.x.x.x.x.x.' }, { note: 'Ride straight eighths over the snare on two and four. Catch the kick just before two with a short downstroke.' }),
  G('powerballad', 'Power ballad', 'Rock', '4/4', { K: 'x.......x.x.....', S: '....X.......X...', H: 'x...x...x...x...' }, { note: 'Quarter-note hat and a heavy backbeat. 60–80 bpm' }),
  G('rock34', 'Three-four rock', 'Rock', '3/4', { K: 'x.....x.....', S: '....X.......', H: 'x.x.x.x.x.x.' }, { note: 'Play a low chord on one, cut it off on two and answer on the and of two. Let beat three breathe.' }),
  G('sixeightrock', 'Six-eight rock', 'Rock', '6/8', { K: 'x...x.x.....', S: '......X.....', R: 'x.x.x.x.x.x.' }, { note: 'Count ONE two three FOUR five six. Catch the kick on three, then land with the snare on four.' }),
  G('bodiddley', 'Bo Diddley beat', 'Rock', '4/4', { F: 'X..x..x...x.x...', K: 'o...o...o...o...', Y: 'xoxoxoxoxoxoxoxo' }, { swing: 0.48, swingUnit: 16, note: 'The 3–2 clave as rock and roll: floor tom, maracas and a strong swing. 100–130 bpm' }),
  // ── pop ──
  G('fourfloor', 'Four on the floor', 'Pop', '4/4', { K: 'x...x...x...x...', S: '....x.......x...', H: '..x...x...x...x.' }, { note: 'Kick on every beat, hat on every off-beat: disco and dance-pop' }),
  G('popclap', 'Pop clap', 'Pop', '4/4', { K: 'x......x..x.....', L: '....x.......x...', H: 'x.x.x.x.x.x.x.x.' }, { note: 'Clap on two and four. Catch the last sixteenth of two with a low note and leave beat three empty.' }),
  G('popshuffle', 'Pop shuffle', 'Pop', '4/4', { K: 'x.....x.x.......', S: '....x.......x...', H: 'x.x.x.x.x.x.x.x.' }, { swing: 0.72, note: 'A straight pattern played with swung eighths (about 62%). 100–130 bpm' }),
  G('tompop', 'Tom-tom pop', 'Pop', '4/4', { K: 'x...x...x...x...', T: '..x...x.....x...', F: 'x.x...x.x.x...x.', L: '....x.......x...' }, { note: 'Keep a chord pulsing on the quarters while the toms move around it. Try answering the low tom on the offbeats.' }),
  G('popballad', 'Pop ballad', 'Pop', '4/4', { K: 'x.........x.....', X: '....x.......x...', H: 'x.x.x.x.x.x.x.x.' }, { note: 'Side stick instead of snare, so the voice has room. 60–80 bpm' }),
  // ── metal & punk ──
  G('gallop', 'Gallop', 'Metal & Punk', '4/4', { K: 'x.xxx.xxx.xxx.xx', S: '....X.......X...', R: 'x...x...x...x...' }, { note: 'One eighth and two sixteenths, the horse-hoof figure of classic metal' }),
  G('doublekick', 'Double kick', 'Metal & Punk', '4/4', { K: 'xxxxxxxxxxxxxxxx', S: '....X.......X...', R: 'x.x.x.x.x.x.x.x.' }, { note: 'Start with a downstroke on every second kick. Fill the gaps with upstrokes while the snare stays on two and four.' }),
  G('blast', 'Blast beat', 'Metal & Punk', '4/4', { K: 'x.x.x.x.x.x.x.x.', S: '.x.x.x.x.x.x.x.x', C: 'x...x...x...x...' }, { note: 'Kick and snare alternating sixteenths under a crash. Fast, and very loud' }),
  G('chug', 'Half-time chug', 'Metal & Punk', '4/4', { K: 'x.xx...x.x.x....', S: '........X.......', H: 'x...x...x...x...' }, { note: 'Mute the strings and play just the kick pattern. Keep the snare on three clear, then answer on the next sixteenth.' }),
  G('punk8', 'Punk eighths', 'Metal & Punk', '4/4', { K: 'x.x...x.x.x...x.', S: '....X.......X...', H: 'x.x.x.x.x.x.x.x.' }, { note: 'Count steady eighths. Hit with the kick everywhere except on two and four, where the snare takes over.' }),
  G('skatepunk', 'Skate punk', 'Metal & Punk', '4/4', { K: 'x...x...x...x...', S: '..X...X...X...X.', R: 'x.x.x.x.x.x.x.x.' }, { note: 'Snare on every off-beat, kick on every beat: the polka beat at full tilt' }),
  G('dbeat', 'D-beat', 'Metal & Punk', '4/4', { K: 'x..xx...x..xx...', S: '....x.......x...', C: 'x.x.x.x.x.x.x.x.' }, { note: 'Hardcore\'s driving beat under a wash of crash' }),
  // ── funk & soul ──
  G('funk16', 'Syncopated funk', 'Funk & Soul', '4/4', { K: 'x.x...x...x..x..', S: '....X..g.g..X..g', H: 'xoxoxoxoxoxoxoxo' }, { ext: { 'S:7': { c: 80 }, 'S:9': { c: 70 }, 'S:15': { c: 85 } }, note: 'Ghost notes come and go the way a drummer\'s do. 90–110 bpm' }),
  G('linear', 'Linear funk', 'Funk & Soul', '4/4', { K: 'x..x...x..x.....', S: '....X.g.....X..g', H: '.xo..x..xo.x.xo.' }, { note: 'No two limbs at once' }),
  G('motownbeat', 'Motown backbeat', 'Funk & Soul', '4/4', { K: 'x.x...x.x.x.....', S: 'x...X...x...X...', Q: '....x.......x...', H: 'x.x.x.x.x.x.x.x.' }, { note: 'Snare on all four beats, tambourine doubling two and four. 110–130 bpm' }),
  G('secondline', 'Second line', 'Funk & Soul', '4/4', { K: 'x..x..x...x..x..', S: '..g.x.gg..g.X.gg', H: 'x...x...x...x...' }, { swing: 0.48, swingUnit: 16, ext: { 'S:6': { c: 75 }, 'S:15': { c: 75 } }, note: 'The New Orleans street-parade beat, sixteenths swung' }),
  G('gogo', 'Go-go', 'Funk & Soul', '4/4', { K: 'x..x...x..x.....', S: '....X.......X...', B: 'x.x.x.x.x.x.x.x.', L: '...x.......x....' }, { swing: 0.72, swingUnit: 16, note: 'Washington DC\'s go-go: cowbell time and heavily swung sixteenths. 90–110 bpm' }),
  G('hshuffle', 'Half-time shuffle (Purdie)', 'Funk & Soul', '4/4', { K: 'x.....x.......x.', S: '.g...g..Xg...g..', H: 'x.o.x.o.x.o.x.o.' }, { swing: 1, note: 'Hats on the first and last note of each triplet, a ghosted snare on the middle one, and the backbeat only on three. 80–100 bpm' }),
  G('pocket', 'Lazy pocket', 'Funk & Soul', '4/4', { K: 'x......x..x...x.', S: '....X.......X...', H: 'x.x.x.x.x.x.x.x.' }, { swing: 0.36, swingUnit: 16, ext: { 'S:4': { n: 8 }, 'S:12': { n: 8 }, 'K:14': { c: 60 } }, note: 'The backbeat sits a hair behind the beat. 80–95 bpm' }),
  G('gospelshout', 'Gospel shout', 'Funk & Soul', '4/4', { K: 'x.x.x.x.x.x.x.x.', S: '....X.......X...', L: '....x.......x...', H: 'x.x.x.x.x.x.x.x.' }, { note: 'The praise break: everyone on the eighths. Fast' }),
  G('gospel128', 'Gospel 12/8', 'Funk & Soul', '12/8', { K: 'x.....x..x.x', S: '...X.....X..', H: 'xooxooxooxoo', Q: '...x.....x..' }, { note: 'Feel four groups of three. Clap with the tambourine on two and four and catch the last eighth before the bar turns.' }),
  // ── hip-hop & r&b ──
  G('boombap', 'Boom bap', 'Hip-hop & R&B', '4/4', { K: 'x......x..x.....', S: '....X.......X..g', H: 'x.x.x.x.x.x.x.x.' }, { swing: 0.48, swingUnit: 16, ext: { 'S:4': { n: 10 }, 'S:12': { n: 10 }, 'S:15': { c: 60 } }, note: 'MPC-style swung sixteenths (about 58%) and a snare that lands late. 85–95 bpm' }),
  G('trap', 'Trap hats', 'Hip-hop & R&B', '4/4', { K: 'x......x..x.....', S: '........X.......', L: '........x.......', H: 'x.x.x.xxx.x.x.xx' }, { ext: { 'H:6': { r: 3 }, 'H:14': { r: 4 } }, note: 'Half-time snare, rolled hats. 130–150 bpm' }),
  G('lofi', 'Lo-fi', 'Hip-hop & R&B', '4/4', { K: 'x.......x.x.....', S: '....x.......x...', H: 'x.x.x.x.x.x.x.x.' }, { swing: 0.42, ext: { 'S:4': { n: 8 }, 'S:12': { n: 8 } }, note: 'Lazy swung eighths and a late snare. 70–90 bpm' }),
  G('slowjam', 'Slow jam', 'Hip-hop & R&B', '4/4', { K: 'x.......x..x....', S: '....X.......X...', L: '....x.......x...', H: 'x.x.x.x.x.x.x.x.' }, { ext: { 'S:4': { n: 6 }, 'S:12': { n: 6 } }, note: 'Let each chord ring until the snare and clap cut it short. Add a quiet pickup on the last sixteenth of three.' }),
  G('newjack', 'New jack swing', 'Hip-hop & R&B', '4/4', { K: 'x.....x...x.x...', S: '....X.......X...', L: '....x.......x...', H: 'xoxoxoxoxoxoxoxo' }, { swing: 0.85, swingUnit: 16, note: 'Hard-swung sixteenths on the hat, clap and snare together. 100–115 bpm' }),
  G('drill', 'Drill', 'Hip-hop & R&B', '4/4', { K: 'x.....x...x.....', S: '........X.....g.', H: 'x.x.x.xxx.x..xx.' }, { ext: { 'H:6': { r: 3 } }, note: 'Half-time with a snare that pulls late in the bar. 140–145 bpm' }),
  // ── electronic ──
  G('house', 'House', 'Electronic', '4/4', { K: 'x...x...x...x...', L: '....x.......x...', O: '..x...x...x...x.', H: 'x.x.x.x.x.x.x.x.' }, { note: '120–128 bpm' }),
  G('techno', 'Techno', 'Electronic', '4/4', { K: 'x...x...x...x...', O: '..x...x...x...x.', H: 'xxxxxxxxxxxxxxxx' }, { note: '125–140 bpm' }),
  G('garage', 'UK garage 2-step', 'Electronic', '4/4', { K: 'x.........x.....', S: '....X.......X...', H: 'xxx.xxx.xxx.xxx.' }, { swing: 0.6, swingUnit: 16, note: 'Swung sixteenths and a kick that skips the third beat. 130–138 bpm' }),
  G('dnb', 'Drum & bass', 'Electronic', '4/4', { K: 'x.........x.....', S: '....X..g....X...', H: 'x.x.x.x.x.x.x.x.' }, { note: 'Play it near 170' }),
  G('breakbeat', 'Breakbeat', 'Electronic', '4/4', { K: 'x.x.......xx....', S: '....X..x.x..X..x', H: 'x.x.x.x.x.x.x.x.' }, { note: 'Start with the strong snares on two and four. Listen for the two close kicks leading into four before adding the lighter snare replies.' }),
  G('dubstep', 'Half-time wobble', 'Electronic', '4/4', { K: 'x......x........', S: '........X.......', H: 'x...x...x...x...' }, { note: 'Near 140, felt at 70' }),
  G('synthwave', 'Synthwave', 'Electronic', '4/4', { K: 'x...x...x...x...', S: '....X.......X...', H: 'x.x.x.x.x.x.x.x.' }, { note: 'Hold a bass note against four even kicks. Change chords every other bar and play a shorter answer on the snare hits, two and four.' }),
  G('electro', 'Electro', 'Electronic', '4/4', { K: 'x.....x...x.....', L: '....x.......x...', H: 'x.x.x.x.x.x.x.x.' }, { note: 'Leave two and four to the clap. Play the bass on one, the and of two and the and of three.' }),
  // ── jazz ──
  G('swingride', 'Swing ride', 'Jazz', '4/4', { R: 'x...x.x.x...x.x.', P: '....x.......x...', K: 'o...o...o...o...', S: '......g.......g.' }, { swing: 1, ext: { 'S:6': { c: 35 }, 'S:14': { c: 35 } }, note: 'Ding, ding-a ding, hi-hat on two and four, and a snare that comps now and then. 120–200 bpm' }),
  G('bebop', 'Bebop comping', 'Jazz', '4/4', { R: 'x...x.x.x...x.x.', P: '....x.......x...', S: '......g...g...x.', K: '..........x.....' }, { swing: 1, ext: { 'S:10': { c: 60 }, 'K:10': { c: 60 } }, note: 'Sing the long and short ride notes, then comp between them. Listen for the quiet snare behind the ride.' }),
  G('brushes', 'Brush ballad', 'Jazz', '4/4', { Z: 'x.x.x.x.x.x.x.x.', K: 'x.......x.......', X: '....o.......o...' }, { swing: 1, note: 'Brush sweeps, a feathered kick, a soft two and four. 60–90 bpm' }),
  G('jazzwaltz', 'Jazz waltz', 'Jazz', '3/4', { R: 'x...x.x.x...', P: '....x...x...', K: 'o...........' }, { swing: 1, note: 'Follow the pedal hat on two and three. Slip a chord onto the swung and of two and release it on three.' }),
  G('takefive', 'Five, 3 + 2', 'Jazz', '5/4', { R: 'x...x.x.x...x.x.x...', K: 'x...........x.......', X: '........x.......x...' }, { swing: 0.72, note: 'The jazz five, in the spirit of the famous one' }),
  // ── blues ──
  G('shuffle', 'Blues shuffle', 'Blues', '4/4', { K: 'x.......x.......', S: '....x.......x...', H: 'x.x.x.x.x.x.x.x.' }, { swing: 1, note: 'Long-short triplet eighths. 80–130 bpm' }),
  G('texas', 'Texas shuffle', 'Blues', '4/4', { K: 'x.x.x.x.x.x.x.x.', S: '....X.......X...', R: 'x.x.x.x.x.x.x.x.' }, { swing: 1, note: 'Count each beat in three. Play the first and third triplets with the kick and ride. Accent two and four with the snare while the offbeats stay light.' }),
  G('slowblues', 'Slow blues', 'Blues', '12/8', { K: 'x.....x..x..', S: '...X.....X..', H: 'xxxxxxxxxxxx' }, { note: '50–70 bpm, four big beats of three' }),
  // ── country & folk ──
  G('twostep', 'Two-step', 'Country & Folk', '4/4', { K: 'x.......x.......', X: '....x.......x...', H: 'x.x.x.x.x.x.x.x.' }, { note: 'Alternate root and fifth on the kicks. Answer each bass note with a short chord on the side stick.' }),
  G('train', 'Train beat', 'Country & Folk', '4/4', { K: 'x.......x.......', S: 'ooooXoooooooXooo' }, { note: 'Sixteenths on the snare, soft inside, accents on two and four. Lovely with the brush kit. 100–160 bpm' }),
  G('bluegrass', 'Bluegrass', 'Country & Folk', '4/4', { K: 'x.......x.......', S: '....x.......x...', Z: 'xxxxxxxxxxxxxxxx' }, { note: 'Play bass on one and three and chop a chord on two and four. Let the brushes carry the sixteenths between them.' }),
  G('waltz', 'Waltz', 'Country & Folk', '3/4', { K: 'x...........', X: '....x...x...', H: 'x.x.x.x.x.x.' }, { note: 'Play a single bass note on one. Two shorter chords with the side stick complete the bar.' }),
  G('jig', 'Jig', 'Country & Folk', '6/8', { K: 'x.....x.....', M: 'x.o.o.x.o.o.', Y: 'x.x.x.x.x.x.' }, { note: 'Bodhrán-style, two lilting groups of three' }),
  G('sixeight', 'Six-eight ballad', 'Country & Folk', '6/8', { K: 'x...........', S: '......x.....', H: 'x.x.x.x.x.x.' }, { note: 'Rock between the kick on one and the snare on four. Pick three even notes into each landing.' }),
  // ── latin ──
  G('son32', 'Son clave 3–2', 'Latin', '4/4', { X: 'x..x..x...x.x...', K: '...x.......x....', H: 'o.o.o.o.o.o.o.o.' }, { note: 'The whole clave in one bar (cut time): count it in two' }),
  G('rumbaclave', 'Rumba clave', 'Latin', '4/4', { X: 'x..x...x..x.x...', K: 'x..x....x..x....' }, { note: 'Like son clave with the third note pushed late' }),
  G('salsa', 'Salsa cáscara', 'Latin', '4/4', { X: '..x.x...x..x..x.', B: '.x.xx.x.x.x.xx.x', K: '...x.......x....', M: '......x.......x.' }, { note: '2–3 clave on the side stick, cáscara on the bell (a timbalero plays it on the shell), tumbao on the tom' }),
  G('songo', 'Songo', 'Latin', '4/4', { K: '...x.......x..x.', S: '..g.x..g..g.x..g', B: 'x.x.x.x.x.x.x.x.' }, { note: 'Keep time with the bell. Let the bass anticipate two and four by a sixteenth, then add the pickup after four.' }),
  G('mambo', 'Mambo bell', 'Latin', '4/4', { B: 'x.x.x.xxx.x.x.xx', K: '...x.......x....', X: '..x.x...x..x..x.' }, { note: 'Tap quarters under the bell, then follow the kick just before two and four. Keep those anticipations short.' }),
  G('cumbia', 'Cumbia', 'Latin', '4/4', { K: 'x.......x.......', Y: 'x.xxx.xxx.xxx.xx', B: '..x...x...x...x.' }, { note: 'The güiro\'s long-short-short and an off-beat bell. 85–100 bpm' }),
  G('tango', 'Habanera', 'Latin', '4/4', { K: 'x..xx.x.x..xx.x.', X: '....x.......x...' }, { note: 'The tango and habanera bass rhythm' }),
  G('rumbaflamenca', 'Rumba flamenca', 'Latin', '4/4', { L: '..x.x...x.x.x...', K: 'x.....x...x.....', X: '....x.......x...' }, { note: 'Palmas on two, three and four, with extra claps on the and of one and the and of three, around a rumba strum' }),
  // ── brazilian ──
  G('samba', 'Samba', 'Brazilian', '4/4', { K: 'x..xx..xx..xx..x', X: 'x.xx.x.x.xx.x.x.', Y: 'xoxoxoxoxoxoxoxo' }, { note: 'Felt in two, the surdo answering itself' }),
  G('bossa', 'Bossa nova', 'Brazilian', '4/4', { X: 'x..x..x...x..x..', K: 'x..xx..xx..xx..x', H: 'x.x.x.x.x.x.x.x.' }, { note: 'The bossa clave on the rim. 120–140 bpm, felt in two' }),
  G('baiao', 'Baião', 'Brazilian', '4/4', { K: 'x..x....x..x....', Q: 'xoxoxoxoxoxoxoxo', X: '....x.......x...' }, { note: 'The zabumba plays low on one and three, then again a sixteenth before two and four. From north-east Brazil' }),
  // ── caribbean ──
  G('onedrop', 'One drop', 'Caribbean', '4/4', { K: '........X.......', X: '........x.......', H: 'o.x.o.x.o.x.o.x.' }, { swing: 0.3, note: 'Kick and rim together on three, nothing on one. 70–85 bpm' }),
  G('rockers', 'Rockers', 'Caribbean', '4/4', { K: 'x...x...x...x...', X: '........x.......', H: 'x.x.x.x.x.x.x.x.' }, { note: 'The kick walks through all four beats. Catch the side stick on three and play clipped chords on the offbeats.' }),
  G('steppers', 'Steppers', 'Caribbean', '4/4', { K: 'x...x...x...x...', S: '........x.......', H: '..x...x...x...x.' }, { note: 'Play short upstrokes with the hat between the four kicks. Leave the snare on three exposed.' }),
  G('ska', 'Ska', 'Caribbean', '4/4', { K: 'x.......x.......', S: '....x.......x...', H: '..x...x...x...x.' }, { note: 'Fast, with the band on every off-beat' }),
  G('dembow', 'Dembow', 'Caribbean', '4/4', { K: 'x...x...x...x...', S: '...x..x....x..x.' }, { note: 'The reggaeton riddim. 90–100 bpm' }),
  G('soca', 'Soca', 'Caribbean', '4/4', { K: 'x...x...x...x...', S: '....x.......x...', B: '..x...x...x...x.', Y: 'xxxxxxxxxxxxxxxx' }, { note: 'Play the spaces between the kicks with the bell. Keep the shaker running in your head when you drop a chord.' }),
  G('bachata', 'Bachata derecho', 'Caribbean', '4/4', { T: 'X.o.o.o.X.o...o.', M: '............X...', Y: 'x.x.x.x.x.x.x.x.' }, { note: 'Bongos on all eight eighths, accents on one and three and the low drum on four; the güira scrapes evenly. 120–135 bpm' }),
  G('bachatamajao', 'Bachata majao', 'Caribbean', '4/4', { T: 'x...x...x.......', M: '............X...', Y: 'X...X...X...X...' }, { note: 'The chorus feel: everyone drops to the downbeats' }),
  // ── african ──
  G('afrobeat', 'Afrobeat', 'African', '4/4', { K: 'x.....x...x...x.', S: '....x..g.g..x...', H: 'x.xx.xx.x.xx.xx.', O: '.......x.......x' }, { swing: 0.24, swingUnit: 16, ext: { 'S:7': { c: 80 }, 'S:9': { c: 70 } }, note: 'In the spirit of Tony Allen: busy hats, loose ghost notes. 100–115 bpm' }),
  G('afrobeats', 'Afrobeats', 'African', '4/4', { K: 'x..x....x..x....', L: '....x.......x...', Y: 'x.xxx.xxx.xxx.xx' }, { note: 'Mute a low string and double the kick just before each clap. Answer high on the next offbeat.' }),
  G('highlife', 'Highlife', 'African', '4/4', { B: 'x.x.xx.x.x.xx.x.', K: 'x.......x.......', X: '....x.......x...' }, { note: 'Hold a steady bass on one and three. Sing the bell part before picking its accents on two high strings.' }),
  G('bembe', 'Six-eight bell', 'African', '12/8', { B: 'x.x.xx.x.x.x', K: 'x.....x.....', Y: 'xoxxoxxoxxox' }, { note: 'The standard bell pattern, seven strokes over twelve' }),
  // ── middle eastern ──
  G('maqsum', 'Maqsum', 'Middle Eastern', '4/4', { K: 'x.......x.......', X: '..x...x.....x...' }, { note: 'Dum tek – tek dum – tek' }),
  G('baladi', 'Baladi', 'Middle Eastern', '4/4', { K: 'x.x.....x.......', X: '......x.....x...' }, { note: 'Dum dum – tek dum – tek: maqsum with a doubled dum' }),
  G('saidi', 'Saidi', 'Middle Eastern', '4/4', { K: 'x.....x.x.......', X: '..x.........x...' }, { note: 'Dum tek – dum dum – tek: the stick-dance rhythm of Upper Egypt' }),
  G('ayyoub', 'Ayyoub', 'Middle Eastern', '4/4', { K: 'x...x...x...x...', X: '...o..x....o..x.' }, { note: 'A 2/4 rhythm played twice a bar: dum – – ka dum – tek –. Hypnotic in zār, fast for dance entrances' }),
  G('malfuf', 'Malfuf', 'Middle Eastern', '4/4', { K: 'x.......x.......', X: '...x..x....x..x.' }, { note: 'A fast 2/4 played twice a bar: dum – – tek – – tek –, a rolling three-three-two' }),
  // ── balkan & anatolian ──
  G('seven223', 'Ruchenitsa, 2 + 2 + 3', 'Balkan & Anatolian', '7/8', { K: 'x.......x.....', S: '....x.......x.', H: 'x.x.x.x.x.x.x.' }, { note: 'Bulgaria\'s seven: short, short, long' }),
  G('seven322', 'Chetvorno, 3 + 2 + 2', 'Balkan & Anatolian', '7/8', { K: 'x.....x.......', S: '..........x...', H: 'x.x.x.x.x.x.x.' }, { note: 'Long, short, short: Bulgarian chetvorno, Greek kalamatianos' }),
  G('nine', 'Karşılama, 2 + 2 + 2 + 3', 'Balkan & Anatolian', '9/8', { K: 'x...........x.....', S: '....x...x.......x.', H: 'x.x.x.x.x.x.x.x.x.' }, { note: 'The Turkish nine; in Bulgaria the same count is daichovo' }),
  G('kopanitsa', 'Kopanitsa, 2 + 2 + 3 + 2 + 2', 'Balkan & Anatolian', '11/8', { K: 'X.............x.......', S: '........x.........x...', H: 'X.o.X.o.X.o.o.X.o.X.o.' }, { note: 'Quick, quick, slow, quick, quick: the Bulgarian eleven' }),
  G('paidushko', 'Pajduško, 2 + 3', 'Balkan & Anatolian', '5/8', { K: 'X.........', S: '....x.....', H: 'X.o.X.o.o.' }, { note: 'Quick, slow: the Bulgarian "limping" five' }),
  // ── odd time ──
  G('five', 'Five, 3 + 2', 'Odd time', '5/4', { K: 'x.....x.....x.......', S: '........x.......x...', H: 'x.x.x.x.x.x.x.x.x.x.' }, { note: 'Count three beats and then two. The snare closes each group on beats three and five.' }),
  G('sevenfour', 'Seven, 4 + 3', 'Odd time', '7/4', { K: 'x.....x.........x.......x...', S: '........x...........x.......', H: 'x.x.x.x.x.x.x.x.x.x.x.x.x.x.' }, { note: 'Play a four-beat phrase, then a three-beat answer. The second group starts with the kick on five.' }),
  G('five8', 'Five-eight, 3 + 2', 'Odd time', '5/8', { K: 'x.........', S: '......x...', H: 'x.x.x.x.x.' }, { note: 'Long, short: the math-rock five' }),
  G('eleven', 'Eleven-eight, 3 + 3 + 3 + 2', 'Odd time', '11/8', { K: 'x...........x.........', S: '......x...........x...', H: 'x.x.x.x.x.x.x.x.x.x.x.' }, { note: 'Count three, three, three, two in eighths. Alternate low and high notes at each group start and let the last pair turn the bar.' }),
  // ── polyrhythm ──
  G('hemiola', 'Two against three', 'Polyrhythm', '6/8', { K: 'x.....x.....', B: 'x...x...x...', H: 'x.o.o.x.o.o.' }, { note: 'The kick walks in two, the bell in three: the hemiola at the heart of 6/8 music from West Africa to the Andes' }),
  G('dotted', 'Dotted eighths over four', 'Polyrhythm', '4/4', { K: 'x.......x.......', S: '....x.......x...', R: 'x..x..x..x..x..x' }, { note: 'The ride plays in threes against a backbeat in fours, and resets every bar' }),
  G('sevens', 'Sevens over four', 'Polyrhythm', '4/4', { K: { s: 'x.xx...', len: 7 }, S: '........X.......', H: 'x...x...x...x...' }, { note: 'A seven-sixteenth kick cell against a steady four, the polymetric chug of djent. It comes back round every seven bars' }),
  G('threeoverfour', 'Three over four', 'Polyrhythm', '4/4', { K: 'x.......x.......', S: '....x.......x...', R: { s: 'X...o...o...', len: 12 } }, { note: 'The ride\'s accent repeats every three beats, lands somewhere new each bar, and realigns every three bars' }),
];

// ── more grooves (drum machine v2, 28 Nov 2026) ──
// Variations players reach for within each genre, phrases longer than a bar (`bars`: every lane is that many
// bars long), counting for the odd metres (`groups`, which the Jam page sets as the track's grouping), and a
// Practice shelf of clicks and gap exercises. Same notation as above.
const rep = (s, n) => s.repeat(n);
const dots = (n) => '.'.repeat(n);
// eighths with each group's first accented: [3, 3, 2] -> 'X.x.x.X.x.x.X.x.'
const acc8 = (groups) => groups.map((n) => 'X.' + 'x.'.repeat(n - 1)).join('');
// a hit at each listed step of an n-step bar
const at = (n, steps, c = 'x') => { const a = Array(n).fill('.'); for (const s of steps) a[s] = c; return a.join(''); };

const RHYTHMS_MORE = [
  // ── rock ──
  G('rockcrash', 'Rock, crash on one', 'Rock', '4/4', { C: 'x...............', H: '..x.x.x.x.x.x.x.', S: '....x.......x...', K: 'x.......x.x.....' }, { note: 'The crash marks every downbeat: a chorus that keeps announcing itself' }),
  G('rockphrase', 'Rock, four bars with a fill', 'Rock', '4/4', { C: 'x...............' + dots(48), H: '..x.x.x.x.x.x.x.' + rep('x.x.x.x.x.x.x.x.', 2) + 'x.x.x.x.x.x.....', S: rep('....x.......x...', 3) + '....x.......xx..', T: dots(48) + '..............x.', F: dots(48) + '...............x', K: rep('x.......x.x.....', 3) + 'x.......x.......' }, { bars: 4, note: 'Three bars of time, then two snares and two toms down into the crash' }),
  G('rockpush', 'Rock, kick push', 'Rock', '4/4', { H: rep('x.x.x.x.x.x.x.x.', 2), S: rep('....x.......x...', 2), K: 'x.......x.x.....' + 'x.......x.x...x.' }, { bars: 2, note: 'The second bar pushes the kick into the next on the "and" of four' }),
  G('bigchorus', 'Big chorus, crash eighths', 'Rock', '4/4', { C: 'x.x.x.x.x.x.x.x.', S: '....X.......X...', K: 'x.....x.x.x.....' }, { note: 'Riding the crash instead of the hat: the wall-of-sound chorus' }),
  G('stomp', 'Stomp, stomp, clap', 'Rock', '4/4', { L: '....X.......X...', K: 'x.x.....x.x.....' }, { note: 'Two stomps and a clap: the stadium chant' }),
  G('surf', 'Surf toms', 'Rock', '4/4', { S: '....X.......X...', F: 'xoxoxoxoxoxoxoxo', K: 'x.......x.......' }, { note: 'Rolling floor-tom sixteenths under the backbeat' }),
  G('rockhalf2', 'Half-time, two bars', 'Rock', '4/4', { O: dots(16) + '..............x.', H: 'x.x.x.x.x.x.x.x.' + 'x.x.x.x.x.x.x...', S: rep('........X.......', 2), K: 'x.........x.....' + 'x.....x...x.....' }, { bars: 2, note: 'Snare on three, the open hat lifting the turn' }),
  // ── pop ──
  G('disco', 'Disco', 'Pop', '4/4', { O: '..x...x...x...x.', H: 'x...x...x...x...', S: '....x.......x...', K: 'x...x...x...x...' }, { note: 'Open hats on every off-beat. 110–125 bpm' }),
  G('doowop', 'Doo-wop triplets', 'Pop', '12/8', { R: 'XxxXxxXxxXxx', S: '...x.....x..', K: 'x.....x.....' }, { note: 'The fifties ballad: triplets on the ride, backbeat on two and four. 50–70 bpm' }),
  G('popballadfill', 'Ballad, two bars with a fill', 'Pop', '4/4', { H: 'x.x.x.x.x.x.x.x.' + 'x.x.x.x.x.x.....', X: '....x.......x...' + '....x...........', S: dots(16) + '............x.xx', K: rep('x.........x.....', 2) }, { bars: 2, note: 'Side-stick verse; the second bar ends on a little snare fill' }),
  G('clappop', 'Clap pop', 'Pop', '4/4', { H: rep('x.x.x.x.x.x.x.x.', 2), L: rep('....x.......x...', 2), K: 'x..x..x...x.....' + 'x..x..x...x...x.' }, { bars: 2, note: 'A three-three-two kick under claps' }),
  // ── metal & punk ──
  G('revgallop', 'Reverse gallop', 'Metal & Punk', '4/4', { R: 'x...x...x...x...', S: '....X.......X...', K: 'xxx.xxx.xxx.xxx.' }, { note: 'Two sixteenths, then an eighth: the gallop turned around' }),
  G('altgallop', 'Alternating gallops', 'Metal & Punk', '4/4', { R: rep('x...x...x...x...', 2), S: rep('....X.......X...', 2), K: 'x.xxx.xxx.xxx.xx' + 'xxx.xxx.xxx.xxx.' }, { bars: 2, note: 'A bar of forward gallop, a bar reversed' }),
  G('dkmissing', 'Double kick, missing downbeats', 'Metal & Punk', '4/4', { C: dots(16) + 'x...x...x...x...', R: 'x...x...x...x...' + dots(16), S: rep('....X.......X...', 2), K: 'xxxxxxxxxxxxxxxx' + '.xxx.xxx.xxx.xxx' }, { bars: 2, note: 'Sixteenths on the kicks, then a bar that leaves every downbeat to the crash and snare' }),
  G('movingsnare', 'Moving snare, four-bar return', 'Metal & Punk', '4/4', { R: rep('x...x...x...x...', 4), S: '....X.......X...' + '.....X.......X..' + '......X.......X.' + '....X.......X.X.', K: rep('x.x.x.x.x.x.x.x.', 4) }, { bars: 4, note: 'The backbeat slides a sixteenth later each bar and snaps home on the fourth. Count through it' }),
  G('dktriplets', 'Double kick, triplets', 'Metal & Punk', '12/8', { R: 'x..x..x..x..', S: '...X.....X..', K: 'xxxxxxxxxxxx' }, { note: 'Triplet double kick under a heavy two and four' }),
  G('hammerblast', 'Hammer blast', 'Metal & Punk', '4/4', { C: 'x.x.x.x.x.x.x.x.', S: 'x.x.x.x.x.x.x.x.', K: 'x.x.x.x.x.x.x.x.' }, { note: 'Kick, snare and cymbal together on every eighth' }),
  G('bombblast', 'Bomb blast', 'Metal & Punk', '4/4', { C: 'x...x...x...x...', S: 'x.x.x.x.x.x.x.x.', K: 'xxxxxxxxxxxxxxxx' }, { note: 'Sixteenth kicks under an eighth-note snare' }),
  G('breakdown', 'Breakdown', 'Metal & Punk', '4/4', { C: 'x...x...x...x...', S: '........X.......', K: 'x..x..x...x..x..' }, { note: 'Half-time snare on three, the kick locking to the riff. Slow it right down' }),
  G('doom', 'Doom', 'Metal & Punk', '4/4', { C: 'x.......x.......', S: '........X.......', K: 'x.......x.x.....' }, { note: 'Half-time and heavy. 60–75 bpm' }),
  G('groovemetal', 'Groove metal bounce', 'Metal & Punk', '4/4', { C: 'x...x...x...x...', S: '....X.......X...', K: 'x..x..x.x..x..x.' }, { note: 'Follow the three kick attacks in each half bar. Let the cymbal mark the steady quarters while your picking hand plays the gaps.' }),
  G('poppunk', 'Pop punk', 'Metal & Punk', '4/4', { O: 'x.x.x.x.x.x.x.x.', S: '....X.......X...', K: 'x.x...x.x.x...x.' }, { note: 'Washy open hats and a busy kick. 160–200 bpm' }),
  G('thrash', 'Thrash', 'Metal & Punk', '4/4', { C: 'x...x...x...x...', S: '..X...X...X...X.', K: 'x.x.x.x.x.x.x.x.' }, { note: 'Kick eighths, snare on every off-beat: the skank beat with the double bass' }),
  // ── funk & soul ──
  G('ghostfunk', 'Ghost-note funk', 'Funk & Soul', '4/4', { O: '.......x.....x..', H: 'xxxxxxx.xxxxx.xx', S: '....X..g.g.gX..g', K: 'x.x...x...x..x..' }, { note: 'A sixteenth hat that opens twice a bar, ghost notes all round the backbeat' }),
  G('nolafunk', 'New Orleans funk', 'Funk & Soul', '4/4', { H: 'x.x.x.x.x.x.x.x.', S: '....X..g..g.X...', K: 'x..x..x...x..x..' }, { swing: 0.24, swingUnit: 16, note: 'Funk with a little second-line lilt' }),
  G('discofunk', 'Disco funk', 'Funk & Soul', '4/4', { O: '..x...x...x...x.', H: 'xx.xxx.xxx.xxx.x', S: '....X.......X...', K: 'x...x...x...x...' }, { note: 'Sixteenth hats that open on every off-beat' }),
  G('stax', 'Memphis soul', 'Funk & Soul', '4/4', { H: 'x.x.x.x.x.x.x.x.', Q: '....x.......x...', S: '....X.......X...', K: 'x.....x.x.......' }, { note: 'Tambourine with the backbeat, the Stax way' }),
  G('funk2', 'Two-bar funk', 'Funk & Soul', '4/4', { H: rep('xoxoxoxoxoxoxoxo', 2), S: '....X..g.g..X..g' + '.g..X..g.g..X...', K: 'x..x..x...x.....' + 'x.x...x...x..x.x' }, { bars: 2, note: 'Question and answer over two bars' }),
  G('fatback', 'Fatback', 'Funk & Soul', '4/4', { H: 'XoxoXoxoXoxoXoxo', S: '....X.......X...', K: 'x.x...x.x.....x.' }, { note: 'Sixteenth hats leaning on each beat' }),
  G('neosoul', 'Neo-soul pocket', 'Funk & Soul', '4/4', { H: 'x.x.x.x.x.x.x.x.', S: '....X.......X...', K: 'x......x.x....x.' }, { swing: 0.48, swingUnit: 16, ext: { 'S:4': { n: 12 }, 'S:12': { n: 12 }, 'K:7': { n: -8 } }, note: 'The snare behind the beat, the kick a touch early: the drunk pocket' }),
  // ── hip-hop & r&b ──
  G('boombap2', 'Boom bap, two bars', 'Hip-hop & R&B', '4/4', { H: rep('x.x.x.x.x.x.x.x.', 2), S: '....X.......X...' + '....X.......X..g', K: 'x......x..x.....' + 'x.x....x..x..x..' }, { bars: 2, swing: 0.48, swingUnit: 16, ext: { 'S:31': { c: 60 } }, note: 'The second bar answers with a busier kick' }),
  G('gfunk', 'G-funk', 'Hip-hop & R&B', '4/4', { H: 'x.x.x.x.x.x.x.x.', L: '....x.......x...', K: 'x......x..x.....' }, { swing: 0.36, swingUnit: 16, note: 'Laid back and bouncing. 85–95 bpm' }),
  G('trap3', 'Trap, triplet rolls', 'Hip-hop & R&B', '4/4', { H: 'x.x.x.x.x.x.x.x.', S: '........X.......', K: 'x.....x...x.....' }, { ext: { 'H:4': { r: 3 }, 'H:12': { r: 3 }, 'H:14': { r: 2 } }, note: 'Hats that roll in threes. 135–145 bpm' }),
  G('dilla', 'Drunk swing', 'Hip-hop & R&B', '4/4', { H: 'x.x.x.x.x.x.x.x.', S: '....X.......X...', K: 'x.....x..x..x...' }, { swing: 0.6, swingUnit: 16, ext: { 'K:6': { n: -12 }, 'S:12': { n: 10 } }, note: 'In the spirit of J Dilla: kick early, snare late, sixteenths swung hard' }),
  G('rnb90', 'Nineties R&B', 'Hip-hop & R&B', '4/4', { H: 'x.x.x.x.x.x.x.x.', L: '....x.......x...', S: '....X.......X...', K: 'x..x....x.x.....' }, { swing: 0.36, swingUnit: 16, note: 'Catch the late sixteenth before two. Answer with the kick on the and of three while the clap stays steady.' }),
  // ── electronic ──
  G('deephouse', 'Deep house', 'Electronic', '4/4', { O: '..x...x...x...x.', H: 'xo.oxo.oxo.oxo.o', L: '....x.......x...', K: 'x...x...x...x...' }, { swing: 0.24, swingUnit: 16, note: 'Swung sixteenths, open hats on the off-beats. 118–124 bpm' }),
  G('minimaltechno', 'Minimal techno', 'Electronic', '4/4', { O: '..x...x...x...x.', X: '...x..x....x..x.', K: 'x...x...x...x...' }, { note: 'Kick, rim and an off-beat hat, nothing else. 124–130 bpm' }),
  G('triphop', 'Trip-hop', 'Electronic', '4/4', { H: 'x.x.x.x.x.x.x.x.', S: '....X.......X...', K: 'x......x.x......' }, { swing: 0.36, note: 'Slow, heavy and dusty. 80–95 bpm' }),
  G('synthpop', 'Eighties synth-pop', 'Electronic', '4/4', { H: 'xoxoxoxoxoxoxoxo', L: '............x...', S: '....X.......X...', K: 'x.....x.x.......' }, { note: 'Tap the eighths and let the lighter sixteenths pass between them. Notice how the clap singles out beat four.' }),
  G('jungle', 'Chopped break', 'Electronic', '4/4', { H: rep('x.x.x.x.x.x.x.x.', 2), S: '....X..x.x..X..x' + '.x..X..x.x....X.', K: 'x.x.......xx....' + '..xx......x.....' }, { bars: 2, note: 'A two-bar break, chopped the jungle way. 165–175 bpm' }),
  G('liquid', 'Liquid drum & bass', 'Electronic', '4/4', { R: 'x.x.x.x.x.x.x.x.', Y: 'xoxoxoxoxoxoxoxo', S: '....X..g....X...', K: 'x.........x.....' }, { note: 'Ride and shaker over the two-step. 170–176 bpm' }),
  G('afrohouse', 'Afro house', 'Electronic', '4/4', { O: '..x...x...x...x.', Y: 'xoxoxoxoxoxoxoxo', L: '....x.......x...', M: '...x..x....x..x.', K: 'x...x...x...x...' }, { note: 'Congas and shakers over four on the floor. 120–124 bpm' }),
  // ── jazz ──
  G('twofeel', 'Two-feel', 'Jazz', '4/4', { R: 'x...x.x.x...x.x.', P: '....x.......x...', K: 'o.......o.......' }, { swing: 1, note: 'The bass in half notes, the ride swinging over it' }),
  G('fastswing', 'Up-tempo swing', 'Jazz', '4/4', { R: 'x...x...x...x...', P: '....x.......x...', S: '..........g.....' }, { swing: 1, ext: { 'S:10': { c: 40 } }, note: 'Quarter-note ride for tempos past 240' }),
  G('brushswing', 'Brush swing', 'Jazz', '4/4', { Z: 'x...x.x.x...x.x.', P: '....x.......x...', K: 'o...o...o...o...' }, { swing: 1, note: 'Brushes on the snare, swinging like a ride' }),
  G('afrocuban', 'Afro-Cuban six-eight', 'Jazz', '12/8', { B: 'x.x.xx.x.x.x', P: '...x.....x..', K: 'x.....x.....' }, { note: 'The six-eight bell under jazz, as in the Afro-Cuban big bands' }),
  G('jazzwaltzbrush', 'Jazz waltz, brushes', 'Jazz', '3/4', { Z: 'x...x.x.x...', P: '....x...x...', K: 'o...........' }, { swing: 1, note: 'Play a soft chord on one and answer on the swung and of two. Listen for the pedal hat under the brush.' }),
  G('kansascity', 'Kansas City four', 'Jazz', '4/4', { R: 'x...x...x...x...', P: '....x.......x...', K: 'o...o...o...o...' }, { swing: 1, note: 'Four on the floor, feathered: the Basie band’s pulse' }),
  // ── blues ──
  G('doubleshuffle', 'Double shuffle', 'Blues', '4/4', { H: 'x.x.x.x.x.x.x.x.', S: 'o.o.X.o.o.o.X.o.', K: 'x...x...x...x...' }, { swing: 1, note: 'Snare and hat both shuffling, the backbeat cracking through' }),
  G('jumpblues', 'Jump blues', 'Blues', '4/4', { R: 'x...x.x.x...x.x.', S: '....X.......X...', K: 'x...x...x...x...' }, { swing: 1, note: 'Walk with the four kicks. Add a short chord to the swung offbeat after two, then answer after four.' }),
  G('straight8blues', 'Straight-eight blues', 'Blues', '4/4', { H: 'x.x.x.x.x.x.x.x.', S: '....X.......X...', K: 'x.......x.x.....' }, { note: 'Rock-and-roll eighths under a twelve-bar' }),
  G('boogie', 'Boogie', 'Blues', '4/4', { H: 'x.x.x.x.x.x.x.x.', S: '....x.......x...', K: 'x...x...x...x...' }, { swing: 1, note: 'A kick on every beat under the shuffle' }),
  G('slowblues2', 'Slow blues, with a pickup', 'Blues', '12/8', { R: 'xxxxxxxxxxxx' + 'xxxxxxxxx...', S: '...X.....X..' + '...X.....Xx.', F: dots(12) + '...........x', K: rep('x.....x..x..', 2) }, { bars: 2, note: 'Every second bar ends with a snare and floor-tom pickup into the next' }),
  // ── country & folk ──
  G('polka', 'Polka', 'Country & Folk', '2/4', { S: '..x...x.', K: 'x...x...' }, { note: 'Oom-pah: kick on the beat, snare on the off-beat. Fast' }),
  G('countryshuffle', 'Country shuffle, brushes', 'Country & Folk', '4/4', { Z: 'x.x.x.x.x.x.x.x.', S: '....x.......x...', K: 'x.......x.......' }, { swing: 1, note: 'Alternate a low root and fifth with the kick. Keep the strum light enough to hear the shuffled brushes.' }),
  G('folkstomp', 'Folk stomp', 'Country & Folk', '4/4', { Q: 'x.x.x.x.x.x.x.x.', L: '....x.......x...', K: 'x...x...x...x...' }, { note: 'Kick drum and tambourine, everyone clapping on two and four' }),
  G('reel', 'Reel', 'Country & Folk', '4/4', { M: 'X.x.x.x.X.x.x.x.', K: 'x.......x.......' }, { note: 'Bodhrán-style eighths felt in two, for reels and hornpipes' }),
  G('slipjig', 'Slip jig, 3 + 3 + 3', 'Country & Folk', '9/8', { M: 'X.o.o.x.o.o.x.o.o.', K: 'x.....x.....x.....' }, { groups: [3, 3, 3], note: 'Three groups of three: the slip jig’s lilt' }),
  G('waltzbrush', 'Waltz, brushes', 'Country & Folk', '3/4', { Z: 'x...x...x...', X: '....o...o...', K: 'x...........' }, { note: 'Oom-pah-pah, softly' }),
  G('americana', 'Floor-tom Americana', 'Country & Folk', '4/4', { F: 'x...x...x...x...', X: '....x.......x...', K: 'x.......x.......' }, { note: 'Floor tom on the beat under a cross-stick backbeat' }),
  // ── latin ──
  G('chacha', 'Cha-cha-chá', 'Latin', '4/4', { B: 'x...x...x...x...', X: '....x.......x...', M: '............x.x.', K: 'x.......x.......' }, { note: 'The "cha-cha" on four-and, landing on one. 110–125 bpm' }),
  G('tresillo', 'Tresillo, 3 + 3 + 2', 'Latin', '4/4', { H: 'x.x.x.x.x.x.x.x.', X: '....x.......x...', K: 'x..x..x.x..x..x.' }, { note: 'The Cuban three-three-two under half the world’s pop' }),
  G('latinrock', 'Latin rock', 'Latin', '4/4', { B: 'x.x.x.x.x.x.x.x.', S: '....X.......X...', M: '......x.......xx', K: 'x..x..x...x..x..' }, { note: 'Cowbell eighths and congas, Santana-style' }),
  G('tangomarcato', 'Tango marcato', 'Latin', '4/4', { X: '....x.......x...', K: 'X...x...X...x...' }, { note: 'Four heavy beats, the first and third heaviest' }),
  G('clave23', 'Son clave 2–3', 'Latin', '4/4', { H: 'o.o.o.o.o.o.o.o.', X: '..x.x...x..x..x.', K: '...x.......x....' }, { note: 'The clave turned around: the two side first' }),
  // ── brazilian ──
  G('bossabrush', 'Bossa nova, brushes', 'Brazilian', '4/4', { Z: 'xoxoxoxoxoxoxoxo', X: 'x..x..x...x..x..', K: 'x..xx..xx..xx..x' }, { note: 'Brushes swirling under the rim clave' }),
  G('frevo', 'Frevo', 'Brazilian', '4/4', { S: 'XoxoxoxoXoxoxoxo', K: 'x.......x.......' }, { note: 'Recife’s carnival march: snare sixteenths at full tilt. 150 bpm and up' }),
  // ── caribbean ──
  G('onedrop2', 'One drop, two bars with a fill', 'Caribbean', '4/4', { H: rep('o.x.o.x.o.x.o.x.', 2), X: rep('........x.......', 2), S: dots(16) + '............xx.x', K: rep('........X.......', 2) }, { bars: 2, swing: 0.3, note: 'The second bar turns round with a little snare fill' }),
  G('ska2', 'Ska, two bars with a pickup', 'Caribbean', '4/4', { H: rep('..x...x...x...x.', 2), S: '....x.......x...' + '....x.......x.xx', K: rep('x.......x.......', 2) }, { bars: 2, note: 'Off-beat hats and a snare pickup into the top' }),
  // ── african ──
  G('amapiano', 'Amapiano', 'African', '4/4', { Y: 'xoxoxoxoxoxoxoxo', L: '....x.......x...', K: 'x...x...x...x...' }, { swing: 0.3, swingUnit: 16, note: 'Johannesburg’s slow house: shakers and claps, with room for the log drum. 110–115 bpm' }),
  G('afrobeat2', 'Afrobeat, two bars', 'African', '4/4', { O: rep('.......x.......x', 2), H: rep('x.xx.xx.x.xx.xx.', 2), S: '....x..g.g..x...' + '..g.x..g.g..x..g', K: 'x.....x...x...x.' + 'x..x..x...x.....' }, { bars: 2, swing: 0.24, swingUnit: 16, note: 'Two bars that answer each other, Lagos-style' }),
  // ── middle eastern ──
  G('samai', 'Samai thaqil, 3 + 2 + 2 + 3', 'Middle Eastern', '10/8', { X: at(20, [6, 14]), K: at(20, [0, 10, 12]) }, { groups: [3, 2, 2, 3], note: 'The ten-beat rhythm of Ottoman and Arab classical music: dum – – tek – dum dum tek – –' }),
  // ── balkan & anatolian ──
  G('buchimish', 'Buchimish, 2 + 2 + 2 + 2 + 3 + 2 + 2', 'Balkan & Anatolian', '15/8', { H: acc8([2, 2, 2, 2, 3, 2, 2]), S: at(30, [4, 12, 22, 26]), K: at(30, [0, 8, 16]) }, { groups: [2, 2, 2, 2, 3, 2, 2], note: 'A Bulgarian fifteen: four quick, one slow, two quick' }),
  G('krivo', 'Krivo sadovsko, 2 + 2 + 2 + 3 + 2 + 2', 'Balkan & Anatolian', '13/8', { H: acc8([2, 2, 2, 3, 2, 2]), S: at(26, [4, 8, 18, 22]), K: at(26, [0, 12]) }, { groups: [2, 2, 2, 3, 2, 2], note: 'The "crooked" thirteen, with its one long step in the middle' }),
  // ── odd time ──
  G('threethreetwo', 'Eight-eight, 3 + 3 + 2', 'Odd time', '8/8', { H: acc8([3, 3, 2]), S: at(16, [12]), K: at(16, [0, 6]) }, { groups: [3, 3, 2], note: 'Long, long, short: the 3+3+2 of Balkan music and prog rock' }),
  G('teneight', 'Ten-eight, 3 + 3 + 2 + 2', 'Odd time', '10/8', { H: acc8([3, 3, 2, 2]), S: at(20, [12, 16]), K: at(20, [0, 6]) }, { groups: [3, 3, 2, 2], note: 'Count two groups of three, then two groups of two. The kick leads the long groups and the snare leads the short ones.' }),
  G('thirteen', 'Thirteen-eight, 3 + 3 + 3 + 2 + 2', 'Odd time', '13/8', { H: acc8([3, 3, 3, 2, 2]), S: at(26, [18, 22]), K: at(26, [0, 6, 12]) }, { groups: [3, 3, 3, 2, 2], note: 'Play three long groups with the kick and two short ones with the snare. Keep each eighth the same length through the change.' }),
  G('fifteen', 'Fifteen-eight, 4 + 4 + 4 + 3', 'Odd time', '15/8', { H: acc8([4, 4, 4, 3]), S: at(30, [8, 24]), K: at(30, [0, 16]) }, { groups: [4, 4, 4, 3], note: 'Three bars of four eighths and one of three, as one long bar' }),
  G('five23', 'Five, 2 + 3', 'Odd time', '5/4', { H: 'x.x.x.x.x.x.x.x.x.x.', S: at(20, [4, 16]), K: at(20, [0, 8, 10]) }, { groups: [2, 3], note: 'Count two beats and then three. The second kick starts the long group on three, with a pickup on the and.' }),
  G('seven223q', 'Seven-four, 2 + 2 + 3', 'Odd time', '7/4', { H: rep('x.', 14), S: at(28, [4, 12, 24]), K: at(28, [0, 8, 16, 18]) }, { groups: [2, 2, 3], note: 'Count two, two, three. Play low notes on one, three and five. The snare closes each group.' }),
  G('sixfour', 'Six-four, 3 + 3', 'Odd time', '6/4', { H: rep('x.', 12), S: at(24, [8, 20]), K: at(24, [0, 12, 14]) }, { groups: [3, 3], note: 'Two bars of three-four felt as one long bar' }),
  G('five8b', 'Five-eight, 2 + 3', 'Odd time', '5/8', { H: 'X.x.X.x.x.', S: at(10, [4]), K: at(10, [0]) }, { groups: [2, 3], note: 'Short, long' }),
  // ── polyrhythm ──
  G('fourthree', 'Four against three', 'Polyrhythm', '3/4', { R: 'x..x..x..x..', K: 'x...x...x...' }, { note: 'The ride splits the bar in four, the kick in three' }),
  G('fives', 'Fives over four', 'Polyrhythm', '4/4', { H: 'x...x...x...x...', S: '........X.......', K: { s: 'x.xx.', len: 5 } }, { note: 'A five-sixteenth kick cell against a steady four; it realigns every five bars' }),
  G('threetwo', 'Three over two', 'Polyrhythm', '12/8', { B: 'x.x.x.x.x.x.', K: 'x..x..x..x..' }, { note: 'Six against four: the bell in twos, the kick in threes' }),
  G('threesfives', 'Threes and fives', 'Polyrhythm', '4/4', { H: { s: 'x..', len: 3 }, S: '....X.......X...', K: { s: 'x....', len: 5 } }, { note: 'Hat in threes, kick in fives, the backbeat holding it together' }),
  // ── practice ──
  G('pulse4', 'Quarter-note pulse', 'Practice', '4/4', { X: 'X...x...x...x...' }, { note: 'A rim on every beat, the first a little louder' }),
  G('twoandfour', 'Two and four', 'Practice', '4/4', { L: '....x.......x...' }, { note: 'Claps on the backbeat only: you find the one' }),
  G('pulse8', 'Eighth-note pulse', 'Practice', '4/4', { H: 'X.x.x.x.x.x.x.x.' }, { note: 'Play the numbered beats, then switch to the ands without changing tempo. Find one again by the accent.' }),
  G('pulse16', 'Sixteenth-note pulse', 'Practice', '4/4', { H: 'Xoooxoooxoooxooo' }, { note: 'Count one e and a. Mute the string and pick four even strokes, making only the first one loud.' }),
  G('pulse3', 'Triplet pulse', 'Practice', '12/8', { H: 'Xooxooxooxoo' }, { note: 'Fit three even notes into each pulse. Drop the middle note of each group to hear a shuffle.' }),
  G('offbeats', 'Off-beats only', 'Practice', '4/4', { H: '..x...x...x...x.' }, { note: 'Nothing on the beat: you supply it' }),
  G('downbeat', 'One per bar', 'Practice', '4/4', { K: 'X...............' }, { note: 'Only the one: the hardest metronome there is' }),
  G('gap22', 'Gap click: two on, two off', 'Practice', '4/4', { X: rep('X...x...x...x...', 2) + dots(32) }, { bars: 4, note: 'Two bars of click, two of silence. Keep time through the gap' }),
  G('gap31', 'Gap click: three on, one off', 'Practice', '4/4', { X: rep('X...x...x...x...', 3) + dots(16) }, { bars: 4, note: 'Count through the silent fourth bar. Land on the next accent and check whether your last beat rushed or dragged.' }),
  G('gap13', 'Gap click: one on, three off', 'Practice', '4/4', { X: 'X...x...x...x...' + dots(48) }, { bars: 4, note: 'One bar to set the time, three to hold it' }),
  // ── heavy library v1 (1 Dec 2026) ──
  G('dbeat2', 'D-beat, fast count', 'Metal & Punk', '4/4', { O: 'x.x.x.x.x.x.x.x.', S: '....X.......X...', K: 'x.....x...x.....' }, { note: 'Kick on one, the and of two and the and of three. 180–220 bpm' }),
  G('hctwostep', 'Hardcore two-step', 'Metal & Punk', '4/4', { R: 'x.x.x.x.x.x.x.x.', S: '....X.......X...', K: 'x.......x.x.....' }, { note: 'Kick, snare, two kicks, snare. 160–190 bpm' }),
  G('punkfloor', 'Floor-tom punk', 'Metal & Punk', '4/4', { F: 'x.x.x.x.x.x.x.x.', S: '....X.......X...', K: 'x.......x.x.....' }, { note: 'Eighths on the floor tom instead of the hats: the verse before the chorus opens up' }),
  G('bellgallop', 'Classic metal, ride bell', 'Metal & Punk', '4/4', { B: 'x...x...x...x...', S: '....X.......X...', K: 'x.....x.x.....x.' }, { note: 'Quarter notes on the bell and a plain backbeat while the guitars gallop' }),
  G('metalshuffle', 'Metal shuffle', 'Metal & Punk', '12/8', { R: 'x..x..x..x..', S: '...X.....X..', K: 'x.xx.xx.xx.x' }, { note: 'The gallop in triplets: long, short, long, short on the kick' }),
  G('blasthalf', 'Blast into half-time', 'Metal & Punk', '4/4', { R: 'x.x.x.x.x.x.x.x.' + dots(16), C: dots(16) + 'x...x...x...x...', S: '.x.x.x.x.x.x.x.x' + '........X.......', K: 'x.x.x.x.x.x.x.x.' + 'x.xx......x.....' }, { bars: 2, note: 'A bar of blast beat, a bar at half speed. The contrast is the point' }),
  G('doomtoms', 'Tribal doom', 'Metal & Punk', '4/4', { F: 'x..x..x...x.x...', S: '........X.......', K: 'x.......x.......' }, { note: 'The floor tom carries the riff under a half-time snare. 60–80 bpm' }),
  G('stonerswing', 'Stoner swing', 'Metal & Punk', '4/4', { R: 'x.x.x.x.x.x.x.x.', S: '....X.......X...', K: 'x..x..x...x.x...' }, { swing: 0.16, swingUnit: 16, note: 'A fuzz-rock groove with the sixteenths leaning back. 90–110 bpm' }),
  G('djent3334', 'Djent 3+3+3+3+4', 'Metal & Punk', '4/4', { C: 'x...x...x...x...', S: '........X.......', K: 'x..x..x..x..x...' }, { note: 'A kick every three sixteenths, squared off at the end of the bar, under half-time hands' }),
  G('breakdownstops', 'Breakdown with stops', 'Metal & Punk', '4/4', { C: 'x.......x.......' + 'x.......x...x...', S: rep('........X.......', 2), K: 'x..x..x.....x.x.' + 'x..x..x.........' }, { bars: 2, note: 'The second bar leaves a hole where the riff stops dead' }),
  G('fivesoverfour', 'Fives over four', 'Polyrhythm', '4/4', { C: 'x...x...x...x...', S: '........X.......', K: { s: 'x.x..', len: 5 } }, { note: 'A five-sixteenth kick cell under a half-time four. They line up again after five bars' }),
  G('nine2223', 'Nine-eight, 2+2+2+3', 'Odd time', '9/8', { H: 'x.x.x.x.x.x.x.x.x.', S: '....X.......X.....', K: 'x.......x.....x...' }, { groups: [2, 2, 2, 3], note: 'Four beats, the last one stretched by an eighth' }),
];
RHYTHMS.push(...RHYTHMS_MORE);
// the counting the names of the first edition's odd-time grooves give, so choosing one sets it on the track
for (const [id, g] of Object.entries({ seven223: [2, 2, 3], seven322: [3, 2, 2], nine: [2, 2, 2, 3], kopanitsa: [2, 2, 3, 2, 2], paidushko: [2, 3], five: [3, 2], sevenfour: [4, 3], five8: [3, 2], eleven: [3, 3, 3, 2], takefive: [3, 2] })) {
  const r = RHYTHMS.find((x) => x.id === id);
  if (r && !r.groups) r.groups = g;
}
if (!RHYTHM_GENRES.includes('Practice')) RHYTHM_GENRES.push('Practice');

const rhythmById = (id) => RHYTHMS.find((r) => r.id === id) || null;

return { RHYTHM_GENRES, RHYTHMS, rhythmById };
})();
__mods["rhythm"] = (() => {
// app audit v2: the drum machine itself (mountRhythm) is rhythm.js, loaded when Jam's Drums tab opens
// (IntervalBand.loadRhythm); what the Band sheet draws without it (kit names, notes and icons) stays here.
// the kit chooser (Jam › Build › Band): each kit drawn on one 56 x 40 grid in a 1.75 stroke, and described by its sound
const KIT_ABOUT = { punch: 'Deep kick, warm snare, short decay', metal: 'Close and hard, two kick drums: built for speed', drs: 'Balanced, close and clear', rock: 'Big, with the room ringing', tight: 'Dry and punchy', vintage: 'Warm and woolly, seventies', jazz: 'Brushes: soft and swishy',
  virtuosity: 'Natural and detailed, every stroke its own', lofi: 'One old mic over the kit: dusty and boxy',
  e808: 'Booming kick, snappy snare, cowbell', e909: 'Punchy kick and clap, bright hats', e80s: 'Gated snare and falling toms', rbox: 'Small and woody, the first boxes', chip: 'A game console’s noise channel' };
const KIT_NAME = { punch: 'Punch', metal: 'Metal', drs: 'Studio', rock: 'Rock room', tight: 'Tight', vintage: 'Vintage', jazz: 'Brush', virtuosity: 'Virtuosity', lofi: 'Lo-fi', e808: '808', e909: '909', e80s: '80s machine', rbox: 'Rhythm box', chip: '8-bit' };
function kitIcon(id) {
  // one front view on a 56 x 40 grid: hi-hat left, snare, kick, rack tom, cymbal right; each kit changes what tells
  const hat = '<path d="M2 10h10M3 7h8M7 10v27"/>';
  const snare = (y = 22) => `<path d="M9 ${y}h12v4.5H9zM15 ${y + 4.5}V37"/>`;
  const kick = (r = 9, cx = 31) => `<circle cx="${cx}" cy="${37.5 - r}" r="${r}"/>`;
  const tom = (x = 26, w = 10, y = 11) => `<path d="M${x} ${y}h${w}v5.5h-${w}z"/>`;
  const cym = (w = 12, y = 6, x = 48) => `<path d="M${x - w / 2} ${y + 2}q${w / 2}-4.4 ${w} 0M${x} ${y - .2}V38"/>`;
  const art = {
    drs: hat + snare() + kick() + tom() + cym(),
    punch: hat + snare(21) + kick(11) + tom(26, 11, 9) + cym(11),
    rock: hat + snare() + kick(10.5) + tom(22, 8.5, 9) + tom(32, 8.5, 9) + cym(14, 4, 47),
    tight: hat + snare(24) + kick(7, 31) + '<circle class="t" cx="31" cy="31.5" r="2.6"/>' + cym(9, 9),
    // two kick drums side by side
    metal: hat + snare(24) + kick(7.5, 28) + kick(7.5, 43) + tom(30.5, 10, 12) + cym(8, 4, 50),
    vintage: hat + snare() + kick(9.5) + '<path class="t" d="M21.6 29h18.8"/>' + tom(26, 10, 10) + cym(11, 6),
    // a wide kit (two cymbals, a tom either side) and a single old microphone in front of a small kit
    virtuosity: hat + snare() + kick(10) + tom(22, 8.5, 10) + tom(32, 8.5, 10) + cym(12, 5) + cym(9, 9, 42),
    lofi: hat + snare() + kick(8.5) + tom(26, 10, 11) + '<circle class="t" cx="46" cy="20" r="3"/><path class="t" d="M46 23v15"/>',
    jazz: snare(23) + kick(7.5, 31) + cym(14, 5, 47) + '<path d="M12 21L5.5 11.5M18 21l6.5-9.5"/><path class="t" d="M5.5 11.5L2.6 8M5.5 11.5L4.4 7M5.5 11.5L6.6 7.2M24.5 11.5l-1.1-4.5M24.5 11.5l1.1-4.3M24.5 11.5l2.9-3.5"/>',
    // the machines: a box each, told apart by what is on its panel
    e808: '<rect x="4" y="9" width="48" height="27" rx="3.5"/><path d="M10 23h7v7h-7zM19.7 23h7v7h-7zM29.4 23h7v7h-7zM39 23h7v7h-7z"/><circle class="f" cx="11.5" cy="15.5" r="1.7"/><path d="M27 15.5h18"/>',
    e909: '<rect x="4" y="9" width="48" height="27" rx="3.5"/><path d="M9 26h4v5H9zM15.5 26h4v5h-4zM22 26h4v5h-4zM28.5 26h4v5h-4zM35 26h4v5h-4zM41.5 26h4v5h-4z"/><path d="M10 14v6M18 14v6M26 14v6M34 14v6"/><circle class="f" cx="45" cy="16" r="1.7"/>',
    e80s: '<rect x="4" y="9" width="48" height="27" rx="3.5"/><rect class="t" x="9" y="13.5" width="16" height="6" rx="1"/><path d="M31 13v8M36 13v8M41 13v8M46 13v8"/><path d="M9 26h7v5H9zM19 26h7v5h-7zM29 26h7v5h-7zM39 26h7v5h-7z"/>',
    rbox: '<rect x="8" y="12" width="40" height="22" rx="2"/><circle cx="18" cy="23" r="5"/><path d="M18 23l2.8-2.8"/><path d="M28 19h5v4h-5zM36 19h5v4h-5zM28 27h5v4h-5zM36 27h5v4h-5z"/>',
    chip: '<rect x="8" y="11" width="40" height="24" rx="2"/><path d="M14 11V7M20 11V7M26 11V7M32 11V7M38 11V7M44 11V7M14 39v-4M20 39v-4M26 39v-4M32 39v-4M38 39v-4M44 39v-4"/><path class="t" d="M15 27h4v-6h4v6h4v-6h4v6h4v-6h4v6h1"/>',
  }[id] || (/^e|^rbox|^chip/.test(id) ? '<rect x="4" y="9" width="48" height="27" rx="3.5"/>' : '');
  return `<svg viewBox="0 0 56 40" width="56" height="40" aria-hidden="true" focusable="false" class="ivdr-kiticon">${art}</svg>`;
}

let rhythmP = null;
function loadRhythm() {
  if (window.IntervalBand && window.IntervalBand.mountRhythm) return Promise.resolve();
  if (rhythmP) return rhythmP;
  let tries = 0;
  return (rhythmP = new Promise((res, rej) => {
    const go = () => {
      const sc = document.createElement('script');
      sc.src = 'rhythm.js?v=@@HASH:rhythm.js@@';
      sc.onload = () => (window.IntervalBand && window.IntervalBand.mountRhythm ? res() : again(sc));
      sc.onerror = () => again(sc);
      document.head.appendChild(sc);
    };
    const again = (sc) => { sc.remove(); ++tries < 3 ? setTimeout(go, 700 * tries) : (rhythmP = null, rej(new Error('rhythm.js did not load'))); };
    go();
  }));
}
return { kitIcon, KIT_ABOUT, KIT_NAME, loadRhythm };
})();

__mods["interval-bridge"] = (() => {
// The band inside Interval. Exposes window.IntervalBand: the recorded-instrument engine, the arranger,
// the progression library, and a few small calls Interval's own audio layer uses so every note in the
// app (auditions, examples, metronomes, the jam) sounds through the same recorded instruments.
const { Transport, configMessage, studioConfig, clickVoice } = __mods["transport"];
const { beatFromStyle } = __mods["arranger"];
const { kitIcon, KIT_ABOUT, KIT_NAME, loadRhythm } = __mods["rhythm"];
const { STYLES, GTR_VOICES, BASS_VOICES, KEYS_VOICES, KITS, KIT_ALIAS, GTR_PARTS, STRUM_PRESETS, KEYS_PARTS, SYNTH_VOICES, SYNTH_PARTS, SYNTHS, MACHINES, VOICE_GROUPS, VOICE_HIDDEN, VOICE_ALIAS, synthRole, VEL, METERS } = __mods["styles"];
const kitId = (k) => (KITS[k] ? k : KIT_ALIAS[k] || 'drs');
const { STYLE_GENRE } = __mods["genres"];
const { RHYTHMS, RHYTHM_GENRES } = __mods["rhythms"];
const { rn, section, song: makeSong, normalizeSong, TEMPLATES, TEMPLATE_GENRE, defaultBand } = __mods["songs"];
const { renderWav, renderWavAmped, midiBlob, saveFiles } = __mods["exporters"];
const { PROGRESSIONS_LIB, GENRES, RARITY, progById, searchProgressions, hydrateCatalogue } = __mods["progressions"];
const { loadKit, dropKit, kitMessage, RECORDED_KITS, REC_FOR, instMessage } = __mods["kits"];
const { TONICS, chordName, MODES, mod12, tonicPc } = __mods["theory"];
const workletUrl = URL.createObjectURL(new Blob([window.__ENGINE_SRC], { type: 'text/javascript' }));
const transport = new Transport(workletUrl, window.__ENGINE_SRC);

// ── keys and modes: Interval's context ↔ the band's song key ──
const LETTER_PC = [0, 2, 4, 5, 7, 9, 11];
const TONIC_BY_PC = TONICS;
// trust 2 A2: Phrygian dominant is a mode the band plays (SCALES, KEY_SCALE); a spec may name it (a preview, the partner)
const MODE_FROM_SCALE = { major: 'major', minor: 'minor', dorian: 'dorian', mixolydian: 'mixolydian', lydian: 'lydian', phrygian: 'phrygian', locrian: 'locrian', harmonicMinor: 'harmonicMinor', melodicMinor: 'melodicMinor', phrygianDominant: 'phrygianDominant', majorPentatonic: 'major', minorPentatonic: 'minor' };
/** Interval scale id for a library mode (Interval has no Phrygian dominant: its home chord reads as a raised third in Phrygian). */
const SCALE_FROM_MODE = { major: 'major', minor: 'minor', dorian: 'dorian', mixolydian: 'mixolydian', lydian: 'lydian', phrygian: 'phrygian', locrian: 'locrian', harmonicMinor: 'harmonicMinor', melodicMinor: 'melodicMinor', phrygianDominant: 'phrygianDominant' };
const tonicName = (t) => TONIC_BY_PC[mod12(LETTER_PC[t.letter] + (t.acc || 0))];

// ── the band a jam plays with (persisted) ──
const STORE = 'interval.band.v1';
const DEFAULTS = {
  style: 'pop', energy: 3, countIn: true,
  players: {
    drums: { on: true, kit: 'drs', vol: 0.8 },
    bass: { on: true, voice: 'finger', vol: 0.8 },
    gtr: { on: true, voice: 'acoustic', part: null, vol: 0.75 },
    keys: { on: true, voice: 'piano', part: null, vol: 0.65 },
    synth: { on: false, voice: 'p_air', part: null, vol: 0.6 },
  },
  room: 0.35, followStyle: true,
  songs: {}, songId: null, // songs written here (the band's own format, chords relative to the tonic)
  beats: {}, beatId: null, // the Rhythm Station's own beats; null = the style's groove
  bleed: 0.075, // Brain v2.8 Studio Bleed Matrix (2 ms HPF drum/amp room cross-bleed, persisted via IntervalStore)
  arc: 'flat', // Brain v2.8 EnergyConductor arc ('flat' | 'live' | 'swell' | 'verse-chorus')
  engine: 'v2', // Default unified band engine ('v2' VocabEngine v2 + Partner v2; reversible 'classic' fallback)
};
let pendingWrite = null, withinLock = false;
let writeConflict = null, lastWriteOK = true;
const originals = new WeakMap();
function loadPrefs() {
  if (pendingWrite && !withinLock) return structuredClone(pendingWrite.next);
  const disk = readBand();
  if (globalThis.navigator?.locks || globalThis.IntervalStore?.setJSON) originals.set(disk,JSON.parse(JSON.stringify(disk)));
  return disk;
}
function readBand() {
  try {
    const s = JSON.parse((typeof IntervalStore !== 'undefined' ? IntervalStore.get(STORE) : null) || '{}');
    const out = { ...DEFAULTS, ...s, songs:{...s.songs}, beats:{...s.beats}, players: Object.fromEntries(Object.entries(DEFAULTS.players).map(([k, v]) => [k, { ...v, ...((s.players || {})[k] || {}) }])) };
    // the old synth voices are synth presets now
    for (const k of ['bass', 'keys', 'synth']) if (VOICE_ALIAS[out.players[k].voice]) out.players[k].voice = VOICE_ALIAS[out.players[k].voice];
    if (KIT_ALIAS[out.players.drums.kit]) out.players.drums.kit = KIT_ALIAS[out.players.drums.kit];
    return out;
  } catch { return structuredClone(DEFAULTS); }
}
let prefs = loadPrefs();
// The selected editor belongs to this tab. A different tab can change the
// next startup selection but must never change the destination of an edit.
const drafts = new Map();
const journal = new Map();
const recovered = new Map();
for (const key of globalThis.IntervalStore?.recoveryKeys?.() || []) {
  const entry = IntervalStore.getJSON(key);
  if (entry?.version === 1 && typeof entry.id === 'string' && Array.isArray(entry.song?.sections)
      && !barIssue(entry.song)) recovered.set(key, { ...entry, key, recovered:true, conflict:true });
}
function journalEdit(id, song, base) {
  const key = journal.get(id) || 'iv.songDraft.v1.' + newSongId();
  const record = { version:1, id, song, base, at:Date.now(), revision:newSongId() };
  if (!globalThis.IntervalStore?.setJSON?.(key,record)) return false;
  journal.set(id,key);
  return true;
}
function clearEdit(id) {
  if (journal.has(id)) IntervalStore.remove(journal.get(id));
  journal.delete(id);
}
let activeBase = JSON.stringify(prefs.songs[prefs.songId]);
let activeRevision = prefs._songRev?.[prefs.songId];
function warnDraft(ev) { ev.preventDefault(); ev.returnValue = ''; }
function setDraft(id, draft) {
  const hadDrafts = drafts.size > 0;
  if (draft) {
    draft.recoverable = journalEdit(id, draft.song, draft.base);
    drafts.set(id, draft);
  }
  else drafts.delete(id);
  if (!hadDrafts && drafts.size) globalThis.addEventListener?.('beforeunload', warnDraft);
  if (hadDrafts && !drafts.size) globalThis.removeEventListener?.('beforeunload', warnDraft);
}
function adoptLibrary(next, selected = prefs.songId, refresh = false) {
  const songs = { ...next.songs };
  if (!refresh && selected && prefs.songs[selected]) songs[selected] = prefs.songs[selected];
  else {
    activeBase = JSON.stringify(songs[selected]);
    activeRevision = next._songRev?.[selected];
  }
  for (const [id, draft] of drafts) songs[id] = draft.song;
  prefs = { ...next, songId: selected, songs };
}
function persistBand(next) {
  next._rev = (typeof next._rev === 'number' ? next._rev : 0) + 1;
  try { return IntervalStore.setJSON(STORE, next); } catch { return false; }
}
// Keep synchronous editor reads, but serialize the read/compare/write itself.
// Only the properties changed by this task may replace the latest disk version.
// Song changes compare both content and revision (including delete/recreate).
const same = (a,b) => JSON.stringify(a) === JSON.stringify(b);
function changedKeys(a,b) {
  return [...new Set([...Object.keys(a),...Object.keys(b)])].filter(k=>!same(a[k],b[k]));
}
// The editor builds these maps before requesting the lock. Apply only the
// changed beat IDs and mixer controls to the version read inside the lock.
// A changed beat has its own identity. Never combine its steps with another
// edit or let an old deletion remove the new performance.
function mergeSettings(before, next, latest, merged) {
  const issues = [];
  const beatIds = changedKeys(before.beats, next.beats);
  if (beatIds.length) {
    merged.beats = { ...latest.beats };
    for (const id of beatIds) {
      const beat = next.beats[id], live = latest.beats[id];
      if (same(live, beat)) continue;
      if (same(live, before.beats[id])) {
        if (beat) merged.beats[id] = beat;
        else delete merged.beats[id];
      } else if (beat) {
        const key = 'beat-' + newSongId();
        const name = (beat.name || 'Beat') + ' copy';
        merged.beats[key] = { ...beat, name };
        if (next.beatId === id) merged.beatId = key;
        issues.push('This beat changed in another tab. Your edit is saved as “' + name + '”.');
      } else {
        if (latest.beatId === id) merged.beatId = id;
        issues.push('Another tab edited this beat. The newer beat was kept.');
      }
    }
  }
  const players = changedKeys(before.players, next.players);
  if (players.length) {
    merged.players = { ...latest.players };
    for (const part of players) {
      const prev = before.players[part] || {}, patch = next.players[part] || {};
      const player = merged.players[part] = { ...latest.players[part] };
      const conflicts = [];
      for (const field of changedKeys(prev, patch)) {
        if (same(player[field], patch[field])) continue;
        if (!same(player[field], prev[field])) conflicts.push(field);
        else if (Object.hasOwn(patch, field)) player[field] = patch[field];
        else delete player[field];
      }
      if (conflicts.length) {
        const label = ({ gtr:'guitar', keys:'keyboard' })[part] || part;
        issues.push('Another tab changed the ' + label + ' mix. Check its settings and try again.');
      }
    }
  }
  return issues.join(' ');
}
function writeResult(ok, issue) {
  lastWriteOK = ok && !issue;
  if (issue) {
    writeConflict = ok ? issue : 'Couldn’t save the beat or mix. Keep this tab open and try again.';
    emit();
  }
  return lastWriteOK;
}
const locks = globalThis.navigator?.locks;
function exclusive(action) {
  const run = () => {
    withinLock = true;
    try { return action(); } finally { withinLock = false; }
  };
  return locks ? locks.request(STORE,run) : Promise.resolve(run());
}
function finishWrite(batch, refused = false) {
  const { before, next } = batch;
  pendingWrite = null;
  const latest = readBand();
  const ids = changedKeys(before.songs,next.songs);
  const conflicts = ids.filter(id=>!same(latest.songs[id],before.songs[id]) ||
    latest._songRev?.[id] !== before._songRev?.[id]);
  const merged = { ...latest, songs:{...latest.songs}, _songRev:{...latest._songRev} };
  for (const k of changedKeys(before,next)) {
    if (!['songs','beats','players','_rev','_songRev'].includes(k)) merged[k] = next[k];
  }
  const issue = mergeSettings(before, next, latest, merged);
  for (const id of ids) {
    if (next.songs[id]) merged.songs[id] = next.songs[id];
    else delete merged.songs[id];
    merged._songRev[id] = newSongId();
  }
  const ok = !refused && !conflicts.length && persistBand(merged);
  for (const id of batch.touched) {
    if (!ok && ids.includes(id) && next.songs[id]) {
      setDraft(id,{id,song:next.songs[id],base:JSON.stringify(before.songs[id]),revision:before._songRev?.[id],conflict:conflicts.includes(id)});
    } else if (!drafts.has(id)) clearEdit(id);
  }
  if (ok) {
    prefs._songRev = merged._songRev;
    if (ids.includes(prefs.songId)) activeRevision = merged._songRev[prefs.songId];
    if (!same(before.players, next.players)) prefs.players = merged.players;
    if (!same(before.beats, next.beats)) {
      prefs.beats = merged.beats;
      if (merged.beatId !== next.beatId) prefs.beatId = merged.beatId;
    }
  }
  else if (batch.touched.size) emit();
  return writeResult(ok, issue);
}
function writeBand(next) {
  if (!locks || withinLock) {
    const before = originals.get(next);
    if (before) for (const id of changedKeys(before.songs,next.songs))
      next._songRev = {...next._songRev,[id]:newSongId()};
    // Without Web Locks keep the same comparisons for a stale editor. The
    // synchronous fallback cannot make separate processes transactional.
    const issue = before && (!same(before.beats, next.beats) || !same(before.players, next.players))
      ? mergeSettings(before, { ...next }, readBand(), next) : '';
    const ok = persistBand(next);
    writeResult(ok, issue);
    return ok;
  }
  if (!pendingWrite) {
    const before = originals.get(next);
    if (!before) return false;
    const batch = pendingWrite = {before,touched:new Set()};
    batch.done = Promise.resolve().then(()=>exclusive(()=>finishWrite(batch))).catch(()=>pendingWrite === batch && finishWrite(batch,true));
  }
  const batch = pendingWrite;
  for (const id of changedKeys(batch.next?.songs || batch.before.songs,next.songs)) {
    batch.touched.add(id);
    if (next.songs[id]) journalEdit(id,next.songs[id],JSON.stringify(batch.before.songs[id]));
  }
  batch.next = structuredClone(next);
  return true;
}
function settled() {
  if (beatSaveT) { clearTimeout(beatSaveT); flushBeat(); }
  return pendingWrite?.done || Promise.resolve(lastWriteOK);
}
function updatePrefs(mutator, capture) {
  const base = loadPrefs();
  // A delayed beat edit was made against the copy the player saw, which
  // may already predate this read. An existing batch keeps its own base.
  const before = originals.get(base);
  if (before && capture) capture(before);
  const next = mutator(base) || base;
  writeBand(next);
  adoptLibrary(next);
  return prefs;
}
try {
  addEventListener('storage', (ev) => {
    if (ev?.key !== STORE) return;
    const disk = loadPrefs();
    adoptLibrary({ ...prefs, songs: disk.songs, beats: disk.beats });
    emit();
  });
} catch {}

/** A style's usual line-up (an organ for reggae, a nylon guitar for bossa, a drum machine and a synth for synthwave),
 *  keeping which players are on; the synth plays when the style has one. */
function lineup(id, players) {
  const d = defaultBand(STYLES[id] ? id : 'pop');
  const p = structuredClone(players);
  p.gtr.voice = d.gtr.voice; p.gtr.part = null;
  p.keys.voice = d.keys.voice; p.keys.part = null;
  p.bass.voice = d.bass.voice;
  p.drums.kit = d.drums.kit;
  p.synth = { ...(p.synth || DEFAULTS.players.synth), on: d.synth.on, voice: d.synth.voice, part: null };
  return p;
}
/** Take a track's band (who plays, which sounds, how loud) as the band that plays. */
function usePlayers(band) {
  if (!band) return;
  const p = structuredClone(prefs.players);
  for (const k of ['drums', 'bass', 'gtr', 'keys', 'synth']) {
    const b = band[k];
    if (!b) continue;
    p[k] = { ...p[k], on: b.on !== false, vol: b.vol ?? p[k].vol };
    if (k === 'drums') p[k].kit = kitId(b.kit);
    else { p[k].voice = b.voice || p[k].voice; p[k].part = b.part || null; }
  }
  updatePrefs((b) => { b.players = p; return b; }); emit();
  prefetchPlayers();
}
/** A chosen preset or player starts loading its recordings at once, so Play rarely has to wait. */
function prefetchPlayers() {
  if (samplePolicy !== 'preload' && !transport.playing) return;
  const p = prefs.players;
  setTimeout(() => { try { ensureInsts(p); ensureKits({ drums: { on: p.drums.on, kit: kitId(p.drums.kit) } }); } catch {} }, 0);
}
/** Seconds in a bar of a metre at a tempo (eighth metres count quarter-note tempo). */
function barSeconds(meter, tempo) {
  const m = METERS[meter] || METERS['4/4'];
  return (m.beats * (m.scale || 1) * 60) / tempo;
}
function applyStyle(id) {
  if (!STYLES[id]) return;
  updatePrefs((b) => { b.style = id; if (b.followStyle) b.players = lineup(id, b.players); return b; });
}



/** A one-section song that loops `bars` (Roman numerals, one token per bar). spec.style/players override the saved band. */
function loopSong(spec) {
  const { tonic, scale, tempo, meter, bars, title = 'Jam', style, players } = spec;
  const sid = style || prefs.style;
  const st = STYLES[sid] || STYLES.pop;
  const pl = players || prefs.players;
  const want = meter ? `${meter.n}/${meter.d}` : '4/4';
  const m = st.meters.includes(want) || METERS[want] ? want : st.meters[0];
  const n = bars.length;
  const sec = section('Jam', { bars: rn(bars.join(' ')) }, n >= 4 ? n : n * Math.ceil(4 / n), prefs.energy);
  const s = normalizeSong(makeSong(title, tonicName(tonic), MODE_FROM_SCALE[scale] || 'major', sid, m, [sec], { tempo }));
  if (spec.spice != null) s.spice = spec.spice;
  for (const k of ['drums', 'bass', 'gtr', 'keys', 'synth']) {
    const p = pl[k], b = s.band[k];
    if (!p) continue;
    b.on = !!p.on; b.vol = p.vol;
    if (k === 'drums') b.kit = kitId(p.kit);
    else { b.voice = p.voice; if (p.part) b.part = p.part; if (p.strum) b.strum = p.strum; }
  }
  if (spec.strum && s.band.gtr) s.band.gtr.strum = spec.strum;
  if (spec.gtrPart && s.band.gtr) s.band.gtr.part = spec.gtrPart;
  s.room = prefs.room;
  s.master = 1.6;
  // band director v1: who shapes each pass of the loop (a function of the pass number; see arrange's `direct`)
  if (typeof spec.director === 'function') s.direct = spec.director;
  // the Rhythm Station's beat, fitted to the style's grid (a triplet style reads a 16th beat in triplets)
  const bid = spec.beatId !== undefined ? spec.beatId : prefs.beatId;
  const beat = bid && prefs.beats[bid];
  if (beat && !spec.preview) {
    const steps = gridFor(sid, m).steps;
    s.patterns = { [bid]: fitBeat(beat, steps) };
    s.sections[0].beat = bid;
  }
  return s;
}

/** Steps per bar for a style in a metre. */
function gridFor(style, meter = '4/4') {
  const s = makeSong('x', 'C', 'major', style, meter, [section('x', { bars: [[{ root: 0, q: 'maj' }]] }, 1, 3)], {});
  const b = beatFromStyle(s, 3, 0);
  const beats = (METERS[meter] || METERS['4/4']).beats;
  return { steps: b.steps, beats, sub: b.steps / beats };
}
/** Re-grid a beat (hits keep their place in time; per-step extras move with them). A coarser grid cannot hold every
 *  hit of a finer one: two hits that land in one cell keep the first, and a pickup that rounds past the end of the
 *  loop takes the last cell if it is free. What that loses is not lost for good: see fitBeat. */
function regrid(beat, steps) {
  const bars = beat.bars || 1, from = beat.steps, n = steps * bars;
  const lanes = {}, ext = {};
  for (const [lane, row] of Object.entries(beat.lanes || {})) {
    const out = new Array(n).fill('.');
    const str = row.s || '';
    for (let i = 0; i < str.length; i++) {
      if (str[i] === '.') continue;
      const j = Math.min(n - 1, Math.round((i / from) * steps));
      if (out[j] === '.') { out[j] = str[i]; const x = (beat.ext || {})[lane + ':' + i]; if (x) ext[lane + ':' + j] = x; }
    }
    lanes[lane] = { ...row, s: out.join(''), len: row.len ? Math.max(1, Math.round((row.len / from) * steps)) : undefined };
  }
  return { ...beat, steps, lanes, ext };
}
// keep the work v1 (trust phase, 4 Dec 2026): a beat that is shown on another grid remembers how it was written.
// `keep` holds the written steps, lanes and extras, and the signature of the converted beat. While the converted beat
// is untouched, going back to the written grid gives back exactly what was written (16 to 8 to 16 loses nothing), and
// a third grid is fitted from the written beat, not from the copy. Once the player edits the converted beat it is
// their newest work: the signature no longer matches and the memory is dropped at the next conversion.
const beatSig = (b) => JSON.stringify([b.steps, b.bars || 1,
  Object.keys(b.lanes || {}).sort().map((k) => [k, b.lanes[k].s || '', b.lanes[k].len || 0, !!b.lanes[k].mute]),
  Object.keys(b.ext || {}).sort().map((k) => [k, b.ext[k]])]);
const beatBare = (b) => { const { keep, ...rest } = b; return rest; };
/** The beat as it was written, if this one is an untouched conversion of it; otherwise the beat itself. */
function beatOrigin(beat) {
  const k = beat && beat.keep;
  if (!k || !k.src || k.sig !== beatSig(beat)) return beat;
  return { ...beatBare(beat), steps: k.src.steps, lanes: k.src.lanes, ext: k.src.ext || {}, meter: k.src.meter || beat.meter };
}
/** `out`, a conversion of `src`, remembering `src` (nothing is kept when the conversion changed nothing). */
function beatKept(src, out) {
  const o = beatBare(out);
  if (beatSig(src) === beatSig(o)) return o;
  return { ...o, keep: { src: { steps: src.steps, lanes: src.lanes, ext: src.ext || {}, meter: src.meter || null }, sig: beatSig(o) } };
}
function fitBeat(beat, steps) {
  if (!beat.steps || beat.steps === steps) return { ...beat, steps: beat.steps || steps };
  const src = beatOrigin(beat);
  if (src !== beat && src.steps === steps) return src;      // back on the grid it was written on: exactly as written
  const bare = beatBare(src), out = regrid(bare, steps);
  // a conversion that comes back the same lost nothing, and needs no memory (quarter notes read in eighths)
  return beatSig(regrid(out, bare.steps)) === beatSig(bare) ? out : beatKept(bare, out);
}

// recorded instruments and kits load when first needed; playback waits for them (no stand-in synth)
const instState = {}, instWait = {}, instOrder = [];
const INST_KEEP = 6; // decoded melodic/rhythm instrument sets held at once before LRU eviction
function touchInst(id) {
  const idx = instOrder.indexOf(id);
  if (idx >= 0) instOrder.splice(idx, 1);
  instOrder.push(id);
}
function dropInstEntry(id) {
  const idx = instOrder.indexOf(id);
  if (idx >= 0) instOrder.splice(idx, 1);
  delete instState[id];
  delete instWait[id];
  delete instHd[id];
  delete hdWait[id];
  transport.dropInst(id);
  transport.post({ type: 'dropInst', id });
}
function evictInsts(protectedIds) {
  while (instOrder.length > INST_KEEP) {
    const idx = instOrder.findIndex((id) => !protectedIds.has(id));
    if (idx < 0) break;
    dropInstEntry(instOrder[idx]);
  }
}
// quality v2 (studio sound): instruments with a studio set, in which every fret of every string has its own recording
// (the standard set stretches one recording over about four frets). The standard set loads first and plays at once;
// the studio set (about 25 MB, 160 MB once decoded) is fetched and decoded behind it and takes its place in the engine.
// quality v3: the DI electric too. Its studio set is all 19 notes the source recorded (the standard one keeps 10 and
// derives the top octave with a pitch shifter), every take of each (four of most, where the standard set has two),
// at 48 kHz with up to 6 s of ring (11 MB, 67 MB once decoded). Same level into the amps, measured.
// quality v4: the bass, the piano and the electric piano. Bass: Black And Blue Basses (every note B0 to E4, four
// dynamics, up to four takes; the standard set has 9 notes). Piano: Salamander's 48 kHz masters, six dynamics (the
// standard set has three). Electric piano: jRhodes3d at full length, five dynamics (the standard set has one, looped).
// Each is level-matched to its standard set by key and velocity (dev/tools/make_hd_set.py.txt).
const HD_INSTS = { acoustic: 'acoustic-hd', nylon: 'nylon-hd', electric: 'electric-hd', bass: 'bass-hd', piano: 'piano-hd', ep: 'ep-hd' };
const instHd = {}, hdWait = {};
const wantHd = (id) => !!(HD_INSTS[id] && window.IntervalQuality && window.IntervalQuality.is('audio', 'studio'));
function upgradeInst(id) {
  if (!wantHd(id) || instHd[id]) return;
  instHd[id] = 'loading';
  // fetched and decoded before the engine's own copy is touched: a failure leaves the standard set playing
  hdWait[id] = instMessage(id, HD_INSTS[id]).then((m) => transport.postInst(id, () => Promise.resolve(m), () => instMessage(id, HD_INSTS[id])))
    .then(() => { instHd[id] = 'ready'; emit(); }, (e) => { instHd[id] = 'missing'; try { console.warn('[interval] studio ' + id + ' not loaded; the standard set plays:', e && e.message); } catch {} });
}
// quality v5 (studio sound): the upright voice gets a real double bass (D. Smolken's, CC0; inst/upright-hd, built by
// dev/tools/make_hd_set.py.txt upright). In Standard the upright voice plays the bass recordings through a modelled
// body, as before; in Studio the double bass loads behind them and the engine knows it as its own instrument
// (`upright`), for that voice only, at the standard upright's level through the engine (tests/quality.py).
let wantUpright = false; // a song has asked for the upright voice in this session
function upgradeUpright() {
  if (!wantHd('bass') || instHd.upright || instState.bass !== 'ready') return;
  instHd.upright = 'loading';
  touchInst('upright');
  transport.postInst('upright', () => instMessage('upright', 'upright-hd'))
    .then(() => { instHd.upright = 'ready'; emit(); }, (e) => { instHd.upright = 'missing'; try { console.warn('[interval] studio upright bass not loaded; the standard upright plays:', e && e.message); } catch {} });
}
try { window.addEventListener('iv-quality', (e) => { if (e.detail && e.detail.kind === 'audio' && e.detail.tier !== 'studio' && instHd.upright) { dropInstEntry('upright'); } }); } catch (e) {}
// band glue v1 (studio sound): the pick voice gets a bass of its own too (Growlybass by Karoryfer Samples, CC0: a Jazz
// Bass with roundwounds, recorded direct; inst/pick-hd, built by dev/tools/make_hd_set.py.txt pick). In Standard the pick
// voice plays the fingered recordings through the engine's pick stage, as before; in Studio this loads behind them
// and the engine knows it as `pick`, for that voice only, level with the standard pick voice (tests/pick_bass.py).
let wantPick = false; // a song has asked for the pick voice in this session
function upgradePick() {
  if (!wantHd('bass') || instHd.pick || instState.bass !== 'ready') return;
  instHd.pick = 'loading';
  touchInst('pick');
  transport.postInst('pick', () => instMessage('pick', 'pick-hd'))
    .then(() => { instHd.pick = 'ready'; emit(); }, (e) => { instHd.pick = 'missing'; try { console.warn('[interval] studio pick bass not loaded; the standard pick bass plays:', e && e.message); } catch {} });
}
try { window.addEventListener('iv-quality', (e) => { if (e.detail && e.detail.kind === 'audio' && e.detail.tier !== 'studio' && instHd.pick) { dropInstEntry('pick'); } }); } catch (e) {}
// Extra rhythm recordings follow the same loading, retry and fallback
// rules as the base instruments. Offline export uses this list too.
function rhythmSets({gtr, bass}) {
  const ids = [], heavy = gtr?.voice === 'heavy';
  if (gtr?.on && (heavy || gtr.voice === 'crunch')) ids.push('chug');
  if (heavy && gtr.on) {
    ids.push('lowgtr', 'strokes');
  }
  if (gtr?.on && (heavy && gtr.duet || gtr.singing)) ids.push('lead-takes');
  if (heavy && bass?.on && bass.voice === 'pick') ids.push('lowpick');
  return ids;
}
const samplePolicy = globalThis.IntervalStore?.get?.('interval.quality.samples') || 'demand';
function ensureInsts(band, waitForHd = false) {
  if (samplePolicy === 'model') return [];
  const out = [];
  const protectedIds = new Set();
  for (const k of ['keys', 'gtr', 'bass', 'synth']) {
    const id = band[k] && REC_FOR[k][band[k].voice];
    if (id && band[k].on) protectedIds.add(id);
  }
  if (band.bass?.on && band.bass.voice === 'upright') protectedIds.add('upright');
  if (band.bass?.on && band.bass.voice === 'pick') protectedIds.add('pick');
  const rhythm = rhythmSets(band);
  for (const id of rhythm) protectedIds.add(id);

  const load = id => {
    touchInst(id);
    // trust 2 A2 (F-062): a recording that failed is tried again by a later start (it stayed missing for the session)
    if (!instState[id] || (instState[id] === 'missing' && (failAt[id] || 0) < startN)) {
      // Only one of the two optional piano banks stays decoded. Retain its
      // compressed bytes so switching back does not make another request.
      const other = id === 'moonlight' ? 'meta' : id === 'meta' ? 'moonlight' : null;
      if (other && instWait[other]) {
        dropInstEntry(other);
      }
      instState[id] = 'loading';
      const job = instWait[id] = transport.postInst(id, () => instMessage(id)).then(() => {
        if (instWait[id] !== job) return; // discarded or reselected during decode
        instState[id] = 'ready'; emit(); upgradeInst(id); if (wantUpright) upgradeUpright(); if (wantPick) upgradePick();
      }, () => {
        if (instWait[id] !== job) return;
        instState[id] = 'missing'; failAt[id] = startN; emit();
      });
    }
    return instWait[id];
  };
  for (const k of ['keys', 'gtr', 'bass', 'synth']) {
    const id = band[k] && REC_FOR[k][band[k].voice];
    if (!id || !band[k].on) continue;
    load(id);
    if (k === 'bass' && band.bass.voice === 'upright') { wantUpright = true; upgradeUpright(); }
    if (k === 'bass' && band.bass.voice === 'pick') { wantPick = true; upgradePick(); }
    // Studio export and the matching rehearsal use the same bank from
    // the first attack. The normal start deadline and fallback still apply.
    out.push(waitForHd && wantHd(id) ? instWait[id].then(() => {
      if (instState[id] === 'ready') { upgradeInst(id); return hdWait[id]; }
    }) : instWait[id]);
  }
  for (const id of rhythm) out.push(load(id));
  evictInsts(protectedIds);
  return out;
}
const kitState = {}, kitWait = {}, kitOrder = [];
// trust 2 A2: the start in which a recording or kit last failed to load; a later start (Play, a preview, the partner)
// tries it again. Not a timer: one start that is still waiting does not fetch it over and over.
const failAt = {};
let startN = 1;
const KIT_KEEP = 2; // recorded kits held decoded at once (plus the percussion pack)
function ensureKit(id) {
  if (samplePolicy === 'model') return Promise.resolve();
  if (!RECORDED_KITS[id]) return Promise.resolve();
  const retry = kitState[id] === 'missing' && (failAt['kit:' + id] || 0) < startN;
  if (kitWait[id] && !retry) { kitOrder.splice(kitOrder.indexOf(id), 1); kitOrder.push(id); return kitWait[id]; }
  if (retry) kitOrder.splice(kitOrder.indexOf(id), 1);
  kitState[id] = 'loading';
  if (!RECORDED_KITS[id].shared) {
    kitOrder.push(id);
    while (kitOrder.length > KIT_KEEP) {
      const old = kitOrder.shift();
      delete kitWait[old]; delete kitState[old];
      dropKit(old); transport.dropInst('kit:' + old); transport.post({ type: 'kitDrop', id: old });
    }
  }
  // kit-bytes v1: sent like a recorded instrument (PCM transferred; a rebuilt engine decodes again from the bytes)
  kitWait[id] = transport.postInst('kit:' + id, () => loadKit(id).then(kitMessage)).then(() => { if (kitWait[id]) kitState[id] = 'ready'; emit(); }).catch(() => { kitState[id] = 'missing'; failAt['kit:' + id] = startN; emit(); });
  return kitWait[id];
}
function ensureKits(band) {
  if (!band.drums || !band.drums.on || !RECORDED_KITS[band.drums.kit]) return [];
  return [ensureKit(band.drums.kit), ensureKit('perc')];
}
/** Everything a band needs, loaded (or failed). Resolves within `ms` either way, so Play never hangs. */
// ── the synth engine (synth engine v1) ──
// synth.js loads into the band's audio thread the first time a song needs one of its sounds (a synth preset on the
// keys, the bass or the synth player, a drum machine, or a stand-in for a keyboard recording that would not load), so a
// first visit does not carry it. Play waits for it as it waits for recordings.
const SYNTH_URL = 'synth.js?v=@@HASH:synth.js@@';
let synthText = null, synthFetch = null, synthJob = null, synthCtx = null;
const isMachine = (k) => !!MACHINES[k] || k === 'electronic';
function needsSynth(band, strings = true) {
  if (!band) return false;
  const sy = (k) => band[k] && band[k].on && !band[k].pack && !!(SYNTHS[band[k].voice] || VOICE_ALIAS[band[k].voice]);
  return (strings && window.IntervalBrain?.physicalStrings && band.gtr?.on && band.gtr.voice === 'heavy' && !band.gtr.pack) || sy('keys') || sy('bass') || sy('synth') || !!(band.drums && band.drums.on && !band.drums.pack && isMachine(band.drums.kit))
    || !!(band.keys && band.keys.on && (band.keys.voice === 'ep' || band.keys.voice === 'strings') && instState[band.keys.voice] === 'missing');
}
/** synth.js as text (for the audio thread and the WAV-export worker); fetched once. */
function fetchSynth() {
  if (!synthFetch) { synthFetch = fetch(SYNTH_URL).then((r) => { if (!r.ok) throw new Error('synth.js ' + r.status); return r.text(); }).then((t) => (synthText = t)); synthFetch.catch(() => { synthFetch = null; }); }
  return synthFetch;
}
const synthLoaded = () => (transport.fallback ? !!window.__makeIVSynth : synthCtx === transport.ctx);
/** The synth engine in the band's audio thread (or beside the main-thread fallback); then the latest settings again, so the
 *  engine takes up the sounds it could not play before. */
function ensureSynth() {
  if (transport.node && synthLoaded()) return Promise.resolve(true);
  if (synthJob) return synthJob;
  synthJob = (async () => {
    const text = await fetchSynth();
    if (!transport.ready) transport.ensure().catch(() => {});
    await transport.ready;
    if (transport.fallback) {
      if (!window.__makeIVSynth) await new Promise((res, rej) => { const el = document.createElement('script'); el.src = SYNTH_URL; el.onload = res; el.onerror = () => rej(new Error('synth.js')); document.head.appendChild(el); });
    } else if (synthCtx !== transport.ctx) { await transport.addModuleText(text); synthCtx = transport.ctx; }
    if (transport.pendingConfig && transport.node) transport.node.port.postMessage(transport.pendingConfig);
    return true;
  })().finally(() => { synthJob = null; });
  return synthJob;
}
function ensureSounds(band, ms = 9000, rigId = null, { offline = false, studioStart = false } = {}) {
  const amp = !offline && window.IntervalAmp && band.gtr && band.gtr.on ? [window.IntervalAmp.prepare(band.gtr.voice, rigId)] : [];
  const all = [...ensureInsts(band, offline || studioStart), ...ensureKits(band), ...amp, ...(needsSynth(band) ? [(offline ? fetchSynth() : ensureSynth()).catch(() => {})] : []), __mods["styles"].ensureTurns()];
  return Promise.race([Promise.all(all), new Promise((r) => setTimeout(r, ms))]);
}
function soundsReady(band, rigId = null) {
  ensureInsts(band); ensureKits(band); __mods["styles"].ensureTurns(); // band polish v1: the fourth-bar turns come with the first play
  const ids = ['keys', 'gtr', 'bass', 'synth'].map((k) => band[k] && band[k].on && REC_FOR[k][band[k].voice]).filter(Boolean).map((id) => instState[id]);
  for (const id of rhythmSets(band)) ids.push(instState[id]);
  if (band.drums.on && RECORDED_KITS[band.drums.kit]) ids.push(kitState[band.drums.kit], kitState.perc);
  if (needsSynth(band) && !(transport.node && synthLoaded())) { fetchSynth().catch(() => {}); return false; }
  if (band.gtr && band.gtr.on && window.IntervalAmp && window.IntervalAmp.needsLoad && window.IntervalAmp.needsLoad(band.gtr.voice, rigId)) return false;
  return __mods["styles"].turnsReady() && (samplePolicy === 'model' || ids.every((x) => x === 'ready' || x === 'missing'));
}
/** Inside the tap: wake audio now, because awaiting the sounds first would lose the user gesture. */
function wake() { try { transport.unlock(); transport.iosMediaChannel(true); transport.ensure().catch(() => {}); } catch {} }
// Ordinary navigation and reading stay silent and fetch no recordings.
let warmedGtr = false, warmedBand = false;
// pc-uke-5: the guitar warmed is the one the instrument in the player's hands sounds (the nylon guitar, the uke), not
// always the steel acoustic: a uke's notes played the modelled string until a voice change happened to load its set
function warmGuitar() { if (warmedGtr) return; warmedGtr = true; let v = 'acoustic'; try { v = singleVoice(); } catch {} ensureInsts({ gtr: { on: true, voice: v }, keys: { on: false }, bass: { on: false } }); }
function warmBand() {
  if (warmedBand) return; warmedBand = true; warmGuitar();
  const p = prefs.players;
  try { ensureInsts({ gtr: p.gtr, keys: p.keys, bass: p.bass }); } catch {}
  ensureKit(kitId(p.drums.kit)); ensureKit('perc');
  // synth.js waits for the first touch or key on Jam, which keeps it out of the first load (Play waits for it as it waits
  // for a recording, and a local 53 KB script is in hand long before a count-in ends)
  const warmSynth = () => { removeEventListener('pointerdown', warmSynth, true); removeEventListener('keydown', warmSynth, true); try { if (needsSynth(prefs.players)) fetchSynth().catch(() => {}); } catch {} };
  addEventListener('pointerdown', warmSynth, { capture: true, passive: true });
  addEventListener('keydown', warmSynth, { capture: true, passive: true });
}
const neckRoute = () => { const h = location.hash; return h === '' || h === '#' || h === '#/' || /^#\/(fretboard|jam|library\/(?!chords\b|terms\b))/.test(h); };
const routeWarm = () => { if (/^#\/jam/.test(location.hash)) warmBand(); else if (neckRoute()) warmGuitar(); };
if (samplePolicy === 'preload') {
  addEventListener('hashchange', routeWarm);
  setTimeout(routeWarm, 600);
}
const listeners = new Set();
const emit = () => listeners.forEach((f) => { try { f(); } catch {} });
// band text v1: the page's copy of this block carries no prose. The build (dev/tools/page.py.txt, band_text) blanks each
// progression's `why` and each groove's `note` and writes them to bandtext.json, about 29 KB that only a sheet or a
// title shows; this fetches it after the first tap and puts it back on the library and the grooves.
// Read from source (the Node tests, a readable build) the rows are whole and nothing is fetched.
let bandTextWait = null, bandCatWait = null, bandCatDone = false, bandTextWhy = null;
function ensureCatalogue() {
  if (bandCatWait) return bandCatWait;
  if (typeof fetch !== 'function' || bandCatDone || PROGRESSIONS_LIB.length >= 160) { bandCatDone = true; return (bandCatWait = Promise.resolve(PROGRESSIONS_LIB.length)); }
  bandCatWait = fetch('band-catalogue.json?v=@@HASH:band-catalogue.json@@').then((r) => { if (!r.ok) throw new Error('band catalogue ' + r.status); return r.json(); }).then((C) => {
    hydrateCatalogue(C);
    if (bandTextWhy) for (const p of PROGRESSIONS_LIB) if (bandTextWhy[p.id]) p.why = bandTextWhy[p.id];
    bandCatDone = true;
    emit();
    return PROGRESSIONS_LIB.length;
  }).catch(() => { bandCatWait = null; return PROGRESSIONS_LIB.length; });
  return bandCatWait;
}
function ensureBandText() {
  if (bandTextWait) return bandTextWait;
  if (typeof fetch !== 'function' || (bandCatDone && PROGRESSIONS_LIB.some((p) => p.why))) return (bandTextWait = Promise.resolve());
  const catP = ensureCatalogue();
  const txtP = fetch('bandtext.json?v=@@HASH:bandtext.json@@').then((r) => { if (!r.ok) throw new Error('band text ' + r.status); return r.json(); }).then((T) => {
    bandTextWhy = T.why || null;
    for (const p of PROGRESSIONS_LIB) if (T.why && T.why[p.id]) p.why = T.why[p.id]; // the library everything reads
    for (const r of RHYTHMS) if (T.note && T.note[r.id]) r.note = T.note[r.id];
    if (T.use) bandUse = Object.assign({}, T.use, { clear: new Set(T.use.clear) });
    emit();
  });
  bandTextWait = Promise.all([catP, txtP]).then(() => {
    if (bandTextWhy) for (const p of PROGRESSIONS_LIB) if (bandTextWhy[p.id] && !p.why) p.why = bandTextWhy[p.id];
    emit();
  }).catch(() => { bandTextWait = null; });
  return bandTextWait;
}
try { for (const ev of ['pointerdown', 'keydown']) window.addEventListener(ev, () => { ensureBandText(); }, { once: true, capture: true, passive: true }); } catch (e) {}
// band data v1: how often a progression is played, counted in Chordonomicon's 676,000 chord sheets (dev/tools/
// chordonomicon.py.txt writes dev/src/band/use.json; the build folds it into bandtext.json). `useOf` is songs per
// thousand in the band's own genre, or -1 where there is no clear count: a two-chord loop is the same shape as other
// loops in other keys, so only loops of three chords or more are counted (`clear`). The progression sheet orders by it
// and prints it (`useText`). Which of the data set's genres stands for a band comes with the counts (`groups` by the style's
// preset group, `styles` for the styles the data set counts on their own).
let bandUse = null;
const useGenre = (style) => bandUse.styles[style] || bandUse.groups[STYLE_GENRE[style] || (STYLES[style] || {}).genre] || 'all';
function useOf(p, style) {
  if (!bandUse || !p || p.meter || p.countVariant || !bandUse.clear.has(p.id) || !bandUse.use[p.id]) return -1;
  return bandUse.use[p.id][Math.max(0, bandUse.genres.indexOf(useGenre(style)))];
}
function useText(p, style) {
  const u = useOf(p, style), g = u >= 5 && bandUse.genres.indexOf(useGenre(style));
  return u >= 5 ? `Similar changes in about 1 in ${Math.round(1000 / u)} ${g > 0 ? bandUse.genres[g] + ' ' : ''}songs` : '';
}
transport.on(() => emit());

// ── the jam loop ──
let cur = null; // { song, changes: [{bar, half}], bars }
function changesOf(bars) {
  const out = [];
  bars.forEach((tok, b) => { const n = String(tok).split(',').length; for (let h = 0; h < n; h++) out.push({ bar: b, half: h, of: n }); });
  return out;
}

// ── Browser Take Recorder (band mix + optional MiniFuse/mic into 16-bit 48 kHz WAV for REAPER) ──
function encodeTakeWav(chunksL, chunksR, sampleRate = 48000) {
  const totalFrames = chunksL.reduce((s, c) => s + (c ? c.length : 0), 0);
  const dataBytes = totalFrames * 4;
  const buf = new ArrayBuffer(44 + dataBytes);
  const view = new DataView(buf);
  const writeStr = (off, s) => { for (let i = 0; i < s.length; i++) view.setUint8(off + i, s.charCodeAt(i)); };
  writeStr(0, 'RIFF');
  view.setUint32(4, 36 + dataBytes, true);
  writeStr(8, 'WAVEfmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 2, true);
  view.setUint32(24, Math.round(sampleRate), true);
  view.setUint32(28, Math.round(sampleRate) * 4, true);
  view.setUint16(32, 4, true);
  view.setUint16(34, 16, true);
  writeStr(36, 'data');
  view.setUint32(40, dataBytes, true);
  let pos = 44;
  for (let ci = 0; ci < chunksL.length; ci++) {
    const l = chunksL[ci], r = chunksR[ci] || l;
    if (!l) continue;
    for (let i = 0; i < l.length; i++) {
      const vl = Math.max(-1, Math.min(1, l[i]));
      const vr = Math.max(-1, Math.min(1, r[i] ?? vl));
      view.setInt16(pos, vl < 0 ? Math.round(vl * 32768) : Math.round(vl * 32767), true);
      view.setInt16(pos + 2, vr < 0 ? Math.round(vr * 32768) : Math.round(vr * 32767), true);
      pos += 4;
    }
  }
  return new Uint8Array(buf);
}

const RECORDER_WORKLET_SRC = `
class IvTakeRecProcessor extends AudioWorkletProcessor {
  constructor() {
    super();
    this.cap = 4096;
    this.pos = 0;
    this.bufL = new Float32Array(this.cap);
    this.bufR = new Float32Array(this.cap);
    this.stopped = false;
    this.port.onmessage = (e) => {
      if (e.data && e.data.flush) {
        this.flush();
        this.stopped = true;
        this.port.postMessage({ flushed: true });
      }
    };
  }
  flush() {
    if (!this.pos) return;
    const l = this.bufL.slice(0, this.pos);
    const r = this.bufR.slice(0, this.pos);
    this.pos = 0;
    this.port.postMessage({ l, r }, [l.buffer, r.buffer]);
  }
  process(inputs) {
    if (this.stopped) return false;
    const inp = inputs[0];
    if (!inp || !inp.length) return true;
    const inL = inp[0];
    const inR = inp[1] || inp[0];
    if (!inL) return true;
    for (let i = 0; i < inL.length; i++) {
      this.bufL[this.pos] = inL[i];
      this.bufR[this.pos] = inR[i];
      this.pos++;
      if (this.pos >= this.cap) this.flush();
    }
    return true;
  }
}
registerProcessor('iv-take-rec', IvTakeRecProcessor);
`;

const recorder = (() => {
  const subs = new Set();
  const loadedCtxs = typeof WeakSet !== 'undefined' ? new WeakSet() : null;
  let recording = false, startedAt = 0, sampleRate = 48000, peak = 0;
  let chunksL = [], chunksR = [];
  let mixNode = null, recNode = null, bandTap = null, micStream = null, micSource = null, tickTimer = 0;
  let latest = null, lastError = '';

  const notify = () => {
    const st = getState();
    subs.forEach((f) => { try { f(st); } catch {} });
    try { window.dispatchEvent(new CustomEvent('iv-take', { detail: st })); } catch {}
  };

  function getState() {
    const sec = recording ? Math.max(0, (performance.now() - startedAt) / 1000) : (latest ? latest.seconds : 0);
    return {
      recording,
      seconds: +sec.toFixed(1),
      peak: +peak.toFixed(3),
      hasTake: !!latest,
      error: lastError,
      withMic: !!micStream,
    };
  }

  function clear() {
    if (latest?.url) { try { URL.revokeObjectURL(latest.url); } catch {} }
    latest = null;
    chunksL = [];
    chunksR = [];
    peak = 0;
    lastError = '';
    notify();
  }

  async function ensureWorklet(ctx) {
    if (loadedCtxs && loadedCtxs.has(ctx)) return;
    const blobUrl = URL.createObjectURL(new Blob([RECORDER_WORKLET_SRC], { type: 'application/javascript' }));
    try {
      await ctx.audioWorklet.addModule(blobUrl);
      if (loadedCtxs) loadedCtxs.add(ctx);
    } finally {
      URL.revokeObjectURL(blobUrl);
    }
  }

  async function start({ includeMic = true } = {}) {
    if (recording) return getState();
    lastError = '';
    try {
      transport.unlock();
      await transport.ensure();
      const ctx = transport.ctx;
      if (!ctx || !ctx.audioWorklet) throw new Error('AudioWorklet recorder is unavailable in this browser');
      sampleRate = ctx.sampleRate || 48000;
      await ensureWorklet(ctx);

      chunksL = [];
      chunksR = [];
      peak = 0;

      mixNode = ctx.createGain();
      mixNode.gain.value = 1;
      recNode = new AudioWorkletNode(ctx, 'iv-take-rec', {
        numberOfInputs: 1,
        numberOfOutputs: 0,
        channelCount: 2,
        channelCountMode: 'explicit',
      });
      recNode.port.onmessage = (e) => {
        const d = e.data || {};
        if (d.l && d.r) {
          chunksL.push(d.l);
          chunksR.push(d.r);
          for (let i = 0; i < d.l.length; i += 8) {
            const p = Math.max(Math.abs(d.l[i]), Math.abs(d.r[i]));
            if (p > peak) peak = p;
          }
        }
      };

      bandTap = transport.outputGate || transport.node;
      if (bandTap) bandTap.connect(mixNode);

      if (includeMic && navigator.mediaDevices?.getUserMedia) {
        try {
          micStream = await navigator.mediaDevices.getUserMedia({
            audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false },
          });
          micSource = ctx.createMediaStreamSource(micStream);
          // Connect live input strictly into the capture mixer (never ctx.destination, avoiding feedback)
          micSource.connect(mixNode);
        } catch {
          micStream = null;
          micSource = null;
        }
      }

      mixNode.connect(recNode);
      recording = true;
      startedAt = performance.now();
      tickTimer = setInterval(() => { if (recording) notify(); }, 500);
      notify();
      return getState();
    } catch (err) {
      lastError = (err && err.message) || String(err || 'Recorder failed');
      await stop();
      return getState();
    }
  }

  async function stop() {
    if (tickTimer) { clearInterval(tickTimer); tickTimer = 0; }
    if (recNode) {
      await new Promise((resolve) => {
        const prev = recNode.port.onmessage;
        const t = setTimeout(resolve, 180);
        recNode.port.onmessage = (e) => {
          prev && prev(e);
          if (e.data && e.data.flushed) { clearTimeout(t); resolve(); }
        };
        try { recNode.port.postMessage({ flush: true }); } catch { clearTimeout(t); resolve(); }
      });
    }
    try { if (bandTap && mixNode) bandTap.disconnect(mixNode); } catch {}
    try { if (micSource) micSource.disconnect(); } catch {}
    try { if (mixNode) mixNode.disconnect(); } catch {}
    try { if (recNode) recNode.disconnect(); } catch {}
    try { if (micStream) micStream.getTracks().forEach((tr) => tr.stop()); } catch {}
    bandTap = null; micSource = null; mixNode = null; recNode = null; micStream = null;

    const wasRecording = recording;
    recording = false;
    if (wasRecording && chunksL.length) {
      if (latest?.url) { try { URL.revokeObjectURL(latest.url); } catch {} }
      const bytes = encodeTakeWav(chunksL, chunksR, sampleRate);
      const frames = Math.max(0, (bytes.byteLength - 44) / 4);
      const blob = typeof Blob !== 'undefined' ? new Blob([bytes], { type: 'audio/wav' }) : null;
      latest = {
        bytes,
        blob,
        url: blob && typeof URL !== 'undefined' && URL.createObjectURL ? URL.createObjectURL(blob) : '',
        sampleRate,
        seconds: +(frames / sampleRate).toFixed(2),
        peak: +peak.toFixed(3),
        createdAt: new Date().toISOString(),
      };
    }
    chunksL = [];
    chunksR = [];
    notify();
    return latest;
  }

  function download(name) {
    if (!latest?.blob) return false;
    const d = new Date();
    const pad = (n) => String(n).padStart(2, '0');
    const stamp = `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}-${pad(d.getHours())}${pad(d.getMinutes())}${pad(d.getSeconds())}`;
    const fname = name || `interval-take-${stamp}.wav`;
    if (globalThis.IntervalStore?.saveBlob) {
      globalThis.IntervalStore.saveBlob(latest.blob, fname);
      return true;
    }
    if (typeof document !== 'undefined' && latest.url) {
      const a = document.createElement('a');
      a.href = latest.url;
      a.download = fname;
      document.body.appendChild(a);
      try { a.click(); } finally { setTimeout(() => a.remove(), 500); }
      return true;
    }
    return false;
  }

  return {
    start,
    stop,
    clear,
    download,
    state: getState,
    lastTake: () => latest,
    subscribe: (fn) => { if (typeof fn !== 'function') return () => {}; subs.add(fn); return () => subs.delete(fn); },
    _encodeWav: encodeTakeWav,
  };
})();

const needBandV2 = song => !window.IntervalBandV2 && typeof document !== 'undefined' &&
  (prefs.engine !== 'classic' || song?.trackV2Id === 'v2:low-tide' || __mods.transport.liveDuet(song?.[__mods.arranger.rehearsal]?.jam));
async function playLoop(spec) {
  jamNonce = (Date.now() & 0xffffff) | 1;
  startN++;
  const song = withMoments(loopSong(spec), spec);
  wake();
  const token = (playToken = {});
  if (needBandV2(song)) {
    await Promise.race([ensureBandV2().catch(() => null), new Promise((r) => (cancelWait = r))]);
    cancelWait = null;
    if (token !== playToken) return false;
  }
  const band = __mods.transport.playbackBand(song);
  if (!soundsReady(band, song.rigId)) { loading = true; emit(); await Promise.race([ensureSounds(band, 20000, song.rigId), new Promise((r) => (cancelWait = r))]); loading = false; emit(); if (token !== playToken) return false; }
  cur = { song, spec, changes: changesOf(spec.bars), bars: spec.bars };
  return (await transport.play(song, { from: 0, loop: true, countIn: spec.countIn ? 1 : 0, ...(spec.gap ? { gap: spec.gap } : {}), alive: () => token === playToken })) !== false;
}
/** Live edit while playing (tempo, style, players, key): keeps the bar position. */
function updateLoop(patch = {}, nextPass = false) {
  if (!cur) return;
  // A transfer ending changes one chord, never the timing or the mix.
  // Leave the scheduled performance alone, including queued releases.
  if (cur.spec.preview) {
    if (cur.spec.lesson && transport.playing && Number.isFinite(patch.tempo)) {
      cur.song = { ...cur.song, tempo:patch.tempo };
      transport.update(cur.song);
    }
    if (nextPass && cur.spec.preview === 'handoff' && transport.playing && patch.song) {
      cur.song = transport.song = {...cur.song,sections:structuredClone(patch.song.sections)};
    }
    return;
  }
  const spec = { ...cur.spec, ...patch };
  if (cur.mode === 'song') {
    const s = withMoments(buildSong(spec.song, spec), spec);
    cur.spec = spec;
    if (transport.playing) ensureSounds(s.band);
    cur.song = s; cur.changes = sectionChanges(s);
    if (transport.playing && transport.song) {
      const cycle = transport.cycle;
      if (cur.hold?.cycle !== cycle || (patch.song && !nextPass)) cur.hold = null;
      if (nextPass && (spec.loop || spec.loopSong)) {
        cur.hold ||= {cycle, sections:transport.song.sections};
      } else if (!cur.hold) {
        transport.update(s);
        return;
      } else {
        // A tempo or mixer change before the seam still needs the
        // current chords. Restore the pending pass after rebuilding it.
        transport.update({...s,sections:cur.hold.sections});
      }
      transport.song = s;
    }
    return;
  }
  const song = withMoments(loopSong(spec), spec);
  cur.spec = spec;
  if (patch.bars) { cur.changes = changesOf(patch.bars); cur.bars = patch.bars; }
  if (transport.playing) ensureSounds(song.band);
  cur.song = song;
  if (transport.playing && transport.song && transport.opts && transport.opts.loop) transport.update(song);
}
let playToken = null, loading = false, cancelWait = null;
/** Stop, or cancel a start that is still waiting for its sounds. */
function stop() { playToken = null; if (cancelWait) { cancelWait(); cancelWait = null; } if (loading) { loading = false; emit(); } if (transport.playing) transport.stop(); }
/** leave release v1: leaving a place lets the music go over about a beat instead of cutting it. The app calls this
 *  (through its stopAll) only when something is playing: whatever the engine is sounding fades out over `ms` and nothing
 *  new starts. For that long, a plain stopNotes() (the app's own stop, which follows) must not cut the fade short. */
let releasing = 0;
function release(ms = 400) {
  noteGeneration++;
  const f = Math.max(40, Math.min(1200, Math.round(ms) || 400));
  playToken = null; if (cancelWait) { cancelWait(); cancelWait = null; } if (loading) { loading = false; emit(); }
  if (!transport.node) return 0;
  releasing = performance.now() + f;
  if (transport.playing) transport.stop(f); else transport.stopInternal(f);
  return f;
}

/** Where the loop is: bar of the progression, beat, which chord change, or the count-in. */
function position() {
  const p = transport.playing ? transport.position() : null;
  if (!p || !cur) return null;
  const arr = p.arr;
  if (p.inCountIn || !p.mark) {
    const beat = arr ? Math.floor(Math.max(0, p.countInElapsed ?? p.sec) / arr.secPerBeat) : 0;
    return { counting: true, beat: beat % (arr ? arr.beatsPerBar : 4), beats: arr ? arr.beatsPerBar : 4 };
  }
  const m = p.mark;
  if (cur.mode === 'song') return songPosition(p, arr, m);
  let barStart = m.t;
  for (const x of arr.marks) if (x.bar === m.bar) { barStart = x.t; break; }
  const inBar = Math.max(0, Math.min(0.999, (p.sec - barStart) / arr.barSec));
  const n = cur.bars.length;
  const bar = ((m.bi % n) + n) % n;
  const half = m.seg ?? 0;
  let change = 0;
  for (let i = 0; i < cur.changes.length; i++) if (cur.changes[i].bar === bar && cur.changes[i].half === half) { change = i; break; }
  const steps = Math.round(arr.barSec / (arr.secPerBeat / (gridFor(cur.song.style, cur.song.meter).sub)));
  return { counting: false, mark: m, bar, loopBar: m.bi, half, change, inBar, beat: Math.floor(inBar * arr.beatsPerBar), beats: arr.beatsPerBar, steps, step: Math.floor(inBar * steps), tempo: cur.song.tempo };
}

/** Drum hits the listener has heard since the last call: [{ lane, v, bar, at (0..1 of the bar), reps }]. Lights follow the real arrangement,
 *  so chance, repeats and conditions show exactly as they play. */
let heardArr = null, heardSec = 0;
function drumsHeard() {
  const p = transport.playing ? transport.position() : null;
  if (!p || !p.arr || !cur) { heardArr = null; return []; }
  const arr = p.arr, now = p.sec;
  if (arr !== heardArr) {
    // a new loop cycle starts its clock again; an edit while playing keeps it
    if (!heardArr) heardSec = now - 0.03;
    else if (now < heardSec - 0.25) heardSec = -1e-3;
    heardArr = arr;
  }
  if (now <= heardSec) return [];
  const out = [];
  for (const e of arr.events) {
    if (e.t > now) break;
    if (e.t <= heardSec || e.inst !== 'drums') continue;
    let m = null;
    for (const x of arr.marks) { if (x.t <= e.t + 1e-6) m = x; else break; }
    const bstart = m ? (arr.marks.find((y) => y.bar === m.bar) || m).t : 0;
    out.push({ lane: e.p, v: e.v, bar: m ? m.bi : 0, at: Math.max(0, (e.t - bstart) / arr.barSec), t: e.t });
  }
  heardSec = now;
  return out;
}


// ── songs: the songwriter's half of the band ──
const Q_MIN = { min: '', m7: '7', m9: '9', m6: '6', m11: '11', madd9: 'add9', dim: '°', dim7: '°7', m7b5: 'ø7', mmaj7: 'maj7' };
const Q_MAJ = { maj: '', 7: '7', maj7: 'maj7', 9: '9', maj9: 'maj9', 6: '6', 69: '69', 13: '13', sus2: 'sus2', sus4: 'sus4', '7sus4': '7sus4', add9: 'add9', 5: '5', aug: '+', aug7: '+7', '7b9': '7b9', '7#9': '7#9', maj7s11: 'maj7#11' };
const SCALE_DEG = [0, 2, 4, 5, 7, 9, 11];
/** A band chord ({ root, q, bass } relative to the tonic) as a Roman token: "V7/7", "bVIImaj7", "ii7". */
function romanOf(c) {
  if (!c) return null;
  const minor = c.q in Q_MIN;
  const deg = __mods.theory.degreeOf(c).replace('♭', 'b').replace('♯', '#');
  const acc = deg.match(/^[b#]?/)[0], num = deg.slice(acc.length);
  let t = acc + (minor ? num.toLowerCase() : num) + (minor ? Q_MIN[c.q] : (Q_MAJ[c.q] ?? ''));
  if (c.bass != null && mod12(c.bass) !== mod12(c.root)) {
    const b = mod12(c.bass);
    const i = SCALE_DEG.indexOf(b);
    t += '/' + (i >= 0 ? String(i + 1) : 'b' + String(SCALE_DEG.indexOf(mod12(b + 1)) + 1));
  }
  return t;
}
/** One token per bar ("ii7,V7" when a bar changes twice); empty bars hold the chord before. */
function sectionTokens(sec, prevTok = 'I') {
  const out = [];
  let last = prevTok;
  for (let b = 0; b < sec.bars; b++) {
    const cell = (sec.chords && sec.chords[b]) || [null];
    const toks = cell.map((c) => (c ? (last = romanOf(c)) : last));
    out.push(toks.join(','));
  }
  return out;
}
// The transport can already be preparing the next cycle. Use its audible
// position, not the scheduler's latest arrangement, for the playing chart.
function soundingMarks() {
  return transport.playing && cur ? transport.position()?.arr?.marks || null : null;
}
function soundingSections(song, only) {
  const sections = song.sections.map(() => []);
  for (const { si, segs } of __mods.arranger.soundingBars(song, { only }).bars)
    sections[si].push(segs.map(romanOf).join(','));
  return sections;
}
function soundingTokens(song, si, only) {
  return soundingSections(song, only)[si]?.flatMap(bar => bar.split(',')) || [];
}
/** Parse one Roman token (as the chord picker writes them) into a band chord. */
const chordOf = (tok) => rn(tok)[0][0];
const ivTonic = (name) => {
  const L = 'CDEFGAB'.indexOf(String(name)[0]);
  const a = /[♭b]$/.test(String(name).slice(1)) ? -1 : /[♯#]$/.test(String(name).slice(1)) ? 1 : 0;
  return { letter: Math.max(0, L), acc: a };
};
function sectionChanges(s) {
  return s.sections.map((sec) => {
    const out = [];
    for (let b = 0; b < sec.bars; b++) { const n = ((sec.chords && sec.chords[b]) || [null]).length; for (let h = 0; h < n; h++) out.push({ bar: b, half: h, of: n }); }
    return out;
  });
}
/** The song as the band will play it: key, tempo and players from Interval; the beat from the Rhythm Station. */
function withResponse(s, spec) {
  if (spec.responseState && !spec.ensemble) {
    const {voice} = spec.responseState;
    // Apply only to the performance copy, after the band's player mix.
    // Loading, the renderer and exports must all see the same instrument.
    if (['moonlight','meta','ep','piano'].includes(voice)) s.band.keys.voice = voice;
    s[__mods.arranger.rehearsal] = {jam:spec.responseState};
  }
  return s;
}
function buildSong(src, spec) {
  const s = normalizeSong(structuredClone(src));
  const context = src[scoreSource];
  if (context?.sections && context.signature === JSON.stringify([src.key, src.meter, src.sections]))
    s[scoreSource] = { ...context, signature: null, sections: normalizeSong({ ...s, sections: context.sections }).sections };
  else if (spec.source === 'stage' && spec.loop) s[scoreSource] = true;
  if (spec.ensemble === true) s[__mods.arranger.rehearsal] = true;
  else if (spec.ensemble?.conversation === true || spec.ensemble?.taste === true) {
    const { memory, foreground, conversation, taste } = spec.ensemble;
    s[__mods.arranger.rehearsal] = { conversation: conversation === true, memory: memory === true,
      ...(taste === true && { taste:true }),
      ...(taste === true && ['steady','responsive'].includes(spec.ensemble.response)
        && {response:spec.ensemble.response}),
      foreground: Array.isArray(foreground) ? foreground.filter(n =>
        Number.isFinite(n?.b) && Number.isFinite(n.d) && n.d > 0).map(({b,d,midi}) =>
        ({ b, d, midi: Number.isFinite(midi) ? midi : undefined })) : [] };
  }
  else if (spec.ensemble?.memory === true) s[__mods.arranger.rehearsal] = { memory: true };
  if (spec.tonic) s.key = { tonic: tonicName(spec.tonic), mode: MODE_FROM_SCALE[spec.scale] || s.key.mode };
  // Changing the Stage speed scales the whole performance, including
  // written changes of tempo. Recompute from the untouched chart each time.
  if (spec.source === 'stage' && spec.tempo > 0 && spec.tempo !== s.tempo) {
    const ratio = spec.tempo / s.tempo;
    for (const sec of s.sections) if (sec.tempo != null) sec.tempo *= ratio;
    if (s[scoreSource]?.sections) s[scoreSource].ratio = (s[scoreSource].ratio ?? 1) * ratio;
  }
  if (spec.tempo) s.tempo = spec.tempo;
  s.style = prefs.style;
  const st = STYLES[s.style] || STYLES.pop;
  if (!METERS[s.meter]) s.meter = st.meters[0];
  for (const k of ['drums', 'bass', 'gtr', 'keys', 'synth']) {
    const p = prefs.players[k], b = s.band[k];
    if (!p) continue;
    b.on = !!p.on; b.vol = p.vol;
    if (k === 'drums') b.kit = kitId(p.kit);
    else { b.voice = p.voice; if (p.part) b.part = p.part; if (p.strum) b.strum = p.strum; }
  }
  s.room = s.room ?? prefs.room;
  s.master = 1.6;
  if (prefs.rig) s.rigId = prefs.rig;
  const bid = prefs.beatId, beat = bid && prefs.beats[bid];
  if (beat) {
    s.patterns = { ...(s.patterns || {}), [bid]: fitBeat(beat, gridFor(s.style, s.meter).steps) };
    for (const sec of s.sections) if (!sec.beat) sec.beat = bid;
    for (const sec of s[scoreSource]?.sections || []) if (!sec.beat) sec.beat = bid;
  }
  return withResponse(s, spec);
}
// band moments v1: in Jam the band may do something of its own on a later pass (jamDirector in the arranger).
// prefs.moments 'off' plays every pass as written. One nonce per press of Play, so a live edit keeps the same plan.
let jamNonce = 1;
const withMoments = (s, spec) => {
  const IM = window.IntervalMoments;
  if (IM && prefs.moments !== 'off' && typeof s.direct !== 'function' && !spec?.preview) {
    s.direct = IM.jamDirector(__mods, s, jamNonce);
    s.direct.autoJam = true;
  }
  return withResponse(s, spec);
};
/** The moment the band is in now ('mosh', 'halftime', 'stop', ...), or null: for the screen. */
function momentNow() {
  try {
    if (!cur || !transport.playing || !cur.song || !cur.song.direct || !cur.song.direct.at || !transport.arr) return null;
    const p = transport.position(); if (!p || !p.mark || p.inCountIn) return null;
    // Use the pass reaching the speakers, even during lookahead. Ask
    // about the same section (or looping song) used by Transport.build.
    if (p.mark.response && cur.song.direct.autoJam) return null;
    const opts = transport.opts;
    if (!opts.loop && !opts.loopSong) return null;
    return cur.song.direct.at(p.arr === transport.arr ? transport.cycle : transport.cycle - 1,
      p.mark.bar, opts.loop ? {only:opts.from || 0} : {});
  } catch (e) { return null; }
}
const sessionRows = __mods.progressions.sessions;
const jamLibrary = sessionRows || PROGRESSIONS_LIB;
function desktopShuffle(song) {
  return prefs.engine !== 'classic' && sessionRows?.some(p => p.track === song.trackV2Id);
}
async function prepareSession(s, spec, token) {
  if (!desktopShuffle(s) || !window.IntervalBandV2?.sessionCue || __mods.transport.liveDuet(s[__mods.arranger.rehearsal]?.jam)) return null;
  loading = true; emit();
  try {
    const job = import('/dev/src/band/desktop-shuffle.mjs').then(m => m.prepare(transport, s, spec));
    return await Promise.race([job, new Promise(r => (cancelWait = r))]);
  } catch (e) { console.warn('Session unavailable. Using Band v2.', e); return null; }
  finally {
    if (token === playToken) { cancelWait = null; loading = false; emit(); }
  }
}
async function playSong(spec) {
  jamNonce = (Date.now() & 0xffffff) | 1;
  startN++;
  const s = withMoments(buildSong(spec.song, spec), spec);
  // Pointerdown may already have unlocked the context before click.
  const fresh = !transport.ready && !transport.node;
  wake();
  const token = (playToken = {});
  if (needBandV2(s)) {
    await Promise.race([ensureBandV2().catch(() => null), new Promise((r) => (cancelWait = r))]);
    cancelWait = null;
    if (token !== playToken) return false;
  }
  // The desktop trio already includes the amp and room. Do not block its
  // first downbeat on a second guitar bank and a second amp. Keep regular
  // loading for other parts and for any unavailable or incompatible pack.
  const openSession = desktopShuffle(s) ? await prepareSession(s, spec, token) : null;
  if (token !== playToken) return false;
  const response = spec.responseState || s[__mods.arranger.rehearsal]?.jam || s.jamResponse;
  const needsLead = ['trade','responsive'].includes(response?.choice?.mode);
  const trioOnly = openSession && !s.band.keys.on && !s.band.synth.on && !needsLead;
  // On first Play the samples can be cached before the amp has a node.
  // Only after attachment can needsLoad tell us which model is missing.
  const band = __mods.transport.playbackBand(s);
  const gtr = band.gtr;
  if (!trioOnly && !transport.node && transport.ready && gtr?.on && REC_FOR.gtr[gtr.voice] === 'electric' && window.IntervalAmp?.needsLoad) {
    // Overlap the downloads with attachment. The regular readiness check
    // below still gates playback, including when this first request fails.
    window.IntervalAmp.prefetch?.(transport.ctx, gtr.voice, s.rigId);
    soundsReady(band, s.rigId);
    await Promise.race([transport.ready, new Promise((r) => (cancelWait = r))]);
    if (token !== playToken) return false;
    cancelWait = null;
    // The two model imports can occupy the realtime thread for several
    // callbacks. Only park a brand-new, empty output after gesture unlock.
    // transport.play calls ensure() to resume before reading the clock.
    const c = transport.ctx;
    if (fresh && !transport.playing && !transport.gen && c?.state === 'running' &&
        (c.playbackStats || c.playoutStats) && window.IntervalAmp.needsLoad(gtr.voice, s.rigId)) {
      // Do not wait on the browser here. It can defer suspension while
      // changing devices. Stop must still be able to cancel preparation.
      try { c.suspend().catch(() => {}); } catch {}
    }
  }
  const studioStart = !!(s[__mods.arranger.rehearsal]?.response || spec.responseState?.choice) && window.IntervalQuality?.is('audio','studio');
  if (!trioOnly && (!soundsReady(band, s.rigId) || studioStart)) {
    loading = true; emit();
    try {
      await Promise.race([ensureSounds(band, 20000, s.rigId, {studioStart}), new Promise((r) => (cancelWait = r))]);
    } finally {
      if (token === playToken) { cancelWait = null; loading = false; emit(); }
    }
    if (token !== playToken) return false;
  }
  cur = { mode: 'song', song: s, spec: { ...spec }, changes: sectionChanges(s), bars: [] };
  return (await transport.play(s, { openSession, steadySession: spec.responseState?.choice?.mode === 'steady', jump: spec.jump, from: spec.from || 0, loop: !!spec.loop, loopSong: !spec.loop && !!spec.loopSong, countIn: spec.countIn ? 1 : 0, alive: () => token === playToken })) !== false;
}
function songPosition(p, arr, m) {
  const si = m.si;
  let barStart = m.t;
  for (const x of arr.marks) if (x.bar === m.bar) { barStart = x.t; break; }
  const inBar = Math.max(0, Math.min(0.999, (p.sec - barStart) / arr.barSec));
  const bar = m.bi;
  // A split lands on the arranger's beat boundary, e.g. beat three in 3/4.
  const half = m.seg ?? 0;
  const ch = cur.changes[si] || [];
  let change = 0;
  for (let i = 0; i < ch.length; i++) if (ch[i].bar === bar && ch[i].half === half) { change = i; break; }
  const steps = Math.round(arr.barSec / (arr.secPerBeat / gridFor(cur.song.style, cur.song.meter).sub));
  return { counting: false, mark: m, section: si, bar, loopBar: bar, half, change, inBar, beat: Math.floor(inBar * arr.beatsPerBar), beats: arr.beatsPerBar, steps, step: Math.floor(inBar * steps), tempo: cur.song.tempo };
}
/** A new song: blank, from a template, or from the loop Jam is playing (one section). */
function newSong(kind, { tonic, scale, tempo, meter, bars, name, one, keepKey, roleId } = {}) {
  let s;
  const mode = MODE_FROM_SCALE[scale] || 'major';
  const key = tonic ? tonicName(tonic) : 'C';
  const m = meter ? `${meter.n}/${meter.d}` : '4/4';
  if (kind && kind.startsWith('v2:')) {
    const res = resolveTrack(kind);
    s = res && res.kind === 'v2' ? buildTrackV2Song(res.track, { keepKey, tonic, scale, roleId }) : makeSong('Untitled song', key, mode, prefs.style, m, [section('Verse', 'I V vi IV', 8, 3)]);
  } else if (kind && kind.startsWith('template:')) {
    const t = TEMPLATES.find((x) => x.id === kind.slice(9));
    s = t ? t.make() : makeSong('Untitled song', key, mode, prefs.style, m, [section('Verse', 'I V vi IV', 8, 3)]);
    s.title = t ? t.name : 'Untitled song';
  } else if (kind === 'loop' && bars && bars.length) {
    const prog = { bars: rn(bars.join(' ')) };
    const n = bars.length < 4 ? bars.length * Math.ceil(4 / bars.length) : bars.length;
    s = one
      ? makeSong(name || 'Untitled song', key, mode, prefs.style, m, [section('Verse', prog, n, 3)], { tempo })
      : makeSong(name ? `${name} song` : 'Untitled song', key, mode, prefs.style, m, [section('Verse', prog, n, 2), section('Chorus', prog, n, 4)], { tempo });
  } else {
    s = makeSong('Untitled song', key, mode, prefs.style, m, [section('Verse', 'I vi IV V', 8, 2), section('Chorus', 'IV I V vi', 8, 4)], { tempo });
  }
  // A fresh loop starts in the current room. Named arrangements keep
  // their own mix, and subsequent edits belong to the saved song.
  if (kind === 'loop') s.room = prefs.room;
  // A newly opened desktop shuffle starts with the trio. Leave saved
  // songs and subsequent keyboard choices alone.
  if (desktopShuffle(s) && s.key.mode === 'major' && s.tempo >= 84 && s.tempo <= 144) s.band.keys.on = false;
  s = normalizeSong(s);
  const id = newSongId();
  saveSong(id, s, true);
  emit();
  return id;
}
function newSongId() {
  return 'song-' + (globalThis.crypto?.randomUUID?.() || Date.now().toString(36) + '-' + Math.random().toString(36).slice(2));
}
// Insert and select together. A rejected write leaves the original active.
function keepNewSong(song, beat = null) {
  checkBars(song);
  const next = loadPrefs();
  // A restored version can need a private copy of a deleted or edited beat.
  // Insert both in the same write, and never overwrite an existing pattern.
  if (beat) {
    const key = song.beatId;
    if (!key || typeof key !== 'string' || Object.hasOwn(next.beats, key)) return null;
    next.beats = { ...next.beats, [key]: structuredClone(beat) };
    next.beatId = key;
  }
  const id = newSongId();
  next.songs = { ...next.songs, [id]: structuredClone(song) };
  next.songId = id;
  if (!writeBand(next)) return null;
  adoptLibrary(next, id, true);
  return id;
}
function saveSong(id, s, select = false) {
  checkBars(s);
  const next = loadPrefs();
  checkBars(next.songs[id]);
  // Compare the exact persisted song, ignoring unrelated library/mixer changes.
  const base = drafts.has(id) ? drafts.get(id).base :
    id === prefs.songId ? activeBase : JSON.stringify(prefs.songs[id]);
  const revision = drafts.has(id) ? drafts.get(id).revision :
    id === prefs.songId ? activeRevision : prefs._songRev?.[id];
  const conflict = JSON.stringify(next.songs[id]) !== base || next._songRev?.[id] !== revision;
  const song = structuredClone(s);
  next.songs = { ...next.songs, [id]: song };
  if (select) next.songId = id;
  const ok = !conflict && writeBand(next);
  setDraft(id, ok ? null : { id, song, base, revision, conflict });
  if (ok && !pendingWrite) clearEdit(id);
  const selected = select ? id : prefs.songId;
  adoptLibrary(ok ? next : prefs, selected, selected === id);
  if (!ok && selected === id) activeBase = base;
  return ok;
}
function deleteSong(id, { unusedPreset = false } = {}) {
  const disk = loadPrefs();
  const base = id === prefs.songId ? activeBase : JSON.stringify(prefs.songs[id]);
  const revision = id === prefs.songId ? activeRevision : prefs._songRev?.[id];
  if (drafts.has(id) || JSON.stringify(disk.songs[id]) !== base || disk._songRev?.[id] !== revision) return false;
  // Opening another track may have refreshed the library since the caller
  // decided to discard an untouched preset. Recheck the latest copy.
  if (unusedPreset && (!disk.songs[id]?.preset || disk.songs[id].edited)) return false;
  delete disk.songs[id];
  if (disk.songId === id) disk.songId = null;
  if (!writeBand(disk)) return false;
  adoptLibrary(disk, prefs.songId === id ? null : prefs.songId);
  emit();
  return true;
}
function useSong(id) {
  const disk = loadPrefs();
  if (id && !disk.songs[id] && !drafts.has(id)) return false;
  if (!drafts.has(id)) { disk.songId = id; writeBand(disk); }
  // Explicitly choosing the current song also picks up edits from another
  // tab. Passive storage events keep the active editor. Drafts win in both.
  adoptLibrary(disk, id, true);
  emit();
  return true;
}
function rescueSong(id, key) {
  const draft = key ? recovered.get(key) : drafts.get(id);
  if (!draft) return null;
  const saved = keepNewSong({ ...draft.song, title: draft.song.title + ' copy' });
  if (saved) {
    if (key) {
      if (IntervalStore.getJSON(key)?.revision === draft.revision) IntervalStore.remove(key);
      recovered.delete(key);
    } else { setDraft(id, null); clearEdit(id); }
    adoptLibrary(loadPrefs(), saved, true);
  }
  return saved;
}
// Two float channels alone reach 115 MB at five minutes, before the
// offline graph, buffer copies and PCM encoding. MIDI has no audio buffer.
const loopExportLimit = 300;
// Stored practice plans can accelerate at the start of a pass. The menu,
// exported audio and MIDI tempo map all use this sequence.
function loopTempos(song, passes, tempo = song.tempo) {
  const p = song.practice;
  let boost = 0;
  return Array.from({length:passes}, (_,pass) => {
    if (pass && p?.speed && pass % (p.speedEvery || 2) === 0)
      boost = Math.min((p.speedMax || 240) - tempo, boost + (p.speedStep || 4));
    return Math.min(240,tempo+boost);
  });
}
function prepareExport(s, spec, audio, ending = true) {
  const arranger = __mods.arranger, spice = s.spice ?? prefs.spice ?? 0;
  // The brain may still be loading. Save the arc now, then give every
  // pass the same private conductor, including when the arc is flat.
  const arc = window.__ivConductor?.arc ?? prefs.arc ?? 'flat';
  let conductor;
  const A = {
    rehearsal:arranger.rehearsal,
    arrange(song, opts) {
      conductor ??= new window.IntervalBrain.EnergyConductor({arc});
      return arranger.arrange(song,{...opts,conductor});
    }
  };
  // Capture settings before any download. A live state can include DOM
  // references and callbacks, but only the plain choice belongs in a score.
  const state = s[A.rehearsal]?.jam;
  if (state) s[A.rehearsal] = { jam:{choice:state.choice && {...state.choice}} };
  if (spec.loopExport === undefined)
    return () => A.arrange(s, {ending, direct:s.directOnce, spice});
  const {section,passes} = spec.loopExport || {};
  if (!Number.isInteger(section) || !s.sections[section] || ![1,2,4,8].includes(passes))
    throw new RangeError('Choose a section and 1, 2, 4 or 8 passes.');
  return () => window.IntervalBrain.planJamLoops(A, s, section, loopTempos(s,passes), spice, audio ? loopExportLimit : Infinity);
}
const fileBase = (s, {loopExport:l}) =>
  ((s.title || 'song').replace(/[^\w\- ]+/g, '').trim().replace(/\s+/g, '-').toLowerCase() || 'song') +
  (l ? '-section-' + (l.section+1) + '-' + l.passes + 'x' : '');
/** Through Claude's save prompt when Interval runs as an artifact (WAV and MIDI travel in a zip there), a plain download in a browser tab. */
async function exportMidi(src, spec) {
  if (needBandV2()) await ensureBandV2().catch(() => null);
  const s = buildSong(src, spec);
  const compile = prepareExport(s,spec,false);
  await __mods.styles.ensureTurns();
  if (!window.IntervalBrain) throw new Error('Couldn’t load the arrangement. Try exporting again.');
  const plan = compile(), name = fileBase(s,plan);
  return saveFiles([{ name: name + '.mid', blob: midiBlob(s, plan) }], name + '-midi.zip');
}
/** The song as a WAV blob (and how it was rendered): `amp: false` keeps the engine's own amp whatever the tier. */
async function renderSong(src, spec, onProgress, { amp = true, stems } = {}) {
  const { plan, ...rendered } = await renderMix(buildSong(src, spec), spec, onProgress, amp, stems);
  return rendered;
}
async function renderMix(s, spec, onProgress, amp, stems) {
  if (needBandV2()) await ensureBandV2().catch(() => null);
  // Snapshot the selected performance and signal path before any async load.
  // One private event list drives every renderer and the companion MIDI.
  const compile = prepareExport(s,spec,true,!stems);
  const config = configMessage({ ...s, clickVol: 0 });
  if (spec && spec.direct) s.directOnce = spec.direct; // band moments v1: a plan for this one render (dev/tools/listen_ab.py.txt --moment); a saved song is rendered as written
  const b = s.band;
  const zones = [];
  // Loading export samples must not switch the live amp under a playing song.
  await ensureSounds(b, 9000, null, { offline: true });
  if (!window.IntervalBrain) throw new Error('Couldn’t load the arrangement. Try exporting again.');
  config.rigId ||= window.IntervalBrain.rigForStyle?.(config.style, config.voices.gtr, 'gtr');
  const plan = compile();
  if (RECORDED_KITS[b.drums.kit] && kitState[b.drums.kit] === 'ready') { zones.push(kitMessage(await loadKit(b.drums.kit))); if (kitState.perc === 'ready') zones.push(kitMessage(await loadKit('perc'))); }
  for (const inst of ['keys', 'gtr', 'bass', 'synth']) { const id = b[inst] && REC_FOR[inst][b[inst].voice]; if (id && b[inst].on && instState[id] === 'ready' && !zones.some((z) => z.id === id)) zones.push(await instMessage(id, instHd[id] === 'ready' ? HD_INSTS[id] : id)); }
  if (b.bass.on && b.bass.voice === 'upright' && instHd.upright === 'ready') zones.push(await instMessage('upright', 'upright-hd')); // quality v5
  if (b.bass.on && b.bass.voice === 'pick' && instHd.pick === 'ready') zones.push(await instMessage('pick', 'pick-hd')); // band glue v1
  for (const id of rhythmSets(b)) if (instState[id] === 'ready') zones.push(await instMessage(id));
  // A missing optional string model leaves the ordinary guitar bank playable.
  const syn = needsSynth(b) ? (await fetchSynth().catch(err => { if (needsSynth(b, false)) throw err; return ''; })) + '\n' : '';
  // Native Jam prints the same performance at two fader settings, without a closing hit.
  return stems ? stems(s, plan, config, pass) : pass(config, onProgress, amp);
  async function pass(config, onProgress, amp = true) {
    // Both tiers play electric guitar through a capture (slim in Standard, full in Studio). Anything
    // that stops that (no offline worklet, the captures unavailable, an error part-way) falls back to the engine alone
    let blob = null, amped = false, roomed = false;
    // quality v5: and in studio sound every song is saved in the recorded room or hall it is heard in
    const withAmp = amp && b.gtr.on && REC_FOR.gtr[b.gtr.voice] === 'electric';
    if (withAmp || config.studio) {
      try { const r = await renderWavAmped(s, syn + window.__ENGINE_SRC, config, zones, onProgress, withAmp, plan); if (r) { blob = r.blob; amped = r.amp; roomed = r.room; } }
      catch (e) { try { console.warn('[interval] the studio render failed; the engine renders alone:', e && e.message); } catch {} }
    }
    if (!blob) blob = await renderWav(s, syn + window.__ENGINE_SRC, config, zones, onProgress, plan);
    return { song: s, blob, amped, room: roomed, plan };
  }
}
async function exportWav(src, spec, onProgress) {
  const mix = buildSong(src, spec);
  if (!Object.values(mix.band).some(part => part.on && part.vol > 0))
    throw new Error('All parts are silent. Turn up a part or export MIDI alone.');
  const { song: s, blob, plan } = await renderMix(mix, spec, onProgress, true);
  const name = fileBase(s,plan);
  return saveFiles([{ name: name + '.wav', blob }, { name: name + '.mid', blob: midiBlob(s, plan) }], name + '.zip');
}

// ── single notes and drums for the rest of Interval ──
let slot = 0, lastSlotUsed = -1;
const DRUM = { kick: 'K', snare: 'S', rim: 'X', hat: 'H', open: 'O', ride: 'R' };
let voiceReady = false, noteGeneration = 0, scoreAttack = 0;
function voiceSong() {
  // when the band isn't playing, notes use the recorded acoustic and the recorded kit
  return { key: { tonic: 'C', mode: 'major' }, room: 0.3, master: 1.5, band: { drums: { on: true, kit: kitId(prefs.players.drums.kit), vol: 0.8 }, bass: { on: true, voice: 'finger', vol: 0.8 }, gtr: { on: true, voice: singleVoice(), vol: 0.8, part: 'strum', pan: 0 }, keys: { on: true, voice: 'piano', vol: 0.7, part: 'pad' } } };
}
// pc-uke-5 + Conv 10 U2: a ukulele's notes and chords play the recorded uke (High-G / Low-G / D-tuning) or the dedicated mahogany baritone ukulele voice (D3–G3–B3–E4)
function singleVoice() {
  let I = null; try { I = window.IntervalInstruments && window.IntervalInstruments.current(); } catch {}
  if (I && I.family === 'ukulele' && I.tuning) {
    if (I.tuning.id === 'ukuleleBaritone' && REC_FOR.gtr.baritone) return 'baritone';
    if (REC_FOR.gtr.uke) return 'uke';
  }
  return I && I.instrument && I.instrument.nylon && GTR_VOICES.nylon && typeof REC_FOR !== 'undefined' && REC_FOR.gtr && REC_FOR.gtr.nylon ? 'nylon' : 'acoustic';
}
let voiceWas = null, voiceWait = null;
function primeVoice() {
  if (voiceReady === true) return true;
  if (voiceReady === 'pending') return false;
  voiceReady = 'pending';
  let gtrWait = [];
  try { gtrWait = ensureInsts({ gtr: { on: true, voice: singleVoice() }, keys: { on: false }, bass: { on: false } }); } catch {}
  voiceWait = Promise.all([
    transport.ensure(),
    Promise.race([Promise.all(gtrWait), new Promise((r) => setTimeout(r, 1200))]),
  ]).then(() => {
    if (!transport.playing) transport.configure(voiceSong());
    voiceReady = true;
    if (isMachine(kitId(prefs.players.drums.kit))) ensureSynth().catch(() => {});
    return true;
  }, () => { voiceReady = false; return false; });
  return false;
}
function frameIn(delay) {
  // live notes go in as soon as the engine can take them (the Feel layer's margin), not on the transport's 30 ms horizon;
  // an event that arrives late simply plays at the start of the next render block
  const F = window.IntervalFeel, m = F && F.liveMargin ? F.liveMargin() : 0.03;
  return Math.ceil((transport.ctx.currentTime + m) * transport.sr) + Math.round(Math.max(0, delay) * transport.sr);
}
/** rhythm engine v1 (one clock): the engine frame for audio-clock time T (seconds on the band's context), exactly:
 *  a drill that keeps time on this context hears each sound on the frame it counted, not a margin early. A time that
 *  has already gone plays as soon as the engine can take it. */
function frameAt(T) { const f0 = frameIn(0), f = Math.round(T * transport.sr); return f < f0 ? f0 : f; }
const feelScheduled = (f, midi, vel, inst) => { try { const F = window.IntervalFeel; if (F && F.noteScheduled) F.noteScheduled({ ctx: transport.ctx, frame: f, sr: transport.sr, midi, vel, inst }); } catch {} };
/** A plucked note `delay` seconds from now. Returns false when the engine isn't ready (Interval then uses its own synth). */
function note(midi, delay = 0, { vel = 0.7, dur = 1.6, str = null, at = null, exact = false, releaseAt, contact } = {}) {
  if (voiceReady !== true) {
    wake(); warmGuitar(); primeVoice();
    if (voiceReady === 'pending' && voiceWait && typeof AudioWorkletNode !== 'undefined') {
      const t0 = performance.now();
      const generation = noteGeneration;
      voiceWait.then((ok) => {
        if (generation !== noteGeneration) return;
        if (!ok || !transport.ctx || transport.ctx.state !== 'running') return;
        const dt = (performance.now() - t0) / 1000;
        note(midi, Math.max(0, delay - dt), { vel, dur, str, at, exact, releaseAt, contact });
      });
      return true;
    }
    return false;
  }
  if (!transport.ctx || transport.ctx.state !== 'running') return false;
  const fr = () => (at != null ? frameAt(at) : frameIn(delay));
  // the instrument in the player's hands chooses the voice: a bass sounds the recorded bass
  let I = null; try { I = window.IntervalInstruments && window.IntervalInstruments.current(); } catch {}
  if (I && I.voice === 'bass') {
    // High C and extended-range bass tunings exceed the old sample limits.
    // The engine can use its modelled bass when a recording is unavailable.
    const f = fr(), n = Math.max(0, Math.min(127, midi)), off = f + Math.round(Math.max(0.25, Math.min(4, dur)) * transport.sr);
    transport.post({ type: 'events', gen: transport.gen, list: [{ inst: 'bass', k: 'on', n, v: Math.min(1, vel * 1.05), art: 'pluck', f }, { inst: 'bass', k: 'off', n, f: off }] }, null, contact);
    feelScheduled(f, n, vel, 'bass');
    return true;
  }
  { const want = singleVoice(); if (voiceWas === null) { voiceWas = want; if (want !== 'acoustic') try { ensureInsts({ gtr: { on: true, voice: want }, keys: { on: false }, bass: { on: false } }); } catch {} } if (want !== voiceWas && !transport.playing) { voiceWas = want; try { const vs = voiceSong(); transport.configure(vs); ensureSounds(vs.band).then(() => { if (!transport.playing) transport.configure(voiceSong()); }, () => {}); } catch {} } }
  // the hand v1: a caller that knows which string plays the note names it (a lesson's example does): the note is that
  // string's recording and stops what the string was sounding. Otherwise six slots in turn, as before.
  const s = Number.isInteger(str) && str >= 0 && str < 6 ? str : slot++ % 6; lastSlotUsed = s;
  const f = fr(), n = Math.max(28, Math.min(96, midi)); strumRing[s] = ((n % 12) + 12) % 12;
  // a banjo's head damps fast: the recorded acoustic, choked a little, until a free banjo set is in the pack
  if (I && I.family === 'banjo') { transport.post({ type: 'events', gen: transport.gen, list: [{ inst: 'gtr', k: 'pluck', s, n, v: Math.min(1, vel * 1.15), mute: 0.32, f }] }, null, contact); feelScheduled(f, n, vel, 'gtr'); return true; }
  const evs = [{ inst: 'gtr', k: 'pluck', s, n, v: Math.min(1, vel * 1.1), mute: 0, f }];
  if (exact && s === str && Number.isFinite(releaseAt)) {
    // Round the absolute boundary once. A moving third ends on the very
    // sample where its replacement starts. A late load can miss a note.
    const end = Math.round(releaseAt * transport.sr);
    if (end <= f) return true;
    releasing = 0; // A stop during the previous place's fade now owns this score.
    evs[0].scoreAttack = ++scoreAttack;
    evs.push({ inst: 'gtr', k: 'damp', s, fast: dur < 0.3, f: end, scoreAttack });
  } else if (exact && dur > 0 && dur < 0.75) evs.push({ inst: 'gtr', k: 'damp', s, fast: dur < 0.3, f: f + Math.round(Math.max(0.04, dur) * transport.sr) });
  transport.post({ type: 'events', gen: transport.gen, list: evs }, null, contact && { ...contact, dur });
  feelScheduled(f, n, vel, 'gtr');
  return true;
}
/** A chord strummed `delay` seconds from now by the hand (the hand v1), for everything outside the band: a chord tapped,
 *  a lesson's demo, Practice. Each note sounds on its own string (the string's own recording, and a second strum
 *  re-strikes the same strings), the sweep runs at a player's speed in the direction asked, every string comes from one
 *  recorded dynamic, and strings the chord does not use are stopped. `roll` of 30 ms or more a string is a deliberate
 *  slow roll and is kept. Returns false when the engine isn't ready (callers then do as they did). */
const strumRing = [null, null, null, null, null, null]; // the pitch class each string was last given (by a strum or a named-string note)
function strumChord(midis, delay = 0, { vel = 0.7, down = true, dur = 1.6, roll = 0, strings = null, at = null, exact = false, chunk = false, contact } = {}) {
  if (chunk) return chunkStroke(midis, delay, { vel, at });
  // rhythm engine v1 (one clock, ADR-050): `at` = the stroke's moment on the band's audio clock; every string then goes
  // on its exact frame (frameAt), as a counted click does. Without it, a delay from now, as before.
  const fAt = (sec) => (at != null ? frameAt(at + sec) : frameIn(sec));
  // pc-uke-5: a ukulele strums its strings in their order on the neck, whatever their pitch (a re-entrant G is struck
  // first, though it sounds above the C), so a chord's notes are given strings here when the caller did not: each note
  // a string of its own, the fewest frets between them (Am, 2000 on high G: the A on string 4, the A on string 1)
  if (!strings) { let U = null; try { U = window.IntervalInstruments && window.IntervalInstruments.current(); } catch {} if (U && U.family === 'ukulele' && Array.isArray(U.midi) && U.midi.length <= 5) strings = ukeStrings([].concat(midis).filter((m) => Number.isFinite(m)), U.midi.map((m) => m + (U.capo || 0))); }
  // `strings`: each note's string (0 the lowest), when the caller knows the fingering; the notes are then taken low string to high
  const named = Array.isArray(strings) && strings.length === [].concat(midis).length && new Set(strings).size === strings.length && strings.every((x) => Number.isInteger(x) && x >= 0 && x < 6)
    ? [].concat(midis).map((m, i) => [m, strings[i]]).filter((p) => Number.isFinite(p[0])).sort((a, b) => a[1] - b[1]) : null;
  const notes = named ? named.map((p) => p[0]) : [].concat(midis).filter((m) => Number.isFinite(m)).sort((a, b) => a - b);
  // A named stroke can be rendered as separate voices. Keep the string
  // from its fingering even when the audio engine rotates through slots.
  const single = i => {
    const pos = named && contact?.positions.find(p => p.s === named[i][1]);
    return pos ? { board: contact.board, ...pos, dir: contact.dir } : undefined;
  };
  if (notes.length < 2) return notes.length ? note(notes[0], delay, { vel, dur, str: named ? named[0][1] : (Array.isArray(strings) ? strings[0] : null), at, exact, contact: single(0) }) : false;
  if (voiceReady !== true) {
    wake(); warmGuitar(); primeVoice();
    if (voiceReady === 'pending' && voiceWait && typeof AudioWorkletNode !== 'undefined') {
      const t0 = performance.now();
      const generation = noteGeneration;
      voiceWait.then((ok) => {
        if (generation !== noteGeneration) return;
        if (!ok || !transport.ctx || transport.ctx.state !== 'running') return;
        const dt = (performance.now() - t0) / 1000;
        strumChord(midis, Math.max(0, delay - dt), { vel, down, dur, roll, strings, at, exact, contact });
      });
      return true;
    }
    return false;
  }
  if (!transport.ctx || transport.ctx.state !== 'running') return false;
  let I = null; try { I = window.IntervalInstruments && window.IntervalInstruments.current(); } catch {}
  // a bass or a banjo keeps its own single-note voice
  if (I && (I.voice === 'bass' || I.family === 'banjo')) {
    const g = roll || 0.014;
    let ok = true;
    notes.forEach((_, i) => {
      const j = down ? i : notes.length - 1 - i;
      ok = note(notes[j], delay + i * g, { vel: vel * (1 - i * 0.04), dur, at: at != null ? at + i * g : null, exact, contact: single(j) }) && ok;
    });
    return ok;
  }
  { const want = singleVoice(); if (voiceWas === null) { voiceWas = want; if (want !== 'acoustic') try { ensureInsts({ gtr: { on: true, voice: want }, keys: { on: false }, bass: { on: false } }); } catch {} } if (want !== voiceWas && !transport.playing) { voiceWas = want; try { const vs = voiceSong(); transport.configure(vs); ensureSounds(vs.band).then(() => { if (!transport.playing) transport.configure(voiceSong()); }, () => {}); } catch {} } }
  // each note's string: low to high across the strings, in the lowest position that can hold the chord
  const open = I && I.strings === 6 && Array.isArray(I.midi) ? I.midi.map((m) => m + (I.capo || 0)) : null;
  let str = named ? named.map((p) => p[1]) : null;
  if (!str && open && notes.length <= 6) { let best = 1e9; for (let mask = 0; mask < 64; mask++) { const set = []; for (let k = 0; k < 6; k++) if (mask & (1 << k)) set.push(k); if (set.length !== notes.length) continue;
    let cost = 0; for (let i = 0; i < set.length && cost < 1e8; i++) { const fr = notes[i] - open[set[i]]; cost = fr < 0 || fr > 22 ? 1e9 : cost + fr; } if (cost < best) { best = cost; str = set; } } }
  if (!str) str = notes.map((m, i) => Math.min(5, Math.max(0, 6 - notes.length) + i));
  const d = down ? 'D' : 'U', n = notes.length, v0 = Math.max(0.05, Math.min(1, vel * 1.1)), H = __mods.arranger.hand;
  const gap = roll >= 0.03 ? roll : H.gap[d] * (exact ? 1 : (0.92 + Math.random() * 0.16)) * Math.pow(10, -(27 * Math.log10(Math.max(0.2, v0) / 0.7)) / 60);
  const sw = H.sweep(d, n, gap, 27 * Math.log10(Math.max(0.2, v0) / 0.7), null), offs = roll >= 0.03 ? notes.map((_, j) => j * gap) : sw.offs;
  // the middle of the sweep on the moment asked, when there is time (on the clock there always is: it is ahead)
  const span = offs[n - 1], t0 = at != null ? (roll >= 0.03 ? 0 : -span / 2) : roll >= 0.03 ? delay : Math.max(0, delay - span / 2);
  const list = [], used = new Set(str), f0 = fAt(t0);
  // a string this stroke leaves alone is stopped only when what it is sounding does not belong: a stroke of four
  // strings or more states a chord, and a note outside it stops; a smaller stroke is part of whatever is ringing and
  // stops only a note a semitone from one of its own
  const pcs = new Set(notes.map((m) => ((m % 12) + 12) % 12)), rub = (p) => pcs.has((p + 1) % 12) || pcs.has((p + 11) % 12);
  for (let s = 0; s < 6; s++) if (!used.has(s) && strumRing[s] != null && !pcs.has(strumRing[s]) && (notes.length >= 4 || rub(strumRing[s]))) { list.push({ inst: 'gtr', k: 'damp', s, fast: true, f: f0 }); strumRing[s] = null; }
  for (let j = 0; j < n; j++) { const i = down ? j : n - 1 - j, m = Math.max(28, Math.min(96, notes[i])), f = fAt(t0 + offs[j]), v = Math.max(0.05, Math.min(1, v0 * Math.pow(10, sw.dbs[j] / 27)));
    list.push({ inst: 'gtr', k: 'pluck', s: str[i], n: m, v, lv: v0, mute: 0, f });
    if (exact && dur > 0 && dur < 0.75) list.push({ inst: 'gtr', k: 'damp', s: str[i], fast: dur < 0.3, f: f + Math.round(Math.max(0.05, dur) * transport.sr) });
    feelScheduled(f, m, vel, 'gtr'); lastSlotUsed = str[i]; strumRing[str[i]] = ((m % 12) + 12) % 12; }
  transport.post({ type: 'events', gen: transport.gen, list }, null, named && contact ? { ...contact, dur } : undefined);
  return true;
}
/** Conv 10 U2: percussive palm-muted ukulele "chunk" dead-note stroke (chokes ringing strings & triggers UkeChunkVoice). */
function chunkStroke(midis, delay = 0, { vel = 0.72, at = null } = {}) {
  if (voiceReady !== true) {
    wake(); warmGuitar(); primeVoice();
    if (voiceReady === 'pending' && voiceWait && typeof AudioWorkletNode !== 'undefined') {
      const t0 = performance.now();
      const generation = noteGeneration;
      voiceWait.then((ok) => {
        if (generation !== noteGeneration) return;
        if (!ok || !transport.ctx || transport.ctx.state !== 'running') return;
        const dt = (performance.now() - t0) / 1000;
        chunkStroke(midis, Math.max(0, delay - dt), { vel, at });
      });
      return true;
    }
    return false;
  }
  if (!transport.ctx || transport.ctx.state !== 'running') return false;
  const arr = [].concat(midis || []).filter((m) => Number.isFinite(m));
  const refMidi = arr.length ? arr[Math.floor(arr.length / 2)] : 64;
  { const want = singleVoice(); if (voiceWas === null) { voiceWas = want; if (want !== 'acoustic') try { ensureInsts({ gtr: { on: true, voice: want }, keys: { on: false }, bass: { on: false } }); } catch {} } if (want !== voiceWas && !transport.playing) { voiceWas = want; try { const vs = voiceSong(); transport.configure(vs); ensureSounds(vs.band).then(() => { if (!transport.playing) transport.configure(voiceSong()); }, () => {}); } catch {} } }
  const f = at != null ? frameAt(at) : frameIn(delay);
  strumRing.fill(null);
  transport.post({ type: 'events', gen: transport.gen, list: [{ inst: 'gtr', k: 'chunk', n: Math.max(40, Math.min(88, refMidi)), v: Math.max(0.08, Math.min(1, vel)), f }] });
  feelScheduled(f, refMidi, vel, 'gtr');
  return true;
}
/** pc-uke-5: the strings of a few-string neck that hold these notes, one string each, with the fewest frets (0 to 15)
 *  between them; null if they cannot be held. */
function ukeStrings(notes, open) {
  const n = notes.length, S = open.length; if (!n || n > S) return null;
  let best = null, bc = 1e9;
  const pick = (i, used, acc, cost) => {
    if (cost >= bc) return;
    if (i === n) { bc = cost; best = acc.slice(); return; }
    for (let s = 0; s < S; s++) { if (used & (1 << s)) continue; const f = notes[i] - open[s]; if (f < 0 || f > 15) continue; acc.push(s); pick(i + 1, used | (1 << s), acc, cost + f + (f > 0 ? 0.5 : 0)); acc.pop(); }
  };
  pick(0, 0, [], 0);
  return best;
}
/** Bend (or slide) the note sounding in slot `s` to `semi` semitones from where it started, gliding over `glide` ms.
 *  Recorded voices only; the waveguide fallback ignores it. */
function bend(s, semi = 0, glide = 20, contact) {
  if (!transport.ctx || transport.ctx.state !== 'running' || !(s >= 0)) return false;
  transport.post({ type: 'events', gen: transport.gen, list: [{ inst: 'gtr', k: 'bend', s, semi: Math.max(-12, Math.min(12, semi)), glide, f: frameIn(0) }] }, null, contact);
  return true;
}
/** Choke what slot `s` is sounding ('bass' chokes the bass voice): a touch that became a pan (neck-pan v1). */
function damp(s, fast = true) {
  if (!transport.ctx || transport.ctx.state !== 'running') return false;
  const e = s === 'bass' ? { inst: 'bass', k: 'off', n: -1, f: frameIn(0) } : s >= 0 ? { inst: 'gtr', k: 'damp', s, fast, f: frameIn(0) } : null;
  if (!e) return false;
  transport.post({ type: 'events', gen: transport.gen, list: [e] });
  return true;
}
function drum(name, delay = 0, vel = 0.8, at = null) {
  if (!primeVoice() || !transport.ctx || transport.ctx.state !== 'running') return false;
  const e = name === 'click' || name === 'accent' ? { inst: 'click', k: 'tick', accent: name === 'accent', v: vel } : DRUM[name] ? { inst: 'drums', k: 'hit', p: DRUM[name], v: vel } : null;
  if (!e) return false;
  if (e.inst === 'click') wantClick();
  const f = at != null ? frameAt(at) : frameIn(delay);
  transport.post({ type: 'events', gen: transport.gen, list: [{ ...e, f }] });
  if (e.inst === 'click') feelScheduled(f, -1, vel, 'click');
  return true;
}
/** rhythm engine v1: a click or drum on audio-clock time T exactly (see frameAt). */
const drumAt = (name, T, vel = 0.8) => drum(name, 0, vel, T);
const noteAt = (midi, T, o = {}) => note(midi, 0, { ...o, at: T });
/** The recorded clicks load the first time a click wants them (about 100 KB); until then the tick is synthesized. */
function wantClick() { const v = clickVoice(); if (v === 'W' || v === 'V') ensureKit('click'); }
/** rhythm engine v1 (one clock): play a plan (a function of the pass number returning one loop, as groove.js `plan`
 *  writes it) on the band's transport. One transport plays one thing: a band that is playing stops. */
async function playPlan(planFn, o = {}) {
  stop();
  wantClick();
  const vs = voiceSong();
  const song = { ...vs, tempo: o.tempo || 120, clickVol: o.clickVol ?? 0.7, band: o.drums === false ? vs.band : vs.band };
  if (o.drums !== false) ensureKits(song.band);
  cur = null;
  await transport.play(song, { from: 0, loop: true, plan: planFn });
  return true;
}
/** rhythm engine v1: the shared clock as the rest of Interval reads it (frames leave the speaker at nowFrame). */
const clock = {
  get ctx() { return transport.ctx; }, get sr() { return transport.sr; },
  nowFrame: () => transport.nowFrame(), frameAt, heardSec: () => (transport.ctx ? transport.nowFrame() / transport.sr : 0),
  position: () => (transport.playing ? transport.position() : null), get planning() { return !!(transport.playing && transport.opts && transport.opts.plan); },
};
/** One drum hit now (row pads, step edits). */
function hit(lane, v = 0.85) {
  if (!primeVoice() || !transport.ctx || transport.ctx.state !== 'running') { transport.ensure().catch(() => {}); return false; }
  const f = frameIn(0);
  transport.post({ type: 'events', gen: transport.gen, list: [{ inst: 'drums', k: 'hit', p: lane, v, f }] });
  feelScheduled(f, -1, v, 'drums');
  return true;
}
/** A beat that starts as the style's own groove at an energy level. */
function styleBeat(style = prefs.style, meter = '4/4', energy = prefs.energy, groups = null) {
  const st = STYLES[style] || STYLES.pop;
  const m = st.meters.includes(meter) || METERS[meter] ? meter : st.meters[0];
  const s = makeSong('x', 'C', 'major', style, m, [section('x', { bars: [[{ root: 0, q: 'maj' }]] }, 1, energy)], {});
  if (groups) s.groups = groups;
  return { ...beatFromStyle(s, energy, 0), name: `${st.name} groove` };
}

/** Silence notes started with note()/drum() (Interval stopping an example). Leaves a playing band alone. */
function stopNotes(ms) {
  noteGeneration++;
  if (transport.playing || !transport.node || performance.now() < releasing) return; // leave release v1
  transport.stopInternal(ms > 0 ? ms : 60);
}
function unlock(prime = true) { transport.unlock(); if (prime) primeVoice(); }
function setVolume(v) {
  if (!Number.isFinite(v)) return;
  transport.volume = Math.min(1, Math.max(0, v));
  transport.session?.setVolume(transport.volume);
  transport.muted = transport.volume === 0;
  if (transport.outputGate) transport.outputGate.gain.value = transport.muted ? 0 : 1;
  transport.node?.port.postMessage({ type: 'monitor', volume: transport.volume });
}
transport.on(() => { if (!transport.playing && voiceReady === true) transport.configure(voiceSong()); });

// ── the library, in Interval's numerals ──
/** One library token (or Interval numeral) → the numeral Interval's chord reader understands.
 *  Colour tones fold into the nearest chord it knows (G9 reads as G7, Cadd9 as C). */
// a chord with no third (a power chord, a sus) takes the quality its root has in the key's own mode,
// so I5 in E minor reads as E Aeolian, not as an E major chord borrowed from somewhere
const MODE_STEPS = { major: [0, 2, 4, 5, 7, 9, 11], minor: [0, 2, 3, 5, 7, 8, 10], dorian: [0, 2, 3, 5, 7, 9, 10], phrygian: [0, 1, 3, 5, 7, 8, 10], lydian: [0, 2, 4, 6, 7, 9, 11], mixolydian: [0, 2, 4, 5, 7, 9, 10], locrian: [0, 1, 3, 5, 6, 8, 10], harmonicMinor: [0, 2, 3, 5, 7, 8, 11], melodicMinor: [0, 2, 3, 5, 7, 9, 11] };
const RN_SEMIS = { I: 0, II: 2, III: 4, IV: 5, V: 7, VI: 9, VII: 11 };
function thirdIn(mode, acc, num) {
  const st = MODE_STEPS[mode] || MODE_STEPS.major;
  const r = (RN_SEMIS[num.toUpperCase()] + (acc === '♭' ? -1 : acc === '♯' ? 1 : 0) + 12) % 12;
  const has = (x) => st.includes((r + x) % 12);
  return has(3) && !has(4) ? 'min' : has(4) ? 'maj' : null;
}
function ivNumeral(tok, mode) {
  const m = /^([b#♭♯]?)([IViv]+)([^/]*)/.exec(String(tok).trim());
  if (!m) return 'I';
  const acc = m[1] === 'b' || m[1] === '♭' ? '♭' : m[1] === '#' || m[1] === '♯' ? '♯' : '';
  let num = m[2];
  const sfx = m[3];
  const upper = num === num.toUpperCase();
  let q = '';
  if (/^(5|sus2|sus4|7sus4|9sus4|add9|sus)$/.test(sfx) && mode) {
    const third = thirdIn(mode, acc, num);
    num = third === 'min' ? num.toLowerCase() : third === 'maj' ? num.toUpperCase() : num;
    return acc + num + (/7/.test(sfx) ? '7' : '');
  }
  if (/^(sus2|sus4)$/.test(sfx)) { num = num.toUpperCase(); q = sfx; }
  else if (/^\+$/.test(sfx)) q = '+';
  else if (/^(7|9|13|7b9|7#9|7sus4|\+7)$/.test(sfx)) q = '7';
  else if (/^(maj7|maj9|maj7#11)$/.test(sfx)) q = upper ? 'maj7' : '';
  else if (/^(11)$/.test(sfx)) q = '7';
  else if (/^(°|°7|ø|ø7)$/.test(sfx)) q = sfx === 'ø' ? 'ø7' : sfx;
  return acc + num + q;
}
/** A library entry as an Interval Jam form: one numeral per chord change, with each change's length in bars. */
function ivForm(p) {
  const bars = [], dur = [], full = [];
  for (const tok of p.roman.trim().split(/\s+/)) {
    const parts = tok.split(',');
    for (const t of parts) { bars.push(ivNumeral(t, p.mode)); dur.push(1 / parts.length); full.push(t); }
  }
  // major- and minor-family progressions fit any key of that family; modal ones ask for their mode
  const modal = !['major', 'minor', 'harmonicMinor'].includes(p.mode);
  return { id: 'lib:' + p.id, name: p.name, scale: modal ? SCALE_FROM_MODE[p.mode] : undefined, mode: /minor|dorian|phrygian|locrian/i.test(p.mode) ? 'minor' : 'major', bars, dur, full, roman: p.roman.trim().split(/\s+/), lib: p, get idea() { return p.why; }, style: p.style, tempo: p.tempo };
}
/** Chord names of a library entry in a key. */
function chordsIn(p, tonic) {
  const key = { tonic: tonicName(tonic), mode: p.mode };
  const names = rn(p.roman).map((bar) => bar.map((c) => (c ? chordName(c, key) : '–')).join(' '));
  return names.filter((t, i) => i === 0 || t !== names[i - 1]).join(' · ');
}
/** Real chord names for each change of a form's full tokens (G9, not the G7 Interval's reader works with). */
function changeNames(full, tonic, mode) {
  const key = { tonic: tonicName(tonic), mode: MODE_FROM_SCALE[mode] || mode || 'major' };
  return full.map((t) => { try { return chordName(rn(t)[0][0], key); } catch { return ''; } });
}
/** Interval numeral → the band's Roman token. */
const rnToken = (n) => String(n).replace(/♭/g, 'b').replace(/♯/g, '#');

// L2/L3 Schema v2 lazy tracks-v2.json loader, alias resolver & non-destructive contrasting preview
let tracksV2Data = null, tracksV2Wait = null;
function hydrateTracksV2(data) {
  if (data && Array.isArray(data.tracks)) tracksV2Data = data;
  return tracksV2Data;
}
function ensureTracksV2() {
  if (tracksV2Data) return Promise.resolve(tracksV2Data);
  if (tracksV2Wait) return tracksV2Wait;
  if (typeof fetch !== 'function') return Promise.resolve(null);
  tracksV2Wait = fetch('tracks-v2.json?v=@@HASH:tracks-v2.json@@')
    .then((r) => { if (!r.ok) throw new Error('tracks-v2 ' + r.status); return r.json(); })
    .then((d) => { tracksV2Data = d; emit(); return d; })
    .catch(() => { tracksV2Wait = null; return null; });
  return tracksV2Wait;
}
function resolveTrack(idOrAlias) {
  const q = String(idOrAlias || '').trim();
  if (!q) return null;
  const low = q.toLowerCase();
  if (tracksV2Data && Array.isArray(tracksV2Data.tracks)) {
    for (const tr of tracksV2Data.tracks) {
      if (tr.id.toLowerCase() === low || (tr.aliases || []).some((a) => a.toLowerCase() === low)) return { kind: 'v2', track: tr };
    }
  }
  const tplId = low.startsWith('tpl:') ? q.slice(4) : q;
  const tpl = TEMPLATES.find((t) => t.id.toLowerCase() === tplId.toLowerCase());
  if (tpl) return { kind: 'tpl', template: tpl };
  const pid = low.startsWith('prog:') || low.startsWith('lib:') ? q.slice(q.indexOf(':') + 1) : q;
  const pr = progById(pid);
  if (pr) return { kind: 'prog', prog: pr };
  return null;
}
const asTonic = (t) => (typeof t === 'string' ? t : tonicName(t));
function formatInvitation(entry, tonic, mode) {
  if (!entry?.invitation?.template) return '';
  const key = { tonic: asTonic(tonic || entry.key.tonic), mode: MODE_FROM_SCALE[mode] || mode || entry.key.mode || 'major' };
  // {cN} counts bars across the whole track (S-M, 13 Dec), so an invitation can name a chorus or a key change.
  // No earlier template indexed past its first section, so their text is unchanged.
  const bars = (entry.sections || []).flatMap((sc) => rn(sc.roman || 'I'));
  return entry.invitation.template.replace(/\{([cr])(\d+)\}/g, (_, kind, idx) => {
    const ch = bars[Number(idx) % bars.length]?.[0];
    if (!ch) return '';
    if (kind === 'r') return __mods['theory'].pcName(__mods['theory'].tonicPc(key) + ch.root, key);
    return chordName(ch, key);
  });
}
function trackKey({key, keyPolicy}, opts = {}) {
  const keepKey = opts.keepKey && keyPolicy?.transposable;
  const userMode = MODE_FROM_SCALE[opts.scale] || opts.scale;
  const tonic = keepKey && opts.tonic ? asTonic(opts.tonic) : key.tonic;
  const mode = keepKey && userMode && (keyPolicy.allowedModes || [key.mode]).includes(userMode) ? userMode : key.mode;
  return {tonic, mode};
}
function buildTrackV2Song(entry, opts = {}) {
  checkBars(entry);
  const { playerRole, mixChain, parts } = entry;
  const { tonic, mode } = trackKey(entry, opts);
  const secs = (entry.sections || []).map(({ name, roman, bars, energy, mute, parts, beat, fill, prog }) =>
    section(name, roman, bars, energy, {
      mute: { ...mute }, parts: parts && { ...parts }, beat, fill: fill === false ? false : undefined, prog
    })
  );
  const s = makeSong(entry.title, tonic, mode, entry.style || 'pop', entry.metre || '4/4', secs, { tempo: opts.tempo || entry.tempo });
  // A factory track with a seed is the same performance on every load (audit finding: yesterday's version could not be found again).
  if (Number.isInteger(entry.seed) && entry.seed > 0) s.seed = entry.seed;
  if (entry.swing != null) s.swing = entry.swing;
  // Catalogue feel tags describe search results. The former array value
  // sounded Natural but could never select a valid timing in Studio.
  s.feel = entry.timing ?? (Array.isArray(entry.feel) ? 'natural' : entry.feel ?? null);
  if (entry.patterns && typeof entry.patterns === 'object') s.patterns = JSON.parse(JSON.stringify(entry.patterns));
  s.v = 2;
  s.trackV2Id = entry.id;
  s.trackVersion = entry.version || 2;
  s.preset = entry.id;
  if (Array.isArray(entry.grouping) && entry.grouping.length) s.groups = [...entry.grouping];
  if (entry.rigId) s.rigId = entry.rigId;
  if (entry.arc) s.arc = entry.arc;
  if (mixChain) {
    if (typeof mixChain.room === 'number') s.room = mixChain.room;
    if (mixChain.reverb) s.reverb = mixChain.reverb;
    s.mixChain = { ...mixChain };
  }
  if (parts) for (const k of ['drums', 'bass', 'gtr', 'keys', 'synth']) {
    if (parts[k]) s.band[k] = { ...s.band[k], ...parts[k] };
  }
  if (opts.roleId && Array.isArray(playerRole?.options)) {
    const ro = playerRole.options.find(x => x.id === opts.roleId);
    if (ro?.mutePart && s.band[ro.mutePart]) s.band[ro.mutePart].on = false;
    if (ro) s.playerRole = ro.id;
  }
  if (entry.jamResponse?.v === 1 && s.band.keys.on) s.jamResponse = JSON.parse(JSON.stringify(entry.jamResponse));
  s.invitation = formatInvitation(entry, tonic, mode);
  return normalizeSong(s);
}
// Only a stable track ID and a unique authored section ref can open a
// lesson. Never fall through to a similarly named progression or template.
function lessonTrack(id, ref, { key, tempo } = {}) {
  const track = resolveTrack(id)?.track;
  if (!track || track.id !== id || !ref) return null;
  const index = track.sections.findIndex(s => s.ref === ref);
  if (index < 0 || track.sections.some((s,i) => i !== index && s.ref === ref)) return null;
  const section = track.sections[index];
  const [min,max] = track.tempoRange || [40,240];
  const bpm = tempo == null ? track.tempo : Number(tempo);
  if (!Number.isFinite(bpm) || bpm < min || bpm > max) return null;
  const song = buildTrackV2Song(track, { keepKey: !!key, tonic:key, tempo:bpm });
  if (track.sessionProgression) song.band.keys.on = false;
  return { song, index, section, min, max };
}

async function previewTrack(specOrEntry, opts = {}) {
  // Non-destructive contrasting-section preview: never mutates prefs, active song, edits, or undo stack; Stop always wins.
  const previewId = opts.previewId || (typeof specOrEntry === 'string' ? specOrEntry : specOrEntry?.id || specOrEntry?.previewId || 'preview');
  let s, pick = 0;
  if (specOrEntry?.sections && specOrEntry.parts) {
    s = buildTrackV2Song(specOrEntry, opts);
    if (desktopShuffle(s)) s.band.keys.on = false;
    if (s.jamResponse && !opts.responseState) opts = {...opts, responseState:s.jamResponse};
    pick = specOrEntry.previewSection ?? 0;
  } else if (specOrEntry?.kind === 'tpl' && specOrEntry.template) {
    const t = TEMPLATES.find((x) => x.id === specOrEntry.template.id);
    if (!t) return false;
    s = normalizeSong(t.make());
    pick = 1;
  } else if (specOrEntry?.song) {
    s = normalizeSong(structuredClone(specOrEntry.song));
    if (opts.overrideStyle && STYLES[opts.overrideStyle]) {
      s.style = opts.overrideStyle;
      if (opts.swapBand) s.band = defaultBand(opts.overrideStyle);
    }
    if (opts.overrideStrum && s.band?.gtr) { s.band.gtr.on = true; s.band.gtr.part = opts.overrideStrum; }
    if (opts.overrideBeat) {
      const bid = 'prev-' + (opts.overrideBeat.id || 'beat');
      s.patterns = { ...(s.patterns || {}), [bid]: fitBeat(opts.overrideBeat, gridFor(s.style, s.meter).steps) };
      for (const sc of s.sections) sc.beat = bid;
    }
  } else return false;
  // All auditions honour the chosen section, including a one-section save.
  const sectionIndex = Math.max(0, Math.min(s.sections.length - 1, opts.sectionIndex ?? pick));
  const token = (playToken = {});
  withResponse(s, opts);
  s.master = 1.45; // normalized preview loudness
  wake();
  if (needBandV2(s)) {
    await Promise.race([ensureBandV2().catch(() => null), new Promise((r) => (cancelWait = r))]);
    cancelWait = null;
    if (token !== playToken) return false;
  }
  const studioStart = !!opts.responseState?.choice && window.IntervalQuality?.is('audio','studio');
  const openSession = desktopShuffle(s) ? await prepareSession(s, opts, token) : null;
  if (token !== playToken) return false;
  if (!openSession) s.sections = [s.sections[sectionIndex]];
  const band = __mods.transport.playbackBand(s);
  if ((!openSession || band.keys.on || band.synth.on || ['trade','responsive'].includes((opts.responseState || s.jamResponse)?.choice?.mode)) && (!soundsReady(band, s.rigId) || studioStart)) {
    loading = true; emit();
    await Promise.race([ensureSounds(band, 15000, s.rigId, {studioStart}), new Promise((r) => (cancelWait = r))]);
    loading = false; emit();
    if (token !== playToken) return false;
  }
  cur = { mode: 'song', song: s, spec: { preview: previewId, source: 'preview', lesson: !!opts.lesson }, changes: sectionChanges(s), bars: [] };
  const ok = (await transport.play(s, { openSession, steadySession: true, from: openSession ? sectionIndex : 0, loop: true, loopSong: false, countIn: opts.countIn ? 1 : 0, alive: () => token === playToken })) !== false;
  emit();
  return ok;
}

/** A library progression playing on its own, in its own style, for a quick listen (your band settings stay as they are). */
function preview(p, tonic) {
  const entry = p.track && resolveTrack(p.track)?.track;
  if (entry) return previewTrack(entry, { previewId:p.id, keepKey:true, tonic, sectionIndex:0 });
  // trust 2 A2 (F-061): in the entry's own metre (karsilama 9/8, slow128 12/8) and mode (Phrygian dominant is the band's
  // own; SCALE_FROM_MODE is for the shell's context, which has no Phrygian dominant). It passed no metre: 4/4.
  const mt = p.meter ? p.meter.split('/') : null;
  return playLoop({ tonic, scale: MODE_FROM_SCALE[p.mode] ? p.mode : SCALE_FROM_MODE[p.mode] || 'major', tempo: p.tempo, meter: mt ? { n: +mt[0], d: +mt[1] } : null, bars: p.roman.trim().split(/\s+/), title: p.name, style: p.style, players: lineup(p.style, prefs.players), preview: p.id, source: 'preview' });
}

// trust 2 A2 (ADR-068): what Jam would play is Jam's setup (registered by Jam), built by the code that plays it; the
// reader that resolves it (the partner's jamChart) loads with its own script, so the page does not carry it
let jamSource = null;
let _conductor = null;
let bandV2Wait = null;
function ensureBandV2() {
  if (typeof window !== 'undefined' && window.IntervalBandV2) return Promise.resolve(window.IntervalBandV2);
  if (typeof document === 'undefined') return Promise.resolve(null);
  if (!bandV2Wait) {
    bandV2Wait = new Promise((res, rej) => {
      const sc = document.createElement('script');
      sc.src = new URL('band-v2.js?v=@@HASH:band-v2.js@@', document.baseURI).href;
      sc.onload = () => { emit(); res(window.IntervalBandV2 || null); };
      sc.onerror = (e) => { bandV2Wait = null; rej(e); };
      document.head.appendChild(sc);
    });
  }
  return bandV2Wait;
}
// Desktop prepares on entry. The portable player loads on demand in
// playSong, playLoop, previewTrack and exports, or when Listen starts.
if (sessionRows && needBandV2()) ensureBandV2().catch(() => {});

let beatSaveT = 0;
let flushBeat;
addEventListener('pagehide', () => { if (beatSaveT) { clearTimeout(beatSaveT); flushBeat(); } });
window.IntervalBand = {
  sessionRows, jamLibrary, searchJam: options => searchProgressions(options, jamLibrary),
  version: 'v5',
  transport, STYLES, GTR_VOICES, BASS_VOICES, KEYS_VOICES, KITS, GTR_PARTS, STRUM_PRESETS, KEYS_PARTS, RECORDED_KITS,
  SYNTH_VOICES, SYNTH_PARTS, SYNTHS, VOICE_GROUPS, VOICE_HIDDEN, synthRole, ensureSynth, needsSynth,
  get prefs() { return prefs; },
  recordingFiles: __mods.kits.recordingFiles,
  offlinePacks() {
    if (samplePolicy === 'model') return [];
    const p = prefs.players;
    const packs = new Set([REC_FOR.gtr[singleVoice()]]);
    for (const k of ['keys','gtr','bass','synth']) if (p[k]?.on) packs.add(REC_FOR[k][p[k].voice]);
    const paths = [];
    for (const id of packs) if (id) {
      paths.push('inst/'+id);
      if (wantHd(id)) paths.push('inst/'+HD_INSTS[id]);
    }
    for (const id of rhythmSets(p)) paths.push('inst/'+id);
    if (p.bass.on && ['pick','upright'].includes(p.bass.voice) && wantHd('bass'))
      paths.push('inst/'+p.bass.voice+'-hd');
    const kit = RECORDED_KITS[kitId(p.drums.kit)];
    if (p.drums.on && kit) paths.push(kit.file, 'kits/perc');
    return paths;
  },
  setPrefs(patch, { restoring = false } = {}) {
    updatePrefs(b => {
      if ('songs' in patch) {
        Object.values(b.songs || {}).forEach(checkBars);
        Object.values(patch.songs || {}).forEach(checkBars);
      }
      return Object.assign(b, patch);
    });
    // A live room change applies to the selected track. Restoring a snapshot
    // has already restored the track's own room, separately from the default.
    const id = prefs.songId, song = prefs.songs[id];
    if (!restoring && song && Number.isFinite(patch.room) && patch.room !== song.room)
      saveSong(id, { ...song, room: patch.room });
    if (patch.players) prefetchPlayers();
  },
  setPlayer(k, patch) {
    updatePrefs(b => { b.players[k] = { ...b.players[k], ...patch }; }, before => {
      for (const field of Object.keys(patch)) before.players[k][field] = prefs.players[k]?.[field];
    });
  },
  applyStyle, lineup, instState, instHd, chug: () => instState.chug || '', kitState, ensureSounds, isLoading: () => loading,
  get previewing() { return transport.playing && cur && cur.spec.preview ? cur.spec.preview : null; },
  jamFrom: (f) => { jamSource = typeof f === 'function' ? f : null; }, jamSpec: () => (jamSource ? jamSource() : null), buildSong, loopSong, current: () => cur,
  playLoop, updateLoop, momentNow, moments: __mods["styles"].moments, momentBar: __mods["arranger"].momentBar, stop, release, releaseLeft: () => Math.max(0, releasing - performance.now()), position, preview, previewTrack,
  ensureTracksV2, hydrateTracksV2, tracksV2: () => tracksV2Data, resolveTrack, trackKey, buildTrackV2Song, lessonTrack, formatInvitation,
  get playing() { return transport.playing; },
  get looping() { return !!(transport.playing && cur && (transport.session?.requested || transport.song) === cur.song); },
  unlock, note, strum: strumChord, chunk: chunkStroke, drum, hit, drumAt, noteAt, playPlan, clock, clickVoice, stopNotes, setVolume, primeVoice, bend, damp, lastSlot: () => lastSlotUsed,
  drumsHeard, styleBeat, gridFor, fitBeat, regrid, beatOrigin, beatKept, VEL, mountRhythm: null, loadRhythm, kitIcon, KIT_ABOUT, KIT_NAME,
  TEMPLATES: TEMPLATES.map((t) => ({ id: t.id, name: t.name, desc: t.desc, genre: t.genre })),
  barIssue, get songs() { return prefs.songs; }, get songId() { return prefs.songId; },
  loadedInsts: () => instOrder.slice(), INST_KEEP, recorder,
  keepNewSong, rescueSong, soundingMarks, soundingSections, soundingTokens, loopExportLimit, loopTempos,
  get unsavedSong() { return drafts.get(prefs.songId) || drafts.values().next().value || recovered.values().next().value || null; },
  settled,
  get writeConflict() { return writeConflict; },
  clearWriteConflict() { writeConflict = null; emit(); },
  // Discard can win while another tab owns the write lock. Check the
  // originating preview inside the lock, before inserting or selecting.
  commitPreview: (song, current = () => true, beat = null) => exclusive(()=>current() ? keepNewSong(song, beat) : null),
  commitDelete: id => exclusive(()=>deleteSong(id)),
  commitDraft: draft => exclusive(()=>draft.conflict ? rescueSong(draft.id,draft.key) : saveSong(draft.id,draft.song)),
  TEMPLATE_GENRE, newSongId, newSong, saveSong, deleteSong, useSong, usePlayers, barSeconds, defaultBand, METERS, STYLE_GENRE, RHYTHMS, RHYTHM_GENRES, playSong, romanOf, ensureBandText, ensureCatalogue, catalogueReady: () => bandCatDone, useOf, useText, chordOf, sectionTokens, ivTonic, exportMidi, exportWav, renderSong,
  get songPlaying() { return transport.playing && cur && cur.mode === 'song' && (transport.session?.requested || transport.song) === cur.song; },
  saveBeat(id, beat, lazy) {
    if (beatSaveT) { clearTimeout(beatSaveT); if (flushBeat.id !== id) flushBeat(); }
    const prior = beatSaveT ? flushBeat.prior : prefs.beats[id];
    prefs.beats = { ...prefs.beats, [id]: beat };
    flushBeat = () => {
      beatSaveT = 0;
      updatePrefs(b => { b.beats = { ...b.beats, [id]: beat }; }, before => {
        before.beats[id] = prior;
      });
    };
    flushBeat.id = id;
    flushBeat.prior = prior;
    if (lazy) beatSaveT = setTimeout(flushBeat, 400); else flushBeat();
  },
  deleteBeat(id) {
    const prior = beatSaveT && flushBeat.id === id ? flushBeat.prior : prefs.beats[id];
    if (beatSaveT && flushBeat.id === id) { clearTimeout(beatSaveT); beatSaveT = 0; }
    updatePrefs(base => {
      delete base.beats[id];
      if (base.beatId === id) base.beatId = null;
    }, before => { before.beats[id] = prior; });
  },
  useBeat(id) { updatePrefs((b) => { b.beatId = id; return b; }); },
  /** Taps and auditions while the band is stopped play the chosen kit, once it has loaded. */
  refreshVoice() { const k = kitId(prefs.players.drums.kit); return Promise.all([...ensureKits({ drums: { on: true, kit: k } }), ...(isMachine(k) ? [ensureSynth().catch(() => {})] : [])]).catch(() => {}).then(() => { if (!transport.playing && voiceReady === true) transport.configure(voiceSong()); }); },
  subscribe(f) { listeners.add(f); return () => listeners.delete(f); },
  library: PROGRESSIONS_LIB, GENRES, RARITY, progById, search: searchProgressions, ivForm, ivNumeral, chordsIn, tonicName, changeNames, rnToken,
  status: () => transport.status,
  setRig(rigId) { updatePrefs((b) => { b.rig = rigId || null; return b; }); try { window.IntervalAmp?.setRig?.(rigId || null); } catch (e) {} },
  setSoloist(level) { try { transport.post({ type: 'soloist', level: Math.max(0, Math.min(1, +level || 0)) }); } catch (e) {} },
  setBleed(amount) { const v = Math.max(0, Math.min(0.25, +amount || 0)); updatePrefs((b) => { b.bleed = v; return b; }); try { transport.post({ type: 'config', bleed: v }); } catch (e) {} },
  getBleed: () => (prefs && typeof prefs.bleed === 'number' ? prefs.bleed : 0.075),
  getEngine: () => ((prefs && prefs.engine) === 'classic' ? 'classic' : 'v2'),
  ensureBandV2,
  bandV2Status: () => (typeof window !== 'undefined' && window.IntervalBandV2?.status ? window.IntervalBandV2.status() : { ready: false }),
  setEngine(mode) {
    const clean = mode === 'v2' ? 'v2' : 'classic';
    updatePrefs((b) => { b.engine = clean; return b; });
    emit();
    if (clean === 'v2' && !window.IntervalBandV2) {
      return ensureBandV2().then((v2) => {
        if (transport.playing) updateLoop({});
        emit();
        return { engine: clean, ready: !!v2 };
      }).catch(() => ({ engine: clean, ready: false }));
    }
    if (transport.playing) updateLoop({});
    return Promise.resolve({ engine: clean, ready: clean === 'classic' || !!window.IntervalBandV2 });
  },
  getRigs: () => (window.IntervalAmp && window.IntervalAmp.getRigs ? window.IntervalAmp.getRigs() : null),
  ensureRigs: () => (window.IntervalAmp && window.IntervalAmp.ensureRigs ? window.IntervalAmp.ensureRigs() : Promise.resolve(null)),
  tweakRig: (p, v) => (window.IntervalAmp && window.IntervalAmp.tweakRig ? window.IntervalAmp.tweakRig(p, v) : null),
  resetRig: () => (window.IntervalAmp && window.IntervalAmp.resetRig ? window.IntervalAmp.resetRig() : null),
  getRigState: () => (window.IntervalAmp && window.IntervalAmp.getRigState ? window.IntervalAmp.getRigState() : null),
  getRigSchema: () => (window.IntervalAmp && window.IntervalAmp.getRigSchema ? window.IntervalAmp.getRigSchema() : null),
  saveUserRig: (name) => (window.IntervalAmp && window.IntervalAmp.saveUserRig ? window.IntervalAmp.saveUserRig(name) : null),
  deleteUserRig: (id) => (window.IntervalAmp && window.IntervalAmp.deleteUserRig ? window.IntervalAmp.deleteUserRig(id) : false),
  brainTelemetry: () => (window.IntervalBrain ? window.IntervalBrain.lastTelemetry : null),
  explainBar: (barIdx, segment) => {
    const B = window.IntervalBrain, p = transport.playing ? transport.position() : null;
    const t = p?.arr?.brain || B?.lastTelemetry;
    if (!B?.explainBar || !t) return null;
    const seg = segment ?? (p?.mark?.bar === barIdx ? p.mark.seg : 0) ?? 0;
    const index = (t.barSegOffset?.[barIdx] ?? barIdx) + seg;
    return t.analysis[index]?.bar === barIdx ? B.explainBar(t.analysis, t.expr, index) : null;
  },
  setSpice(level) { const v = Math.max(0, Math.min(2, Math.round(Number(level) || 0))); updatePrefs((b) => { b.spice = v; return b; }); },
  getSpice: () => (prefs && prefs.spice ? prefs.spice : 0),
  guideTones: () => { const B = window.IntervalBrain, t = B && B.lastTelemetry; return t && t.guides ? t.guides : null; },
  getArc: () => {
    if (typeof _conductor !== 'undefined' && _conductor) return _conductor.getState().arc || 'flat';
    return (prefs && prefs.arc) || 'flat';
  },
  setArc(arcName) {
    const clean = arcName === 'off' ? 'flat' : (['flat', 'live', 'swell', 'verse-chorus', 'breakdown', 'peak-release'].includes(arcName) ? arcName : 'flat');
    updatePrefs((b) => { b.arc = clean; return b; });
    const apply = () => {
      const B = window.IntervalBrain;
      if (!B || !B.EnergyConductor) return null;
      if (!window.__ivConductor) window.__ivConductor = new B.EnergyConductor();
      _conductor = window.__ivConductor;
      if (clean === 'flat') _conductor.reset();
      else _conductor.setArc(clean);
      return _conductor.getState();
    };
    const res = apply();
    if (!res && typeof document !== 'undefined' && clean !== 'flat') {
      try {
        const sc = document.createElement('script');
        sc.src = new URL('music-brain.js?v=@@HASH:music-brain.js@@', document.baseURI).href;
        sc.onload = () => { apply(); emit(); };
        document.head.appendChild(sc);
      } catch (e) {}
    }
    return res || { arc: clean, state: 'groove', intensity: 0.55, energyDelta: 0 };
  },
  pushIntensity(sample) {
    const B = window.IntervalBrain;
    if (!B || !B.EnergyConductor) return null;
    if (!window.__ivConductor) window.__ivConductor = new B.EnergyConductor();
    _conductor = window.__ivConductor;
    return _conductor.observePlayer(sample);
  },
  conductorState: () => (typeof _conductor !== 'undefined' && _conductor ? _conductor.getState() : { arc: (prefs && prefs.arc) || 'flat', state: 'groove', intensity: 0.55, energyDelta: 0 }),
  habitReport: () => (window.__ivLastHabits ? window.__ivLastHabits.diagnose() : null),
  practiceDrill(drill) {
    const B = window.IntervalBrain;
    const d = drill || (B && B.generateRemediationDrill ? B.generateRemediationDrill(window.__ivLastHabits ? window.__ivLastHabits.diagnose() : 'polish') : null);
    if (!d) return null;
    if (typeof d.spice === 'number') updatePrefs((b) => { b.spice = d.spice; return b; });
    try {
      playLoop({ tonic: d.tonic || 'C', scale: 'major', tempo: d.tempo || 100, bars: d.bars || ['ii', 'V', 'I', 'vi'], title: d.title || 'Remediation Drill', style: d.style || 'jazz', players: lineup(d.style || 'jazz', prefs.players), source: 'drill' });
    } catch (e) {}
    return d;
  },
  mods: { theory: __mods.theory, songs: __mods.songs, styles: __mods.styles, arranger: __mods.arranger },
};

return {  };
})();

})();
