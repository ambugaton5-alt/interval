// Every printed sign, as strokes, shapes, type and tints in millimetres. Nothing here knows about a canvas or a graphics card, so both necks print from the same list and cannot disagree.
// Three steps. SIGNS says what each thing in a picture looks like by itself. compose() fits them together: lines that share both ends run side by side, words find room, what matters less steps back and ducks under what matters more. prims() turns the result into things to print.
// A mark is one sign with a life of its own: { key, kind, tone, tone2, len, ends, level, prims }. pen.js says how old it is; press.js and plain.js lay it down.
// What a mark is made of (prims). from and to say when in the mark's own time that part is laid, 0 first and 1 last.
//   stroke  pts, w or [first, last], dash [on, off], closed, flat          a pen line
//   shape   p, shape (0 circle, 1 square, 2 diamond, 3 hexagon), r, w (0 is filled), dash         round a middle, from the top, clockwise
//   poly    pts (three or four corners), filled                            an arrowhead
//   type    p, text, size, weight, face                                    set round its middle. far: in the ink of the far end
//   area    rings, each a closed line                                      a tint
//   box     a, b, r                                                        used for cuts
//   cut     any of these with cut: how far beyond itself it keeps the paper clear. strings: of strings and frets too
import { GAP, words, wide } from './board.js';

// Five pens, each √2 broader than the last, as drawing pens are made; and five sizes of type, set the same way. Everything printed uses one of them.
export const PEN = { hair: .18, fine: .25, line: .35, firm: .50, bold: .70 }, TYPE = { small: 2.5, text: 3.0, label: 3.5, head: 5, title: 7 };
const hyp = Math.hypot, lerp = (a, b, t) => a + (b - a) * t, PENS = Object.values(PEN);
const pen = w => typeof w === 'string' ? PEN[w] : w == null ? PEN.line : PENS.reduce((a, b) => Math.abs(Math.log(b / w)) < Math.abs(Math.log(a / w)) ? b : a), thinner = (w, by) => PENS[Math.max(0, PENS.indexOf(w) - by)] ?? w;

// ---- Lines ----
export const lengths = pts => { const l = [0]; for (let i = 1; i < pts.length; i++) l.push(l[i - 1] + hyp(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])); return l; };
export const total = pts => lengths(pts).at(-1);
export function point(pts, at, l = lengths(pts)) { let i = l.findIndex(v => v >= at); if (i < 0) i = pts.length - 1; if (i < 1) i = 1; const t = (at - l[i - 1]) / Math.max(1e-6, l[i] - l[i - 1]), a = pts[i - 1], b = pts[i], L = Math.max(1e-6, l[i] - l[i - 1]); return [lerp(a[0], b[0], t), lerp(a[1], b[1], t), (b[0] - a[0]) / L, (b[1] - a[1]) / L]; }
// The part of a line between two lengths, corners kept.
export function part(pts, from, to, l = lengths(pts)) { if (to - from < .02) return null; const a = point(pts, from, l), z = point(pts, to, l), out = [[a[0], a[1]]]; pts.forEach((p, i) => { if (l[i] > from + .01 && l[i] < to - .01) out.push(p); }); out.push([z[0], z[1]]); return out; }
// The stretches of a line that keep clear of something, each at least so long. Where the line comes near, the pen is lifted.
export function runs(pts, clear, from = 0, to = total(pts), least = 1) {
  const l = lengths(pts), step = .25, n = Math.max(1, Math.ceil((to - from) / step)), out = []; let on = null; for (let i = 0; i <= n; i++) { const at = from + (to - from) * i / n, p = point(pts, at, l), ok = clear(p); if (ok && on == null) on = at; if ((!ok || i === n) && on != null) { const end = ok ? at : at - (to - from) / n; if (end - on >= least) out.push([on, end]); on = null; } }
  return out;
}
// A smooth line through its control points: two are a straight line, three a parabola, four an S. Cut into pieces about .8 mm long.
export function curve(c, piece = .8) {
  if (c.length < 3) return c.map(p => [p[0], p[1]]); const n = Math.max(6, Math.min(160, Math.ceil(total(c) / piece))), out = [];
  for (let i = 0; i <= n; i++) { let q = c.map(p => [p[0], p[1]]); const t = i / n; while (q.length > 1) q = q.slice(1).map((p, k) => [lerp(q[k][0], p[0], t), lerp(q[k][1], p[1], t)]); out.push(q[0]); } return out;
}
export const arrow = (p, a, k = 1) => { const c = Math.cos(a), s = Math.sin(a), at = (x, y) => [p[0] + (x * c - y * s) * k, p[1] + (x * s + y * c) * k]; return [at(.95, 0), at(-1.30, .86), at(-.80, 0), at(-1.30, -.86)]; };      // slim, with a notch, so that it reads as a direction and not as a blot
export const HEAD = 1.7;      // how much of a line its arrowhead stands in for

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

