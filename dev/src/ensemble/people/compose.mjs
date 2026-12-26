// Writes the notes for a rhythm: riffs, bass lines and tunes, one pitch after another, by the taste learned from real arrangements.
// It writes a few dozen, listens to them the way a bandleader would, and keeps one. Nothing outside the scale gets through when you are practicing it.
import { mod, rng } from '../theory.mjs'; import { ABOUT } from '../modes.mjs'; import { ask, frames, moment, steps } from './taste.mjs';

/**
 * The rhyme scheme of a phrase: which notes say again what an earlier one said, a bar, two bars or a beat ago, or the one just before, perhaps an octave away.
 * A person decided when to repeat and when to change. A new phrase keeps those decisions and fills them with other notes.
 * @param said  what each note was: { t, s: its step above the root, m: its pitch, r: that root }
 * @param low  a bass or a riff, which repeats what it does to the chord. A tune repeats its notes.
 */
export function scheme(said, meter, low = false) {
  const n = said.length, at = (t, i) => { let j = i - 1; while (j >= 0 && said[j].t > t + .07) j--; return j >= 0 && Math.abs(said[j].t - t) < .07 ? j : -1; }, same = (i, j) => { const abs = said[i].m === said[j].m && !(low && said[i].r !== said[j].r), rel = said[i].s === said[j].s; return low ? rel ? 'rel' : abs ? 'abs' : null : abs ? 'abs' : rel ? 'rel' : null; }, out = Array(n).fill(null);
  for (const [lag, run] of [[1, 2], [2, 2], [.5, 3], [4, 2], [.25, 3]]) { const L = lag * meter; if (L < .9) continue; const hit = said.map((x, i) => { const j = at(x.t - L, i); return j < 0 ? null : { j, how: same(i, j) }; }); for (let i = 0; i < n; i++) { if (out[i] || !hit[i]?.how) continue; let a = i, z = i; while (a > 0 && hit[a - 1]?.how) a--; while (z < n - 1 && hit[z + 1]?.how) z++; if (z - a + 1 >= run) out[i] = { ...hit[i], up: 0 }; } }
  // An even run that turns round every three notes, whatever the beat says.
  { const even = i => i > 2 && [1, 2, 3].every(k => Math.abs(said[i - k + 1].t - said[i - k].t - (said[i].t - said[i - 1].t)) < .04), hit = said.map((x, i) => even(i) ? same(i, i - 3) : null); for (let i = 3; i < n; i++) { if (out[i] || !hit[i]) continue; let a = i, z = i; while (a > 3 && hit[a - 1]) a--; while (z < n - 1 && hit[z + 1]) z++; if (z - a + 1 >= 3) out[i] = { j: i - 3, how: hit[i], up: 0 }; } }
  for (let i = 1; i < n; i++) if (!out[i]) { const d = said[i].m - said[i - 1].m; if (d === 0 || Math.abs(d) === 12) out[i] = { j: i - 1, how: 'abs', up: d }; else out[i] = { j: -1 }; } return out; // -1: a new note, which is not the last one again
}
/** The note that a repeat calls for: the same one, or the same step over another chord. Nothing if it can't be played here. */
function again(L, q, c, ground, lo, hi, strict) {
  const was = L[q.j]?.[2]; if (was == null || was !== was) return null; const g0 = ground.at(L[q.j][0], L[q.j][1])?.g, g = c.g; let m = was + q.up; if (g0 && g0 !== g && (q.how === 'rel' || !g.has[mod(m - g.root)])) m = was + mod(g.root + g.rel[mod(Math.round(steps(g0, g0.root, was)), g0.n) % g.n] - was + 6) - 6 + q.up;
  if (m > hi + 3) m -= 12; if (m < lo) m += 12; const o = mod(m - g.root); return !strict || g.has[o] || g.tone[o] ? m : null;
}
/**
 * @param R  the rhythm: [[start, length, pitch or null, strength], …] in beats. A pitch that is given stays. A fifth number is a pitch to stay off.
 * @param o  { taste, ground, meter, key: {pc, mode}, lo, hi, center, floor, bass, tag, strict, heat, tries, seed, links: the scheme, first: the first note, reach: the widest leap, in semitones }
 */
