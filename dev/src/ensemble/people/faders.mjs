// Sets the faders for an arrangement nobody has mixed before. How loud an instrument comes out follows from what is played on it, and that was measured: 308 parts by 28 styles,
// through the band's own instruments (25 December). Most come out within a decibel of what these rules say, clean amps within two.
import { seats, behind } from './band.mjs'; import { toTracks } from './hands.mjs'; import { T } from '../theory.mjs';
/** Loudness with the fader at zero: [with one full second of playing in every second, for each decibel more playing, for each octave higher, for each doubling of the drive]. An amp that
 *  isn't pushed goes by the strikes instead: how many strings are struck in a second, and how hard. */
const RULE = {
  'gtr:volum-2203': [-18.85, .15, .22, 1.3], 'gtr:volum-herbert': [-18, .25, .3], 'gtr:volum-slo': [-17.2, .15, 0, 1.3], 'gtr:riffsmith-clean': [-36.1, .8, 1.5, 6.3, 'strikes'],
  'bass:finger': [-25.6, .45], 'bass:pickbass': [-23.9, .69], 'bass:upright': [-25.1, .7], 'keys:piano': [-30.7, .67, .13], 'keys:ep': [-25.1, .56, -.25], 'keys:strings': [-20.4, .22, 1.6], organ: [-19.7, .31, 2.59], 'synth:pad': [-27.2, .59, .41], synth: [-28.5, .5, .4],
  'pluck:acoustic': [-23, .86, .44], 'pluck:nylon': [-24.4, .85, .15], 'pluck:electric': [-23.5, .85, .3], 'drums:metal': [-20.5, .75], 'drums:rock': [-19.5, .65], 'drums:jazz': [-20.8, .91], 'drums:drs': [-19.7, .29], 'drums:tight': [-19.9, .51], 'drums:vintage': [-20.1, .92], 'drums:punch': [-19.5, .4], drums: [-20, .6],
};
const nameOf = c => c.kind === 'gtr' ? 'gtr:' + c.rig?.model : c.kind === 'drums' ? 'drums:' + String(c.bank).replace('kit:', '') : c.kind === 'organ' ? 'organ' : c.kind + ':' + (c.bank || c.patch || '');
/** How much is played in every second, in decibels, and how high. */
export function playing(L, secs, bpm) { const s = 60 / bpm / T, e = L.reduce((a, n) => a + n.v ** 2 * Math.min(n.d * s, .4), 0) / secs, M = L.map(n => n.m ?? 60).sort((a, b) => a - b); return { e: 10 * Math.log10(e + 1e-4), hit: 10 * Math.log10(L.reduce((a, n) => a + n.v ** 2, 0) / secs + 1e-4), mid: M[M.length >> 1] ?? 60 }; }

/** How loud each player should be against the whole band, as in the arrangements that sounded right to Owner on 25 December. A player behind the music stays there. */
const WANT = { loud: { drums: -3.8, bass: -7.6, riff: -9.4, comp: -11.5, chords: -13.5, tune: -8.6, second: -11, held: -16, figure: -14.5 }, soft: { drums: -5.5, bass: -7, riff: -10, comp: -8.6, chords: -12, tune: -8.5, second: -12, held: -14.5, figure: -14 }, jazz: { drums: -7, bass: -6, riff: -10, comp: -5.5, chords: -12, tune: -8, second: -12, held: -14, figure: -13 } };
/** What each chair plays through the song, and what for. It goes by the arrangement and not by the notes, so that changing a chord moves no fader. */
export function loads(C, { bpm, leads = 0 }) {
  const sum = {}; for (const [role, s] of Object.entries(C.by)) { const S = seats(s, { loud: C.loud, leads }), notes = [], secs = s.m * s.n * 60 / bpm; for (const x of S) for (const [t, d, m, v] of s.parts[x.i].n) notes.push([x.chair, t / 96, d / 96, m, v / 100]); const by = toTracks(notes); void role;
    for (const x of S) { const L = by[x.chair]; if (!L?.length) continue; const p = playing(L, secs, bpm), q = sum[x.chair] ||= { e: 0, hit: 0, mid: 0, n: 0, kinds: {} }, k = x.chair === 'drums' || x.chair === 'bass' ? x.chair : x.kind === 'riff' ? x.chair.startsWith('keys') ? 'chords' : 'riff' : x.kind === 'comp' ? 'comp' : x.kind === 'pad' ? 'held' : behind(s.parts[x.i], s.m, s.n) === 'held' ? 'held' : 'figure'; q.e += 10 ** (p.e / 10); q.hit += 10 ** (p.hit / 10); q.mid += p.mid; q.n++; q.kinds[k] = (q.kinds[k] || 0) + 1; } }
  const out = {}; for (const [w, q] of Object.entries(sum)) out[w] = { e: 10 * Math.log10(q.e / q.n), hit: 10 * Math.log10(q.hit / q.n), mid: q.mid / q.n, what: Object.entries(q.kinds).sort((a, b) => b[1] - a[1])[0][0] };
  if (C.tune) { out.gtr2 = { e: -4, hit: 1.5, mid: 68, what: 'tune' }; if (C.loud) out.gtr3 = { e: -4, hit: 1.5, mid: 64, what: 'second' }; } const comps = Object.values(out).filter(x => x.what === 'comp').sort((a, b) => b.e - a.e); comps.slice(1).forEach(x => x.what = 'chords'); return out; // one player says the chords, and the others help
}
/** The channel with its fader where this part belongs. `plain`: the same chair on the app's own instruments, which is what was measured; what the studio adds to a chair stays added. */
export function set(c, plain, load, kind) { const r = RULE[nameOf(plain)] || RULE[nameOf(plain).split(':')[0]]; if (!r || !load) return c; const out = r[0] + r[1] * (r[4] === 'strikes' ? load.hit : load.e) + (r[2] || 0) * (load.mid - 60) / 12 + (r[3] && plain.rig?.drive ? r[3] * Math.log2(plain.rig.drive / .4) : 0), gain = -16.3 + WANT[kind][load.what] - out; return { ...c, gain: Math.round(((c.gain || 0) + gain - (plain.gain || 0)) * 2) / 2 }; }
