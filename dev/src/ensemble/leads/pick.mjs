// Whose ideas suit a style, and what one stretch of a solo is like: how fast, how high, how it ends.
import { mod } from '../theory.mjs'; import { roles } from './fit.mjs';
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
/** Who a player in each style has listened to: source, kind of music and instrument, and how much they count. */
export const HEARD = {
  metal: { 'songs metal guitar': 1, 'songs prog guitar': .75, 'songs rock guitar': .7, 'songs blues guitar': .4, 'rwc metal guitar': 1, 'rwc rock guitar': .85, 'freedoom metal guitar': .85, 'freedoom prog guitar': .7, 'rwc pop guitar': .5, 'guitarset rock guitar': .45, 'rwc metal other': .5, 'freedoom metal other': .35, 'freedoom prog other': .3 },
  prog: { 'songs prog guitar': 1, 'songs metal guitar': .8, 'songs fusion guitar': .8, 'songs rock guitar': .65, 'songs prog other': .5, 'songs fusion other': .45, 'freedoom prog guitar': 1, 'rwc fusion guitar': .85, 'rwc rock guitar': .8, 'rwc metal guitar': .85, 'freedoom metal guitar': .7, 'freedoom prog other': .55, 'rwc fusion other': .5, 'rwc pop guitar': .5, 'weimar fusion other': .45 },
  rock: { 'songs rock guitar': 1, 'songs blues guitar': .85, 'songs prog guitar': .7, 'songs metal guitar': .5, 'songs alt guitar': .5, 'rwc rock guitar': 1, 'guitarset rock guitar': .9, 'rwc pop guitar': .85, 'rwc blues guitar': .8, 'rwc metal guitar': .55, 'freedoom metal guitar': .5, 'freedoom prog guitar': .5, 'guitarset folk guitar': .45, 'rwc fusion guitar': .45 },
  alt: { 'songs alt guitar': 1, 'songs rock guitar': .75, 'songs prog guitar': .5, 'rwc rock guitar': 1, 'rwc pop guitar': .9, 'guitarset rock guitar': .7, 'guitarset folk guitar': .6, 'freedoom prog guitar': .5, 'freedoom metal guitar': .4, 'rwc folk guitar': .5 },
  blues: { 'songs blues guitar': 1, 'songs rock guitar': .55, 'songs soul guitar': .4, 'guitarset rock guitar': 1, 'rwc blues guitar': 1, 'horns on a blues': .8, 'rwc blues other': .55, 'rwc rock guitar': .5, 'guitarset funk guitar': .5, 'guitarset jazz guitar': .35, 'rwc pop guitar': .3 },
  funk: { 'songs funk guitar': .9, 'songs fusion guitar': .7, 'songs fusion other': .6, 'songs soul guitar': .6, 'songs funk other': .5, 'songs blues guitar': .5, 'guitarset funk guitar': 1, 'rwc funk other': .75, 'weimar fusion other': .7, 'rwc fusion guitar': .75, 'guitarset rock guitar': .5, 'rwc fusion other': .5, 'rwc funk guitar': .35 },
  soul: { 'songs soul guitar': 1, 'songs funk guitar': .7, 'songs blues guitar': .55, 'songs soul other': .5, 'songs funk other': .45, 'guitarset folk guitar': .9, 'guitarset funk guitar': .8, 'rwc pop guitar': .7, 'rwc folk guitar': .7, 'rwc funk other': .6, 'guitarset jazz guitar': .5, 'rwc fusion guitar': .5, 'guitarset rock guitar': .5 },
  neo: { 'songs soul guitar': .8, 'songs funk guitar': .8, 'songs fusion guitar': .7, 'songs fusion other': .5, 'songs soul other': .45, 'guitarset funk guitar': 1, 'guitarset jazz guitar': .8, 'guitarset folk guitar': .7, 'rwc funk other': .6, 'rwc fusion guitar': .7, 'weimar fusion other': .5, 'rwc pop guitar': .4 },
  jazz: { 'weimar jazz other': 1, 'weimar jazz guitar': 1.1, 'guitarset jazz guitar': .8, 'rwc jazz other': .6, 'rwc jazz guitar': .7 },
  latin: { 'weimar latin other': 1, 'guitarset latin guitar': 1, 'rwc latin guitar': .9, 'rwc latin other': .75, 'guitarset jazz guitar': .4 },
  fusion: { 'songs fusion guitar': 1, 'songs metal guitar': .85, 'songs prog guitar': .9, 'songs fusion other': .6, 'rwc fusion guitar': 1, 'rwc metal guitar': .95, 'weimar fusion guitar': 1, 'weimar fusion other': .6, 'freedoom prog guitar': .85, 'rwc rock guitar': .6, 'rwc fusion other': .5, 'freedoom metal guitar': .5, 'weimar latin guitar': .6 }, // jazz metal is its own thing, not a saxophone in front of a metal band
  folk: { 'songs alt guitar': .45, 'guitarset folk guitar': 1, 'rwc folk guitar': .9, 'rwc folk other': .45, 'guitarset latin guitar': .4, 'rwc pop guitar': .4 },
};
const HAND = new Set(['heavy', 'clean', 'acoustic', 'g']);
export const nameOf = s => `${s.src} ${s.kind} ${HAND.has(s.inst) ? 'guitar' : 'other'}`;
/** How much a player in this style counts one solo. A horn player on a blues is heard by blues players too. */
export const counts = (way, s) => HEARD[way][nameOf(s)] || s.ton === 'blues' && s.bpm < 190 && HEARD[way]['horns on a blues'] || 0;
/**
 * How much a stretch sounds like somebody taking the lead, from 0 to 1. A riff that happens to sit high jumps octaves, keeps to two or three notes and comes back all through the song.
 * A solo moves by steps and thirds seven times in ten or more, uses the scale, and is played while nobody sings.
 */
