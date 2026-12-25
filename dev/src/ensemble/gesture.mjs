// Real hands for the lead's bends and vibrato: pitch curves traced from recordings (dev/ensemble/mine-gestures.mjs) take the place of drawn ones.
// The notes, their lengths and where a bend is heading stay as written. Without the curves the drawn ones are kept.
import { T, rng } from './theory.mjs';
const STEP = 15, q = (v, p) => { const s = [...v].sort((a, b) => a - b); return s[Math.floor((s.length - 1) * p)]; };
/** How each kind of player shakes a string: width in cents from bottom to top, and turns a second. Metal hands are wide and quick, soul hands narrow and slow. */
const SHAKE = { metal: [70, 5.2], prog: [58, 5], rock: [56, 4.9], alt: [44, 4.6], blues: [62, 4.7], funk: [40, 4.7], soul: [38, 4.3], neo: [34, 4.2] };
/** Where a bend climbs, where it is held and where it comes down. */
function parts(g) { const top = q(g.c, .95), a = g.c.findIndex(x => x > top * .85), z = g.c.length - 1 - [...g.c].reverse().findIndex(x => x > top * .85); return { top, up: g.c.slice(0, Math.min(z + 1, a + 6)), down: g.c.slice(z) }; }
export function useGestures(score, book, way = 'rock') {
  if (!book?.shake?.length) return 0; const ups = [...book.up, ...book.round].map(g => ({ ...g, ...parts(g) })), downs = book.round.map(g => ({ ...g, ...parts(g) })).filter(g => g.down.length > 5 && g.down.at(-1) < g.top * .35), S = book.shake.filter(g => g.rate >= 3.6 && g.wide >= 18 && g.c.length > 40), [wide, rate] = SHAKE[way] || SHAKE.rock; let done = 0;
  const near = (L, f, r) => { const s = L.map(g => [f(g) + r() * .35, g]).sort((a, b) => a[0] - b[0]); return s[0]?.[1]; }, stretch = (c, k) => { const n = Math.max(2, Math.round(c.length * k)), o = []; for (let i = 0; i < n; i++) { const x = i / (n - 1) * (c.length - 1), j = Math.floor(x); o.push(c[j] + ((c[j + 1] ?? c[j]) - c[j]) * (x - j)); } return o; };
  /** A shake as long as it is needed. The first moments of the recording are its own quiet start. */
  const shake = (n, r, w) => { const g = near(S, x => Math.abs(x.rate - rate) * .5 + Math.abs(Math.log(x.wide / w)) * .5, r); let c = g.c.slice(); const z = []; for (let i = Math.floor(c.length * .35); i < c.length; i++) if (c[i - 1] < 0 && c[i] >= 0) z.push(i); if (z.length >= 3) { const a = z[0], b = z.at(-1); c = c.slice(0, b); while (c.length < n) { const k = c.length, gap = c[k - 1] + (c[k - 1] - c[k - 2]) * .5 - g.c[a]; c.push(...g.c.slice(a, b)); for (let i = 0; i < 8; i++) if (k + i < c.length) c[k + i] += gap * (1 - i / 8); } } while (c.length < n) c.push(c.at(-1) || 0); const s = Math.max(.6, Math.min(2.2, w / g.wide)); return c.slice(0, n).map(x => x * s); };
  for (const ch of ['lead', 'gtr2', 'gtr3']) for (const n of score.tracks[ch] || []) {
    if (n.traced || n.s == null || !n.bend && !n.vib || n.under) continue; const r = rng(score.seed, 'gesture', ch, n.t, n.m), ms = n.d / T * 60000 / score.bpm, len = Math.max(4, Math.ceil(ms / STEP) + 2); let c;
    if (n.bend) { const top = Math.max(...n.bend.map(b => b[1])), size = Math.round(top / 100); if (size < 1 || size > 3) continue; const from = n.bend[0][1] > top * .5, back = n.bend.at(-1)[1] < top * .5, at = n.bend.findIndex(b => b[1] > top * .9), want = from ? 0 : Math.max(60, n.bend[at][0] - (n.bend[at - 1]?.[0] || 0)) * 1.15, turn = back ? n.bend.at(-2)[0] : Infinity;
      c = []; if (!from) { const g = near(ups, x => Math.abs(x.size - size) * .6 + Math.abs(Math.log(x.reach / want)), r), k = Math.max(.45, Math.min(1.5, Math.min(want * 1.3, ms * .5) / g.reach)); c = stretch(g.up, k).map(x => x * top / g.top); }
      const off = top * (1 + (r() - .5) * .07); while (c.length < len && c.length * STEP < turn) c.push(off + (from ? 0 : 0)); { const a = from ? 0 : Math.max(0, c.findIndex(x => x > top * .9)); for (let i = a; i < Math.min(c.length, a + 5); i++) c[i] += (off - c[i]) * (i - a + 1) / 6; }
      if (n.vib || !back && ms > 650) { const a = c.findIndex(x => x > top * .9) + 6, w = shake(Math.max(2, c.length - a), r, wide * .8); for (let i = Math.max(0, a); i < c.length; i++) c[i] += w[i - a] * Math.min(1, (i - a) / 16); }
      if (back && downs.length) { const g = near(downs, x => Math.abs(x.size - size) * .5, r), k = Math.max(.4, Math.min(1.3, (ms - turn) * .7 / (g.down.length * STEP))), d = stretch(g.down, k), hi = d[0] || 1, lo = d.at(-1); for (const x of d) c.push(Math.max(0, (x - lo) / (hi - lo)) * (c.at(-1) > top * .5 ? off : top)); while (c.length < len) c.push(0); } }
    else { c = shake(len, r, wide * (.8 + .45 * r())); const b = q(c.slice(0, 8), .5); c = c.map((x, i) => (x - b) * Math.min(1, i / 6)); }
    n.bend = c.slice(0, len).map((x, i) => [i * STEP, Math.round(x * 10) / 10]); n.vib = null; n.traced = 1; done++; }
  // Two notes under one hand shake together.
  for (const ch of ['lead', 'gtr2', 'gtr3']) { const L = score.tracks[ch] || []; for (const n of L) if (n.under && n.vib) { const p = L.find(q => q.t === n.t && !q.under && q.traced && q.fret == null); if (p) { n.bend = p.bend; n.vib = null; n.traced = 1; } } }
  return done;
}
