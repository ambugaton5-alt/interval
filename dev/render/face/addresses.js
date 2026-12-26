// Where an address of the old app opens here. Lessons, pins and notes are full of them, and none may lead nowhere. Pure: place('#/jam?key=C&bars=I%20IV') says what to open, and stage.js opens it.
import { address as places } from './places/addresses.js';
import * as model from './model.js'; import * as menu from './menu.js'; import * as loops from './loops.js'; import { parse, ascii } from './kit.js'; import { address as heard } from './homes/addresses.js';
const set = id => menu.ITEMS.find(i => i.id === id).set, key = q => { const t = q.get('tonic') || q.get('key') || q.get('root'), s = q.get('scale') || q.get('mode'), sp = /^[A-G]/.test(t || '') && parse(t); return { ...(sp ? { tonic: ascii(sp) } : {}), ...(s && model.clean({ scale: s }).scale === s ? { scale: s } : {}) }; }, sound = { deg: 0, sevenths: false, symbol: null, over: null };
// Old exercises that have an heir here: One Shape's fourteen, Follow the light, a view, or a tool.
const HEIR = { 'major-to-minor': 'moods', 'quick-change': 'blues', 'five-frets': 'small', 'parallel-modes': 'string', shapes: 'light', caged: 'light', build: 'share', compare: null, changes: 'small' };
const RHYTHM = { strum: [['eighth-note'], ['old-faithful'], ['anticipation'], ['sixteenth-note'], ['shuffle'], ['subdivision'], ['eighth-note']], 'keep-time': [['quarter-note'], ['backbeat', 'chop'], ['quarter-note', 'alone']], 'hear-rhythm': [['ear']] };
// The original Library's IV_LIB_MOVED. A retired lesson lost its sections too,
// so the replacement chooses the section, even for a pin with an old fragment.
const retired = {
  'E30.strings.1': 'B00', 'E30.intonation.1': 'B00', 'BTS-EVERLONG': 'LX-ONENOTE',
  'HX-TUNINGS': 'E26', 'E31.relative.1': 'E31', 'E12.scale-sound.1': 'E29',
  'E03.quality.1': 'E03', 'E29.target.1': 'E29', 'LX-PENTA.boxes.1': 'LX-PENTA',
  'E04.sixteenths.1': 'E04', 'E08.number-system.1': 'E08', 'E01.registered-third.1': 'E01',
  'E25.capo-key.1': 'E33', 'E05.octave.1': 'E05', 'E27.where-am-i.1': 'E27',
  'E28.barre.1': 'B13', 'E03.seventh.1': 'E03', 'E07.sharps.1': 'E07',
  E25: 'E33', E28: 'B01', 'E28.pressure.1': 'B01', E06: 'B14L', E20: 'N14',
  E22: 'FS03', E23: 'HLS-RIFF', E24: 'N18', E30: 'B00', E10: 'B02R', E17: 'E16',
  'HLS-READING': 'B02R', 'HLS-TAB': 'B02R', 'HLS-LISTEN': 'B06',
  'HLS-CHORDS': 'E15', 'HLS-PRACTICE': 'FS01', MINI16: 'E13?s=a-miniature-mapped',
  'BTS-CREEP': 'N11', E11: 'B06', E12: 'B10', E14: 'E15', E18: 'FS01',
  E19: 'N06', E21: 'N15', E32: 'E03?s=chord-formulas', BC1: 'B05S', BC2: 'B09S',
  BC3: 'B13B', NC1: 'N06', NC2: 'N10', NC3: 'N16', HV01: 'B12', B11: 'LX-ONENOTE',
  'LX-LENSES': 'LX-SHAPES', 'HX-PROG': 'LX-ODDMETER', 'E27.blue-third.1': 'E27',
  'E03.shell.1': 'N09', 'E08.two-five-one.1': 'N10', 'LX-CAGED.use.1': 'LX-CAGED'
};
export function place(address, catalogue) {
  const m = /#\/?([^?]*)(?:\?(.*))?$/.exec(String(address || '').replace(/&amp;/g, '&')); if (!m) return null; const [head = '', a = '', b = ''] = m[1].split('/').map(decodeURIComponent), q = new URLSearchParams(m[2] || ''), view = (id, more = {}) => ({ go: 'view', item: id, set: { ...sound, ...set(id), ...key(q), ...more } });
  const route = places(head, a, b, q); if (route) return { go: 'idea', id: 'places', route };
  if (['neck', 'fretboard', 'fb'].includes(head) && !b && ['lenses', 'explain'].includes(a)) {
    const demo = q.get('demo');
    if (demo === 'D03' || demo === 'D08') return { go: 'idea', id: demo === 'D03' ? 'build' : 'line', ...key(q), step: Number(q.get('step')) || 0 };
  }
  if (head === 'practice' || head === 'tools') {
    const id = a === 'area' || a === 'exercises' ? b : !b && a;
    if (['lens.E09', 'lens.P01.0', 'lens.P05.2'].includes(id)) return { go: 'idea', id: 'build', practice: true, ...key(q) };
    if (['lens.E14', 'lens.P02.3', 'lens.P03.3'].includes(id)) return { go: 'idea', id: 'line', practice: true };
  }
  const prog = id => { const i = catalogue?.aliases[id] || id, p = catalogue?.progressions.find(x => x.id === i); return p ? { go: 'loop', loop: { ...loops.progression(p, q.get('key')), ...(q.get('tempo') ? { tempo: +q.get('tempo') } : {}), ...(q.get('scale') ? { neck: q.get('scale') } : {}) } } : { go: 'panel', id: 'songs', tab: 'progressions' }; };
  if ((head === 'library' || head === 'lib') && Object.hasOwn(retired, a)) return place('#/library/' + retired[a], catalogue);
  if (head === 'library' || head === 'lib') { if (!a) return { go: 'panel', id: 'library' }; if (a === 'practice') { const step = q.get('step'); return step === 'one' ? { go: 'one', note: q.get('note') } : { shuffle: 1, position: 1, modes: 1, caged: 1 }[step] ? { go: 'practice', id: { shuffle: 'blues', position: 'small', modes: 'string', caged: 'light' }[step] } : step ? { go: 'practice', id: 'moods' } : { go: 'panel', id: 'practice' }; } if (a === 'chords') return b ? { go: 'chord', symbol: b.replace('♯', '#').replace('♭', 'b') } : { go: 'panel', id: 'library', tab: 'chords' }; if (a === 'terms') return b ? { go: 'term', id: b } : { go: 'panel', id: 'library', tab: 'words' }; return { go: 'lesson', id: a, at: q.get('s') || q.get('fig') || null }; }
  if (head === 'fretboard' || head === 'neck' || head === 'fb') {
    if (a === 'keys') return { go: 'tool', id: 'circle', ...key(q), ...(q.get('hear') ? { hear: true } : {}) }; if (a === 'tuner') return { go: 'tool', id: 'tuner' }; if (a === 'ruler') return { go: 'idea', id: 'ruler', ...key(q) }; if (a === 'explain' && { D02: 1, D04: 1, D05: 1, D06: 1, D07: 1 }[q.get('demo')]) return { go: 'idea', id: { D02: 'seam', D04: 'doors', D05: 'doors', D06: 'moves', D07: 'homes' }[q.get('demo')] }; if (a === 'name') return view('name'); if (a === 'common' || q.get('cv') === 'common') return view('same'); if (q.get('cv') === 'voices') return view('voices'); if (q.get('layer') === 'root') return view('octaves'); if (a === 'chords') return q.get('chord') ? { go: 'chord', symbol: q.get('chord') } : view('book'); if (a === 'compare') return view('voices'); if (a === 'intervals') return view('interval', q.get('iv') ? { iv: q.get('iv') } : {});
    if (a === 'modes') { const vs = q.get('vs'), hint = /view:(\w+)/.exec(q.get('hint') || '')?.[1]; return (q.get('view') || hint) === 'relative' ? view('relative') : vs ? view('mode', { against: { scale: vs } }) : { go: 'idea', id: 'ruler', ...key(q) }; }
    if (a === 'boxes') return view('scale', { tab: 'boxes', sys: q.get('sys') === 'nps' ? 'nps' : 'caged', box: 0, seams: q.get('mode') === 'join' ? 'joins' : 'links' });
    if (q.get('matches')) return view('match');
    if (q.get('route') === 'string') return view('string');
    if (a === 'shapes') {
      if (q.get('route') === 'chunks') return view('chunks');
      if (q.get('route') === 'rects') return view('rects', { box: null });
      if (q.get('box') !== 'all') return view('scale', { tab: 'boxes', sys: 'caged', box: 0, seams: 'links' });
    }
    return view('scale');
  }
  if (head === 'jam') {
    const lib = /^lib:(.+)/.exec(a || q.get('band') || ''), song = /^v2:/.test(a) || /^v2:/.test(q.get('band') || ''), old = { 'four-chord': 'axis', 'vamp-dorian': 'dorianvamp' }[a]; if (song) return { go: 'song', id: a || q.get('band'), ...key(q) }; if (lib && !q.get('bars')) return prog(lib[1]); if (old) return prog(old);
    if (q.get('bars')) return { go: 'loop', loop: loops.card({ key: q.get('key') || 'C', mode: q.get('scale') || q.get('mode') || 'major', bars: q.get('bars'), tempo: q.get('tempo'), groove: q.get('groove') || '', style: q.get('style'), name: q.get('name') || 'From a link', lib: lib?.[1] }, catalogue, 'link').versions[0] }; if (q.get('groove')) return { go: 'loop', loop: loops.card({ key: 'G', bars: 'I I IV I I V I I', groove: q.get('groove'), name: 'That groove' }, catalogue, 'link').versions[0] }; return { go: 'panel', id: 'songs' };
  }
  // The picking hand's old exercises are the rhythm pages now: the same strums, with the hand drawn, and the click that goes away.
  if (head === 'practice' && RHYTHM[a]) { const l = RHYTHM[a], x = l[Math.min(l.length, Math.max(1, +q.get('level') || 1)) - 1]; return { go: 'idea', id: 'r:' + x[0], ...(x[1] ? { step: x[1] } : {}), seen: true }; }
  // Listening for a step, a distance or a kind of chord is one page now, answered on the neck.
  if (head === 'practice') { const r = heard(`#/practice/${a}${m[2] ? '?' + m[2] : ''}`); if (r) return { go: 'idea', id: 'homes', ...(r.kind === 'homes' ? {} : { route: { ...r, own: q.has('only') } }) }; }
  if (head === 'practice') { if (!a) return { go: 'panel', id: 'practice' }; if (a === 'compare') return view('parallel'); return HEIR[a] ? { go: 'practice', id: HEIR[a] } : { go: 'panel', id: 'practice', gone: a }; }
  if (head === 'pulse' || head === 'metronome') return { go: 'tool', id: 'metronome', tempo: +q.get('bpm') || null }; if (head === 'tuner') return { go: 'tool', id: 'tuner' }; if (head === 'stand' || head === 'home' || head === '') return { go: 'panel', id: 'find' }; if (head === 'terms') return a ? { go: 'term', id: a } : { go: 'panel', id: 'library', tab: 'words' }; if (head === 'settings') return { go: 'panel', id: 'settings' }; return null;
}
