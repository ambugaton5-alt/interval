// Ways to begin. A scale, a mood, a beat, a few notes, a whole tune, or a chart
// with holes in it. Each start gives three different songs, with a reason for each.
import { T, parseKey, spell, rng, nameIn, findKey, chord } from './theory.mjs';
import { harmonise, FLAVORS } from './harmony.mjs'; import { meter } from './chart.mjs'; import { abstract } from './idea.mjs'; import { styleOf } from './styles.mjs';

// Degrees of the mode itself, so 7 in Mixolydian is already the flat seven.
const ROADS = {
  major: ['1: 6:m 4: 5:', '1:maj7 2:m7 3:m7 4:maj7', '1: 5: 6:m 4: 1: 5: 4: 4:', '1: 1: 4: 1:'], minor: ['1:m 6: 3: 7:', '1:m7 4:m7', '1:m 7: 6: 6: 4:m 1:m 5:m7 1:m', '1:m 4:m 1:m 5:m7'],
  dorian: ['1:m7 4:7', '1:m9 1:m9 4:13 4:13', '1:m7 3:maj7 4:7 1:m7', '1:m7 2:m7 3:maj7 2:m7'], mixolydian: ['1: 7: 4: 1:', '1:7 1:7 7: 4:', '1:7 5:m7', '1: 1: 7: 7: 4: 4: 1: 1:'],
  lydian: ['1:maj7 2:', '1:maj7 1:maj7 2: 2:', '1:maj7 2: 7:m7 2:', '1:maj9 3:m7 2: 2:'], phrygian: ['1:m 2:', '1:m 1:m 2: 1:m', '1:m 2:maj7 7:m7 1:m', '1:m 6: 2: 1:m'],
  phrygianDominant: ['1: 2:', '1: 1: 2: 1:', '1: 2: 7:m 1:', '1: 4:m 2: 1:'], harmonicMinor: ['1:m 5:7', '1:m 4:m 5:7 1:m', '1:m 6: 5:7 5:7', '1:m 6: 4:m 5:7'], melodicMinor: ['1:mMaj7 4:7', '1:m6 4:7 1:m6 5:7', '1:m6 2:m7 5:7 1:m6'], locrian: ['1:m7b5 2:maj7', '1:m7b5 1:m7b5 2: 3:m'],
};
const TELL = { dorian: ['6', 'the bright sixth in a minor place'], mixolydian: ['7', 'the flat seven that keeps it from settling'], lydian: ['4', 'the raised fourth'], phrygian: ['2', 'the flat second leaning on home'], phrygianDominant: ['2', 'the flat second against a major third'], harmonicMinor: ['7', 'the raised seventh pulling home'], minor: ['6', 'the flat sixth'], major: ['3', 'the major third'], melodicMinor: ['7', 'the raised seventh over a minor chord'], locrian: ['5', 'a home that won’t hold still'] };
export const MOODS = {
  'late night': { modes: ['dorian', 'minor'], styles: ['neosoul', 'lofi', 'slowblues'], energy: .35, space: .7 }, restless: { modes: ['mixolydian', 'dorian'], styles: ['funk', 'afrobeat', 'indie'], energy: .65, space: .4 },
  sunny: { modes: ['major', 'mixolydian'], styles: ['motown', 'ska', 'folk'], energy: .6, space: .5 }, tender: { modes: ['major', 'lydian'], styles: ['soul68', 'ballad', 'bossa'], energy: .3, space: .65 },
  heavy: { modes: ['phrygian', 'minor'], styles: ['lowriff', 'doom', 'metal'], energy: .8, space: .4 }, driving: { modes: ['minor', 'mixolydian'], styles: ['rock', 'gallop', 'synthwave'], energy: .75, space: .4 },
  wistful: { modes: ['lydian', 'major', 'dorian'], styles: ['indie', 'dreamwave', 'jazzwaltz'], energy: .4, space: .6 }, playful: { modes: ['major', 'dorian'], styles: ['swing', 'country', 'samba'], energy: .55, space: .5 },
};
const STYLES = { dorian: ['funk', 'neosoul', 'afrobeat'], mixolydian: ['shuffle', 'rock', 'indie'], lydian: ['dreamwave', 'neosoul', 'indie'], phrygian: ['lowriff', 'metal', 'trap'], phrygianDominant: ['lowriff', 'metal', 'salsa'], harmonicMinor: ['gallop', 'rumba', 'swing'], melodicMinor: ['swing', 'jazzwaltz', 'neosoul'], locrian: ['djent', 'lowriff', 'death'], major: ['pop', 'folk', 'motown'], minor: ['grunge', 'gallop', 'lofi'] };
const home = { slowblues: 'dorian', funk: 'dorian', lowriff: 'phrygian', gallop: 'minor', neosoul: 'dorian', swing: 'major', shuffle: 'mixolydian', grunge: 'mixolydian', trap: 'phrygian', lofi: 'dorian' };

