// What makes a mode sound like itself, and progressions that keep it that way.
// Chords are never looked up from a list for "minor" or "major". They are stacked from the scale itself, so whatever is offered belongs to the mode.
import { MODES, mod, parseKey, parseNote, spell, chord, rng, low, homeName } from './theory.mjs';
import { parse, show } from './chart.mjs';
import { styleOf } from './styles.mjs';
import { ROADS, SHEETS } from './roads.mjs';
import { tasteOf } from './choices.mjs';

/**
 * own: the notes, in semitones above home, that set this mode apart. One of them has to be heard.
 * must: which of them, where any home chord already holds the other. D7 has the major third of Phrygian dominant and says nothing about its flat second.
 * near: the scale it is most easily mistaken for. pull: the degree that steals home if it is given the chance (the relative major's tonic).
 * drag: how strongly it does so.
 * home: how the home chord can be dressed, plain to rich. end: which chords lead home, and how well, by degree.
 * roads: shapes players really use, by degree. The search below finds others and judges all of them the same way.
 */
export const ABOUT = {
  major: { label: 'Major (Ionian)', group: 'Everyday', own: [11, 5], near: 'mixolydian', pull: null, home: ['', 'maj7', 'maj9', '6/9'], end: { 5: 1, 4: .7, 2: .5, 7: .1 }, roads: ['1 5 6 4', '1 4 5 1', '1 6 4 5', '1 4', '2 5 1 1', '1 3 4 5', '1 4 1 5', '6 4 1 5'], feel: 'settled and bright', listen: 'the seventh a half step under home' },
  minor: { label: 'Natural minor (Aeolian)', group: 'Everyday', own: [8], near: 'dorian', pull: 3, drag: 0.3, home: ['m', 'm7', 'm9'], end: { 7: .9, 5: .8, 6: .7, 4: .6 }, roads: ['1 6 7 1', '1 7 6 7', '1 6 4 5', '1 4 6 7', '1 6', '1 7 6 6', '1 4 1 5', '1 6 4 7'], feel: 'dark and steady', listen: 'the flat sixth leaning down on the fifth' },
  dorian: { label: 'Dorian', group: 'Everyday', own: [9], near: 'minor', pull: 7, drag: 0.3, home: ['m', 'm7', 'm9', 'm6', 'm13'], end: { 4: 1, 2: .7, 7: .35, 5: .4 }, roads: ['1 4', '1 1 4 4', '1 2 3 2', '1 3 7 4', '1 2', '1 4 1 4', '1 7 4 1', '1 5 4 1'], feel: 'minor, but with the lights on', listen: 'the natural sixth, bright against a minor home' },
  mixolydian: { label: 'Mixolydian', group: 'Everyday', own: [10], near: 'major', pull: 4, drag: 0.25, home: ['', '7', '9', '13', '9sus4'], end: { 7: 1, 5: .8, 4: .5, 2: .4 }, roads: ['1 7 4 1', '1 7', '1 1 7 4', '1 5 4 1', '1 7 1 4', '1 5 7 1', '1 4 7 1', '1 2 7 1'], feel: 'major with the edge worn off', listen: 'the flat seventh that keeps it from settling' },
  lydian: { label: 'Lydian', group: 'Colour', own: [6], near: 'major', pull: 5, drag: 2, home: ['', 'maj7', 'maj9', 'maj7#11', '6/9'], end: { 2: 1, 7: .7, 3: .3, 6: .3 }, roads: ['1 2', '1 1 2 2', '1 2 7 2', '1 2 3 2', '1 7 2 1', '1 2 6 2', '1 3 2 1', '1 2 1 7'], feel: 'floating, a little too bright to be real', listen: 'the raised fourth, a half step under the fifth' },
  phrygian: { label: 'Phrygian', group: 'Colour', own: [1], near: 'minor', pull: 6, drag: 1.4, home: ['m', 'm7', '7sus4b9'], end: { 2: 1, 7: .8, 3: .35, 4: .3 }, roads: ['1 2', '1 1 2 1', '1 2 3 2', '1 2 7 1', '1 7 2 1', '1 4 2 1', '1 2 1 7', '1 3 2 1'], feel: 'low and threatening', listen: 'the flat second, a half step above home' },
  locrian: { label: 'Locrian', group: 'Colour', hold: .5, own: [6, 1], near: 'phrygian', pull: 2, drag: 1.2, home: ['dim', 'm7b5'], end: { 2: .8, 5: 1, 7: .6, 3: .4 }, roads: ['1 5', '1 2', '1 5 1 2', '1 1 5 1', '1 2 1 5', '1 5 1 7', '1 1 2 5'], feel: 'a home that won’t hold still', listen: 'the flat fifth, where a stable fifth should be' },
  harmonicMinor: { label: 'Harmonic minor', group: 'Minor with a pull', own: [11], near: 'minor', pull: null, home: ['m', 'm(maj7)', 'm(add9)'], end: { 5: 1, 7: .6, 4: .4, 2: .4 }, roads: ['1 4 5 1', '1 6 5 1', '1 5', '1 6 4 5', '2 5 1 1', '1 5 1 4', '1 1 5 5', '1 4 1 5'], feel: 'dramatic, with a strong pull home', listen: 'the raised seventh, and the wide step below it' },
  melodicMinor: { label: 'Melodic minor', group: 'Minor with a pull', own: [9, 11], near: 'dorian', pull: null, home: ['m6', 'm(maj7)', 'm6/9'], end: { 5: 1, 4: .8, 2: .6, 7: .4 }, roads: ['1 4', '1 2 5 1', '1 4 5 1', '1 5', '2 5 1 1', '1 4 1 5', '1 1 4 5'], feel: 'minor on the bottom, major on top', listen: 'the natural sixth and seventh over a minor home' },
  phrygianDominant: { label: 'Phrygian dominant', group: 'Minor with a pull', own: [1, 4], must: [1], near: 'phrygian', pull: 4, drag: 0.5, home: ['', '7', '7b9'], end: { 2: 1, 7: .8, 6: .3 }, roads: ['1 2', '1 1 2 1', '1 2 7 1', '1 7 1 2', '1 2 1 7', '1 7 2 1'], feel: 'Spanish and Middle Eastern, always tense', listen: 'the flat second against a major third' },
  lydianDominant: { label: 'Lydian dominant', group: 'Jazz colours', own: [6, 10], must: [6], near: 'mixolydian', pull: null, home: ['7', '9', '9#11', '13#11'], end: { 2: 1, 5: .7, 7: .7 }, roads: ['1 2', '1 5', '1 1 2 1', '1 7 2 1', '1 2 7 1', '1 5 2 1'], feel: 'bluesy and floating at once', listen: 'the raised fourth together with the flat seventh' },
  mixolydianb6: { label: 'Mixolydian ♭6', group: 'Jazz colours', own: [8, 4], must: [8], near: 'mixolydian', pull: 4, drag: 0.4, home: ['', '7', '9'], end: { 4: .9, 7: 1, 5: .7 }, roads: ['1 4', '1 7 4 1', '1 7', '1 4 7 1', '1 5', '1 5 4 1'], feel: 'major with a shadow over it', listen: 'the flat sixth under a major home' },
  doubleHarmonic: { label: 'Double harmonic', group: 'Minor with a pull', own: [1, 11], near: 'phrygianDominant', pull: null, home: ['', 'maj7'], end: { 2: 1, 4: .5, 3: .3 }, roads: ['1 2', '1 1 2 1', '1 4 2 1', '1 2 1 4', '1 2 4 1'], feel: 'ornate, two wide steps in one scale', listen: 'half steps on both sides of home' },
  hungarianMinor: { label: 'Hungarian minor', group: 'Minor with a pull', own: [6, 11], near: 'harmonicMinor', pull: null, home: ['m', 'm(maj7)'], end: { 5: 1, 6: .7, 7: .5 }, roads: ['1 5', '1 6 5 1', '1 1 5 1', '1 6 1 5', '1 5 6 1'], feel: 'harmonic minor with a sharper edge', listen: 'the raised fourth and raised seventh' },
};
/** The notes a loop has to play before it says anything about its mode. */
const owed = A => A.must || A.own;
/** What each of those notes is, so that a chord is only credited with the note it holds. The part before the comma is the note's name. */
const NOTE = { 1: 'the flat second, a half step above home', 4: 'the major third, bright against the flat notes round it', 5: 'the fourth, leaning down on the third', 6: 'the raised fourth, a half step under the fifth', 8: 'the flat sixth, leaning down on the fifth', 9: 'the natural sixth, bright against a minor home', 10: 'the flat seventh, which keeps it from settling', 11: 'the seventh, a half step under home' }, NOTES = { locrian: { 6: 'the flat fifth, where a stable fifth should be' }, harmonicMinor: { 11: 'the raised seventh, a half step under home' }, melodicMinor: { 11: 'the raised seventh, a half step under home' }, hungarianMinor: { 11: 'the raised seventh, a half step under home' } };
export const noteSays = (mode, o) => NOTES[mode]?.[o] ?? NOTE[o];
/** Scales with fewer notes borrow their chords from a mode that contains them. `rest` are that mode's notes the band leaves alone, so nothing argues with what you play. */
export const INSIDE = {
  'minor pentatonic': { over: 'minor', steps: [0, 3, 5, 7, 10], rest: [2, 8], label: 'Minor pentatonic' }, 'blues scale': { over: 'mixolydian', steps: [0, 3, 5, 6, 7, 10], rest: [], label: 'Blues scale' },
  'major pentatonic': { over: 'major', steps: [0, 2, 4, 7, 9], rest: [5, 11], label: 'Major pentatonic' },
};
export const GROUPS = Object.entries(ABOUT).reduce((g, [k, a]) => ((g[a.group] ||= []).push(k), g), {});