// ---- Type ----
// How wide each letter is, in hundredths of its size, from the font itself, so that a word can be given its room without a canvas.
const EM = new Map([...' !"%&\'()+,-./0123456789:;=?ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz−–—’‘“”·×°♭♯'].map((c, i) => [c, [19, 30, 46, 79, 77, 26, 44, 44, 55, 28, 49, 28, 44, 68, 39, 56, 58, 62, 58, 62, 56, 60, 62, 28, 28, 55, 58, 73, 65, 75, 76, 63, 59, 76, 72, 25, 42, 71, 59, 90, 72, 80, 67, 81, 66, 64, 67, 70, 73, 109, 71, 70, 63, 56, 62, 55, 62, 57, 37, 62, 61, 26, 26, 56, 26, 94, 61, 60, 62, 62, 39, 50, 41, 60, 54, 80, 59, 54, 52, 55, 60, 90, 28, 28, 48, 48, 15, 55, 37, 34, 32][i] / 100]));
export const breadth = (text, size) => [...String(text)].reduce((w, c) => w + (EM.get(c) ?? .6), 0) * size;
const type = (p, text, size, weight, more) => ({ k: 'type', p, text: String(text), size, weight, ...more });
// A letter with a smaller one under it, or by itself.
const lettering = (p, w, weight, from = .25, to = .85) => !w.text ? [] : !w.sub ? [type(p, w.text, w.size, weight, { from, to })] : [type([p[0], p[1] - w.size * .17], w.text, w.size * .74, weight, { from, to }), type([p[0], p[1] + w.size * .36], w.sub, Math.max(1.5, w.size * .46), weight, { from: lerp(from, to, .5), to })];
// How small type and thin lines grow on a small window. real: page pixels to a millimetre.
export function sizes(real) {
  const fit = mm => mm * Math.min(1.3, Math.max(1, 14.5 / (mm * real))), grow = mm => mm * Math.min(1.3, Math.max(1, 14.5 / (mm * real), Math.min(1.28, 11.2 / real))), least = mm => Math.max(grow(mm), Math.min(3.9, 11.5 / real)) /* never under 11 px on a phone */, firm = a => real < 9 ? Math.min(1, a * 1.25) : a, stout = mm => Math.max(mm, Math.min(mm * 1.6, 1.7 / real));
  return { fit, grow, least, firm, stout, real, k: Math.min(1.2, fit(2.2) / 2.2) };
}

// ---- Notes and rings ----
export const ringAt = t => (t && t.solid ? [4.05, 4.7, 4.75, 4.4][t.shape] : t?.role === 'passing' && t.ring === 'next' ? 3.4 : 4.0) + (t ? 1.0 : 0);      // how far out the ring round a note runs
export const inkOf = t => !t ? 'ink' : t.role === 'home' ? 'home' : t.role === 'root' ? 'root' : t.role === 'colour' || t.role === 'other' ? 'colour' : t.role === 'degree' ? 'hue:' + t.hue : 'ink';
const isDot = t => !t.solid && (t.role === 'rest' || t.quiet && !words(t).text), BROKEN = { octave: [.95, .8], lane: [.45, .7] };
// One line: held, shared or coming next. Broken: the same note in another octave. Two: the very same pitch.
const ring = (p, r, kind) => { const one = R => ({ k: 'shape', p, shape: 0, r: R, w: kind === 'selected' ? PEN.bold : PEN.line, dash: BROKEN[kind] }); return kind === 'same' ? [{ ...one(r), to: .8 }, { ...one(r + .95), from: .2 }] : [one(r)]; };
const cueAt = t => { const out = t.solid && t.ring, d = out ? 8.35 : t.solid ? 6.35 : 5.6, u = out ? 3.1 : t.ring ? 2.45 : 1.6, v = d + 1.25 - u; return [[t.p[0] + v, t.p[1] + u], [t.p[0] + u, t.p[1] + v]]; };      // a ring round a raised root leaves no room beside it, so the line goes outside
function note(t, z, home) {
  const p = t.p, k = inkOf(t), w = words(t); if (isDot(t)) return { kind: 'dot', tone: t.homeCue || t.name === home ? 'home' : k, len: 2, prims: [{ k: 'shape', p, shape: 0, r: .95, w: 0, cut: .1, strings: true }, { k: 'shape', p, shape: 0, r: .95, w: 0, a: .52 }] };
  const soon = t.ring === 'next' && t.role === 'passing', small = t.role === 'passing' && !soon, r = small ? 2.7 : 3.95, shape = small || soon ? 0 : t.shape, cut = { k: 'shape', p, shape, r: soon ? 4.4 : r, w: 0, cut: .15, strings: true }; if (small) w.size = z.fit(w.size); if (soon) return { kind: 'note', tone: 'ink', len: 25, prims: [cut, ...lettering(p, { ...w, size: w.size * 1.7 }, 640)] };
  const back = t.back ? .7 : 1, a = (small ? .85 : t.dim ? .5 : k === 'ink' ? z.firm(.86) : 1) * back; return { kind: 'note', tone: k, len: 25, prims: [cut, ...(small ? [{ k: 'shape', p, shape: 0, r, w: 0, a: .05, tint: true }] : []), { k: 'shape', p, shape, r, w: z.stout(small ? PEN.hair : shape ? PEN.line : PEN.fine), a }, ...lettering(p, w, k === 'ink' ? 620 : 660).map(q => ({ ...q, a: small ? .85 : t.dim ? .5 : t.back ? .85 : 1 }))] };
}

