// Rhythm as people think of it: a row of places, and at each place whether a player strikes and what the strike is for.
// Drums: K kick, S snare, and a cymbal (h closed hat, o open, r ride). Riffs and basses: r stands on the root, o is the root an octave away, m moves to a new note, e says the last one again;
// a capital is a whole chord. Chords are c. Tunes are m and e.
import { mod } from '../theory.mjs'; import { under, together } from './fit.mjs';
const U = 96, KICK = [35, 36], SNARE = [37, 38, 39, 40], HAT = { 42: 'h', 44: 'h', 46: 'o', 51: 'r', 53: 'r', 59: 'r' };
export const VOICES = ['K', 'S', 'H', 'riff', 'bass', 'comp', 'tune'];
const three = new WeakMap(), near = (x, y) => Math.abs(x - y) < .045;
/** Built on three to the beat, whatever its offbeats say about swing: gallops in triplets, slow blues with every triplet played. */
export function triplets(s) { if (s.how) return s.how.three; let k = three.get(s); if (k != null) return k; let a = 0, b = 0; for (const p of s.parts) for (const n of p.n) { const x = (((n[0] / U) % 1) + 1) % 1; if (near(x, 1 / 3) || near(x, 2 / 3)) a++; else if (near(x, .5) || near(x, .25) || near(x, .75)) b++; } three.set(s, k = a >= 12 && a > b); return k; }
/** Where the offbeat falls: .5 is even, .67 is the third triplet. */
export const swings = s => triplets(s) ? Math.max(.667, s.swing) : s.swing;
/** Three places to a beat where the band swings, four where it doesn't. */
export const gridOf = s => swings(s) > .57 || s.walk > .6 && s.swing > .53 ? 3 : 4;
/** Which place a moment belongs to. A swung offbeat can come anywhere from the middle of the beat to the last triplet. */
export const placeOf = (t, g) => { const b = Math.floor(t + 1e-9), x = t - b; return g === 4 ? Math.round(t * 4) : b * 3 + (x < .17 ? 0 : x < .45 ? 1 : x < .83 ? 2 : 3); };
const biggest = L => L.sort((a, b) => b.n.length - a.n.length)[0];
/** Everybody's rhythm in a scene: { g, per: places in a bar, n: bars, rows: { K: '…', riff: '…' }, hold: how much of the way to the next strike each strike lasts } */
export function gridded(s) {
  const g = gridOf(s), per = Math.round(s.m * g), N = per * s.n, rows = {}, hold = {}, row = () => Array(N).fill('.'), put = (R, t, x) => { const i = placeOf(t, g); if (i >= 0 && i < N) R[i] = x; return i; };
  const D = s.parts.find(p => p.role === 'drums'); if (D) { const K = row(), S = row(), H = row(); for (const [t, , m] of D.n) { const b = Math.max(0, t / U); if (KICK.includes(m)) put(K, b, 'k'); else if (SNARE.includes(m)) put(S, b, 's'); else if (HAT[m]) { const i = placeOf(b, g); if (i < N && (H[i] === '.' || HAT[m] !== 'h')) H[i] = HAT[m]; } } if (H.filter(x => x !== '.').length < s.n) for (const [t, , m] of D.n) if ([49, 52, 55, 57].includes(m)) { const i = placeOf(Math.max(0, t / U), g); if (i < N) H[i] = 'c'; } /* some drummers keep time on a crash */ rows.K = K; rows.S = S; rows.H = H; }
  const ground = under(s, true), as = (p, kind) => {
    const G = together(p.n.map(([t, d, m, v]) => [Math.max(0, t / U), d / U, m, v])), R = row(), W = Array(N).fill(0); let last = null, seat = null; const at = []; for (const q of G) { const [t, , m] = q[0], top = q.at(-1)[2], A = ground.at(t, q[0][1])?.g; if (!A) continue; const low = mod(m - A.root) === 0; let x;
      if (kind === 'comp') x = 'c'; else if (kind === 'tune') { x = top === last ? 'e' : 'm'; last = top; } else { if (low) { x = kind === 'bass' && seat != null && Math.abs(m - seat) === 12 ? 'o' : 'r'; if (x === 'r') seat = m; } else x = m === last ? 'e' : 'm'; last = m; } if (kind === 'riff' && q.length > 1) x = x.toUpperCase();
      const i = put(R, t, x); if (i < N) at.push([i, t, Math.max(...q.map(n => n[1]))]); }
    at.forEach(([i, t, d], k) => { const gap = (at[k + 1]?.[1] ?? s.m * s.n) - t; W[i] = gap > 0 ? Math.round(100 * Math.min(1.05, d / gap)) / 100 : .5; }); return [R, W]; };
  const pick = { riff: s.parts.filter(p => p.role === 'riff' && ['heavy', 'clean', 'acoustic'].includes(p.fam)), bass: s.parts.filter(p => p.role === 'bass' && p.fam === 'bass'), comp: s.parts.filter(p => p.role === 'comp'), tune: s.parts.filter(p => p.role === 'voice') }; for (const [k, L] of Object.entries(pick)) { const p = biggest(L); if (p && p.n.length > 5) [rows[k], hold[k]] = as(p, k); }
  return { g, per, n: s.n, m: s.m, rows: Object.fromEntries(Object.entries(rows).map(([k, r]) => [k, r.join('')])), hold };
}
/** Which bars are the same bar, by letter, and near enough by a dash: aaab aaac, or aba’c. */
export function formOf(row, per, near = .8) { const B = []; for (let i = 0; i < row.length; i += per) B.push(row.slice(i, i + per)); const L = [], like = (a, b) => { let k = 0, on = 0; for (let i = 0; i < a.length; i++) { const x = a[i] !== '.', y = b[i] !== '.'; if (x || y) { on++; if (x && y) k++; } } return on ? k / on : 1; }; return B.map(b => { let best = null; for (const [j, x] of L.entries()) { const s = like(b, x); if (!best || s > best.s) best = { s, j }; } if (best && best.s > .97) return [best.j, 0]; if (best && best.s >= near) return [best.j, 1]; L.push(b); return [L.length - 1, 0]; }); }