const HEAVY = ['metal', 'gallop', 'thrash', 'powermetal', 'doom', 'death', 'blackmetal', 'hardcore', 'djent', 'thall', 'lowriff', 'stoner', 'punk', 'grunge', 'rock', 'prog', 'jazzmetal', 'melodicprog', 'funkmetal', 'heavyblues'], JAZZY = ['jazzmetal', 'melodicprog', 'swing', 'jazzwaltz', 'bossa', 'neosoul', 'lofi', 'citypop', 'gospel', 'house'], SEVENTHS = ['funkmetal', 'heavyblues', 'funk', 'afrobeat', 'disco', 'samba', 'salsa', 'gfunk', 'hiphop', 'dreamwave', 'soul68', 'slowblues', 'shuffle', 'reggae'];
/** Which counted kind of music stands behind each style, and who its relatives are when the count is thin. */
export const KIND = { jazzmetal: 'jazz', melodicprog: 'neosoul', funkmetal: 'funk', heavyblues: 'blues', metal: 'metal', gallop: 'metal', powermetal: 'metal', thrash: 'extreme', death: 'extreme', blackmetal: 'extreme', doom: 'doom', stoner: 'doom', djent: 'progmetal', thall: 'progmetal', lowriff: 'progmetal', punk: 'punk', hardcore: 'punk', prog: 'progrock', prog70s: 'progrock', math58: 'indie', indie: 'indie', rock: 'rock', grunge: 'alt', shuffle: 'blues', slowblues: 'blues', funk: 'funk', afrobeat: 'afro', motown: 'soul', soul68: 'soul', neosoul: 'neosoul', citypop: 'neosoul', gospel: 'gospel', swing: 'jazz', jazzwaltz: 'jazz', bossa: 'brazil', samba: 'brazil', salsa: 'latin', cumbia: 'latin', rumba: 'latin', dembow: 'latin', reggae: 'reggae', ska: 'reggae', country: 'country', twostep: 'country', bluegrass: 'bluegrass', folk: 'folk', celtic: 'celtic', pop: 'pop', ballad: 'pop', electropop: 'pop', disco: 'disco', italo: 'disco', house: 'electro', acid: 'electro', trance: 'electro', chiptune: 'electro', synthwave: 'synth', dreamwave: 'synth', synthpop: 'synth', lofi: 'rap', hiphop: 'rap', gfunk: 'rap', trap: 'rap' };
export const KIND_NAME = { metal: 'metal', extreme: 'thrash, death and black metal', doom: 'doom and stoner', progmetal: 'prog metal', punk: 'punk', progrock: 'prog rock', indie: 'indie rock', rock: 'classic rock', alt: 'alternative rock', blues: 'blues', funk: 'funk', afro: 'Afropop', soul: 'soul', neosoul: 'neo-soul', gospel: 'gospel', jazz: 'jazz', brazil: 'Brazilian', latin: 'Latin', reggae: 'reggae', country: 'country', bluegrass: 'bluegrass', folk: 'folk', celtic: 'Celtic', pop: 'pop', disco: 'disco', electro: 'electronic', synth: 'synth', rap: 'hip hop' };
const KIN = [['metal', 'progmetal', 'extreme', 'doom'], ['funk', 'soul', 'neosoul', 'rap', 'afro', 'gospel'], ['jazz', 'brazil', 'neosoul'], ['rock', 'alt', 'indie', 'progrock', 'blues', 'punk'], ['country', 'bluegrass', 'folk', 'celtic'], ['electro', 'synth', 'disco', 'pop'], ['latin', 'reggae', 'brazil']], SUM = {};
const total = (mode, L) => SUM[mode + L] ??= Object.values(ROADS[mode] || {}).reduce((s, o) => s + L.reduce((a, g) => a + (o[g] || 0), 0), 0);
/** How likely this loop is in this kind of music, leaning on its relatives, and then on everybody, where few songs were counted. */
export function usage(mode, road, style) { const o = ROADS[mode]?.[road], g = KIND[style] || 'rock', kin = KIN.find(k => k.includes(g)) || [g], all = total(mode, ['all']); if (!all) return { p: 0, songs: 0, all: 0 }; const n = L => L.reduce((a, k) => a + (o?.[k] || 0), 0), pa = n(['all']) / all, pk = (n(kin) + 25 * pa) / (total(mode, kin) + 25); return { p: (n([g]) + 10 * pk) / (total(mode, [g]) + 10), songs: o?.[g] || 0, all: o?.all || 0, kind: g }; }
/** Shapes that live in riffs and in jazz charts, which chord sheets rarely write down. */
const IDIOM = {
  jazz: { major: ['2 5 1 1', '1 6 2 5', '3 6 2 5'], harmonicMinor: ['2 5 1 1', '1 4 2 5'], melodicMinor: ['2 5 1 1', '1 2 5 1'], dorian: ['1 1 2 2', '1 2 1 2'], minor: ['1 4 7 6'], lydian: ['1 1 2 2'] },
  blend: { dorian: ['1 4 3 2', '1 2 3 2', '1 1 4 4'], minor: ['1 6 4 7', '1 4 6 7'], phrygian: ['1 2 1 7', '1 1 2 3'], lydian: ['1 2 7 1', '1 1 2 2'], mixolydian: ['1 7 4 1', '1 1 7 4'], major: ['1 3 4 2', '4 3 2 1'], harmonicMinor: ['1 4 2 5'], melodicMinor: ['1 4 1 4', '1 2 5 1'] },
  heavy: { phrygian: ['1 1 2 1', '1 2 1 7', '1 2 3 2'], phrygianDominant: ['1 1 2 1', '1 2 1 7'], locrian: ['1 5 1 2', '1 2 1 5'], dorian: ['1 1 4 1', '1 2 3 2'], lydian: ['1 1 2 1'], doubleHarmonic: ['1 1 2 1', '1 2 1 2'] },
};
const kindOf = id => ['jazzmetal', 'melodicprog'].includes(id) ? 'blend' : ['swing', 'jazzwaltz', 'bossa'].includes(id) ? 'jazz' : HEAVY.includes(id) && !['rock', 'grunge', 'punk'].includes(id) ? 'heavy' : 'songs';
/** In these modes the fifth chord pulls hard enough that home needs no other help. */
const PULLS_HOME = ['major', 'harmonicMinor', 'melodicMinor', 'hungarianMinor'];
/** How a genre dresses its chords: 0 triads, 1 sevenths, 2 ninths and beyond. */
export const dress = id => JAZZY.includes(id) ? 2 : SEVENTHS.includes(id) ? 1 : 0;
export const heavy = id => HEAVY.includes(id);

