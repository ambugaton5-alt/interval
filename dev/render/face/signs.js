// Every printed sign, as strokes, shapes, type and tints in millimetres. Nothing here knows about a canvas or a graphics card, so both necks print from the same list and cannot disagree.
// Three steps. SIGNS says what each thing in a picture looks like by itself. compose.js fits them together: lines that share both ends run side by side, words find room, what matters less steps back and passes under what matters more. prims() turns the result into things to print.
// A mark is one sign with a life of its own: { key, kind, tone, tone2, len, ends, level, prims }. pen.js says how old it is; press.js and plain.js lay it down.
// What a mark is made of (prims). from and to say when in the mark's own time that part is laid, 0 first and 1 last.
//   stroke  pts, w or [first, last], dash [on, off], closed, flat          a pen line
//   shape   p, shape (0 circle, 1 square, 2 diamond, 3 hexagon), r, w (0 is filled), dash         round a middle, from the top, clockwise
//   poly    pts (three or four corners), filled                            an arrowhead
//   type    p, text, size, weight, face                                    set round its middle. far: in the ink of the far end
//   area    rings, each a closed line                                      a tint
//   box     a, b, r                                                        used for cuts
//   cut     any of these with cut: how far beyond itself it keeps the paper clear. strings: of strings and frets too
import { GAP, gauge, words, wide } from './board.js'; import { hyp, lerp, lengths, total, point, part, curve, around, soften, hull } from './lines.js'; import { compose, LANE } from './compose.js'; import { rows, strokes, faults } from './warp.js';
export { lengths, total, point, part, curve, soften, hull } from './lines.js';

// Five pens, each √2 broader than the last, as drawing pens are made; and five sizes of type, set the same way. Everything printed uses one of them.
export const PEN = { hair: .18, fine: .25, line: .35, firm: .50, bold: .70 }, TYPE = { small: 2.5, text: 3.0, label: 3.5, head: 5, title: 7 };
const PENS = Object.values(PEN);
const pen = w => typeof w === 'string' ? PEN[w] : w == null ? PEN.line : PENS.reduce((a, b) => Math.abs(Math.log(b / w)) < Math.abs(Math.log(a / w)) ? b : a);
export const thinner = (w, by) => PENS[Math.max(0, PENS.indexOf(w) - by)] ?? w;

// Slim, with a notch, so that it reads as a direction and not as a blot.
export const arrow = (p, a, k = 1) => { const c = Math.cos(a), s = Math.sin(a), at = (x, y) => [p[0] + (x * c - y * s) * k, p[1] + (x * s + y * c) * k]; return [at(.95, 0), at(-1.30, .86), at(-.80, 0), at(-1.30, -.86)]; };

// ---- Type ----
// How wide each letter is, in hundredths of its size, from the font itself, so that a word can be given its room without a canvas.
const EM = new Map([...' !"%&\'()+,-./0123456789:;=?ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz−–—’‘“”·×°♭♯'].map((c, i) => [c, [19, 30, 46, 79, 77, 26, 44, 44, 55, 28, 49, 28, 44, 68, 39, 56, 58, 62, 58, 62, 56, 60, 62, 28, 28, 55, 58, 73, 65, 75, 76, 63, 59, 76, 72, 25, 42, 71, 59, 90, 72, 80, 67, 81, 66, 64, 67, 70, 73, 109, 71, 70, 63, 56, 62, 55, 62, 57, 37, 62, 61, 26, 26, 56, 26, 94, 61, 60, 62, 62, 39, 50, 41, 60, 54, 80, 59, 54, 52, 55, 60, 90, 28, 28, 48, 48, 15, 55, 37, 34, 32][i] / 100]));
export const breadth = (text, size) => [...String(text)].reduce((w, c) => w + (EM.get(c) ?? .6), 0) * size;
const type = (p, text, size, weight, more) => ({ k: 'type', p, text: String(text), size, weight, ...more });
// A letter with a smaller one under it, or by itself.
const lettering = (p, w, weight, from = .25, to = .85) => !w.text ? [] : !w.sub ? [type(p, w.text, w.size, weight, { from, to })] : [type([p[0], p[1] - w.size * .17], w.text, w.size * .74, weight, { from, to }), type([p[0], p[1] + w.size * .36], w.sub, Math.max(1.5, w.size * .46), weight, { from: lerp(from, to, .5), to })];
// How small type and thin lines grow on a small window. real: page pixels to a millimetre. seen: from three feet a capital has to be 18 pixels high to be read at a glance, so no word on the neck is printed smaller than that, whatever its size is called.
export function sizes(real) {
  const fit = mm => mm * Math.min(1.3, Math.max(1, 14.5 / (mm * real))), grow = mm => mm * Math.min(1.3, Math.max(1, 14.5 / (mm * real), Math.min(1.28, 11.2 / real))), least = mm => Math.max(grow(mm), Math.min(3.9, 11.5 / real)) /* never under 11 px on a phone */, firm = a => real < 9 ? Math.min(1, a * 1.25) : a, seen = mm => Math.max(mm, Math.min(mm * 1.3, 26 / real)), stout = mm => Math.max(mm, Math.min(mm * 1.6, 1.7 / real));
  return { fit, grow, least, firm, stout, seen, real, k: Math.min(1.2, fit(2.2) / 2.2) };
}

