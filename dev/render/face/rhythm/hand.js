// The hand behind a strum. A strumming hand never stops: it swings down and up through the strings at a steady rate, and the rhythm is only which of those swings touch. This works out the whole swing from the strokes that are written, so the picture can show the silent half of a rhythm as well as the half you hear.
// hand(slots, beats, warp) takes one strum lane from layout() and gives every crossing of the strings in one trip round the bar: { x, dir (1 down, −1 up), slot (the stroke, or null where the hand passes over the strings), up (how far it swings after this one) }, x in beats as it is played, swing and all.
export const plays = s => !!s.hit && !s.hit.miss;
// A stroke that rings on is written with a direction too, but only so that its dash points somewhere. The hand is not bound by it. A stroke written as a miss is one the hand really makes.
const bound = s => !!s.hit?.dir && !(s.hit.miss && s.hit.marks?.some(m => m === 'hold' || m === 'tie'));
export function hand(slots, beats, div = 2, warp = b => b) {
  const l = slots.filter(bound).map(s => ({ b: s.beat, dir: s.hit.dir === 'up' ? -1 : 1, slot: s })).sort((a, b) => a.b - b.b), mid = slots.some(s => s.hit && Math.abs(s.beat * 3 % 3 - 1) < .01 && div % 3 === 0), odd = div % 3 === 0;
  // Where a hand going at this rate would cross: twice a beat for quarters and eighths, four times for sixteenths. Triplets cross on all three when the middle one is played, and a shuffle on the first and last.
  const grid = b => odd ? mid ? [0, 1 / 3, 2 / 3] : [0, 2 / 3] : div >= 4 ? [0, .25, .5, .75] : [0, .5], all = []; for (let b = 0; b < beats * 2; b++) for (const q of grid(b)) all.push(b + q);
  if (!l.length) { let d = -1; const c = all.filter(b => b < beats).map(b => ({ b, dir: d = -d, slot: null })); return finish(c, beats, warp); }
  const out = []; l.forEach((a, i) => { const z = l[(i + 1) % l.length], end = z.b + (i === l.length - 1 ? beats : 0), same = a.dir === z.dir; out.push(a); let between = all.filter(b => b > a.b + 1e-6 && b < end - 1e-6);
    // Two strokes the same way need an odd number of crossings between them, two opposite ones an even number. When the written strokes break the swing, the hand makes one fewer, or squeezes one in.
    if (between.length % 2 !== +same) { const n = between.length ? between.length - 1 : 1, step = (end - a.b) / (n + 1); between = Array.from({ length: n }, (_, k) => a.b + step * (k + 1)); }
    let d = a.dir; for (const b of between) out.push({ b: b % beats, dir: d = -d, slot: null, over: b >= beats }); });
  return finish(out, beats, warp);
}
function finish(l, beats, warp) {
  l.sort((a, b) => a.b - b.b); const c = l.map(q => ({ x: warp(q.b), beat: q.b, dir: q.dir, slot: q.slot && plays(q.slot) ? q.slot : null, written: q.slot })), n = c.length, gap = c.map((q, i) => (i + 1 < n ? c[i + 1].x : c[0].x + beats) - q.x), usual = gap.slice().sort((a, b) => a - b)[n >> 1];
  // A short gap leaves time for a short swing, and a strong stroke is given a longer run at the strings.
  c.forEach((q, i) => { const next = c[(i + 1) % n], v = next.slot ? next.slot.hit.v ?? .7 : .62; q.gap = gap[i]; q.up = Math.max(.34, Math.min(1.16, (gap[i] / usual) ** .85)) * (.62 + .5 * v); }); return c;
}
/** Where the hand is: −1 to 1, above the strings when positive. Fastest as it crosses, still for an instant at each end, the way an arm swings and the way an eye can follow. */
export function at(cross, beats, x) {
  if (!cross.length) return 0; const q = ((x % beats) + beats) % beats; let i = cross.length - 1; while (i >= 0 && cross[i].x > q + 1e-9) i--; const c = i < 0 ? cross.at(-1) : cross[i], since = i < 0 ? q + beats - c.x : q - c.x; return -c.dir * c.up * Math.sin(Math.PI * Math.min(1, since / c.gap));
}
/** The same path as a line to draw. X and Y turn beats and swing into pixels. */
export function path(cross, beats, X, Y) {
  if (!cross.length) return ''; const n = v => v.toFixed(1), l = [{ ...cross.at(-1), x: cross.at(-1).x - beats }, ...cross]; let d = '';
  l.forEach((c, i) => { const y = Y(-c.dir * c.up * 4 / 3), y0 = Y(0), a = c.x, z = c.x + c.gap, h = .4244 * c.gap; if (z <= 0 || a >= beats) return; if (!d) d = `M${n(X(a))} ${n(y0)}`; d += `C${n(X(a + h))} ${n(y)} ${n(X(z - h))} ${n(y)} ${n(X(z))} ${n(y0)}`; }); return d;
}
// Where a rhythm pulls against the beat: a stroke on a lighter place that rings over a stronger one with nothing on it. Measured the way Longuet-Higgins and Lee do, by which level of the bar each place belongs to.
export function weigh(b, M, bars = 1) { const beats = M.beats, p = ((b % beats) + beats) % beats, on = q => Math.abs(p / q - Math.round(p / q)) < 1e-6, groups = M.groups?.length ? M.groups.reduce((l, g) => [...l, l.at(-1) + g], [0]) : null; if (p < 1e-6) return 0; if (groups ? groups.some(g => Math.abs(g - p) < 1e-6) : beats % 2 === 0 && beats > 2 && on(beats / 2)) return -1; if (on(1)) return -2; if (on(.5)) return -3; if (M.sub === 3 || on(1 / 3)) return -3; return -4; }
export function pushes(slots, M, bars = 1) {
  const beats = M.beats * bars, hits = slots.filter(plays), out = []; hits.forEach((h, i) => { const next = i + 1 < hits.length ? hits[i + 1].beat : hits[0].beat + beats, w = weigh(h.beat, M); let best = null; for (let b = Math.floor(h.beat) + 1; b < next - 1e-6; b++) { const k = weigh(b, M); if (k > w && k >= -2 && (!best || k > best.w)) best = { w: k, b }; } if (best) out.push({ from: h, to: best.b % beats, over: best.b >= beats }); }); return out;
}
