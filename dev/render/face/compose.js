// Fitting signs together on one neck. It can carry every picture there is at once, if it is never all equally loud.
// Each picture laid over another is a layer, and the one being looked at is in front. A layer further back is printed paler and with a finer pen, and passes under what lies before it: its lines are lifted there, as a road is drawn where it goes under a bridge.
import { hyp, lengths, point, runs, nearest, spread } from './lines.js'; import { TYPE, PEN, breadth, ringAt, isDot, cueAt, thinner } from './signs.js'; import { hops, warps, lie, lies } from './warp.js';
export const LANE = 1.35;      // how far apart lines run that join the same two notes
const BACK = [1, .78, .72, .67, .63, .60], AIR = .45, STRIPE = 1.7, RINGS = 99;      // how strong each layer is, front first; how much paper shows where one line passes under another; how broad a band is that has narrowed; the layer of rings that a picture further back asked for

// ---- Notes ----  In millimetres from the middle: how far a note itself reaches, how near a line may pass that does not belong to it, and where a bow stops that does.
const bodyOf = t => isDot(t) ? .95 : t.ring ? ringAt(t) + (t.ring === 'same' ? 1.2 : .2) : t.solid ? [4.05, 4.72, 4.8, 4.42][t.shape] : t.role === 'passing' ? 2.8 : [4.05, 4.6, 4.75, 4.35][t.shape];
const roomOf = t => isDot(t) ? 1.45 : t.ring ? Math.max(5, ringAt(t) + (t.ring === 'same' ? 1.6 : .65)) : t.solid ? 5 : t.role === 'passing' ? 3.3 : 4.75;
const rimOf = t => !t ? 5.6 : isDot(t) ? 2.1 : t.ring ? ringAt(t) + (t.ring === 'same' ? 1.75 : .8) : t.solid ? [4.05, 4.75, 4.95, 4.45][t.shape] + .95 : t.role === 'passing' ? 3.6 : [3.95, 4.3, 4.5, 4.2][t.shape] + .75;
const wordOf = t => t.ring ? ringAt(t) + (t.ring === 'same' ? 1.3 : .35) : isDot(t) ? 1 : t.solid ? 4.5 : t.role === 'passing' ? 2.7 : 4.1;      // how near a word may come

// What is already there: notes, boxes round words, and points along the lines laid so far, sorted into squares of 4 mm so that near ones are found at once.
function sheetOf(b) {
  const squares = new Map(), at = (x, y) => (x >> 2) * 4096 + (y >> 2), boxes = [...(b.fixed?.boxes || [])]; for (const t of b.all) if (t.homeCue && t.shape === 2) { const [p, q] = cueAt(t); boxes.push({ p: [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], w: Math.abs(p[0] - q[0]) / 2 + .4, h: Math.abs(p[1] - q[1]) / 2 + .4 }); }
  return { rows: lies(b.scene) ? warps(b.scene.strings).map(w => lie(b, w)) : [], notes: b.all.map(t => ({ t, p: t.p, r: roomOf(t) })), boxes, lay(x, y, e, level) { const k = at(x, y), o = { x, y, e, level }; squares.has(k) ? squares.get(k).push(o) : squares.set(k, [o]); }, some(x, y, w, h, f) { for (let i = x - w - 2 >> 2; i <= x + w + 2 >> 2; i++) for (let j = y - h - 2 >> 2; j <= y + h + 2 >> 2; j++) if (squares.get(i * 4096 + j)?.some(f)) return true; return false; } /* no line reaches further than 2 mm */ };
}

