// From a scene (see SCENE.md) to millimetres and artwork. x runs along the neck from the nut, y down the sheet from the top string.
export const GAP = 12.1, keyOf = (s, f) => s * 32 + f;
// How the frets close up towards the bridge. True is a real neck, compressed is half that, even is a ruler.
const SPACING = { even: [1 - 1e-6, 16.1], compressed: [2 ** (-1 / 24), 16.1], true: [2 ** (-1 / 12), 19.4] };
export function frets(spacing) {
  const [Q, W] = SPACING[spacing] ?? SPACING.compressed, wire = f => W * Q ** -11 * (1 - Q ** f) / (1 - Q), across = f => W * Q ** (f - 12);
  return { wire, across, centre: f => f ? wire(f) - across(f) / 2 : -6.7, fretAt: x => x < -.8 ? 0 : Math.max(1, Math.ceil(Math.log(Math.max(1e-6, 1 - x * (1 - Q) / (W * Q ** -11))) / Math.log(Q))) };
}

// ---- Colours ----  Linear reflectances for ink, by day and by night. Box and degree colours are the app's own.
const hex = h => [1, 3, 5].map(i => { const v = parseInt(h.slice(i, i + 2), 16) / 255; return v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; });
const BOX = { C: ['#7A53B4', '#C3A5F9'], A: ['#0B7B7E', '#63CACD'], G: ['#4E7B1E', '#9FC67F'], E: ['#596E86', '#A7B9CE'], F: ['#596E86', '#A7B9CE'], D: ['#AC3A75', '#F694C0'], n5: ['#756F1D', '#C0BB76'], n6: ['#A05338', '#EAA48C'], other: ['#6B6B6B', '#A6A6A6'] };
['C', 'A', 'G', 'E', 'D'].forEach((k, i) => { BOX['n' + i] = BOX[k]; }); const HUE = { 2: ['#ECC65E', '#F0CD6E'], 3: ['#267D4B', '#2E8B57'], 4: ['#145C69', '#1D7280'], 5: ['#94B6F0', '#9EBDF2'], 6: ['#563288', '#6941A0'], 7: ['#B53E7B', '#C94C8C'] };
const SN = +(globalThis.location && new URLSearchParams(location.search).get('stockn') || .8); export const STOCK = [[.478, .446, .399], [.0206, .0192, .0176].map(v => v * SN)];      // the same two stand in stock() in trace.wgsl
const INK = { ink: [[.0085, .0070, .0058], [.624, .552, .423]], grid: [[.165, .136, .104], [.266, .227, .168]], home: [[.0045, .0215, .1650], [.266, .456, .888]], root: [[.325, .0245, .0042], [1, .195, .098]], colour: [[.0060, .0940, .0360], [.180, .640, .340]], first: [[.218, .0800, .0022], [.860, .500, .070]], second: [[.0820, .0215, .2350], [.500, .300, .900]], warp: [[.0480, .0300, .0180], [.500, .430, .315]], sand: [[.360, .220, .060], [.560, .430, .230]], sage: [[.120, .260, .110], [.260, .440, .290]], mist: [[.090, .200, .400], [.270, .400, .600]], paper: STOCK };      // warp: the neck's own brown. first and second: the two of any pair, such as two inversions, two blocks or two ranges. sand, sage and mist: what a chord does, home, away and tension, as on the original's coloured papers
// By day an ink stands on pale paper, so a colour that is too light for that is printed deeper: the same colour, more of it. PALE is the most light it may throw back: four to one against the paper.
const PALE = .075, bright = c => .2126 * c[0] + .7152 * c[1] + .0722 * c[2], deep = c => { const k = Math.min(1, PALE / bright(c)); return c.map(v => v * k); };
export function tone(name, night) { const i = night ? 1 : 0; if (INK[name]) return INK[name][i]; const c = name?.startsWith('box:') ? (BOX[name.slice(4)] || BOX.other)[i] : name?.startsWith('hue:') ? (HUE[name.slice(4)] || HUE[2])[i] : null; return !c ? INK.ink[i] : night ? hex(c) : deep(hex(c)); }
// The ivory is a bone colour, not a white: a white hides the window's reflection and the glaze thinning at the rim.
// Glazes: the colour of the slip, the lamp inside it and the light it throws along the paper. Every letter is dark: a pale one drowns when its piece sounds.
const IVORY = globalThis.location && new URLSearchParams(location.search).get('iv')?.split(',').map(Number);      // ?iv=.6,.57,.52 tries another ivory
// A dark letter needs a glaze about as light as the root's orange, so a middle colour is brightened, then paled, until it is.
const lift = (c, y, DEEP) => { const k = Math.min(DEEP / y, .90 / Math.max(...c)), t = Math.max(0, (DEEP - y * k) / (1 - y * k)); return c.map(v => v * k + (1 - v * k) * t); };
// The seven Degree colours: light enough for a dark letter (4.8 or better beside it, day and night), and far enough apart for an eye that sees red and green alike. Steps 4, 5 and 7 are set by hand for that, and 6 stays deep.
const WARM = globalThis.location && new URLSearchParams(location.search).get('warm')?.split(',').map(Number);
const CLAY = { 4: [.02, .30, .30], 5: [.62, .76, .95], 7: [.92, .28, .52] };
// How far each lamp reddens as it fades, 1 as a real filament does: ivory, root, home, colour, then the Degree colours. The blue only a little, or it would stop being blue.
export const EMBER = [.95, .85, .30, .55, .8, .5, .4, .4, .4, .7];
export function glazes(night) {
  const n = night, gold = (w, k) => w.map((v, i) => 1.5 * (v * (1 - k) + k * Math.max(...w) * [1, .84, .60][i])), g = (skin, warm, low, glass = 1, heart = gold(warm, .3), rim = .15) => [...skin, 0, ...warm, glass, ...low, rim, ...heart, 0];
  // Each lamp has a pale heart and a deeper light round it, so a sounding piece runs from hot in the middle to its own rich colour at the rim, as a paper lantern does.
  const out = [g(IVORY || (n ? [.665, .540, .345] : [.94, .895, .79]), WARM || (n ? [.145, .066, .020] : [.085, .046, .016]), [1, .66, .32], n ? 1 : .55, WARM ? undefined : n ? [.24, .168, .098] : [.26, .205, .145], n ? .18 : .15),
    g(n ? [.970, .135, .014] : [.975, .135, .020], n ? [.95, .32, .020] : [.76, .26, .016], n ? [1, .20, .05] : [1, .36, .07], n ? .9 : .85, n ? [1.5, .95, .13] : [1.5, .95, .14], n ? .12 : .14),
    g(n ? [.050, .310, .930] : [.060, .340, .940], n ? [.17, .28, .50] : [.18, .30, .525], [.16, .46, 1], .9, n ? [.50, .57, .74] : [.54, .62, .80], .15),
    g(n ? [.012, .405, .130] : [.016, .540, .185], n ? [.21, .16, .06] : [.125, .10, .04], [.12, .62, .27], 1.4, n ? [1.1, .36, .12] : [1.1, .46, .14], n ? .12 : .14)];
  for (let d = 2; d < 8; d++) { const c = hex(HUE[d][n ? 1 : 0]), lum = c => .2126 * c[0] + .7152 * c[1] + .0722 * c[2], y = lum(c), m = Math.max(...c), deep = d === 6 ? .245 : .28, body = CLAY[d] ?? (y < deep ? lift(c, y, deep) : c);
    out.push(g(body.map(v => Math.max(.02, Math.min(.95, v))), (d === 3 ? [.10, .14, .14] : d === 5 ? (n ? [.088, .076, .070] : [.052, .045, .042]) : d === 6 ? [.17, .27, .11] : y > .3 ? [.22, .15, .07] : [.42, .33, .20]).map(v => v * 1.6), c.map(v => Math.max(.03, v / m)), .85)); } const T = globalThis.location && new URLSearchParams(location.search); if (T) out.forEach((o, i) => { for (const [k, at] of [['sk', 0], ['wa', 4], ['gl', 7], ['lo', 8], ['rm', 11], ['he', 12]]) T.get(k + i)?.split(',').forEach((v, j) => { o[at + j] = +v; }); }); return new Float32Array(out.flat());
}      // ?sk1=.8,.2,.1 tries another slip, wa the lamp, gl the depth of the glass, lo the light on the paper, rm how much of the lamp reaches the rim, he the heart of the lamp: 0 ivory, 1 root, 2 home, 3 colour, 4 to 9 the Degree colours
const GLAZE = { tone: 0, root: 1, home: 2, colour: 3 }, SHAPE = { root: 2, home: 1, colour: 3, other: 3 };

