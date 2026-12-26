// What people said next. When you have played something, the partner looks for the phrase most like it in a thousand real solos, and hears how that player went on from there.
// It answers in that spirit: their rhythm and their shape, with notes for the chords you are both on now.
import { T, mod } from '../theory.mjs'; import { counts, HEARD } from './pick.mjs'; import { World, fit, lifts, roles } from './fit.mjs';
const clamp = (x, a, b) => Math.max(a, Math.min(b, x)), log2 = Math.log2, FIRST = 8;
/** Every phrase of the solos this style listens to: its first eight notes, how long it is, and where the next one starts. A few solos at a time; done once and kept in the book. */
export function* overhearing(book, way) {
  const w = HEARD[way] ? way : 'rock', kept = book.talk ||= {}; if (kept[w]) return kept[w]; const L = []; let n = 0; for (const s of book.solos) { const k = counts(w, s); if (k < .4 || !s.cut) continue; const N = s.n, C = s.cut; n += N.length; if (n > 1500) { n = 0; yield; }
    for (let i = 0; i + 1 < C.length; i++) { const a = C[i], z = C[i + 1]; if (z - a < 3 || N[z].t - N[z - 1].t - N[z - 1].d > 7 || s.where) continue; const on = new Float32Array(FIRST), iv = new Float32Array(FIRST); for (let j = 0; j < FIRST && a + j < z; j++) { on[j] = N[a + j].t - N[a].t; iv[j] = j ? N[a + j].m - N[a + j - 1].m : 0; } L.push({ s, i, a, z, n: z - a, len: N[z - 1].t - N[a].t, on, iv, w: k }); } }
  return kept[w] = L;
}
/** How unlike two phrases are: how many notes, how long, when they come and which way they go. */
function unlike(p, q) { let d = Math.abs(log2(p.n / q.n)) + .8 * Math.abs(log2((p.len + .5) / (q.len + .5))); const m = Math.min(p.n, q.n, FIRST); let r = 0, c = 0; for (let j = 1; j < m; j++) { r += Math.min(1, Math.abs(p.on[j] - q.on[j])); const x = p.iv[j], y = q.iv[j]; c += (Math.sign(x) !== Math.sign(y) ? .5 : 0) + Math.min(.5, Math.abs(x - y) / 10); } return d + 1.5 * r / (m - 1) + c / (m - 1); }
/** The last thing you said: from your last breath on, or your last eight notes. */
export function lastSaid(call, bpm) { let a = call.length - 1; while (a > 0 && call.length - a < 14) { const gap = (call[a].t - call[a - 1].t - call[a - 1].d) / T; if (gap * 60 / bpm > .34 && gap > .4 && call.length - a >= 3) break; a--; } return call.slice(a); }
/**
 * Up to `most` answers for a call. win: { start, end } in ticks. Gives [{ notes: [{ t, d, m, a }], cost, how, of }].
 * It may take several of that player's next phrases, as long as there is room: a turn of four bars isn't filled by one lick.
 */
export function answers(L, call, win, { score, strict = false, range, r, most = 3, near = null, key = true, fill = .75 }) {
  const Q = lastSaid(call, score.bpm); if (Q.length < 3 || !L?.length) return []; const q = { n: Q.length, len: (Q.at(-1).t - Q[0].t) / T, on: Q.slice(0, FIRST).map(n => (n.t - Q[0].t) / T), iv: Q.slice(0, FIRST).map((n, i) => i ? n.m - Q[i - 1].m : 0) }, room = (win.end - win.start) / T, st = score.styleObj, trip = st.grid === 3 || !!score.chart.m.comp, W = new World(score, { strict }), bps = score.bpm / 60, best = [];
  for (const p of L) { if (Math.abs(log2(p.n / q.n)) > .75 || Math.abs(log2(score.bpm / p.s.bpm)) > .75) continue; const d = unlike(p, q) + (1 - p.w) * .6 + r() * .35; if (best.length < most * 3) { best.push([d, p]); best.sort((a, b) => a[0] - b[0]); } else if (d < best.at(-1)[0]) { best[best.length - 1] = [d, p]; best.sort((a, b) => a[0] - b[0]); } }
  const out = [], whose = new Set(); for (const [d, p] of best) {
    if (out.length >= most) break; const { s, i, z } = p; if (whose.has(s.id)) continue; const N = s.n, C = s.cut; let e = i + 1, k = C[e + 1] ?? N.length; const span = x => N[x - 1].t - N[z].t; if (span(k) > room - .4) { k = z; while (k < N.length && N[k].t - N[z].t <= room - 1) k++; if (k - z < 2) continue; } else while (e + 2 <= C.length && span(k) < room * fill - 1.5) { const x = C[e + 2] ?? N.length; if (x <= k || span(x) > room - .6 || N[k].t - N[k - 1].t > 5) break; k = x; e++; } if (k - z < 2) continue;
    // It comes in where it came in then: on the beat, or just as far off it.
    const lay = x => st.swing === 'jazz' && !score.chart.m.comp ? x === 12 ? 16 : x : trip ? { 12: 16, 6: 8, 18: 20, 3: 4, 9: 12, 15: 18, 21: 22 }[x] ?? x : x, one = Math.floor(s.q[z] / 24) * 24, tick = q => Math.floor((q - one) / 24) * T + lay(mod(q - one, 24)) / 24 * T, first = tick(s.q[z]); let beat = Math.ceil((win.start - first) / T) * T; const when = j => Math.round(beat + tick(s.q[z + j])), at = t => beat + (t - one / 24) * T; if (when(k - z - 1) > win.end - T * .4) continue;
    if (k - z > 3 && 4 * bps / Math.max(.1, Math.min(...Array.from({ length: k - z - 4 > 0 ? k - z - 4 : 1 }, (_, j) => N[Math.min(k - 1, z + j + 4)].t - N[z + j].t || 9))) > 15) continue;
    const S = [0, 0, z, k]; roles(s); const mean = N.slice(z, k).reduce((a, n) => a + n.m, 0) / (k - z), want = near ?? (range[0] + range[1]) / 2, ls = lifts(s, S, W, at, { key }).slice(0, 2).map(x => [x - 24, x - 12, x, x + 12].sort((a, b) => Math.abs(mean + a - want) - Math.abs(mean + b - want))[0]); let g0 = null; for (const lift of ls) { const f = fit(s, S, W, at, { lift, lo: range[0], hi: range[1], near, own: 0, r, key, wide: 8 }); if (f && (!g0 || f.per < g0.per)) g0 = f; } if (!g0) continue; whose.add(s.id);
    const notes = g0.m.map((m, j) => { const n = N[z + j]; return { t: when(j), d: Math.max(80, Math.round(n.d * T)), m, a: clamp(.72 * 10 ** ((n.v || 0) * .5 / 20), .35, 1), ...(n.by && n.by > 0 ? { by: n.by } : {}) }; });
    for (let j = 0; j + 1 < notes.length; j++) notes[j].d = Math.min(notes[j].d, Math.max(80, notes[j + 1].t - notes[j].t)); const l = notes.at(-1); l.d = Math.min(Math.max(l.d, T * .8), Math.max(T * .5, win.end - T * .25 - l.t)); out.push({ notes, cost: g0.per, how: 'the way somebody went on after a phrase like yours', of: `${s.id} ${z}`, d });
  } return out;
}