/** The chord that grows on one degree of the scale. Extensions are added only when they don't rub: no flat ninth, and no fourth over a major third. */
export function built(K, d, rich = 0) {
  const n = K.scale.length, at = k => { const s = K.scale[(d - 1 + k) % n]; return mod(s.pc - K.scale[d - 1].pc); }, t = at(2), f = at(4), s = at(6), nine = at(1), four = at(3), six = at(5), r = K.scale[d - 1], name = spell(r.l, r.pc);
  const tri = t === 4 && f === 7 ? '' : t === 3 && f === 7 ? 'm' : t === 3 && f === 6 ? 'dim' : t === 4 && f === 8 ? '+' : null; if (tri === null) return null; let q = tri;
  if (rich) {
    if (tri === '') q = s === 11 ? (rich > 1 && nine === 2 ? 'maj9' : 'maj7') : s === 10 ? (rich > 1 ? (nine === 2 ? (six === 9 ? '13' : '9') : '7') : '7') : '';
    else if (tri === 'm') q = s === 10 ? (rich > 1 && nine === 2 ? 'm9' : 'm7') : s === 11 ? 'm(maj7)' : 'm'; else if (tri === 'dim') q = s === 10 ? 'm7b5' : s === 9 ? 'dim7' : 'dim'; else q = s === 11 ? 'maj7#5' : s === 10 ? '7#5' : '+';
  }
  void four; return { d, sym: name + q, c: chord(name + q), tri };
}
/** Home, dressed so that the chord itself carries the mode where it can. */
export function homeChord(K, rich = 0, tell = false) {
  const A = ABOUT[K.mode], n = spell(K.l, K.pc), S = new Set(K.scale.map(x => x.pc)), L = A.home.map(q => ({ q, c: chord(n + q), r: /9|11|13/.test(q) ? 2 : /[67]/.test(q) ? 1 : 0 })).filter(x => x.c.tones.every(t => S.has(t.pc))), own = x => owed(A).some(o => x.c.pcs.has(mod(K.pc + o)));
  const near = P => P.slice().sort((x, y) => Math.abs(x.r - rich) - Math.abs(y.r - rich) || y.r - x.r)[0]; if (tell) { const t = near(L.filter(own)); if (t) return n + t.q; } return n + near(L).q;
}
/** The notes of a chord that players are sure to sound. Once a chord has a seventh its plain fifth is usually left out, so a mode can't rely on it. */
export const voiced = c => new Set(c.tones.filter(t => t.deg === '1' || c.tones.length < 4 || c.req.includes(t.deg)).map(t => t.pc));
/** Every chord the mode owns, with its number, and what it does for the mode. */
export function chordsOf(key, rich = 0) {
  const K = parseKey(key), A = ABOUT[K.mode], out = []; for (let d = 1; d <= K.scale.length; d++) { const x = d === 1 ? { d, sym: homeChord(K, rich), tri: '' } : built(K, d, rich); if (!x) continue; x.c = chord(x.sym); const sure = voiced(x.c), own = owed(A).filter(o => sure.has(mod(K.pc + o))); out.push({ ...x, num: numeral(x.c, K), own, home: d === 1, pull: d === A.pull, unstable: ['dim', 'hdim', 'aug'].includes(x.c.kind) && d !== 1 }); } return out;
}
const ROM = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII'];
/** The number of a chord, counted against the major scale on the same home note, the way players write modes: Dorian is i and IV, Phrygian is i and ♭II. */
export function numeral(c, K) { if (c.nc) return 'N.C.'; const i = mod(c.rl - K.l, 7), diff = mod(c.root - (K.pc + MODES.major[i]) + 6) - 6, small = c.third ? c.third === 'b3' : K.scale.some(s => s.pc === mod(c.root + 3)) && !K.scale.some(s => s.pc === mod(c.root + 4)); const q = c.kind === 'dim' ? '°' : c.kind === 'hdim' ? 'ø' : c.kind === 'aug' ? '+' : '', x = c.sev === '7' ? (small ? '(maj7)' : 'maj7') : c.sev ? '7' : c.six ? '6' : c.kind === 'power' ? '5' : ''; const z = c.sus && c.kind !== 'power' ? 'sus' : ''; return (diff < 0 ? '♭'.repeat(-diff) : '♯'.repeat(diff)) + (small ? ROM[i].toLowerCase() : ROM[i]) + q + (q === 'ø' ? '7' : x) + z; }

