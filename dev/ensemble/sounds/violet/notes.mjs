// What a single-line performance did with each written note: the pitch it reached, how long after the beat it got there, and how loud it was.
import { median, pct, db } from '../measure.mjs';
export const SR = 48000;
const HOP = 240; // 5 ms
export function track(m) { // pitch by the cumulative-difference method, 170 to 3600 Hz, on a 30 ms window
  const W = 1440, lo = 13, hi = 282, n = Math.floor((m.length - W - hi - 1) / HOP), hz = new Float32Array(n), sure = new Float32Array(n), level = new Float32Array(n), d = new Float64Array(hi + 1);
  for (let k = 0; k < n; k++) {
    const a = k * HOP; let e = 0; for (let i = a; i < a + W; i++) e += m[i] * m[i]; level[k] = Math.sqrt(e / W);
    if (level[k] < 3e-4) continue;
    let sum = 0, pick = -1, best = 1e9, bl = 0;
    for (let L = 1; L <= hi; L++) { let s = 0; for (let i = a; i < a + W; i += 2) { const x = m[i] - m[i + L]; s += x * x; } sum += s; d[L] = s * L / (sum || 1); if (L >= lo && d[L] < best) { best = d[L]; bl = L; } }
    for (let L = lo; L < hi; L++) if (d[L] < Math.max(.12, best * 1.3) && d[L] <= d[L + 1] && d[L] <= d[L - 1]) { pick = L; break; }
    if (pick < 0) pick = bl; const A = d[pick - 1], B = d[pick], C = d[Math.min(hi, pick + 1)], q = pick + .5 * (A - C) / (A - 2 * B + C || 1);
    hz[k] = SR / q; sure[k] = 1 - d[pick];
  }
  return { hz, sure, level, n, at: t => Math.round((t * SR - W / 2) / HOP) };
}
const cents = (hz, n) => 1200 * Math.log2(hz / 440) - 100 * (n - 69);
export function judge(m, notes, lead) {
  const T = track(m), out = [];
  notes.forEach((x, i) => {
    const a = T.at(x.t + lead), z = T.at(x.t + lead + x.d), len = z - a, body = [], lev = [];
    for (let k = a + Math.max(12, Math.round(len * .3)); k < Math.min(z - 4, a + len * .9); k++) { if (T.sure[k] > .7 && T.hz[k]) body.push(cents(T.hz[k], x.n)); lev.push(T.level[k]); }
    if (x.how === 'x') { body.length = 0; for (let k = a + 6; k < Math.min(z, a + 40); k++) if (T.sure[k] > .7 && T.hz[k]) body.push(cents(T.hz[k], x.n)); }
    let c = median(body);
    // The ring of the note before can fool the tracker into hearing an octave below. The written pitch is there if the half-way partials are weak.
    if (Math.abs(c + 1200) < 50) { const f = 440 * 2 ** ((x.n - 69) / 12), i0 = Math.round((x.t + lead + x.d * .55) * SR), P = q => { let re = 0, im = 0; const N = 4096; for (let i = 0; i < N; i++) { const w = .5 - .5 * Math.cos(2 * Math.PI * i / N), y = (m[i0 + i] || 0) * w; re += y * Math.cos(2 * Math.PI * q * i / SR); im += y * Math.sin(2 * Math.PI * q * i / SR); } return Math.hypot(re, im); }; if (Math.max(P(f / 2), P(f * 1.5)) < .35 * Math.max(P(f), P(2 * f))) c += 1200; }
    const right = body.length > 2 && Math.abs(c) < 50;
    // reached the note: first of three frames in a row within a third of a semitone and within 9 dB of the note's own strength
    let top = 0; for (let k = a; k < Math.min(z, a + 60); k++) top = Math.max(top, T.level[k] || 0);
    const again = i > 0 && notes[i - 1].n === x.n && x.t - notes[i - 1].t - notes[i - 1].d < .01; // the same pitch straight after itself: its start cannot be told from pitch
    let there = null; for (let k = Math.max(0, a - (again ? 4 : 20)); k < z; k++) { let ok = true; for (let j = 0; j < 3; j++) if (!(Math.abs(cents(T.hz[k + j] || 1, x.n)) < 34 && T.sure[k + j] > .6 && T.level[k + j] > top * .355)) ok = false; if (ok) { there = (k - a) * 5; break; } }
    out.push({ i, again, how: x.how, n: x.n, d: x.d, cents: c, right, there, level: db(median(lev.length ? lev : [top])) });
  });
  return { notes: out, track: T };
}
export function sum(r) {
  const ok = r.filter(x => x.right), by = h => r.filter(x => h.includes(x.how) && x.there != null && !(x.again && x.how !== 'x')).map(x => x.there), g = a => a.length ? `${median(a).toFixed(0)} (worst ${Math.max(...a)}, n ${a.length})` : '-';
  return { right: `${ok.length}/${r.length}`, wrong: r.filter(x => !x.right).map(x => `#${x.i} ${x.how} ${x.cents?.toFixed(0)}`), cents: median(ok.map(x => x.cents)).toFixed(1), spread: `${pct(ok.map(x => x.cents), .05).toFixed(0)}..${pct(ok.map(x => x.cents), .95).toFixed(0)}`, fresh: g(by('s')), joined: g(by('l')), slide: g(by('p')), short: g(by('x')), never: r.filter(x => x.there == null).length };
}
