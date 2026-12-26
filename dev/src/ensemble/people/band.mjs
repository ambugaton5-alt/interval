// One section for the whole band, from one scene. The scene says who strikes when, how long and how hard: people worked that out together, and it stays together.
// The notes are the band's own, over your chords. `own` is how far it goes: 0 keeps the musicians' lines and moves them onto your chords, 1 writes new ones.
import { mod, rng } from '../theory.mjs'; import { under, standing, carry, carryStacked, carryRiff, carryChords, together, stack } from './fit.mjs'; import { writing, hear, scheme } from './compose.mjs'; import { steps, tagOf } from './taste.mjs'; import { traits } from './judge.mjs'; import { ABOUT } from '../modes.mjs';
const U = 96, beat = p => p.n.map(([t, d, m, v]) => [t / U, d / U, m, v / 100]), med = a => { const b = [...a].sort((x, y) => x - y); return b[b.length >> 1]; }, r12 = t => Math.round(t * 12);
export const GUITAR = ['heavy', 'clean', 'acoustic'], LOW = { gtr: 40, bass: 28 };
const isGuitar = p => GUITAR.includes(p.fam), KEYED = ['keys', 'organ', 'mallet'], LINE = ['line', 'arp'];

// ─── a scene laid over your bars ─────────────────────────────────────────────
/** Which bar of the scene each of your bars comes from: played round, and lined up at the end so that what leads somewhere still does. */
const fromBar = (M, n) => b => n <= M ? (n === M || n * 2 === M ? b : M - n + b) : n - b <= M && n % M ? M - (n - b) : b % M;
/** The same scene over n bars, with its chords laid out the same way. */
export function stretch(scene, n) {
  if (n === scene.n && scene.parts.every(p => !p.of || p.of.n === n)) return scene; const m = scene.m, from = fromBar(scene.n, n), bars = Array.from({ length: n }, (_, b) => [from(b) * m, b * m]);
  const lay = L => bars.flatMap(([a, z]) => L.filter(x => x[0] >= a - .06 && x[0] < a + m - .06).map(x => [x[0] - a + z, ...x.slice(1)])).sort((p, q) => p[0] - q[0] || p[2] - q[2]);
  const chords = L => { const out = []; for (const [a, z] of bars) { let cur = L[0]; for (const c of L) if (c[0] <= a + .01) cur = c; for (const h of [[0, cur[1], cur[2]], ...L.filter(c => c[0] > a + .01 && c[0] < a + m - .01).map(c => [c[0] - a, c[1], c[2]])]) { const p = out.at(-1); if (!p || p[1] !== h[1] || p[2] !== h[2]) out.push([z + h[0], h[1], h[2]]); } } return out; };
  return { ...scene, n, chords: chords(scene.chords), anchor: chords(scene.anchor), parts: scene.parts.map(p => ({ ...p, ...(p.of ? { of: stretch({ ...p.of, parts: [] }, n) } : {}), n: lay(beat(p)).map(([t, d, mm, v]) => [Math.round(t * U), Math.round(d * U), mm, Math.round(v * 100)]) })) };
}
/** A chord that would ring on over the next one is struck again when that one arrives. */
const struck = (L, to) => L.flatMap(n => { const out = []; let [t, d, m, v] = n; for (const c of to.list) if (c.t > t + .7 && t + d > c.t + .7) { out.push([t, c.t - t, m, v]); d = t + d - c.t; t = c.t; v *= .96; } out.push([t, d, m, v]); return out; });
/** Which note names a strike. Two notes a fourth apart are a fifth upside down, so there it is the upper one. */
const named = g => { const iv = new Set(g.map(n => mod(n[2] - g[0][2]))); return iv.size === 2 && iv.has(5) ? g.findIndex(n => mod(n[2] - g[0][2]) === 5) : 0; };
/** Where a part's root lies, for each root the scene stands on. */
function seatOf(L, ground) { const h = new Map(); for (const g of together(L)) { const A = ground.at(g[0][0], g[0][1])?.g, m = g[named(g)][2]; if (!A || mod(m - A.root)) continue; const x = h.get(A.root) || {}; x[m] = (x[m] || 0) + 1 + g[0][1]; h.set(A.root, x); } const all = L.map(n => n[2]).sort((a, b) => a - b), q = all[all.length >> 2]; return r => h.has(r) ? +Object.entries(h.get(r)).sort((a, b) => b[1] - a[1] || a[0] - b[0])[0][0] : q + mod(r - q + 5) - 5; }

// ─── choosing ────────────────────────────────────────────────────────────────
/**
 * Of everything that was written, the one to play. The judge says how much each sounds like a person's phrase, and phrases are drawn in that proportion:
 * always taking its favorite would play the same kind of phrase for ever. What you are practicing counts too: a phrase that says which scale this is goes ahead.
 */
