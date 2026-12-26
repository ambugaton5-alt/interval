// Now and then the whole band does something together that you didn't see coming, the way people do who have played together for years. In a practice loop only, two or three times in three minutes.
//
// It is decided before the section begins, so a band that is playing live knows two bars ahead. It never comes in the first eight bars, never twice the same in a row, never on top of a tune,
// a part you locked or a bar you fixed, and it is over when the next section starts. `variation` says how often. At nothing, never.
import { T, mod, rng } from './theory.mjs';

export const WORDS = {
  stop: 'the band stops on one and leaves you the bar', push: 'everybody arrives half a beat early', duo: 'the bass and the drums go on by themselves', drop: 'the kick and the bass drop out, and come back together',
  unison: 'the whole band plays one line, into the next section', three: 'the band leans on every third eighth for two bars, and lands on one', pedal: 'the bass stays on home while the chords move over it',
};
const MACHINES = ['house', 'acid', 'trance', 'synthwave', 'dreamwave', 'synthpop', 'italo', 'electropop', 'trap', 'dembow', 'gfunk', 'chiptune'], JAZZ = ['swing', 'jazzwaltz'], LATIN = ['bossa', 'samba', 'salsa', 'cumbia', 'rumba'], PLAIN = ['folk', 'bluegrass', 'celtic', 'ballad', 'country', 'twostep', 'gospel', 'soul68', 'slowblues'];
/** What this band would do. A riff has its own stops and runs at the end of its phrases, so those players keep to what leaves the riff alone. */
export function likes(style, { ease = 0, meter = '4/4' } = {}) {
  const id = style.id, four = meter === '4/4'; if (style.exact) return []; if (MACHINES.includes(id)) return ['drop', 'pedal']; if (style.riffs) return ease ? ['duo'] : ['duo', 'duo', 'unison']; if (style.noDrums) return ['stop', 'pedal', 'unison'];
  if (ease) return ['stop', 'duo']; if (JAZZ.includes(id)) return ['stop', 'duo', 'pedal', 'unison', ...(four ? ['three', 'push'] : [])]; if (LATIN.includes(id)) return ['stop', 'duo', 'unison', ...(id === 'salsa' ? [] : ['push'])]; if (PLAIN.includes(id)) return ['stop', 'pedal', 'duo', ...(four ? ['push'] : [])];
  return ['stop', 'duo', 'pedal', 'unison', ...(four ? ['push', 'three'] : [])];
}
/** The surprises of one time through. */
export function plot(secs, tl, { style, seed = 1, pass = 0, vary = .5, ease = 0, only = null }) {
  const can = only || likes(style, { ease, meter: tl.bars[0].m.sig }); if (!can.length || vary < .05) return []; const r = rng(seed, 'surprise', style.id, pass), out = [], odds = (.14 + .5 * Math.min(1, vary)) * (ease ? .6 : 1); let last = null, free = pass ? 4 : 8;
  const S = secs.filter(s => !['intro', 'end', 'stop', 'break'].includes(s.role) && !s.play && s.n >= 8), put = s => {
    const moves = new Set(tl.changes.filter(c => c.t < tl.bars[s.from + s.n - 1].at + 1 && c.end > tl.bars[s.from + s.n / 2 | 0].at).map(c => c.c.root)).size > 1, L = can.filter(k => k !== last && (k !== 'pedal' || moves) && (k !== 'push' || tl.bars[s.from + 4])); if (!L.length) return;
    const kind = L[Math.floor(r() * L.length)], half = s.n >> 2 << 1, [k, n] = { stop: [s.n - 1, 1], unison: [s.n - 1, 1], three: [s.n - 2, 2], push: [half, 0], duo: [s.n - 4, 4], drop: [s.n - 4, 4], pedal: [half, s.n - half] }[kind], b = tl.bars[s.from + k], e = tl.bars[s.from + k + Math.max(1, n) - 1]; if (!b || tl.bars.slice(s.from + k, s.from + k + Math.max(1, n)).some(x => x.chords.some(c => c.c.nc))) return;
    out.push({ kind, sec: s.i, bar: s.from + k, n, a: b.at, z: n ? e.at + e.len : b.at, words: WORDS[kind], pick: r() }); last = kind; free = s.from + s.n + 8; };
  for (const s of S) { const yes = r() < odds; if (yes && s.from + 4 >= free) put(s); } if (!out.length) { const L = S.filter(s => s.from >= (pass ? 0 : 8)); if (L.length >= 4) put(L[Math.floor(r() * L.length)]); } return out;
}

