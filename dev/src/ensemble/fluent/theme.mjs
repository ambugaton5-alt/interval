// A tune that goes somewhere. The hook is said, answered, said again higher, and brought home, so eight bars make one thought instead of one bar four times.
// The shape is the oldest one there is: a sentence. A blues says it twice and then answers. What fills the answers comes from the same player as the solos (story.mjs).
import { T, mod, rng } from '../theory.mjs'; import { Story, TELLERS } from './story.mjs'; import { realise, likeness, move } from '../idea.mjs';
const Q = T / 24;
/** For each length of section: [bar, what, how many steps higher, open ending]. Bars count from the start of every eight. */
const PLAN = {
  4: [[0, 'hook', 0, 1], [2, 'home', 0, 0]], 8: [[0, 'hook', 0, 1], [2, 'answer', 0, 1], [4, 'hook', 3, 1], [6, 'home', 0, 0]], 12: [[0, 'hook', 0, 1], [2, 'answer', 0, 1], [4, 'hook', 0, 1], [6, 'answer', 0, 1], [8, 'climb', 0, 0]],
  16: [[0, 'hook', 0, 1], [2, 'answer', 0, 1], [4, 'hook', 3, 1], [6, 'rest', 0, 0], [8, 'bridge', 5, 1], [10, 'bridge', 3, 1], [12, 'hook', 0, 1], [14, 'home', 0, 0]],
};
const kept = new Map();
/** Notes for one section, or null when this chart has no room for a sentence. `ready`: only if it has been thought of already, because somebody is playing and can't wait. */
export function themeLine(o) { const g = thinking(o); let r = g.next(); while (!r.done) r = g.next(); return r.value; }
/** The same work in small steps. What has been worked out once is remembered. */
export function* thinking({ fluent, hook, sec, tl, chart, style, key, seed, bpm, way = 'folk', space = .5, strict = false, said = [], ready = false }) {
  const B = sec.n, m = chart.m, hs = style.hook, plan = PLAN[B] || (B > 16 ? PLAN[16] : null); if (!plan || m.len < 3 * T || hook.bars > 2 || !hook.made?.length) return null;
  const bars = tl.bars.slice(sec.from, sec.from + B), id = JSON.stringify([seed, bpm, style.id, key.name, hook.made.map(n => [n.t, n.m, n.d]), bars.map(b => b.chords.map(c => [c.t, c.sym])), space, strict]), had = kept.get(id), t0 = sec.at, put = (L, how) => { said.push({ bar: sec.from + Math.floor((L[0].t) / m.len), how, like: likeness(hook.made, L) }); };
  if (had) return had.map(n => ({ ...n, t: n.t + t0 })); if (ready) return null;
  const S = new Story({ fluent, score: { chart, styleObj: style, bpm, tl, len: tl.len }, seed, way, range: [hs.reg[0] - 2, hs.reg[1] + 4], tries: 30, strict }), w = TELLERS[way]; S.t0 = t0; S.w = { ...w, pace: Math.min(w.pace, 3) * .62, fast: Math.min(7, w.fast), loose: w.loose * .7, runs: 0, push: .85, inside: 5, breath: 1 }; const r = rng(seed, 'theme'), out = [], idea = S.borrow({ notes: hook.notes, first: hook.first }), bar = m.len / Q; let last = null;
  for (const [b, what, up, open] of plan) {
    if (what === 'rest') continue; const at = b * m.len, room = (b === 8 && B === 12 ? 4 : 2) * m.len;
    if (what === 'hook') {
      const L = realise({ notes: hook.notes }, t => tl.at(Math.min(t0 + at + t, tl.len - 1)).c, key, { lo: hs.reg[0], hi: hs.reg[1] + 4, start: hook.first + up, kind: hook.pal || style.palette, land: b + 4 >= B ? hs.land : null, keep: .85 }).filter(n => n.t < room - T / 4).map(n => ({ ...n, t: n.t + at, d: Math.min(n.d, room - n.t) })); if (!L.length) continue; put(L, up ? 'higher' : out.length ? 'restated' : 'stated'); out.push(...L); last = L.at(-1);
    } else {
      const from = Math.max(at, last ? last.t + Math.min(last.d, T * 1.5) + T * .25 : 0), end = at + room - (open ? T * 1.25 : what === 'climb' ? m.len * 1.02 : m.len), a = Math.round((from + r.pick([0, 0, T / 2])) / Q / 12) * 12, z = Math.round(Math.max(end, a * Q + T * 2.5) / Q / 24) * 24; if (z * Q > at + room - T * .5) continue;
      S.last = last && { q: Math.round(last.t / Q), m: last.m, len: 4, end: Math.round((last.t + last.d) / Q) }; const mid = (hs.reg[0] + hs.reg[1]) / 2, p = { a, z, does: what, open: !!open, close: what !== 'answer' && what !== 'bridge' && b + 4 >= B - 2, last: !open, sing: true, arc: what === 'climb' || what === 'bridge' ? .8 : .5, reg: what === 'bridge' ? mid + 4 : last ? last.m * .5 + mid * .5 : mid, dens: S.w.pace / S.bps * (what === 'bridge' ? .75 : 1), top: hs.reg[1] + (what === 'climb' || what === 'bridge' ? 4 : 1), gap: 60, threes: false, flow: x => 1.25 - .5 * x, shape: what === 'climb' ? x => x < .6 ? 8 * x : 5 - 14 * (x - .6) : what === 'home' ? x => 3 - 8 * x : null };
      if (idea && what !== 'bridge') p.like = { notes: idea.notes.slice(0, Math.max(3, Math.ceil(idea.notes.length * .7))), w: .9, start: idea.start, lift: what === 'climb' ? 3 : r.pick([0, -2, 2]) };
      const c = (yield* S.speaking(p, r)) || (yield* S.speaking({ ...p, like: null }, r)); if (!c) continue; S.h = c.h; const L = [], held = S.shape(c.N, p, r, L); L.at(-1).d = Math.min(at + room - (L.at(-1).t - t0) - (open ? T / 2 : 0), Math.max(L.at(-1).d, open ? T : 2 * T)); for (const n of L) n.t -= t0; put(L, what); out.push(...L.map(n => ({ ...n, d: Math.max(80, n.d) }))); last = out.at(-1); void held;
    }
  }
  out.sort((a, b) => a.t - b.t); const N = out.filter((n, i) => !i || n.t - out[i - 1].t > 40); N.forEach((n, i) => { const x = N[i + 1]; if (x && n.t + n.d > x.t) n.d = x.t - n.t; n.deg ??= tl.at(Math.min(tl.len - 1, t0 + n.t)).c.tones?.find(q => q.pc === mod(n.m))?.deg || null; }); if (kept.size > 60) kept.clear(); kept.set(id, N); void move; void bar; return N.map(n => ({ ...n, t: n.t + t0 }));
}