export function* choosing(W, { ground, key, taste, judge = null, o = {}, want = 1, kinds = [3, 9], home = false, seed = 1, free = null }) {
  if (!W.length) return null; const S = []; for (const [i, w] of W.entries()) {
    if (i && i % 5 === 0) yield; const h = hear(w.L, { ground, key }), z = w.L.at(-1), g = ground.at(z[0], z[1])?.g, wide = w.L.reduce((a, n, i) => a + (i && Math.abs(n[2] - w.L[i - 1][2]) > 7 ? .9 : 0), 0) / Math.sqrt(w.L.length);
    S.push({ ...w, h, s: (judge ? judge.score(traits(w.L, taste, { ground, key, ...o })) : -Math.abs(w.dull - .9)) + Math.min(.2, h.tells) * 7 * want - h.mute * 1.6 * want - (free == null ? 0 : Math.max(0, h.off - Math.max(.15, free)) * 5) - Math.max(0, kinds[0] - h.kinds) * .8 - Math.max(0, h.kinds - kinds[1]) * .3 - (home && g && !g.tone[mod(z[2] - g.root)] ? .8 : 0) - wide });
  }
  const mx = Math.max(...S.map(x => x.s)), P = S.map(x => Math.exp((x.s - mx) / .7)); let u = rng(seed, 'choose')() * P.reduce((a, b) => a + b, 0); for (let i = 0; i < S.length; i++) if ((u -= P[i]) <= 0) return S[i]; return S.at(-1);
}
/** What was played, moment by moment, and over which chord: for a riff that comes back, and for the same riff in another key or another scale. `new`: the first note over its chord. */
const theme = (L, ground) => new Map(L.map((n, i) => { const g = ground.at(n[0], n[1])?.g; return [r12(n[0]), { m: n[2], g, new: !i || ground.at(L[i - 1][0], L[i - 1][1])?.g !== g }]; }));
/** The note this moment had, over the chord it has now. Over the same chord it stays. In another scale it stays on its step, and over another root the whole figure goes along. A chord that arrives where none did is said by its root (null).
 * @param floor  the lowest root a riff or a bass can stand on, for each chord. A tune has none and moves as little as it can. */
function before(like, t, g, floor = null, lands = false) {
  const w = like?.get(r12(t)); if (!w?.g || !g) return null; const o = mod(w.m - g.root), u = mod(w.m - w.g.root); if (w.g.root === g.root && (g.has[o] || g.tone[o])) return w.m; if (lands && !w.new) return null;
  const root = w.m - u, at = floor ? floor(g) + root - floor(w.g) : root + mod(g.root - w.g.root + 5) - 5, near = g.rel.reduce((a, b) => Math.abs(b - u) < Math.abs(a - u) ? b : a); return at + (g.n === w.g.n && w.g.has[u] ? g.rel[w.g.rel.indexOf(u)] ?? near : near);
}

// ─── the riff ────────────────────────────────────────────────────────────────
/**
 * The riff and everybody who plays it. All the low guitars, and a bass that goes along, are read as one part. That part gets new notes, and each player keeps to it the way they did.
 * Chugs on the open string stay there. What moves is written new.
 */
