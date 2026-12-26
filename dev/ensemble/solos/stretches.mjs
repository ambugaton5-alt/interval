// Cuts every solo where one thought ends and the next begins, puts it on the grid, and finds the figures inside: which notes say again what was just said.
import { thoughts } from './thoughts.mjs'; import { roles } from '../../src/ensemble/leads/fit.mjs'; import { about, usable } from '../../src/ensemble/leads/pick.mjs';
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
/** Where somebody certainly breathed: a silence, or a note held so long that the next one is a new start. */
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
/**
 * Everything one solo has to teach. A stretch is [first bar, last bar, first note, last note, landing], bars and notes up to but not including the last.
 * Most start and end with a thought. In a fast passage nobody stops for eight bars, so there a stretch may also begin on a bar line, or run into one. Then `landing` is 1:
 * the note after its last, on the next downbeat, is where the run was going, and whoever plays it has to arrive there.
 */
export function lesson(s) {
  const N = s.n, swing = s.src === 'weimar' ? s.feel === 'SWING' || /TWOBEAT/.test(s.feel) : false, Q = place(N, { swing, played: s.played }), { from, twin } = echoes(N, Q, s.m), P = thoughts(N, { ...s, from, twin }), sure = new Set([0]); for (const [a] of s.phrases || []) sure.add(a); P.forEach((p, i) => { if (p > .4) sure.add(i); }); for (const i of breaths(N, s.bpm)) sure.add(i);
  const cut = [...sure].filter(i => i < N.length).sort((a, b) => a - b), one = s.ones, last = one.length, S = [], line = one.map(() => -1), where = (a, z) => !s.where || s.where.some(w => a >= w.a && z <= w.z), regular = (a, z) => { for (let b = a; b < z - 1; b++) if (Math.abs(one[b + 1] - one[b] - s.m) > .05) return false; return true; }; { let b = 0; N.forEach((n, i) => { while (b + 1 < last && n.t >= one[b + 1] - .12) b++; if (line[b] < 0 && Math.abs(n.t - one[b]) < .12) line[b] = i; }); }
  // How quickly notes come just before a bar line. A run is six a second or more; anything slower has time to end its sentence.
  const running = b => { const k = line[b]; return k > 4 && !sure.has(k) && (N[k].t - N[k - 4].t) / 4 * 60 / s.bpm < .165; };
  const open = b => { // the note a stretch may start with at this bar: a new thought no earlier than a beat and a half before the line, and no later than half a bar in
    let k = null; for (const c of cut) { const t = N[c].t - one[b]; if (t < -1.6) continue; if (t > Math.min(2.6, s.m * .66)) break; if (k == null || Math.abs(t) < Math.abs(N[k].t - one[b]) - 1) k = c; } return k ?? (line[b] >= 0 && running(b) ? line[b] : null); };
  const O = Array.from({ length: last }, (_, b) => open(b)); for (let a = 0; a < last; a++) { if (O[a] == null || !where(a, a + 1)) continue;
    for (const l of [1, 2, 3, 4, 6, 8]) { const z = a + l; if (z > last || !regular(a, z) || !where(a, z)) continue; const end = one[a] + l * s.m, i = O[a]; if (z < last && running(z) && line[z] > i + 2) { S.push([a, z, i, line[z], 1]); continue; } let k = i; while (k < N.length && N[k].t < end - .08) k++; while (k > i + 1 && !(k >= N.length || sure.has(k)) && N[k - 1].t > end - 1.6) k--; if (k <= i + 1 || !(k >= N.length || sure.has(k))) continue; S.push([a, z, i, k, 0]); } }
  return { ...s, q: Q, from, twin, cut, stretches: S };
}
/** The same line written into two tracks is one line. */
export function noTwins(L) { const by = new Map(), out = [], key = n => Math.round(n.t * 8) + ':' + mod(n.m); for (const s of L) { const id = s.id.split(':')[0], have = by.get(id) || by.set(id, []).get(id); if (have.some(A => s.n.filter(n => A.has(key(n))).length / s.n.length > .8)) continue; have.push(new Set(s.n.map(key))); out.push(s); } return out; }
/** What a soloist can use of a whole song: the stretches in which somebody takes the lead, and the notes in them. How much each sounds like a lead is worked out here, while the rest of the song is there to compare with. */
export function trim(s) {
  roles(s); const S = []; for (const st of s.stretches) { const f = about(s, st); if (usable(f)) S.push([...st.slice(0, 5), Math.round(f.lead * 100)]); } if (!S.length) return null; const N = s.n, use = new Uint8Array(N.length), to = new Int32Array(N.length).fill(-1); for (const st of S) use.fill(1, st[2], st[3] + st[4]); let k = 0; for (let i = 0; i < N.length; i++) if (use[i]) to[i] = k++; const kept = [...use.keys()].filter(i => use[i]), was = new Set(s.cut), link = A => Int16Array.from(kept, i => A[i] >= 0 ? to[A[i]] : -1), { ground, sung, role, info, sign, ...rest } = s;
  return { ...rest, n: kept.map(i => N[i]), q: kept.map(i => s.q[i]), from: link(s.from), twin: link(s.twin), cut: kept.map((i, j) => !i || !use[i - 1] || was.has(i) ? j : -1).filter(j => j >= 0), stretches: S.map(([a, z, i, e, land, lead]) => [a, z, to[i], to[e - 1] + 1, land, lead]) };
}
export { r3 };