/** How common a loop is, in words that can be checked. */
export const usedBy = u => !u ? '' : u.songs >= 5 ? `${u.songs.toLocaleString('en')} ${KIND_NAME[u.kind]} songs use it` : u.all > 1 ? `${u.all.toLocaleString('en')} songs use it` : '';

/** The other notes that could be home for exactly these seven: C for the notes of D Dorian, G minor for those of C Lydian dominant. Steps above home. */
const RIVALS = new Map(), rivalsOf = K => { let R = RIVALS.get(K.mode); if (!R) { const S = MODES[K.mode]; R = []; for (const m of ['major', 'minor', 'harmonicMinor', 'melodicMinor']) for (const o of S) if (o && MODES[m].every(s => S.includes(mod(s + o)))) R.push({ o, minor: m !== 'major', mode: m }); RIVALS.set(K.mode, R); } return R; };
const standing = c => !c.nc && (c.bass == null || c.bass === c.root);
/** Where a row of chords, going round, resolves into a home that isn’t the one you are practicing. A dominant falling a fifth or a leading-note chord rising a half step is the strongest thing harmony can say, and one is enough. A held bass note takes the floor away from it. */
export function falls(K, row) {
  const out = [], n = row.length; if (n < 2) return out;
  for (const r of rivalsOf(K)) { const t = mod(K.pc + r.o); row.forEach((a, i) => { const b = row[(i + 1) % n]; if (a.root === b.root || b.root !== t || !standing(a) || !standing(b) || b.third !== (r.minor ? 'b3' : '3') || b.fifth !== '5') return; const gap = mod(a.root - t); if (gap === 7 && a.third === '3' && a.fifth === '5' || gap === 11 && a.third === 'b3' && a.fifth === 'b5') out.push({ at: i, from: a.sym, to: b.sym, home: spell(b.rl, t, true) + (r.minor ? ' minor' : ' major') }); }); }
  return out;
}
/** A quieter way to lose home: another steady chord is simply there more, or as much and arrived at last. */
export function leans(K, row) {
  const n = row.length, mine = row.filter(c => c.root === K.pc && standing(c)).length;
  for (const r of rivalsOf(K)) { const t = mod(K.pc + r.o), seat = c => c.root === t && standing(c) && c.third === (r.minor ? 'b3' : '3') && c.fifth === '5', count = row.filter(seat).length; if (!count) continue; if (row.some((a, i) => { const b = row[(i + 1) % n]; return seat(b) && standing(a) && a.root !== b.root && (count > mine || count === mine && i === n - 2 && [5, 7, 10].includes(mod(a.root - t))); })) return spell(row.find(seat).rl, t, true) + (r.minor ? ' minor' : ' major'); }
  return null;
}