export function* riffing(scene, to, { taste, judge = null, key, seed, own = 1, low = LOW.gtr, strict = true, want = 1, like = null, tries = 24 }) {
  const P = scene.parts.map((p, i) => ({ i, p, L: struck(beat(p), to) })), G = P.filter(x => isGuitar(x.p) && ['riff', 'bass'].includes(x.p.role)), out = new Map(); if (!G.length) return null; const lead = G.find(x => x.p.role === 'riff'), from = standing(under(lead?.p.of || scene, true), (P.find(x => x.p.role === 'bass' && x.p.fam === 'bass') || lead || G[0]).L);
  // A bass that mostly strikes where the guitars don't has a line of its own, and is written by itself.
  const on = new Set(G.flatMap(x => x.L.map(n => r12(n[0])))), B = P.filter(x => x.p.role === 'bass' && !isGuitar(x.p)).filter(x => { const T = [...new Set(x.L.map(n => r12(n[0])))]; return T.filter(t => on.has(t)).length >= T.length * .5; });
  if (!own) { for (const x of G) out.set(x.i, carryRiff(x.L, { from, to, low, strict })); for (const x of B) out.set(x.i, carryRiff(x.L, { from, to, low: LOW.bass, strict })); return { parts: out }; }
  // Everything struck on the low strings, one event for each moment. A stab outranks a chug, and a move outranks the open string.
  const ev = new Map(); for (const x of [...G, ...B]) { x.seat = seatOf(x.L, from); x.g = together(x.L); for (const g of x.g) { const A = from.at(g[0][0], g[0][1])?.g; if (!A) continue; const up = named(g), s = steps(A, x.seat(A.root), g[up][2]), k = r12(g[0][0]), rank = (isGuitar(x.p) ? 4 : 0) + (g.length > 1 ? 2 : 0) + (s ? 1 : 0), e = ev.get(k); if (!e || rank > e.rank) ev.set(k, { t: g[0][0], d: Math.max(g[0][1], e?.d || 0), v: g[0][3], s, r: A.root, m: g[0][2] + (isGuitar(x.p) ? 0 : 12), rank, high: up && s % A.n === 0 ? s / A.n : null }); } }
  const E = [...ev.values()].sort((a, b) => a.t - b.t); if (!E.length) return null; const LOWEST = Math.min(low, ...E.map(e => e.m)), floorAt = g => low + mod(g.root - low), g0 = to.at(E[0].t, E[0].d)?.g || to.list.find(x => x.g)?.g; if (!g0) return null;
  // Where on the neck it lies is part of the arrangement too: as high above the open string as theirs, and about as wide. In a part made of stabs nobody stands on the root, because the bass says it.
  const stabs = !B.length && E.filter(e => !e.s).length < E.length * .2, f0 = floorAt(g0), F0 = LOWEST + mod(E[0].r - LOWEST), up = E.map(e => e.m - (stabs ? F0 : LOWEST + mod(e.r - LOWEST))).sort((a, b) => a - b), rise = up[up.length >> 1] || 0, bot = up[Math.floor(up.length * .04)] ?? 0, top = up[Math.ceil(up.length * .96) - 1] ?? 12;
  // What stood on the open string stands on it here. What moved in the scene moves here, and nothing else does, so the new riff is as busy as a person's.
  // A riff that never leaves its root says nothing about the scale, and the end of every second bar is where players let one move. A new chord is said by its root, by everybody.
  const M = scene.m, still = E.filter(e => e.s).length < E.length * .1, tail = E.map(e => { const b = Math.floor((e.t + .06) / M); return still && b % 2 === 1 && e.t - b * M >= M - (b % 4 === 3 ? 2 : 1.25); }), lands = (e, i) => { const p = E[i - 1]; return !p || to.at(p.t, p.d)?.g !== to.at(e.t, e.d)?.g; }, center = f0 + (stabs ? rise : 2);
  const R = E.map((e, i) => { const g = to.at(e.t, e.d)?.g; return [e.t, e.d, before(like, e.t, g, floorAt, lands(e, i)) ?? (g && !stabs && e.high ? floorAt(g) + 12 * e.high : g && !stabs && (e.s === 0 && !tail[i] || lands(e, i)) ? floorAt(g) : null), e.v, g && !stabs && !tail[i] ? floorAt(g) : null]; }), links = scheme(E, M, true).map((q, i) => q && tail[i] ? null : q);
  const W = yield* writing(R, { taste, links, ground: to, meter: M, key, lo: stabs ? Math.max(low, f0 + bot - 1) : low, hi: stabs ? f0 + top + 2 : Math.max(f0 + 9, Math.min(low + 22, f0 + top + 2)), reach: stabs ? 7 : 12, tag: 'h', center, floor: f0, seed, strict, heat: .85, tries, first: stabs ? null : g0.root }), best = yield* choosing(W, { ground: to, key, taste, judge, seed, want, kinds: [3, 7], free: E.reduce((q, e) => q + (e.s % 2 === 0 && mod(e.s, 7) < 6 ? 0 : Math.min(2, e.d)), 0) / E.reduce((q, e) => q + Math.min(2, e.d), 0), o: { meter: M, tag: 'h', center, floor: f0 } }); if (!best) return null;
  const at = new Map(best.L.map(n => [r12(n[0]), { m: n[2], s: ev.get(r12(n[0]))?.s ?? 0 }]));
  for (const x of [...G, ...B]) { const L = [], base = isGuitar(x.p) ? low : KEYED.includes(x.p.fam) ? 40 : LOW.bass; for (const g of x.g) {
    const lead0 = named(g), [t, d] = g[0], [, , m, v] = g[lead0], A = from.at(t, d)?.g, H = to.at(t, d)?.g; if (!A || !H) continue; const w = at.get(r12(t)), s = steps(A, x.seat(A.root), m), here = base + mod(H.root - base), lead = w ? steps(H, low + mod(H.root - low), w.m) : 0; let k = w && s % 7 === w.s % 7 ? lead + Math.round((s - w.s) / 7) * 7 : s === 0 ? 0 : w ? lead + s - w.s : s; if (Math.abs(k) > 11) k = k % 7;
    let p = here + 12 * Math.floor(Math.round(k) / H.n) + H.rel[mod(Math.round(k), H.n)]; while (p < base) p += 12; L.push([t, d, p, v]); const root = mod(p - H.root), five = H.has[mod(root + 7)] || H.tone[mod(root + 7)], shape = g.filter((_, i) => i !== lead0).map(n => [n[2] - m, n]), full = new Set(g.map(n => mod(n[2]))).size > 2;
    for (const [iv, n] of shape) { const near = f => [iv, iv - 1, iv + 1].find(z => f[mod(root + z)]) ?? null, q = iv < 0 ? five ? p + iv >= base ? iv : iv + 12 : null : full ? iv === 12 ? 12 : near(H.tone) : mod(iv) === 7 ? five ? iv : null : mod(iv) === 5 ? H.has[mod(root + 5)] ? iv : 12 : mod(iv) === 0 ? iv : near(H.has); if (q && !L.some(y => y[0] === t && y[2] === p + q)) L.push([t, n[1], p + q, n[3]]); }
    if (shape.length && !five && !shape.some(z => z[0] % 12 === 0)) L.push([t, d, p + 12, v]);
  } out.set(x.i, L); }
  return { parts: out, line: best.L, dull: best.dull, s: best.s };
}

