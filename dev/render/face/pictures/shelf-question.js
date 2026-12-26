import { makeKey, once, parse, pcOf, show } from '../kit.js';
import { keys, pictures } from './index.js';
import { question } from './first-questions.js';
import { far } from './far.js';
import { opening } from './opening.js';
import { all } from '../rhythm/all.js';

// Keep only the sentence. Searching the shelf needn't lay out the music
// again on every keystroke, or open an idea just to read its question.
const onPaper = once((id, key) => pictures[id]
  ? question(id, pictures[id](key))
  : far[id](key).question);

export function shelfQuestion(x, tonic) {
  const { id, o, ask } = x, home = o?.tonic ?? tonic;
  if (id === 'overtones') return 'Which pair of notes sounds smoother?';
  if (id === 'moves' && !o?.to) {
    // One chord to the next opens on I to vi, even from a different mode.
    const { degrees } = makeKey(home, 'major');
    return `Which note moves from ${show(degrees[0].sp)} to ${show(degrees[5].sp)}m?`;
  }
  return pictures[id] || far[id] ? onPaper(id, keys[pcOf(parse(home))]) : ask;
}

// ---- What a card says ----  The cards tell you what the picture shows. They
// don't ask you anything. The question above is kept only so that Find still
// knows the old wording.
const first = text => (text || '').match(/^.*?[.!](?=\s|$)/s)?.[0] ?? text;
const LINES = {
  map: 'What an idea rests on, and what it opens up.',
  places: 'The same pitch on two strings, and how far your hand moves to it.',
  build: 'G major, one note at a time along a string, then folded into a box.',
  chord: 'Change one note inside a chord and hear its name change.',
  distance: 'Two notes, counted in letters and in frets.',
  pitch: 'Sharps, flats, octaves and why some neighbours sit one fret apart.',
  harmony: 'Chords as numbers, and the parts that repeat while they move.',
  line: 'One melody that turns whenever the chord does.',
  boxes: 'Each box shares a whole side with the next.',
  doors: 'Grow a chord into a scale, then cross into the next box and back.',
  ruler: 'Seven modes from bright to dark. Each step moves one note.',
  circle: 'One step round changes one note of the key.',
  homes: 'Hold one note and hear the chords carry it to two endings.',
  seam: 'String 2 starts a fret early, so every shape that reaches it bends.',
  'r:ear': 'A new rhythm each time. Hear it, then play it.'
};
const rhythm = new Map(all.map(x => ['r:' + x.id, first(x.answer)]));
const lead = once((id, key) => opening(id, (pictures[id] ?? far[id])(key))?.[0]);
export function shelfLine(x, tonic) {
  const { id, o } = x, home = o?.tonic ?? tonic;
  if (id === 'moves' && !o?.to) {
    const { degrees } = makeKey(home, 'major');
    return `${show(degrees[0].sp)} to ${show(degrees[5].sp)}m: two notes stay and one moves.`;
  }
  return LINES[id] ?? rhythm.get(id) ?? (pictures[id] || far[id] ? lead(id, keys[pcOf(parse(home))]) : x.ask);
}