// ---- The signs ----  What each thing a picture asks for looks like by itself: where it runs, how broad, in which ink, and what it says. Items lie at places on the neck (pts, a and b, s and f) or anywhere on the sheet (at, p) in millimetres.
const place = q => Number.isInteger(q[0]) && Math.abs(q[1] - Math.round(q[1])) < .25 ? [q[0], Math.round(q[1])] : null, SIZES = Object.values(TYPE), setting = i => TYPE[i.size] ?? (i.size == null ? TYPE.text : i.at || i.p ? i.size : SIZES.reduce((a, b) => Math.abs(b - i.size) < Math.abs(a - i.size) ? b : a)) /* what lies on the neck is set in one of the five sizes */, note_ = (b, q) => place(q) && b.find(...place(q));
const SIGNS = {
  // Straight from note to note: the edges of a shape, a route. Broader than a millimetre it is a band of tint.
  line(b, i) {
    const on = i.at ? [] : i.pts.map(place), pts = i.at ? i.smooth ? curve(i.at) : i.at : i.pts.map(q => b.at(...q)), edge = on.length === 2 && on[0] && on[1] && on; const ends = i.ends ?? (i.at ? null : [i.pts[0], i.pts.at(-1)]);
    if ((i.wide ?? i.w) > 1) return { kind: 'line', band: true, path: pts, w: i.wide ?? i.w, tone: i.tone, a: i.a ?? .15, ends }; return { kind: 'line', path: edge ? edge.map(p => b.at(...p)) : pts, edge, closed: i.closed, w: pen(i.w), dash: i.dash, tone: i.tone, tone2: i.tone2, a: i.a ?? 1, ticks: i.ticks, arrow: i.arrow, bars: i.bars, fill: i.fill, ends, label: i.text && { text: i.text, size: setting(i) } };
  },
  // Bowed from note to note. An interval is measured like a length: one stroke where it is counted from, two where it arrives, its name in a gap. It runs from the colour of its first note to that of its second. A broken bow is the same note in another octave. An arrow is a voice that moves, or the way a route goes.
  arc(b, a) {
    const A = note_(b, a.a), Z = note_(b, a.b), kind = a.kind, [from, to] = a.tones || [inkOf(A), inkOf(Z)], tone = kind === 'octave' || kind === 'interval' ? from : kind === 'route' ? 'ink' : a.tone, far = kind === 'interval' && to !== from ? to : null, named = kind === 'interval' && a.text, half = kind === 'step' && a.text === 'H';
    return { kind: 'arc', path: a.path, ends: [a.a, a.b], rim: [A, Z], role: a.tone, oct: kind === 'octave', w: kind === 'octave' || kind === 'shift' || kind === 'step' && !half ? PEN.fine : kind === 'voice' || named || half || kind == null ? PEN.firm : PEN.line, dash: kind === 'octave' ? [1.15, 1.05] : null, tone, tone2: far, a: kind === 'octave' ? .85 : kind === 'step' && !half ? .8 : 1, arrow: a.arrow, bars: named ? [1, 2] : null, label: a.text && { text: a.text, size: TYPE.text, p: a.mid, over: a.over, weight: kind === 'step' ? half ? 700 : 560 : undefined } };
  },
  // The way something is played: a dot where it starts, a low hop along a string, straight across them, an arrowhead where it lands. It is pale where it is only planned, and inked as each of its notes is heard.
  route(b, i) {
    const P = i.at || i.pts.map(q => b.at(...q)), path = [P[0]], stops = [0]; for (let k = 1; k < P.length; k++) { const [a, z] = [P[k - 1], P[k]]; if (Math.abs(a[1] - z[1]) < 1 && Math.abs(a[0] - z[0]) > 9) path.push(...curve([a, [(a[0] + z[0]) / 2, a[1] - 5.2], z]).slice(1)); else path.push(z); stops.push(total(path)); }
    return { kind: 'line', path, stops, own: true, w: pen(i.w ?? 'firm'), tone: i.tone || 'ink', a: i.a ?? 1, arrow: true, start: true, plan: i.plan ?? .3, ends: i.at ? i.ends : [i.pts[0], i.pts.at(-1)], played: i.pts };
  },
  // One hand's grip, as the line round it.
  grip(b, i) { const P = (i.at || i.cells.map(q => b.at(...q))), path = hull(P, i.r ?? 6.1); return { kind: 'line', path, closed: true, own: true, w: pen(i.w ?? 'line'), tone: i.tone || 'ink', a: i.a ?? 1, fill: i.fill, label: i.text && { text: i.text, size: setting(i) } }; },
  // Many straight lines that are one thing, such as the frets of a drawn neck. They are there at once.
  lines: (b, i) => ({ kind: 'cross', tone: i.tone || 'ink', len: 1, prims: i.at.map(l => ({ k: 'stroke', pts: l, w: pen(i.w), dash: i.dash, a: i.a ?? 1, flat: true })) }),
  wash: (b, i) => ({ kind: 'wash', tone: i.tone, prims: [{ k: 'area', rings: around(b, i.cells), a: i.a ?? (b.scene.night ?? b.night ? .16 : .13) }], len: 1 }),
  area: (b, i) => ({ kind: 'wash', tone: i.tone, prims: [{ k: 'area', rings: [i.round ? soften(i.at, i.round) : i.at], a: i.a ?? .14 }], len: 1 }),
  text: (b, i, z) => ({ kind: 'text', tone: i.tone || 'ink', a: i.a ?? 1, label: { text: String(i.text), size: setting(i) * (i.p && i.t !== 'text' ? 1 : z.k), p: i.p || b.at(i.s, i.f), weight: i.weight, face: i.face === 'serif' ? 'FaceNews' : i.face, align: i.align } }),
  cross(b, i) { const [x, y] = i.p || b.at(i.s, i.f), d = 1.55, l = (dx, dy, from, to) => ({ k: 'stroke', pts: [[x - dx, y - dy], [x + dx, y + dy]], w: PEN.firm, a: .8, from, to }); return { kind: 'cross', tone: 'ink', len: 6, prims: [{ k: 'shape', p: [x, y], shape: 0, r: 2.7, w: 0, cut: 0, strings: true }, l(d, d, 0, .5), l(-d, d, .5, 1)] }; },
  dot: (b, i) => ({ kind: 'dot', tone: i.tone || 'ink', len: 2, prims: [{ k: 'shape', p: i.p || b.at(i.s, i.f), shape: i.shape || 0, r: i.r ?? .95, w: 0, a: i.a ?? 1 }] }),
  ring(b, i) { const t = i.p ? null : b.find(i.s, i.f); return { kind: 'ring', tone: i.tone || 'ink', len: 30, note: t, prims: ring(i.p || b.at(i.s, i.f), i.r ?? ringAt(t), i.kind) }; },
  name(b, i) { const p = i.p || b.at(i.s, i.f), t = i.p ? null : b.find(i.s, i.f); return { kind: 'note', tone: i.tone || 'ink', len: 25, prims: [{ k: 'shape', p, shape: 0, r: 3.9, w: 0, cut: t && !t.solid && t.shape ? 1.0 : .4, strings: true }, ...(i.ring === false ? [] : [{ k: 'shape', p, shape: 0, r: 3.9, w: i.soon ? PEN.line : PEN.fine, dash: i.soon ? [1.25, .79] : null }]), type(p, i.text, wide(i.text, 3.36), i.soon ? 560 : 640, { from: .25, to: .85 })] }; }
};
export const signOf = (b, i, z = sizes(9)) => prims(b, { key: i.t + JSON.stringify([i.s, i.f, i.p, i.kind, i.text, i.soon]), item: i, ...SIGNS[i.t](b, i, z) });

