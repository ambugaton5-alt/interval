// Moves a phrase somebody played onto other chords, the way a musician would: every note keeps its job in the chord and the line keeps its shape.
// Times are in beats. A phrase is [[start, length, pitch, strength], …]. The ground under it is a function of time: at(t) → { root, tones, key }.
import { mod, MODES, scaleFor } from '../theory.mjs';

/** The job of a pitch in a chord: root, third, fifth, seventh, the notes between them, or a note from outside. */
export const JOB = { R: 0, T: 1, F: 2, S: 3, n: 4, e: 5, s: 6, c: 7 };
const KIND = { 5: [0, 7], '': [0, 4, 7], m: [0, 3, 7], 7: [0, 4, 7, 10], m7: [0, 3, 7, 10], maj7: [0, 4, 7, 11], m7b5: [0, 3, 6, 10], sus4: [0, 5, 7], dim: [0, 3, 6, 9], aug: [0, 4, 8] };
const grounds = new Map();
/** One chord in one key: for each of the twelve notes, its job, whether the scale has it, which step it is, and whether it rubs against the chord when held. */
export function lay(root, iv, scale) {
  const id = root + ':' + iv + ':' + scale; let g = grounds.get(id); if (g) return g; const rel = scale.map(p => mod(p - root)).sort((a, b) => a - b), jobs = Array(12).fill('c'), step = Array(12).fill(0), has = Array(12).fill(false), tone = Array(12).fill(false), rub = Array(12).fill(0);
  for (let o = 0; o < 12; o++) { const k = rel.indexOf(o); has[o] = k >= 0; step[o] = k >= 0 ? k : rel.filter(x => x < o).length - .5; }
  for (const o of iv) { tone[o] = true; jobs[o] = o === 0 ? 'R' : o === 3 || o === 4 ? 'T' : o >= 6 && o <= 8 ? 'F' : o === 5 ? 'e' : o === 2 ? 'n' : 'S'; if (!has[o]) step[o] = Math.round(step[o]); }
  for (let o = 0; o < 12; o++) if (!tone[o] && has[o]) { const third = !iv.some(x => x === 3 || x === 4 || x === 5) && (o === 3 || o === 4); jobs[o] = third ? 'T' : o === 1 || o === 2 ? 'n' : o === 5 ? 'e' : o === 6 && !iv.includes(7) ? 'F' : o === 6 ? 'e' : o === 8 || o === 9 ? 's' : o >= 10 ? 'S' : 'n'; if (tone[mod(o - 1)]) rub[o] = 1; }
  g = { root, iv, n: rel.length, rel, jobs, step, has, tone, rub }; grounds.set(id, g); return g;
}
/** The ground of a scene, read from its chords and its key. `steady`: only the notes the music stands on, for riffs. */
export function under(scene, steady = false) {
  if (scene.ground) return scene.ground; // it was made for these chords
  const L = steady ? scene.anchor : scene.chords, len = scene.m * scene.n, S = MODES[scene.key[1]].map(o => mod(o + scene.key[0])), G = L.map(([t, r, k]) => ({ t, g: lay(r, KIND[k] || KIND[''], S) }));
  return over(G.map((x, i) => ({ t: x.t, end: G[i + 1]?.t ?? len, g: x.g })), len);
}
/** The same ground, heard from the bottom: where these low notes keep to another note than the chord's root, that is the note the music stands on. L: [[start, length, pitch], …] */
export function standing(ground, L) {
  if (!ground.list.some(x => x.g)) return ground; const out = ground.list.map((x, i) => {
    if (!x.g) return x; const w = Array(12).fill(0); let all = 0; for (const [t, d, m] of L) { const at = ground.at(t, d); if (at !== x) continue; const k = .4 + Math.min(d, 2) + (t - x.t < .2 ? 1.5 : 0); w[mod(m)] += k; all += k; } if (!all) return x; const top = w.indexOf(Math.max(...w)); if (top === x.g.root || w[x.g.root] > .3 * all || w[top] < .4 * all) return x;
    const S = x.g.rel.map(o => mod(o + x.g.root)), has = o => S.includes(mod(top + o)); return { ...x, g: lay(top, [0, has(3) && !has(4) ? 3 : 4, has(7) ? 7 : 6], S) }; }); return over(out, ground.len);
}
/** The ground of a stretch of the song you are playing over. `at` and `len` are in beats from the start of the song. */
export function ahead(tl, key, at, len, T) {
  const L = tl.changes.filter(c => c.t / T < at + len - .01 && c.end / T > at + .01).map(c => ({ t: Math.max(0, c.t / T - at), end: Math.min(len, c.end / T - at), c: c.c })), out = []; for (const x of L) { if (x.c.nc) { out.push({ ...x, g: null }); continue; } const p = out.at(-1); if (p && p.c === x.c && Math.abs(p.end - x.t) < .01) { p.end = x.end; continue; } const S = scaleFor(x.c, key), r = x.c.bass ?? x.c.root; out.push({ ...x, g: lay(x.c.root, x.c.tones.map(t => mod(t.pc - x.c.root)).sort((a, b) => a - b), S.map(s => s.pc)), low: r }); }
  return over(out, len);
}
export function over(L, len) {
  const find = t => { let i = 0; while (i < L.length - 1 && L[i + 1].t <= t + .02) i++; return i; };
  /** A note that arrives early belongs to the chord it is early for. */
  const at = (t, d = 0) => { const i = find(t), nx = L[i + 1]; if (nx && nx.t - t <= .76 && d > (nx.t - t) * 1.6) return nx; return L[i]; };
  return { list: L, len, at, find };
}