// ─── a bass with a line of its own ───────────────────────────────────────────
/** Where they stood on the root, it stands on the root, in the octave they had it. A walking bass only says the root when the chord arrives. */
function* bassing(part, chords, to, { taste, judge = null, key, seed, own = 1, meter, strict = true, tag = 'e', like = null, tries = 16 }) {
  const L = together(struck(beat(part), to)).map(g => g[0]), from = standing(chords, L); // a bass is heard from its own bottom
  if (!own) { const out = carry(L, { from, to, meter, lo: LOW.bass, hi: 53, roots: 3, out: !strict }); out.forEach((n, i) => { const g = to.at(n[0], n[1])?.g, p = out[i - 1]; if (g && (!p || to.at(p[0], p[1])?.g !== g) && mod(n[2] - g.root)) { const r = n[2] - (mod(n[2] - g.root + 6) - 6); n[2] = r < LOW.bass ? r + 12 : r; } }); return { L: out, s: 0 }; } // a new chord is said by its root
  const g0 = to.at(L[0][0], L[0][1])?.g || to.list.find(x => x.g)?.g; if (!g0) return null; const base = r => LOW.bass + mod(r - LOW.bass), seat = seatOf(L, from), walks = tag === 'w';
  const R = L.map((n, i) => { const g = to.at(n[0], n[1])?.g, h = from.at(n[0], n[1])?.g, p = L[i - 1]; if (!g) return [n[0], n[1], null, n[3]]; const lands = !p || to.at(p[0], p[1])?.g !== g, root = h && !walks && mod(n[2] - h.root) === 0; let m = before(like, n[0], g, x => base(x.root), lands); if (m != null) m += m > 52 ? -12 : m < LOW.bass ? 12 : 0; if (m == null && (lands || root)) { m = base(g.root) + (h ? 12 * Math.round((seat(h.root) - base(h.root)) / 12) : 0) + (root ? 12 * Math.round((n[2] - seat(h.root)) / 12) : 0); while (m > 52) m -= 12; while (m < LOW.bass) m += 12; } return [n[0], n[1], m, n[3]]; });
  const said = L.map(n => { const g = from.at(n[0], n[1])?.g; return { t: n[0], m: n[2], r: g?.root, s: g ? steps(g, g.root, n[2]) : n[2] }; }), floor = base(g0.root), W = yield* writing(R, { taste, links: walks ? null : scheme(said, meter, true), ground: to, meter, key, lo: LOW.bass, hi: 50, center: floor + 3, floor, seed, strict, tries, heat: .8, tag }), best = yield* choosing(W, { ground: to, key, taste, judge, seed, want: .15, kinds: [2, 9], o: { meter, center: floor + 3, floor, tag } }); return best;
}