// ─── What each of them does about it ────────────────────────────────────────
const away = (ns, a, z, drums = false) => ns.filter(n => n.t < a - 1 || n.t >= z - 1).map(n => !drums && n.t < a && n.t + n.d > a ? { ...n, d: a - n.t } : n);
/** Lines a whole band plays: when each note comes, and how many steps of the scale it is from the chord it is on its way to. Eight notes, and the ninth is the next bar. */
const BLUES = [['x..x..x.x.x.xxx.', [7, 6, 4, 3, 4, 3, 2, -1]], ['x..x..x.x.x.xxx.', [0, 2, 3, 4, 2, 3, 4, 6], 7], ['..x.x.x.x.x.xxx.', [4, 3, 4, 6, 4, 3, 2, -1]]], RUNS = [['x.x.x.x.x.x.x.x.', [8, 7, 6, 5, 4, 3, 2, 1]], ['x..x..x..x..xxxx', [4, 7, 3, 6, 2, 3, 2, 1]], ['x.x.x.x.x.x.x.x.', [0, 4, 0, 3, 0, 2, 0, 1]], ['x.xx..x.xx..x.x.', [4, 7, 3, 6, 2, 5, 1, 4]]], BOP = [['x.xx.xx.xx.x', [2, 4, 6, 8, 7, 5, 4, 1]], ['x.xx.xx.xx.x', [7, 5, 6, 4, 5, 3, 2, 1]], ['..xx.xx.xx.x', [4, 6, 8, 7, 5, 3, 1]]], TWELVE = [['x.xx.xx.xx.x', [7, 6, 4, 3, 4, 3, 2, -1]], ['x.xx.xx.xx.x', [0, 2, 3, 4, 2, 3, 4, 6], 7]];
export const LINES = [...BLUES, ...RUNS, ...BOP, ...TWELVE];
/** One line for the last bar, in the key, on its way to the next chord. In a short bar it starts later. */
export function line(ev, { style, key, tl }) {
  const b = tl.bars[ev.bar], g = b.m.comp || style.grid === 3 ? 3 : 4, un = T / g, per = Math.round(b.len / un), pool = g === 3 ? (style.swing === 'jazz' ? BOP : TWELVE) : style.heavy || ['prog', 'prog70s', 'math58', 'bluegrass', 'celtic', 'folk'].includes(style.id) ? RUNS : BLUES, [cell, steps, home = 0] = pool[Math.floor(ev.pick * 97) % pool.length];
  const all = [...cell].flatMap((c, i) => c === 'x' ? [i - cell.length] : []).map((i, j) => ({ s: per + i, o: steps[j] })).filter(n => n.s >= 0), next = tl.at(ev.z >= tl.len ? 0 : ev.z).c, root = next.nc ? key.pc : next.bass ?? next.root, base = 40 + (style.tune || 0);
  const S = [...new Set([0, ...key.scale.map(x => mod(x.pc - root))])].sort((p, q) => p - q), step = n => S[mod(n, S.length)] + 12 * Math.floor(n / S.length); let goal = base + 3 + mod(root - base - 3); if (home && goal > base + 9) goal -= 12; while (goal + step(Math.min(...all.map(n => n.o))) < base) goal += 12;
  return { a: ev.a, z: ev.z, all: !style.heavy, notes: all.map((n, i) => ({ t: b.at + n.s * un, d: ((all[i + 1]?.s ?? per) - n.s) * un * .88, m: goal + step(n.o), a: .9 })) };
}
/**
 * What one player does with these two bars.
 * tools: `make(part, bars)` plays a part over other bars, `stops(bars)` is this player's share of a stop, `sing(notes)` puts a line on the guitar, `next` is the two bars after these.
 */
