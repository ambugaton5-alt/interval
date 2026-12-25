// Sets the faders for an arrangement nobody has mixed before. How loud an instrument comes out follows from what is played on it, and that was measured: 634 parts by 23 styles,
// through the band's own instruments (25 December, after the pedal and the choked strums were read right). Most come out within a decibel of what these rules say, clean amps and pads within two.
import { seats, behind } from './band.mjs'; import { toTracks } from './hands.mjs'; import { T } from '../theory.mjs';
/**
 * Loudness with the fader at zero: [with one full second of playing in every second, for each decibel more playing, for each octave higher, for each doubling of the drive], and how long a note keeps
 * counting: a plucked string has said most of it after a fifth of a second, a pad goes on.
 */
const RULE = {
  'gtr:volum-2203': [-19.3, .51, -1.06, 1, .4], 'gtr:volum-herbert': [-18.3, .14, 0, 0, .2], 'gtr:volum-slo': [-16.4, .28, 0, 1.3, .9], 'gtr:riffsmith-clean': [-30.8, .81, 5.8, 4.4, .2],
  'bass:finger': [-26.3, .37, 0, 0, .4], 'bass:pickbass': [-23.9, .57, 0, 0, .2], 'bass:upright': [-24.5, .75, 0, 0, .4], 'keys:piano': [-30.4, .94, -1.58, 0, .4], 'keys:ep': [-25.3, .98, .87, 0, .4], 'keys:strings': [-21.3, .49, .71, 0, .9], organ: [-17, .83, -.64, 0, .9], 'synth:pad': [-29.7, .78, .43, 0, .9], synth: [-29.6, .6, .4, 0, .9],
  'pluck:acoustic': [-23.9, 1.09, .14, 0, .9], 'pluck:nylon': [-23, .67, .34, 0, .2], 'pluck:electric': [-21.6, .68, -.1, 0, .2], 'drums:metal': [-18.4, .9, 0, 0, .2], 'drums:rock': [-17.7, .83, 0, 0, .2], 'drums:jazz': [-18, .84, 0, 0, .2], 'drums:drs': [-17.7, 1.01, 0, 0, .2], 'drums:tight': [-18.5, .68, 0, 0, .2], 'drums:vintage': [-19.4, .43, 0, 0, .2], 'drums:punch': [-17.9, .74, 0, 0, .2], drums: [-18.3, .75, 0, 0, .2],
};
const nameOf = c => c.kind === 'gtr' ? 'gtr:' + c.rig?.model : c.kind === 'drums' ? 'drums:' + String(c.bank).replace('kit:', '') : c.kind === 'organ' ? 'organ' : c.kind + ':' + (c.bank || c.patch || '');
const KEEP = [.2, .4, .9];
/** How much is played in every second, in decibels, for each of the ways to count it, and how high. */
export function playing(L, secs, bpm) { const s = 60 / bpm / T, M = L.map(n => n.m ?? 60).sort((a, b) => a - b); return { e: Object.fromEntries(KEEP.map(k => [k, 10 * Math.log10(L.reduce((a, n) => a + n.v ** 2 * Math.min(n.d * s, k), 0) / secs + 1e-4)])), mid: M[M.length >> 1] ?? 60 }; }

/** How loud each player should be against the whole band, as in the arrangements that sounded right to Owner on 25 December. A player behind the music stays there. */
const WANT = { loud: { drums: -3.8, bass: -7.6, riff: -9.4, comp: -11.5, chords: -13.5, tune: -8.6, second: -11, held: -16, figure: -14.5 }, soft: { drums: -5.5, bass: -7, riff: -10, comp: -8.6, chords: -12, tune: -8.5, second: -12, held: -14.5, figure: -14 }, jazz: { drums: -6.7, bass: -6, riff: -10, comp: -6.5, chords: -12, tune: -8, second: -12, held: -14, figure: -13 } };
/** What each chair plays through the song, and what for. Only the bars where somebody plays count: a piano that speaks up every other bar isn't a quiet piano. It goes by the arrangement and not by the notes, so that changing a chord moves no fader. */
export function loads(C, { bpm, leads = 0 }) {
  const sum = {}; for (const [role, s] of Object.entries(C.by)) { const S = seats(s, { loud: C.loud, leads }), notes = [], secs = s.m * s.n * 60 / bpm; for (const x of S) for (const [t, d, m, v] of s.parts[x.i].n) notes.push([x.chair, t / 96, d / 96, m, v / 100]); const by = toTracks(notes); void role;
    for (const x of S) { const L = by[x.chair]; if (!L?.length) continue; const half = s.m * T / 2, on = new Set(); for (const n of L) for (let i = Math.floor(n.t / half); i <= Math.floor((n.t + n.d - T / 8) / half) || i === Math.floor(n.t / half); i++) on.add(i); const p = playing(L, secs * Math.min(1, Math.max(1, on.size) / (2 * s.n)), bpm), q = sum[x.chair] ||= { e: {}, mid: 0, n: 0, kinds: {} }, k = x.chair === 'drums' || x.chair === 'bass' ? x.chair : x.kind === 'riff' ? x.chair.startsWith('keys') ? 'chords' : 'riff' : x.kind === 'comp' ? 'comp' : x.kind === 'pad' ? 'held' : behind(s.parts[x.i], s.m, s.n) === 'held' ? 'held' : 'figure'; for (const c of KEEP) q.e[c] = (q.e[c] || 0) + 10 ** (p.e[c] / 10); q.mid += p.mid; q.n++; q.kinds[k] = (q.kinds[k] || 0) + 1; } }
  const out = {}; for (const [w, q] of Object.entries(sum)) out[w] = { e: Object.fromEntries(KEEP.map(c => [c, 10 * Math.log10(q.e[c] / q.n)])), mid: q.mid / q.n, what: Object.entries(q.kinds).sort((a, b) => b[1] - a[1])[0][0] };
  if (C.tune) { out.gtr2 = { e: { .2: -5, .4: -4, .9: -3 }, mid: 68, what: 'tune' }; if (C.loud) out.gtr3 = { e: { .2: -5, .4: -4, .9: -3 }, mid: 64, what: 'second' }; } const comps = Object.values(out).filter(x => x.what === 'comp').sort((a, b) => b.e[.4] - a.e[.4]); comps.slice(1).forEach(x => x.what = 'chords'); return out; // one player says the chords, and the others help
}
/** The channel with its fader where this part belongs. `plain`: the same chair on the app's own instruments, which is what was measured; what the studio adds to a chair stays added. */
export function set(c, plain, load, kind) { const r = RULE[nameOf(plain)] || RULE[nameOf(plain).split(':')[0]]; if (!r || !load) return c; const out = r[0] + r[1] * load.e[r[4]] + (r[2] || 0) * (load.mid - 60) / 12 + (r[3] && plain.rig?.drive ? r[3] * Math.log2(plain.rig.drive / .4) : 0), gain = -16.3 + WANT[kind][load.what] - out; return { ...c, gain: Math.round(((c.gain || 0) + gain - (plain.gain || 0)) * 2) / 2 }; }
