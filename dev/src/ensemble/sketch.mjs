// Ways to begin. A scale, a mood, a beat, a few notes, a whole tune, or a chart
// with holes in it. Each start gives three different songs, with a reason for each.
import { T, parseKey, spell, rng, nameIn, findKey, chord, homeName } from './theory.mjs';
import { harmonise, FLAVORS } from './harmony.mjs'; import { progressions, ABOUT } from './modes.mjs'; import { meter } from './chart.mjs'; import { abstract } from './idea.mjs'; import { styleOf } from './styles.mjs';

export const MOODS = {
  'late night': { modes: ['dorian', 'minor'], styles: ['neosoul', 'lofi', 'slowblues'], energy: .35, space: .7 }, restless: { modes: ['mixolydian', 'dorian'], styles: ['funk', 'afrobeat', 'indie'], energy: .65, space: .4 },
  sunny: { modes: ['major', 'mixolydian'], styles: ['motown', 'ska', 'folk'], energy: .6, space: .5 }, tender: { modes: ['major', 'lydian'], styles: ['soul68', 'ballad', 'bossa'], energy: .3, space: .65 },
  heavy: { modes: ['phrygian', 'minor'], styles: ['lowriff', 'doom', 'metal'], energy: .8, space: .4 }, driving: { modes: ['minor', 'mixolydian'], styles: ['rock', 'gallop', 'synthwave'], energy: .75, space: .4 },
  wistful: { modes: ['lydian', 'major', 'dorian'], styles: ['indie', 'dreamwave', 'jazzwaltz'], energy: .4, space: .6 }, playful: { modes: ['major', 'dorian'], styles: ['swing', 'country', 'samba'], energy: .55, space: .5 },
};
/** Three kinds of music each mode is at home in. */
export const STYLES = { dorian: ['funk', 'neosoul', 'afrobeat'], mixolydian: ['shuffle', 'rock', 'indie'], lydian: ['dreamwave', 'neosoul', 'indie'], phrygian: ['lowriff', 'metal', 'trap'], phrygianDominant: ['lowriff', 'metal', 'salsa'], harmonicMinor: ['gallop', 'rumba', 'swing'], melodicMinor: ['swing', 'jazzwaltz', 'neosoul'], locrian: ['djent', 'lowriff', 'death'], major: ['pop', 'folk', 'motown'], minor: ['grunge', 'gallop', 'lofi'], lydianDominant: ['neosoul', 'funk', 'swing'], mixolydianb6: ['rock', 'indie', 'swing'], doubleHarmonic: ['metal', 'lowriff', 'trap'], hungarianMinor: ['gallop', 'metal', 'swing'] };
const home = { slowblues: 'dorian', funk: 'dorian', lowriff: 'phrygian', gallop: 'minor', neosoul: 'dorian', swing: 'major', shuffle: 'mixolydian', grunge: 'mixolydian', trap: 'phrygian', lofi: 'dorian' };

