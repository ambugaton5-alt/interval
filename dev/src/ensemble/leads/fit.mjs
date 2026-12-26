// Notes for a line somebody once played, over chords they never saw. The rhythm, the shape and the way it repeats itself are the player's. What each note is over the chord is worked out here.
// A figure that came back in their solo comes back in this one, so only the notes that were new to them have to be found.
import { T, mod, scaleFor, guides } from '../theory.mjs'; import { ask, frames, moment } from '../people/taste.mjs';
const KIND = { 5: [0, 7], '': [0, 4, 7], m: [0, 3, 7], 7: [0, 4, 7, 10], m7: [0, 3, 7, 10], maj7: [0, 4, 7, 11], m7b5: [0, 3, 6, 10], sus4: [0, 5, 7], dim: [0, 3, 6, 9], aug: [0, 4, 8], '7b9': [0, 4, 7, 10] };
/** The scale a player has in mind over a chord of each kind, when the key leaves it open. */
const OVER = { 5: [0, 2, 3, 5, 7, 8, 10], '': [0, 2, 4, 5, 7, 9, 11], m: [0, 2, 3, 5, 7, 9, 10], 7: [0, 2, 4, 5, 7, 9, 10], m7: [0, 2, 3, 5, 7, 9, 10], maj7: [0, 2, 4, 6, 7, 9, 11], m7b5: [0, 1, 3, 5, 6, 8, 10], sus4: [0, 2, 4, 5, 7, 9, 10], dim: [0, 2, 3, 5, 6, 8, 9, 11], aug: [0, 2, 4, 6, 8, 9, 11], '7b9': [0, 1, 3, 4, 5, 7, 8, 10] };
export const HOMES = { major: [0, 2, 4, 5, 7, 9, 11], minor: [0, 2, 3, 5, 7, 8, 10], dorian: [0, 2, 3, 5, 7, 9, 10], mixolydian: [0, 2, 4, 5, 7, 9, 10], lydian: [0, 2, 4, 6, 7, 9, 11], phrygian: [0, 1, 3, 5, 7, 8, 10], harmonicMinor: [0, 2, 3, 5, 7, 8, 11], blues: [0, 2, 3, 4, 5, 7, 9, 10] };
const MODE = s => { const x = String(s || '').toLowerCase(); return HOMES[s] || (x.startsWith('maj') ? HOMES.major : x.startsWith('min') ? HOMES.minor : x.startsWith('dor') ? HOMES.dorian : x.startsWith('mix') ? HOMES.mixolydian : x.startsWith('phr') ? HOMES.phrygian : x.startsWith('lyd') ? HOMES.lydian : x.startsWith('blu') ? HOMES.blues : null); };
/** Which step of the scale a distance from the root is: 0 for the root up to 6 for the seventh. */
const STEP = [0, 1, 1, 2, 2, 3, 3, 4, 5, 5, 6, 6];
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));

/** What each note was to the player: a note of the chord ('c'), one of the scale ('s') or one from outside on its way somewhere ('x'), and how much it matters. Worked out once for each solo. */
export function roles(s) {
  if (s.role) return s.role; const mode = MODE(s.key?.[1]), home = s.key?.[0] ?? null, keyset = mode && home != null ? new Set(mode.map(x => mod(x + home))) : null, C = s.chords, out = []; let c = -1;
  const at = t => { while (c + 1 < C.length && C[c + 1][0] <= t) c++; while (c > 0 && C[c][0] > t) c--; return C[Math.max(0, c)]; };
  s.n.forEach((n, i) => {
    const ch = C.length ? at(n.t + clamp(.55 * n.d, .04, .6)) : null, nx = s.n[i + 1], rest = nx ? nx.t - n.t : 9, beat = s.q ? mod(s.q[i], 24) === 0 : Math.abs(n.t - Math.round(n.t)) < .12, w = clamp((rest >= 1.4 ? 1 : rest >= .9 ? .8 : rest >= .45 ? .5 : .3) + (beat ? .15 : 0), 0, 1.1);
    if (!ch || ch[1] == null) { out.push({ k: keyset?.has(mod(n.m)) === false ? 'x' : 's', deg: null, rel: null, w, home: home == null ? null : mod(n.m - home) }); return; }
    const rel = mod(n.m - ch[1]), T0 = KIND[ch[2]] || KIND[''], over = OVER[ch[2]] || OVER[''], tone = T0.includes(rel), inside = over.includes(rel) || keyset?.has(mod(n.m)); out.push({ k: tone ? 'c' : inside ? 's' : 'x', deg: STEP[rel], rel, w, home: home == null ? null : mod(n.m - home), c: ch });
  });
  Object.defineProperty(s, 'role', { value: out, configurable: true }); return out;
}

