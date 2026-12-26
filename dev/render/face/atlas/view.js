import { pictures } from '../pictures/index.js';
import { far } from '../pictures/far.js';

// An index is stable across keys. Validate against the real plates once,
// without rebuilding the music on every animation frame.
const plates = new Map(Object.entries({ ...pictures, ...far }));
const lengths = new Map();
function noteCount(id) {
  if (!lengths.has(id)) lengths.set(id, plates.get(id)('C').pieces.length);
  return lengths.get(id);
}

// Only the selection survives. No transport, audio, callbacks, attempts or
// borrowed figure. Pass the unborrowed state, even while reading a lesson.
export function rememberView(piece, state, reading, scroll = 0) {
  if (piece?.kind !== 'idea') return null;
  const { id, o = {}, selection: pick = {} } = piece;
  if (['bars', 'song-rhythm', 'lesson-rhythm'].includes(id)) return null;
  const v = { v: 1, id, tonic: state.tonic, scale: state.scale, top: Math.max(0, Math.round(scroll)) };
  const term = id === 'map' ? piece.term : o.term;
  if (term) v.term = term;
  if (reading) v.reading = reading;
  if (pick.seen ?? o.seen) v.seen = true;
  if (plates.has(id)) {
    if (pick.picked != null) v.picked = pick.picked;
    if (pick.part && pick.part !== 'both') v.part = pick.part;
  } else if (id === 'harmony' && pick.compare) {
    v.compare = true;
  } else if (id === 'distance' && pick.together != null) {
    v.together = pick.together;
  } else if (id === 'line' && pick.backing != null) {
    v.backing = pick.backing;
  } else if (id === 'build' && pick.string != null) {
    v.string = pick.string;
  } else if (id === 'chord' && pick.comparison) {
    v.comparison = pick.comparison;
  } else if (id === 'circle') {
    v.view = piece.view;
    v.how = pick.how ?? o.how ?? 'key';
  } else if (id === 'moves') {
    v.step = piece.step;
    if (pick.to === null || o.cols || o.chords) v.chords = piece.cols().map(c => c.symbol);
    else v.to = pick.to ?? o.to ?? 'vi';
    // A named change belongs to its own page. A replacement pair or
    // progression is a new example and can't carry that page's term.
    if (o.to && term === o.to && v.to !== o.to) delete v.term;
  } else if (id === 'doors') {
    v.step = piece.step;
    v.symbol = piece.symbol;
    if (piece.map) {
      v.index = piece.map.index;
      v.dir = piece.map.dir;
      v.count = pick.count ?? o.count ?? 3;
      if (pick.phase === 'ask' || pick.phase === 'out') {
        v.phase = pick.phase;
        if (pick.out) v.out = pick.out;
        if (pick.back) v.back = pick.back;
      }
    }
  } else if (id === 'homes' && piece.route) {
    const { kind, level, own, choices } = piece.route;
    v.hear = kind + '?level=' + level + (own ? '&only=' + choices.join(',') : '');
  } else if (id === 'places') {
    const kind = pick.kind ?? o.route?.kind ?? 'same';
    v.find = kind === 'same' && o.route?.kind === 'tuning' ? 'tuning' : kind;
    v.tuning = state.tuning;
  } else if (id === 'boxes') {
    v.view = piece.view;
    v.set = piece.set;
    if (v.seen) v.box = piece.front;
    else if (piece.shown === 'near') v.edge = piece.front;
    else if (piece.shown === 'none') v.gap = piece.front;
  } else if (id === 'seam') {
    v.shape = pick.shape ?? o.shape ?? 'fourths';
    v.tuning = state.tuning;
  } else if (id.startsWith('r:')) {
    v.step = pick.step ?? o.step ?? 'strokes';
    if (pick.bpm) v.bpm = pick.bpm;
  }
  return v;
}

const string = v => typeof v === 'string' && v.length > 0 && v.length <= 96;
const whole = (n, lo, hi) => Number.isInteger(n) && n >= lo && n <= hi;
const steps = ['look', 'play', 'memory', 'alone'];
const modes = ['lydian', 'major', 'mixolydian', 'dorian', 'minor', 'phrygian', 'locrian'];
const presets = ['vi', 'iii', 'i', 'IV', 'V', 'loop', 'turn'];