/** Does this chart sound like the mode it claims? Read as a listener would: what is heard most, what is heard first, and which note feels like the floor. */
export function check(chart, key = chart.key) {
  const ch = typeof chart === 'string' ? parse(chart, { key: key?.name || key }) : chart, K = parseKey(key?.name || key), A = ABOUT[K.mode], S = new Set(K.scale.map(n => n.pc)), rel = A?.pull ? K.scale[A.pull - 1].pc : null, X = ch.bars.flatMap((b, i) => b.chords.map(c => ({ ...c, bar: i, first: c.t === 0 }))).filter(x => !x.c.nc), len = X.reduce((s, x) => s + x.d, 0) || 1, say = [], wrong = [];
  for (const x of X) { const o = x.c.tones.filter(t => !S.has(t.pc)); if (o.length) wrong.push({ bar: x.bar, sym: x.sym, notes: o.map(t => spell(t.l, t.pc, true)) }); }
  const home = X.filter(x => low(x.c) === K.pc).reduce((s, x) => s + x.d, 0) / len, own = A ? owed(A).map(o => ({ o, share: X.filter(x => voiced(x.c).has(mod(K.pc + o))).reduce((s, x) => s + x.d, 0) / len })) : [], tell = Math.max(0, ...own.map(x => x.share)); let steal = 0;
  if (rel != null) X.forEach((x, i) => { const p = X[(i + X.length - 1) % X.length], big = x.c.third === '3' && x.c.root === rel; if (!big) return; steal += x.d / len * (x.bar % 4 === 0 ? 2 : 1) * (.6 + A.drag); if (mod(p.c.root - x.c.root) === 7 && p.c.third === '3' && X.length > 1) { steal += .5; say.push(`${p.sym} to ${x.sym} sounds like a cadence into ${spell(x.c.rl, x.c.root, true)} major, not ${K.name}.`); } });
  const rivals = {}; for (const x of X) if (low(x.c) !== K.pc) rivals[low(x.c)] = (rivals[low(x.c)] || 0) + x.d / len; const rival = PULLS_HOME.includes(K.mode) ? 0 : Math.max(0, ...Object.values(rivals)), hold = A?.hold || .2, start = X[0] && X[0].c.root === K.pc, name = o => { const n = K.scale.find(s => s.pc === mod(K.pc + o)); return n ? spell(n.l, n.pc, true) : ''; };
  if (wrong.length) say.push(`Outside the scale: ${wrong.map(w => `${w.sym} (${w.notes.join(', ')})`).join('; ')}.`); if (!tell && A) say.push(`${owed(A).map(name).join(' and ')} never sounds, so nothing here says ${A.label} yet.`); if (home < hold) say.push(`${spell(K.l, K.pc, true)} is home, but it isn’t heard enough to feel like it.`); if (rival > home + .01) say.push(`${Object.entries(rivals).sort((a, b) => b[1] - a[1]).slice(0, 1).map(([p]) => { const n = K.scale.find(s => s.pc === +p); return n ? spell(n.l, n.pc, true) : ''; })} is heard more than ${spell(K.l, K.pc, true)}, so it may start to feel like home.`);
  const away = A && tasteOf().rest ? falls(K, X.map(x => x.c)) : []; for (const f of away.slice(0, 2)) say.push(`${f.from.replace(/#/g, '♯')} to ${f.to.replace(/#/g, '♯')} is a cadence into ${f.home}, so home moves there.`);
  return { ok: !wrong.length && tell > 0 && home >= hold - .001 && rival <= home + .01 && steal < .8 && !away.length, falls: away, inside: !wrong.length, wrong, home: +home.toFixed(2), tell: +tell.toFixed(2), steal: +steal.toFixed(2), start, say, score: (wrong.length ? -2 * wrong.length : 0) + (tell ? 1 - Math.abs(tell - .4) : -2) + Math.min(home, .55) * 1.6 - steal * 1.5 + (start ? .5 : 0) };
}

