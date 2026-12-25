// What the guitar in the band really plays, bar by bar, and what each of your hands would have to do about it. Pure.
// The band's arrangement is a list of plucks. Here they become strokes of the pick, and fingers that land, stay and lift: a note is `new` where a finger has to do something, and not where the pick only strikes it again.
const GRID = [0, 1 / 4, 1 / 3, 1 / 2, 2 / 3, 3 / 4, 1 / 6, 5 / 6, 1], NEAR = .04, PALM = .28, DEAD = .97;
/** A moment as it would be written: players wander a little, and the paper shouldn't. */
export const snap = (b, slack = .07, grid = GRID) => { const n = Math.floor(b + 1e-6), x = b - n, off = c => Math.abs(c - x) + (Math.abs(c * 4 % 1) < 1e-9 ? 0 : Math.abs(c * 3 % 1) < 1e-9 || Math.abs(c * 3 % 1 - 1) < 1e-9 ? .02 : .05), g = grid.reduce((a, c) => off(c) < off(a) ? c : a, 0);      // an early stroke on the beat is likelier than one on the sixth part before it
  return Math.abs(g - x) <= slack ? n + g : b; };
/** Where every bar begins, and the chords, in beats from the start. marks: the arrangement's own. */
export function clock(arr) {
  const heads = arr.marks.filter(m => !m.seg), S = arr.secPerBeat, n = arr.beatsPerBar, at = t => { let i = heads.findLastIndex(m => m.t <= t + 1e-6); if (i < 0) i = 0; return i * n + (t - heads[i].t) / S; };
  return { S, n, bars: heads.length, at, chords: arr.marks.map(m => ({ b: snap(at(m.t)), si: m.si, bi: m.bi, seg: m.seg || 0, name: m.name })) };
}
/** Strokes: everything that sounds within a hair is one movement of the pick. place(e) says which string and fret, or null. */
export function strokes(arr, place, { from = -Infinity, to = Infinity, who = 'gtr' } = {}) {
  const c = clock(arr), out = []; let now = null;
  for (const e of arr.events) {
    if (e.inst !== who || e.k !== 'pluck' && e.k !== 'on') continue; const p = place(e); if (!p) continue; const raw = c.at(Math.max(0, e.t));
    if (now && e.t - now.sec <= NEAR && now.notes.some(q => q.s === p.s)) continue;      // one string, one note: under a capo two of them can land on the same one
    if (!now || e.t - now.sec > NEAR) { now = { sec: e.t, b: raw, notes: [] }; out.push(now); }
    now.notes.push({ s: p.s, f: p.f, m: e.n, v: e.v ?? .7, mute: e.mute || 0 });
  }
  const slack = Math.min(.12, Math.max(.07, .03 / c.S)), fast = c.S < .22, half = [0, .5, 1];      // where a beat goes by in a fifth of a second nobody divides it by four
  return out.map(q => { const s = q.notes.map(n => n.s), up = q.notes.length > 1 && s[0] > s.at(-1), mute = Math.min(...q.notes.map(n => n.mute)); return { b: fast ? snap(q.b, .2, half) : snap(q.b, slack), dir: q.notes.length > 1 ? up ? 'up' : 'down' : null, v: Math.max(...q.notes.map(n => n.v)), how: mute >= DEAD ? 'dead' : mute >= PALM && q.notes.every(n => n.mute > .5) ? 'palm' : 'open', notes: q.notes.sort((a, b) => a.s - b.s) }; }).filter(q => q.b >= from - 1e-6 && q.b < to - 1e-6);
}
/** Does one player double another? How much of his part the other one is playing at the same moment, on the same pitch. */
export function doubles(arr, who, of) { const l = arr.events.filter(e => e.inst === of && (e.k === 'pluck' || e.k === 'on')), at = new Map(); for (const e of l) { const k = Math.round(e.t * 25); for (const d of [-1, 0, 1]) at.set(k + d + ':' + e.n, 1); } const m = arr.events.filter(e => e.inst === who && (e.k === 'pluck' || e.k === 'on')); return m.length ? m.filter(e => at.has(Math.round(e.t * 25) + ':' + e.n)).length / m.length : 0; }
/** The chord under a moment. */
export const under = (chords, b) => chords.findLastIndex(c => c.b <= b + .02);
/**
 * Which notes the fretting hand has to do something about. A strummed chord is taken all at once, when it is first struck; picked notes are taken one at a time.
 * A finger that was already there stays there, unless a whole chord has gone by without it.
 */
