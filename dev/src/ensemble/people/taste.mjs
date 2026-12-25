// What a musician would play next. For every note there are twenty or thirty pitches to choose from, and this says how much each one sounds like
// the choice somebody made in a few hundred real arrangements: what it does in the chord, how the line gets there, and whether it keeps,
// answers or changes what was played in the same place a bar ago. The rhythm is given. The same questions are asked when learning and when playing.
import { mod, MODES } from '../theory.mjs';

const cap = (x, a, b) => x < a ? a : x > b ? b : x, spot = t => { const q = Math.round(t * 4); return Math.abs(t * 4 - q) < .16 ? q % 4 === 0 ? 2 : q % 2 === 0 ? 1 : 0 : 0; };
/** How many steps of the scale lie between two pitches. */
export const steps = (g, a, b) => height(g, b) - height(g, a);
const height = (g, m) => Math.floor((m - g.root) / 12) * g.n + g.step[mod(m - g.root)];
const kind = s => s === 0 ? 0 : Math.abs(s) < 1.6 ? 1 * Math.sign(s) : 2 * Math.sign(s);

/** The company a part keeps, which changes what it plays: a walking bass, a swinging band, a heavy one, or anything else. */
export const tagOf = (s, role) => role === 'bass' && s.walk > .6 && s.swing > .56 ? 'w' : s.parts.some(p => p.fam === 'heavy' && p.role === 'riff') ? 'h' : s.swing > .57 ? 's' : 'e';

// Every question has a block of numbers for its answers. A number means the same thing to everybody who has learned.
const JOBS = 'RTFSnesc', TAGS = 'whse', PAST = [1, 2, 4, 'b', 'a', 't'], WAYS = [...new Set(Object.keys(MODES).map(m => m.slice(0, 4)))], AT = {}, SIZE = (() => { let n = 0; const room = (k, m) => { AT[k] = n; n += m; };
  for (const [k, m] of [['j', 8], ['tj', 32], ['js', 32], ['jl', 24], ['jf', 8], ['je', 8], ['jb', 8], ['rub', 3], ['i', 27], ['ti', 36], ['ig', 36], ['il', 27], ['sm', 5], ['cc', 25], ['back', 2], ['eq', 30], ['er', 30], ['ei', 30], ['new', 30], ['r', 13], ['fl', 4], ['under', 1], ['b', 24], ['go', 7], ['k', 12 * WAYS.length]]) room(k, m); return n; })();
const JOB = Object.fromEntries([...JOBS].map((j, i) => [j, i])), WAY = Object.fromEntries(Object.keys(MODES).map(m => [m, WAYS.indexOf(m.slice(0, 4))]));
/** What an answer says, for whoever wants to read what was learned. */
export function wordOf(code) { const [k, a] = Object.entries(AT).filter(([, a]) => a <= code).sort((p, q) => q[1] - p[1])[0], x = code - a, J = i => JOBS[i], K = [0, 'h', 1, 2, 3, 4, 5, 7, 8]; return { j: () => 'j' + J(x), tj: () => 't' + TAGS[x >> 3] + 'j' + J(x & 7), js: () => 'js' + J(x >> 2) + (x & 3), jl: () => 'jl' + J(Math.floor(x / 3)) + x % 3, jf: () => 'jf' + J(x), je: () => 'je' + J(x), jb: () => 'jb' + J(x), rub: () => 'rub' + x, i: () => 'i' + ['-', '', '+'][x % 3] + K[Math.floor(x / 3)], ti: () => 't' + TAGS[Math.floor(x / 9)] + 'i' + K[x % 9], ig: () => 'ig' + K[x >> 2] + (x & 3), il: () => 'il' + K[Math.floor(x / 3)] + x % 3, sm: () => 'sm' + (x - 2), cc: () => 'cc' + (Math.floor(x / 5) - 2) + (x % 5 - 2), back: () => x ? 'off' : 'back', r: () => 'r' + (x - 6), fl: () => 'fl' + x, under: () => 'under', b: () => 'b' + (x >> 1) + (x & 1 ? 'L' : 's'), go: () => 'go' + (x - 3), k: () => 'k' + WAYS[Math.floor(x / 12)] + x % 12 }[k]?.() ?? k + PAST[Math.floor(x / 5)] + ['x', 0, 1, 2, 3][x % 5]; }