const COST = { // from the job a note had to the job it gets
  R: { R: 0, F: .6, T: .7, S: .8, n: 1.5, e: 1.5, s: 1.5, c: 9 }, T: { T: 0, R: .6, F: .55, S: .6, n: 1.1, e: 1.2, s: 1.2, c: 9 }, F: { F: 0, R: .5, T: .55, S: .7, n: 1.2, e: 1.1, s: 1.1, c: 9 }, S: { S: 0, R: .5, T: .6, F: .6, n: .9, e: 1.1, s: .9, c: 9 },
  n: { n: 0, R: .3, T: .3, F: .5, S: .5, e: .5, s: .5, c: 9 }, e: { e: 0, T: .3, F: .3, R: .5, S: .5, n: .5, s: .5, c: 9 }, s: { s: 0, F: .3, S: .3, R: .5, T: .5, n: .5, e: .5, c: 9 }, c: { c: .2, n: .4, e: .4, s: .4, R: .4, T: .4, F: .4, S: .4 },
};
/** How much a note is heard: long, and on a strong place. */
const weight = (t, d, m) => { const p = mod(t + .02, m), beat = Math.abs(p - Math.round(p)) < .06; return .35 + .5 * Math.min(1, d / 1.5) + (p < .08 ? .4 : beat && Math.round(p) % 2 === 0 ? .25 : beat ? .1 : 0); };
const dist = (g, a, b) => { const f = m => { const o = mod(m - g.root); return Math.floor((m - g.root) / 12) * g.n + g.step[o]; }; return f(b) - f(a); };

/**
 * @param L  one note at a time, in order
 * @param o  { from, to, meter, lo, hi, roots: how firmly roots stay roots, out: may a note come from outside the scale, lift: semitones to start from }
 */
export function carry(L, { from, to, meter = 4, lo = 40, hi = 88, roots = 1, out = false, lift = null } = {}) {
  if (!L.length) return []; const N = L.map(([t, d, m, v]) => { const a = from.at(t, d), b = to.at(t, d); return { t, d, m, v, a, b, w: weight(t, d, meter), job: a?.g ? a.g.jobs[mod(m - a.g.root)] : 'n' }; });
  // Where the whole phrase lies: as near to where it was as the instrument allows.
  const by = lift ?? (() => { const first = N.find(n => n.a?.g && n.b?.g); if (!first) return 0; return mod(first.b.g.root - first.a.g.root + 6) - 6; })(), lost = o => N.filter(n => n.m + by + o < lo || n.m + by + o > hi).length / N.length, oct = [0, -12, 12, -24, 24, -36, 36].map(o => ({ o, c: lost(o) * 2 + Math.abs(o) / 80 })).reduce((a, b) => b.c < a.c ? b : a).o, base = by + oct; // a whole octave up or down sooner than notes that go missing at the edge: half of a slap line is its octaves
  let S = null; const kept = [];
  N.forEach((n, i) => {
    const g = n.b?.g, p = N[i - 1], own = p && p.a?.g ? dist(p.a.g, p.m, n.m) : 0, C = []; if (!g) { kept.push(null); S = null; return; }
    for (let m = Math.max(lo, n.m + base - 9); m <= Math.min(hi, n.m + base + 9); m++) {
      const o = mod(m - g.root), job = g.jobs[o]; if (!g.has[o] && !g.tone[o]) { if (!out || n.job !== 'c') continue; const x = N[i + 1]; if (!x || Math.abs(x.m - n.m) !== 1) continue; }
      let c = (COST[n.job][job] ?? 1) * n.w * (n.job === 'R' ? roots : 1) + Math.abs(m - n.m - base) * .035; if (g.rub[o] && n.d > .6) c += .8 * n.w; if (n.job === 'c' && g.has[o]) c += .1; C.push({ m, c });
    }
    if (!C.length) { kept.push(null); S = null; return; }
    const T = C.map(q => { if (!S) return { ...q, s: q.c, p: null }; let best = null; for (const r of S) { const go = dist(g, r.m, q.m), e = Math.abs(go - own); let x = r.s + .24 * Math.min(e, 5) + (own && go && Math.sign(own) !== Math.sign(go) ? .55 : 0) + (own === 0 && go !== 0 ? (p.b === n.b ? 1 : .35) : 0) + (own !== 0 && go === 0 ? .5 : 0); if (!best || x < best.s) best = { s: x, p: r }; } return { m: q.m, s: best.s + q.c, p: best.p }; });
    kept.push(T); S = T;
  });
  const res = Array(N.length); let x = null; for (let i = N.length - 1; i >= 0; i--) { if (!kept[i]) { res[i] = null; x = null; continue; } if (!x) x = kept[i].reduce((a, b) => b.s < a.s ? b : a); res[i] = x.m; x = x.p; }
  let strain = 0; N.forEach((n, i) => { if (res[i] == null) return; const g = n.b.g, j = g.jobs[mod(res[i] - g.root)]; strain += (COST[n.job][j] ?? 1) * n.w; });
  return Object.assign(N.map((n, i) => res[i] == null ? null : [n.t, n.d, res[i], n.v]).filter(Boolean), { strain: strain / N.length });
}

