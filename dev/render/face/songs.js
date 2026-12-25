// The app's songs, read from its own list (tracks-v2.json), as chords a neck can show. Pure: no page, no sound.
// A song there is written in numerals against the major scale of its home note, one word a bar, a comma between two chords in one bar, and /3 for a bass note.
import { parse, show, ascii, mod } from './kit.js';
const STEP = [0, 2, 4, 5, 7, 9, 11], ROMAN = { I: 0, II: 1, III: 2, IV: 3, V: 4, VI: 5, VII: 6 };
const at = (tonic, letters, semis) => { const letter = mod(tonic.letter + letters, 7), nat = STEP[letter], home = STEP[tonic.letter] + tonic.acc; let acc = mod(home + semis - nat, 12); if (acc > 6) acc -= 12; return { letter, acc }; };
const easy = sp => { if (Math.abs(sp.acc) < 2) return sp; const pc = mod(STEP[sp.letter] + sp.acc, 12); for (const acc of [0, sp.acc < 0 ? -1 : 1]) for (let letter = 0; letter < 7; letter++) if (mod(STEP[letter] + acc, 12) === pc) return { letter, acc }; return sp; };      // nobody reads B double flat for pleasure
// A power chord is neither major nor minor, so its numeral is always a capital. 'bVII7' in C is { roman, name: 'B♭7', symbol: 'Bb7' }.
export function chord(numeral, tonicName) {
  const m = /^([b#]?)([ivIV]+)(.*?)(?:\/([b#]?)(\d))?$/.exec(numeral.replace(/^#iv5$/i, 'bV5'));      // a riff's power chord on the tritone is a flat five, as in the app
  if (!m || ROMAN[m[2].toUpperCase()] == null) return null; const [, mark, word, tail, bm, bass] = m, i = ROMAN[word.toUpperCase()], shift = mark === 'b' ? -1 : mark === '#' ? 1 : 0, tonic = parse(tonicName), minor = word === word.toLowerCase(), t = tail.replace('ø7', 'm7b5').replace('ø', 'm7b5').replace('°7', 'dim7').replace('°', 'dim').replace(/^69$/, '6/9').replace(/^5$/, '5'), root = easy(at(tonic, i, STEP[i] + shift)), kind = (minor && !/^(m7b5|dim|5|sus)/.test(t) ? 'm' : '') + t, low = bass ? easy(at(tonic, +bass - 1, STEP[+bass - 1] + (bm === 'b' ? -1 : bm === '#' ? 1 : 0))) : null;
  const symbol = ascii(root).replace('s', '#') + kind.replace(/^maj7#11$/, 'maj7'), words = show(root) + kind.replace('m7b5', 'm7♭5').replace('dim7', '°7').replace('dim', '°').replace(/b(\d)/g, '♭$1').replace(/#(\d)/g, '♯$1'); return { roman: (mark === 'b' ? '♭' : mark === '#' ? '♯' : '') + (tail === '5' ? word.toUpperCase() : word) + tail.replace(/b(\d)/g, '♭$1').replace(/#(\d)/g, '♯$1') + (bass ? '/' + (bm === 'b' ? '♭' : bm === '#' ? '♯' : '') + bass : ''), name: words + (low ? '/' + show(low) : ''), symbol, bass: low ? ascii(low).replace('s', '#') : null };
}
export function read(track) {
  const tonic = track.key.tonic, bars = s => { const words = s.roman.trim().split(/[\s|]+/).filter(Boolean).map(w => w.split(',').filter(Boolean)), out = []; for (let i = 0; i < Math.max(s.bars || 0, words.length); i++) { const w = words[i % words.length], c = w.map(n => chord(n, tonic)).filter(Boolean); out.push(c.length ? c : out.at(-1) || []); } return out; };
  const beats = +track.metre.split('/')[0], sections = track.sections.map(s => ({ name: s.name, bars: bars(s) }));
  return { id: track.id, title: track.title, group: track.genreGroup, words: [track.title, track.family, track.genreGroup, ...(track.tags || [])].join(' ').toLowerCase(), key: { tonic: ascii(parse(tonic)), scale: track.key.mode }, tempo: track.tempo, metre: track.metre, beats, pulse: +track.metre.split('/')[1] === 8 ? .5 : 1, about: track.subtitle, sections };
}

// ---- The band's own form of a song ----  Sections of bars, each bar one or more { root, q }: root in semitones above the song's home, q the kind. An empty place holds the chord before it.
const DEG = ['I', 'bII', 'II', 'bIII', 'III', 'IV', '#IV', 'V', 'bVI', 'VI', 'bVII', 'VII'], LOW = ['1', 'b2', '2', 'b3', '3', '4', '#4', '5', 'b6', '6', 'b7', '7'], MINOR = { min: '', m7: '7', m9: '9', m6: '6', m11: '11', madd9: 'add9', dim: '°', dim7: '°7', m7b5: 'ø7', mmaj7: 'maj7' }, MAJOR = { maj: '', aug: '+', maj7s11: 'maj7#11' };
export const kinds = Object.freeze({ '': 'maj', m: 'min', dim: 'dim', aug: 'aug', 'm7b5': 'm7b5', 7: '7', m7: 'm7', maj7: 'maj7', dim7: 'dim7', sus2: 'sus2', sus4: 'sus4', 5: '5', 6: '6', m6: 'm6', 9: '9', m9: 'm9', maj9: 'maj9', add9: 'add9', '7sus4': '7sus4' });
export function numeral(c) { const r = mod(c.root, 12), d = c.up && /^(dim|m7b5)/.test(c.q) && r ? '#' + DEG[r - 1] : c.q === '5' && r === 6 ? 'bV' : DEG[r], minor = c.q in MINOR; return (minor ? d.replace(/[IV]+/, m => m.toLowerCase()) : d) + (minor ? MINOR[c.q] : MAJOR[c.q] ?? c.q) + (c.bass != null && mod(c.bass, 12) !== r ? '/' + LOW[mod(c.bass, 12)] : ''); }
// Every bar written out, so that one of them can be changed without changing its twins.
export const bars = s => { let last = { root: 0, q: 'maj' }; return s.sections.map(x => Array.from({ length: x.bars }, (_, i) => { const cell = x.chords?.[i]; return (Array.isArray(cell) && cell.length ? cell : [null]).map(c => last = c || last); })); };
export function fromBand(s, about = {}) {
  const [n, d] = (s.meter || '4/4').split('/').map(Number), all = bars(s), sections = s.sections.map((x, i) => { const key = x.key?.tonic ?? s.key.tonic; return { name: x.name || `Part ${i + 1}`, bars: all[i].map(b => b.map(c => chord(numeral(c), key)).filter(Boolean)) }; });
  return { group: 'Yours', ...about, id: about.id, title: s.title || about.title || 'Untitled', key: { tonic: ascii(parse(s.key.tonic)), scale: s.key.mode }, tempo: s.tempo, metre: s.meter || '4/4', beats: n, pulse: d === 8 ? .5 : 1, sections };
}
