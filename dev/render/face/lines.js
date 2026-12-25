// Lines in millimetres: how long, where a point on them lies, their parts, curves, corners, outlines. No canvas, no notes, no ink.
import { GAP } from './board.js';
export const hyp = Math.hypot, lerp = (a, b, t) => a + (b - a) * t;

export const lengths = pts => { const l = [0]; for (let i = 1; i < pts.length; i++) l.push(l[i - 1] + hyp(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])); return l; };
export const total = pts => lengths(pts).at(-1);
export function point(pts, at, l = lengths(pts)) { let i = l.findIndex(v => v >= at); if (i < 0) i = pts.length - 1; if (i < 1) i = 1; const t = (at - l[i - 1]) / Math.max(1e-6, l[i] - l[i - 1]), a = pts[i - 1], b = pts[i], L = Math.max(1e-6, l[i] - l[i - 1]); return [lerp(a[0], b[0], t), lerp(a[1], b[1], t), (b[0] - a[0]) / L, (b[1] - a[1]) / L]; }
// The part of a line between two lengths, corners kept.
export function part(pts, from, to, l = lengths(pts)) { if (to - from < .02) return null; const a = point(pts, from, l), z = point(pts, to, l), out = [[a[0], a[1]]]; pts.forEach((p, i) => { if (l[i] > from + .01 && l[i] < to - .01) out.push(p); }); out.push([z[0], z[1]]); return out; }
// The stretches of a line that keep clear of something, each at least so long. Where the line comes near, the pen is lifted.
export function runs(pts, clear, from = 0, to = total(pts), least = 1) {
  const l = lengths(pts), step = .25, n = Math.max(1, Math.ceil((to - from) / step)), out = [], p = [0, 0]; let on = null, k = 1; for (let i = 0; i <= n; i++) { const at = from + (to - from) * i / n; while (k < pts.length - 1 && l[k] < at) k++; const a = pts[k - 1], b = pts[k], t = (at - l[k - 1]) / Math.max(1e-6, l[k] - l[k - 1]); p[0] = lerp(a[0], b[0], t); p[1] = lerp(a[1], b[1], t); const ok = clear(p, at); if (ok && on == null) on = at; if ((!ok || i === n) && on != null) { const end = ok ? at : at - (to - from) / n; if (end - on >= least) out.push([on, end]); on = null; } }
  return out;
}
// A smooth line through its control points: two are a straight line, three a parabola, four an S. Cut into pieces about .8 mm long.
export function curve(c, piece = .8) {
  if (c.length < 3) return c.map(p => [p[0], p[1]]); const n = Math.max(6, Math.min(160, Math.ceil(total(c) / piece))), out = [];
  for (let i = 0; i <= n; i++) { let q = c.map(p => [p[0], p[1]]); const t = i / n; while (q.length > 1) q = q.slice(1).map((p, k) => [lerp(q[k][0], p[0], t), lerp(q[k][1], p[1], t)]); out.push(q[0]); } return out;
}