/**
 * Everything about each moment of a rhythm that doesn't depend on which notes are played: the chord, the beat, and which earlier notes stood in the same place.
 * A rhythm is looked at once, however many lines are written over it. L: [start, length, …] in beats.
 */
export function frames(L, { ground, meter = 4, center, bass = null, mode = 'minor', key = 0, floor = null, tag = 'e' }) {
  const G = L.map(n => ground.at(n[0], n[1])?.g), way = WAY[mode] ?? 0, near = (a, b) => Math.abs(a - b) < .07;
  return L.map(([t, d], i) => {
    const g = G[i], nx = L[i + 1], gn = G[i + 1], p = L[i - 1], bar = Math.floor((t + .06) / meter), pos = t - bar * meter, before = p ? t - p[0] : 9, after = nx ? nx[0] - t : 9, old = [];
    // The same place one, two and four bars ago, and one and two beats ago, with the notes just before each, to hear whether the line has been keeping to it. A run of even notes can also turn round every three.
    const keep = (h, j, lag, from) => { const run = []; let a = i - 1, b = j - 1; while (a >= 0 && b >= 0 && run.length < 4 && L[a][0] > from - .07 && (lag == null || near(L[a][0] - L[b][0], lag))) run.push([a--, b--]); old.push({ h: PAST.indexOf(h), j, g: G[j], run }); };
    const past = (h, lag, from) => { const at = t - lag; if (at < -.05) return; let j = i - 1; while (j >= 0 && L[j][0] > at + .07) j--; if (j < 0 || Math.abs(L[j][0] - at) > .07) return; keep(h, j, lag, from); };
    for (const h of [1, 2, 4]) past(h, h * meter, bar * meter); past('b', 2, t - 2.05); past('a', 1, t - 1.05);
    if (i > 3 && [1, 2, 3].every(k => Math.abs(L[i - k + 1][0] - L[i - k][0] - (t - p[0])) < .05)) keep('t', i - 3, null, t - 3.05 * (t - p[0]));
    return { i, t, d, g, G, old, strong: Math.abs(pos) < .08 ? 3 : spot(pos), long: d < .4 ? 0 : d < 1.1 ? 1 : 2, before: before < .3 ? 0 : before < .6 ? 1 : before < 1.1 ? 2 : 3, fresh: !p || G[i - 1] !== g, start: !p || t - (p[0] + p[1]) > .7, end: !nx || nx[0] - (t + d) > .7, center, key, way: AT.k + 12 * way, floor, bass: bass?.(t, d) ?? null, tag: TAGS.indexOf(tag), go: gn && gn !== g && after < 1.1 ? gn.root : null, p1: null, p2: null, k1: null };
  });
}
/** The moment with the line as it stands: what was played last, and what was played where. */
export function moment(L, i, F) {
  const c = F[i], g = c.g, G = c.G; c.p1 = i > 0 ? L[i - 1][2] : null; c.p2 = i > 1 ? L[i - 2][2] : null; c.k1 = c.p1 != null && c.p2 != null && g ? kind(steps(g, c.p2, c.p1)) : null; c.h1 = c.p1 != null && g ? height(g, c.p1) : 0;
  for (const q of c.old) { q.m = L[q.j][2]; q.s = q.g ? steps(q.g, q.g.root, q.m) : null; q.by = q.j > 0 && c.p1 != null ? steps(q.g || g, L[q.j - 1][2], q.m) : null; let run = 0; for (const [a, b] of q.run) { const x = L[a][2], y = L[b][2]; if (x === y || G[a] && G[b] && steps(G[a], G[a].root, x) === steps(G[b], G[b].root, y)) run++; else { run = -1; break; } } q.r = run + 1; if (q.r > 4) q.r = 4; }
  return c;
}
const HOP = a => a === 0 ? 0 : a < .8 ? 1 : a < 1.6 ? 2 : a < 2.6 ? 3 : a < 3.6 ? 4 : a < 4.6 ? 5 : a < 6.6 ? 6 : a < 7.6 ? 7 : 8;
/** The questions about one pitch. Each answer is a number; the ones that were learned have a weight. */
export function ask(c, m, out) {
  let n = 0; const g = c.g, o = mod(m - g.root), j = g.has[o] || g.tone[o] ? JOB[g.jobs[o]] : 7, at = height(g, m), s0 = at - height(g, g.root);
  out[n++] = AT.j + j; out[n++] = AT.tj + c.tag * 8 + j; out[n++] = AT.js + j * 4 + c.strong; out[n++] = AT.jl + j * 3 + c.long; if (c.fresh) out[n++] = AT.jf + j; if (c.end) out[n++] = AT.je + j; if (c.start) out[n++] = AT.jb + j; if (g.rub[o]) out[n++] = AT.rub + c.long;
  if (c.p1 != null) { const st = at - c.h1, k = HOP(Math.abs(st)); out[n++] = AT.i + k * 3 + Math.sign(st) + 1; out[n++] = AT.ti + c.tag * 9 + k; out[n++] = AT.ig + k * 4 + c.before; out[n++] = AT.il + k * 3 + c.long; const s = m - c.p1; if (s && s < 3 && s > -3) out[n++] = AT.sm + s + 2; if (c.k1 != null) out[n++] = AT.cc + (c.k1 + 2) * 5 + kind(st) + 2; if (c.p2 != null) out[n++] = AT.back + (m === c.p2 ? 0 : 1);
    for (const q of c.old) if (q.by != null && Math.abs(st - q.by) < .3) out[n++] = AT.ei + q.h * 5 + q.r; }
  for (const q of c.old) { const same = m === q.m, rel = q.s != null && q.s === s0; if (same) out[n++] = AT.eq + q.h * 5 + q.r; if (rel) out[n++] = AT.er + q.h * 5 + q.r; if (!same && !rel) out[n++] = AT.new + q.h * 5 + q.r; }
  out[n++] = AT.r + cap(Math.round((m - c.center) / 3), -6, 6) + 6; if (c.floor != null) { if (m === c.floor) out[n++] = AT.fl + c.strong; if (m < c.floor) out[n++] = AT.under; }
  if (c.bass != null) out[n++] = AT.b + mod(m - c.bass) * 2 + (c.long ? 1 : 0);
  if (c.go != null) out[n++] = AT.go + cap(mod(c.go - m + 6) - 6, -3, 3) + 3;
  out[n++] = c.way + mod(m - c.key); out.length = n; return out;
}