// ---- Notes and rings ----
export const ringAt = t => (t && t.solid ? [4.05, 4.7, 4.75, 4.4][t.shape] : t?.role === 'passing' && t.ring === 'next' ? 3.4 : 4.0) + (t ? 1.0 : 0);      // how far out the ring round a note runs
export const inkOf = t => !t ? 'ink' : t.role === 'home' ? 'home' : t.role === 'root' ? 'root' : t.role === 'colour' || t.role === 'other' ? 'colour' : t.role === 'degree' ? 'hue:' + t.hue : 'ink';
export const isDot = t => !t.solid && (t.role === 'rest' || t.quiet && !words(t).text);
const BROKEN = { octave: [.95, .8], lane: [.45, .7] };
// One line: held, shared or coming next. Broken: the same note in another octave. Two: the very same pitch.
const ring = (p, r, kind) => { const one = R => ({ k: 'shape', p, shape: 0, r: R, w: kind === 'selected' ? PEN.bold : PEN.line, dash: BROKEN[kind] }); return kind === 'same' ? [{ ...one(r), to: .8 }, { ...one(r + .95), from: .2 }] : [one(r)]; };
export const cueAt = t => { const out = t.solid && t.ring, d = out ? 8.35 : t.solid ? 6.35 : 5.6, u = out ? 3.1 : t.ring ? 2.45 : 1.6, v = d + 1.25 - u; return [[t.p[0] + v, t.p[1] + u], [t.p[0] + u, t.p[1] + v]]; };      // a ring round a raised root leaves no room beside it, so the line goes outside
function note(t, z, home) {
  const p = t.p, k = inkOf(t), w = words(t); if (isDot(t)) return { kind: 'dot', tone: t.homeCue || t.name === home ? 'home' : k, len: 2, prims: [{ k: 'shape', p, shape: 0, r: .95, w: 0, cut: .1, strings: true }, { k: 'shape', p, shape: 0, r: .95, w: 0, a: .52 }] };
  const soon = t.ring === 'next' && t.role === 'passing', small = t.role === 'passing' && !soon, r = small ? 2.7 : 3.95, shape = small || soon ? 0 : t.shape, cut = { k: 'shape', p, shape, r: soon ? 4.4 : r, w: 0, cut: .15, strings: true }; if (small) w.size = Math.max(z.fit(w.size), Math.min(z.seen(w.size), 3.1)) /* what the small ring has room for */; if (soon) return { kind: 'note', tone: 'ink', len: 25, prims: [cut, ...lettering(p, { ...w, size: w.size * 1.7 }, 640)] };
  const back = t.back ? .8 : 1, a = (small ? .85 : t.dim ? .5 : k === 'ink' ? z.firm(.86) : 1) * back; return { kind: 'note', tone: k, len: 25, prims: [cut, ...(small ? [{ k: 'shape', p, shape: 0, r, w: 0, a: .05, tint: true }] : []), { k: 'shape', p, shape, r, w: z.stout(small ? PEN.hair : shape ? PEN.line : PEN.fine), a }, ...lettering(p, w, k === 'ink' ? 620 : 660).map(q => ({ ...q, a: small ? .85 : t.dim ? .5 : t.back ? .9 : 1 }))] };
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
    return { kind: 'arc', path: a.path, ends: [a.a, a.b], rim: [A, Z], role: a.tone, oct: kind === 'octave', w: kind === 'octave' || kind === 'shift' || kind === 'step' && !half ? PEN.fine : kind === 'voice' || named || half || kind == null ? PEN.firm : PEN.line, dash: kind === 'octave' ? [1.15, 1.05] : null, tone, tone2: far, a: kind === 'octave' ? .9 : kind === 'step' && !half ? .8 : 1, arrow: a.arrow, bars: named ? [1, 2] : null, label: a.text && { text: a.text, size: TYPE.text, p: a.mid, over: a.over, weight: kind === 'step' ? half ? 700 : 560 : undefined } };
  },
  // The way something is played: a dot where it starts, a low hop along a string, straight across them, an arrowhead where it lands. It is pale where it is only planned, and inked as each of its notes is heard.
  route(b, i) {
    const P = i.at || i.pts.map(q => b.at(...q)), path = [P[0]], stops = [0]; for (let k = 1; k < P.length; k++) { const [a, z] = [P[k - 1], P[k]]; if (Math.abs(a[1] - z[1]) < 1 && Math.abs(a[0] - z[0]) > 9) path.push(...curve([a, [(a[0] + z[0]) / 2, a[1] - 5.2], z]).slice(1)); else path.push(z); stops.push(total(path)); }
    return { kind: 'line', path, stops, own: true, w: pen(i.w ?? 'firm'), tone: i.tone || 'ink', a: i.a ?? 1, arrow: true, start: true, plan: i.plan ?? .34, ends: i.at ? i.ends : [i.pts[0], i.pts.at(-1)], played: i.pts };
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
  name(b, i) { const p = i.p || b.at(i.s, i.f), t = i.p ? null : b.find(i.s, i.f); return { kind: 'note', tone: i.tone || 'ink', len: 25, prims: [{ k: 'shape', p, shape: 0, r: 3.9, w: 0, cut: t && !t.solid && t.shape ? 1.0 : .4, strings: true }, ...(i.ring === false ? [] : [{ k: 'shape', p, shape: 0, r: 3.9, w: PEN.fine, to: .6 }]), type(p, i.text, wide(i.text, 3.36), 640, { from: .4, to: .95 })], waits: i.soon }; }
};
export const isLine = m => m.kind === 'line' || m.kind === 'arc' || m.kind === 'warp';      // laid first, so that notes and words clear them away
// A mark that comes and goes over the picture. A broken ring there is round a note of the chord that comes, so it is drawn as every coming note is.
export const signOf = (b, j, z = sizes(9)) => { const i = j.t === 'ring' && j.kind === 'octave' ? { ...j, kind: 'next', waits: true } : j; return prims(b, waiting({ key: i.t + JSON.stringify([i.s, i.f, i.p, i.kind, i.text, i.soon]), item: i, ...SIGNS[i.t](b, i, z) })); };