const spelled = (K, road, power) => '| ' + road.split(' ').map(x => { const [d, q] = x.split(':'), n = K.scale[d - 1]; return spell(n.l, n.pc) + (power ? '5' : q); }).join(' | ') + ' |';
const base = (id, o = {}) => { const s = styleOf(id); return { style: id, bpm: o.bpm || s.bpm, meter: o.meter || s.meter || '4/4', seed: o.seed || 1 }; }, name = x => x.replace(/([A-G])#/g, '$1♯').replace(/([A-G])b/g, '$1♭');
function roads(key, ids, seed, o = {}) {
  const K = parseKey(key), L = ROADS[K.mode] || ROADS.minor, r = rng('roads', seed, key), all = L.map((x, i) => [i ? r() : -1, x]).sort((a, b) => a[0] - b[0]).map(x => x[1]), t = TELL[K.mode];
  return [0, 1, 2].map(i => { const id = ids[i % ids.length], rich = styleOf(id).shade, order = (rich ? [...all.filter(x => /7|9/.test(x)), ...all] : all), heavy = ['lowriff', 'metal', 'doom', 'djent', 'death'].includes(id), n = t && K.scale[t[0] - 1]; return { ...base(id, { ...o, seed: seed + i }), key: K.name, text: spelled(K, order[i % order.length], heavy && !/m7b5/.test(order[i % order.length])), why: n ? `Listen for ${spell(n.l, n.pc, true)}: ${t[1]}.` : '', from: 'scale' }; });
}
/** Turn played or typed notes into something the band can state, develop and bring back. */
export function hookFrom(notes, { per = 4 * T } = {}) {
  const o = Math.floor(notes[0].t / T) * T, N = notes.map(n => ({ t: n.t - o, d: n.d, a: n.a ?? n.v ?? .75, v: n.v ?? .75, m: n.m })), end = N.at(-1).t + N.at(-1).d, len = Math.max(per, Math.ceil(end / per - .05) * per), x = abstract(N, { len }); return { ...x, first: N[0].m, made: N, shape: 'yours', yours: true };
}
export function sketch(kind, x = {}) {
  const seed = x.seed || 1;
  if (kind === 'scale') return roads(x.key, x.style ? [x.style] : STYLES[parseKey(x.key).mode] || ['rock'], seed, x);
  if (kind === 'mood') { const M = MOODS[x.mood]; if (!M) throw Error(`I don’t have a mood called “${x.mood}”. Try ${Object.keys(MOODS).join(', ')}.`); const r = rng('mood', seed, x.mood); return M.styles.map((id, i) => { const mode = M.modes[i % M.modes.length], tonic = x.tonic || r.pick(styleOf(id).shade ? ['F', 'Bb', 'C', 'G', 'D'] : ['A', 'E', 'G', 'D', 'C']); return { ...roads(`${tonic} ${mode}`, [id], seed + i, x)[i % 3], style: id, controls: { energy: M.energy, space: M.space }, from: 'mood' }; }); }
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
  for (const mode of ['major', 'minor', 'dorian', 'mixolydian']) for (const t of ['C', 'Db', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B']) { const K = parseKey(`${t} ${mode}`), S = new Set(K.scale.map(n => n.pc)); let v = 0; w.forEach((x, p) => v += S.has(p) ? 0 : x * 2); v -= w[K.pc] * .5 + w[K.scale[4].pc] * .25 + w[K.scale[2].pc] * .2; v += { major: 0, minor: .05, dorian: .25, mixolydian: .25 }[mode]; if (!best || v < best.v) best = { v, name: K.name }; } return best.name;
}
export { FLAVORS, name, nameIn };