// ---- Everything printed in a picture ----
export function signsOf(b, z = sizes(9)) {
  const raw = [], put = (key, m, more) => { if (m) raw.push({ key, ...m, ...more }); }, own = i => ({ item: i, layer: i.layer });
  for (const i of b.scene.ink) if (i.t !== 'arc' && SIGNS[i.t]) put(i.t[0] + JSON.stringify(i), SIGNS[i.t](b, i, z), own(i)); for (const a of b.arcs) put('a' + JSON.stringify([a.a, a.b, a.text, a.tone, a.arrow, a.kind, a.layer]), SIGNS.arc(b, a), own(a));
  for (const i of b.scene.drawn || []) if (SIGNS[i.t]) put('d' + (i.id ?? JSON.stringify(i)), SIGNS[i.t](b, i, z), own(i));
  for (const t of b.printed) put('n' + [t.p, t.role, t.label, t.sub, t.hue, t.dim, t.ring === 'next'], note(t, z, b.scene.home), { note: t });
  for (const t of b.all) { if (t.ring) put('r' + [t.p, t.solid, t.ring, t.shape], { kind: 'ring', tone: 'ink', len: 30, prims: ring(t.p, ringAt(t), t.ring) }, { note: t }); if (t.homeCue && t.shape === 2) put('c' + [t.p, t.solid, t.ring, t.shape], { kind: 'cue', tone: 'home', len: 6, prims: [{ k: 'stroke', pts: cueAt(t), w: PEN.bold }] }, { note: t }); }
  return compose(b, raw, z).map(m => prims(b, m)).filter(m => m.prims.length);
}

