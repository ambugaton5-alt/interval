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
const INK = { ink: [[.0085, .0070, .0058], [.624, .552, .423]], grid: [[.227, .191, .150], [.266, .227, .168]], home: [[.0055, .0250, .1750], [.266, .456, .888]], root: [[.305, .0165, .0056], [1, .195, .098]], colour: [[.0100, .1250, .0480], [.180, .640, .340]], paper: STOCK };
export function tone(name, night) { const i = night ? 1 : 0; if (INK[name]) return INK[name][i]; if (name?.startsWith('box:')) return hex((BOX[name.slice(4)] || BOX.other)[i]); if (name?.startsWith('hue:')) return hex((HUE[name.slice(4)] || HUE[2])[i]); return INK.ink[i]; }
// How much of the paper a tint of strength a covers. The strengths are chosen by eye, as a screen mixes them; ink on paper adds up as light does.
const share = (a, night) => a >= 1 ? 1 : night ? a < .2 ? a * .4 : a : Math.max(0, (.604 - ((.80 * (1 - a) + .07 * a + .055) / 1.055) ** 2.4) / .597);
const css = (c, a = 1) => `color(srgb-linear ${c.map(v => v.toFixed(5)).join(' ')} / ${a})`;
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
  const text = scene.ink.filter(i => i.t === 'text').map(i => [(i.p || at(i.s, i.f))[1], (i.size || 3) * .55 + 1]), top = Math.min(-9.5, ...text.map(([y, r]) => y - r)), low = Math.max((n - 1) * GAP + 12.5, ...text.map(([y, r]) => y + r));
  return { scene, state, wire, across, centre, n, left, row, X, at, all, pieces, printed, arcs, box: [ends[0], top, ends[1], low], find: (s, f) => all.find(t => t.s === s && t.f === f),
    pick: (x, y) => { const r = Math.round(y / GAP), s = state.top === 'thick' ? r : n - 1 - r, f = fretAt(X(x)); return r < 0 || r >= n || f > fr.count || X(x) < -14 ? null : { s, f }; } };
}
// An arch between two stops that bends whichever way covers the fewest others and stays off the fret numbers, cut into dashes that stop short of every mark.
function bow(A, C, all, o, low) {
  const dashed = o.kind === 'octave', len0 = Math.hypot(C[0] - A[0], C[1] - A[1]) || 1; let best = null;
  for (const u of o.bend ? [o.bend] : [.20, -.20, .30, -.30, .12, -.12, .42, -.42]) {
    const k = C[0] > A[0] ? u : -u, B = [(A[0] + C[0]) / 2 + (C[1] - A[1]) * k, (A[1] + C[1]) / 2 - (C[0] - A[0]) * k], P = [[0, ...A]]; let hit = 0;
    const reach = all.filter(m => m.role !== 'rest' && Math.hypot(m.p[0] - A[0], m.p[1] - A[1]) > .1 && Math.hypot(m.p[0] - C[0], m.p[1] - C[1]) > .1 && Math.abs(m.p[0] * 2 - A[0] - C[0]) < Math.abs(A[0] - C[0]) + len0 + 12);
    for (let i = 1; i <= 240; i++) { const t = i / 240, v = 1 - t, x = v * v * A[0] + 2 * v * t * B[0] + t * t * C[0], y = v * v * A[1] + 2 * v * t * B[1] + t * t * C[1], q = P[i - 1]; P.push([q[0] + Math.hypot(x - q[1], y - q[2]), x, y]); if (i % 4 === 0 && (y > low || y < -8)) hit += 3; if (i % 4 === 0) for (const m of reach) if ((x - m.p[0]) ** 2 + (y - m.p[1]) ** 2 < 25) hit += m.solid ? 6 : 4; }
    const cost = hit + Math.abs(u) * 40 + (u < 0 ? 1 : 0); if (!best || cost < best.cost) best = { cost, P };
  }
  const { P } = best, len = P[240][0], short = o.arrow && all.some(m => m.ring && Math.hypot(m.p[0] - C[0], m.p[1] - C[1]) < .1) ? 1.1 : 0, pt = l => { let i = P.findIndex(q => q[0] >= l); if (i < 1) i = i < 0 ? 240 : 1; const a = P[i - 1], b = P[i], t = (l - a[0]) / Math.max(1e-6, b[0] - a[0]); return [a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; }, clear = q => !all.some(m => (m.role !== 'rest') && Math.hypot(q[0] - m.p[0], q[1] - m.p[1]) < (m.role === 'passing' ? 3.4 : 5.1)), dash = [];
  if (!dashed && !o.arrow && len < 14) { const a = pt(3.4), b = pt(len - 3.4); dash.push([...a, ...b]); }
  else if (dashed) { const step = 2.1, n = Math.floor((len - 10.8 + 1.05) / step), from = (len - (n * step - 1.05)) / 2; for (let i = 0; i < n; i++) { const a = pt(from + i * step), b = pt(from + i * step + 1.05); if (clear(a) && clear(b)) dash.push([...a, ...b]); } }
  else for (let l = 5.6; l < len - 6 - short; l += .5) { const a = pt(l), b = pt(l + .52); if (clear(a) && clear(b)) dash.push([...a, ...b]); }
  const e = pt(len - 5.6 - short), d = pt(len - 6.6 - short); const w = (o.text?.length || 0) * .95 + .6, short_ = !!(o.arrow && o.text && len - 12 < w * 2 + 5), free = q => Math.min(1.2, ...all.filter(m => m.role !== 'rest').map(m => Math.hypot(Math.max(0, Math.abs(q[0] - m.p[0]) - w), Math.max(0, Math.abs(q[1] - m.p[1]) - 1.75)) - (m.role === 'passing' ? 2.4 : 4.2)));      // the label slides along its arc until nothing covers it
  let mid = pt(len / 2), room = o.text ? free(mid) : 9; for (let k = 1; o.text && room < .4 && k < 14; k++) for (const e of [k, -k]) { const q = pt(len * (.5 + e * .025)), v = free(q); if (v > room + .15) { room = v; mid = q; } }
  if (short_) { const q = pt(len / 2); mid = [q[0], q[1] - 2.9]; }
  return { dash, mid, over: short_, tip: [e, Math.atan2(e[1] - d[1], e[0] - d[0])] };
}

// Where each printed mark lies, as discs in millimetres, so that a new board knows which patches of paper to trace again.
export function printedAt(b) {
  const m = new Map(), run = pts => pts.flatMap((p, i) => { if (!i) return [[...p, 1]]; const q = pts[i - 1], n = Math.ceil(Math.hypot(p[0] - q[0], p[1] - q[1]) / 2); return Array.from({ length: n }, (_, k) => [q[0] + (p[0] - q[0]) * (k + 1) / n, q[1] + (p[1] - q[1]) * (k + 1) / n, 1.2]); });
  for (const t of b.all) { if (!t.solid) m.set('n' + [t.p, t.role, t.label, t.sub, t.hue, t.dim, t.ring === 'next'], [[...t.p, 5]]); if (t.homeCue || t.ring) m.set('c' + [t.p, t.solid, t.homeCue, t.ring, t.shape], [[...t.p, t.solid && t.ring && t.homeCue ? 9.5 : 7.5]]); }
  for (const a of b.arcs) m.set('a' + JSON.stringify([a.dash, a.text, a.tone, a.arrow]), [...a.dash.map(d => [(d[0] + d[2]) / 2, (d[1] + d[3]) / 2, 1.2]), ...(a.text ? [[...a.mid, 5]] : []), ...(a.arrow ? [[...a.tip[0], 2]] : [])]);
  for (const i of b.scene.ink) { if (i.t === 'line') m.set('l' + JSON.stringify(i), run((i.closed ? [...i.pts, i.pts[0]] : i.pts).map(q => b.at(...q)))); if (i.t === 'text') { const p = i.p || b.at(i.s, i.f); m.set('t' + JSON.stringify(i), [[...p, 2 + String(i.text).length * (i.size || 3) * .4]]); }
    if (i.t === 'cross') m.set('x' + [i.s, i.f], [[...b.at(i.s, i.f), 3.2]]);
    if (i.t === 'wash') { const all = JSON.stringify([i.tone, i.a, i.cells]); for (const k of i.cells) for (let x = k.from; x <= k.to; x++) m.set('w' + all + [k.s, x], [[...b.at(k.s, x), 13]]); } }      // one shape: a corner may move when a cell beside it goes
  if (b.names) m.set('names' + b.names, b.scene.strings.map((_, s) => [b.names[0], b.row(s) * GAP, 6]));
  return m;
}

// ---- Lettering ----
const wide = (t, y) => t.length < 2 ? y * 1.28 : t.length < 3 ? y * 1.08 : t.length < 4 ? y * .88 : y * .70;
export function words(t) {      // what is written on a piece or in a ring, and how large, in millimetres
  const text = String(t.label ?? ''), sq = t.solid && (t.shape === 1 || t.shape === 2) || !t.solid, y = t.role === 'passing' && !t.solid ? 2.25 : t.solid ? (sq ? 3.90 : 4.10) : 3.36; return { text, sub: t.sub == null || t.sub === '' ? '' : String(t.sub), size: wide([...text].join(''), y) };
}
// Sharps and flats come from their own face, drawn for a staff, so beside a letter each needs its own size, room and height (in letter heights).
const SIGN = { '♯': [.88, .055, .04], '♭': [.90, .06, 0], '𝄪': [1.9, .03, .19], '𝄫': [1.5, .04, .1] };
function line(g, text, size, weight, dy = 0) {
  if (/[♯♭𝄪𝄫]/u.test(text)) {
    const k = size / 500, font = z => { g.font = `${weight} ${500 * z}px FaceSans, FaceAcc`; }; font(1); const e = g.measureText('E'), base = (e.actualBoundingBoxAscent - e.actualBoundingBoxDescent) / 2, runs = text.match(/[♯♭𝄪𝄫]|[^♯♭𝄪𝄫]+/gu); let x = 0, l = 1e9, r = -1e9;
    const set = runs.map((t, i) => { const [z, side, up] = SIGN[t] || [1, 0, 0]; font(z); if (i) x += side * 500; const m = g.measureText(t), at = [t, z, x, base - up * 500]; l = Math.min(l, x - m.actualBoundingBoxLeft); r = Math.max(r, x + m.actualBoundingBoxRight); x += m.width + side * 500; return at; });
    g.save(); g.translate(0, dy); g.scale(k, k); for (const [t, z, at, y] of set) { font(z); g.fillText(t, at - (l + r) / 2, y); } return g.restore();
  }
  g.save(); g.translate(0, dy); g.scale(size / 500, size / 500); g.font = `${weight} 500px FaceSans, FaceAcc`; const m = g.measureText(text), cap = g.measureText('E');
  g.fillText(text, (m.actualBoundingBoxLeft - m.actualBoundingBoxRight) / 2, /^[A-G0-9]$/.test(text) ? (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2 : (cap.actualBoundingBoxAscent - cap.actualBoundingBoxDescent) / 2); g.restore();
}
export function letter(g, w, weight) { if (!w.text) return; if (!w.sub) return line(g, w.text, w.size, weight); line(g, w.text, w.size * .74, weight, -w.size * .17); line(g, w.sub, Math.max(1.5, w.size * .46), weight, w.size * .36); }

// ---- Printing ----  Everything flat, drawn in its own colour on a sheet of the paper's own colour. The tracer lights it.
const trace = (g, shape, r) => { g.beginPath(); if (shape === 1) g.roundRect(-r * .9, -r * .9, r * 1.8, r * 1.8, 1.15); else if (shape === 2) { g.save(); g.rotate(Math.PI / 4); g.roundRect(-r * .86, -r * .86, r * 1.72, r * 1.72, 1.0); g.restore(); } else if (shape === 3) { const at = i => [r * 1.08 * Math.cos(i * Math.PI / 3), r * 1.08 * Math.sin(i * Math.PI / 3)]; g.moveTo((at(0)[0] + at(1)[0]) / 2, (at(0)[1] + at(1)[1]) / 2); for (let i = 1; i < 7; i++) g.arcTo(...at(i), ...at(i + 1), .9); g.closePath(); } else g.arc(0, 0, r, 0, 7); };
// The outline round a group of places, corners softened, so a box is one shape and not a row of tiles.
function around(g, b, cells, R = 2.6, IN = .8) {
  const has = new Set(), edge = new Map(), E = f => b.X(f <= 0 ? -12.6 : b.wire(f - 1)), id = (f, r) => f + ',' + r; for (const k of cells) for (let f = k.from; f <= k.to; f++) has.add(id(f, b.row(k.s)));
  const add = (a, z) => { const k = id(...a); (edge.get(k) || edge.set(k, []).get(k)).push([a, z]); };
  for (const h of has) { const [f, r] = h.split(',').map(Number); if (!has.has(id(f, r - 1))) add([f, r], [f + 1, r]); if (!has.has(id(f + 1, r))) add([f + 1, r], [f + 1, r + 1]); if (!has.has(id(f, r + 1))) add([f + 1, r + 1], [f, r + 1]); if (!has.has(id(f - 1, r))) add([f, r + 1], [f, r]); }
  g.beginPath(); while (edge.size) {
    const [k0, l0] = edge.entries().next().value, first = l0.pop(); if (!l0.length) edge.delete(k0); const P = [first[0]]; let e = first;
    while (id(...e[1]) !== id(...first[0])) { P.push(e[1]); const k = id(...e[1]), l = edge.get(k), d = [e[1][0] - e[0][0], e[1][1] - e[0][1]]; let n = 0; if (l.length > 1) n = Math.max(0, l.findIndex(([a, z]) => (z[0] - a[0]) === -d[1] && (z[1] - a[1]) === d[0])); e = l.splice(n, 1)[0]; if (!l.length) edge.delete(k); }
    const C = P.filter((q, i, a) => { const u = a.at(i - 1), v = a[(i + 1) % a.length]; return !(u[0] === q[0] && v[0] === q[0] || u[1] === q[1] && v[1] === q[1]); });
    // Every corner moves a little inwards, so the edge never lies on a wire and neighbouring tints keep air between them.
    const Q = C.map(([f, r], i) => { const u = C.at(i - 1), v = C[(i + 1) % C.length], dx = Math.sign(f - u[0]) + Math.sign(v[0] - f), dy = Math.sign(r - u[1]) + Math.sign(v[1] - r); return [E(f) - dy * IN * (b.left ? -1 : 1), (r - .5) * GAP + dx * IN]; }), m = (a, z) => [(a[0] + z[0]) / 2, (a[1] + z[1]) / 2];
    g.moveTo(...m(Q.at(-1), Q[0])); Q.forEach((q, i) => { const u = Q.at(i - 1), v = Q[(i + 1) % Q.length], r = Math.min(R, Math.hypot(u[0] - q[0], u[1] - q[1]) / 2, Math.hypot(v[0] - q[0], v[1] - q[1]) / 2); g.arcTo(...q, ...m(q, v), r); g.lineTo(...m(q, v)); }); g.closePath();
  }
}
export function stamp(g, b, i, night, bare, pen) {      // one mark, for the sheet or for the live overlay
  const c = pen || ((n, a) => css(tone(n, night), a)), put = (p, f) => { g.save(); g.translate(...p); f(); g.restore(); };
  if (i.t === 'cross') { const [x, y] = b.at(i.s, i.f), d = 1.55; put([x, y], () => { g.fillStyle = bare ? bare([x, y]) : c('paper'); g.beginPath(); g.arc(0, 0, 2.7, 0, 7); g.fill(); g.strokeStyle = c('ink', .8); g.lineWidth = .42; g.lineCap = 'round'; g.beginPath(); g.moveTo(-d, -d); g.lineTo(d, d); g.moveTo(d, -d); g.lineTo(-d, d); g.stroke(); g.lineCap = 'butt'; }); return; }
  if (i.t === 'wash') { const a = i.a ?? (night ? .16 : .13); around(g, b, i.cells); g.fillStyle = c(i.tone, a); g.fill(); g.strokeStyle = c(i.tone, Math.min(1, a * 2.2)); g.lineWidth = .2; g.stroke(); return; }
  if (i.t === 'line') { const p = i.pts.map(q => b.at(...q)); g.strokeStyle = c(i.tone, i.a ?? 1); g.lineWidth = i.w || .42; g.lineCap = g.lineJoin = 'round'; g.setLineDash(i.dash || []); g.beginPath(); p.forEach((q, k) => k ? g.lineTo(...q) : g.moveTo(...q)); if (i.closed) g.closePath(); g.stroke(); g.setLineDash([]);
    for (let t = 0; t < (i.ticks || 0); t++) for (let k = 1; k < p.length; k++) { const [a, z] = [p[k - 1], p[k]], L = Math.hypot(z[0] - a[0], z[1] - a[1]), u = [(z[0] - a[0]) / L, (z[1] - a[1]) / L], m = L / 2 + (t - (i.ticks - 1) / 2) * 1.1, x = a[0] + u[0] * m, y = a[1] + u[1] * m; g.beginPath(); g.moveTo(x - u[1] * .9, y + u[0] * .9); g.lineTo(x + u[1] * .9, y - u[0] * .9); g.stroke(); } return; }
  if (i.t === 'arc') { const a = i.dash && typeof i.dash[0] === 'object' ? i : { ...i, ...bow(b.at(...i.a), b.at(...i.b), b.all, i) }, oct = i.kind === 'octave'; g.strokeStyle = c(oct && !i.hot ? 'ink' : i.tone, oct && !i.hot ? .32 : 1); g.lineWidth = oct ? .23 : .34; g.lineCap = 'round'; g.beginPath(); for (const d of a.dash) { g.moveTo(d[0], d[1]); g.lineTo(d[2], d[3]); } g.stroke();
    if (i.arrow) put(a.tip[0], () => { g.rotate(a.tip[1]); g.fillStyle = c(i.tone); g.beginPath(); g.moveTo(.9, 0); g.lineTo(-1, .85); g.lineTo(-1, -.85); g.fill(); }); if (i.text) put(a.mid, () => { g.fillStyle = bare ? bare(a.mid) : c('paper'); g.beginPath(); if (!a.over) g.roundRect(-i.text.length * .95 - .6, -1.75, i.text.length * 1.9 + 1.2, 3.5, 1.2); g.fill(); g.fillStyle = c(i.tone); line(g, i.text, 3.1, 620); }); return; }
  if (i.t === 'text') return put(i.p || b.at(i.s, i.f), () => { g.fillStyle = c(i.tone); line(g, i.text, (i.size || 3) * (b.grow || 1), 600); });
  if (i.t === 'ring') { const t = b.find(i.s, i.f), r = ringAt(t); return put(b.at(i.s, i.f), () => { g.strokeStyle = c(i.tone || 'ink'); g.lineWidth = i.kind === 'selected' ? .60 : .34; const go = (R, d) => { g.setLineDash(d || []); g.beginPath(); g.arc(0, 0, R, 0, 7); g.stroke(); g.setLineDash([]); };
    if (i.kind === 'same') { go(r); go(r + .95); } else if (i.kind === 'octave') go(r, [.95, .8]); else if (i.kind === 'lane') go(r, [.45, .7]); else go(r); }); }
  if (i.t === 'name') return put(b.at(i.s, i.f), () => { g.fillStyle = c('paper'); g.beginPath(); g.arc(0, 0, 3.9, 0, 7); g.fill(); g.strokeStyle = g.fillStyle = c(i.tone || 'ink'); g.lineWidth = .3; if (i.soon) { g.lineWidth = .36; g.setLineDash([1.25, .79]); } if (i.ring !== false) g.stroke(); g.setLineDash([]); line(g, i.text, wide(i.text, 3.36), i.soon ? 560 : 640); });
}
// `real` is how many page pixels a millimetre gets: small type grows a little on a small window.
// `as` picks what the drawing is for. Nothing: the whole sheet in its colours. 'cover': how much ink lies where, without the strings, which move. Red for the marks, green for the type that never changes, blue for the frets, each whole under the others. 'clear': where a mark cuts the strings and lines away. 'wash': the tints alone.
export function plate(b, ppm, pmin, psize, night, real = ppm / (globalThis.devicePixelRatio || 1), as = '') {
  const fit = mm => mm * Math.min(1.3, Math.max(1, 14.5 / (mm * real))), grow = mm => mm * Math.min(1.3, Math.max(1, 14.5 / (mm * real), Math.min(1.28, 11.2 / real))), least = mm => Math.max(grow(mm), Math.min(3.9, 11.5 / real)) /* never under 11 px on a phone */, firm = a => real < 9 ? Math.min(1, a * 1.25) : a, stout = mm => Math.max(mm, Math.min(mm * 1.6, 1.7 / real)); b.grow = Math.min(1.2, fit(2.2) / 2.2);
  let fixed = false; const W = Math.round(psize[0] * ppm), H = Math.round(psize[1] * ppm), c = new OffscreenCanvas(W, H), g = c.getContext('2d') /* an opaque one would smooth small type with coloured fringes, and the light would take them for ink */, L = pmin[0] - 5, R = pmin[0] + psize[0] + 5, { scene, n, X, row } = b, fr = scene.frets, ink = !as || as === 'wash' ? (k, a) => css(tone(k, night), a) : as === 'cover' ? (k, a = 1) => k === 'paper' ? '#000' : `rgb(${!fixed ? '255 0 0' : k === 'grid' ? '0 0 255' : '0 255 0'} / ${share(a, night)})` : k => k === 'paper' ? '#fff' : 'transparent', pen = as && ink;
  if (as !== 'wash') { g.fillStyle = as ? '#000' : ink('paper'); g.fillRect(0, 0, W, H); } g.scale(ppm, ppm); g.translate(-pmin[0], -pmin[1]); const bar = (x0, y0, x1, y1, w) => { g.lineWidth = w; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); }, on = (p, f) => { g.save(); g.translate(...p); f(); g.restore(); }, top = -2.6, bot = (n - 1) * GAP + 2.6;
  if (!as || as === 'wash') for (const i of scene.ink) if (i.t === 'wash') stamp(g, b, i, night); if (as === 'wash') return c;
  // Where a mark clears the lines under it, the tint stays, as it would on a sheet printed tint first.
  let tint = null; if (!as && scene.ink.some(i => i.t === 'wash')) { const u = new OffscreenCanvas(W, H); u.getContext('2d', { alpha: false }).drawImage(c, 0, 0); tint = g.createPattern(u, 'no-repeat'); } const bare = p => { if (!tint) return ink('paper'); tint.setTransform(new DOMMatrix([1 / ppm, 0, 0, 1 / ppm, pmin[0] - p[0], pmin[1] - p[1]])); return tint; };
  // Every string's number and letter: beyond the nut, or down the edge of the picture when the nut is out of sight, wherever that column covers the fewest notes.
  const e0 = pmin[0] + 4.6, e1 = pmin[0] + psize[0] - 5.6, home = X(-16.2), busy = x => b.all.filter(m => Math.abs(m.p[0] - x) < 8.4), dir = b.left ? -1 : 1, side = -dir; let x = home;
  if (home < e0 + 3 || home > e1 - 3) { const start = b.left ? e1 : e0; let best = 1e9; for (let k = 4; k < 22; k += .5) { const at = start + dir * k, near = Math.min(...Array.from({ length: fr.count + 1 }, (_, f) => Math.abs(X(b.wire(f)) - at))), c = busy(at).length * 4 + (near < 4 ? 1 : 0) + k * .03; if (c < best) { best = c; x = at; } } }
  const shut = x === home ? [] : busy(x), taken = s => shut.some(m => m.s === s); b.names = [x, shut.map(m => m.s).sort().join('')];
  const under = () => {
  g.strokeStyle = ink('grid'); for (let f = 1; f <= fr.count; f++) { if (x !== home && Math.abs(X(b.wire(f)) - x) < 4.8) continue; if (f % 12) bar(X(b.wire(f)), top, X(b.wire(f)), bot, .17); else { bar(X(b.wire(f) - .32), top, X(b.wire(f) - .32), bot, .17); bar(X(b.wire(f) + .32), top, X(b.wire(f) + .32), bot, .17); } }
  g.strokeStyle = g.fillStyle = ink('ink'); bar(X(0), top, X(0), bot, .62); const far = X(b.wire(fr.count) + 400);
  if (!as) scene.strings.forEach((t, s) => { const y = row(s) * GAP, from = t.start ? X(b.wire(t.start) - b.across(t.start) * .5) : X(-12.6); bar(from, y, far, y, .14 + .21 * t.width); if (t.start) { g.beginPath(); g.arc(from, y, .55, 0, 7); g.fill(); } });
  const mid = (n - 1) / 2 * GAP, off = n < 5 ? .5 * GAP : GAP, dot = (f, y) => { g.beginPath(); g.arc(X(b.centre(f)), y, .46, 0, 7); g.fill(); }, clearOf = y => n % 2 ? y + GAP / 2 : y; for (const f of fr.single) dot(f, clearOf(mid)); for (const f of fr.double) { dot(f, clearOf(mid) - off); dot(f, clearOf(mid) + (n % 2 ? 0 : off)); }
  for (let f = 1; f <= fr.count; f++) { const s = fr.single.includes(f) || fr.double.includes(f) || f === fr.capo; g.fillStyle = ink('ink', firm(s ? .86 : .80)); on([X(b.centre(f)), bot + 6.0], () => line(g, String(f), s ? least(3.0) : least(2.5), s || real < 9 ? 620 : 520)); }
  scene.strings.forEach((t, s) => { if (taken(s)) return; const y = row(s) * GAP; on([x, y], () => { g.fillStyle = bare([x, y]); if (x === home) g.fillRect(-4, -2, 8, 4); else g.fillRect(dir > 0 ? -30 : -4, -2, 34, 4); g.fillStyle = ink('ink', firm(.92)); g.translate(-side * 1.55, 0); line(g, t.name, grow(2.9), real < 9 ? 620 : 580); g.translate(side * 3.5, 0); g.fillStyle = ink('ink', firm(.84)); line(g, String(n - s), least(2.5), real < 9 ? 620 : 540); }); });
  if (fr.capo) { g.strokeStyle = ink('ink', .9); g.lineCap = 'round'; bar(X(b.wire(fr.capo) - 3.4), -4.2, X(b.wire(fr.capo) - 3.4), (n - 1) * GAP + 4.2, 3.0); g.lineCap = 'butt'; }
  }, marks = () => {
  for (const i of scene.ink) if (i.t === 'line') stamp(g, b, i, night, null, pen); for (const a of b.arcs) stamp(g, b, a, night, bare, pen);
  for (const t of b.pieces) on(t.p, () => { g.fillStyle = bare(t.p); g.beginPath(); g.arc(0, 0, 3.4, 0, 7); g.fill(); });
  for (const t of b.printed) on(t.p, () => {
    const k = t.role === 'home' ? 'home' : t.role === 'root' ? 'root' : t.role === 'colour' || t.role === 'other' ? 'colour' : t.role === 'degree' ? 'hue:' + t.hue : 'ink', w = words(t);
    if (t.role === 'rest' || t.quiet && !w.text) { g.fillStyle = bare(t.p); g.beginPath(); g.arc(0, 0, .95, 0, 7); g.fill(); g.fillStyle = ink(t.homeCue || t.name === scene.home ? 'home' : k, .52); g.beginPath(); g.arc(0, 0, .95, 0, 7); g.fill(); return; }
    const soon = t.ring === 'next' && t.role === 'passing', small = t.role === 'passing' && !soon, r = small ? 2.7 : 3.95, sh = small || soon ? 0 : t.shape; g.fillStyle = bare(t.p); trace(g, sh, soon ? 4.4 : r + .15); g.fill(); if (small) { g.fillStyle = ink('ink', .07); trace(g, 0, r); g.fill(); w.size = fit(w.size); } if (soon) { w.size *= 1.7; g.fillStyle = ink('ink'); return letter(g, w, 640); }
    g.strokeStyle = g.fillStyle = ink(k, small ? .85 : t.dim ? .5 : 1); g.lineWidth = stout(small ? .16 : sh ? .36 : .24); g.globalAlpha = k === 'ink' && !small ? as === 'cover' ? share(firm(.82), night) : firm(.82) : 1; trace(g, sh, r); g.stroke(); g.globalAlpha = 1; letter(g, w, k === 'ink' ? 620 : 660);
  });
  for (const t of b.all) { if (t.homeCue && t.shape === 2) on(t.p, () => { g.strokeStyle = !as && !night && t.solid ? css([.022, .105, .60]) : ink('home'); g.lineWidth = .62; g.lineCap = g.lineJoin = 'round'; g.beginPath(); const out = t.solid && t.ring, d = out ? 8.35 : t.solid ? 6.35 : 5.6, u = out ? 3.1 : t.ring ? 2.45 : 1.6, v = d + 1.25 - u;      // a ring round a raised root leaves no room beside it, so the line goes outside
    g.moveTo(v, u); g.lineTo(u, v); g.stroke(); g.lineCap = 'butt'; }); if (t.ring) stamp(g, b, { t: 'ring', s: t.s, f: t.f, kind: t.ring }, night, null, pen); }
  for (const i of scene.ink) if (i.t === 'text' || i.t === 'cross') stamp(g, b, i, night, bare, pen);
  };
  if (as === 'cover') { marks(); fixed = true; g.globalCompositeOperation = 'lighter'; under(); } else { under(); marks(); } return c;
}

// ---- Living marks ----  Every printed mark is a thing of its own: its ink, and simple shapes that cover it and say in which order it is laid down, 0 first and 1 last.
// Shapes: [kind, ax, ay, bx, by, radius, first, last]. 0: along a line from a to b. 1: round a middle, clockwise from the top, with what is written within bx of it laid from left to right. 2: a box from a to b, left to right. 3: round a middle, beyond bx only.
export const ringAt = t => (t && t.solid ? [4.05, 4.7, 4.75, 4.4][t.shape] : t?.role === 'passing' && t.ring === 'next' ? 3.4 : 4.0) + (t ? 1.0 : 0);      // how far out the ring round a note runs
export const FIRST_MARK = 1;      // 0 is what never changes: nut, numbers, string names, frets
export function marksOf(b) {
  const out = [], put = (key, tone, o, prims) => out.push({ key, tone, ...o, prims }), box = (p, w, h, a = 0, z = 1) => [2, p[0] - w, p[1] - h, p[0] + w, p[1] + h, 0, a, z];
  for (const i of b.scene.ink) if (i.t === 'line') { const p = (i.closed ? [...i.pts, i.pts[0]] : i.pts).map(q => b.at(...q)), L = p.slice(1).map((q, k) => Math.hypot(q[0] - p[k][0], q[1] - p[k][1])), all = L.reduce((x, y) => x + y, 0) || 1; let l = 0; put('l' + JSON.stringify(i), i.tone, { kind: 'line', len: all, ends: [i.pts[0], i.pts.at(-1)], item: i }, L.map((d, k) => { const r = [0, ...p[k], ...p[k + 1], (i.w || .42) / 2 + (i.ticks ? 1.2 : .25), l / all, (l + d) / all]; l += d; return r; })); }
  for (const a of b.arcs) { const n = Math.max(1, a.dash.length), W = a.text ? a.text.length * .95 + .9 : 0; put('a' + JSON.stringify([a.a, a.b, a.dash, a.text, a.tone, a.arrow, a.kind]), a.kind === 'octave' ? 'ink' : a.tone, { kind: 'arc', len: n * (a.kind === 'octave' ? 2.1 : .5), ends: [a.a, a.b], role: a.tone, oct: a.kind === 'octave', item: a }, [...a.dash.map((d, k) => [0, ...d, .42, .95 * k / n, .95 * (k + 1) / n]), ...(a.arrow ? [[0, a.tip[0][0] - Math.cos(a.tip[1]) * 1.1, a.tip[0][1] - Math.sin(a.tip[1]) * 1.1, a.tip[0][0] + Math.cos(a.tip[1]), a.tip[0][1] + Math.sin(a.tip[1]), .95, .94, 1]] : []), ...(a.text ? [box(a.mid, W, 1.9, .45, .85)] : [])]); }
  for (const t of b.printed) { const k = t.role === 'home' ? 'home' : t.role === 'root' ? 'root' : t.role === 'colour' || t.role === 'other' ? 'colour' : t.role === 'degree' ? 'hue:' + t.hue : 'ink', dot = t.role === 'rest' || t.quiet && !words(t).text; put('n' + [t.p, t.role, t.label, t.sub, t.hue, t.dim, t.ring === 'next'], dot && (t.homeCue || t.name === b.scene.home) ? 'home' : k, { kind: dot ? 'dot' : 'note', len: dot ? 2 : 25, note: t }, [[1, ...t.p, dot ? 0 : 2.75, 0, dot ? 1.3 : 4.85, 0, 1]]); }
  for (const t of b.all) { if (t.ring) put('r' + [t.p, t.solid, t.ring, t.shape], 'ink', { kind: 'ring', len: 30, note: t }, [[3, ...t.p, ringAt(t) - .42, 0, ringAt(t) + (t.ring === 'same' ? 1.37 : .42), 0, 1]]);
    if (t.homeCue && t.shape === 2) { const out = t.solid && t.ring, d = out ? 8.35 : t.solid ? 6.35 : 5.6, u = out ? 3.1 : t.ring ? 2.45 : 1.6, v = d + 1.25 - u; put('c' + [t.p, t.solid, t.ring, t.shape], 'home', { kind: 'cue', len: 6, note: t }, [[0, t.p[0] + v, t.p[1] + u, t.p[0] + u, t.p[1] + v, .6, 0, 1]]); } }
  for (const i of b.scene.ink) { if (i.t === 'text') { const p = i.p || b.at(i.s, i.f), z = (i.size || 3) * (b.grow || 1); put('t' + JSON.stringify(i), i.tone || 'ink', { kind: 'text', len: String(i.text).length * z * .6, item: i }, [box(p, String(i.text).length * z * .42 + .6, z * .75)]); } if (i.t === 'cross') put('x' + [i.s, i.f], 'ink', { kind: 'cross', len: 6, item: i }, [box(b.at(i.s, i.f), 2, 2)]); }
  return out.slice(0, 1022);
}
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
// Cold-pressed cotton: soft hills under a mat of fibres, one 48 mm square that repeats without a seam. Slope x, slope y, height.
export function relief(n = 1152, mm = 48) {
  const ppm = n / mm, f = new Float32Array(n * n), m = i => ((i % n) + n) % n; let seed = 41;
  const r = () => { seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  for (let i = 0; i < mm * mm * 34; i++) {
    let x = r() * n, y = r() * n, a = r() * 6.283; const bend = (r() - .5) * .11, len = (.5 + 2.3 * r() * r()) * ppm, s = .35 + .65 * r();
    for (let t = 0; t < len; t += .7) {
      x += .7 * Math.cos(a); y += .7 * Math.sin(a); a += bend * .35; const ix = Math.floor(x), iy = Math.floor(y), fx = x - ix, fy = y - iy;
      f[m(iy) * n + m(ix)] += s * (1 - fx) * (1 - fy); f[m(iy) * n + m(ix + 1)] += s * fx * (1 - fy); f[m(iy + 1) * n + m(ix)] += s * (1 - fx) * fy; f[m(iy + 1) * n + m(ix + 1)] += s * fx * fy;
    }
  }
  const blur = (a, k) => {
    for (let p = 0; p < 2; p++) for (const [st, ln] of [[1, n], [n, 1]]) {
      const o = new Float32Array(n * n); for (let l = 0; l < n; l++) { let q = 0; for (let i = -k; i <= k; i++) q += a[l * ln + m(i) * st]; for (let i = 0; i < n; i++) { o[l * ln + i * st] = q / (2 * k + 1); q += a[l * ln + m(i + k + 1) * st] - a[l * ln + m(i - k) * st]; } } a = o;
    }
    let s = 0, v = 0; for (const x of a) s += x; s /= a.length; for (const x of a) v += (x - s) ** 2; v = Math.sqrt(v / a.length); return a.map(x => (x - s) / v);
  };
  const white = () => Float32Array.from({ length: n * n }, () => r() - .5), fine = blur(f, 1), hill = blur(white(), Math.round(.30 * ppm)), big = blur(white(), Math.round(.8 * ppm));
  const h = fine.map((v, i) => .0040 * Math.max(-2.5, Math.min(2.5, v)) + .0010 * hill[i] + .0016 * big[i]), o = new Float32Array(n * n * 4);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const i = y * n + x; o[i * 4] = (h[y * n + m(x + 1)] - h[y * n + m(x - 1)]) * ppm / 2; o[i * 4 + 1] = (h[m(y + 1) * n + x] - h[m(y - 1) * n + x]) * ppm / 2; o[i * 4 + 2] = Math.max(-2.5, Math.min(2.5, fine[i]));
  }
  return { data: o, n };
}
