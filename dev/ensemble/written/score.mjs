// Reads a full-band score somebody else wrote, and works out what it does: where the bars are, who plays, the home note, the scale, and the chord under every beat.
import fs from 'node:fs'; import { midi } from '../midi-read.mjs'; import { MODES, mod } from '../../src/ensemble/theory.mjs';
export const HOMES = ['major', 'dorian', 'phrygian', 'lydian', 'mixolydian', 'minor', 'harmonicMinor'];
const med = a => { const b = [...a].sort((x, y) => x - y); return b.length ? b[b.length >> 1] : 0; }, sum = a => a.reduce((p, q) => p + q, 0) || 1e-9;

/** Notes entered by hand sit on an exact grid, but the file's tempo is a hair off, so the grid drifts. This follows it: how far off the notes around here are, `g` to the beat. */
export function drift(times, g, wide = 8) {
  const V = [...times].sort((a, b) => a - b), last = V.at(-1), P = []; let lo = 0;
  for (let c = 0; c <= last + 4; c += 4) { let x = 0, y = 0; while (V[lo] < c - wide) lo++; for (let i = lo; i < V.length && V[i] < c + wide; i++) { const a = 2 * Math.PI * g * V[i]; x += Math.cos(a); y += Math.sin(a); } const p = P.at(-1); let f = Math.atan2(y, x) / (2 * Math.PI * g); if (p) { while (f - p > .5 / g) f -= 1 / g; while (f - p < -.5 / g) f += 1 / g; if (Math.hypot(x, y) < 6) f = p; } P.push(f); }
  return v => { const i = Math.max(0, Math.min(P.length - 1, Math.floor(v / 4))), u = Math.max(0, Math.min(1, v / 4 - i)); return P[i] * (1 - u) + (P[i + 1] ?? P[i]) * u; };
}
/** Beats somebody tapped along to the recording: [[second, place in the bar]]. */
const tapped = f => fs.readFileSync(f, 'utf8').trim().split('\n').slice(1).map(l => l.split(';').map(Number));
function along(B) { const t = B.map(b => b[0]), even = t.map((_, i) => { const a = Math.max(0, i - 3), z = Math.min(t.length - 1, i + 3), n = z - a + 1, mx = (a + z) / 2, my = sum(t.slice(a, z + 1)) / n; let xy = 0, xx = 0; for (let k = a; k <= z; k++) { xy += (k - mx) * (t[k] - my); xx += (k - mx) ** 2; } return my + xy / xx * (i - mx); }); // taps are a few milliseconds off, so each is read together with its neighbors
  return s => { if (s <= even[0]) return (s - even[0]) / (even[1] - even[0]); let a = 0, z = even.length - 1; if (s >= even[z]) return z + (s - even[z]) / (even[z] - even[z - 1]); while (a < z - 1) { const k = (a + z) >> 1; if (even[k] <= s) a = k; else z = k; } return a + (s - even[a]) / (even[z] - even[a]); }; }
/**
 * Taps are up to a fifth of a beat off for bars at a time, on a fast tune more than that is between two notes. The players know better: this follows the drummer and the bassist, a beat at a time, and gives how late the taps are around any place.
 * hits: [[beat by the taps, weight]]
 */
