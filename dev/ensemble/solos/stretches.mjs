// Cuts every solo where its player breathed, puts it on the grid, and finds the figures inside: which notes say again what was just said.
const mod = (a, n = 12) => ((a % n) + n) % n, r3 = x => Math.round(x * 1000) / 1000;
/** How a beat can be divided, in 24ths, and how much proof each way needs. */
const WAYS = [[[0], 0], [[0, 12], .15], [[0, 8, 16], .5], [[0, 6, 12, 18], .42], [[0, 4, 8, 12, 16, 20], .95], [[0, 3, 6, 9, 12, 15, 18, 21], 1.1]];
/** Where every note was meant to fall, in 24ths of a beat from the first bar line. A swung pair is a pair, wherever its second note lands. */
export function place(N, { swing = false, played = true } = {}) {
  const by = new Map(); N.forEach((n, i) => { const b = Math.floor(n.t + (played ? .1 : .03)); (by.get(b) || by.set(b, []).get(b)).push(i); }); const q = new Array(N.length), sd = played ? .055 : .018;
  for (const [b, L] of by) {
    let best = null; for (const [W, need] of WAYS) { let c = need, was = -1, S = []; for (const i of L) { const f = (N[i].t - b) * 24; let g = null; for (const w of W) { if (w <= was) continue; let d = Math.abs(f - w) / 24; if (W.length === 2 && w === 12 && swing) d = f < 11.5 ? (11.5 - f) / 24 : f > 17.5 ? (f - 17.5) / 24 : 0; if (!g || d < g.d) g = { w, d }; } if (!g) { c += 9; break; } was = g.w; S.push(g.w); c += .5 * (g.d / sd) ** 2 * .35; } if (S.length === L.length && (!best || c < best.c)) best = { c, S }; }
    if (best) L.forEach((i, k) => { q[i] = b * 24 + best.S[k]; }); else L.forEach(i => { q[i] = Math.round(N[i].t * 24 / 3) * 3; });
  }
  let was = -1e9; return N.map((n, i) => { was = Math.max(was + 1, q[i]); return was; });
}
/** Where a thought ends: a silence, or a note held so long that the next one is a new start. */
export function breaths(N, bpm, marked = null) {
  const s = 60 / bpm, cut = new Set([0]); if (marked) for (const [a] of marked) cut.add(a); for (let i = 1; i < N.length; i++) { const gap = N[i].t - N[i - 1].t - N[i - 1].d, io = N[i].t - N[i - 1].t; if (gap * s > .34 && gap > .4 || io * s > 1.05 && io > 1.4 || io >= 3) cut.add(i); } return [...cut].filter(i => i < N.length).sort((a, b) => a - b);
}
/**
 * What says again what was just said. A figure is three notes or more with the same gaps and the same moves, half a beat to four bars later.
 * `twin`: the nearest earlier note of the same figure on the same pitches. `from`: the same shape somewhere else on the neck. -1 when there is none.
 */
export function echoes(N, Q, m) {
  const L = N.length, from = new Int16Array(L).fill(-1), twin = new Int16Array(L).fill(-1), size = new Int16Array(L), at = new Map(Q.map((q, i) => [q, i])), lags = []; for (const b of [.5, .75, 1, 1.5, 2, 3, 4, 6, 8, 12, 16]) lags.push(b * 24); if (m !== 4) for (const k of [1, 2, 4]) lags.push(m * k * 24);
  for (const g of [...new Set(lags)].sort((a, b) => a - b)) {
    let run = [], exact = []; const need = g < 48 ? 3 : 4, moved = () => { if (run.length >= need) for (const i of run) if (run.length > size[i] * 1.5) { size[i] = run.length; from[i] = at.get(Q[i] - g); } run = []; }, still = () => { if (exact.length >= need || exact.length === 2 && g <= 24 && exact.length * 2 >= g / 12) for (const i of exact) if (twin[i] < 0) twin[i] = at.get(Q[i] - g); exact = []; };
    for (let i = 0; i < L; i++) {
      const j = at.get(Q[i] - g); if (j == null) { moved(); still(); continue; } if (run.length || exact.length) { const p = i - 1, pj = at.get(Q[p] - g), joined = pj === j - 1; if (!joined) { moved(); still(); } else { const a = N[i].m - N[p].m, b = N[j].m - N[j - 1].m; if (Math.sign(a) !== Math.sign(b) || Math.abs(a - b) > 2) moved(); } }
      run.push(i); if (N[i].m === N[j].m) exact.push(i); else still();
    } moved(); still();
  }
  for (let i = 0; i < L; i++) if (from[i] >= 0 && from[i] === twin[i]) from[i] = -1; return { from, twin };
}
/** Everything one solo has to teach. Stretches are [first bar, last bar, first note, last note], and only those that start and end with a breath. */
export function lesson(s) {
  const N = s.n, swing = s.src === 'weimar' ? s.feel === 'SWING' || /TWOBEAT/.test(s.feel) : false, Q = place(N, { swing, played: s.played }), cut = breaths(N, s.bpm, s.phrases), start = new Set(cut), { from, twin } = echoes(N, Q, s.m), one = s.ones, last = one.length, S = [], first = new Int32Array(last + 1); { let i = 0; for (let b = 0; b < last; b++) { while (i < N.length && N[i].t < one[b] - .08) i++; first[b] = i; } first[last] = N.length; }
  const open = b => { // the note a stretch may start with at this bar: a breath no earlier than a beat and a half before the line, and no later than half a bar in
    let k = null; for (const c of cut) { const t = N[c].t - one[b]; if (t < -1.6) continue; if (t > Math.min(2.6, s.m * .66)) break; if (k == null || Math.abs(t) < Math.abs(N[k].t - one[b]) - 1) k = c; } return k; }, regular = (a, z) => { for (let b = a; b < z - 1; b++) if (Math.abs(one[b + 1] - one[b] - s.m) > .05) return false; return true; };
  const O = Array.from({ length: last }, (_, b) => open(b)); for (let a = 0; a < last; a++) { if (O[a] == null) continue; if (s.where && !s.where.some(w => a >= w.a && a < w.z)) continue;
    for (const l of [1, 2, 3, 4, 6, 8]) { const z = a + l; if (z > last || !regular(a, z)) continue; if (s.where && !s.where.some(w => a >= w.a && z <= w.z)) continue; const end = one[a] + l * s.m; let i = O[a]; let k = i; while (k < N.length && N[k].t < end - .08) k++; while (k > i + 1 && !(k >= N.length || start.has(k)) && N[k - 1].t > end - 1.6) k--; if (k <= i + 1 || !(k >= N.length || start.has(k))) continue; S.push([a, z, i, k]); } }
  return { ...s, q: Q, from, twin, cut, stretches: S };
}
/** The same line written into two tracks is one line. */
export function noTwins(L) { const out = []; for (const s of L) { const key = n => Math.round(n.t * 8) + ':' + mod(n.m), twin = out.find(o => o.id.split(':')[0] === s.id.split(':')[0] && (() => { const A = new Set(o.n.map(key)); return s.n.filter(n => A.has(key(n))).length / s.n.length > .8; })()); if (!twin) out.push(s); } return out; }
export { r3 };