const base = (id, o = {}) => { const s = styleOf(id); return { style: id, bpm: o.bpm || s.bpm, meter: o.meter || s.meter || '4/4', seed: o.seed || 1 }; }, name = x => x.replace(/([A-G])#/g, '$1♯').replace(/([A-G])b/g, '$1♭');
/** Three charts in one key: one style gets three different progressions, three styles get one each. */
function roads(key, ids, seed, o = {}) {
  const asked = parseKey(key), K = parseKey(homeName(asked.pc, asked.mode) + ' ' + asked.mode), one = ids.length === 1, bars = o.bars || 4, from = (id, n, k) => progressions(K, { style: id, seed: seed * 31 + k, count: n, bars, moving: o.moving || 'more', rich: o.rich ?? null }), L = one ? from(ids[0], 3, 0) : [0, 1, 2].map(i => from(ids[i % ids.length], 1, i)[0]).filter(Boolean);
  return L.map((x, i) => ({ ...base(x.style, { ...o, seed: seed + i }), key: x.key, text: x.text, numerals: x.numerals, label: x.numerals.join(' – '), why: x.why, from: 'scale' }));
}
/** Turn played or typed notes into something the band can state, develop and bring back. */
export function hookFrom(notes, { per = 4 * T } = {}) {
  const o = Math.floor(notes[0].t / T) * T, N = notes.map(n => ({ t: n.t - o, d: n.d, a: n.a ?? n.v ?? .75, v: n.v ?? .75, m: n.m })), end = N.at(-1).t + N.at(-1).d, len = Math.max(per, Math.ceil(end / per - .05) * per), x = abstract(N, { len }); return { ...x, first: N[0].m, made: N, shape: 'yours', yours: true };
}
export function sketch(kind, x = {}) {
  const seed = x.seed || 1;
  if (kind === 'scale') return roads(x.key, x.style ? [x.style] : STYLES[parseKey(x.key).mode] || ['rock'], seed, x).map(d => ({ ...d, stay: true })); // you asked for the scale, so that is what everyone plays
  if (kind === 'mood') { const M = MOODS[x.mood]; if (!M) throw Error(`I don’t have a mood called “${x.mood}”. Try ${Object.keys(MOODS).join(', ')}.`); const r = rng('mood', seed, x.mood); return M.styles.map((id, i) => { const mode = M.modes[i % M.modes.length], tonic = x.tonic || r.pick(styleOf(id).shade ? ['F', 'Bb', 'C', 'G', 'D'] : ['A', 'E', 'G', 'D', 'C']); const R = roads(`${tonic} ${mode}`, [id], seed + i, x); return { ...R[i % R.length], style: id, controls: { energy: M.energy, space: M.space }, from: 'mood' }; }); }
  if (kind === 'groove') { const id = x.style || 'rock', K = `${x.tonic || 'A'} ${x.mode || home[id] || 'minor'}`; return roads(K, [id], seed, x).map(d => ({ ...d, beat: x.beat || null, bpm: x.bpm || d.bpm, from: 'groove' })); }
  if (kind === 'motif' || kind === 'melody') {
    const notes = (x.notes || []).filter(n => n.m != null); if (notes.length < 2) throw Error('Give me at least two notes to work with.'); const sig = x.meter || styleOf(x.style || 'pop').meter || '4/4', M = meter(sig), key = x.key || guess(notes);
    const h = kind === 'motif' ? hookFrom(notes, { per: M.len }) : null, line = h ? [0, 1].flatMap(k => h.made.map(n => ({ ...n, t: n.t + k * Math.max(h.len, 2 * M.len) }))) : notes, bars = h ? 2 * Math.max(h.len, 2 * M.len) / M.len : Math.ceil(Math.max(...notes.map(n => n.t + n.d)) / M.len - .02);
    return harmonise(line, { key, sig, bars, per: x.per || 1 }).map(d => ({ ...base(x.style || 'pop', { ...x, meter: sig }), key: parseKey(key).name, text: d.text, ...(h ? { hook: h } : { melody: { notes: notes.map(n => ({ t: n.t, d: n.d, m: n.m, v: n.v ?? .75 })) }, blocks: 1, tune: true }), label: d.label, why: d.say, numerals: d.numerals, from: kind }));
  }
  if (kind === 'song') { // whole bars marked ? are open; everything you wrote stays
    const cells = x.text.split('|').map(s => s.trim()).filter(Boolean).filter(s => !/^\[.*\]$/.test(s)), open = cells.filter(c => c === '?').length; if (!open) throw Error('Put a ? in each bar you want filled.'); if (cells.some(c => c !== '?' && c.split(/\s+/).length > 1)) throw Error('Fill one-chord bars first. Split bars can stay, but not next to a ? yet.');
    const key = x.key || findKey(cells.filter(c => c !== '?').map(chord)).name; return harmonise(x.melody || [], { key, sig: x.meter || '4/4', bars: cells.length, given: cells.map(c => c === '?' ? null : c) }).map(d => ({ ...base(x.style || 'pop', x), key: parseKey(key).name, text: d.text, melody: x.melody || null, label: d.label, why: d.say, filled: cells.map((c, i) => c === '?' ? i : null).filter(i => i != null), from: 'song' }));
  }
  throw Error('Start from a scale, mood, groove, motif, melody or song.');
}
/** The key a few notes sit in most easily. The longest and last notes count most. */
export function guess(notes) {
  const w = Array(12).fill(0); notes.forEach((n, i) => w[n.m % 12] += n.d / T + (i === notes.length - 1 ? 1 : 0) + (i ? 0 : .4)); let best = null;
  for (const mode of ['major', 'minor', 'dorian', 'mixolydian']) for (const t of ['C', 'Db', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B']) { const K = parseKey(`${t} ${mode}`), S = new Set(K.scale.map(n => n.pc)); let v = 0; w.forEach((x, p) => v += S.has(p) ? 0 : x * 2); v -= w[K.pc] * .5 + w[K.scale[4].pc] * .25 + w[K.scale[2].pc] * .2; v += { major: 0, minor: .05, dorian: .25, mixolydian: .25 }[mode]; if (!best || v < best.v) best = { v, name: homeName(K.pc, mode) + ' ' + mode }; } return best.name;
}
export { FLAVORS, name, nameIn, ABOUT };
