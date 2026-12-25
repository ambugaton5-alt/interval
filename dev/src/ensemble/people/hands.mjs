// From notes in beats to what the band's players hold in their hands: drums on a kit, strings and frets, the palm on the bridge.
import { T, mod } from '../theory.mjs';
/** Which drum a score means by its number. Tambourine and shaker are here because the band has real ones. Congas and bells would have to be made up, so they stay out. */
export const LANE = { 35: 'K', 36: 'K', 37: 'X', 38: 'S', 39: 'S', 40: 'S', 41: 'F', 42: 'H', 43: 'F', 44: 'P', 45: 'M', 46: 'O', 47: 'M', 48: 'T', 49: 'C', 50: 'T', 51: 'R', 52: 'C', 53: 'B', 55: 'C', 57: 'C', 59: 'R', 54: 'Q', 69: 'Y', 70: 'Y', 82: 'Y' };
export const HIT = { K: .84, S: .88, X: .7, H: .5, P: .45, O: .62, C: .8, R: .56, B: .62, F: .8, M: .78, T: .78, Q: .4, Y: .36 }, OPEN = [40, 45, 50, 55, 59, 64];
/** Scores mostly have one loudness. Where in the bar a note falls decides how hard a person plays it. */
export const pulse = b => Math.abs(b) < .02 ? .08 : Math.abs(b - Math.round(b)) < .02 ? .045 : Math.abs(b * 2 - Math.round(b * 2)) < .03 ? 0 : -.055;
/** How the hand crosses the strings, in milliseconds for each: the way it was written down if somebody did, else down with the beat and up between, quick when it is choked and slower when it rings. A fifth with its octave is one blow. */
function sweep(g, d, { grid = 4, beat = 0 } = {}) {
  const raw = g.map(n => n.raw ?? n.t / T), first = Math.min(...raw), wide = (Math.max(...raw) - first) * beat; if (wide >= 8) return { off: raw.map(t => (t - first) * beat * Math.min(1, 45 / wide)), up: raw[0] > raw.at(-1) };
  if (!beat || g.length < 3 || g.every(n => [0, 5, 7].includes(mod(n.m - g[0].m)))) return { off: g.map((_, k) => k), up: false }; const slot = Math.round(mod(g[0].t, T) / T * grid), up = grid === 3 ? slot % 3 === 2 : slot % 2 === 1, step = d <= T * .3 ? 3.2 : d > T ? 9 : 6; return { off: g.map((_, k) => (up ? g.length - 1 - k : k) * step), up };
}
/** Strings and frets for one guitar, and the palm on the bridge where short low notes run together. A strum that was choked stays choked (half of everything clean guitars strum is), and one that nearly reached the next is joined to it. `low`: how far below standard the guitar is tuned, in semitones. */
export function onNeck(L, { solo = false, low = 0, grid = 4, beat = 0 } = {}) {
  const open = OPEN.map(o => o - low), G = []; for (const n of L) if (G.at(-1)?.[0].t === n.t) G.at(-1).push(n); else G.push([n]); const chords = G.filter(g => g.length > 1).length > G.length * .4; let hand = 7; const out = [];
  G.forEach((g, i) => { const lo = g[0].m, can = open.map((o, s) => s).filter(s => lo >= open[s]); let s = can.at(-1) ?? 0; if (chords || lo < 52 - low) s = can.find(s => lo - open[s] <= (s ? 12 : 8)) ?? s; else { s = can.filter(s => lo - open[s] <= 19 && s + g.length <= 6).sort((a, b) => Math.abs(lo - open[a] - hand) - Math.abs(lo - open[b] - hand))[0] ?? s; hand = hand * .6 + (lo - open[s]) * .4; }
    const next = G[i + 1]?.[0].t ?? Infinity, gap = Math.min(next - g[0].t, g[0].t - (G[i - 1]?.[0].t ?? -Infinity)), palm = !solo && lo < 58 - low && !(g.length > 2 && lo >= 48) && gap <= T / 4 + 5 && Math.max(...g.map(n => n.d)) <= T * .3; // a strum of three strings or more high up is a strum
    const { off, up } = sweep(g, Math.max(...g.map(n => n.d)), { grid, beat }), skip = up && beat && g.length > 4 ? g.length - 4 : 0; // on the way up the hand only catches the thin strings
    g.forEach((n, k) => { while (k && s < 5 && n.m - open[s] > 12) s++; const at = Math.min(5, s), room = next - n.t, d = palm ? Math.min(n.d, T / 4) : room > n.d && room <= T / 2 && n.d > room * .7 ? room - 20 : Math.max(n.d, T * .1); const { raw, ...note } = n; void raw; if (k >= skip) out.push({ ...note, d, s: at, f: Math.max(0, n.m - open[at]), off: Math.round(off[k] * 10) / 10, hit: n.t, art: palm ? 'palm' : null, tok: palm ? 'p' : 'X', v: palm ? Math.max(.3, n.v - .08) : up && g.length > 2 ? n.v * .92 : n.v }); s++; }); });
  return out;
}
/** Where a beat that somebody played falls on the band's own grid. A swung eighth is written on the third triplet and a swung sixteenth on the even one, and the band swings them. `late`: where the second of two sixteenths falls here. */
export function placed(t, { grid = 4, swing = false, late = .5 } = {}) {
  const b = Math.floor(t + 1e-6), x = t - b, h = (x * 2) % 1; if (late > .53 && grid === 4 && h > .5 && h < .82) return b + (x < .5 ? .25 : .75); if (grid === 3 && swing) { if (x > .45 && x < .82) return b + 2 / 3; if (x > .2 && x <= .45) return b + 1 / 3; return x >= .82 ? b + 1 : b; }
  const q = Math.round(x * 4) / 4, r = Math.round(x * 3) / 3; return b + (Math.abs(x - q) <= Math.abs(x - r) + .02 ? q : r);
}
/**
 * One section of notes for each player. notes: [player, start, length, pitch, strength], in beats from the start of the section. A strength of .8 is that player's own loud.
 * @param o { at: where the section starts, in ticks, end, grid, swing, low, leads: who plays a tune, bpm: so that a strum takes as long as it did }
 */