// ---- Tints ----
// The outline round a group of places, corners softened, so a box is one shape and not a row of tiles. Every corner moves a little inwards, so the edge never lies on a wire and neighbouring tints keep air between them.
export function around(b, cells, R = 2.6, IN = .8) {
  const has = new Set(), edge = new Map(), E = f => b.X(f <= 0 ? -12.6 : b.wire(f - 1)), id = (f, r) => f + ',' + r, rings = []; for (const k of cells) for (let f = k.from; f <= k.to; f++) has.add(id(f, b.row(k.s)));
  const add = (a, z) => { const k = id(...a); (edge.get(k) || edge.set(k, []).get(k)).push([a, z]); };
  for (const h of has) { const [f, r] = h.split(',').map(Number); if (!has.has(id(f, r - 1))) add([f, r], [f + 1, r]); if (!has.has(id(f + 1, r))) add([f + 1, r], [f + 1, r + 1]); if (!has.has(id(f, r + 1))) add([f + 1, r + 1], [f, r + 1]); if (!has.has(id(f - 1, r))) add([f, r + 1], [f, r]); }
  while (edge.size) {
    const [k0, l0] = edge.entries().next().value, first = l0.pop(); if (!l0.length) edge.delete(k0); const P = [first[0]]; let e = first;
    while (id(...e[1]) !== id(...first[0])) { P.push(e[1]); const k = id(...e[1]), l = edge.get(k), d = [e[1][0] - e[0][0], e[1][1] - e[0][1]]; let n = 0; if (l.length > 1) n = Math.max(0, l.findIndex(([a, z]) => (z[0] - a[0]) === -d[1] && (z[1] - a[1]) === d[0])); e = l.splice(n, 1)[0]; if (!l.length) edge.delete(k); }
    const C = P.filter((q, i, a) => { const u = a.at(i - 1), v = a[(i + 1) % a.length]; return !(u[0] === q[0] && v[0] === q[0] || u[1] === q[1] && v[1] === q[1]); });
    const Q = C.map(([f, r], i) => { const u = C.at(i - 1), v = C[(i + 1) % C.length], dx = Math.sign(f - u[0]) + Math.sign(v[0] - f), dy = Math.sign(r - u[1]) + Math.sign(v[1] - r); return [E(f) - dy * IN * (b.left ? -1 : 1), (r - .5) * GAP + dx * IN]; }); rings.push(soften(Q, R));
  } return rings;
}
// A closed line with its corners rounded, as short straight pieces.
export function soften(Q, R, steps = 5) {
  const out = []; Q.forEach((q, i) => { const u = Q.at(i - 1), v = Q[(i + 1) % Q.length], a = hyp(u[0] - q[0], u[1] - q[1]), c = hyp(v[0] - q[0], v[1] - q[1]); if (a < 1e-6 || c < 1e-6) return; const da = [(u[0] - q[0]) / a, (u[1] - q[1]) / a], dc = [(v[0] - q[0]) / c, (v[1] - q[1]) / c], cos = da[0] * dc[0] + da[1] * dc[1], half = Math.acos(Math.max(-1, Math.min(1, cos))) / 2; if (half > 1.55) return void out.push(q);
    const t = Math.min(R / Math.tan(half), a * .48, c * .48), r = t * Math.tan(half), m = [da[0] + dc[0], da[1] + dc[1]], ml = hyp(...m) || 1, mid = [q[0] + m[0] / ml * r / Math.sin(half), q[1] + m[1] / ml * r / Math.sin(half)], A = [q[0] + da[0] * t, q[1] + da[1] * t], Z = [q[0] + dc[0] * t, q[1] + dc[1] * t], a0 = Math.atan2(A[1] - mid[1], A[0] - mid[0]); let d = Math.atan2(Z[1] - mid[1], Z[0] - mid[0]) - a0; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI;
    for (let k = 0; k <= steps; k++) out.push([mid[0] + r * Math.cos(a0 + d * k / steps), mid[1] + r * Math.sin(a0 + d * k / steps)]); }); return out;
}
// The tightest line round some places, a grip or a hand, at an even distance: the hull of circles.
export function hull(P, r) {
  const pts = P.flatMap(p => Array.from({ length: 24 }, (_, i) => [p[0] + r * Math.cos(i * Math.PI / 12), p[1] + r * Math.sin(i * Math.PI / 12)])).sort((a, b) => a[0] - b[0] || a[1] - b[1]), side = l => { const h = []; for (const p of l) { while (h.length > 1 && (h.at(-1)[0] - h.at(-2)[0]) * (p[1] - h.at(-2)[1]) - (h.at(-1)[1] - h.at(-2)[1]) * (p[0] - h.at(-2)[0]) <= 1e-9) h.pop(); h.push(p); } h.pop(); return h; };
  return [...side(pts), ...side(pts.slice().reverse())];
}
// How far a place is from a line, and how far along the line the nearest point lies.
export function nearest(pts, q, l = lengths(pts)) { let d = 1e18, at = 0; const X = q[0], Y = q[1]; for (let i = 1; i < pts.length; i++) { const a = pts[i - 1], b = pts[i], x = a[0], y = a[1], ex = b[0] - x, ey = b[1] - y, t = Math.max(0, Math.min(1, ((X - x) * ex + (Y - y) * ey) / (ex * ex + ey * ey || 1))), u = X - x - ex * t, v = Y - y - ey * t, s = u * u + v * v; if (s < d) { d = s; at = l[i - 1] + (l[i] - l[i - 1]) * t; } } return [Math.sqrt(d), at]; }
// Whether a place is so far from a line that it need not be measured.
export const spread = pts => { let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const p of pts) { if (p[0] < x0) x0 = p[0]; if (p[0] > x1) x1 = p[0]; if (p[1] < y0) y0 = p[1]; if (p[1] > y1) y1 = p[1]; } return (p, r) => p[0] < x0 - r || p[0] > x1 + r || p[1] < y0 - r || p[1] > y1 + r; };