export function together(hits, { reach = .26, wide = .035, loose = .016 } = {}) {
  const H = hits.filter(h => h[0] > -1).sort((a, b) => a[0] - b[0]), end = Math.ceil(H.at(-1)?.[0] ?? 0) + 1, N = Math.round(reach / .01), D = 2 * N + 1, V = [], from = []; let i0 = 0, last = Float64Array.from({ length: D }, (_, q) => -.5 * ((q - N) * .01 / .2) ** 2);
  for (let k = 0; k <= end; k++) {
    while (i0 < H.length && H[i0][0] < k - reach - .15) i0++; const here = new Float64Array(D); for (let i = i0; i < H.length && H[i][0] < k + reach + .15; i++) { const e = H[i][0] - k; for (let q = 0; q < D; q++) { const u = (e - (q - N) * .01) / wide; if (u > -3.5 && u < 3.5) here[q] += H[i][1] * Math.exp(-.5 * u * u); } }
    const now = new Float64Array(D), back = new Int16Array(D); for (let q = 0; q < D; q++) { let best = -1e9, w = q; for (let p = Math.max(0, q - 6); p <= Math.min(D - 1, q + 6); p++) { const c = last[p] - .5 * ((q - p) * .01 / loose) ** 2; if (c > best) { best = c; w = p; } } now[q] = best + Math.min(2.5, here[q]) - .004 * Math.abs(q - N) * .1; back[q] = w; } from.push(back); last = now; V.push(0); }
  let q = 0; for (let j = 0; j < D; j++) if (last[j] > last[q]) q = j; for (let k = end; k >= 0; k--) { V[k] = (q - N) * .01; q = from[k][q]; } const P = V.map((_, k) => { let s = 0, n = 0; for (let j = Math.max(0, k - 2); j <= Math.min(end, k + 2); j++) { s += V[j]; n++; } return s / n; });
  return v => { const c = Math.max(0, Math.min(end, v)), a = Math.floor(c), u = c - a; return P[a] * (1 - u) + (P[a + 1] ?? P[a]) * u; };
}
/**
 * Where the tempo of a file moves faster than `drift` can follow, the grid slips to the next triplet or sixteenth and stays there. The taps give it away: from there on they all fall beside the beat.
 * But whoever tapped can lose the beat too, and then the players go on as they were. So a slip only counts when the band plays there what it plays everywhere else, once it is put right.
 * tap: every tapped beat, by the grid. hits: [[place, who]], everybody who marks the beat. Gives how far the grid has slipped around any place, in whole steps of 1/g.
 */
export function slips(tap, g, hits = []) {
  const n = tap.length, mean = (L, by) => { let x = 0, y = 0; for (const v of L) { const a = 2 * Math.PI * by * v; x += Math.cos(a); y += Math.sin(a); } return Math.atan2(y, x) / (2 * Math.PI * by); }, P = tap.map((_, i) => mean(tap.slice(Math.max(0, i - 8), i + 9), 1)), fine = mean(tap, g); // how far taps fall from the nearest step, wherever the grid has gone
  const S = P.map(p => mod(Math.round((p - fine) * g), g)), count = Array.from({ length: g }, (_, k) => S.filter(s => s === k).length), home = count.indexOf(Math.max(...count)), K = S.map(s => { const k = mod(s - home, g); return k > g / 2 ? k - g : k; });
  for (let i = 0; i < n;) { let j = i; while (j < n && K[j] === K[i]) j++; if (j - i < 12) for (let q = i; q < j; q++) K[q] = i ? K[i - 1] : K[j] ?? 0; i = j; } // a few loose taps are not a slip
  const runs = []; for (let i = 0; i < n; i++) if (!i || K[i] !== K[i - 1]) runs.push({ k: K[i], a: i, z: i + 1 }); else runs.at(-1).z = i + 1; const rows = (from, to) => { const H = {}; for (const [t, who] of hits) if (t >= from && t < to) (H[who] ||= Array(g).fill(0))[mod(Math.round(t * g), g)]++; return H; }, edge = i => i <= 0 ? -1e9 : i >= n ? 1e9 : (tap[i - 1] + tap[i]) / 2, usual = {};
  for (const r of runs) { r.H = rows(edge(r.a), edge(r.z)); if (!r.k) for (const [w, h] of Object.entries(r.H)) h.forEach((c, i) => (usual[w] ||= Array(g).fill(0))[i] += c); }
  const like = (H, k) => { let s = 0, all = 0; for (const [w, h] of Object.entries(H)) { const u = usual[w]; if (!u) continue; let x = 0, y = 0, z = 0; for (let i = 0; i < g; i++) { const a = h[mod(i + k, g)]; x += a * u[i]; y += a * a; z += u[i] * u[i]; } if (y && z) { const m = h.reduce((a, b) => a + b, 0); s += m * x / Math.sqrt(y * z); all += m; } } return all ? s / all : 0; };
  for (const r of runs) if (r.k && like(r.H, r.k) < like(r.H, 0) + .02) for (let i = r.a; i < r.z; i++) K[i] = 0;
  return Object.assign(v => { let a = 0, z = n - 1; while (a < z) { const k = (a + z + 1) >> 1; if (tap[k] <= v) a = k; else z = k - 1; } return K[a] / g; }, { steps: K });
}
const near = v => { let best = v, e = 1; for (const g of [4, 3, 6]) { const q = Math.round(v * g) / g, d = Math.abs(q - v) * (g === 6 ? 1.5 : 1); if (d < e - 1e-9) { e = d; best = q; } } return best; };

