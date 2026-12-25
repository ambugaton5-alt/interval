// Where the work is. How far the fretting hand has to go, and how the pick has to jump, against the time there is for it. Pure.
// It measures distance and time and nothing else. It doesn't know which fingers you like.
const LAND = 1, LEAST = .045;
/** What one stroke asks of the fretting hand, given what is down already: frets travelled, strings crossed, fingers that move, fingers that stay. */
export function reach(down, notes) {
  const come = notes.filter(n => n.new && !n.free), stay = notes.filter(n => !n.new && !n.free).length, free = [...down.values()].filter(d => !d.free && !notes.some(n => n.s === d.s && n.f === d.f)), used = new Set(); let far = 0, moved = 0;
  for (const n of come) { let best = null; for (const d of free) { if (used.has(d)) continue; const w = Math.abs(n.f - d.f) + .6 * Math.abs(n.s - d.s); if (!best || w < best.w) best = { w, d }; } moved++; far += best ? (used.add(best.d), best.w) + .5 : LAND; }
  return { far, moved, stay };
}
/** list: the strokes from hands(). spb: seconds in a beat at the song's own speed. Every stroke gets `work`: frets a second, near enough. */
export function work(list, spb) {
  const down = new Map(), out = []; let was = null;
  for (const q of list) { const r = reach(down, q.notes), time = was ? Math.max(LEAST, (q.b - was.b) * spb) : 2, jump = was && q.notes.length < 3 ? Math.max(0, Math.abs(q.notes[0].s - was.notes.filter(n => !n.quiet).at(-1).s) - 1) : 0; for (const n of q.notes) down.set(n.s, n); out.push({ b: q.b, c: q.c, ...r, time, left: r.far / time, right: (1 + jump) / time * .22, work: r.far / time + (1 + jump) / time * .22 }); was = q; }
  return out;
}
/** One number for a stretch: its hardest moment counts most, and a crowd of hard ones counts a little more. */
export function heft(marks, a, b) { const l = marks.filter(m => m.b >= a - 1e-6 && m.b < b - 1e-6).map(m => m.work).sort((x, y) => y - x); return l.length ? l[0] + .5 * (l[1] ?? 0) + .25 * (l[2] ?? 0) + l.reduce((n, v) => n + v, 0) / Math.max(1, b - a) * .4 : 0; }
/** The hardest run of `size` bars, and how every bar compares. from, to: the bars that may be chosen. */
export function ridge(marks, bars, n, size = 2) { // The way into a bar is work for the bar before it: you come to your own first beat from a rest, and you do have to land on the one after.
  const each = Array.from({ length: bars }, (_, i) => heft(marks, i * n + .05, (i + 1) * n + .05)); let best = 0, top = -1; for (let i = 0; i + size <= bars; i++) { const h = heft(marks, i * n + .05, (i + size) * n + .05); if (h > top + 1e-9) { top = h; best = i; } } return { each, best }; }
/** The moment in a stretch where the fretting hand has most to do. */
export const crux = (marks, a, b) => { const l = marks.filter(m => m.b >= a - 1e-6 && m.b <= b + 1e-6 && m.moved); return l.reduce((x, m) => !x || m.left > x.left + 1e-9 ? m : x, null); };