// ---- Fitting them together ----
// One neck can carry everything at once if it is never all equally loud. Each picture laid over another is a layer, 0 in front. A layer further back is printed paler, with a finer pen, and passes under what lies before it: its lines are lifted there, as a road is drawn where it goes under a bridge.
const LANE = 1.35, BACK = [1, .68, .60, .54, .50, .46], AIR = .45;
const roomOf = t => isDot(t) ? 1.45 : t.solid || t.ring ? Math.max(5.0, t.ring ? ringAt(t) + (t.ring === 'same' ? 1.6 : .65) : 0) : t.role === 'passing' ? 3.3 : 4.75;      // how near a line may come to the middle of a note it does not belong to
const bodyOf = t => isDot(t) ? .95 : t.ring ? ringAt(t) + (t.ring === 'same' ? 1.2 : .2) : t.solid ? [4.05, 4.72, 4.8, 4.42][t.shape] : t.role === 'passing' ? 2.8 : [4.05, 4.6, 4.75, 4.35][t.shape];      // how far the note itself reaches: a line that only passes beside it is not lifted
const rimOf = t => !t ? 5.6 : isDot(t) ? 2.1 : t.ring ? ringAt(t) + (t.ring === 'same' ? 1.75 : .8) : t.solid ? [4.05, 4.75, 4.95, 4.45][t.shape] + .95 : t.role === 'passing' ? 3.6 : [3.95, 4.3, 4.5, 4.2][t.shape] + .75;      // where a bow that belongs to it stops
function compose(b, raw, z) {
  const layers = [...new Set(raw.map(m => m.layer ?? -1))].sort((p, q) => (q === b.scene.front) - (p === b.scene.front) || p - q), lines = raw.filter(m => m.path && !m.band); for (const m of raw) { m.level = m.layer == null ? 0 : Math.max(0, layers.indexOf(m.layer) - (layers[0] === -1 ? 1 : 0)); m.fade = BACK[Math.min(m.level, BACK.length - 1)]; if (m.path && !m.band && m.level) m.w = thinner(m.w, Math.min(2, m.level)); }
  // Lines that join the same two notes run side by side, always as far apart, whatever the angle.
  const sets = new Map(); for (const m of lines) if (m.edge) { const k = m.edge.map(String).sort().join(); sets.has(k) ? sets.get(k).push(m) : sets.set(k, [m]); }
  for (const l of sets.values()) if (l.length > 1) { l.sort((p, q) => p.level - q.level || (p.ticks || 0) - (q.ticks || 0)); const e = l[0].path, u = hyp(e[1][0] - e[0][0], e[1][1] - e[0][1]) || 1, n = [-(e[1][1] - e[0][1]) / u, (e[1][0] - e[0][0]) / u]; l.forEach((m, i) => { const d = (i - (l.length - 1) / 2) * LANE; m.lane = l.length; m.path = m.path.map(([x, y]) => [x + n[0] * d, y + n[1] * d]); }); }
  // Words. Each has a box nothing else may enter. One that would cover a note or another word moves along its line, or a little aside; behind the front layer it is left out if there is no room at all.
  const notes = b.all.map(t => ({ t, p: t.p, r: roomOf(t) })), boxes = b.fixed?.boxes ? [...b.fixed.boxes] : [], half = l => [breadth(l.text, l.size) / 2 + .3, l.size * .36 + .3], free = (q, [w, h], own) => { let v = 9; for (const n of notes) if (Math.abs(n.p[0] - q[0]) < w + 9 && Math.abs(n.p[1] - q[1]) < h + 9) v = Math.min(v, hyp(Math.max(0, Math.abs(q[0] - n.p[0]) - w), Math.max(0, Math.abs(q[1] - n.p[1]) - h)) - (n.t.ring ? ringAt(n.t) + (n.t.ring === 'same' ? 1.3 : .35) : isDot(n.t) ? 1 : n.t.solid ? 4.5 : n.t.role === 'passing' ? 2.7 : 4.1)); for (const o of boxes) if (o.of !== own) v = Math.min(v, Math.max(Math.abs(q[0] - o.p[0]) - w - o.w, Math.abs(q[1] - o.p[1]) - h - o.h)); return v; };
  for (const t of b.all) if (t.homeCue && t.shape === 2) { const [p, q] = cueAt(t); boxes.push({ p: [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], w: Math.abs(p[0] - q[0]) / 2 + .4, h: Math.abs(p[1] - q[1]) / 2 + .4, cue: true }); }
  for (const m of raw.filter(m => m.label).sort((p, q) => p.level - q.level || (p.kind === 'text') - (q.kind === 'text'))) {
    const l = m.label; if (m.level) l.size = Math.max(TYPE.small, l.size * .85); const h = half(l), L = m.path && lengths(m.path), at = t => { const p = point(m.path, L.at(-1) * t, L); return [p[0], p[1]]; }; if (l.align) l.p = [l.p[0] + (l.align === 'left' ? 1 : l.align === 'right' ? -1 : 0) * (h[0] - .3), l.p[1]];
    const first = l.p ?? at(.5); let best = first, room = free(first, h, m); if (room < .15 && (m.level || m.kind !== 'text' || !m.item?.p)) { const tries = m.path && !l.over ? [.45, .55, .4, .6, .35, .65, .3, .7, .25, .75].map(at) : []; for (const d of m.path && !l.over ? [2.9, -2.9] : [1.2, 2.4, 3.6, 4.8]) for (const [x, y] of m.path && !l.over ? [[0, 1]] : [[1, 0], [-1, 0], [0, -1], [0, 1]]) tries.push([first[0] + x * d, first[1] + y * d]); for (const q of tries) { const v = free(q, h, m); if (v > room + .05) { room = v; best = q; if (v >= .15) break; } } }
    if (room < -.2 && m.level) { m.label = null; if (!m.path) m.gone = true; continue; } l.p = best; boxes.push({ p: best, w: h[0], h: h[1], of: m });
  }
  // Where each line may run. It keeps off notes that are not its own, off words, and passes under every line of a layer before it.
  const over = new Map(), cell = (x, y) => (x >> 2) * 4096 + (y >> 2), near = (x, y) => { const o = []; for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) { const l = over.get(cell(x + i * 4, y + j * 4)); if (l) o.push(...l); } return o; }, deep = new Set(lines.map(m => m.level)).size > 1;
  for (const m of [...lines].sort((p, q) => p.level - q.level)) {
    if (m.closed) m.path = [...m.path, m.path[0]]; const L = lengths(m.path), end = L.at(-1), off = q => { let d = 1e9; for (let i = 1; i < m.path.length; i++) { const [x, y] = m.path[i - 1], ex = m.path[i][0] - x, ey = m.path[i][1] - y, t = Math.max(0, Math.min(1, ((q[0] - x) * ex + (q[1] - y) * ey) / (ex * ex + ey * ey || 1))); d = Math.min(d, hyp(q[0] - x - ex * t, q[1] - y - ey * t)); } return d; };
    const e = m.w / 2, mine = m.rim || (m.own ? notes.filter(n => off(n.p) < 6.4).map(n => n.t) : []), tight = m.rim && !m.arrow && !m.dash && end < 14, stops = tight ? [3.4, 3.4] : m.rim ? mine.map(rimOf) : m.start ? [m.path[0], m.path.at(-1)].map(q => { const n = notes.find(n => hyp(n.p[0] - q[0], n.p[1] - q[1]) < 1); return n ? rimOf(n.t) : 0; }) : [], walls = notes.map(n => ({ ...n, d: off(n.p) })).filter(n => n.d < bodyOf(n.t) + .3 + e && !mine.includes(n.t) && !(n.t.solid && n.d < (m.closed ? 2.6 : m.lane ? m.lane * LANE / 2 + .3 : 1))).map(n => n.d < (m.closed ? 2.6 : 1) ? { ...n, r: Math.min(n.r, rimOf(n.t) - .2) } : n), words_ = boxes.filter(o => off(o.p) < o.w + 2 && !(o.of === m && m.label?.over));
    m.L = end; m.l = L; m.runs = runs(m.path, q => walls.every(n => hyp(q[0] - n.p[0], q[1] - n.p[1]) > n.r + e) && words_.every(o => Math.max(Math.abs(q[0] - o.p[0]) - o.w, Math.abs(q[1] - o.p[1]) - o.h) > .25 + e) && !(deep && m.level && near(q[0], q[1]).some(o => o.level < m.level && hyp(q[0] - o.x, q[1] - o.y) < o.e + e + AIR)), stops[0] ?? 0, end - (stops[1] ?? 0), m.dash ? .6 : .9);
    if (deep) for (let l = 0; l <= end; l += .5) { const p = point(m.path, l, L), k = cell(p[0], p[1]), o = { x: p[0], y: p[1], e, level: m.level }; if (m.runs.some(r => l >= r[0] && l <= r[1])) over.has(k) ? over.get(k).push(o) : over.set(k, [o]); }
  }
  const near_ = (m, q, r) => { const l = m.l; for (let i = 1; i < l.length; i++) { const [x, y] = m.path[i - 1], [u, v] = m.path[i]; if (Math.min(y, v) > q[1] + r || Math.max(y, v) < q[1] - r || Math.min(x, u) > q[0] + r || Math.max(x, u) < q[0] - r) continue; const t = Math.max(0, Math.min(1, ((q[0] - x) * (u - x) + (q[1] - y) * (v - y)) / ((u - x) ** 2 + (v - y) ** 2 || 1))), at = l[i - 1] + (l[i] - l[i - 1]) * t; if (hyp(q[0] - x - (u - x) * t, q[1] - y - (v - y) * t) < r && m.runs.some(([s, e]) => at > s - r && at < e + r)) return true; } return false; };
  // An inlay is only a landmark, so it gives way to any line or word that comes too near.
  if (b.fixed) for (const p of b.fixed.prims) if (p.inlay) p.hidden = boxes.some(o => o.of && Math.abs(o.p[0] - p.p[0]) < o.w + .8 && Math.abs(o.p[1] - p.p[1]) < o.h + .8) || lines.some(m => near_(m, p.p, 1.25)); return raw.filter(m => !m.gone);
}