export function toTracks(notes, { at = 0, end = Infinity, grid = 4, swing = false, late = .5, low = 0, leads = [], bpm = 0 } = {}) {
  const by = {}, kinds = new Map(); for (const [who, , , m, v] of notes) { const k = who === 'drums' ? 'd' + LANE[m] : who; (kinds.get(k) || kinds.set(k, new Set()).get(k)).add(Math.round(v * 25)); } const flat = k => kinds.get(k).size < 3; // a score with one loudness gets the pulse of the bar, one that was really played keeps its own
  for (const [who, t, d, m, v] of notes) { const b = placed(Math.max(0, t), { grid, swing, late }), n = { t: at + Math.round(b * T), d: Math.max(120, Math.round(d * T)) }, k = v / .8; if (n.t >= end) continue; if (n.t + n.d > end + T / 2) n.d = end - n.t;
    if (who === 'drums') { const lane = LANE[m]; if (lane) (by.drums ||= []).push({ t: n.t, d: T, lane, v: Math.max(.08, Math.min(1, HIT[lane] * k ** 1.1 + (flat('d' + lane) && 'HRO'.includes(lane) ? pulse(b) * 1.6 : 0))) }); } else (by[who] ||= []).push({ ...n, m, ...(who.startsWith('gtr') ? { raw: t } : {}), art: null, v: Math.max(.25, Math.min(.98, .74 * k ** .8 + pulse(b) * (flat(who) ? 1 : .35))) }); }
  for (const w of Object.keys(by)) { const seen = new Map(); let L = by[w].sort((a, b) => a.t - b.t || (a.m || 0) - (b.m || 0) || b.v - a.v).filter(n => { const k = n.t + ':' + (n.lane || n.m), p = seen.get(k); if (p) { p.v = Math.max(p.v, n.v); return false; } seen.set(k, n); return true; }); if (w === 'drums') L = L.filter(n => !(n.lane === 'H' && seen.has(n.t + ':O'))); if (w.startsWith('gtr')) L = onNeck(L, { solo: leads.includes(w), low: ['gtr', 'gtrR'].includes(w) ? low : 0, grid, beat: bpm ? 60000 / bpm : 0 }); else if (w === 'bass') L = L.filter((n, i) => !(L[i + 1]?.t === n.t)).map(n => n.d <= T * .1 ? { ...n, tok: 'R', hit: n.t, art: 'ghost' } : { ...n, tok: 'R', hit: n.t }); else if (w !== 'drums') L = L.map(n => ({ ...n, tok: 'x', hit: n.t, hand: n.m < 55 ? 'L' : 'R' })); by[w] = L; }
  if (by.bass) by.bass.forEach((n, i) => { const x = by.bass[i + 1]; if (x && n.t + n.d > x.t) n.d = Math.max(60, x.t - n.t); }); return by;
}