export function write(R, o) { const g = writing(R, o); let r = g.next(); while (!r.done) r = g.next(); return r.value; }
/** The same a few lines at a time, for a band that is already playing. */
export function* writing(R, o) {
  const { taste, ground, meter = 4, key, lo, hi, center = (lo + hi) / 2, floor = null, bass = null, strict = true, heat = .8, tries = 32, seed = 1, first = null, reach = 9, tag = 'e', links = null } = o, out = [], had = new Set(), buf = [], F = frames(R, { ground, meter, center, bass, mode: key.mode, key: key.pc, floor, tag });
  for (let k = 0; k < tries; k++) {
    if (k && k % 6 === 0) yield; const r = rng(seed, 'write', k), L = R.map(n => [n[0], n[1], null, n[3] ?? .75]); let sum = 0, n = 0, ok = true;
    for (let i = 0; i < L.length && ok; i++) {
      const c = moment(L, i, F); if (!c.g) { L[i][2] = NaN; continue; } if (R[i][2] != null) { L[i][2] = R[i][2]; continue; } const move = links?.[i]?.j === -1, rhyme = links?.[i] && !move ? again(L, links[i], c, ground, lo, hi, strict) : null; if (rhyme != null) { L[i][2] = rhyme; continue; }
      const C = []; let top = -1e9; for (let m = lo; m <= hi; m++) { const o = mod(m - c.g.root); if (strict && !c.g.has[o] && !c.g.tone[o] || i === 0 && first != null && mod(m - first) || m === R[i][4] || move && m === c.p1 || c.p1 != null && Math.abs(m - c.p1) > (c.before > 2 ? 12 : reach)) continue; const s = taste.score(ask(c, m, buf)); C.push([m, s]); if (s > top) top = s; } if (!C.length) { ok = false; break; }
      // Draw one, warmer or cooler than the odds, and never from the last few percent.
      const z = C.reduce((a, x) => a + Math.exp(x[1] - top), 0), P = C.map(([m, s]) => [m, Math.exp(s - top) / z, Math.exp((s - top) / heat)]).sort((a, b) => b[2] - a[2]); let q = 0, cut = 0; while (cut < P.length && q <= .94) q += P[cut++][1]; let u = r() * P.slice(0, cut).reduce((a, x) => a + x[2], 0), j = 0; while (j < cut - 1 && (u -= P[j][2]) > 0) j++; L[i][2] = P[j][0]; sum -= Math.log(P[j][1]); n++;
    }
    if (!ok) continue; const line = L.filter(x => x[2] === x[2]), id = line.map(x => x[2]).join(); if (had.has(id)) continue; had.add(id); out.push({ L: line, dull: n ? sum / n : 0, k });
  }
  return out;
}
/** How a finished line sits: how much of it names the scale, how many different notes, how often it says the same thing twice. */
export function hear(L, { ground, key }) {
  const own = (ABOUT[key.mode]?.own || []).map(x => mod(key.pc + x)), w = L.map(n => Math.min(2, n[1])), all = w.reduce((a, b) => a + b, 0) || 1, moves = L.slice(1).filter((n, i) => n[2] !== L[i][2]).length / Math.max(1, L.length - 1), P = L.map(n => n[2]);
  let leaps = 0; L.slice(1).forEach((n, i) => { const g = ground.at(n[0], n[1])?.g; if (g && Math.abs(steps(g, L[i][2], n[2])) > 4) leaps++; });
  // the chords that hold the note this scale is known by, and don't get to say it here
  const span = L.length ? [L[0][0], L.at(-1)[0] + L.at(-1)[1]] : [0, 0], say = (ground.list || []).filter(c => c.g && c.t < span[1] - .2 && c.end > span[0] + .2 && own.some(o => c.g.tone[mod(o - c.g.root)])), mute = say.filter(c => !L.some(n => n[0] >= c.t - .06 && n[0] < c.end - .06 && own.includes(mod(n[2])) && c.g.tone[mod(n[2] - c.g.root)])).length;
  const off = L.reduce((a, n, i) => { const g = ground.at(n[0], n[1])?.g; return a + (g && !g.tone[mod(n[2] - g.root)] ? w[i] : 0); }, 0) / all; // how much of it lies outside the chords
  return { off, mute: say.length ? mute / say.length : 0, tells: L.reduce((a, n, i) => a + (own.includes(mod(n[2])) ? w[i] : 0), 0) / all, moves, kinds: new Set(P).size, span: Math.max(...P) - Math.min(...P), leaps: leaps / Math.max(1, L.length - 1) };
}