function leading(s, st) {
  const [a, z, i, k] = st, N = s.n, L = k - i; if (s.src === 'weimar' || s.src === 'guitarset') return 1; if (L < 3) return .3; const iv = []; for (let j = i + 1; j < k; j++) iv.push(Math.abs(N[j].m - N[j - 1].m)); const step = Math.min(1, iv.filter(x => x > 0 && x <= 4).length / Math.max(1, iv.filter(x => x).length) / .7), jump = iv.filter(x => x >= 9).length / iv.length, stay = iv.filter(x => !x).length / iv.length, pcs = new Set(N.slice(i, k).map(n => mod(n.m))).size, bars = z - a;
  if (!s.sign) { const sign = s.ones.map(() => ''); let b = 0; N.forEach((n, j) => { while (b + 1 < s.ones.length && n.t >= s.ones[b + 1] - .06) b++; sign[b] += (s.q[j] - Math.round(s.ones[b] * 24)) + ':' + n.m + ' '; }); const c = new Map(); for (const x of sign) if (x) c.set(x, (c.get(x) || 0) + 1); s.sign = sign.map(x => x ? c.get(x) : 0); }
  let common = 0, full = 0; for (let b = a; b < z; b++) if (s.sign[b]) { full++; if (s.sign[b] > 3) common++; } const sung = s.sung ? s.sung.filter(b => b >= a && b < z).length / bars : .25, named = /solo|lead|melo|oburi|obli|\bob\b|adlib/i.test(s.who || '');
  return clamp(.35 + .5 * step + (named ? .3 : 0) + .05 * Math.min(4, pcs) - 1.4 * jump - (common / Math.max(1, full)) * .55 - sung * .45 - Math.max(0, stay - .55) * .9 - (pcs < 3 ? .3 : 0), 0, 1);
}
/** Is there enough in it to be worth playing, and is it somebody taking the lead? */
export const usable = f => !(f.L < 2 || f.kinds < 2 && f.L > 3 || f.still > 2 || f.beats >= 16 && f.L < 5 || f.lead < .45 || f.stuck > 10);
/** What one stretch is like. Rates are per beat, so that a tempo can be laid over them. */
export function about(s, st) {
  const [a, z, i, k] = st, N = s.n, L = k - i, one = s.ones[a], beats = (z - a) * s.m; let sum = 0, top = 0, low = 200, long = 0, rest = 0, trip = 0, four = 0, on = 0, out = 0, again = 0, gap = 0, fast = 9, dbl = 0; const kinds = new Set();
  for (let j = i; j < k; j++) { const n = N[j], nx = N[j + 1], io = j + 1 < k ? nx.t - n.t : Math.max(n.d, one + beats - n.t), g = mod(s.q[j], 24); sum += n.m; top = Math.max(top, n.m); low = Math.min(low, n.m); kinds.add(n.m); if (n.d > 1.3) long += n.d; if (io - n.d > .4) { rest += io - n.d; gap = Math.max(gap, io - n.d); } if (g === 8 || g === 16 || g === 4 || g === 20) trip++; if (g === 6 || g === 18 || g % 6 === 3) four++; if (g === 0) on++; if (s.role[j].k === 'x') out++; if (s.twin[j] >= i || s.from[j] >= i) again++; if (n.with) dbl++; if (j + 4 < k) fast = Math.min(fast, (N[j + 4].t - n.t) / 4); }
  let stuck = 1; for (let j = i + 1, c = 1; j < k; j++) { c = N[j].m === N[j - 1].m ? c + 1 : 1; stuck = Math.max(stuck, c); } let leap = 0; for (let j = i + 1; j < k; j++) if (Math.abs(N[j].m - N[j - 1].m) > 8) leap++; const first = N[i].t - one, last = N[k - 1], end = last.t + last.d - one; let still = 0; for (let b = 1; b < z - a; b++) { let same = 0, c = 0; for (let j = i; j < k; j++) if (Math.floor((N[j].t - one) / s.m + 1e-3) === b) { c++; const f = s.twin[j]; if (f >= i && Math.abs(N[j].t - N[f].t - s.m) < .1) same++; } if (c > 2 && same / c > .9) still++; }
  return { L, beats, rate: L / beats, mean: sum / L, top, low, long: long / beats, rest: rest / beats, gap, trip: trip / L, four: four / L, on: on / L, out: out / L, again: again / L, fast, kinds: kinds.size, stuck, first, end: beats - end, held: last.d, still, dbl: dbl / L, leap: leap / Math.max(1, L - 1), lead: st[5] != null ? st[5] / 100 : leading(s, st) };
}
/** Every stretch a style can choose from, and what each is like. A style listens to a few hundred solos, so this is done a few at a time, once, and kept in the book. */
export function* listening(book, way) {
  const w = HEARD[way] ? way : 'rock'; if (book.pools[w]) return book.pools[w]; const out = []; let n = 0; for (const s of book.solos) {
    const k = counts(w, s); if (!k) continue; if (!s.info) { roles(s); s.info = s.stretches.map(st => about(s, st)); n += s.n.length + s.stretches.length * 4; if (n > 900) { n = 0; yield; } }
    s.stretches.forEach((st, i) => { const f = s.info[i]; if (usable(f)) out.push({ s, st, f, w: k }); }); } return book.pools[w] = out;
}
export function index(book, way) { const g = listening(book, way); let r = g.next(); while (!r.done) r = g.next(); return r.value; }
export { clamp };