// ---- Everything printed in a picture ----
// What is still to come waits for its ink until it is heard: the notes of the next chord, their rings, the arrows that lead to them, and whatever a picture asks for (waits: true).
const waiting = m => { const t = m.note, a = m.item; m.waits = !!(m.waits || t?.waits || a?.waits || t && t.ring === 'next' && (m.kind === 'ring' || !t.solid) || m.kind === 'arc' && a?.kind === 'voice' && a.arrow && m.rim?.[1]?.ring === 'next'); if (m.waits) m.key += '*'; if (t?.blank || a?.blank) { m.plan = 0; m.key += '0'; } return m; };
export function signsOf(b, z = sizes(9)) {
  const raw = [], put = (key, m, more) => { if (m) raw.push({ key, ...m, ...more }); }, own = i => ({ item: i, layer: i.layer });
  for (const i of b.scene.ink) if (i.t !== 'arc' && SIGNS[i.t]) put(i.t[0] + JSON.stringify(i), SIGNS[i.t](b, i, z), own(i)); for (const a of b.arcs) put('a' + JSON.stringify([a.a, a.b, a.text, a.tone, a.arrow, a.kind, a.layer]), SIGNS.arc(b, a), own(a));
  for (const i of b.scene.drawn || []) if (SIGNS[i.t]) put('d' + (i.id ?? JSON.stringify(i)), SIGNS[i.t](b, i, z), own(i));
  for (const m of [...rows(b), ...faults(b)]) raw.push(m);
  for (const t of b.printed) put('n' + [t.p, t.role, t.label, t.sub, t.hue, t.dim, t.ring === 'next'], note(t, z, b.scene.home), { note: t });
  for (const t of b.all) { if (t.ring) put('r' + [t.p, t.solid, t.ring, t.shape], { kind: 'ring', tone: 'ink', len: 30, prims: ring(t.p, ringAt(t), t.ring) }, { note: t, layer: t.far ? 99 : undefined }); if (t.homeCue && t.shape === 2) put('c' + [t.p, t.solid, t.ring, t.shape], { kind: 'cue', tone: 'home', len: 6, prims: [{ k: 'stroke', pts: cueAt(t), w: PEN.bold }] }, { note: t }); }
  for (const m of raw) if (m.label && !(b.scene.drawn || []).includes(m.item)) m.label = { ...m.label, size: z.seen(m.label.size), least: z.seen(TYPE.small) }; for (const m of raw) if (m.sign) m.sign = { ...m.sign, size: z.seen(TYPE.small) };      // what is drawn at a place of its own on the sheet keeps the size it was given
  raw.forEach(waiting); return compose(b, raw).map(m => prims(b, m)).filter(m => m.prims.length);
}