/** Beats and seconds, through every change of tempo in the file. */
function clock(tempo) {
  const L = tempo[0][0] > .001 ? [[0, 120], ...tempo] : tempo, M = []; let s = 0; L.forEach(([b, q], i) => { if (i) s += (b - L[i - 1][0]) * 60 / L[i - 1][1]; M.push({ b, s, q }); });
  const last = (k, v) => { let a = 0, z = M.length - 1; while (a < z) { const i = (a + z + 1) >> 1; if (M[i][k] <= v) a = i; else z = i - 1; } return M[a]; };
  return { sec: b => { const m = last('b', b); return m.s + (b - m.b) * 60 / m.q; }, beat: s => { const m = last('s', s); return m.b + (s - m.s) * m.q / 60; }, bpm: end => { const w = new Map(); M.forEach((m, i) => { const z = Math.min(end, M[i + 1]?.b ?? end); if (z > m.b) w.set(m.q, (w.get(m.q) || 0) + z - m.b); }); return [...w].sort((p, q) => q[1] - p[1])[0]?.[0] ?? M[0].q; } };
}
/** Notes in beats from the first bar line, the bars, and whether the timing is a person's. */
export function timed(file, { beats = null, played = null, hands = null } = {}) {
  const x = midi(fs.readFileSync(file)); if (!x) throw Error(`${file} isn’t a score I can read.`); const C = clock(x.tempo), end = Math.max(...x.notes.map(n => n.t));
  if (hands) for (const n of x.notes) if (n.ch !== 9 && n.w.length) n.h = hands(n, C); // what the pitch wheel did to it, read before anything is moved
  if (!beats) { const sig = x.sig.length ? x.sig : [[0, 4, 4]], bars = []; for (let t = 0; t < end - .01;) { const s = sig.filter(q => q[0] <= t + .01).at(-1) || sig[0], len = s[1] * 4 / s[2]; bars.push([t, len]); t += len; } return { notes: x.notes, bars, bpm: C.bpm(end), played: false }; }
  // Somebody tapped the beats along to the recording. If the file was written on a grid, that grid is better than any tapping; otherwise the taps are the only clock there is.
  const B = tapped(beats), tb = B.map(b => C.beat(b[0])), gap = med(tb.slice(1).map((v, i) => v - tb[i])), k = [1, 2, .5].find(r => Math.abs(gap - r) < .04 * r), up = k === .5 ? 2 : 1, V = x.notes.map(n => n.t * up);
  const tries = [4, 3].map(g => { const f = drift(V, g); return { g, f, e: med(V.map(v => { const q = (v - f(v)) * g; return Math.abs(q - Math.round(q)) / g; })) }; }).sort((a, b) => a.e - b.e)[0], hand = played ?? (!k || tries.e > .03);
  const at = hand ? along(B) : null, grid = v => v * up - tries.f(v * up), who = n => n.ch === 9 ? { 35: 'K', 36: 'K', 38: 'S', 40: 'S', 42: 'H', 44: 'H', 46: 'H', 51: 'H', 59: 'H', 49: 'C', 57: 'C' }[n.m] : n.prog >= 32 && n.prog < 40 ? 'B' : null, slip = hand ? null : slips(tb.map(grid), tries.g, x.notes.map(n => [grid(n.t), who(n)]).filter(q => q[1])), onGrid = v => { const u = grid(v); return u - slip(u); }, where = v => hand ? at(C.sec(v)) : onGrid(v), tap = hand ? B.map((_, i) => i) : tb.map(onGrid), raw = x.notes.map(n => where(n.t));
  // The grid says where the sixteenths are, not which of them is the beat. The taps nearly say it: they can be a few hundredths of a second off, and on a fast tune that is the next sixteenth. So the players decide between the places near the taps.
  const g = hand ? 24 : tries.g, turn = hand ? 0 : Math.atan2(sum(tap.map(v => Math.sin(2 * Math.PI * v))), sum(tap.map(v => Math.cos(2 * Math.PI * v)))) / (2 * Math.PI), fall = Array(g).fill(0);
  x.notes.forEach((n, i) => { const w = n.ch === 9 ? [35, 36, 38, 40, 51, 59, 42].includes(n.m) ? 1.2 : .4 : n.prog >= 32 && n.prog < 40 ? 1.5 : .5; fall[mod(Math.round(mod(raw[i], 1) * g), g)] += w; });
  const soft = hand ? fall.map((_, i) => fall[i] + .7 * (fall[mod(i - 1, g)] + fall[mod(i + 1, g)]) + .3 * (fall[mod(i - 2, g)] + fall[mod(i + 2, g)])) : fall, all = sum(soft), far = q => Math.abs(mod(q / g - turn + .5, 1) - .5);
  const best = Array.from({ length: g }, (_, q) => q).filter(q => far(q) <= .34).map(q => ({ q, s: (soft[q] + (g % 2 ? .45 * soft[mod(q + 2, 3)] : .55 * soft[mod(q + g / 2, g)])) / all - .35 * far(q) })).sort((p, q) => q.s - p.s)[0].q / g, off = best > .5 ? best - 1 : best;
  let ones = tap.map((v, i) => [Math.round(v - (hand ? 0 : off)), B[i][1]]).filter(t => t[1] === 1).map(t => t[0]).filter((v, i, L) => !i || v > L[i - 1]); const len = ones.slice(1).map((v, i) => v - ones[i]), per = +Object.entries(len.reduce((c, l) => (c[l] = (c[l] || 0) + 1, c), {})).sort((p, q) => q[1] - p[1])[0][0];
  { const e = ones.map((v, i) => v - ones[0] - i * per); for (let i = 1; i < e.length; i++) if (Math.abs(e[i] - e[i - 1]) === 1) { let j = i; while (j < e.length && j < i + 12 && e[j] !== e[i - 1]) j++; if (j < e.length && j < i + 12 && e.slice(i, j).every(v => Math.abs(v - e[i - 1]) === 1)) for (let q = i; q < j; q++) { ones[q] += e[i - 1] - e[q]; e[q] = e[i - 1]; } } } // a bar line that is a beat out and comes back was a tap between two beats
  // A snare on every one and three means the bar lines are a beat out. That is asked for every stretch between two odd bars, because one bar with a beat too many is enough to be right in half of a song and wrong in the other half.
  if (per % 4 === 0) {
    const hit = L => x.notes.flatMap((n, i) => { const v = raw[i] - off, r = Math.round(v); return n.ch === 9 && L.includes(n.m) && Math.abs(v - r) <= .1 ? [r] : []; }), SN = hit([38, 40]), KI = hit([35, 36]), runs = []; ones.forEach((v, i) => { if (!i || v - ones[i - 1] !== per) runs.push([i, i + 1]); else runs.at(-1)[1] = i + 1; });
    for (const [q, [a, z]] of runs.entries()) {
      const from = q ? ones[a] : -Infinity, to = z < ones.length ? ones[z] : Infinity, two = L => { const c = [0, 0]; for (const v of L) if (v >= from && v < to) c[mod(v - ones[a], 2)]++; return c; }, S = two(SN), K = two(KI); if (!(S[0] > (runs.length > 1 ? 7 : 30) && S[0] > 4 * S[1] && K[1] > 1.6 * K[0])) continue;
      const after = z < ones.length ? ones[z] - ones[z - 1] - per : 0, before = a ? ones[a] - ones[a - 1] - per : 0, by = Math.abs(after) === 1 ? after : Math.abs(before) === 1 ? -before : -1; for (let k = a; k < z; k++) ones[k] += by; }
  }
  const near1 = Math.min(...raw) - off, z1 = Math.max(...raw) - off; while (ones[0] > near1 + .2) ones.unshift(ones[0] - per); while (ones.at(-1) + per <= z1) ones.push(ones.at(-1) + per); ones.push(ones.at(-1) + per);
  const bars = []; for (let i = 0; i < ones.length - 1; i++) { const l = ones[i + 1] - ones[i], parts = per === 8 || l > 4 && l % 4 === 0 && per === 4 ? l / 4 : 1; for (let q = 0; q < parts; q++) bars.push([ones[i] - ones[0] + q * l / parts, l / parts]); }
  const TIME = [42, 44, 46, 51, 53, 59], late = hand ? together(x.notes.map((n, i) => [raw[i] - off, n.ch === 9 ? [35, 36, 49, 57].includes(n.m) ? 1.2 : TIME.includes(n.m) || [37, 38, 40].includes(n.m) ? 1 : .4 : n.prog >= 32 && n.prog < 40 ? 1.2 : .25])) : null, held = v => v - late(v);
  const notes = x.notes.map((n, i) => { const v = hand ? held(raw[i] - off) : raw[i] - off, z = hand ? held(where(n.t + n.d) - off) : where(n.t + n.d) - off, t = hand ? v : near(v); return { ...n, t: t - ones[0], d: Math.max(.05, z - v), ...(n.r ? { r: Math.max(.05, (hand ? held(where(n.t + n.r) - off) : where(n.t + n.r) - off) - v) } : {}) }; }).filter(n => n.t > -.2);
  return { notes, bars, bpm: hand ? 60 / med(B.slice(1).map((b, i) => b[0] - B[i][0])) : C.bpm(end) * up, played: hand };
}