// ---- From signs to things to print ----
function prims(b, m) {
  if (m.prims) { if (m.fade < 1) m.prims = m.prims.map(p => p.cut == null ? { ...p, a: (p.a ?? 1) * m.fade } : p); return m; } const out = m.prims = [], a = (m.a ?? 1) * (m.fade ?? 1), l = m.label, L = m.path && lengths(m.path), end = L?.at(-1), T = l || m.arrow ? .92 : 1;
  if (m.band) { m.len = end; out.push({ k: 'stroke', pts: m.path, w: m.w, a, tint: true }); return m; }
  if (m.fill) out.push({ k: 'area', rings: [m.path.slice(0, -1)], a: (m.fill === true ? .13 : m.fill) * (m.fade ?? 1) });
  if (m.path) {
    m.len = end; const last = m.runs.at(-1)?.[1] ?? 0, tip = m.arrow && m.runs.length;
    for (const [s0, s1] of m.runs) { const z = tip && s1 === last ? Math.max(s0 + .4, s1 - 1.75 * HEADS(m.w) - m.w / 2 + .03) : s1 /* as far as the notch in the arrowhead */, d = m.dash && dashes(z - s0, m.dash), whole = m.closed && s0 < .01 && s1 > end - .01; out.push({ k: 'stroke', pts: whole ? m.path.slice(0, -1) : part(m.path, s0, z, L), closed: whole, w: m.w, dash: d, a, from: s0 / end * T, to: z / end * T, u: [s0 / end, z / end] }); }
    if (tip) { const p = point(m.path, last - .95 * HEADS(m.w), L), q = point(m.path, last - 1.6, L), r = point(m.path, last, L); out.push({ k: 'poly', pts: arrow([p[0], p[1]], Math.atan2(r[1] - q[1], r[0] - q[0]), HEADS(m.w)), a, from: .92, to: 1 }); }
    if (m.start && m.runs.length) { const p = point(m.path, m.runs[0][0], L); out.push({ k: 'shape', p: [p[0], p[1]], shape: 0, r: .85, w: 0, a, from: 0, to: .02 }); }
    const bar = (at, dir, n) => { for (let i = 0; i < n; i++) { const p = point(m.path, at + dir * i * 1.05, L); out.push({ k: 'stroke', pts: [[p[0] - p[3] * 1.15, p[1] + p[2] * 1.15], [p[0] + p[3] * 1.15, p[1] - p[2] * 1.15]], w: m.w, a, from: Math.max(0, at / end * T - .02), to: Math.min(1, at / end * T + .04), end: dir < 0 ? 1 : 0 }); } }; if (m.bars && m.runs.length) { bar(m.runs[0][0], 1, m.bars[0]); bar(last, -1, m.bars[1]); }
    if (m.ticks) { const r = m.runs.reduce((p, q) => q[1] - q[0] > p[1] - p[0] ? q : p, [0, 0]), long = m.lane ? LANE / 2 - .13 : .9; for (let i = 0; i < m.ticks; i++) { const p = point(m.path, (r[0] + r[1]) / 2 + (i - (m.ticks - 1) / 2) * 1.0, L); out.push({ k: 'stroke', pts: [[p[0] - p[3] * long, p[1] + p[2] * long], [p[0] + p[3] * long, p[1] - p[2] * long]], w: PEN.fine, a, from: .5, to: .6 }); } }
  }
  if (l?.p) { const w = breadth(l.text, l.size); out.push({ k: 'box', a: [l.p[0] - w / 2 - .45, l.p[1] - l.size * .36 - .45], b: [l.p[0] + w / 2 + .45, l.p[1] + l.size * .36 + .45], r: .9, cut: 0, strings: true, from: .45, to: .85 }, type(l.p, l.text, l.size, l.weight ?? (m.path ? 640 : 600), { face: l.face, far: !!m.tone2, a: m.path ? m.fade : a, from: m.path ? .45 : 0, to: m.path ? .85 : 1 })); m.len ??= w; }
  return m;
}
const HEADS = w => Math.max(.8, Math.min(1.25, w / PEN.firm)), dashes = (len, [on, off]) => { const n = Math.max(1, Math.round((len + off) / (on + off))), k = (len + off) / (n * (on + off)); return [on * k, off * k]; };      // a broken line begins and ends with a whole dash