/** Notes struck together, lowest first. */
export function together(L, near = .045) { const out = []; for (const n of [...L].sort((a, b) => a[0] - b[0] || a[2] - b[2])) { const g = out.at(-1); if (g && n[0] - g[0][0] < near) g.push(n); else out.push([n]); } for (const g of out) g.sort((a, b) => a[2] - b[2]); return out; }

/** A line in double stops or in harmony: the top note leads, and the others stay as many steps below it as they were. */
export function carryStacked(L, o) { const G = together(L), up = carry(G.map(g => g.at(-1)), o); return Object.assign(stack(G, up, o), { strain: up.strain }); }
/** The lower notes of a line whose top is settled. G: what was struck together. up: the new top, one note for each. */
export function stack(G, up, o) {
  const at = new Map(up.map(n => [n[0], n[2]])), out = []; for (const g of G) { const t = g.at(-1), m = at.get(t[0]); if (m == null) continue; out.push([t[0], t[1], m, t[3]]); let last = m; const a = o.from.at(t[0], t[1])?.g, b = o.to.at(t[0], t[1])?.g; if (!a || !b) continue;
    for (const n of g.slice(0, -1).reverse()) { const want = Math.max(1, Math.round(-dist(a, t[2], n[2]))), job = a.jobs[mod(n[2] - a.root)]; let best = null; for (let q = last - 1; q > m - 25; q--) { const oo = mod(q - b.root); if (!b.has[oo] && !b.tone[oo]) continue; const s = Math.abs(-dist(b, m, q) - want) * .4 + (COST[job][b.jobs[oo]] ?? 1) * (n[1] > .5 ? 1 : .4) * (o.loose ? .3 : 1) + (b.rub[oo] && n[1] > .6 ? .6 : 0) + (last - q < 3 ? .5 : 0); if (!best || s < best.s) best = { s, q }; } if (best && best.q >= (o.lo ?? 40) - 5) { out.push([n[0], n[1], best.q, n[3]]); last = best.q; } } }
  return out.sort((p, q) => p[0] - q[0] || p[2] - q[2]);
}

/**
 * A riff: everything is counted from the note the music stands on, so the open string stays the open string and the moves stay moves.
 * @param low  the lowest note of the instrument. Roots go as low as they can.
 */
