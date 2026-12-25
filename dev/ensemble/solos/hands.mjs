// What a hand did to one note, read from its pitch curve: bent up to it, slid into it, let it fall, shook it.
// A curve is a list of [seconds after the strike, semitones away from the written note]. It can come from a recording (GuitarSet) or from a pitch wheel (a score).
const med = a => { const b = [...a].sort((x, y) => x - y); return b.length ? b[b.length >> 1] : 0; };
/** Read a curve at even steps. Between two points of a wheel the pitch stays where it was. */
function even(C, dur, step = .01) { const out = []; let k = 0, v = C.length && C[0][0] <= .012 ? C[0][1] : 0; for (let t = 0; t < dur; t += step) { while (k < C.length && C[k][0] <= t + 1e-6) v = C[k++][1]; out.push(v); } return out; }
/**
 * Gives { to, by, up, down, vib, rate }. `to`: how far from the written note it ends up living. `by`: how far below (or above, when negative) it started. `up`: seconds until it got there.
 * `back`: it was let down again before the end, by so much. `fall`: it dropped away at the very end. `vib`: how wide it shook, in cents either side, `rate` times a second.
 */
export function gesture(C, dur) {
  const V = even(C, Math.max(.03, dur)), n = V.length, o = { to: 0 }; if (n < 3) return o; for (let i = 1; i <= 4 && i < n - 3; i++) if (Math.abs(V[n - 1] - V[n - 1 - i]) > .3) { V.fill(V[n - 1 - i], n - i); break; } // the wheel goes back to the middle just before the next note
 const smooth = V.map((_, i) => med(V.slice(Math.max(0, i - 2), i + 3)));
  const H = new Map(); for (let i = Math.min(3, n >> 2); i < n; i++) { const k = Math.round(smooth[i] * 4); H.set(k, (H.get(k) || 0) + 1); } const near = k => (H.get(k) || 0) + .8 * ((H.get(k - 1) || 0) + (H.get(k + 1) || 0)), home = [...H.keys()].sort((a, b) => near(b) - near(a))[0] / 4; const begun = med(smooth.slice(0, Math.max(2, Math.min(4, n >> 2))));
  // A string can be pushed up but not down. What drops after the strike is a dip, and the note is the one that was struck. What climbs all the way is the note it climbs to.
  const end = med(smooth.slice(-Math.min(3, n >> 1))), most = Math.max(...smooth); if (Math.abs(begun) < .3 && home < -.6) { o.fall = Math.round(Math.min(...smooth)); return o; } if (Math.abs(begun) < .3 && end > .7 && end > most - .3) { const by = Math.round(end); let k = 0; while (k < n && smooth[k] < by - .35) k++; if (by && (n - k) * .01 >= .04) { o.to = by; o.by = by; o.up = +(k * .01).toFixed(3); if (dur < .45) return o; } }
  if (!o.by) o.to = Math.round(home); const live = o.to; delete o.by; delete o.up;
  const s0 = med(smooth.slice(0, Math.max(2, Math.min(4, n >> 2)))), first = s0 - live; let k = 0; while (k < n && Math.abs(smooth[k] - live) > .35) k++;
  if (Math.abs(first) >= .65 && k < n && k * .01 < .75) { o.by = -Math.round(first) || -Math.sign(first); o.up = +(k * .01).toFixed(3); }
  const tail = smooth.slice(k), z = tail.length; if (z > 6) { const end = med(tail.slice(-3)) - live; let q = z - 1; while (q > 0 && Math.abs(tail[q] - live) > .45) q--; const gone = (z - 1 - q) * .01; if (Math.abs(end) >= .65) { if (gone >= .11 && o.by) o.back = -Math.round(end) || 1; else o.fall = Math.round(end) || Math.sign(end); } }
  // Struck low, pushed up and let back down: the note it was pushed to is the one that is sung.
  if (!o.by) { let a = -1, z = -1, top = 0; for (let i = 2; i < n - 2; i++) { const x = smooth[i] - live; if (x >= .8) { if (a < 0) a = i; z = i; top = Math.max(top, x); } } if (a > 0 && (z - a) * .01 >= .06 && z < n - 3) { const by = Math.min(4, Math.round(top)); return { to: live + by, by, up: +(a * .01).toFixed(3), back: by }; } }
  // Vibrato is what is left when the slow movement is taken away.
  if (n >= 28) { const w = 9, calm = V.map((_, i) => { let s = 0, c = 0; for (let j = Math.max(0, i - w); j <= Math.min(n - 1, i + w); j++) { s += V[j]; c++; } return s / c; }), from = Math.max(k + 4, 6), R = V.map((v, i) => v - calm[i]).slice(from, n - 4); if (R.length >= 22) { let cross = 0, e = 0; for (let i = 1; i < R.length; i++) if (R[i] >= 0 !== R[i - 1] >= 0 && Math.abs(R[i] - R[i - 1]) > .004) cross++; for (const x of R) e += x * x; const rate = cross / 2 / (R.length * .01), amp = Math.sqrt(2 * e / R.length) * 100; if (cross >= 4 && rate >= 3.2 && rate <= 9 && amp >= 9 && amp < 160) { o.vib = Math.round(amp * 1.1); o.rate = +rate.toFixed(1); } } }
  return o;
}