// ─── tunes ───────────────────────────────────────────────────────────────────
/** A tune over the section. The rhythm is one somebody sang or played; the notes are new, or theirs moved onto your chords. */
function* singing(L, from, to, { taste, judge = null, key, seed, own = 1, meter, lo = 55, hi = 81, strict = true, want = 1, bass = null, tag = 'e', like = null, tries = 24 }) {
  const G = together(L), top = G.map(g => g.at(-1)), M = top.map(n => n[2]); if (!own) return carryStacked(L, { from, to, meter, lo, hi });
  const mid = Math.max(lo + 7, Math.min(hi - 6, med(M) + (med(M) > hi - 6 ? -12 : med(M) < lo + 6 ? 12 : 0))), said = top.map(n => { const g = from.at(n[0], n[1])?.g; return { t: n[0], m: n[2], s: g ? steps(g, g.root, n[2]) : n[2] }; });
  const W = yield* writing(top.map(n => [n[0], n[1], before(like, n[0], to.at(n[0], n[1])?.g), n[3]]), { taste, links: scheme(said, meter), ground: to, meter, key, lo: Math.max(lo, mid - 9), hi: Math.min(hi, mid + 9), center: mid, seed, strict, heat: .85, tries, reach: 9, bass, tag }), best = yield* choosing(W, { ground: to, key, taste, judge, seed, want, home: true, o: { meter, center: mid, bass, tag } });
  if (!best) return null; const two = G.filter(g => g.length > 1).length / G.length; return Object.assign(two > .3 ? stack(G, best.L, { from, to, lo, loose: true }) : best.L.slice(), { dull: best.dull, s: best.s, top: best.L });
}
/** A second voice under a tune, a third or so away, always in the harmony of the moment. */
export function under3(L, ground, lo = 50) {
  let last = null; const out = []; for (const [t, d, m, v] of L) { const g = ground.at(t, d)?.g; if (!g) continue; let best = null; for (let q = m - 2; q >= m - 9 && q >= lo; q--) { const o = mod(q - g.root); if (!g.has[o] && !g.tone[o]) continue; const s = -Math.round(steps(g, m, q)), long = d > .6; let c = Math.abs(s - 2) * .35 + (s === 1 ? 1.5 : 0) + (s === 4 ? .1 : 0) + (long && !g.tone[o] ? .7 : 0) + (long && g.rub[o] ? .8 : 0) + (last != null ? Math.max(0, Math.abs(q - last) - 5) * .08 : 0); if (!best || c < best.c) best = { c, q }; } if (best) { out.push([t, d, best.q, v * .94]); last = best.q; } } return out;
}
/** A tune is written the way people sing. An even run of notes is a player's figure, and singers have nothing to teach about those. */
function voiced(L, lead, tastes, judges, m) { const G = together(L), gaps = G.slice(1).map((g, i) => Math.round((g[0][0] - G[i][0][0]) * 12)), most = Math.max(...gaps.map(x => gaps.filter(y => y === x).length)) / gaps.length, per = G.length / Math.max(1, (G.at(-1)[0][0] - G[0][0][0]) / m), who = lead || !tastes.tune || most > .72 && per > 5 || per > 7 ? 'line' : 'tune'; return { taste: tastes[who], judge: judges[who] }; }
/** How much of the time two lines sound together. */
function crowd(a, b) { let both = 0, all = 0; for (const [t, d] of a) { all += d; for (const [u, e] of b) both += Math.max(0, Math.min(t + d, u + e) - Math.max(t, u)); } return all ? both / all : 0; }
/** Two lines with the same rhythm are one tune in harmony. */
function echoes(a, b) { const A = new Set(a.map(n => r12(n[0]))), B = new Set(b.map(n => r12(n[0]))); let k = 0; for (const t of A) if (B.has(t)) k++; return k / Math.min(A.size, B.size) > .72 && Math.min(A.size, B.size) / Math.max(A.size, B.size) > .6; }

// ─── who takes which part ────────────────────────────────────────────────────
/** A figure behind the music: an arpeggio, a pulse on a note or two, something long and held, a pattern that goes round. It isn't a tune, so it can stay when the tune is yours to play. */
export function behind(p, m, n) {
  if (p.role === 'arp') return 'arp'; if (p.role !== 'line') return null; const G = together(beat(p)), kinds = new Set(G.map(g => g.at(-1)[2] % 12)).size, long = G.reduce((a, g) => a + Math.min(4, g[0][1]), 0) / G.length; if (G.length < n) return null; return long >= 1.8 ? 'held' : kinds <= 2 ? 'pulse' : kinds <= 4 && G.length / (m * n) > .9 ? 'round' : null;
}
/**
 * Who in the band takes which part of a scene. Two guitars that play the same riff are a left and a right; chugs under stabs are one guitar's job.
 * @param o { loud: a band with distortion, where a clean guitar needs a channel of its own; leads: 1 for every line, 0 for figures behind the music only }
 */