// How far along the neck each part of a mark reaches, left and right.
export const breadths = m => m.prims.map(p => { const e = Math.max(...[p.w || 0].flat()) / 2, l = p.k === 'area' ? p.rings.flat() : p.pts || (p.k === 'box' ? [p.a, p.b] : [p.p]), o = p.k === 'type' ? breadth(p.text, p.size) / 2 : (p.r || 0) * 1.1 + e; return [Math.min(...l.map(q => q[0])) - o, Math.max(...l.map(q => q[0])) + o]; });

// ---- A mark on its way ----
const mid2 = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)];
// Its outline k of the way from where it was to where it belongs.
export function between(m, was, k) {
  const path = m.path && was.path ? (() => { const l = lengths(m.path), L = l.at(-1) || 1, o = lengths(was.path), O = o.at(-1); return m.path.map((q, i) => mid2(point(was.path, O * l[i] / L, o), q, k)); })() : m.path;
  return { ...m, path, prims: m.prims.map((p, i) => { const o = was.prims[i]; if (o?.k !== p.k) return p; return { ...p, ...(p.p && o.p && { p: mid2(o.p, p.p, k) }), ...(p.pts && o.pts?.length === p.pts.length && { pts: p.pts.map((q, j) => mid2(o.pts[j], q, k)) }), ...(p.k === 'box' && { a: mid2(o.a, p.a, k), b: mid2(o.b, p.b, k) }) }; }) };
}
// Whether two outlines are the same to a twentieth of a millimetre.
export function stands(a, b) { const at = p => p.k === 'box' ? [p.a, p.b] : p.p ? [p.p] : p.pts || []; return a.prims.length === b.prims.length && a.prims.every((p, i) => { const q = b.prims[i], u = at(p), v = at(q); return p.k === q.k && u.length === v.length && u.every((x, j) => hyp(x[0] - v[j][0], x[1] - v[j][1]) < .05); }); }
// A thin bowed line that belongs to nothing printed.
export const bowed = (a, z, k, key) => { const c = [(a[0] + z[0]) / 2 - (z[1] - a[1]) * k * 2, (a[1] + z[1]) / 2 + (z[0] - a[0]) * k * 2], path = curve([a, c, z]); return { key, kind: 'line', tone: 'ink', len: total(path), path, prims: [{ k: 'stroke', pts: path, w: [PEN.fine, PEN.hair] }] }; };

