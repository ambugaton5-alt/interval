// A picture can illustrate several words. Each word has one home, shared by
// Find, reading links and the order in which we suggest turning the page.
import { preferredPicture } from '../find.js';
import { mapOf } from '../map/order.js';
import { suggestions } from './next.js';

// A lesson can be useful on several pages. This is the page to open when
// arriving by the lesson's own address. The glossary supplies the other links.
const lessons = {
  interval: ['E01', 'B06', 'u06'], scale: ['E02'], 'chord-symbol': ['E03'],
  metre: ['E04'], fretboard: ['E05'], 'circle-of-fifths': ['E07', 'LX-FIFTHS'],
  'chord-progression': ['E08', 'N08'], 'voice-leading': ['E09', 'E08.one-note-change.1', 'FS05'],
  'song-form': ['E13'], accompaniment: ['E15'], groove: ['E16'],
  fret: ['B01', 'u01', 'ub01'], rest: ['B02', 'u02'],
  'open-chord': ['B03', 'u03', 'bj03', 'ub02', 'B05A', 'B05C'],
  'anchor-finger': ['B04', 'u04'], offbeat: ['B05', 'u05'],
  'major-scale': ['B07', 'u07', 'N07'], 'minor-chord': ['B08', 'u08'],
  unison: ['B09', 'u09'], melody: ['B10', 'u10'], variation: ['ML10'],
  riff: ['HLS-RIFF', 'HX-RIFF', 'BTS-MIAB'], 'slash-chord': ['E03.first-inversion.1'],
  mode: ['LX-MODES', 'N17', 'FS03'], 'colour-note': ['LX-ONENOTE'],
  'b-string-shift': ['LX-BSTRING'], 'odd-metre': ['LX-ODDMETER'],
  pentatonic: ['LX-PENTA', 'N03', 'FS02', 'FS04'], tonic: ['LX-HOME'],
  caged: ['LX-CAGED', 'N05'], polyrhythm: ['LX-POLY'], 'parent-scale': ['LX-NAMES'],
  'scale-shape': ['LX-SHAPES', 'N04'], tuning: ['B00', 'B01T', 'u00', 'bj00', 'bs00'],
  tab: ['B02R'], 'strumming-pattern': ['B05S', 'ub03'], 'power-chord': ['B12'],
  'barre-chord': ['B13', 'N01', 'N02'], improvisation: ['B14', 'u12', 'ub05'],
  'call-and-response': ['B15'], 'alternate-tuning': ['E26'],
  pinch: ['bj01'], roll: ['bj02'], 'fifth-string': ['bj04'], 'hammer-on': ['bj05'],
  root: ['bs01'], 'root-fifth': ['bs02'], octave: ['bs03'], tresillo: ['bs04'],
  'walking-bass': ['bs05'], boogie: ['bs06'], 'minor-pentatonic': ['bs07'],
  'four-chord-loop': ['u11', 'ub04'], 'baritone-ukulele': ['ub00'],
  'missed-strum': ['B05F'], 'three-four': ['B05W'], fingerstyle: ['B09F', 'B09S'],
  'note-name': ['B11R'], 'twelve-bar-blues': ['B13B'], 'dominant-seventh': ['B13S', 'u05S'],
  bend: ['B14B'], legato: ['B14L'], 'blues-scale': ['E27'], 'playing-over-changes': ['E29'],
  dorian: ['E31.dorian.1'], 'natural-minor': ['E31', 'N12'], 'key-signature': ['E33'],
  'circle-progression': ['E34'], 'extended-range': ['E35'], triad: ['N06'],
  'shell-voicing': ['N09'], 'ii-v-i': ['N10'], 'borrowed-chord': ['N11'],
  'sixteenth-note': ['N13'], 'double-stop': ['N14'], arpeggio: ['N15'],
  'target-note': ['N16'], 'chord-melody': ['N18'], 'palm-muting': ['HV02'],
  downpicking: ['HV03'], gallop: ['HV04'], tritone: ['HV05'], breakdown: ['HV06'],
  'blast-beat': ['HX-DRUMS'], polymetre: ['HX-POLY'], phrygian: ['HX-SCALES'],
  chug: ['HX-STYLES'], 'drop-d': ['HV07'], 'tremolo-picking': ['HV08'],
  harmonising: ['HX-TWIN'], fdcag: ['u13'], 'harmonic-minor': ['B08S'],
  'secondary-dominant': ['u11S'], transposition: ['HLS-KEYS'],
  'spaced-practice': ['FS01'], 'chord-quality': ['FS06']
};
const practice = {
  finger: 'barre', moods: 'minor-chord', small: 'voice-leading', bent: 'b-string-shift',
  places: 'inversion', share: 'common-tone', tenths: 'compound-interval',
  doors: 'diminished-seventh', string: 'mode', land: 'tonic', boxes: 'pentatonic',
  chase: 'target-note', blues: 'twelve-bar-blues', falls: 'line-cliche', light: 'caged'
};
const ear = [
  ['tonal-gravity', 'Where does it end?', 'hear-degree?level=2'],
  ['scale-degree', 'Which step is it?', 'hear-degree'],
  ['interval', 'How far apart?', 'hear-interval'],
  ['chord-quality', 'What is in the chord?', 'hear-chords']
];

