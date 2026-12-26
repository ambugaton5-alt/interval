// What the light can say. A page says what it means, in plain data, and this works out where the lamp has to stand. Pure: no page, no sound, no clock, so every sentence can be tried on every instrument in Node.
//
//   { look: [who, ...] }            look here
//   { compare: [[who], [who]] }     these two, together
//   { follow: [who, ...], at }      along this path: where it is now, and the next place on it
//   { along: s, from, to }          along this string (s counted as the app counts it)
//   { across: [s, s2], from, to }   across these strings
//   { shape: [who, ...] }           one hand's notes
//   { coming: [place, ...] }      where something will be a moment from now. The only one that may light bare neck, and never while a question is open
//   { whole: true }                 the whole neck: no lamp
//   { ask: true }                   a question is open: no lamp. { ask: meaning } lights what may be chosen from, and only if every choice gets the same light
//
// who is a place { s, f }, a test on a note (n => ...), a piece of the picture { loose: its number } or a mark { ink: id }. It is looked up on the sheet as it is drawn at this moment. What is not there is not lit, so a light can never point at something that has not been shown, and if nothing is there, there is no light.
// Any of them may also carry both: true (reach up into the picture over the neck, where the two share their frets) and due (when it will be heard, on the sound clock).
import { EDGE, share } from './spot.js';
export const PIECE = 4.05, AIR = 2, GAP = 12.1;      // a piece of clay, and the paper left round what is meant
const list = v => v == null ? [] : Array.isArray(v) ? v : [v];

// The sheet as the light sees it: what is on it, and where. b is what board.js laid out (face.cur or flat.cur).
export function sheet(b) {
  const loose = b.scene.loose || [], fr = b.scene.frets, own = t => loose.some(l => l.s === t.s && l.f === t.f && l.p), on = b.all.filter(t => t.role !== 'rest' && !own(t));
  return { n: b.n, from: fr.from, to: fr.to, notes: on, dots: b.all.filter(t => t.role === 'rest' && !own(t)) /* there, but too faint to have a name on them */, loose: b.all.filter(own), drawn: b.scene.drawn || [], at: b.at, row: s => b.row(s) * GAP, x: f => b.X(b.centre(f)), box: b.box };
}
// The points a name stands for, each with how much room it takes.
export function find(sh, who) {
  if (typeof who === 'function') return sh.notes.filter(who).map(n => ({ p: n.p, r: PIECE, note: n })); if (who == null) return [];
  if (who.loose != null) { const l = sh.loose.find(q => q.f === who.loose); return l ? [{ p: l.p, r: PIECE, note: l }] : []; }
  if (who.ink != null) { const m = sh.drawn.find(d => d.id === who.ink), P = m && (m.at?.[0]?.length === 2 ? m.at : m.p ? [m.p] : []); return (P || []).map(p => ({ p, r: m.r ?? 1.5 })); }
  const n = [...sh.notes, ...sh.dots].find(n => n.s === who.s && n.f === who.f); return n ? [{ p: n.p, r: PIECE, note: n }] : [];
}
const reach = l => { const x0 = Math.min(...l.map(q => q.p[0] - q.r)), x1 = Math.max(...l.map(q => q.p[0] + q.r)), y0 = Math.min(...l.map(q => q.p[1] - q.r)), y1 = Math.max(...l.map(q => q.p[1] + q.r)); return [x0, y0, x1, y1]; };
// The smallest pool that lights all of these well: what is meant, a little air, and as much of the soft edge as it takes for the rim to be bright still. Things that lie in a slanting row get a pool that lies along them.
const SOFT = .5; export function round(l, { slant = true } = {}) {
  if (!l.length) return null; const own = (x0, y0, x1, y1) => ({ w: (x1 - x0) / 2 + AIR + EDGE * SOFT, h: (y1 - y0) / 2 + AIR + EDGE * SOFT }), [x0, y0, x1, y1] = reach(l), flat = { x: (x0 + x1) / 2, y: (y0 + y1) / 2, ...own(x0, y0, x1, y1), turn: 0 }; if (!slant || l.length < 2) return flat;
  const mx = l.reduce((s, q) => s + q.p[0], 0) / l.length, my = l.reduce((s, q) => s + q.p[1], 0) / l.length; let a = 0, b = 0, c = 0; for (const { p } of l) { a += (p[0] - mx) ** 2; b += (p[0] - mx) * (p[1] - my); c += (p[1] - my) ** 2; } const t = .5 * Math.atan2(2 * b, a - c); if (Math.abs(t) < .12 || Math.abs(t) > 1.45) return flat;
  const C = Math.cos(t), S = Math.sin(t), turned = reach(l.map(q => ({ p: [q.p[0] * C + q.p[1] * S, q.p[1] * C - q.p[0] * S], r: q.r }))), o = own(...turned), u = (turned[0] + turned[2]) / 2, v = (turned[1] + turned[3]) / 2; return o.w * o.h < flat.w * flat.h * .66 ? { x: u * C - v * S, y: u * S + v * C, ...o, turn: t } : flat;
}
// How brightly a pool lights each of these, at its middle.
export const lit = (pool, l) => l.map(q => share(pool, q.p[0], q.p[1]));

// From what is meant to where the pool lies, or null for no lamp. on: what was found, for whoever wants to check.
export function cast(m, sh) {
  if (!m || m.whole || m.ask === true) return null; if (m.ask) { if (m.ask.coming) return null; const c = cast(m.ask, sh); if (!c || !c.on.length) return null; const v = lit(c, c.on); return Math.min(...v) > Math.max(...v) * .985 ? { ...c, asking: true } : null; }
  const all = w => list(w).flatMap(q => find(sh, q)), span = Math.abs(sh.x(sh.to) - sh.x(Math.max(1, sh.from))) || 1, done = (pool, on) => pool && { ...pool, on, both: !!m.both, due: m.due ?? null }; let l = [];
  if (m.look || m.shape) l = all(m.look || m.shape); else if (m.coming) l = m.coming.filter(q => q.s >= 0 && q.s < sh.n && q.f <= sh.to).map(q => ({ p: sh.at(q.s, q.f), r: PIECE })); else if (m.compare) { const g = m.compare.map(all); if (g.some(x => !x.length)) return null; l = g.flat(); } else if (m.follow) { const P = m.follow.map(q => find(sh, q)[0]).filter(Boolean), i = Math.max(0, Math.min(P.length - 1, m.at ?? 0)); l = P.slice(i, i + (m.reach ?? 2)); if (!l.length) l = P.slice(-1); }
  else if (m.along != null || m.across) { const rows = m.across ?? [m.along]; if (rows.some(s => !(s >= 0 && s < sh.n))) return null; const a = sh.x(Math.max(sh.from, m.from ?? sh.from)), z = sh.x(Math.min(sh.to, m.to ?? sh.to)); l = rows.flatMap(s => [{ p: [a, sh.row(s)], r: PIECE }, { p: [z, sh.row(s)], r: PIECE }]); return done({ ...round(l, { slant: false }), h: (Math.max(...rows.map(sh.row)) - Math.min(...rows.map(sh.row))) / 2 + PIECE + EDGE * .42 }, l); }
  if (!l.length) return null; const pool = round(l, { slant: m.slant !== false && !m.both });
  // A light over nearly everything picks nothing out. Then the room is better left as it is.
  return pool.w * Math.max(.25, Math.cos(pool.turn)) > span * .40 && !m.wide ? null : done(pool, l);
}