export function carryRiff(L, { from, to, low = 40, reach = 12, strict = true, swap = null } = {}) {
  const G = together(L), out = [], home = new Map(); // where the root lies in this part, for each note the scene stands on
  for (const g of G) { const A = from.at(g[0][0], g[0][1]); if (!A?.g) continue; const o = mod(g[0][2] - A.g.root); if (o === 0) { const h = home.get(A.g.root) || {}; h[g[0][2]] = (h[g[0][2]] || 0) + 1 + g[0][1]; home.set(A.g.root, h); } }
  const seat = r => { const h = home.get(r); if (h) return +Object.entries(h).sort((a, b) => b[1] - a[1] || a[0] - b[0])[0][0]; const all = L.map(n => n[2]).sort((a, b) => a - b), q = all[all.length >> 2]; return q + mod(r - q + 5) - 5; };
  G.forEach((g, i) => {
    const [t, d, m, v] = g[0], A = from.at(t, d), B = to.at(t, d); if (!A?.g || !B?.g) return; const a = A.g, b = B.g, s0 = seat(a.root), o = mod(m - a.root), oct = Math.round((m - s0 - o) / 12); let k = swap?.get(i)?.step ?? a.step[o], up = oct + (swap?.get(i)?.oct ?? 0), bent = 0; if (k % 1) { bent = k % 1 > 0 ? 1 : 0; k = strict ? Math.round(k) : Math.floor(k); if (strict) bent = 0; }
    const r = low + mod((B.low ?? b.root) - low, 12), rr = r > low + reach - 1 ? r - 12 : r, from0 = rr + mod(b.root - rr, 12) > low + reach ? rr : rr, off = q => Math.floor(q / b.n) * 12 + b.rel[mod(q, b.n)];
    let p = from0 + off(Math.round(k)) + 12 * up + bent; while (p < low) p += 12; const root = mod(p - b.root), five = b.has[mod(root + 7)] || b.tone[mod(root + 7)];
    const shape = g.map(n => n[2] - m), full = new Set(g.map(n => mod(n[2]))).size > 2; out.push([t, d, p, v]);
    if (full) { const used = new Set([p]); for (const n of g.slice(1)) { const job = a.jobs[mod(n[2] - a.root)]; let best = null; for (let q = p + 1; q <= p + 28; q++) { const z = mod(q - b.root); if (!b.tone[z] && job !== b.jobs[z] || used.has(q) || !b.has[z] && !b.tone[z]) continue; const c = Math.abs(q - p - (n[2] - m)) * .12 + (COST[job][b.jobs[z]] ?? 1); if (!best || c < best.c) best = { c, q }; } if (best) { used.add(best.q); out.push([n[0], n[1], best.q, n[3]]); } } }
    else for (const x of shape.slice(1)) { const y = x % 12 === 7 || x % 12 === 5 ? (x % 12 === 7 ? five : b.has[mod(root + 5)]) ? x : null : x % 12 === 0 ? x : [x, x - 1, x + 1, x - 2].find(q => b.has[mod(root + q)] || b.tone[mod(root + q)]) ?? null; if (y != null && y > 0) out.push([t, g[shape.indexOf(x)][1], p + y, g[shape.indexOf(x)][3]]); else if (x % 12 === 7 && !shape.some(q => q === 12)) out.push([t, d, p + 12, v]); }
  });
  return out;
}

/** Chords: the same spacing on another chord. Each stretch is set where the hand already is. */
export function carryChords(L, { from, to, lo = 48, hi = 84, last = null } = {}) {
  const G = together(L), out = []; let hand = last;
  const set = (g, a, b, near) => { const base = mod(b.root - a.root + 6) - 6, opts = []; for (let turn = 0; turn < g.length; turn++) for (const oc of [-12, 0, 12]) { const src = g.map(n => n[2]).sort((x, y) => x - y), S = [...src.slice(turn), ...src.slice(0, turn).map(m => m + 12)], used = [], c = { cost: 0 }; for (const m of S) { const job = a.jobs[mod(m - a.root)]; let best = null; for (let q = m + base + oc - 6; q <= m + base + oc + 6; q++) { const z = mod(q - b.root); if (used.includes(q) || used.length && q <= used.at(-1) || !b.has[z] && !b.tone[z]) continue; const y = (COST[job][b.jobs[z]] ?? 1) + (b.tone[z] ? 0 : .35) + (b.rub[z] ? .9 : 0) + Math.abs(q - m - base - oc) * .03 + (used.length && q - used.at(-1) === 1 ? .5 : 0); if (!best || y < best.y) best = { y, q }; } if (!best) { c.cost += 1.2; continue; } used.push(best.q); c.cost += best.y; } if (used.length < Math.min(2, g.length)) continue; const at = near || src.map(m => m + base); c.cost += .05 * used.reduce((s, q) => s + Math.min(...at.map(x => Math.abs(x - q))), 0) + .06 * Math.abs(used.at(-1) - at.at(-1)) + (used[0] < lo ? (lo - used[0]) * .4 : 0) + (used.at(-1) > hi ? (used.at(-1) - hi) * .4 : 0); opts.push({ ...c, used }); } return opts.sort((x, y) => x.cost - y.cost)[0]?.used; };
  const memo = new Map(); for (const g of G) { const A = from.at(g[0][0], g[0][1]), B = to.at(g[0][0], g[0][1]); if (!A?.g || !B?.g) continue; const id = B.t + ':' + g.map(n => n[2]) + ':' + A.g.root + A.g.iv; let u = memo.get(id); if (!u) { u = set(g, A.g, B.g, hand); if (!u) continue; memo.set(id, u); } hand = u; const d = Math.max(...g.map(n => n[1])), v = Math.max(...g.map(n => n[3])); u.forEach((m, k) => out.push([g[Math.min(k, g.length - 1)][0], d, m, g[Math.min(k, g.length - 1)][3] ?? v])); }
  return Object.assign(out, { hand });
}