export function seats(scene, { loud = scene.parts.some(p => p.fam === 'heavy' && p.role === 'riff'), leads = 1 } = {}) {
  const P = scene.parts.filter(p => p.n.length > 1).map(p => { const on = new Set(p.n.map(n => Math.round(n[0] / 8))); return { i: scene.parts.indexOf(p), p, on, poly: p.n.length / on.size, mid: med(p.n.map(n => n[2])) }; }), out = [], taken = new Set(), free = c => !taken.has(c), give = (x, chair, kind) => { out.push({ i: x.i, chair, kind, fam: x.p.fam, prog: x.p.prog }); taken.add(chair); }, shared = (a, b) => { let k = 0; for (const t of a.on) if (b.on.has(t)) k++; return k / Math.min(a.on.size, b.on.size); };
  const drums = P.filter(x => x.p.role === 'drums').sort((a, b) => b.on.size - a.on.size)[0]; if (drums) give(drums, 'drums', 'drums'); const B = P.filter(x => x.p.role === 'bass' && !isGuitar(x.p)).sort((a, b) => (b.p.fam === 'bass') - (a.p.fam === 'bass') || b.on.size - a.on.size); if (B[0]) give(B[0], 'bass', 'bass'); const both = B.slice(1).find(x => KEYED.includes(x.p.fam)); if (both) give(both, 'keys', 'riff'); // a piano that doubles the riff belongs to the riff
  // A guitar that lies well above the riff is playing a tune.
  const R0 = P.filter(x => isGuitar(x.p) && ['riff', 'bass'].includes(x.p.role)), lowest = Math.min(...R0.map(x => x.mid)), R = R0.filter(x => x.mid < lowest + 8).sort((a, b) => b.on.size * (.6 + b.poly) - a.on.size * (.6 + a.poly)); for (const x of R0) if (!R.includes(x)) x.p = { ...x.p, role: 'line' };
  if (R[0]) { give(R[0], 'gtr', 'riff'); for (const x of R.slice(1)) { const s = shared(x, R[0]); if (x.poly < 1.3 && s < .6 && x.mid < 52) out.push({ i: x.i, chair: 'gtr', kind: 'riff', fam: x.p.fam, prog: x.p.prog, under: true }); else if (free('gtrR')) give(x, 'gtrR', 'riff'); else if (s < .5 && free('gtr2') && !loud) give(x, 'gtr2', 'riff'); } }
  const soft = x => loud && x.p.fam !== 'heavy', C = P.filter(x => isGuitar(x.p) && ['comp', 'pad'].includes(x.p.role)).sort((a, b) => b.on.size - a.on.size); for (const x of C) { if (soft(x)) { if (free('gtr3')) give(x, 'gtr3', 'comp'); } else if (free('gtr')) give(x, 'gtr', 'comp'); else if (free('gtrR') && !R.length && shared(x, C[0]) > .7) give(x, 'gtrR', 'comp'); else if (free('gtr2')) give(x, 'gtr2', 'comp'); }
  // Pianos and organs sit in one chair and whatever sustains in the other, all through the song.
  const K = P.filter(x => !isGuitar(x.p) && ['comp', 'pad'].includes(x.p.role)).sort((a, b) => (b.p.role === 'comp') - (a.p.role === 'comp') || b.on.size - a.on.size), later = []; for (const x of K) { const c = KEYED.includes(x.p.fam) ? 'keys' : 'keys2'; if (free(c)) give(x, c, x.p.role); else if (!out.some(o => o.fam === x.p.fam)) later.push(x); } for (const x of later) { const c = ['keys2', 'keys'].find(free); if (c) give(x, c, x.p.role); }
  const L = P.filter(x => LINE.includes(x.p.role) && (leads || behind(x.p, scene.m, scene.n))).sort((a, b) => weigh(b) - weigh(a)); let second = false; for (const x of L) {
    const figure = behind(x.p, scene.m, scene.n); if (KEYED.includes(x.p.fam) && free('keys')) give(x, 'keys', x.p.role); else if (['strings', 'pad'].includes(x.p.fam) && figure && free('keys2')) give(x, 'keys2', x.p.role); else if (figure && soft(x) && isGuitar(x.p) && free('gtr3')) give(x, 'gtr3', x.p.role); else if (free('gtr2')) { give(x, 'gtr2', x.p.role); second = true; } else if (free('gtr3') && second) give(x, 'gtr3', x.p.role); }
  return out;
}
const weigh = x => (x.p.fam === 'heavy' ? 1.4 : isGuitar(x.p) ? 1.2 : ['strings', 'pad'].includes(x.p.fam) ? .7 : 1) * Math.min(1, x.on.size / 12);

// ─── the section ─────────────────────────────────────────────────────────────
/**
 * Gives [player, start, length, pitch, strength] in beats from where the section starts. It works in small steps, and says so by yielding.
 * @param o  { to: the ground, n: bars, key, tastes, judges, seed, own, strict: stay in the scale, tune: a line from another scene to use as the tune, leads, loud, low: the lowest note of the rhythm guitar, like: an earlier section's `theme`, whose notes come back }
 */