// ---- From signs to things to print ----
function prims(b, m) {
  if (m.prims) { if (m.fade < 1) m.prims = m.prims.map(p => p.cut == null ? { ...p, a: (p.a ?? 1) * (p.k === 'area' ? m.fade ** 3 : m.fade) } : p); return m; }      // tints step back further than lines, because they add up
  const out = m.prims = [], a = (m.a ?? 1) * (m.fade ?? 1), l = m.label, L = m.path && lengths(m.path), end = L?.at(-1), T = l || m.arrow ? .92 : 1;
  if (m.kind === 'warp') { m.len = end; out.push(...strokes(m)); return m; }
  if (m.band) { m.len = end; if (m.stripe) for (const [s0, s1] of m.runs) out.push({ k: 'stroke', pts: part(m.path, s0, s1, L), w: m.w, a, from: s0 / end, to: s1 / end, u: [s0 / end, s1 / end] }); else out.push({ k: 'stroke', pts: m.path, w: m.w, a: a * (m.fade ?? 1) ** 2, tint: true }); return m; }      // a stripe is a line, so the notes clear it away
  if (m.fill) out.push({ k: 'area', rings: [m.path.slice(0, -1)], a: (m.fill === true ? .13 : m.fill) * (m.fade ?? 1) ** 3 });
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

// A line that comes and goes by itself while the music plays, whole, with nothing to give way to.
export const alone = (b, m) => prims(b, { ...m, runs: [[0, total(m.path)]] });

// How far along the neck each part of a mark reaches, left and right.
export const breadths = m => m.kind === 'warp' ? [] /* it runs along the whole neck, as the strings do */ : m.prims.map(p => { const e = Math.max(...[p.w || 0].flat()) / 2, l = p.k === 'area' ? p.rings.flat() : p.pts || (p.k === 'box' ? [p.a, p.b] : [p.p]), o = p.k === 'type' ? breadth(p.text, p.size) / 2 : (p.r || 0) * 1.1 + e; return [Math.min(...l.map(q => q[0])) - o, Math.max(...l.map(q => q[0])) + o]; });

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
  const { scene, X, row } = b, n = scene.strings.length, fr = scene.frets, bot = (n - 1) * GAP + 2.6, prims = [], boxes = [], e0 = pmin[0] + 4.6, e1 = pmin[0] + psize[0] - 5.6, home = X(-16.2), busy = x => b.all.filter(m => !m.loose && Math.abs(m.p[0] - x) < 8.4), under = x => scene.ink.filter(i => i.a && i.b && !i.p).filter(i => { const p = b.at(i.a[0], i.a[1])[0], q = b.at(i.b[0], i.b[1])[0]; return x > Math.min(p, q) - 3 && x < Math.max(p, q) + 3; }).length * 1.5 /* a name over a line hides where the line goes */, dir = b.left ? -1 : 1, side = -dir; let x = home;
  if (home < e0 + 3 || home > e1 - 3) { const start = b.left ? e1 : e0; let best = 1e9; for (let k = 4; k < 22; k += .5) { const at = start + dir * k, near = Math.min(...Array.from({ length: fr.count + 1 }, (_, f) => Math.abs(X(b.wire(f)) - at))), c = busy(at).length * 4 + under(at) + (near < 4 ? 1 : 0) + (Math.abs(at - X(0)) < 5 ? 5 : 0) + k * .03; if (c < best) { best = c; x = at; } } }
  const shut = x === home ? [] : busy(x), taken = s => shut.some(m => m.s === s), put = (a, q) => prims.push({ ...q, a }), word = (a, p, text, size, weight) => { put(a, type(p, text, size, weight)); boxes.push({ p, w: breadth(text, size) / 2 + .3, h: size * .36 + .3 }); }, stroke = (x0, y0, x1, y1, w) => ({ k: 'stroke', pts: [[x0, y0], [x1, y1]], w, flat: true, under: true }), dot = (f, y) => put(.3, { k: 'shape', p: [X(b.centre(f)), y], shape: 0, r: 1.5, w: 0, under: true, inlay: true });
  { const across = scene.strings.map((t, s) => [row(s) * GAP, gauge(t) / 2 + .17, t.start]).filter(v => !v[2]).sort((p, q) => p[0] - q[0]); let y = -2.6; for (const [at, half] of [...across, [bot, 0]]) { put(1, stroke(X(-.45), y, X(-.45), at - half, 1.1)); y = at + half; } }      // the nut: a bar with a slot for every string that lies in it
  const rim_ = .5, one = Math.floor((n - 1) / 2) + .5; if (fr.marks !== 'blocks') { for (const f of fr.single) dot(f, one * GAP); for (const f of fr.double) for (const y of [rim_, n - 1 - rim_]) dot(f, y * GAP); }
  if (fr.marks === 'blocks') for (const f of [...fr.single, ...fr.double]) put((fr.double.includes(f) ? .09 : .055) * (b.night ? .4 : 1), stroke(X(b.centre(f)), -2.6, X(b.centre(f)), bot, b.across(f)));
  if (fr.marks !== 'blocks') { for (const f of fr.single) put(.9, { k: 'shape', p: [X(b.centre(f)), bot + 3.0], shape: 0, r: .75, w: 0, under: true }); for (const f of fr.double) for (const d of [-1.3, 1.3]) put(.9, { k: 'shape', p: [X(b.centre(f)) + d, bot + 3.0], shape: 0, r: .75, w: 0, under: true }); }
  for (let f = 1; f <= fr.count; f++) { const s = fr.single.includes(f) || fr.double.includes(f) || f === fr.capo; word(z.firm(s ? .95 : .66), [X(b.centre(f)), bot + 6.8], f, s ? z.least(3.5) : z.least(2.5), s ? 660 : z.real < 9 ? 600 : 520); }
  const out = x === home ? 4 : X(0) > pmin[0] && X(0) < pmin[0] + psize[0] ? Math.max(4, Math.min(30, Math.abs(x - X(0)) - .8)) : 30 /* paper kept clear on the side away from the notes, but never through a nut that is in sight */; scene.strings.forEach((t, s) => { if (taken(s)) return; const y = row(s) * GAP; prims.push({ k: 'box', a: [x - (dir > 0 ? out : 4), y - 2], b: [x + (dir > 0 ? 4 : out), y + 2], cut: 0, strings: true }); word(z.firm(.94), [x - side * 1.55, y], t.name, z.grow(2.9), z.real < 9 ? 620 : 580); word(z.firm(.88), [x + side * 1.95, y], n - s, z.least(2.5), z.real < 9 ? 620 : 540); });
  if (fr.capo) put(.9, { ...stroke(X(b.wire(fr.capo) - 3.4), -4.2, X(b.wire(fr.capo) - 3.4), (n - 1) * GAP + 4.2, 3.0), flat: false });
  return { prims, boxes, names: [x, shut.map(m => m.s).sort().join('')], away: x === home ? 1e6 : x };
}