/** Some songs are written down half as fast as they feel: the backbeat falls between the beats. Counted twice as fast they are an ordinary beat, and somebody who looks for a slow groove doesn't end up with a frantic one. */
export function counted(x) {
  if (x.played || x.bpm > 118) return x; const S = x.notes.filter(n => n.ch === 9 && [38, 40].includes(n.m) && n.v > 60), at = q => S.filter(n => Math.abs(mod(n.t - q + .5, 1) - .5) < .07).length / (S.length || 1); if (S.length < .5 * x.bars.length * 2 || at(.5) < .5 || at(0) > .2) return x;
  return { ...x, bpm: x.bpm * 2, bars: x.bars.flatMap(([t, l]) => [[2 * t, l], [2 * t + l, l]]), notes: x.notes.map(n => ({ ...n, t: 2 * n.t, d: 2 * n.d, ...(n.r ? { r: 2 * n.r } : {}) })) };
}

const KINDS = { 5: [0, 7], '': [0, 4, 7], m: [0, 3, 7], 7: [0, 4, 7, 10], m7: [0, 3, 7, 10], maj7: [0, 4, 7, 11], m7b5: [0, 3, 6, 10], dim: [0, 3, 6], sus4: [0, 5, 7] }, RARE = { dim: .1, sus4: .1, m7b5: .08 };
/** The chord under every half bar, read from the bass and whoever holds notes above it. */
export function harmony(P, B, bars, parts = 2) {
  const out = [], over = (n, a, z) => Math.min(n.t + n.d, z) - Math.max(n.t, a);
  for (const [t, len] of bars) for (let h = 0; h < parts; h++) { const a = t + h * len / parts, z = a + len / parts, w = Array(12).fill(0), lo = Array(12).fill(0); for (const n of P) { const o = over(n, a, z); if (o > .02) w[mod(n.m)] += o; } for (const n of B) { const o = over(n, a, z); if (o > .02) lo[mod(n.m)] += o * (Math.abs(n.t - a) < .05 ? 1.6 : 1); } const W = sum(w), O = sum(lo); if (W < .05) { out.push(null); continue; }
    let best = null; for (let r = 0; r < 12; r++) for (const [kind, S] of Object.entries(KINDS)) { const s = sum(S.map(o => w[mod(r + o)])) / W - .045 * S.length + .55 * lo[r] / O - (RARE[kind] || 0); if (!best || s > best.s) best = { s, r, kind }; } out.push([best.r, best.kind]); }
  return out;
}
/** The home note and the scale, from every note played and from what the bass rests on. */
export function homeOf(P, B) {
  const all = Array(12).fill(0), low = Array(12).fill(0); for (const n of P) all[mod(n.m)] += Math.min(n.d, 2); for (const n of B) low[mod(n.m)] += Math.min(n.d, 2); const A = sum(all), L = sum(low);
  return HOMES.flatMap(mode => Array.from({ length: 12 }, (_, r) => ({ mode, home: r, s: sum(MODES[mode].map(o => all[mod(r + o)])) / A + .9 * low[r] / L + .25 * low[mod(r + 7)] / L }))).sort((p, q) => q.s - p.s)[0];
}
/** cast: { player: [channel, …] }, channels counted from 0. Drums are always channel 9. `home` and `mode` can be given where a person knows better. */
export function cardOf(file, { cast, skip = [], beats = null, played = null, home = null, mode = null, ...about }) {
  const x = timed(file, { beats, played }), P = x.notes.filter(n => n.ch !== 9 && !skip.includes(n.ch)), B = cast.bass ? P.filter(n => cast.bass.includes(n.ch)) : P.filter(n => n.prog >= 32 && n.prog < 40), h = homeOf(P, B);
  const notes = Object.entries({ drums: [9], ...cast }).flatMap(([who, chs]) => x.notes.filter(n => chs.includes(n.ch)).map(n => [who, n.t, n.d, n.m, n.v / 127])).sort((p, q) => p[1] - q[1]);
  return { ...about, bpm: x.bpm, home: home ?? h.home, mode: mode ?? h.mode, bars: x.bars, chords: harmony(P, B, x.bars), notes, played: x.played };
}