const say1 = (K, x) => { const A = ABOUT[K.mode], c = x.find(q => q.own.length && !q.home) || x.find(q => q.own.length); if (!c) return A.listen; const sym = c.sym.replace(/#/g, '♯').replace(/([A-G\d])b/g, '$1♭'), name = o => { const s = K.scale.find(s => s.pc === mod(K.pc + o)); return spell(s.l, s.pc, true); }, says = o => noteSays(K.mode, o), root = c.own.find(o => c.c.root === mod(K.pc + o)); if (root != null) return `${sym} stands on ${says(root)}.`; return c.own.length === 1 ? `${sym} holds ${name(c.own[0])}: ${says(c.own[0])}.` : `${sym} holds ${c.own.map(o => `${name(o)}, ${says(o).split(',')[0]}`).join(', and ')}.`; };
/** Chords in a sentence. A plain major chord has the same name as its note, so it is called a chord: "D is in the D chord". */
export const chordsIn = L => { const plain = L.some(s => /^[A-G][#b♯♭]?$/.test(s)), list = L.length > 2 ? L.slice(0, -1).join(', ') + ' and ' + L.at(-1) : L.join(' and '); return plain ? `the ${list} chord${L.length > 1 ? 's' : ''}` : list; };
/** Where the mode's own note is. */
const where = (K, x) => { const A = ABOUT[K.mode], L = [...new Set(x.filter(q => q.own.length).map(q => q.sym))], o = [...new Set(x.flatMap(q => q.own))].sort((a, b) => A.own.indexOf(a) - A.own.indexOf(b)).map(o => K.scale.find(s => s.pc === mod(K.pc + o))).map(s => spell(s.l, s.pc, true)); return L.length ? `${o.join(' and ')} ${o.length > 1 ? 'are' : 'is'} in ${chordsIn(L)}.` : ''; };
/**
 * Progressions in a mode, best first and different from each other.
 *   bars: how long before it repeats. moving: 'one' chord, 'two' chords, 'more' (three or four), or 'song' (four bars and an answer).
 *   rich: 0 plain chords, 1 sevenths, 2 ninths and beyond. Left out, the style decides.
 * What players of this music really loop comes first. Every order of the mode's own chords is tried as well, and nothing is offered before it has been checked.
 */
export function progressions(key, { style = 'rock', bars = 4, moving = 'more', rich = null, seed = 1, count = 3, pedal = null } = {}) {
  const K = parseKey(key), A = ABOUT[K.mode]; if (!A) throw Error(`I don’t have progressions for ${K.mode} yet.`);
  const lush = rich ?? dress(style), C = Object.fromEntries(chordsOf(K, lush).map(x => [x.d, x])), r = rng('road', seed, K.name, style, bars, moving), D = Object.keys(C).map(Number), power = heavy(style), rest = tasteOf().rest, round = L => { const R = L.map(q => q.c); return !falls(K, R).length && !leans(K, R); }, st = styleOf(style), thin = total(K.mode, ['all']) < 400;
  const own = x => owed(A).some(o => [x.c.root, mod(x.c.root + 7)].includes(mod(K.pc + o))); // a power chord only tells you its root and fifth
  /** How well a row of chords hangs together and keeps home where it is. `from` is where it may start. */
  const weigh = (road, answer = false) => {
    const L = road.map(d => C[d]), n = L.length; if (L.some(x => !x)) return null; if (n === 2 && L.some(x => x.unstable)) return null; let v = 0;
    if (!PULLS_HOME.includes(K.mode) && !A.hold && !answer) { const N = {}; road.forEach(d => N[d] = (N[d] || 0) + 1); for (const d in N) if (+d !== 1 && N[d] > (N[1] || 0)) v -= 1.6; }
    L.forEach((x, i) => { const p = L[(i + n - 1) % n]; if (answer && !i) { if (x.home) v -= 1.5; if (x.pull) v -= 1.2 * (.6 + A.drag); if (x.unstable) v -= 1; return; } if (p.d === x.d) { if (n > 1 && !(i % 2)) v -= .25; } else { const m = mod(x.c.root - p.c.root); v += [0, .22, .3, .12, .1, .34, -.25][Math.min(m, 12 - m)]; } if (x.unstable) v -= power ? .9 : .55; if (x.pull) { v -= i === 0 ? 2 : (i === n / 2 ? .9 : .5) * (.6 + A.drag); if (mod(p.c.root - x.c.root) === 7 && p.c.third === '3') v -= 1.4 * (.6 + A.drag); } if (x.own.length && !x.home) v += .35 + (power && own(x) ? .3 : 0); if (x.home) v += i === 0 ? 1 : .15; });
    const last = L.at(-1); if (answer && (A.end[last.d] || 0) < .5) return null; if (last.d !== 1) v += A.end[last.d] || -.3; else if (n > 2) v += (A.end[L.at(-2).d] || 0) * .8; const kinds = new Set(road).size; v += kinds === 1 ? -.5 : kinds >= 3 ? .3 : .15; if (!L.some(x => x.own.length)) v -= 3; return v / Math.sqrt(n);
  };
  const worth = road => Math.log2(1 + 200 * usage(K.mode, road, style).p) * .42, out = [], seen = new Set(), put = (road, base, extra = {}) => { const id = road.join(' '); if (seen.has(id)) return; const v = weigh(road); if (v == null) return; seen.add(id); out.push({ road, from: extra.from || short(road), L: road.map(d => C[d]), v: v + base + r() * .4, ...extra }); };
  const short = R => { const D1 = R.filter((d, i) => !i || d !== R[i - 1]); while (D1.length > 1 && D1.at(-1) === D1[0]) D1.pop(); return (D1.length === 4 && D1[0] === D1[2] && D1[1] === D1[3] ? D1.slice(0, 2) : D1).join(' '); };
  if (moving === 'one') {
    const s = homeChord(K, Math.max(1, lush), true), h = { ...C[1], sym: s, c: chord(s) }; h.own = owed(A).filter(o => h.c.pcs.has(mod(K.pc + o))); if (h.own.length) out.push({ road: [1], from: '1', L: [h], v: 9, drone: true });
    const tells = D.filter(d => d !== 1 && C[d].own.length && !C[d].unstable), calm = tells.filter(d => !C[d].pull); // over a held home note even the chord that likes to be home stays a colour
    for (const d of calm.length || h.own.length ? calm : tells) out.push({ road: [1, d], from: '1 ' + d, L: [h.own.length ? h : C[1], C[d]], v: (A.end[d] || 0) + worth('1 ' + d), drone: true });
  } else {
    const want = moving === 'two' ? n => n === 2 : n => n > 2 || n === 2 && moving !== 'song', lay = R => moving === 'two' ? [R] : R.length === 2 ? [[...R, ...R]] : R.length === 3 ? [[R[0], R[0], R[1], R[2]], [R[0], R[1], R[2], R[2]], [R[0], R[1], R[2], R[0]]] : [R];
    (IDIOM[kindOf(style)]?.[K.mode] || []).forEach((x, i) => { const R = x.split(' ').map(Number); if (moving !== 'two') put(R, (kindOf(style) === 'jazz' ? 2.9 : 1.6) - i * .15); });
    for (const x of Object.keys(ROADS[K.mode] || {})) { const R = x.split(' ').map(Number); if (want(R.length)) for (const y of lay(R)) put(y, worth(x), { from: x }); } if (thin) for (const x of A.roads) { const R = x.split(' ').map(Number); if (want(R.length)) for (const y of lay(R)) put(y, 1); }
    const n = moving === 'two' ? 2 : 4, go = p => { if (p.length === n) return put(p, 0); for (const d of D) go([...p, d]); }; go([1]);
    // Sometimes the only chord that holds the mode’s note is the one that pulls away from home: F minor in C Mixolydian ♭6. Players keep it by holding the home note under it.
    if (rest && moving !== 'song') for (const d of D) if (d !== 1 && C[d].own.length && !C[d].unstable && !round([C[1], C[d]])) { const road = moving === 'two' ? [1, d] : [1, d, 1, d], v = weigh(road); if (v != null) out.push({ road, from: '1 ' + d, L: road.map(q => C[q]), v: v + worth('1 ' + d) + (moving === 'two' ? -.4 : .5), drone: true }); }
  }
  const done = [], same = (a, b) => a.from === b.from || a.road.length > 2 && a.road.filter((d, i) => d === b.road[i]).length >= a.road.length - 1 || a.road.length > 2 && a.road.length === b.road.length && new Set(a.road).size === new Set(b.road).size && a.road.every(d => b.road.includes(d));
  for (const x of out.sort((a, b) => b.v - a.v)) {
    if (done.length >= count) break; if (done.some(d => same(d, x))) continue; let L = x.L, answer = null;
    if (moving === 'song') { // the answer starts somewhere else, brings something the first half left out, and leads home
      const T4 = []; for (const a of D) if (a !== 1) for (const b of D) for (const c of D) for (const d of D) { if (a === b || b === c || c === d || d === 1) continue; const R = [a, b, c, d], v = weigh(R, true); if (v == null) continue; const fresh = R.filter(q => !x.road.includes(q)).length; T4.push([v + (fresh ? .35 : -.4) - (a === x.road[0] ? 1 : 0) + worth(short(R.includes(1) ? [...R.slice(R.indexOf(1)), ...R.slice(0, R.indexOf(1))] : [1, ...R.slice(0, 3)])) * .45 + r() * .3, R]); }
      answer = T4.sort((a, b) => b[0] - a[0]).find(a => !rest || round([...L, ...a[1].map(d => C[d])]))?.[1]; if (answer) L = [...L, ...answer.map(d => C[d])];
    }
    const hold = x.drone || pedal; if (rest && !hold && !round(L)) continue; const home = spell(K.l, K.pc), names = L.map(q => hold && !q.home ? q.sym + '/' + home : q.sym), cells = [], row = N => { const each = Math.max(1, Math.floor(bars / N.length)), o = []; for (const s of N) for (let i = 0; i < each; i++) o.push(s); while (o.length < bars) o.push(N.at(-1)); if (N.length > bars) { o.length = 0; const k = Math.ceil(N.length / bars); for (let i = 0; i < N.length; i += k) o.push(N.slice(i, i + k).join(' ')); } return o; };
    if (answer) { const half = Math.max(4, bars >> 1), each = half / 4, a = names.slice(0, 4), b = names.slice(4); cells.push('[A]'); for (const s of a) for (let i = 0; i < each; i++) cells.push(s); cells.push('[B]'); for (const s of b) for (let i = 0; i < each; i++) cells.push(s); } else cells.push(...row(names));
    const text = (cells.map(s => s[0] === '[' ? s + ' ' : '| ' + s + ' ').join('') + '|').replace(/^\[A\] /, '[A] '), ck = check(parse(text, { key: K.name, meter: st.meter || '4/4' })); if (!ck.inside || !ck.tell || ck.steal >= .8 || !answer && !ck.ok) continue;
    const u = usage(K.mode, x.from, style); done.push({ style, key: K.name, bpm: st.bpm, meter: st.meter || '4/4', seed: seed + done.length, text, numerals: L.map(q => numeral(q.c, K)), why: say1(K, L), where: where(K, L), feel: A.feel, check: ck, road: x.road, from: x.from, degrees: L.map(q => q.d), used: u.songs || u.all ? u : null });
  }
  return done;
}

/** Other chords for one place in a chart. The mode's own come first, each with a reason. Guests from a neighbouring mode follow, and are called guests. */
export function swaps(chart, bar, slot = 0, { rich = null, guests = true } = {}) {
  const K = chart.key, A = ABOUT[K.mode], X = chart.bars.flatMap((b, i) => b.chords.map((c, j) => ({ ...c, bar: i, slot: j }))), i = X.findIndex(x => x.bar === bar && x.slot === slot), was = X[i]; if (!was || !A) return []; const prev = X[(i + X.length - 1) % X.length], next = X[(i + 1) % X.length], lush = rich ?? (/9|11|13/.test(was.sym) ? 2 : /7|6/.test(was.sym) ? 1 : 0), out = [], NAME = o => { const n = K.scale.find(s => s.pc === mod(K.pc + o)); return n ? spell(n.l, n.pc, true) : ''; };
  const rate = (c, extra) => { const share = c.tones.filter(t => was.c.pcs?.has(t.pc)).length, lead = mod(c.root - next.c.root), m = Math.min(lead, 12 - lead); return share * .3 + [.0, .35, .3, .15, .1, .4, -.1][m] + (c.root === prev.c.root ? -.5 : 0) + (c.root === next.c.root ? -.6 : 0) + extra; };
  for (const x of chordsOf(K, lush)) { if (x.c.root === was.c.root && x.sym === was.sym) continue; const same = x.c.tones.filter(t => was.c.pcs?.has(t.pc)).length >= 2; const why = x.own.length ? `carries ${x.own.map(NAME).join(' and ')}, the mode’s own note` : x.home ? 'home' : same ? `close to ${was.sym}: they share ${x.c.tones.filter(t => was.c.pcs.has(t.pc)).length} notes` : x.pull ? 'use it lightly: it can start to sound like home' : 'inside the scale'; out.push({ sym: x.sym, num: x.num, why, inside: true, v: rate(x.c, (x.own.length ? .5 : 0) - (x.pull ? .5 : 0) - (x.unstable ? .5 : 0)) }); }
  const same = chordsOf(K, lush ? 0 : 1).find(x => x.c.root === was.c.root); if (same && same.sym !== was.sym) out.push({ sym: same.sym, num: same.num, why: lush ? 'the same chord, plainer' : 'the same chord, richer', inside: true, v: 1.1 });
  if (guests && A.near) { const G = parseKey(spell(K.l, K.pc) + ' ' + A.near); for (const x of chordsOf(G, lush)) { if (out.some(o => o.sym === x.sym) || x.c.tones.every(t => K.scale.some(s => s.pc === t.pc)) || x.home || x.unstable) continue; const n = x.c.tones.filter(t => !K.scale.some(s => s.pc === t.pc)).map(t => spell(t.l, t.pc, true)); out.push({ sym: x.sym, num: x.num, why: `a guest from ${ABOUT[A.near].label.replace(/ \(.*/, '')}. It brings ${n.join(' and ')}, so bend the scale there`, inside: false, v: rate(x.c, -1.2) }); } }
  return out.sort((a, b) => b.v - a.v);
}

/** Some scales can't stack a chord anyone has a name for on every degree. Then the chord that shares the most notes with it stands in. */
const closest = (J, d, rich) => { const want = [0, 2, 4].map(k => J.scale[(d - 1 + k) % J.scale.length].pc); return chordsOf(J, rich).filter(x => !x.home).map(x => [want.filter(p => x.c.pcs.has(p)).length, x.sym]).sort((a, b) => b[0] - a[0])[0][1]; };
/** The same progression in another mode on the same home note: each chord keeps its number and takes the new scale's shape. The quickest way to hear what a mode changes. */
export function recolour(chart, mode) {
  const K = chart.key, J = parseKey(homeName(K.pc, mode) + ' ' + mode), five = n => spell(n.l, n.pc) + '5';
  const turn = c => { if (c.c.nc) return c.sym; const d = K.scale.findIndex(s => s.pc === c.c.root) + 1, lush = /9|11|13/.test(c.sym) ? 2 : /7|6/.test(c.sym) ? 1 : 0; if (!d) return c.sym; const n = J.scale[d - 1], x = d === 1 ? { sym: homeChord(J, lush) } : built(J, d, lush) || built(J, d, 0); let s = x ? x.sym : closest(J, d, lush); if (c.c.kind === 'power' && J.scale.some(q => q.pc === mod(n.pc + 7))) s = five(n); if (K.mode === mode) s = c.sym.replace(/\/.*/, ''); const b = c.c.bass == null ? 0 : K.scale.findIndex(q => q.pc === c.c.bass) + 1; if (b) s += '/' + spell(J.scale[b - 1].l, J.scale[b - 1].pc); return s; };
  return { key: J.name, text: show({ ...chart, key: J, bars: chart.bars.map(b => ({ ...b, chords: b.chords.map(c => ({ ...c, sym: turn(c) })) })) }) };
}

/** The everyday modes from bright to dark. Each step down lowers one note by a half step. Locrian is left out, because a song can't rest on it. */
export const LADDER = ['lydian', 'major', 'mixolydian', 'dorian', 'minor', 'phrygian'];
/** The next scale on the same home note, darker (1) or brighter (-1). After the last one it starts again at the other end. A scale from outside the ladder joins it where the fewest notes change. */
export function nextMode(mode, way = 1) {
  const i = LADDER.indexOf(mode), n = LADDER.length; if (i >= 0) return LADDER[(i + way + n) % n]; const sum = m => MODES[m].reduce((a, b) => a + b, 0), gap = m => MODES[m].filter(s => !MODES[mode].includes(s)).length, L = LADDER.filter(m => way * (sum(mode) - sum(m)) > 0);
  return L.sort((a, b) => gap(a) - gap(b) || way * (sum(b) - sum(a)))[0] || LADDER[way > 0 ? 0 : n - 1];
}
/** Which notes move between two scales on the same home note, in pairs: [['B', 'B♭']]. */
export function moved(from, to) { const K = parseKey(from), J = parseKey(to), was = parseKey(spell(J.l, J.pc) + ' ' + K.mode); return J.scale.map((n, i) => [was.scale[i], n]).filter(([a, b]) => a.pc !== b.pc).map(([a, b]) => [spell(a.l, a.pc, true), spell(b.l, b.pc, true)]); }
/** On to another scale. Your chords go along by number. If none of them would let you hear what makes the new scale itself, the band finds some that do. */
export function carry(chart, mode, { style = 'rock', seed = 1, group = null } = {}) {
  const x = recolour(chart, mode), sig = chart.m.sig, ck = check(parse(x.text, { key: x.key, meter: sig, group })); if (ck.ok) return x; const n = chart.bars.length, two = new Set(chart.bars.flatMap(b => b.chords.map(c => c.sym))).size;
  const P = progressions(x.key, { style, bars: n >= 8 ? 8 : n, moving: n >= 8 ? 'song' : two < 2 ? 'one' : two < 3 ? 'two' : 'more', seed }).find(p => p.meter === sig); return P ? { key: x.key, text: P.text, found: true } : x;
}

/** What to aim for over one chord: its own notes, the scale's extra colours, and the notes to pass through rather than sit on. */
export function targets(c, key) {
  const K = parseKey(key?.name || key), A = ABOUT[K.mode]; if (c.nc) return { aim: [], colour: [], pass: [] }; const S = K.scale.some(s => c.pcs.has(s.pc)) ? K.scale : []; const aim = c.tones.map(t => ({ pc: t.pc, name: spell(t.l, t.pc, true), deg: t.deg })), rest = S.filter(s => !c.pcs.has(s.pc)), rub = s => c.tones.some(t => mod(s.pc - t.pc) === 1);
  return { aim, colour: rest.filter(s => !rub(s)).map(s => ({ pc: s.pc, name: spell(s.l, s.pc, true) })), pass: rest.filter(rub).map(s => ({ pc: s.pc, name: spell(s.l, s.pc, true) })), own: A ? A.own.map(o => mod(K.pc + o)) : [] };
}
export { parseNote };
