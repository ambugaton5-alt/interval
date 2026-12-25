import { roads } from './lead.js'; import { SET } from './near.js';
// Words of the library that are really a change between chords, each with the change that shows it best: steps above the home note, and the kind. One picture serves them all, because it works the notes out from whatever chords it is given.
export const CHANGES = [
  ['leading-tone', [[7, ''], [0, '']], 'Leading tone', 'Which note of the V chord is already leaning on home?'],
  ['dominant', [[7, ''], [0, '']], 'Dominant', 'What makes V want to go home?'],
  ['dominant-seventh', [[7, '7'], [0, '']], 'Dominant seventh', 'Which two notes will not sit still?'],
  ['tritone', [[7, '7'], [0, '']], 'Tritone', 'Two notes, three whole steps apart. Where does each one want to go?'],
  ['subdominant', [[5, ''], [0, '']], 'Subdominant', 'The IV chord holds your home note already. So what has to move?'],
  ['sus-chord', [[0, 'sus4'], [0, '']], 'Suspended chord', 'What is the 4 waiting to become?'],
  ['minor-chord', [[0, ''], [0, 'm']], 'Major to minor', 'How much has to change to turn a chord dark?'],
  ['chord-quality', [[0, ''], [0, 'm']], 'Major to minor', 'How much has to change to turn a chord dark?'],
  ['augmented-chord', [[0, ''], [0, 'aug'], [5, '']], 'The raised 5, on its way', 'The 5 goes up a half step. Where is it heading?'],
  ['diminished-chord', [[11, 'dim'], [0, '']], 'Diminished chord', 'Three notes, and hardly one of them at rest. Which can stay?'],
  ['diminished-seventh', [[0, ''], [1, 'dim7'], [2, 'm7']], 'Diminished seventh', 'How does it slip in between two chords of the key?'],
  ['passing-chord', [[0, ''], [1, 'dim7'], [2, 'm7']], 'Passing chord', 'What does the chord in the middle do for the lines?'],
  ['half-diminished', [[2, 'm7b5'], [7, '7'], [0, 'm']], 'Half-diminished, on its way', 'Which note of it is still there when the V arrives?'],
  ['altered-chord', [[7, '7#9'], [0, 'm7']], 'Altered chord', 'Where do the bent notes land?'],
  ['seventh-chord', [[0, ''], [0, 'maj7'], [0, '7'], [5, '']], 'A line inside one chord', 'One string walks down while the chord stays. What does it turn it into?'],
  ['line-cliche', [[0, ''], [0, 'maj7'], [0, '7'], [5, '']], 'A line inside one chord', 'One string walks down while the chord stays. What does it turn it into?'],
  ['three-chord-trick', [[0, ''], [5, ''], [7, '']], 'Three chords, three lines', 'How far does your hand really have to go?'],
  ['four-chord-loop', [[0, ''], [7, ''], [9, 'm'], [5, '']], 'The four-chord loop', 'Which string hardly moves at all?'],
  ['doo-wop', [[0, ''], [9, 'm'], [5, ''], [7, '']], 'Doo-wop, line by line', 'Which string hardly moves at all?'],
  ['chord-progression', [[0, ''], [9, 'm'], [5, ''], [7, '']], 'Four chords, three lines', 'What if you followed one string and not the chords?'],
  ['circle-progression', [[4, 'm7'], [9, 'm7'], [2, 'm7'], [7, '7'], [0, 'maj7']], 'Down the circle', 'Two strings take turns. When does each one move?'],
  ['backdoor', [[5, 'm7'], [10, '7'], [0, 'maj7']], 'Backdoor progression', 'It gets home without the leading tone. Which lines bring it there?'],
  ['pachelbel', [[0, ''], [7, ''], [9, 'm'], [4, 'm'], [5, ''], [0, ''], [5, ''], [7, '']], 'Pachelbel’s lines', 'Eight chords. How does the top string find its tune?']
].map(([term, steps, name, ask]) => ({ id: 'moves', subject: 'Harmony', terms: [term], name, ask, words: term.replace(/-/g, ' '), steps, o: { to: term } }));
export const stepsOf = to => CHANGES.find(c => c.terms[0] === to)?.steps;

// Its small picture: the three lines themselves, on the top strings of a guitar in standard tuning.
const NECK = { midi: [40, 45, 50, 55, 59, 64], n: 6, frets: 22, capo: 0 }, ROLE = ['R', '♭9', '9', '♭3', '3', '4', '♭5', '5', '♯5', '6', '♭7', '7'], bare = ([n, kind]) => ({ pc: n, tones: SET[kind].map((x, i) => ({ pc: (n + x) % 12, role: kind === 'dim7' && x === 9 ? '𝄫7' : kind === '7#9' && x === 3 ? '♯9' : x === 2 && i === 1 ? '2' : ROLE[x], name: '' })) });
export function strands(steps) {
  const p = roads(steps.map(bare), NECK, { loop: steps.length > 2 })[0].grips, all = p.flatMap(g => g.m), a = Math.min(...all), z = Math.max(...all), n = p.length, X = c => 14 + c * 140 / (n - 1), Y = m => 52 - (m - a) / Math.max(1, z - a) * 44, r = v => Math.round(v * 10) / 10; let s = '';
  for (let i = 0; i < 3; i++) for (let c = 0; c < n; c++) { const y = Y(p[c].m[i]); if (c + 1 < n) { const v = Y(p[c + 1].m[i]), h = (X(c + 1) - X(c)) / 2, go = v !== y; s += `<path d="M${r(X(c))} ${r(y)}${go ? `C${r(X(c) + h)} ${r(y)} ${r(X(c) + h)} ${r(v)} ${r(X(c + 1))} ${r(v)}` : `H${r(X(c + 1))}`}" fill="none" stroke="${go ? '#2f8f62' : 'var(--ink)'}" stroke-width="${go ? 1.8 : 1.3}"/>`; } s += `<circle cx="${r(X(c))}" cy="${r(y)}" r="3.4" fill="${p[c].t[i].role === 'R' ? '#c9562f' : c && p[c - 1].m[i] !== p[c].m[i] ? '#2f8f62' : 'var(--ink)'}"/>`; }
  return `<svg class="thumb" viewBox="0 0 168 60" aria-hidden="true">${s}</svg>`;
}
