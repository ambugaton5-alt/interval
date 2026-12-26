// Where one idea ends and the next begins. In 441 jazz solos somebody marked that by hand (Weimar Jazz Database), so the signs are weighed the way those people heard them.
// Tried on a hundred solos by twenty players it hadn't seen, it finds three boundaries in four, and nine in ten of those it finds are right. A fixed rule for silences found two in three.
// A guitarist in full flight hardly ever stops: there a thought ends on a note that is long for the company it keeps, or with a leap, long before anybody breathes.
//   node dev/ensemble/solos/thoughts.mjs    weighs the signs again and tests them on players left out
import { pathToFileURL } from 'node:url';
const clamp = (x, a, b) => Math.max(a, Math.min(b, x)), med = a => { const b = [...a].sort((x, y) => x - y); return b[b.length >> 1]; };
/** What speaks for a new idea at each note from the second on. A hundredth of a beat of silence says little; four times the usual gap says a lot. */
export const SIGNS = ['always', 'a longer wait than before', 'a longer wait than after', 'the wait in seconds', 'silence in seconds', 'silence as part of the wait', 'a leap, for this passage', 'on the bar line', 'a figure starts here'];
export function signs(N, { bpm, ones, from = null, twin = null }) {
  const L = N.length, sec = 60 / bpm, io = N.map((n, i) => i ? Math.max(.02, n.t - N[i - 1].t) : 1), leap = N.map((n, i) => i ? Math.abs(n.m - N[i - 1].m) : 0), X = [], heads = new Set(), src = i => twin?.[i] >= 0 ? twin[i] : from?.[i] >= 0 ? from[i] : -1; for (let i = 1; i < L; i++) { const a = src(i), p = src(i - 1); if (a >= 0 && !(p >= 0 && p === a - 1)) { heads.add(i); heads.add(a); } } let b = 0;
  for (let i = 1; i < L; i++) { while (b + 1 < ones.length && N[i].t >= ones[b + 1] - .5) b++; const pr = i > 1 ? med(io.slice(Math.max(1, i - 5), i)) : io[i], nx = i + 1 < L ? med(io.slice(i + 1, i + 5)) : io[i], rest = Math.max(0, N[i].t - N[i - 1].t - N[i - 1].d), near = [...leap.slice(Math.max(1, i - 5), i), ...leap.slice(i + 1, i + 5)], usual = near.length ? near.reduce((a, c) => a + c, 0) / near.length : 2;
    X.push([1, clamp(Math.log2(io[i] / pr), -2, 4), clamp(Math.log2(io[i] / nx), -2, 4), clamp(Math.log2(io[i] * sec), -4, 3), Math.min(2, rest * sec), clamp(rest / io[i], 0, 1), clamp(leap[i] - usual, -4, 10) / 6, Math.abs(N[i].t - (ones[b] ?? 0)) < .16 ? 1 : 0, heads.has(i) ? 1 : 0]); }
  return X;
}
const WEIGHT = [-3.47, .45, .58, .87, 2.46, 4.08, 1.36, .19, .32];
/** How likely a new idea starts at each note, from 0 to 1. The first note always starts one. */
export function thoughts(N, s, W = WEIGHT) { return [1, ...signs(N, s).map(x => { let z = 0; for (let k = 0; k < x.length; k++) z += W[k] * x[k]; return 1 / (1 + Math.exp(-z)); })]; }
/** Weigh the signs again. D: [{ X, Y }], Y[i] is 1 where somebody marked note i. */
export function weigh(D, rounds = 400) { const K = SIGNS.length, w = new Float64Array(K), v = new Float64Array(K); let n = 0; for (const d of D) n += d.X.length; for (let it = 0; it < rounds; it++) { const g = new Float64Array(K); for (const d of D) for (let i = 0; i < d.X.length; i++) { const x = d.X[i]; let z = 0; for (let k = 0; k < K; k++) z += w[k] * x[k]; const e = 1 / (1 + Math.exp(-z)) - d.Y[i + 1]; for (let k = 0; k < K; k++) g[k] += e * x[k]; } for (let k = 0; k < K; k++) { v[k] = .9 * v[k] + g[k] / n; w[k] -= .6 * v[k]; } } return [...w]; }
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const { horns } = await import('./voices.mjs'), { place, echoes, breaths } = await import('./stretches.mjs'), D = (await horns()).filter(s => s.ideas.length > 3).map(s => { const Y = new Uint8Array(s.n.length); for (const [a] of [...s.ideas, ...s.phrases]) Y[a] = 1; const Q = place(s.n, { swing: s.feel === 'SWING', played: true }); return { s, Y, X: signs(s.n, { ...s, ...echoes(s.n, Q, s.m) }) }; });
  const who = [...new Set(D.map(d => d.s.who))], out = new Set(who.filter((_, i) => i % 4 === 0)), test = D.filter(d => out.has(d.s.who)), W = weigh(D.filter(d => !out.has(d.s.who))), all = test.reduce((a, d) => a + d.Y.reduce((p, q) => p + q, 0) - d.Y[0], 0), say = (name, f) => { let hit = 0, got = 0; for (const d of test) for (const i of f(d)) if (i) { got++; hit += d.Y[i]; } console.log(`${name}: found ${(100 * hit / all).toFixed(0)}%, right ${(100 * hit / got).toFixed(0)}%`); };
  console.log(`${D.length} solos, tested on ${test.length} by ${out.size} players left out`); say('silences only', d => breaths(d.s.n, d.s.bpm)); for (const t of [.3, .4, .5]) say(`all the signs, above ${t}`, d => d.X.map((x, i) => 1 / (1 + Math.exp(-x.reduce((a, v, k) => a + v * W[k], 0))) > t ? i + 1 : 0)); console.log('weights from everybody:', weigh(D).map(x => +x.toFixed(2)).join(', '));
}