/** tanh, read from a table: a section asks for it a million times. */
const BEND = Float32Array.from({ length: 1538 }, (_, i) => Math.tanh((i - 768) / 128)), bend = x => { if (x >= 6) return 1; if (x <= -6) return -1; const y = x * 128 + 768, i = y | 0; return BEND[i] + (BEND[i + 1] - BEND[i]) * (y - i); };
/** What somebody learned: a weight for every answer, and a small layer that hears how answers go together. Answers are words here. */
export class Heard {
  constructor({ names, w, e, b, v, h }) { this.id = new Map(names.map((x, i) => [x, i])); this.w = Float32Array.from(w); this.e = Float32Array.from(e); this.b = Float32Array.from(b); this.v = Float32Array.from(v); this.h = h; this.a = new Float64Array(h); }
  score(names) { const { a, h, e, b } = this; let s = 0; a.set(b); for (const x of names) { const i = this.id.get(x); if (i == null) continue; s += this.w[i]; for (let k = 0, p = i * h; k < h; k++, p++) a[k] += e[p]; } for (let k = 0; k < h; k++) s += this.v[k] * Math.tanh(a[k]); return s; }
}
/** The same for the questions above, whose answers are numbers. A player asks a hundred thousand of them for one section, so every answer is where its number says. */
export class Taste {
  constructor({ names, w, e, b, v, h }) { this.w = new Float32Array(SIZE); this.e = new Float32Array(SIZE * h); names.forEach((x, i) => { this.w[x] = w[i]; for (let k = 0; k < h; k++) this.e[x * h + k] = e[i * h + k]; }); this.b = Float32Array.from(b); this.v = Float32Array.from(v); this.h = h; this.a = new Float64Array(h); }
  score(codes) { const { a, h, e, b, w, v } = this; let s = 0; for (let k = 0; k < h; k++) a[k] = b[k]; for (let i = 0; i < codes.length; i++) { const x = codes[i]; s += w[x]; for (let k = 0, p = x * h; k < h; k++, p++) a[k] += e[p]; } for (let k = 0; k < h; k++) s += v[k] * bend(a[k]); return s; }
}
