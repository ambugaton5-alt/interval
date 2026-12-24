/**
 * Interval Corpus · Music Theory, Instrument Playability & Route Validator.
 * Reads canonical instruments/tunings directly from dev/src/page/blocks/05-iv-instruments.js
 * and validates fret contacts, pitches, chord grips, `hear` tokens, and internal app routes.
 */
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
export const ROOT = path.resolve(path.dirname(__filename), '..', '..');

const NOTE_LETTERS = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const SHARP_NAMES = ['C', 'C♯', 'D', 'D♯', 'E', 'F', 'F♯', 'G', 'G♯', 'A', 'A♯', 'B'];
const FLAT_NAMES = ['C', 'D♭', 'D', 'E♭', 'E', 'F', 'G♭', 'G', 'A♭', 'A', 'B♭', 'B'];
const ASCII_SHARP = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
const FLAT_ROOTS = new Set(['F', 'Bb', 'B♭', 'Eb', 'E♭', 'Ab', 'A♭', 'Db', 'D♭', 'Gb', 'G♭', 'Cb', 'C♭', 'Cm', 'Fm', 'Gm', 'Dm', 'Bbm', 'Ebm']);

const INTERVAL_NAMES = [
  '1 (root)',
  '♭2 (m2)',
  '2 (M2)',
  '♭3 (m3)',
  '3 (M3)',
  '4 (P4)',
  '♭5/♯4 (TT)',
  '5 (P5)',
  '♭6/♯5 (m6)',
  '6 (M6)',
  '♭7 (m7)',
  '7 (M7)',
];

let _instCache = null;

export function loadInstruments(root = ROOT) {
  if (_instCache) return _instCache;
  const srcPath = path.join(root, 'dev', 'src', 'page', 'blocks', '05-iv-instruments.js');
  const code = fs.readFileSync(srcPath, 'utf8');
  const sandbox = { window: {}, localStorage: { getItem: () => null } };
  sandbox.self = sandbox.window;
  vm.runInNewContext(code, sandbox, { filename: '05-iv-instruments.js' });
  const api = sandbox.window.IntervalInstruments;
  if (!api) throw new Error('Failed to load window.IntervalInstruments from 05-iv-instruments.js');
  _instCache = {
    instruments: api.INSTRUMENTS,
    tunings: api.TUNINGS,
    byInstrument: Object.fromEntries(api.INSTRUMENTS.map((i) => [i.id, i])),
    byTuning: Object.fromEntries(api.TUNINGS.map((t) => [t.id, t])),
  };
  return _instCache;
}

