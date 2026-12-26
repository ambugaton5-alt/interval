import { makeKey, once, parse, pcOf, show } from '../kit.js';
import { keys, pictures } from './index.js';
import { question } from './first-questions.js';
import { far } from './far.js';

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