// ---- Who is in front ----
function rank(b, marks) {
  const layers = [...new Set(marks.filter(m => m.layer != null && m.layer !== RINGS).map(m => m.layer))].sort((p, q) => (q === b.scene.front) - (p === b.scene.front) || p - q);
  for (const m of marks) { if (m.under) { m.level = layers.length + 1; m.fade = 1; continue; } m.level = m.layer == null ? 0 : m.layer === RINGS ? layers.length : layers.indexOf(m.layer); m.fade = m.layer === RINGS ? .5 : BACK[Math.min(m.level, BACK.length - 1)]; if (m.path && !m.band && m.level) m.w = thinner(m.w, Math.min(2, m.level)); }
}
// Tints laid over tints turn to mud, and then no colour means anything. So only the foremost picture that has any is filled. One further back keeps the outline of each of its patches, in the same ink, and a band along a string narrows to a stripe.
const patches = m => m.fill ? [m.path] : (m.prims || []).flatMap(p => p.k === 'area' ? p.rings : []);
function outlines(marks, night) {
  const first = Math.min(...marks.filter(m => m.band || patches(m).length).map(m => m.level)); return marks.flatMap(m => m.level <= first ? [m] : m.band ? [{ ...m, w: STRIPE, a: night ? .3 : .45, stripe: true }] : m.fill ? [{ ...m, fill: null }] : patches(m).length ? patches(m).map((path, i) => ({ ...m, key: m.key + '/' + i, kind: 'line', prims: null, path, closed: true, w: PEN.hair, a: 1 })) : [m]);
}
// Lines that join the same two notes run side by side, always as far apart, whatever the angle.
function lanes(lines) {
  const sets = new Map(); for (const m of lines) if (m.edge) { const k = m.edge.map(String).sort().join(); sets.has(k) ? sets.get(k).push(m) : sets.set(k, [m]); }
  for (const l of sets.values()) if (l.length > 1) { l.sort((p, q) => p.level - q.level || (p.ticks || 0) - (q.ticks || 0)); const [a, z] = l[0].path, u = hyp(z[0] - a[0], z[1] - a[1]) || 1, n = [-(z[1] - a[1]) / u, (z[0] - a[0]) / u]; l.forEach((m, i) => { const d = (i - (l.length - 1) / 2) * LANE; m.lane = l.length; m.path = m.path.map(([x, y]) => [x + n[0] * d, y + n[1] * d]); }); }
}
// A word has a box that nothing else may enter. If it would cover a note, another word or a line in front of it, it moves along its own line, or a little aside. Behind the front layer it is left out when there is no room at all.
function seat(sheet, m) {
  const l = m.label; if (m.level) l.size = Math.max(l.least ?? TYPE.small, l.size * .85); const w = breadth(l.text, l.size) / 2 + .3, h = l.size * .36 + .3, L = m.path && lengths(m.path), along = t => point(m.path, L.at(-1) * t, L).slice(0, 2); if (l.align) l.p = [l.p[0] + (l.align === 'left' ? 1 : l.align === 'right' ? -1 : 0) * (w - .3), l.p[1]];
  const free = q => { let v = 9; for (const n of sheet.notes) if (Math.abs(n.p[0] - q[0]) < w + 9 && Math.abs(n.p[1] - q[1]) < h + 9) v = Math.min(v, hyp(Math.max(0, Math.abs(q[0] - n.p[0]) - w), Math.max(0, Math.abs(q[1] - n.p[1]) - h)) - wordOf(n.t)); for (const o of sheet.boxes) v = Math.min(v, Math.max(Math.abs(q[0] - o.p[0]) - w - o.w, Math.abs(q[1] - o.p[1]) - h - o.h)); return v > -.2 && m.level && sheet.some(q[0], q[1], w, h, o => Math.abs(o.x - q[0]) < w + o.e + .2 && Math.abs(o.y - q[1]) < h + o.e + .2) ? -.3 : v; };
  const first = l.p ?? along(.5), onLine = m.path && !l.over, fixed = m.kind === 'text' && !m.level && m.item?.p; let best = first, room = free(first);
  if (room < .15 && !fixed) { const tries = onLine ? [.45, .55, .4, .6, .35, .65, .3, .7, .25, .75].map(along) : []; for (const d of onLine ? [2.9, -2.9] : [1.2, 2.4, 3.6, 4.8]) for (const [x, y] of onLine ? [[0, 1]] : [[1, 0], [-1, 0], [0, -1], [0, 1]]) tries.push([first[0] + x * d, first[1] + y * d]); for (const q of tries) { const v = free(q); if (v > room + .05) { room = v; best = q; if (v >= .15) break; } } }
  if (room < -.2 && m.level) { m.label = null; if (!m.path) m.gone = true; return; } l.p = best; sheet.boxes.push({ p: best, w, h, of: m });
}
// Where a line may run. It keeps off notes that are not its own and off words, and passes under every line of a layer before it. The edge of a shape further back that jogs along the warp leaves that stretch to the warp's own row, which says the same.
function lift(sheet, m) {
  if (m.closed) m.path = [...m.path, m.path[0]]; const L = m.l = lengths(m.path), end = L.at(-1), e = m.w / 2 + (m.lean ? Math.abs(m.lean[1]) : 0), off = q => nearest(m.path, q, L)[0], far = m.far_ = spread(m.path), close = m.closed ? 2.6 : 1, through = m.lane ? m.lane * LANE / 2 + .3 : close;
  const mine = m.rim || (m.own ? sheet.notes.filter(n => !far(n.p, 6.4) && off(n.p) < 6.4).map(n => n.t) : []), short = m.rim && !m.arrow && !m.dash && end < 14, from = q => { const n = sheet.notes.find(n => hyp(n.p[0] - q[0], n.p[1] - q[1]) < 1); return n ? rimOf(n.t) : 0; }, [a = 0, z = 0] = short ? [3.4, 3.4] : m.rim ? mine.map(rimOf) : m.start ? [from(m.path[0]), from(m.path.at(-1))] : [];
  const walls = []; for (const n of sheet.notes) { const near = bodyOf(n.t) + .3 + e; if (far(n.p, near) || mine.includes(n.t)) continue; const d = off(n.p); if (d < near && !(n.t.solid && d < through)) walls.push({ p: n.p, r: d < close ? Math.min(n.r, rimOf(n.t) - .2) : n.r }); } const words = sheet.boxes.filter(o => !far(o.p, o.w + 2) && off(o.p) < o.w + 2 && !(o.of === m && m.label?.over));
  const near = (q, x, y, r) => { const u = q[0] - x, v = q[1] - y; return u * u + v * v < r * r; }; if (m.under) m.free = (q, tip) => !sheet.some(q[0], q[1], .5, .5, o => o.level < (tip ? 1 : m.level) && near(q, o.x, o.y, o.e + (tip ? .34 : .45)));      // the row of the warp leaves out a stroke that would touch a line, and keeps the rest. Between two pale edges that run along it there is room
  const jogs = (m.level || m.bent) && !m.under && !m.hop ? m.path.flatMap((q, i) => i && Math.abs(q[1] - m.path[i - 1][1]) < .02 && sheet.rows.some(y => Math.abs(y - q[1]) < .4) ? [[L[i - 1], L[i]]] : []) : [];
  m.runs = runs(m.path, (q, at) => !jogs.some(j => at > j[0] && at < j[1]) && !walls.some(n => near(q, n.p[0], n.p[1], n.r + e)) && words.every(o => Math.max(Math.abs(q[0] - o.p[0]) - o.w, Math.abs(q[1] - o.p[1]) - o.h) > .25 + e) && !(m.level && !m.under && sheet.some(q[0], q[1], 0, 0, o => o.level < m.level && near(q, o.x, o.y, o.e + e + AIR))), a, end - z, m.under ? 1.4 : m.level ? Math.min(4, .3 * (end - a - z)) : m.dash ? .6 : .9);
  if (m.level && !m.fill && !m.under && m.runs.reduce((s, r) => s + r[1] - r[0], 0) < .45 * (end - a - z)) return void (m.gone = true);      // crumbs of a line say nothing, but a tint without its edge still does
}
export function compose(b, marks) {
  rank(b, marks); marks = outlines(marks, b.scene.night ?? b.night); const sheet = sheetOf(b), lines = marks.filter(m => m.path && !m.band), over = hops(b, lines); marks.push(...over); lines.push(...over); lanes(lines); for (const m of marks) if (m.sign) sheet.boxes.push({ p: m.sign.p, w: breadth(m.sign.text, m.sign.size) / 2 + .3, h: m.sign.size * .36 + .3, of: m, sign: true }); const levels = [...new Set(marks.map(m => m.level))].sort((p, q) => p - q), deep = levels.length > 1;
  const run = (m, s, t, e) => { for (let l = s; l <= t; l += .5) { const p = point(m.path, l, m.l); sheet.lay(p[0], p[1], e, m.level); } };
  for (const level of levels) { for (const m of marks) if (m.stripe && m.level === level) { m.l = lengths(m.path); m.runs = runs(m.path, q => sheet.boxes.every(o => Math.max(Math.abs(q[0] - o.p[0]) - o.w, Math.abs(q[1] - o.p[1]) - o.h) > .2 + m.w / 2), 0, m.l.at(-1), 3); for (const [a, z] of m.runs) run(m, a, z, m.w / 2); } for (const m of marks.filter(m => m.label && m.level === level).sort((p, q) => (p.kind === 'text') - (q.kind === 'text'))) seat(sheet, m); for (const m of lines) if (m.level === level) { lift(sheet, m); if (deep && !m.gone) for (const [a, z] of m.runs) run(m, a, z, m.w / 2); } }
  // An inlay is only a landmark, so it gives way to any line or word that comes too near.
  for (const p of b.fixed?.prims || []) if (p.inlay) p.hidden = sheet.boxes.some(o => o.of && Math.abs(o.p[0] - p.p[0]) < o.w + .8 && Math.abs(o.p[1] - p.p[1]) < o.h + .8) || lines.some(m => { if (m.gone || m.far_(p.p, 1.25)) return false; const [d, at] = nearest(m.path, p.p, m.l); return d < 1.25 && m.runs.some(([s, e]) => at > s - 1.25 && at < e + 1.25); }); return marks.filter(m => !m.gone);
}