export function hands(list, chords, open = () => 0) {
  const spans = new Map(); for (const q of list) { const c = under(chords, q.b); if (!spans.has(c)) spans.set(c, []); spans.get(c).push(q); } const held = new Map(), out = [];
  for (const [c, l] of [...spans].sort((a, b) => a[0] - b[0])) {
    const frets = new Map(); let clash = false; for (const q of l) for (const n of q.notes) { if (frets.has(n.s) && frets.get(n.s).f !== n.f) clash = true; frets.set(n.s, n); } const strum = !clash && l.reduce((a, q) => a + q.notes.length, 0) / l.length >= 2.15 && frets.size > 2;
    l.forEach((q, k) => { const row = strum && !k ? [...frets.values()].map(n => ({ ...n, quiet: !q.notes.some(x => x.s === n.s) })).sort((a, b) => a.s - b.s) : q.notes;
      out.push({ ...q, c, strum, notes: row.map(n => { const was = held.get(n.s), same = was && was.f === n.f && was.c >= c - 1; held.set(n.s, { f: n.f, c }); return { ...n, free: n.f <= open(n.s), new: !same }; }) }); });
  }
  return out;
}
/** Every finger, from where it lands to the last time its string is struck before it moves. */
export function fingers(list) { const on = new Map(), out = []; for (const q of list) for (const n of q.notes) { const was = on.get(n.s); if (n.new || !was || was.f !== n.f) { const x = { s: n.s, f: n.f, m: n.m, c: q.c, b: q.b, end: q.b, free: n.free, mute: n.mute }; on.set(n.s, x); out.push(x); } else if (!n.quiet) was.end = q.b; } return out; }

// ---- A line for an instrument whose part has no strings written ----  Every note could be in several places. Keep the whole way through as short as it can be, and near the nut when it makes no difference.
export function lay(midis, inst) {
  const at = m => inst.midi.flatMap((o, s) => { const f = m - o, lo = Math.max(inst.capo || 0, inst.starts?.[s] || 0); return f >= lo && f <= Math.min(inst.frets, 17) ? [{ s, f }] : []; }), cost = (a, b) => (a.f && b.f ? Math.max(0, Math.abs(a.f - b.f) - 2) * 1.2 + Math.abs(a.f - b.f) * .25 : 0) + Math.abs(a.s - b.s) * .3; let rows = null; const back = [];
  for (const m of midis) { const l = at(m); if (!l.length) return null; const next = l.map(p => { if (!rows) return { p, w: p.f * .1, i: -1 }; let best = null; rows.forEach((r, i) => { const w = r.w + cost(r.p, p) + p.f * .02; if (!best || w < best.w) best = { p, w, i }; }); return best; }); back.push(next); rows = next; }
  if (!rows) return []; let i = rows.reduce((a, r, j) => r.w < rows[a].w ? j : a, 0); const out = []; for (let k = back.length - 1; k >= 0; k--) { out.unshift(back[k][i].p); i = back[k][i].i; } return out;
}
/**
 * Some bars cut out of an arrangement, everybody's part, at another speed. a, z: beats. rate: 1.25 is a quarter slower. keep(e, b): false or 0 leaves an event out, and a number plays it that much softer.
 * Past the end it goes on from the beginning. What was already sounding is left behind, and what would ring over the end is stopped there, or the band would hold a chord from bars you never reach.
 */
export function slice(arr, a, z, { rate = 1, keep = () => true } = {}) {
  const S = arr.secPerBeat, end = (z - a) * S, HAIR = .03, out = [], on = new Map(), name = e => `${e.inst}|${e.s ?? ''}|${e.k === 'pluck' || e.k === 'damp' ? '' : e.n ?? e.p ?? ''}`;
  for (const lap of [0, 1]) for (const e of arr.events) { const t = e.t + lap * arr.length - a * S; if (t < -HAIR || t >= end - HAIR && lap * arr.length - a * S + e.t >= end - HAIR && e.k !== 'off' && e.k !== 'damp') continue; const stops = e.k === 'off' || e.k === 'damp', t0 = e.t0 == null ? null : e.t0 + lap * arr.length - a * S; if (stops && (t0 != null ? t0 < -HAIR || t0 >= end - HAIR : t >= end)) continue; const soft = keep(e, a + t / S); if (!soft) continue; const x = { ...e, ...(e.v != null && soft !== true ? { v: Math.min(1, e.v * soft) } : {}), t: Math.min(Math.max(0, t), end - .004) * rate }; if (t0 != null) x.t0 = Math.max(0, t0) * rate; if (e.duration != null) x.duration = Math.min(e.duration, end - Math.max(0, t)) * rate; out.push(x); if (stops) on.delete(name(e)); else if (e.k === 'on' || e.k === 'pluck') on.set(name(e), x); }
  for (const x of on.values()) out.push(x.k === 'on' ? { t: (end - .004) * rate, inst: x.inst, k: 'off', n: x.n, t0: x.t } : { t: (end - .004) * rate, inst: x.inst, k: 'damp', s: x.s, t0: x.t });
  return { events: out.sort((x, y) => x.t - y.t || (y.k === 'damp' || y.k === 'off') - (x.k === 'damp' || x.k === 'off')), length: end * rate, secPerBeat: S * rate };
}