export function act(w, ns, ev, { bars, tl, style, key, grid, make, stops, sing, tutti, next, part }) {
  const from = bars[0].at, to = bars.at(-1).at + bars.at(-1).len, drums = w === 'drums', half = grid === 3 ? T / 3 : T / 2, touches = ev.kind === 'push' ? ev.z >= from && ev.z <= to : ev.a < to && ev.z > from; if (!touches) return ns; const a = Math.max(ev.a, from), z = Math.min(ev.z, to);
  if (ev.kind === 'stop') { const S = stops(bars.filter(b => b.at === ev.a)); return [...away(ns, ev.a, ev.z, drums), ...S, ...(drums ? [[4, .4], [2, .56], [1, .74]].map(([k, v]) => ({ t: ev.z - k * T / (grid === 3 ? 3 : 4), lane: 'S', v, d: T })) : [])]; }
  if (ev.kind === 'duo') return drums || w === 'bass' ? ns : away(ns, a, z); if (ev.kind === 'drop') { if (!drums && w !== 'bass') return ns; const out = drums ? ns.filter(n => n.t < a - 1 || n.t >= z - 1 || !'KSTMF'.includes(n.lane)) : away(ns, a, z); return drums && z === ev.z ? [...out, ...[4, 3, 2, 1].map((k, i) => ({ t: z - k * T / 4, lane: 'S', v: .44 + .13 * i, d: T }))] : out; }
  if (ev.kind === 'pedal') return w !== 'bass' ? ns : ns.map(n => { if (n.t < a || n.t >= z || n.m == null) return n; const [lo, hi] = style.bass.range; let m = n.m + mod(key.pc - n.m + 6) - 6; while (m > hi) m -= 12; while (m < lo) m += 12; return { ...n, m, tok: 'R', first: false, over: undefined }; });
  if (ev.kind === 'unison') return tutti(w, ns, ev.line ||= line(ev, { style, key, tl }));
  if (ev.kind === 'push') { // at the end of these bars everybody plays the next chord early, and at the start of the next ones nobody says it again
    if (ev.z === from) return ns.filter(n => !(Math.abs(n.t - from) < 40 && (!drums || 'KSCXL'.includes(n.lane)))).map(n => drums && Math.abs(n.t - from) < 40 ? { ...n, v: n.v * .8 } : n); if (ev.z !== to) return ns; const p = to - half;
    if (drums) return [...ns.filter(n => n.t < p - 40), { t: p, lane: 'K', v: .92, d: T }, { t: p, lane: 'C', v: .62, d: T * 4 }]; const first = next ? make(part, next).filter(n => Math.abs(n.t - to) < 40 && n.art !== 'dead' && n.art !== 'ghost') : []; if (!first.length) return ns; return [...away(ns, p, to + 2), ...first.map(n => ({ ...n, t: p + (n.t - to), hit: p, d: n.d + half, push: true, first: w === 'bass' ? true : n.first }))];
  }
  if (ev.kind === 'three') {
    const per = grid === 3 ? 12 : 16, all = Math.round((ev.z - ev.a) / T * (per / 4)), at = [0, 1, 2, 3, 4, 5].map(k => { const e = k * 3; return grid === 3 ? (e >> 1) * 3 + (e % 2 ? 2 : 0) : e * 2; }).filter(s => s < all), when = at.map(s => ev.a + s * T * 4 / per);
    if (drums) return [...away(ns, ev.a, ev.z, true), ...bars.flatMap(b => [0, 1, 2, 3].map(q => ({ t: b.at + q * T, lane: 'R', v: q % 2 ? .62 : .5, d: T }))), ...when.flatMap((t, i) => [{ t, lane: 'K', v: .9, d: T }, { t, lane: i % 2 ? 'S' : 'C', v: i % 2 ? .82 : .5, d: T * 2 }])];
    const type = style[w]?.type; if (w !== 'bass' && !['chords', 'comp'].includes(type)) return type === 'pad' ? ns : away(ns, ev.a, ev.z); let cell = ''; for (let s = 0; s < all; s++) cell += at.includes(s) ? (w === 'bass' ? 'R' : 'X') : at.some(q => s > q && s < q + (grid === 3 ? 3 : 4)) ? '-' : '.'; const B = bars.filter(b => b.at >= ev.a), N = make({ ...part, cell, push: true }, B), end = when.at(-1), at2 = n => Math.abs((n.hit ?? n.t) - end) < 40; if (w !== 'bass' && !N.some(at2)) N.push(...make({ ...part, cell: cell.replaceAll('X', 'x'), push: false }, B).filter(at2)); return N.length ? [...away(ns, ev.a, ev.z), ...N] : ns;
  }
  return ns;
}
/** What people from the book do together (people/live.mjs). Their parts are written out for the whole section, so it is done to what is there. */
export const PEOPLE = (loud, ease) => ease || !loud ? ['stop', 'duo'] : ['stop', 'duo', 'unison'];
/** @param by  { player: notes } for one section.   @param neck  puts a line on the low strings of a guitar   @param crew  everybody in the band: a guitarist who was sitting this section out still comes in with the line */
export function everybody(by, ev, { style, key, tl, neck, crew = [] }) {
  if (ev.kind === 'unison') by = { ...Object.fromEntries(['gtr', 'gtrR'].filter(w => crew.includes('gtr')).map(w => [w, []])), ...by }; const { a, z } = ev, out = {}, on = n => Math.abs(n.t - a) < T * .12, L = ev.kind === 'unison' ? line(ev, { style, key, tl }).notes : null, low = L && [...by.bass || []].sort((p, q) => p.t - q.t)[0]; for (const [w, ns] of Object.entries(by)) {
    const drums = w === 'drums', rest = away(ns, a, z, drums); if (ev.kind === 'duo') out[w] = drums || w === 'bass' ? ns : rest;
    else if (ev.kind === 'stop') { const at = b => b === 3 ? T / 3 : T / 4, g = style.grid === 3 ? 3 : 4, one = ns.filter(on); if (drums) { out[w] = [...rest, ...one.filter(n => 'KCSXT'.includes(n.lane)), ...(one.some(n => n.lane === 'K') ? [] : [{ t: a, lane: 'K', v: .9, d: T }]), ...(one.some(n => n.lane === 'C') ? [] : [{ t: a, lane: 'C', v: .6, d: T * 3 }]), ...Array.from({ length: Math.max(0, Math.floor((z - a) / T + .01) - 1) }, (_, i) => ({ t: a + (i + 1) * T, lane: 'P', v: .34, d: T })) /* his foot goes on, so that you know where you are */, ...[[4, .4], [2, .56], [1, .74]].map(([k, v]) => ({ t: z - k * at(g), lane: 'S', v, d: T }))]; continue; }
      const first = one.length ? one : w === 'bass' || w.startsWith('gtr') && w.length < 5 ? ns.filter(n => n.t >= a && n.t < z).slice(0, 1).map(n => ({ ...n, t: a, hit: a })) : []; out[w] = [...rest, ...first.map(n => ({ ...n, d: Math.min(Math.max(n.d, T * .5), T * .95), art: null }))]; }
    else if (!['gtr', 'gtrR', 'bass'].includes(w)) out[w] = drums ? ns : rest;
    else { const v = n => .72 + (n.a - .9) * .3, base = L.map(n => ({ t: n.t, d: n.d, m: w === 'bass' ? n.m - 12 : n.m, v: v(n), hit: n.t, sec: low?.sec })); while (w === 'bass' && Math.min(...base.map(n => n.m)) < style.bass.range[0]) base.forEach(n => n.m += 12); out[w] = [...rest, ...(w === 'bass' ? base.map(n => ({ ...n, tok: 'R' })) : neck(base).map(n => w === 'gtrR' ? { ...n, take: 2 } : n))]; } }
  for (const w of Object.keys(out)) out[w].sort((p, q) => p.t - q.t || (p.m || 0) - (q.m || 0)); return out;
}