// ---- What never changes ----  Nut, inlays, numbers, string names and capo. Every string's number and letter stand beyond the nut, or down the edge of the picture when the nut is out of sight, wherever that column covers the fewest notes.
export const FIRST_MARK = 1;      // all of this is mark 0
export function fixed(b, pmin, psize, z = sizes(9)) {
  const { scene, X, row } = b, n = scene.strings.length, fr = scene.frets, bot = (n - 1) * GAP + 2.6, prims = [], boxes = [], e0 = pmin[0] + 4.6, e1 = pmin[0] + psize[0] - 5.6, home = X(-16.2), busy = x => b.all.filter(m => !m.loose && Math.abs(m.p[0] - x) < 8.4), dir = b.left ? -1 : 1, side = -dir; let x = home;
  if (home < e0 + 3 || home > e1 - 3) { const start = b.left ? e1 : e0; let best = 1e9; for (let k = 4; k < 22; k += .5) { const at = start + dir * k, near = Math.min(...Array.from({ length: fr.count + 1 }, (_, f) => Math.abs(X(b.wire(f)) - at))), c = busy(at).length * 4 + (near < 4 ? 1 : 0) + (Math.abs(at - X(0)) < 5 ? 5 : 0) + k * .03; if (c < best) { best = c; x = at; } } }
  const shut = x === home ? [] : busy(x), taken = s => shut.some(m => m.s === s), put = (a, q) => prims.push({ ...q, a }), word = (a, p, text, size, weight) => { put(a, type(p, text, size, weight)); boxes.push({ p, w: breadth(text, size) / 2 + .3, h: size * .36 + .3 }); }, stroke = (x0, y0, x1, y1, w) => ({ k: 'stroke', pts: [[x0, y0], [x1, y1]], w, flat: true, under: true }), dot = (f, y) => put(1, { k: 'shape', p: [X(b.centre(f)), y], shape: 0, r: .46, w: 0, under: true, inlay: true });
  put(1, stroke(X(0), -2.6, X(0), bot, .62)); const mid = (n - 1) / 2 * GAP, off = n < 5 ? .5 * GAP : GAP, clearOf = y => n % 2 ? y + GAP / 2 : y; for (const f of fr.single) dot(f, clearOf(mid)); for (const f of fr.double) { dot(f, clearOf(mid) - off); dot(f, clearOf(mid) + (n % 2 ? 0 : off)); }
  for (let f = 1; f <= fr.count; f++) { const s = fr.single.includes(f) || fr.double.includes(f) || f === fr.capo; word(z.firm(s ? .9 : .84), [X(b.centre(f)), bot + 6.0], f, s ? z.least(3.0) : z.least(2.5), s || z.real < 9 ? 620 : 520); }
  scene.strings.forEach((t, s) => { if (taken(s)) return; const y = row(s) * GAP; prims.push(x === home ? { k: 'box', a: [x - 4, y - 2], b: [x + 4, y + 2], cut: 0, strings: true } : { k: 'box', a: [x + (dir > 0 ? -30 : -4), y - 2], b: [x + (dir > 0 ? 4 : 30), y + 2], cut: 0, strings: true }); word(z.firm(.94), [x - side * 1.55, y], t.name, z.grow(2.9), z.real < 9 ? 620 : 580); word(z.firm(.88), [x + side * 1.95, y], n - s, z.least(2.5), z.real < 9 ? 620 : 540); });
  if (fr.capo) put(.9, { ...stroke(X(b.wire(fr.capo) - 3.4), -4.2, X(b.wire(fr.capo) - 3.4), (n - 1) * GAP + 4.2, 3.0), flat: false });
  return { prims, boxes, names: [x, shut.map(m => m.s).sort().join('')], away: x === home ? 1e6 : x };
}