/** The band's harmony as a soloist sees it. `strict`: nobody leaves the scale. `blue`: the flat third, fifth and seventh of the home key belong everywhere, the fifth in passing. */
export class World {
  constructor(score, { strict = false, five = 0, blue = false } = {}) {
    Object.assign(this, { score, strict, five, blue, key: score.chart.key, memo: new Map() }); this.home = this.key.pc; this.scale = new Set(this.key.scale.map(s => s.pc)); this.minor = this.key.scale.some(x => mod(x.pc - this.home) === 3); this.own = this.special();
    const pent = (this.minor ? [0, 3, 5, 7, 10] : [0, 2, 4, 7, 9]).map(x => mod(x + this.home)); this.pent = new Set(pent.every(p => this.scale.has(p)) ? pent : []);
  }
  /** The notes that tell this mode from plain major or minor: the B in D dorian. They are why somebody practices it. */
  special() { const R = this.key.scale.map(x => mod(x.pc - this.home)), base = R.includes(3) ? HOMES.minor : HOMES.major; return new Set(R.filter(x => !base.includes(x)).map(x => mod(x + this.home))); }
  at(t) {
    const c = this.score.tl.at(clamp(Math.round(t), 0, this.score.len - 1)).c; let x = this.memo.get(c); if (x) return x; const tones = new Set(c.nc ? [] : c.tones.filter(p => !/9|11|13/.test(p.deg)).map(p => p.pc)), color = new Set(c.nc ? [] : c.tones.filter(p => /9|11|13/.test(p.deg)).map(p => p.pc)), sc = this.strict || c.nc ? this.scale : new Set([...scaleFor(c, this.key).map(s => s.pc), ...tones, ...color, ...(this.blue ? [3, 6, 10].map(x => mod(this.home + x)) : [])]);
    // A note a half step above one of the chord's own notes fights it when it is held.
    const rub = new Set([...sc].filter(p => !tones.has(p) && !color.has(p) && tones.has(mod(p - 1)) && !(c.kind === 'dom' && c.tones.some(q => q.pc === p)))); if (this.blue && !this.strict) rub.add(mod(this.home + 6)); x = { c, root: c.nc ? this.home : c.root, tones, color, sc, rub, guide: new Set(c.nc ? [] : guides(c).map(d => c.tones.find(q => q.deg === d)?.pc)) }; this.memo.set(c, x); return x;
  }
}

/** What it costs that a note which was `o` to its player becomes the note m here. */
function being(o, m, u, W, how) {
  const pc = mod(m), tone = u.tones.has(pc), inside = u.sc.has(pc), rel = mod(m - u.root), w = o.w; if (W.strict && !W.scale.has(pc)) return 99; let c;
  if (o.k === 'c') c = tone ? o.deg === STEP[rel] ? 0 : .28 : u.color.has(pc) ? .6 : inside ? .85 : 2.7; else if (o.k === 's') c = tone ? o.deg == null ? .3 : .95 : inside ? o.deg === STEP[rel] || u.color.has(pc) ? 0 : .14 : 2.3; else c = tone ? 1.5 : inside ? 1 : w > .62 ? 1.6 : 0;
  if (how.key && o.home != null && inside) { const same = o.home === mod(m - W.home), step = STEP[o.home] === STEP[mod(m - W.home)]; if (same || step) c = Math.min(c, (same ? .06 : .14) + (o.k === 'c' && !tone ? .22 : o.k === 's' && tone ? .4 : 0)); }
  if (w > .7 && u.rub.has(pc)) c += .7 * w; if (inside && W.own.has(pc) && !u.rub.has(pc)) c -= .1; if (how.five && W.pent.size) c += W.pent.has(pc) ? 0 : how.five; return c * w * 1.5;
}
/** What it costs to move by d where the player moved by e. `lead`: the note before was from outside, on its way here by a half step, and that is what made it sound right. */
function moving(d, e, lead = false) { if (lead && Math.abs(e) === 1 && d !== e) return .8 + .3 * Math.abs(d - e); if (e === 0) return d === 0 ? 0 : 1.6 + Math.abs(d) * .1; if (d === 0) return 1.3; const s = Math.sign(d) !== Math.sign(e) ? 1.15 + .12 * Math.abs(d) : 0, a = Math.abs(d), b = Math.abs(e); if (s) return s + .1 * b; if (a <= 2 && b <= 2) return .07 * Math.abs(a - b); return Math.min(2.4, Math.abs(a - b) * (b >= 7 ? .16 : .26)) + (a > 9 && b < 6 ? .8 : 0); }