export function parseNoteMidi(noteStr) {
  if (typeof noteStr !== 'string') return null;
  const m = /^([A-G])(♯|♭|##|bb|#|b|♮)?(-?\d)$/.exec(noteStr.trim());
  if (!m) return null;
  const accMap = { '#': 1, '♯': 1, '##': 2, b: -1, '♭': -1, bb: -2, '♮': 0, '': 0 };
  const acc = accMap[m[2] || ''] ?? 0;
  return 12 * (Number(m[3]) + 1) + NOTE_LETTERS[m[1]] + acc;
}

export function parsePitchClass(noteStr) {
  if (typeof noteStr !== 'string') return null;
  const m = /^([A-G])(♯|♭|##|bb|#|b|♮)?$/.exec(noteStr.trim());
  if (!m) return null;
  const accMap = { '#': 1, '♯': 1, '##': 2, b: -1, '♭': -1, bb: -2, '♮': 0, '': 0 };
  return ((NOTE_LETTERS[m[1]] + (accMap[m[2] || ''] ?? 0)) % 12 + 12) % 12;
}

export function formatMidi(midi, { preferFlats = false, ascii = false } = {}) {
  const oct = Math.floor(midi / 12) - 1;
  const pc = ((midi % 12) + 12) % 12;
  const table = ascii ? ASCII_SHARP : preferFlats ? FLAT_NAMES : SHARP_NAMES;
  return `${table[pc]}${oct}`;
}

/**
 * Resolve an instrument or tuning id to its tuning & instrument definition.
 * Note on string numbering in Interval:
 *   - In `05-iv-instruments.js`, `tun.notes` is ordered LOWEST string -> HIGHEST string (e.g. ['E2','A2','D3','G3','B3','E4']).
 *   - In UDF contacts, figures, and labs, strings are numbered 1 = thinnest/highest string .. N = thickest/lowest string!
 *     (e.g. Guitar string 1 = E4, string 6 = E2; Ukulele string 1 = A4, string 4 = G4; Banjo string 1 = D4, string 5 = g4).
 */
const TUNING_ALIASES = {
  fourths: 'allFourths',
  uke: 'ukuleleHighG',
  ukehighg: 'ukuleleHighG',
  ukelowg: 'ukuleleLowG',
  baritone: 'ukuleleBaritone',
};

export function resolveTuning(tuningOrInst = 'standard', root = ROOT) {
  const { byInstrument, byTuning, tunings } = loadInstruments(root);
  // Neck labs use open MIDI pitches in instrument order, including re-entrant strings.
  if (Array.isArray(tuningOrInst)) {
    const match = tunings.find(t => t.open.length === tuningOrInst.length &&
      t.open.every((pitch, i) => pitch === tuningOrInst[i]));
    if (!match) return null;
    tuningOrInst = match.id;
  }
  const key = TUNING_ALIASES[String(tuningOrInst).toLowerCase()] || tuningOrInst;
  let tun = byTuning[key] || tunings.find((t) => t.id.toLowerCase() === String(key).toLowerCase());
  let inst = null;
  if (tun) {
    inst = byInstrument[tun.instrument] || byInstrument.guitar;
  } else if (byInstrument[key]) {
    inst = byInstrument[key];
    tun = byTuning[inst.tunings[0]];
  }
  if (!tun) return null;
  return { inst, tun };
}

/**
 * Compute pitch and playability of a single UDF contact (string 1 = highest/thinnest .. N = lowest/thickest).
 */
export function checkContact(stringNum, fret, { tuning = 'standard', capo = 0, preferFlats = false } = {}, root = ROOT) {
  const resolved = resolveTuning(tuning, root);
  if (!resolved) {
    return { ok: false, error: `Unknown tuning or instrument "${tuning}"` };
  }
  const { inst, tun } = resolved;
  const nStrings = tun.strings;
  if (!Number.isInteger(stringNum) || stringNum < 1 || stringNum > nStrings) {
    return {
      ok: false,
      error: `String ${stringNum} out of range for ${tun.id} (${nStrings} strings, numbered 1..${nStrings})`,
    };
  }
  if (!Number.isInteger(fret) || fret < 0 || fret > inst.frets) {
    return {
      ok: false,
      error: `Fret ${fret} out of range for ${inst.id} (0..${inst.frets})`,
    };
  }
  // Map UDF string (1 = top/last in tun.notes, nStrings = bottom/index 0 in tun.notes)
  const idx = nStrings - stringNum;
  const startFret = tun.starts ? tun.starts[idx] : 0;
  const effLow = Math.max(startFret, startFret > 0 ? startFret : capo);

  if (fret > 0 && fret < startFret) {
    return {
      ok: false,
      error: `String ${stringNum} on ${tun.id} starts at fret ${startFret}; fret ${fret} does not exist`,
    };
  }
  if (capo > 0 && startFret === 0 && fret > 0 && fret < capo) {
    return {
      ok: false,
      error: `Fret ${fret} on string ${stringNum} is behind capo ${capo}`,
    };
  }

  let midi;
  if (fret === 0) {
    midi = startFret > 0 ? tun.open[idx] : tun.open[idx] + capo;
  } else {
    midi = tun.midi[idx] + fret;
  }

  return {
    ok: true,
    string: stringNum,
    fret,
    openNote: tun.notes[idx],
    startFret,
    effLow,
    midi,
    pc: ((midi % 12) + 12) % 12,
    note: formatMidi(midi, { preferFlats }),
    noteAscii: formatMidi(midi, { ascii: true }),
  };
}

/**
 * Analyze a full voicing / set of contacts or a chord grip shorthand (e.g. "x35543" or [[6,3],[5,5],...]).
 */
export function analyzeVoicing({ contacts, grip, tuning = 'standard', capo = 0, root: rootNote = null } = {}, repoRoot = ROOT) {
  const resolved = resolveTuning(tuning, repoRoot);
  if (!resolved) return { ok: false, errors: [`Unknown tuning "${tuning}"`], warnings: [], notes: [] };
  const { inst, tun } = resolved;
  const preferFlats = rootNote ? FLAT_ROOTS.has(rootNote) : false;
  const rootPc = rootNote ? parsePitchClass(rootNote.replace(/m(in)?.*$/, '')) : null;

  let parsedContacts = [];
  const errors = [];
  const warnings = [];

  if (typeof grip === 'string' && grip.trim()) {
    // Grip notation goes low-string to high-string (e.g. "x35543" or "x.x.10.9.8.x"), matching Chord Book
    const raw = grip.trim().split('/')[0];
    const tokens = raw.includes('.') || raw.includes('-')
      ? raw.split(/[.-]/)
      : [...raw];
    if (tokens.length !== tun.strings) {
      errors.push(`Grip "${grip}" has ${tokens.length} string slots, but ${tun.id} has ${tun.strings} strings`);
    } else {
      tokens.forEach((tok, idx) => {
        if (tok.toLowerCase() === 'x') return;
        const f = Number(tok);
        if (!Number.isInteger(f) || Number.isNaN(f)) {
          errors.push(`Invalid fret token "${tok}" in grip "${grip}"`);
          return;
        }
        const udfString = tun.strings - idx;
        parsedContacts.push([udfString, f]);
      });
    }
  } else if (Array.isArray(contacts)) {
    parsedContacts = contacts.map((c) => (Array.isArray(c) ? [c[0], c[1], c[2]] : [c.string, c.fret, c.role]));
  }

  const notes = [];
  const fretted = [];
  for (const [s, f, role] of parsedContacts) {
    const res = checkContact(s, f, { tuning: tun.id, capo, preferFlats }, repoRoot);
    if (!res.ok) {
      errors.push(res.error);
      continue;
    }
    if (f > (res.startFret || capo)) fretted.push(f);
    const interval = rootPc !== null ? INTERVAL_NAMES[((res.pc - rootPc) % 12 + 12) % 12] : null;
    notes.push({
      string: s,
      fret: f,
      role: role || null,
      midi: res.midi,
      pc: res.pc,
      note: res.note,
      noteAscii: res.noteAscii,
      openNote: res.openNote,
      interval,
    });
  }

  if (fretted.length >= 2) {
    const minF = Math.min(...fretted);
    const maxF = Math.max(...fretted);
    const span = maxF - minF;
    if (span > 5) {
      warnings.push(`Wide fretted hand span (${span} frets, frets ${minF}..${maxF}) on ${inst.id}`);
    }
  }

  return {
    ok: errors.length === 0,
    instrument: inst.id,
    tuning: tun.id,
    capo,
    root: rootNote,
    errors,
    warnings,
    notes,
  };
}

/**
 * Load all valid route targets across Interval so readings, terms, and fact cards never ship broken links.
 */
let _routeRegistryCache = null;

// What a reading can put on the page, read from the app's own sources so the linter cannot fall behind them.
// readtools.js decides which tools draw; the lens engine holds the figures; lab.js plays these five modes and is silent on any other.
export const LAB_PLAY_MODES = new Set(['updown', 'up', 'chord', 'held', 'seq']);
const drawableByRoot = new Map();
export function loadDrawable(root = ROOT) {
  if (drawableByRoot.has(root)) return drawableByRoot.get(root);
  const read = (...p) => fs.readFileSync(path.join(root, ...p), 'utf8');
  const rt = read('readtools.js');
  const tools = new Set([...rt.slice(rt.indexOf('window.ivReadingTool')).matchAll(/case '([\w-]+)':\s*return ([^;]+);/g)]
    .filter((m) => m[2].trim() !== 'null').map((m) => m[1]));
  const lenses = new Set([...read('dev', 'src', 'lenses', 'engine', 'lenses.js').matchAll(/^\s*id: '([a-z]+)', plan: /gm)].map((m) => m[1]));
  if (tools.size < 8 || lenses.size < 10) throw new Error('Could not read the reading tools or figures from source');
  const out = { tools, lenses: new Set([...lenses, 'atlas', 'none']) };
  drawableByRoot.set(root, out);
  return out;
}

// The names lab.js can spell a state from ("frameScale"): the scales the theory engine holds.
const scalesByRoot = new Map();
export function loadScaleIds(root = ROOT) {
  if (scalesByRoot.has(root)) return scalesByRoot.get(root);
  const src = fs.readFileSync(path.join(root, 'dev', 'src', 'page', 'module', '01-core-dom-theory.js'), 'utf8');
  const from = src.indexOf('var Nn = [');
  const ids = new Set([...src.slice(from, src.indexOf('ve = Object.fromEntries', from)).matchAll(/\bid: "([A-Za-z]+)",\s*name: /g)].map((m) => m[1]));
  if (from < 0 || ids.size < 8 || !ids.has('locrian')) throw new Error('Could not read the scale list from the theory engine source');
  scalesByRoot.set(root, ids);
  return ids;
}
// "spell": ["♯5"] on a lab or a state: a major-scale degree with its accidentals (lab.js, spellOverrides).
export const LAB_SPELL = /^[♯♭#b]{0,2}[1-7]$/;
export const normSpell = (s) => String(s).trim().replace(/#/g, '♯').replace(/b/g, '♭');

// The routines a lesson can call, and every link their steps open, read from readtools.js.
const routinesByRoot = new Map();
export function loadRoutines(root = ROOT) {
  if (routinesByRoot.has(root)) return routinesByRoot.get(root);
  const rt = fs.readFileSync(path.join(root, 'readtools.js'), 'utf8');
  const src = rt.slice(rt.indexOf('const RT_FALLBACK'), rt.indexOf('const RT_KEY'));
  const heads = [...src.matchAll(/^\s{4}'([\w-]+)': \{/gm)];
  const routines = new Map();
  heads.forEach((m, i) => {
    const seg = src.slice(m.index, i + 1 < heads.length ? heads[i + 1].index : src.length);
    routines.set(m[1], [...seg.matchAll(/href: '([^']+)'/g)].map((x) => x[1]));
  });
  if (routines.size < 6) throw new Error('Could not read the routines from readtools.js');
  routinesByRoot.set(root, routines);
  return routines;
}
// Every place a routine step may open. Anything else is either retired or was never a route.
export const ROUTINE_PLACES = [
  /^#\/fretboard\/(shapes|boxes|keys|modes|common)(\?[\w=&{}%+-]*)?$/,
  /^#\/fretboard\/chords\?cv=(voices|tones)(&[\w=&{}%+-]*)?$/,
  /^#\/pulse(\?[\w=&/]*)?$/,
  /^#\/practice\/compare(\?[\w=&#]*)?$/,
  /^#\/library(\/[\w-]+)?$/,
  /^#\/jam(\?[\w=&-]*)?$/,
];
// Why a routine step's link would open nothing, or null. {KEY} is the routine's key of the day.
export function routineLinkError(href, registry) {
  if (!ROUTINE_PLACES.some((re) => re.test(href))) return `routine link ${href} is not a place in this build`;
  const checked = validateHref(href.replaceAll('{KEY}', 'C'), registry);
  return checked.ok ? null : checked.error;
}
// Exercises removed with the graded Practice room. A lesson that names one in bold is sending the reader nowhere.
export const REMOVED_EXERCISES = ['Note Finder', 'Triad Chains', 'Tonal Gravity', 'Formula Builder', 'Fade &amp; Carry', 'Fade & Carry', 'Chord Ear', 'Gap Click', 'Target the Chord', 'Scale Shapes', 'Scale shapes', 'Arpeggio Outlines', 'Arpeggios', 'Name the changes', 'Chord changes', 'Call &amp; Answer', 'Wait'];

// A Chords link opens set up (06-fretboard-place.js). pair is two steps of the key, as ii-V or 2-5.
export const CHORD_FAMILIES = ['triads', 'shell', 'drop2', 'power'];
export const CHORD_LABELS = ['notes', 'degrees', 'both', 'blank'];
export function chordPair(v) {
  const R = { i: 0, ii: 1, iii: 2, iv: 3, v: 4, vi: 5, vii: 6 };
  const one = (x) => {
    x = String(x || '').toLowerCase().replace(/°$/, '');
    return /^[1-7]$/.test(x) ? +x - 1 : Object.hasOwn(R, x) ? R[x] : null;
  };
  const parts = String(v || '').split('-');
  if (parts.length !== 2) return null;
  const a = one(parts[0]), b = one(parts[1]);
  return a == null || b == null || a === b ? null : [a, b];
}

export function loadRouteRegistry(root = ROOT, extraReadings = [], extraTerms = []) {
  const contentIdx = fs.existsSync(path.join(root, 'content.json'))
    ? JSON.parse(fs.readFileSync(path.join(root, 'content.json'), 'utf8'))
    : { readings: [], collections: [] };
  const termsData = fs.existsSync(path.join(root, 'terms.json'))
    ? JSON.parse(fs.readFileSync(path.join(root, 'terms.json'), 'utf8'))
    : { t: {}, topics: [] };
  const bandText = fs.existsSync(path.join(root, 'bandtext.json'))
    ? JSON.parse(fs.readFileSync(path.join(root, 'bandtext.json'), 'utf8'))
    : { why: {}, note: {} };
  const progCat = fs.existsSync(path.join(root, 'dev', 'src', 'band', 'progressions.json'))
    ? JSON.parse(fs.readFileSync(path.join(root, 'dev', 'src', 'band', 'progressions.json'), 'utf8'))
    : { progressions: [], aliases: {} };

  const p16 = fs.readFileSync(path.join(root, 'dev', 'src', 'page', 'blocks', '16-module.js'), 'utf8');
  const p09 = fs.readFileSync(path.join(root, 'dev', 'src', 'page', 'blocks', '09-iv-band.js'), 'utf8');

  const drills = new Set([...p16.matchAll(/id:\s*['"]([a-z0-9-]+)['"],\s*sec:/g)].map((m) => m[1]));
  for (const d of [
    'find-note', 'build', 'shapes', 'caged', 'arpeggios', 'changes', 'triads',
    'fade-carry', 'strum', 'keep-time', 'picking', 'hear-degree', 'hear-interval',
    'hear-chords', 'hear-rhythm', 'play-back', 'land', 'call-answer', 'tonal-gravity',
  ]) {
    drills.add(d);
  }

  const styles = new Set([...p09.matchAll(/\b([a-z][a-zA-Z0-9_]*)\s*:\s*\{\s*name\s*:/g)].map((m) => m[1]));
  const grooves = new Set(Object.keys(bandText.note || {}));
  for (const m of p09.matchAll(/G\(\s*['"]([^'"]+)['"]/g)) grooves.add(m[1]);
  for (const m of p16.matchAll(/IL-RH-[A-Z0-9-]+/g)) grooves.add(m[0]);

  const progressions = new Set(Object.keys(bandText.why || {}));
  for (const p of progCat.progressions || []) progressions.add(p.id);
  for (const a of Object.keys(progCat.aliases || {})) progressions.add(a);

  const readings = new Set((contentIdx.readings || []).map((r) => r.id));
  for (const id of extraReadings) readings.add(id);

  const terms = new Set(Object.keys(termsData.t || {}));
  for (const id of extraTerms) terms.add(id);

  const fretboardViews = new Set([
    'map', 'neck', 'shapes', 'boxes', 'string', 'patterns', 'fingerings',
    'build', 'compare', 'intervals', 'chords', 'common', 'guide', 'keys',
    'modes', 'lenses', 'circle',
  ]);

  const actions = new Set(['action:tuner', 'action:inst', 'action:key', 'run:tuner']);

  _routeRegistryCache = {
    readings,
    terms,
    drills,
    styles,
    grooves,
    progressions,
    fretboardViews,
    actions,
    collections: new Set((contentIdx.collections || []).map((c) => c.id)),
  };
  return _routeRegistryCache;
}

export function validateHref(href, registry) {
  if (!href || typeof href !== 'string') return { ok: false, error: 'Empty href' };
  if (/^https?:\/\//.test(href)) return { ok: true };
  if (registry.actions.has(href)) return { ok: true };
  if (!href.startsWith('#/')) {
    return { ok: false, error: `Internal route "${href}" must start with "#/" or be a known action` };
  }
  const [pathPart, queryPart] = href.slice(2).split('?');
  const segs = pathPart.split('/').filter(Boolean);
  const params = new URLSearchParams(queryPart || '');

  if (segs.length === 0) return { ok: true };
  const top = segs[0];

  if (top === 'stand' || top === 'settings' || top === 'find' || top === 'chords' || top === 'tuner') {
    return { ok: true };
  }
  if (top === 'fretboard') {
    if (segs[1] && !registry.fretboardViews.has(segs[1])) {
      return { ok: false, error: `Unknown fretboard view "${segs[1]}" in "${href}"` };
    }
    if (segs[1] === 'chords') {
      // Chords opens set up from its link (06-fretboard-place.js, route): cv picks Chord tones or Voice leading,
      // set and pair belong to Voice leading, family to Chord tones, labels to either.
      const q = new URLSearchParams((queryPart || '').replaceAll('&amp;', '&'));
      const cv = q.get('cv');
      const bad = (why) => ({ ok: false, error: `Invalid Chords link "${href}": ${why}` });
      if (q.has('cv') && !['tones', 'voices'].includes(cv)) return bad('cv is tones or voices');
      for (const k of ['set', 'pair']) if (q.has(k) && cv !== 'voices') return bad(`${k} needs cv=voices`);
      if (q.has('family') && cv !== 'tones') return bad('family needs cv=tones');
      if (q.has('labels') && !cv) return bad('labels needs cv=tones or cv=voices');
      if (q.has('pair') && !chordPair(q.get('pair'))) return bad('pair is two different steps of the key, as ii-V or 2-5');
      if (q.has('set') && !/^(?:[A-G][#b♯♭]?){3}$/.test(q.get('set'))) return bad('set names three neighbouring strings, low to high, as GBE');
      if (q.has('family') && !CHORD_FAMILIES.includes(q.get('family'))) return bad(`family is one of ${CHORD_FAMILIES.join(', ')}`);
      if (q.has('labels') && !CHORD_LABELS.includes(q.get('labels'))) return bad(`labels is one of ${CHORD_LABELS.join(', ')}`);
    }
    return { ok: true };
  }
  if (top === 'library') {
    if (!segs[1]) return { ok: true };
    if (segs[1] === 'practice') {
      const valid = segs.length === 2 && (!params.has('step') || ['compare','repeat','improvise','transfer','shuffle'].includes(params.get('step'))) &&
        (!params.has('ending') || params.get('step') === 'transfer' && ['major','minor'].includes(params.get('ending')));
      return valid ? {ok:true} : {ok:false, error:'Unknown practice step or ending in ' + href};
    }
    if (segs[1] === 'terms') {
      if (segs[2] && !registry.terms.has(segs[2])) {
        return { ok: false, error: `Unknown term id "${segs[2]}" in "${href}"` };
      }
      return { ok: true };
    }
    if (['lessons', 'reference', 'chords', 'songs', 'path'].includes(segs[1])) return { ok: true };
    const rid = segs[1].split('#')[0];
    if (!registry.readings.has(rid) && !registry.collections.has(rid)) {
      return { ok: false, error: `Unknown reading or collection "${rid}" in "${href}"` };
    }
    return { ok: true };
  }
  if (top === 'practice') {
    if (segs[1] === 'compare') {
      const q = new URLSearchParams((queryPart || '').replaceAll('&amp;', '&'));
      const valid = segs.length === 2 &&
        (!q.has('root') || /^(?:C#?|Db?|Eb?|F#?|Gb?|Ab?|Bb?)$/.test(q.get('root'))) &&
        ['from', 'to'].every(k => !q.has(k) || ['maj','min','sus2','sus4','dim','aug'].includes(q.get(k))) &&
        (!q.has('from') || q.get('from') !== q.get('to'));
      return valid ? {ok:true} : {ok:false, error:`Invalid chord comparison "${href}"`};
    }
    if (!segs[1] || segs[1] === 'courses' || segs[1] === 'area') return { ok: true };
    if (!registry.drills.has(segs[1])) {
      return { ok: false, error: `Unknown practice exercise "${segs[1]}" in "${href}"` };
    }
    return { ok: true };
  }
  if (top === 'jam') {
    if (params.get('lib') && !registry.progressions.has(params.get('lib'))) {
      return { ok: false, error: `Unknown Jam library progression "${params.get('lib')}" in "${href}"` };
    }
    if (params.get('groove') && registry.grooves.size > 0 && !registry.grooves.has(params.get('groove'))) {
      return { ok: false, error: `Unknown Jam groove "${params.get('groove')}" in "${href}"` };
    }
    return { ok: true };
  }
  if (top === 'pulse') {
    // Pulse opens over the room in view (67-iv-rhythm-hook.js), and reads bpm, meter, view and swing.
    const q = new URLSearchParams((queryPart || '').replaceAll('&amp;', '&'));
    const valid = segs.length === 1 && [...q.keys()].every(k => ['bpm', 'meter', 'view', 'swing'].includes(k)) &&
      (!q.has('bpm') || (+q.get('bpm') >= 30 && +q.get('bpm') <= 260)) &&
      (!q.has('meter') || ['2/4', '3/4', '4/4', '5/4', '6/8', '7/8', '9/8', '12/8'].includes(q.get('meter')));
    return valid ? { ok: true } : { ok: false, error: `Invalid Pulse link "${href}"` };
  }
  return { ok: false, error: `Unrecognized top-level route "#/${top}" in "${href}"` };
}