// Save only sounding notes and the musical choices. Rebuild hands, chord names and roles on the current tuning.
function comparison(c) {
  const record = (x, size) => x && typeof x === 'object' && !Array.isArray(x) && Object.keys(x).length === size;
  if (!record(c, 5) || !Array.isArray(c.sides) || c.sides.length !== 2 || !string(c.caption) ||
      typeof c.selected !== 'boolean' || typeof c.drive !== 'boolean') return false;
  const valid = s => record(s, 5) && whole(s.root, 0, 11) && typeof s.roll === 'boolean' && string(s.caption) &&
    ['any','adjacent','barre','open','fretted'].includes(s.style) && Array.isArray(s.notes) &&
    whole(s.notes.length, 1, 8) && s.notes.every((n,i) => whole(n, 0, 127) && (!i || n >= s.notes[i-1]));
  return c.sides.every(valid) && whole(c.focus, 0, c.sides[1].notes.length-1);
}

// A null return means leave the old bytes alone. Use this before *every*
// write as well as before restoring. Wait for the real atlas to be ready.
export function restoreView(v, { atlas, clean, place, chordAt }) {
  if (!atlas || !v || typeof v !== 'object' || Array.isArray(v) || v.v !== 1) return null;
  const { id, tonic, scale, term, top, reading } = v;
  if (![id, tonic, scale].every(string) || !whole(top, 0, 1e7)) return null;
  const st = clean({ tonic, scale });
  if (st.tonic !== tonic || st.scale !== scale) return null;
  const bare = id.startsWith('word:');
  const row = bare ? atlas.forWord(term) : atlas.forPicture(id, v.to ?? (id === 'moves' ? undefined : term));
  if (!row || (bare ? row.id !== id || row.picture : row.picture?.id !== id)) return null;
  // Older visits could be saved in the middle of a question. There are no
  // questions now, so every page comes back with everything printed.
  const o = { tonic, scale, seen: true };
  const fields = ['v', 'id', 'tonic', 'scale', 'top', 'reading', 'term', 'seen'];
  if ('term' in v) {
    if (!string(term) || !(id === 'map' ? atlas.forWord(term) : row.terms.includes(term))) return null;
    o.term = term;
  }
  const lesson = row.readings.find(r => r.id === reading);
  if ('reading' in v && (!string(reading) || !lesson)) return null;
  if ('seen' in v) {
    if (v.seen !== true) return null;
    o.seen = true;
  }
  const chord = s => string(s) && /^[A-G]/.test(s) && chordAt(s)?.tones?.length;
  if (plates.has(id)) {
    if ('picked' in v) {
      if (!v.seen || !whole(v.picked, 0, noteCount(id)-1)) return null;
      fields.push('picked');
      o.picked = v.picked;
    }
    if ('part' in v) {
      if (!v.seen || !['counterpoint','metric'].includes(id) || !['high','low'].includes(v.part)) return null;
      fields.push('part');
      o.part = v.part;
    }
  } else if (id === 'harmony' && 'compare' in v) {
    if (v.compare !== true) return null;
    fields.push('compare');
    o.compare = true;
  } else if (id === 'distance' && 'together' in v) {
    if (typeof v.together !== 'boolean') return null;
    fields.push('together');
    o.together = v.together;
  } else if (id === 'line' && 'backing' in v) {
    if (![true, false, 'chords'].includes(v.backing)) return null;
    fields.push('backing');
    o.backing = v.backing;
  } else if (id === 'build' && 'string' in v) {
    if (!whole(v.string, 1, 8)) return null;
    fields.push('string');
    o.string = v.string;
  } else if (id === 'chord' && 'comparison' in v) {
    if (!comparison(v.comparison)) return null;
    fields.push('comparison');
    o.comparison = v.comparison;
  } else if (id === 'circle') {
    fields.push('view', 'how');
    if (!modes.includes(scale) || !['notes', 'chords', 'strings'].includes(v.view) ||
        !['key', 'home', 'notes'].includes(v.how)) return null;
    o.view = v.view;
    o.how = v.how;
  } else if (id === 'moves') {
    fields.push('step');
    if (!steps.includes(v.step)) return null;
    o.step = v.step;
    if ('chords' in v) {
      fields.push('chords');
      if (!Array.isArray(v.chords) || !whole(v.chords.length, 2, 8) || !v.chords.every(chord)) return null;
      o.chords = [...v.chords];
    } else {
      fields.push('to');
      if (!string(v.to) || !(presets.includes(v.to) || row.picture.o?.to === v.to)) return null;
      o.to = v.to;
    }
  } else if (id === 'doors') {
    fields.push('step', 'symbol');
    if (!steps.includes(v.step) || !chord(v.symbol)) return null;
    o.step = v.step;
    o.symbol = v.symbol;
    if ('index' in v) {
      fields.push('index', 'dir', 'count');
      if (!whole(v.index, 0, 24) || ![-1, 1].includes(v.dir) || ![3, 5, 7].includes(v.count)) return null;
      o.index = v.index;
      o.dir = v.dir;
      o.count = v.count;
      // Old records omit phase. They keep the original meaning of Look.
      if ('phase' in v) {
        fields.push('phase');
        if (v.count !== (scale === 'minorPentatonic' ? 5 : 7)) return null;
        if (v.phase === 'ask' ? v.step !== 'look' : v.phase !== 'out' || !('out' in v)) return null;
        o.phase = v.phase;
        const crossing = a => Array.isArray(a) && a.length === 3 && whole(a[0], 0, 7) &&
          whole(a[1], 0, 24) && ['slide', 'step'].includes(a[2]);
        if ('out' in v) {
          fields.push('out');
          if (!crossing(v.out)) return null;
          o.out = v.out;
        }
        if ('back' in v) {
          fields.push('back');
          if (v.phase !== 'out' || !crossing(v.back) || v.out[0] === v.back[0] && v.out[1] === v.back[1]) return null;
          o.back = v.back;
        }
      }
    }
  } else if (id === 'homes' && 'hear' in v) {
    fields.push('hear');
    if (!string(v.hear) || !/^(degree|interval|chords)\?level=[1-5](&only=[a-z0-9,]+)?$/.test(v.hear)) return null;
    const route = place('#/practice/hear-' + v.hear)?.route;
    if (!route) return null;
    o.route = route;
  } else if (id === 'places') {
    fields.push('find', 'tuning');
    if (!['name', 'same', 'octave', 'tuning'].includes(v.find) ||
        !string(v.tuning) || clean({ tuning: v.tuning }).tuning !== v.tuning) return null;
    o.route = { kind: v.find };
    o.tuning = v.tuning;
  } else if (id === 'boxes') {
    fields.push('view', 'set');
    if (!['apart', 'together'].includes(v.view) || !['five', 'blue', 'seven'].includes(v.set)) return null;
    o.view = v.view;
    o.set = v.set;
    if ('gap' in v) {
      fields.push('gap');
      if (v.seen || 'edge' in v || v.set !== 'five' || !whole(v.gap, 1, 3)) return null;
      o.gap = v.gap;
    }
    if ('edge' in v) {
      fields.push('edge');
      if (v.seen || !whole(v.edge, 0, 4)) return null;
      o.edge = v.edge;
    }
    if ('box' in v) {
      fields.push('box');
      if (!whole(v.box, 0, 4) || !v.seen) return null;
      o.box = v.box;
    }
  } else if (id === 'seam') {
    fields.push('shape', 'tuning');
    if (!['fourths', 'octaves'].includes(v.shape) || !['standard', 'allFourths'].includes(v.tuning)) return null;
    o.shape = v.shape;
    o.tuning = v.tuning;
  } else if (id.startsWith('r:')) {
    fields.push('step');
    if (!['hand', 'strokes', 'memory', 'alone', 'chop'].includes(v.step)) return null;
    o.step = v.step;
    if ('bpm' in v) {
      if (id === 'r:mine' || id === 'r:ear' || !whole(v.bpm, 30, 220)) return null;
      fields.push('bpm');
      o.bpm = v.bpm;
    }
  }
  if (Object.keys(v).some(k => !fields.includes(k))) return null;
  return { id, o, row, reading: lesson, top };
}