export function* sectioning(scene, { to, n, key, tastes, judges = {}, seed = 1, own = 1, strict = true, tune = null, leads = 1, loud, low = LOW.gtr, want = 1, like = null, tries = 1 }) {
  const s = stretch(scene, n), S = seats(s, { leads: tune ? 0 : leads, ...(loud == null ? {} : { loud }) }), home = i => s.parts[i].of || s, from = i => under(home(i), true), fine = i => under(home(i)), out = [], said = {}, add = (who, L) => { for (const [t, d, m, v] of L || []) out.push([who, t, d, m, v]); }, meter = s.m, back = {}; let score = 0;
  const drums = S.find(x => x.chair === 'drums'); if (drums) add('drums', beat(s.parts[drums.i])); const only = { ...s, parts: s.parts.map((p, i) => S.some(x => x.i === i) ? p : { ...p, role: 'left out' }) }, base = { key, seed, own, strict, want };
  const riff = S.some(x => x.kind === 'riff') ? yield* riffing(only, to, { ...base, taste: tastes.riff, judge: judges.riff, low, like: like?.riff, tries: Math.round(24 * tries) }) : null; if (riff) { said.riff = riff.dull; score += riff.s ?? 0; for (const x of S.filter(x => x.kind === 'riff')) add(x.chair, riff.parts.get(x.i)); if (riff.line) back.riff = theme(riff.line, to); }
  const bassSeat = S.find(x => x.chair === 'bass'); let bassLine = riff && bassSeat ? riff.parts.get(bassSeat.i) : null;
  if (!bassLine && bassSeat) { const b = yield* bassing(s.parts[bassSeat.i], from(bassSeat.i), to, { ...base, taste: tastes.bass, judge: judges.bass, meter, tag: tagOf(s, 'bass'), like: like?.bass, tries: Math.round(16 * tries) }); bassLine = b?.L; said.bass = b?.dull; score += (b?.s ?? -3) * .7; if (b) back.bass = theme(b.L, to); } add('bass', bassLine);
  const under0 = t => { let r = null; for (const n of bassLine || []) { if (n[0] > t + .05) break; r = n[2]; } return r; };
  for (const x of S.filter(x => ['comp', 'pad'].includes(x.kind))) { const g = isGuitar({ fam: x.fam }); add(x.chair, carryChords(struck(beat(s.parts[x.i]), to), { from: fine(x.i), to, lo: g ? 47 : 50, hi: g ? 77 : 79 })); } yield;
  const lines = [...(tune ? [{ tune: true, chair: 'gtr2' }] : []), ...S.filter(x => LINE.includes(x.kind) && !(tune && x.chair === 'gtr2'))]; let lead = null; for (const [i, x] of lines.entries()) {
    const L = tune && x.tune ? tune.L : beat(s.parts[x.i]), f = x.tune ? tune.from : from(x.i); if (lead && x.chair === 'gtr3' && echoes(L, lead.src)) { add('gtr3', under3(lead.out, to)); continue; } // the second of two guitars in harmony follows the first
    // Two new tunes at once is one too many, so a second player keeps their figure and moves it onto the chords. So does anybody who is only behind the music.
    const still = !x.tune && ['arp', 'held', 'pulse'].includes(behind(s.parts[x.i], meter, n)) || lead && crowd(L, lead.src) > .3, keysy = x.chair.startsWith('keys');
    const r = yield* singing(L, f, to, { ...base, ...voiced(L, lead, tastes, judges, meter), seed: seed + x.chair.length * 31 + i, own: still ? 0 : own, meter, lo: keysy ? 55 : 52, hi: keysy ? 84 : 83, bass: under0, tag: tagOf(s, 'line'), like: like?.[x.chair], tries: Math.round(24 * tries) }); if (!r) continue; add(x.chair, r); if (r.dull != null) { said[x.chair] = r.dull; score += r.s ?? 0; back[x.chair] = theme(r.top || r, to); } if (!lead && !still) lead = { src: L, out: r.top || r, who: x.chair }; yield;
  }
  return { notes: out.sort((a, b) => a[1] - b[1]), said, score, seats: S, lead: lead?.who || null, tune: lead?.out || null, bass: bassLine, theme: back };
}
export const finish = g => { let r = g.next(); while (!r.done) r = g.next(); return r.value; };
/** The same, all at once. */
export const section = (scene, o) => finish(sectioning(scene, o));

/** How long two players rub a half step against each other, in beats for each beat of music. Real arrangements have some; a lot of it is a mistake. */
export function rubs(notes, len) {
  const L = notes.filter(n => n[0] !== 'drums').sort((a, b) => a[1] - b[1]), one = w => w.replace('R', ''); let r = 0; for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length && L[j][1] < L[i][1] + L[i][2]; j++) { if (one(L[i][0]) === one(L[j][0])) continue; const o = Math.min(L[i][1] + L[i][2], L[j][1] + L[j][2]) - L[j][1], k = mod(L[i][3] - L[j][3]); if (o >= .4 && (k === 1 || k === 11)) r += o; } return r / len;
}
/**
 * A chord that holds the note your scale is known by has to say it: the C♯ of an A chord is what makes E Dorian. Where nobody does, one note of the riff that was moving anyway goes there.
 * A riff that never moves turns there on its way out of the chord, and over a chord that only rings the right-hand guitar adds it on top.
 */
