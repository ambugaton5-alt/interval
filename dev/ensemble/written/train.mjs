// Learns the choices in taste.mjs from the scenes: at every note, which pitch did the musician take out of all the ones within reach?
import { ask, frames, moment, tagOf } from '../../src/ensemble/people/taste.mjs'; import { under, together } from '../../src/ensemble/people/fit.mjs'; import { mod } from '../../src/ensemble/theory.mjs';
const U = 96, med = a => { const b = [...a].sort((x, y) => x - y); return b[b.length >> 1]; };
/** The lines worth learning from: one note at a time, with the ground they stand on. */
export function lines(s, role) {
  const out = [], G = under(s, true), low = s.parts.find(p => p.role === 'bass'), B = low ? low.n.map(([t, d, m]) => [t / U, d / U, m]) : null, bass = B && role !== 'bass' ? t => { let r = null; for (const n of B) { if (n[0] > t + .05) break; r = n[2]; } return r; } : null;
  for (const p of s.parts) { const as = role === 'tune' ? ['voice'] : [role], top = role === 'line' || role === 'tune'; if (!as.includes(p.role) || role === 'riff' && !['heavy', 'clean', 'acoustic'].includes(p.fam) || role === 'bass' && p.fam !== 'bass') continue; const L = together(p.n.map(([t, d, m, v]) => [t / U, d / U, m, v])).map(g => top ? g.at(-1) : g[0]).map(n => n.slice(0, 3)); if (L.length < 8 || new Set(L.map(n => n[2])).size < 2) continue;
    const M = L.map(n => n[2]).sort((a, b) => a - b), roots = L.filter(n => { const g = G.at(n[0], n[1])?.g; return g && mod(n[2] - g.root) === 0; }).map(n => n[2]); out.push({ L, o: { ground: G, meter: s.m, center: M[M.length >> 1], bass, mode: s.key[1], key: s.key[0], floor: top ? null : roots.length ? Math.min(...roots) : null, tag: tagOf(s, top ? 'line' : role) }, lo: M[0] - 3, hi: M.at(-1) + 3 }); }
  return out;
}
/** Every decision as lists of answers, one list for each pitch that could have been played. The one that was is first. */
export function decisions(scenes, role) {
  const names = new Map(), ids = x => { let i = names.get(x); if (i == null) names.set(x, i = names.size); return i; }, data = [], buf = []; for (const s of scenes) for (const { L, o, lo, hi } of lines(s, role)) { const F = frames(L, o); for (let i = 0; i < L.length; i++) { const c = moment(L, i, F); if (!c.g) continue; const pick = m => Uint16Array.from(ask(c, m, buf), ids), C = [pick(L[i][2])]; for (let m = lo; m <= hi; m++) if (m !== L[i][2]) C.push(pick(m)); data.push({ C, from: s.from }); } }
  return { names, data };
}
/** Trains one player's taste. `h`: how many combinations of answers it can hear. */
export const train = (scenes, role, o = {}) => ({ role, ...fit(decisions(scenes, role), { ...o, role }) });
/** Learns to pick the first of each list. { names: what every answer is called, data: [{ C: lists of answers, from }] } */
export function fit({ names, data }, { role = '', h = 24, epochs = 8, lr = .06, hold = null, say = () => {}, decay = 2e-6 } = {}) {
  const N = names.size, test = hold ? data.filter(d => hold(d.from)) : [], learn = hold ? data.filter(d => !hold(d.from)) : data; let seed = 7; const r = () => (seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;
  const w = new Float64Array(N), e = Float64Array.from({ length: N * h }, () => (r() - .5) * .1), b = new Float64Array(h), v = Float64Array.from({ length: h }, () => (r() - .5) * .2), gw = new Float64Array(N).fill(1e-3), ge = new Float64Array(N * h).fill(1e-3), gb = new Float64Array(h).fill(1e-3), gv = new Float64Array(h).fill(1e-3), H = Array.from({ length: 128 }, () => new Float64Array(h)), S = new Float64Array(128);
  const run = C => { let mx = -1e9; for (let k = 0; k < C.length; k++) { const a = H[k]; a.set(b); let s = 0; for (const i of C[k]) { s += w[i]; for (let q = 0, p = i * h; q < h; q++, p++) a[q] += e[p]; } for (let q = 0; q < h; q++) { a[q] = Math.tanh(a[q]); s += v[q] * a[q]; } S[k] = s; if (s > mx) mx = s; } let z = 0; for (let k = 0; k < C.length; k++) z += S[k] = Math.exp(S[k] - mx); for (let k = 0; k < C.length; k++) S[k] /= z; return S[0]; };
  const exam = D => { let nll = 0, top = 0; for (const { C } of D) { const p = run(C); nll -= Math.log(p + 1e-12); let best = true; for (let k = 1; k < C.length; k++) if (S[k] > S[0]) { best = false; break; } if (best) top++; } return { nll: nll / D.length, right: top / D.length }; }, order = learn.map((_, i) => i), dv = new Float64Array(h), db = new Float64Array(h), da = new Float64Array(h);
  for (let ep = 0; ep < epochs; ep++) { for (let i = order.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; } const rate = lr * (1 - .8 * ep / epochs);
    for (const x of order) { const { C } = learn[x]; run(C); dv.fill(0); db.fill(0); for (let k = 0; k < C.length; k++) { const d = S[k] - (k ? 0 : 1); if (Math.abs(d) < 1e-4) continue; const a = H[k]; for (let q = 0; q < h; q++) { dv[q] += d * a[q]; da[q] = d * v[q] * (1 - a[q] * a[q]); db[q] += da[q]; } for (const i of C[k]) { gw[i] += d * d; w[i] -= rate * d / Math.sqrt(gw[i]) + decay * w[i]; for (let q = 0, p = i * h; q < h; q++, p++) { const g = da[q]; ge[p] += g * g; e[p] -= rate * g / Math.sqrt(ge[p]); } } } for (let q = 0; q < h; q++) { gv[q] += dv[q] * dv[q]; v[q] -= rate * dv[q] / Math.sqrt(gv[q]); gb[q] += db[q] * db[q]; b[q] -= rate * db[q] / Math.sqrt(gb[q]); } }
    if (test.length) { const t = exam(test); say(`${role} ${ep + 1}: ${Math.exp(t.nll).toFixed(3)} to choose from, right first time ${(t.right * 100).toFixed(1)}%`); } }
  const f = a => Array.from(a, x => Math.round(x * 1000) / 1000); return { notes: learn.length, names: [...names.keys()], w: f(w), e: f(e), b: f(b), v: f(v), h };
}