/**
 * Lay a stretch down. `S`: the solo. `st`: [first bar, last bar, first note, last note, landing]: a landing is one note more, on the downbeat after it. `W`: the world it goes into. `at(beat)`: where a beat of theirs falls here, in ticks.
 * o: { lift: how far their notes are moved to begin with, lo, hi, near: the last note played, r, key: whether they thought in the key more than in the chords,
 *      own: from 0, their notes moved over, to 1, notes of its own on their rhythm, ear: { taste, ground, from, center, tag }, what soloists choose, for `own`,
 *      apart: the longer it goes the same way as theirs, the more the next same step costs. For solos people would recognize }
 */
export function fit(S, st, W, at, o) { const g = fitting(S, st, W, at, o); let r = g.next(); while (!r.done) r = g.next(); return r.value; }
export function* fitting(S, st, W, at, o) {
  const [, , i0, z0, land = 0] = st, k0 = z0 + land, R = roles(S), N = S.n, L = k0 - i0, { lo, hi, lift, own = 0, r, wide = own ? 14 : 20, ear = null, apart = false } = o, U = [], X = []; for (let i = i0; i < k0; i++) { const n = N[i], t = at(n.t); if (!Number.isFinite(t)) return null; U.push(W.at(t + clamp(.55 * n.d, .04, .6) * T)); X.push(t); }
  const link = (A, j) => { const f = A[i0 + j]; return f >= i0 ? f - i0 : -1; }, kept = U.map((_, j) => link(S.from, j)), twins = U.map((_, j) => link(S.twin, j)), free = own && ear, noise = own ? U.map(() => Float32Array.from({ length: 128 }, () => -Math.log(-Math.log(r() * .98 + .01)) * .32 * own)) : null, held = 1 - .62 * own, near = 1 - .6 * own;
  const Q = free ? X.map((t, j) => [t / T - ear.from, Math.max(.05, N[i0 + j].d * (o.time || 1)), 60]) : null, F = free ? frames(Q, { ground: ear.ground, meter: ear.meter, center: ear.center, mode: W.key.mode, key: W.home, tag: ear.tag }) : null, buf = [], sc = new Float64Array(32); let B = [{ c: 0, m: [], q: 0 }];
  for (let j = 0; j < L; j++) {
    if (j % (free ? 6 : 12) === 5) yield; const n = N[i0 + j], g = R[i0 + j], u = U[j], e = j ? n.m - N[i0 + j - 1].m : 0, f = kept[j], fp = j && f > 0 && kept[j - 1] === f - 1, base = n.m + lift, H = [];
    for (const b of B) {
      const p = b.m[j - 1], twin = twins[j] >= 0 ? b.m[twins[j]] : null, like = fp ? b.m[f] - b.m[f - 1] : null, goal = twin ?? (j ? p + (like ?? e) : base), reach = twin != null ? 2 : j ? Math.max(3, Math.min(6, Math.abs(e))) : 6, a = Math.max(lo, goal - reach), z = Math.min(hi, goal + reach); let top = -1e9, c0 = null;
      if (free && twin == null) { // how likely each note is, and how sure anybody can be here. People are about as surprising as the moment allows: always the likeliest note is a bore
        for (let x = 0; x < j; x++) Q[x][2] = b.m[x]; c0 = moment(Q, j, F); if (c0.g) { for (let m = a; m <= z; m++) { const v = sc[m - a] = ear.taste.score(ask(c0, m, buf)); if (v > top) top = v; } let Z = 0, H0 = 0; for (let m = a; m <= z; m++) Z += Math.exp(sc[m - a] - top); const lz = Math.log(Z); for (let m = a; m <= z; m++) { const nl = top - sc[m - a] + lz; H0 += nl * Math.exp(-nl); sc[m - a] = nl; } top = H0; } else c0 = null; }
      for (let m = a; m <= z; m++) {
        let c = being(g, m, u, W, o); if (c > 50) continue; const d = j ? m - p : 0;
        if (twin != null) c += m === twin ? 0 : 1.2 + .1 * Math.min(6, Math.abs(m - twin)); else if (like != null) c = c * near + moving(d, like) * .9; else { c *= g.k === 'x' ? 1 - .15 * own : g.k === 's' ? 1 - .35 * own : near; if (j) { const out = !u.sc.has(mod(p)) && R[i0 + j - 1].k === 'x'; c += moving(d, e, out) * (out ? 1 : Math.abs(e) >= 5 ? 1 - .3 * own : held); } }
        if (c0) { const more = sc[m - a] - top; c += (more > 0 ? more : -more * .7) * .34 * own; } if (noise && twin == null && like == null) c -= noise[j][m] * (.5 + .5 * g.w);
        c += Math.abs(m - base) * (j ? .035 * held : .05); if (!j && o.near != null) c += Math.max(0, Math.abs(m - o.near) - 7) * .12; let q = 0; if (apart && j && d === e) { q = b.q + follow(e); if (q > 2 && twin == null) c += (q - 2) * .5; } H.push({ c: b.c + c, b, m, q });
      }
    }
    if (!H.length) return null; H.sort((a, b) => a.c - b.c); const seen = new Set(), next = []; for (const h of H) { const k = h.m + ':' + (h.b.m[j - 1] ?? 0) + ':' + (j > 6 ? h.b.m[j - 6] : 0); if (seen.has(k)) continue; seen.add(k); next.push({ c: h.c, m: [...h.b.m, h.m], q: h.q }); if (next.length >= wide) break; } B = next;
  }
  const best = B[0]; return { m: best.m, c: best.c / Math.sqrt(L + 4) / 1.6, per: best.c / L, t: X, u: U, i0, L };
}
/** How much one more step in their direction gives them away: a leap a lot, a step up the scale half as much, the same note again nothing. */
const follow = e => !e ? 0 : Math.abs(e) > 2 ? 1 : .5;
/** The longest stretch in which every step is theirs, counted that way. Above four, somebody might know the tune. */
export function quoted(S, g) { let q = 0, most = 0; for (let j = 1; j < g.L; j++) { const e = S.n[g.i0 + j].m - S.n[g.i0 + j - 1].m; q = g.m[j] - g.m[j - 1] === e ? q + follow(e) : 0; most = Math.max(most, q); } return most; }
/** How far to move a solo so that its home, or its chords, lie on ours: the few best of twelve, by how many of its weighty notes then belong. */
export function lifts(S, st, W, at, { key = false } = {}) {
  const [, , i0, z0, land = 0] = st, k0 = z0 + land, R = roles(S), V = new Float32Array(12); for (let i = i0; i < k0; i++) { const n = S.n[i], g = R[i], u = W.at(at(n.t) + clamp(.55 * n.d, .04, .6) * T), w = g.w; for (let k = 0; k < 12; k++) { const pc = mod(n.m + k), rel = mod(pc - u.root); V[k] += w * (g.k === 'x' ? 0 : g.deg != null && STEP[rel] === g.deg && u.sc.has(pc) ? g.k === 'c' && !u.tones.has(pc) ? .5 : 1 : u.tones.has(pc) ? .55 : u.sc.has(pc) ? .3 : -.7); if (key && g.home != null) V[k] += w * (mod(pc - W.home) === g.home ? .5 : 0); } }
  return [...V].map((v, k) => [v, k]).sort((a, b) => b[0] - a[0]).slice(0, 3).map(x => x[1]);
}
