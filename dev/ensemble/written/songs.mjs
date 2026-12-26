// How bands you know play together, out of the clean part of the Lakh MIDI collection (Colin Raffel, CC BY 4.0): who strikes when, and who stays out of whose way.
// Riff, bass, drums and chords only. Tunes and picked figures are what people recognize a song by, so they stay out, and the notes of a riff are always written new (only styles that do so are in KNOWN, people/pick.mjs).
// The songs stay on this computer.
import { catalogue, song } from '../solos/songs.mjs'; import { scenesOf } from './lessons.mjs'; import { rng } from '../../src/ensemble/theory.mjs';
export const KINDS = ['metal', 'prog', 'rock', 'alt', 'funk', 'blues', 'fusion'], MARK = 'songs ';
const KEEP = new Set(['drums', 'riff', 'bass', 'comp', 'pad']), TIME = [42, 44, 46, 51, 53, 59], SNARE = [38, 40];
/** Two tracks with the same bass line are one bassist. */
function oneBass(P) { const B = P.filter(p => p.role === 'bass').sort((a, b) => (b.fam === 'bass') - (a.fam === 'bass') || b.n.length - a.n.length); return P.filter(p => p.role !== 'bass' || p === B[0]); }
/**
 * Many transcribers wrote every hi-hat equally loud. In 294 grooves by ten recorded drummers (Groove MIDI Dataset) the offbeats are 4 dB softer than the beat, on a ride 2, and the sixteenths between them 5 to 6, with 1 to 3 dB of wander.
 * Somebody hitting hard is more even, so a heavy band gets two thirds of that. A part that was played with a touch of its own keeps it.
 */
const LANES = [[[42, 44, 46], [0, -4, -5.5]], [[51, 53, 59], [0, -2, -4]], [[35, 36], [0, -.5, -2]]];
export function felt(d, id, heavy) {
  const r = rng(1, 'touch', id), n = d.n.map(x => [...x]); for (const [M, [on, half, quarter]] of LANES) { const L = n.filter(x => M.includes(x[2])); if (L.length < 6) continue; const mean = L.reduce((a, x) => a + x[3], 0) / L.length; if (Math.sqrt(L.reduce((a, x) => a + (x[3] - mean) ** 2, 0) / L.length) > 3) continue; for (const x of L) { const p = Math.round((((x[0] % 96) + 96) % 96) / 24) % 4, db = (p === 0 ? on : p === 2 ? half : quarter) * (heavy ? .67 : 1) + (r() + r() - 1) * 1.6; x[3] = Math.max(20, Math.min(100, Math.round(x[3] * 10 ** (db / 20)))); } } return { ...d, n };
}
/** How many of the kicks fall on a strike of the riff. In metal they are one instrument. */
export function locked(P) { const g = P.filter(p => p.role === 'riff' && p.fam === 'heavy'), d = P.find(p => p.role === 'drums'); if (!g.length || !d) return 1; const on = new Set(g.flatMap(p => p.n.map(x => Math.round(x[0] / 24)))), K = [...new Set(d.n.filter(x => x[2] === 35 || x[2] === 36).map(x => Math.round(x[0] / 24)))]; return K.filter(k => on.has(k)).length / Math.max(1, K.length); }
/** What there is to learn from in one scene, or null: a drummer who does more than count, a bass, and a riff or chords. */
export function lesson(s) {
  const P = oneBass(s.parts.filter(p => KEEP.has(p.role))), d = P.find(p => p.role === 'drums'), b = P.find(p => p.role === 'bass'), riffs = P.filter(p => p.role === 'riff'); if (!d || !b || s.n !== 8 || s.steady < .8 || s.kicks < .7 || b.n.length < s.n * 1.5 || !riffs.some(p => p.n.length >= s.n * 2) && !P.some(p => p.role === 'comp' || p.role === 'pad')) return null;
  const bar = s.m * 96, bars = Array.from({ length: s.n }, () => new Set()); let time = 0, snare = 0; for (const [t, , m] of d.n) { if (TIME.includes(m)) time++; if (SNARE.includes(m)) snare++; const k = Math.floor((t + 6) / bar); if (bars[k] && [35, 36, ...SNARE].includes(m)) bars[k].add(Math.round((t - k * bar) / 24) + ':' + (m < 37 ? 'k' : 's')); } if (time < s.n * 2 || snare < s.n) return null;
  const heavy = riffs.some(p => p.fam === 'heavy'), lock = locked(P); if (heavy && lock < (s.genre === MARK + 'metal' ? .6 : .45)) return null;
  return { ...s, parts: P.filter(p => p.role !== 'riff' || p.n.length >= s.n * 2).map(p => p === d ? felt(d, s.id, heavy) : p), lock, kinds: new Set(bars.map(x => [...x].sort().join())).size };
}
/** The scenes worth keeping from every song: a few from each, the liveliest first, so that no band is the only teacher. */
export function* bandSongs({ kinds = KINDS, each = 5, say = () => {} } = {}) {
  const C = catalogue().filter(c => kinds.includes(c.kind)); let n = 0, out = 0; for (const [i, c] of C.entries()) { const x = song(c, 'S' + i, { genre: MARK + c.kind }); if (!x) continue; let S; try { S = scenesOf(x); } catch { continue; } const L = S.map(lesson).filter(Boolean).map(s => { const top = r => Math.max(0, ...s.parts.filter(p => p.role === r).map(p => p.alive || 0)), loud = s.parts.some(p => p.fam === 'heavy' && p.role === 'riff'); return { s, loud, v: (loud ? 1.2 * top('riff') : .5 * top('comp')) + .5 * top('bass') + .06 * Math.min(6, s.kinds) + (loud ? .7 * s.lock : 0) }; }).sort((a, b) => b.v - a.v), first = new Set(), got = [];
    for (const x of L) { const name = x.s.id.replace(/\d*$/, ''); if (first.has(name) || got.length >= each || x.loud && x.v < 1.5) continue; first.add(name); const { kinds: _, lock, ...s } = x.s; got.push({ ...s, by: c.who }); } if (got.length) n++; out += got.length; yield* got; }
  say(`${out} scenes from ${n} songs by known bands`);
}