export function spoken(notes, to, key, low = LOW.gtr, point = null, bar = 4) {
  const own = point ? point.slice(0, 1) : (ABOUT[key.mode]?.own || []).map(x => mod(key.pc + x)); if (!own.length) return notes; let out = notes; const near = (m, p, floor) => { const x = m + mod(p - m + 5) - 5; return x < floor ? x + 12 : x; };
  // Over a chord that stays for a long time it is said again every four bars, and every two when the note is the whole point.
  const every = bar * (point ? 2 : 4), spans = to.list.flatMap(c => { const k = Math.max(1, Math.round((c.end - c.t) / every)), w = (c.end - c.t) / k; return Array.from({ length: k }, (_, i) => ({ g: c.g, t: c.t + i * w, end: c.t + (i + 1) * w })); });
  for (const c of spans) {
    const o = c.g ? own.filter(p => c.g.tone[mod(p - c.g.root)]) : []; if (!o.length || out.some(n => !['drums', 'bass'].includes(n[0]) && o.includes(mod(n[3])) && Math.min(n[1] + n[2], c.end) - Math.max(n[1], c.t) > .1)) continue;
    const at = new Map(); for (const n of out) if (n[0] === 'gtr' && n[1] >= c.t - .06 && n[1] < c.end - .06) (at.get(r12(n[1])) || at.set(r12(n[1]), []).get(r12(n[1]))).push(n); const E = [...at.values()];
    if (!E.length) { // nobody riffs here, so it goes into the longest chord somebody holds
      const held = new Map(); for (const n of out) if (['keys', 'keys2', 'gtr3', 'gtr2'].includes(n[0]) && n[1] >= c.t - .06 && n[1] < c.end - .06) { const k = n[0] + r12(n[1]); (held.get(k) || held.set(k, []).get(k)).push(n); } const x = [...held.values()].filter(e => e.length > 1 || e[0][2] >= 1).sort((a, b) => b[0][2] - a[0][2] || a[0][1] - b[0][1])[0]; if (!x) continue;
      const top = Math.max(...x.map(n => n[3])), m = near(top, o[0], 50); out = [...out, [x[0][0], x[0][1], x[0][2], x.length > 1 && m > top + 4 ? m - 12 : m, x[0][4] * .95]]; continue; }
    const free = E.filter(e => e[0][1] > c.t + .2), moves = free.filter(e => mod(e[0][3] - c.g.root)), pick = moves.sort((a, b) => b[0][2] - a[0][2] || b[0][1] - a[0][1])[0] || (E.length > 2 ? free.filter(e => e[0][1] >= c.end - 1.05)[0] : null);
    if (pick) { const t = r12(pick[0][1]), who = {}; for (const n of out) if (r12(n[1]) === t && ['gtr', 'gtrR', 'bass'].includes(n[0])) (who[n[0]] ||= []).push(n); out = out.filter(n => !(who[n[0]] && r12(n[1]) === t));
      for (const [w, L] of Object.entries(who)) { const q = L.reduce((a, b) => b[3] < a[3] ? b : a), m = near(q[3], o[0], w === 'bass' ? LOW.bass : low); out.push([w, q[1], q[2], m, q[4]]); if (L.length > 1 && w !== 'bass') out.push([w, q[1], q[2], m + 12, q[4] * .94]); } continue; }
    const last = E[0], top = last[0][3] + 12 + mod(o[0] - last[0][3]); if (top <= 76) out = [...out, ['gtrR', last[0][1], last[0][2], top, last[0][4] * .86]];
  }
  return out;
}
const FRONT = { bass: 5, gtr: 4, gtrR: 4, gtr2: 3, keys: 2, gtr3: 1.5, keys2: 1 };
/** Nobody holds a half step against somebody else for long. Of the two notes the one outside the chord goes, or the one further back, as long as its player has another note to hold. */
export function eased(notes, to) {
  const L = notes.filter(n => n[0] !== 'drums').sort((a, b) => a[1] - b[1]), gone = new Set(), hand = new Map(), k = n => n[0] + r12(n[1]), fits = n => { const g = to.at(n[1], n[2])?.g; return !!(g && g.tone[mod(n[3] - g.root)]); }; for (const n of L) hand.set(k(n), (hand.get(k(n)) || 0) + 1);
  for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length && L[j][1] < L[i][1] + L[i][2]; j++) { const a = L[i], b = L[j]; if (gone.has(a)) break; if (gone.has(b) || a[0].replace('R', '') === b[0].replace('R', '') || Math.abs(a[3] - b[3]) % 12 !== 1 || Math.min(a[1] + a[2], b[1] + b[2]) - b[1] < .6) continue;
    const A = fits(a), B = fits(b), first = A === B ? FRONT[a[0]] <= FRONT[b[0]] ? a : b : A ? b : a, v = [first, first === a ? b : a].find(n => hand.get(k(n)) > 1 || FRONT[n[0]] < 2 && n === first); if (v) { gone.add(v); hand.set(k(v), hand.get(k(v)) - 1); } }
  return gone.size ? notes.filter(n => !gone.has(n)) : notes;
}
/** Several goes at the same section, and the one the band would keep: phrases most like a person's, and nobody rubbing against anybody for long. */
export function* takes(scene, o, many = 8) {
  let best = null; for (let k = 0; k < many; k++) { const r = yield* sectioning(scene, { ...o, seed: (o.seed || 1) + k * 97 }), rub = rubs(r.notes, o.n * scene.m), s = r.score - Math.max(0, rub - .15) * 6; if (!best || s > best.s) best = { ...r, s, rub, take: k }; yield; } if (best) { best.notes = eased(best.notes, o.to); if (o.own !== 0) best.notes = spoken(best.notes, o.to, o.key, o.low, o.point, scene.m).sort((a, b) => a[1] - b[1]); } return best;
}
export const keep = finish;