// ---- Layout ----  scene.loose holds pieces that lie on the paper away from the strings, each with its own place p in millimetres: an idea's picture over the neck. They are lit, glow and answer like any other.
export function layout(scene, state) {
  const { wire, across, centre, fretAt } = frets(scene.frets.spacing), n = scene.strings.length, left = state.hand === 'left', row = s => state.top === 'thick' ? s : n - 1 - s, X = x => left ? -x : x, at = (s, f) => [X(centre(f)), row(s) * GAP], fr = scene.frets, open = fr.from === 0;
  const all = [...scene.notes, ...(scene.loose || [])].map(t => { const quiet = !t.solid && (t.role === 'rest' || t.role === 'passing'); return { ...t, key: keyOf(t.s, t.f), p: t.p ?? at(t.s, t.f), shape: SHAPE[t.role] ?? 0, glaze: t.role === 'degree' ? 2 + (t.hue || 2) : GLAZE[t.role] ?? 0, quiet }; });
  const pieces = all.filter(t => t.solid), printed = all.filter(t => !t.solid), a = open ? -(scene.notes.some(t => t.f === 0 && t.solid) ? 13 : 12.2) - 7.8 : wire(fr.from - 1) - 1.2, z = wire(fr.to) + 2.6, ends = [X(a), X(z)].sort((p, q) => p - q);
  const arcs = scene.ink.filter(i => i.t === 'arc').map(i => ({ ...i, ...bow(at(...i.a), at(...i.b), all, i, (n - 1) * GAP + 5.6), ka: keyOf(...i.a), kb: keyOf(...i.b) }));
  for (const a of arcs) Object.defineProperty(a, 'dash', { get: a.dashes });      // only worked out if a check asks for it
  const text = scene.ink.filter(i => i.t === 'text').map(i => [(i.p || at(i.s, i.f))[1], (i.size || 3) * .55 + 1]), top = Math.min(-9.5, ...text.map(([y, r]) => y - r)), low = Math.max((n - 1) * GAP + 12.5, ...text.map(([y, r]) => y + r));
  return { scene, state, wire, across, centre, n, left, row, X, at, all, pieces, printed, arcs, box: [ends[0], top, ends[1], low], find: (s, f) => all.find(t => t.s === s && t.f === f),
    pick: (x, y) => { const r = Math.round(y / GAP), s = state.top === 'thick' ? r : n - 1 - r, f = fretAt(X(x)); return r < 0 || r >= n || f > fr.count || X(x) < -14 ? null : { s, f }; } };
}
// An arch between two stops that bends whichever way covers the fewest others and stays off the fret numbers, cut into dashes that stop short of every mark.
function bow(A, C, all, o, low) {
  const dashed = o.kind === 'octave', len0 = Math.hypot(C[0] - A[0], C[1] - A[1]) || 1; let best = null; if (o.kind === 'step') o = { ...o, bend: 11.2 / len0 };      // a step along a string: always as high, so a whole step is plainly twice as long as a half
  const reach = all.filter(m => m.role !== 'rest' && Math.hypot(m.p[0] - A[0], m.p[1] - A[1]) > .1 && Math.hypot(m.p[0] - C[0], m.p[1] - C[1]) > .1 && Math.abs(m.p[0] * 2 - A[0] - C[0]) < Math.abs(A[0] - C[0]) + len0 + 12), at = (B, i) => { const t = i / 240, v = 1 - t; return [v * v * A[0] + 2 * v * t * B[0] + t * t * C[0], v * v * A[1] + 2 * v * t * B[1] + t * t * C[1]]; };
  for (const u of o.bend ? [o.bend] : [.20, -.20, .30, -.30, .12, -.12, .42, -.42]) {
    const k = C[0] > A[0] ? u : -u, B = [(A[0] + C[0]) / 2 + (C[1] - A[1]) * k, (A[1] + C[1]) / 2 - (C[0] - A[0]) * k]; let hit = 0;
    if (!o.bend) for (let i = 4; i <= 240; i += 4) { const [x, y] = at(B, i); if (y > low || y < -8) hit += 3; for (const m of reach) { const dx = x - m.p[0], dy = y - m.p[1]; if (dx * dx + dy * dy < 25) hit += m.solid ? 6 : 4; } }
    const cost = hit + Math.abs(u) * 40 + (u < 0 ? 1 : 0); if (!best || cost < best.cost) best = { cost, B };
  }
  const P = [[0, ...A]]; for (let i = 1; i <= 240; i++) { const [x, y] = at(best.B, i), q = P[i - 1]; P.push([q[0] + Math.hypot(x - q[1], y - q[2]), x, y]); }
  const len = P[240][0], short = o.arrow && all.some(m => m.ring && Math.hypot(m.p[0] - C[0], m.p[1] - C[1]) < .1) ? 1.1 : 0, pt = l => { let i = P.findIndex(q => q[0] >= l); if (i < 1) i = i < 0 ? 240 : 1; const a = P[i - 1], b = P[i], t = (l - a[0]) / Math.max(1e-6, b[0] - a[0]); return [a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; }, clear = q => !all.some(m => (m.role !== 'rest') && Math.hypot(q[0] - m.p[0], q[1] - m.p[1]) < (m.role === 'passing' ? 3.4 : 5.1)); const dashes = () => { const dash = [];
  if (!dashed && !o.arrow && len < 14) { const a = pt(3.4), b = pt(len - 3.4); dash.push([...a, ...b]); }
  else if (dashed) { const step = 2.1, n = Math.floor((len - 10.8 + 1.05) / step), from = (len - (n * step - 1.05)) / 2; for (let i = 0; i < n; i++) { const a = pt(from + i * step), b = pt(from + i * step + 1.05); if (clear(a) && clear(b)) dash.push([...a, ...b]); } }
  else for (let l = 5.6; l < len - 6 - short; l += .5) { const a = pt(l), b = pt(l + .52); if (clear(a) && clear(b)) dash.push([...a, ...b]); }
  return dash; };
  const e = pt(len - 5.6 - short), d = pt(len - 6.6 - short); const w = (o.text?.length || 0) * .95 + .6, short_ = !!(o.arrow && o.text && len - 12 < w * 2 + 5), free = q => Math.min(1.2, ...all.filter(m => m.role !== 'rest').map(m => Math.hypot(Math.max(0, Math.abs(q[0] - m.p[0]) - w), Math.max(0, Math.abs(q[1] - m.p[1]) - 1.75)) - (m.role === 'passing' ? 2.4 : 4.2)));      // the label slides along its arc until nothing covers it
  let mid = pt(len / 2), room = o.text ? free(mid) : 9; for (let k = 1; o.text && room < .4 && k < 14; k++) for (const e of [k, -k]) { const q = pt(len * (.5 + e * .025)), v = free(q); if (v > room + .15) { room = v; mid = q; } }
  if (short_) { const q = pt(len / 2); mid = [q[0], q[1] - 2.9]; }
  return { dashes, mid, over: short_, tip: [e, Math.atan2(e[1] - d[1], e[0] - d[0])], path: P.filter((_, i) => i % 3 === 0).map(q => [q[1], q[2]]) };
}

// ---- Lettering ----
export const wide = (t, y) => t.length < 2 ? y * 1.28 : t.length < 3 ? y * 1.08 : t.length < 4 ? y * .88 : y * .70;
export function words(t) {      // what is written on a piece or in a ring, and how large, in millimetres
  const text = String(t.label ?? ''), sq = t.solid && (t.shape === 1 || t.shape === 2) || !t.solid, y = t.role === 'passing' && !t.solid ? 2.25 : t.solid ? (sq ? 3.90 : 4.10) : 3.36; return { text, sub: t.sub == null || t.sub === '' ? '' : String(t.sub), size: wide([...text].join(''), y) };
}
// Sharps and flats come from their own face, drawn for a staff, so beside a letter each needs its own size, room and height (in letter heights).
const SIGN = { '♯': [.88, .055, .04], '♭': [.90, .06, 0], '𝄪': [1.9, .03, .19], '𝄫': [1.5, .04, .1] };
export function line(g, text, size, weight, dy = 0, face = 'FaceSans') {
  if (/[♯♭𝄪𝄫]/u.test(text)) {
    const k = size / 500, font = z => { g.font = `${weight} ${500 * z}px ${face}, FaceAcc`; }; font(1); const e = g.measureText('E'), base = (e.actualBoundingBoxAscent - e.actualBoundingBoxDescent) / 2, runs = text.match(/[♯♭𝄪𝄫]|[^♯♭𝄪𝄫]+/gu); let x = 0, l = 1e9, r = -1e9;
    const set = runs.map((t, i) => { const [z, side, up] = SIGN[t] || [1, 0, 0]; font(z); if (i) x += side * 500; const m = g.measureText(t), at = [t, z, x, base - up * 500]; l = Math.min(l, x - m.actualBoundingBoxLeft); r = Math.max(r, x + m.actualBoundingBoxRight); x += m.width + side * 500; return at; });
    g.save(); g.translate(0, dy); g.scale(k, k); for (const [t, z, at, y] of set) { font(z); g.fillText(t, at - (l + r) / 2, y); } return g.restore();
  }
  g.save(); g.translate(0, dy); g.scale(size / 500, size / 500); g.font = `${weight} 500px ${face}, FaceAcc`; const m = g.measureText(text), cap = g.measureText('E');
  g.fillText(text, (m.actualBoundingBoxLeft - m.actualBoundingBoxRight) / 2, /^[A-G0-9]$/.test(text) ? (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2 : (cap.actualBoundingBoxAscent - cap.actualBoundingBoxDescent) / 2); g.restore();
}
export function letter(g, w, weight) { if (!w.text) return; if (!w.sub) return line(g, w.text, w.size, weight); line(g, w.text, w.size * .74, weight, -w.size * .17); line(g, w.sub, Math.max(1.5, w.size * .46), weight, w.size * .36); }

// ---- Printing ----  What is printed, and how: signs.js, and plain.js for the plain neck. press.js prints the same for the traced one.
export { plate, stamp, inkOver } from './plain.js'; export { ringAt, FIRST_MARK } from './signs.js';

// The same outlines the tracer uses, in millimetres from the middle.
export function outline(x, y, shape) {
  if (shape === 0) return Math.hypot(x, y) - 4.05; const n = shape === 3 ? 16 : 6, a = shape === 3 ? [y, x * .8660254 + y * .5, x * .8660254 - y * .5] : shape === 2 ? [(x + y) * .70710678, (x - y) * .70710678] : [x, y];
  return a.reduce((s, v) => s + Math.abs(v) ** n, 0) ** (1 / n) - (shape === 3 ? 3.86 : 3.70);
}
// Exact distance to each letter's edge, in millimetres.
const cell = new Map(); export function glyph(w, n = 256, mm = 8) {
  const id = [w.text, w.sub, w.size, n].join('|'); if (cell.has(id)) return cell.get(id);
  const out = new Float32Array(n * n), c = new OffscreenCanvas(n, n), g = c.getContext('2d', { alpha: false, willReadFrequently: true }), f = new Float64Array(n), v = new Int32Array(n), z = new Float64Array(n + 1), d = new Float64Array(n);
  const run = (a, o, st) => {
    for (let q = 0; q < n; q++) f[q] = a[o + q * st]; let k = 0; v[0] = 0; z[0] = -1e20; z[1] = 1e20;
    for (let q = 1; q < n; q++) { let s; do { const p = v[k]; s = (f[q] + q * q - f[p] - p * p) / (2 * q - 2 * p); } while (s <= z[k] && --k > -1); k++; v[k] = q; z[k] = s; z[k + 1] = 1e20; }
    k = 0; for (let q = 0; q < n; q++) { while (z[k + 1] < q) k++; d[q] = (q - v[k]) ** 2 + f[v[k]]; } for (let q = 0; q < n; q++) a[o + q * st] = d[q];
  };
  g.fillStyle = '#000'; g.fillRect(0, 0, n, n); g.fillStyle = '#fff'; g.translate(n / 2, n / 2); g.scale(n / mm, n / mm); letter(g, w, 660);
  const px = g.getImageData(0, 0, n, n).data, A = new Float64Array(n * n), I = new Float64Array(n * n); for (let k = 0; k < n * n; k++) { const a = px[k * 4] / 255; A[k] = a <= 0 ? 1e10 : Math.max(0, .5 - a) ** 2; I[k] = a >= 1 ? 1e10 : Math.max(0, a - .5) ** 2; }
  for (const a of [A, I]) { for (let x = 0; x < n; x++) run(a, x, n); for (let y = 0; y < n; y++) run(a, y * n, 1); } for (let k = 0; k < n * n; k++) out[k] = Math.max(-3, Math.min(3, (Math.sqrt(A[k]) - Math.sqrt(I[k])) * mm / n)); cell.set(id, out); return out;
}