export function buildAtlas({ glossary, pictures, changes, readings, exercises }) {
  const rows = [], byPicture = new Map(), byWord = new Map(), byLesson = new Map();
  const { t } = glossary, graph = mapOf(t), all = [...pictures, ...changes];
  function add(id, title, picture) {
    const row = { id, title, picture, terms: [], word: null, readings: [], exercises: [] };
    rows.push(row);
    return row;
  }
  // The 23 named chord changes are different examples on a single instrument.
  // Its 'to' value matters just as much as the drawing's id.
  for (const p of all) {
    const to = p.o?.to, id = to ? p.id + ':' + to : p.id;
    byPicture.set(id, add(id, to ? t[to].n : p.name, p));
    // Share the picture on the shelf, but keep the word's own question,
    // passages, next steps and lesson links on its page.
    for (const term of p.studies ?? []) {
      const address = p.id + ':' + term;
      byPicture.set(address, add(address, t[term].n, p));
    }
  }
  function forPicture(id, to) {
    return (to && byPicture.get(id + ':' + to)) || byPicture.get(id);
  }
  for (const term of Object.keys(t)) {
    const possible = all.filter(p => p.terms.includes(term));
    const p = preferredPicture(term, possible);
    const row = p ? forPicture(p.id, p.o?.to ?? term) : add('word:' + term, t[term].n, null);
    row.terms.push(term);
    byWord.set(term, row);
  }
  for (const row of rows) {
    const terms = row.picture?.terms ?? row.terms;
    const first = row.id === 'cadences' ? 'cadence' : terms.find(term => row.terms.includes(term));
    if (first) row.terms = [first, ...row.terms.filter(id => id !== first)];
    row.word = first ?? null;
    row.sound = row.terms.filter(id => t[id].h || t[id].H);
    // Passage IDs are also glossary IDs. A related example doesn't transfer
    // ownership of a word (the circle progression has a picture of its own).
    row.heard = row.id === 'circle' ? ['circle-progression', ...row.terms]
      : row.terms.length ? row.terms : terms.filter(id => t[id]);
  }
  const book = new Map(readings.map(r => [r.id, r]));
  function link(row, id) {
    const reading = book.get(id);
    if (!reading || !row || row.readings.includes(reading)) return;
    row.readings.push(reading);
    if (!byLesson.has(id)) byLesson.set(id, row);
  }
  for (const [term, ids] of Object.entries(lessons)) for (const id of ids) link(byWord.get(term), id);
  for (const [term, row] of byWord) {
    link(row, t[term].g?.read);
    for (const g of Object.values(t[term].G || {})) link(row, g.read);
  }
  for (const { id, name } of [...exercises, { id: 'light', name: 'Follow the light' }]) {
    byWord.get(practice[id])?.exercises.push({ id, name });
  }
  for (const [term, name, path] of ear) {
    byWord.get(term).exercises.push({ id: path, name, address: '#/practice/' + path });
  }
  // Preserve case in names like M3 and m3. Explicit term IDs win over names.
  for (const [name, term] of glossary.a) if (!byWord.has(name)) byWord.set(name, byWord.get(term));
  return {
    rows, forPicture, forWord: id => byWord.get(id), forLesson: id => byLesson.get(id),
    next: (row, visited = new Set()) => suggestions(row, visited, graph, byWord)
  };
}
