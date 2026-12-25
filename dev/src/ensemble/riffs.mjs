// Heavy riffs, written the way they are built by the people who play them: a call on the low string, an answer that goes somewhere, the call again, and another answer.
//
// One idea is made for a song. Every section is that idea, treated: thinned out so there is room, held so it opens up, stretched to half speed, filled in until it drives.
// The guitarist, the bassist and the drummer are written together, because in this music they are one instrument. The foot lands where the hand does.
//
// A riff is thought of as groups of steps: 3 + 3 + 4 + 2 + 4 fills a bar of sixteenths. Each group begins with something struck. The groups are the riff's identity, and what fills them
// changes with the section. Odd meters need nothing special: 7/8 is fourteen steps, and 4 + 4 + 3 + 3 fills it.
//
// In a cell:  X a chord that rings · m a hard palm mute · p a light one · n a single note · . let it be · - stop
import { T, mod, rng, scaleFor, tone } from './theory.mjs'; import { GTR } from './hands.mjs'; import { BLEND_BOOK } from './blends.mjs'; import { book as gently } from './gentle.mjs'; import { pickWritten, partOf, strokesOf as written, barOf, kitFor } from './written.mjs';

/** How each of these players goes about it. The ones tuned lowest mute one string at a time; the others mute the root and its fifth together. kinds: what sort of riff, and how often. busy: how much of the space between the struck notes is filled. feel: how the drummer counts. */
export const BOOK = {
  metal: { kinds: { groove: 1.3, pedal: 1 }, busy: .5, feel: 'back' },
  gallop: { kinds: { gallop: 2, pedal: .6 }, busy: .6, feel: 'back' },
  powermetal: { kinds: { gallop: 1.2, pedal: 1 }, busy: .7, feel: 'back', feet: true },
  thrash: { kinds: { pedal: 1.6, groove: .5 }, busy: .85, feel: 'skank', slow: 'back' },
  death: { kinds: { pedal: 1, groove: 1 }, busy: .8, feel: 'blast', slow: 'half' },
  hardcore: { kinds: { groove: 1, pedal: 1 }, busy: .5, feel: 'back', slow: 'half', pent: true },
  doom: { kinds: { ring: 1 }, busy: .15, feel: 'half' },
  stoner: { kinds: { swagger: 1 }, busy: .35, feel: 'back', pent: true, foot: .2 },
  lowriff: { kinds: { groove: 1, cycle: 1.2 }, busy: .5, feel: 'half', cycles: [5, 7, 9, 10, 11, 13, 14, 15], cut: 4 },
  djent: { kinds: { cycle: 2, groove: 1 }, busy: .5, feel: 'half', top: 'C', cycles: [7, 9, 11, 13, 15, 17], cut: 4 },
  thall: { kinds: { sparse: 1.4, cycle: 1 }, busy: .15, feel: 'half', top: 'C', cycles: [11, 13, 14, 15], cut: 4 },
  prog: { kinds: { groove: 1.4, pedal: 1 }, busy: .5, feel: 'odd', foot: .15 }, ...BLEND_BOOK,
};
export const writes = style => !!BOOK[style.id];
/** The way this style writes, or the gentle version of it. */
const bookOf = style => style.ease ? gently(BOOK[style.id]) : BOOK[style.id];
/** The same style with these three playing from one page. Whoever you locked to a pattern keeps it. */
export const together = (style, locks = {}) => { const one = (w, id) => locks[w] || !style[w] || w === 'drums' && style.drums.cells[0]?.id === 'your beat' ? style[w] : { ...style[w], type: 'riff', bucket: null, cells: [{ id, cell: 'riff', w: 1, e: [0, 1] }, ...style[w].cells.filter(c => c.roles)] }; return { ...style, riffs: true, gtr: one('gtr', 'the riff'), bass: one('bass', 'with the riff'), drums: one('drums', 'with the riff') }; };

// ─── Groups ─────────────────────────────────────────────────────────────────
/** Ways to fill a stretch of steps, the ones that lean against the beat first. */
const CALL = {
  4: [[4], [3, 1], [2, 2]], 6: [[3, 3], [4, 2], [2, 4]], 8: [[3, 3, 2], [3, 5], [5, 3], [2, 4, 2], [4, 4], [6, 2]],
  10: [[3, 3, 4], [4, 3, 3], [3, 3, 2, 2], [6, 4], [2, 4, 4], [5, 5], [3, 5, 2], [4, 2, 4]], 12: [[3, 3, 3, 3], [3, 3, 2, 4], [4, 4, 4], [6, 3, 3], [3, 4, 5], [5, 4, 3], [4, 2, 4, 2], [3, 3, 4, 2]],
}, ANSWER = { 2: [[2]], 4: [[4], [2, 2], [3, 1]], 6: [[6], [2, 4], [4, 2], [3, 3], [2, 2, 2]], 8: [[8], [4, 4], [3, 3, 2], [6, 2], [2, 2, 4], [4, 2, 2]] };
/** Where the call stops and the answer starts, for a bar of so many steps. */
const HALVES = { 10: [[6, 4]], 12: [[8, 4], [6, 6]], 14: [[8, 6], [10, 4]], 16: [[10, 6], [12, 4], [8, 8]], 18: [[10, 8], [12, 6]], 20: [[12, 8]], 22: [[12, 10 - 0]], 24: [[12, 12 - 0]] };
const CYCLE = { 5: [[3, 2], [2, 3]], 7: [[4, 3], [3, 2, 2], [3, 4]], 9: [[4, 3, 2], [3, 3, 3], [4, 5], [2, 3, 4]], 10: [[3, 3, 4], [4, 3, 3], [5, 5]], 11: [[3, 3, 5], [4, 4, 3], [3, 3, 3, 2]], 13: [[4, 4, 5], [3, 3, 4, 3], [5, 3, 5]], 14: [[3, 3, 3, 5], [4, 4, 3, 3]], 15: [[4, 4, 4, 3], [3, 3, 4, 5], [5, 5, 5]], 17: [[4, 4, 4, 5], [3, 3, 3, 3, 5]] };
const fillsOf = (n, table) => table[n] || (n > 12 ? CALL[12].flatMap(a => fillsOf(n - 12, ANSWER).map(b => [...a, ...b])).slice(0, 24) : [Array.from({ length: Math.ceil(n / 4) }, (_, i) => Math.min(4, n - i * 4))]);

// ─── The idea ───────────────────────────────────────────────────────────────
/** Lines for the struck chords, in steps of the scale from the chord they stand on. `out` leaves home, `home` comes back or hangs just above it. */
const LINES = { call: { 0: [[]], 1: [[2], [2], [1], [3], [-1]], 2: [[0, 2], [2, 1], [0, 1], [2, 3], [0, -1]], 3: [[0, 2, 1], [0, 1, 2], [0, 3, 2], [2, 1, 0]], 4: [[0, 2, 0, 1], [0, 0, 2, 1], [0, 2, 3, 2], [0, 1, 2, 3]] }, out: { 1: [[4], [2], [3], [1]], 2: [[4, 3], [3, 2], [2, 3], [2, 1], [5, 4]], 3: [[4, 3, 2], [2, 3, 4], [3, 2, 1]], 4: [[4, 3, 2, 1], [2, 3, 4, 3]] }, home: { 1: [[1], [-1], [2], [0]], 2: [[1, 0], [-1, 0], [2, 1], [1, -1]], 3: [[2, 1, 0], [1, 2, 1], [-1, 1, 0]], 4: [[3, 2, 1, 0], [2, 1, -1, 0]] } };

/** A gentle call: one figure for the bar, and in a phrase of two bars the start of it again. The answer comes at the very end, so every chord has been said, and said again, before anything moves. */
function plainCall(P, per, comp, r) {
  const a = comp ? 3 : per === 5 || per === 6 ? 2 : per % 2 ? 3 : 4, n = Math.min(per, P - a), L = comp ? [[...Array(n / 3).fill(3)], [6, ...Array(Math.max(0, n / 3 - 2)).fill(3)]] : { 8: [[3, 5], [4, 4], [3, 3, 2], [2, 2, 4], [6, 2], [2, 4, 2]], 7: [[4, 3], [2, 2, 3]], 6: [[4, 2], [2, 2, 2], [3, 3]], 10: [[6, 4], [4, 4, 2], [3, 3, 4]] }[n] || fillsOf(n, CALL), G = r.pick(L).slice(); let left = P - a - n; for (const g of [...G]) { if (left <= 0) break; G.push(Math.min(g, left)); left -= g; } if (G.length > 1 && G.at(-1) < 2) { const x = G.pop(); G[G.length - 1] += x; } return [G, a];
}
/** Call and answers for one song. One struck chord in the second answer is kept for the note that makes the mode, whatever the chord under it. */
function invent(kind, B, P, r, per, comp) {
  const easy = B.few ? plainCall(P, per, comp, r) : null, cut = easy ? [P - easy[1], easy[1]] : r.pick(HALVES[P] || [[P - 4, 4]]), pick = (n, table) => { const L = fillsOf(n, table); return L[Math.floor(Math.min(r(), r()) * L.length)]; };
  const roles = (G, kind, where) => G.map((len, i) => kind === 'pedal' || kind === 'ring' || kind === 'swagger' ? 'X' : where === 'answer' ? 'X' : kind === 'sparse' ? (i === G.length - 1 && G.length > 1 ? 'X' : 'm') : i === 0 ? (r() < .4 ? 'X' : 'm') : 'm');
  let call = easy ? easy[0] : kind === 'ring' ? r.pick([[6, 4], [10], [8, 2], [6, 2, 2]]).slice() : pick(cut[0], CALL).slice(); if (kind === 'ring' && !easy) { const n = call.reduce((a, b) => a + b, 0); cut[1] = P - n; cut[0] = n; }
  const cr = roles(call, kind, 'call'); if (['groove', 'gallop'].includes(kind) && call.length > 1) cr[1 + Math.floor(r() * (call.length - 1))] = 'X';
  const line = (k, set) => r.pick(LINES[set][Math.min(4, k)] || [[]]).map(x => B.pent ? Math.max(-1, Math.min(3, x)) : x), count = R => R.filter(x => x === 'X').length, cl = line(count(cr), 'call').map(x => B.few ? 0 : x); if (cr[0] === 'X' && cl.length) cl[0] = 0; // the first thing you hear is where you are
  const ans = set => { const G = kind === 'ring' ? r.pick([[cut[1]], cut[1] > 4 ? [cut[1] - 2, 2] : [cut[1]]]) : pick(cut[1], ANSWER).slice(), R = roles(G, kind, 'answer'); if (kind === 'sparse' && G.length > 1) R[0] = 'm'; return { G, R, L: line(count(R), set) }; }; const out = ans('out'); let home = ans('home'); for (let i = 0; i < 6 && home.G.join() === out.G.join() && home.L.join() === out.L.join(); i++) home = ans('home');
  const longest = home.G.map((g, i) => [home.R[i] === 'X' ? g : 0, i]).sort((a, b) => b[0] - a[0])[0][1]; home.sign = home.R.slice(0, longest).filter(x => x === 'X').length;
  return { kind, P, call: { G: call, R: cr, L: cl }, out, home };
}
/** An idea whose length doesn't divide the bar. It runs across the bar lines and is cut where the phrase ends, so everybody lands together. */
function wheel(B, r) { const n = r.pick(B.cycles), G = r.pick(CYCLE[n]), R = G.map((_, i) => i === 0 ? 'X' : G.length > 2 && i === G.length - 1 && r() < .5 ? 'X' : 'm'), walk = r.pick([[0, 1, 0, 2], [0, 0, 1, 0], [0, 2, 0, 1], [0, 1, 2, 1], [0, 0, 2, 1]]); return { kind: 'cycle', n, G, R, W: walk, tail: { G: r.pick([[2, 2], [4], [3, 1]]), R: ['X', 'X'], L: r.pick([[2, 1], [4, 3], [1, 0]]) } }; }

/** How well an idea holds up as a riff: some of it leans off the beat, there are neither too few nor too many things struck, and the two answers can be told apart. */
function worth(I, B) {
  if (I.kind === 'cycle') { const hits = 16 / I.n * I.G.length; return 1 - Math.abs(hits - 5) * .12; } const S = part => part.reduce((a, g) => [...a, a.at(-1) + g], [0]).slice(0, -1), n = I.call.G.reduce((a, b) => a + b, 0), a = [...S(I.call.G), ...S(I.out.G).map(x => x + n)], b = [...S(I.call.G), ...S(I.home.G).map(x => x + n)], off = a.filter(x => x % 4).length / a.length, want = { groove: .5, pedal: .4, gallop: .2, ring: .3, swagger: .45, sparse: .4 }[I.kind] ?? .4, many = { groove: 5.5, pedal: 5, gallop: 4.5, ring: 3, swagger: 5, sparse: 3.5 }[I.kind] ?? 5;
  if (B.few) { const lean = a.filter(x => x % (I.beat || 2)).length / a.length; return 1 - Math.abs(lean - .2) * 1.4 - Math.abs(a.length - (I.kind === 'ring' ? 3 : 4)) * .2 + (a.join() !== b.join() ? .15 : 0); }
  const lens = new Set([...I.call.G, ...I.out.G]).size, same = a.join() === b.join(), range = new Set([...I.call.L, ...I.out.L, ...I.home.L]).size; return 1 - Math.abs(off - want) - Math.abs(a.length - many) * .13 + Math.min(3, lens) * .1 - (same ? .25 : 0) + Math.min(4, range) * .08 - (I.kind !== 'ring' && a.length < 3 ? .5 : 0);
}
/** The riff of a song: the best of many, though not always the very best, so that another take is another riff. */
/** `own` is the pitch class that makes the mode. */
export function newRiff(style, chart, own, seed, book = false) {
  const W = book && pickWritten(style.id, chart.m.sig, seed); if (W) { const u = T / 4, per = Math.round(chart.m.len / u); return { kind: 'written', page: W, u, per, span: 1, P: per, beat: 4, fast: false, own, foot: [], twice: [], ghosts: [], call: null }; }
  const B = bookOf(style), r = rng(seed, 'riff', style.id), fast = chart.bpm > 162 && !chart.m.comp, u = chart.m.comp ? T / 3 : fast || B.few ? T / 2 : T / 4, per = Math.round(chart.m.len / u), span = (per < 10 || B.few && per < 15) && Number.isInteger(chart.m.len * 2 / u) ? 2 : 1, P = per * span; const kinds = Object.entries(B.kinds), sum = kinds.reduce((a, [, w]) => a + w, 0), L = [];
  let x = r() * sum, kind = kinds[0][0]; for (const [k, w] of kinds) { x -= w; if (x <= 0) { kind = k; break; } } if (kind === 'cycle' && (chart.m.sig !== '4/4' || fast)) kind = 'groove';
  for (let i = 0; i < 40; i++) { const I = kind === 'cycle' ? wheel(B, r) : invent(kind, B, P, r, per, chart.m.comp); I.beat = T / u; if (B.few) I.easy = true; L.push({ I, v: worth(I, B) + r() * .25 }); } L.sort((a, b) => b.v - a.v);
  // Which of the light strokes the foot joins, and which are doubled, is part of the riff. It is decided once and stays.
  const foot = Array.from({ length: P }, () => r() < (B.foot ?? (kind === 'gallop' ? .75 : .4))), twice = Array.from({ length: P }, () => fast && r() < .4), ghosts = Array.from({ length: P }, () => r() < .5), taste = Array.from({ length: 24 }, () => r()); return { ...L[0].I, taste, u, per, span, P, fast, own, foot, twice, ghosts };
}

// ─── What fills a group ─────────────────────────────────────────────────────
/** One group of steps as strokes: with room, in between, and full. A stop is as much a part of a riff as a note, so most of these have one. */
const SHAPES = {
  m: { 1: ['m', 'm', 'm'], 2: ['m-', 'm-|mp', 'mp'], 3: ['m--', 'm-p|m--|m-p', 'mpp|m-p'], 4: ['m---', 'm--p|m-p-|m---', 'm-pp|mp-p'], 5: ['m----', 'm--p-|m-p-p|m---p', 'm-ppp|mp-pp'], 6: ['m-----', 'm--p--|m---pp|m-p--p', 'm-pp-p|mpp-pp'], 7: ['m------', 'm--p--p|m-p--pp', 'mpp-ppp'], 8: ['m-------', 'm--p--p-|m---m-pp', 'm-ppm-pp'] },
  X: { 1: ['X', 'X', 'X'], 2: ['X.', 'X.|X-', 'X.|Xp'], 3: ['X..', 'X.-|X..|X-p', 'X.p|X-p'], 4: ['X...', 'X.--|X..p|X.-p|X...', 'X.pp|X..p'], 5: ['X....', 'X..--|X..-p|X....', 'X..pp|X.-pp'], 6: ['X.....', 'X...--|X..-pp|X.....', 'X..ppp|X..-pp'], 7: ['X......', 'X....-p|X...--p', 'X..pppp'], 8: ['X.......', 'X.....--|X...-.pp|X....-pp'.replace('-.pp', '--pp'), 'X...pppp|X..-m-pp'] },
  pedal: { 1: ['X', 'X', 'X'], 2: ['X.', 'Xp|X.', 'Xp'], 3: ['X..', 'X-p|Xp-|X.p', 'Xpp'], 4: ['X...', 'X-pp|X.-p|Xp-p', 'X.pp|Xppp'], 5: ['X....', 'X.-pp|X-p-p', 'X.ppp'], 6: ['X.....', 'X.-pp-|X-pp-p|X.p-pp', 'X.pppp|Xpp-pp'], 7: ['X......', 'X.-pp-p', 'X.ppppp'], 8: ['X.......', 'X..-m-pp|X-pp--pp', 'X.ppm.pp'] },
};
function strokesOf(len, role, busy, kind, I) {
  if (kind === 'ring') return 'X' + '.'.repeat(len - 1); if (kind === 'gallop' && len >= 3 && busy >= .3) return (role === 'X' ? 'X' : 'm') + (len >= 4 ? '-' : '') + 'p'.repeat(len - (len >= 4 ? 2 : 1)); if (len > 8) return strokesOf(4, role, busy, kind, I) + strokesOf(len - 4, role === 'X' && kind !== 'pedal' ? 'm' : role, busy, kind, I);
  const L = SHAPES[role === 'X' && kind === 'pedal' ? 'pedal' : role][len][busy < .3 ? 0 : busy < .62 ? 1 : 2].split('|'); return L[Math.floor((I.taste?.[(len * 3 + (role === 'X' ? 1 : 0)) % 24] ?? 0) * L.length)];
}
/** Groups and lines as a list of hits on the grid: [step, stroke, line, length, first of its group]. */
function lay(parts, busy, kind, I, from = 0) {
  const out = []; let at = from; for (const { G, R, L, sign } of parts) { let k = 0; G.forEach((len, i) => { const s = strokesOf(len, R[i], busy, kind, I), own = R[i] === 'X' && k === sign, line = R[i] === 'X' ? L[k++] ?? 0 : 0; for (let j = 0; j < s.length; j++) { const c = s[j]; if (c === '.' || c === '-') continue; let d = 1; while (j + d < s.length && s[j + d] === '.') d++; out.push({ at: at + j, k: c, line: c === 'X' ? line : 0, d, lead: j === 0, ...(own && c === 'X' ? { own } : {}) }); } at += len; }); } return out;
}

// ─── Sections ───────────────────────────────────────────────────────────────
/** What becomes of the idea in each kind of section. The bars are counted in units of one call and one answer. */
function plan(role, I, n, B, vary, r) {
  const busy = Math.max(0, Math.min(1, B.busy + ({ open: -.35, open2: .1, lift: -.2, break: -.4, peak: .35, return: .13 }[role] || 0))), units = Math.ceil(n / I.span), hits = [], turns = [], P = I.P, sum = G => G.reduce((a, b) => a + b, 0), end = (at, t) => { hits.push(...t.hits.map(h => ({ ...h, at: h.at + at }))); turns.push({ at: at + t.from, n: P - t.from, big: true }); };
  if (I.page) { const W = partOf(I.page, role); for (let i = 0; i < n; i++) hits.push(...written(barOf(W.riff, i), i * P, W.single)); return { hits, busy: 0, turns: [] }; } // composed by hand, and played as it was
  if (role === 'break') { for (let k = 0; k < units; k += 2) { const last = k + 2 >= units; hits.push(...slow(I, units - k > 1 ? 2 : 1, last && vary > .05, k * P)); if (last && vary > .05) turns.push({ at: (units - 1) * P + P - 8, n: 8, big: true, rise: true }); } return { hits, busy, turns }; }
  if (role === 'lift') { for (let k = 0; k < units; k++) { const last = k === units - 1; hits.push(...lay(held(I, k), 0, 'ring', I, k * P)); if ((last || k % 4 === 3) && vary > .05) turns.push({ at: k * P + P - (last ? Math.min(8, P >> 1) : 4), n: last ? Math.min(8, P >> 1) : 4, big: last, open: true }); } return { hits, busy, turns }; }
  if (I.kind === 'cycle') { // the wheel turns until the phrase ends
    const cut = Math.min(B.cut || 4, n) * 16, all = n * 16, two = I.R.filter(x => x === 'X').length > 1; for (let a = 0; a < all; a += cut) {
      const z = Math.min(all, a + cut), last = z === all, back = role === 'open' ? 0 : sum(I.tail.G); let t = a, c = 0; while (t < z - back) { const G = []; let left = z - back - t; for (const g of I.G) { if (left <= 0) break; G.push(Math.min(g, left)); left -= g; } const own = c % 4 === 2; hits.push(...lay([{ G, R: role === 'open' ? I.R.map((x, i) => i || c % 4 !== 3 ? 'm' : 'X') : I.R, L: [I.W[c % 4], ...(two ? [I.W[(c + 1) % 4]] : [])], sign: own ? (two ? 1 : 0) : -1 }], busy + (a >= all / 2 && t >= z - 32 && vary > .2 ? .13 : 0), 'groove', I, t)); t += sum(G); c++; }
      if (back) { hits.push(...lay([I.tail], busy, 'groove', I, z - back)); turns.push({ at: z - back, n: back, big: last }); }
    } return { hits, busy, turns };
  }
  const { call, out, home } = I; for (let k = 0; k < units; k++) {
    const at = k * P, last = k === units - 1, back = k % 2 === 1, four = I.span === 1 ? k % 4 === 3 : k % 2 === 1, eight = last || (I.span === 1 ? k % 8 === 7 : k % 4 === 3), full = busy + (k >= units - 2 && units > 2 && vary > .2 ? .13 : 0); // the last time round, the hand fills in a little more
    if (role === 'open') { hits.push(...lay([{ ...call, R: call.R.map(x => I.kind === 'ring' ? x : 'm') }, ...(back ? [home] : [])], busy, I.kind, I, at)); if (four && vary > .05) turns.push({ at: at + P - 4, n: 4 }); }
    else if (eight && vary > .05) end(at, turn(I, last, full, r));
    else if (four && vary > .05) { hits.push(...lay([call, { ...home, L: home.L.map((s, i) => i === home.L.length - 1 ? s + 1 : s) }], full, I.kind, I, at)); turns.push({ at: at + P - 4, n: 4 }); }
    else hits.push(...lay([call, back ? home : out], full, I.kind, I, at));
  } return { hits, busy, turns };
}
/** The same accents with the chords let go: this is where the song opens. The call stays on the chord, and only the answer moves. */
function held(I, k) {
  if (I.kind === 'cycle') return [{ G: [I.n > 8 ? I.n : 10, 16 - (I.n > 8 ? I.n : 10)].filter(Boolean), R: ['X', 'X'], L: [0, k % 2 ? 1 : 2], sign: k % 2 ? 1 : -1 }]; const A = k % 2 ? I.home : I.out, first = []; for (const [i, g] of I.call.G.entries()) { if (!i || I.call.R[i] === 'X' && first.length < 2) first.push(g); else first[first.length - 1] += g; } const G = [], L = []; for (const [i, g] of A.G.entries()) { if (G.length && g < 3) G[G.length - 1] += g; else { G.push(g); L.push(A.L[i] ?? 0); } } return [{ G: first, R: first.map(() => 'X'), L: first.map(() => 0) }, { G, R: G.map(() => 'X'), L, sign: k % 2 ? G.length - 1 : -1 }];
}
/** Half speed: the call takes twice as long, and most of it is silence. The last time round it begins to climb out again. */
function slow(I, S, rise, at) {
  const out = [], put = (a, k, d = 1, more = {}) => out.push({ at: at + a, k, line: 0, d, lead: k !== 'p', ...more }), G = I.kind === 'cycle' ? I.G : I.call.G, R = I.kind === 'cycle' ? I.R : I.call.R, all = I.P * S; let t = 0; G.forEach((g, i) => { if (t >= all) return; const z = i === G.length - 1; put(t, z ? 'X' : 'm', z ? Math.min(8, g * S, all - t) : 1, z ? { own: true, line: 1 } : {}); if (g * S >= 6 && !z) put(t + g * S - 1, 'p'); t += g * S; }); void R;
  if (rise) { for (let i = out.length - 1; i >= 0; i--) if (out[i].at >= at + all - 8) out.splice(i, 1); for (let i = 0; i < 8; i++) put(all - 8 + i, i % 2 ? 'p' : 'm', 1, { rise: (i + 1) / 8 }); } else if (all - t >= 4) { put(all - 4, 'm'); put(all - 3, 'p'); put(all - 2, 'm'); } return out.map(h => { const next = out.find(x => x.at > h.at); return next ? { ...h, d: Math.min(h.d, next.at - h.at) } : h; });
}
/** The end of a phrase: the call once more, then a run or a climb into the next chord, or a stop with the drummer alone in it. */
function turn(I, last, busy, r) {
  const { P, call, home } = I, n = call.G.reduce((a, b) => a + b, 0), kind = I.kind === 'ring' ? r.pick(['ring', 'climb']) : r.pick(last ? ['run', 'climb', 'stop'] : ['climb', 'stop', 'run']), half = P - (I.easy && I.beat === 3 ? 6 : Math.min(8, Math.max(4, P - n))), head = lay([call], busy, I.kind, I).filter(h => h.at < half).map(h => ({ ...h, d: Math.min(h.d, half - h.at) })), tail = [], m = P - half, up = r() < .5;
  if (kind === 'run') for (let i = 0; i < m; i++) tail.push({ at: half + i, k: 'n', line: up ? i - m : m - i, to: true, d: 1, lead: i % 2 === 0 });
  else if (kind === 'climb') { const c = Math.floor(m / 2); for (let i = 0; i < c; i++) tail.push({ at: half + i * 2, k: 'X', line: up ? i - c : c - i, to: true, d: 2, lead: true }); }
  else if (kind === 'stop') tail.push({ at: half, k: 'X', line: home.L.at(-1) ?? 0, d: 2, lead: true }); else tail.push({ at: half, k: 'X', line: 1, d: m, lead: true });
  return { hits: [...head, ...tail], from: kind === 'stop' ? half + 2 : half, kind };
}

// ─── On the instruments ─────────────────────────────────────────────────────
/** Where a chord's own low note is played: as low as the guitar goes, and near where the hand already is. */
function pedal(pc, tune, was) { let b = null; for (const s of [0, 1]) { const f = mod(pc - GTR[s] - tune), v = (f > 8 ? 6 : 0) + s * 1.5 + (was ? Math.abs(f - was.f) * .15 + (s !== was.s ? .5 : 0) : f * .1); if (!b || v < b.v) b = { v, s, f, m: GTR[s] + tune + f }; } return b; }
/** The scale a line is counted in, as half steps above the chord's root: the key's, or its five plain notes for the players who live on those. */
function ladder(c, key, pent) {
  const root = c.bass ?? c.root, L = (key.scale.some(x => x.pc === root) ? key.scale : scaleFor(c, key)).map(x => mod(x.pc - root)), minor = mod(key.scale[2].pc - key.pc) === 3, five = (minor ? [0, 3, 5, 7, 10] : [0, 2, 4, 7, 9]).map(x => mod(key.pc + x - root)), S = pent ? L.filter(x => !x || five.includes(x)) : L; return (S.length > 3 ? S : L).sort((a, b) => a - b);
}
const along = (S, line) => S[mod(line, S.length)] + 12 * Math.floor(line / S.length);
/** The nearest place on the low strings for a note, with the hand where it is. */
function spot(m, tune, place, most) { let b = null; for (let s = 0; s <= most; s++) { const f = m - GTR[s] - tune, v = f < 0 || f > 14 ? 1e3 : Math.abs(f - place.f - 1) + Math.abs(s - place.s) * .6; if (!b || v < b.v) b = { v, s, f }; } return b; }
/** A jazz guitarist's three notes on the two low strings and the two above the gap: the root with its seventh and third, or, wide, the root, its fifth and the third an octave up. Null when a hand can't hold it. */
function voiced(h, tune, key, how) {
  const c = h.C.c, root = mod(h.m), own = root === c.root, S = key.scale.map(x => x.pc), up = n => { const i = S.indexOf(root); return i < 0 ? null : S[(i + n) % S.length]; }, third = own ? c.third ? tone(c, c.third)?.pc : c.tones.find(t => /^(4|11)$/.test(t.deg))?.pc : up(2), seven = own && c.sev ? tone(c, c.sev)?.pc : up(6); const { s, f } = h.m === h.place.m ? h.place : spot(h.m, tune, h.place, 1); if (s > 1 || third == null) return null;
  const on = (str, pc) => { let b = null; for (let g = Math.max(0, f - 3); g <= Math.min(17, f + 4); g++) if (mod(GTR[str] + tune + g) === pc && (b == null || Math.abs(g - f - .5) < Math.abs(b - f - .5))) b = g; return b; }, a = how === 'shell' ? on(s + 2, seven) : f + 2, b = on(s + 3, third); if (a == null || b == null || how !== 'shell' && !S.includes(mod(root + 7)) && !c.pcs.has(mod(root + 7))) return null; const F = [f, a, b].filter(Boolean); if (F.length && Math.max(...F) - Math.min(...F) > 4) return null; return [[s, f], [how === 'shell' ? s + 2 : s + 1, a], [s + 3, b]];
}
/** One hit. A chord is a root and its fifth, with the octave on top when it is a big one; where the scale has no such fifth, the octave takes its place. */
function struck(h, t, d, key, tune, v, B) {
  const one = h.k !== 'X', { s, f } = h.m === h.place.m ? h.place : spot(h.m, tune, h.place, one ? 3 : 2), at = (m, s, v, off) => ({ t, d, hit: t, off, m, s, f: m - GTR[s] - tune, v, k: 'x5', tok: 'X' }), first = { ...at(h.m, s, v, 0), f, k: one ? 'p' : 'X', tok: h.k === 'n' ? 'n' : one ? 'p' : 'X', ...(h.m === h.place.m ? { deg: '1' } : {}) };
  const fifth = key.scale.some(x => x.pc === mod(h.m + 7)) || h.C.c.pcs.has(mod(h.m + 7)); if (h.k === 'p' && B.scratch) return (key.scale.some(x => x.pc === mod(h.place.m + 7)) ? [0, 1] : [0]).map(j => ({ ...at(h.place.m + j * 7, h.place.s + j, v * .72, j), k: 'p', tok: 'm', art: 'dead' })); if (h.k === 'X' && B.voice && (h.d >= 2 || B.voice === 'shell')) { const N = voiced(h, tune, key, B.voice); if (N) return N.map(([s, f], j) => ({ t, d, hit: t, off: j * 2, m: GTR[s] + tune + f, s, f, v: v * (1 - j * .05), k: j ? 'x5' : 'X', tok: 'X', ...(j ? {} : { power: true, ...(h.m === h.place.m ? { deg: '1' } : {}) }) })); } if (h.k === 'm' || h.k === 'p') return [{ ...first, art: 'palm' }, ...(h.k === 'm' && !h.thin && fifth ? [{ ...at(h.m + 7, s + 1, v * .74, 1), tok: 'p', art: 'palm' }] : [])]; if (one) return [first]; return [{ ...first, power: true }, ...(fifth ? [at(h.m + 7, s + 1, v * .93, 1)] : []), ...(!fifth || h.big ? [at(h.m + 12, s + 2, v * .88, 2)] : [])];
}

/**
 * One section, for the three of them at once. Returned as a list of the guitarist's notes, with the bassist's and the drummer's on it as `bass` and `kit`.
 */
export function riffSection(sec, I, { style, key, tl, bpm, vary = .5, seed = 1 }) {
  const B = bookOf(style), tune = style.tune || 0, bars = tl.bars.slice(sec.from, sec.from + sec.n), role = { intro: 'state', stop: 'break' }[sec.role] || sec.role, r = rng(seed, 'section', { return: 'state', peak: 'state' }[role] || role), { u, P } = I, t0 = bars[0].at, end = bars.at(-1).at + bars.at(-1).len, made = plan(role, I, sec.n, B, vary, r), x = { role, sec, I, B, style, key, tl, tune, bpm, bars, u, end, made }, own = I.own != null && key.scale.some(q => q.pc === I.own) ? I.own : null;
  if (B.rest?.includes(sec.role)) return Object.assign([], { stops: [], idea: I, gaps: [], bass: [], kit: [] }); const H = made.hits.map(h => ({ ...h, t: t0 + h.at * u })).filter(h => h.t < end).sort((p, q) => p.t - q.t);
  // A chord that arrives between two hits is struck where it arrives.
  if (!I.page) for (const g of tl.changes) if (g.t > t0 && g.t < end && !g.c.nc && tl.at(g.t - 1).c.root !== g.c.root && !H.some(h => h.t === g.t)) { const i = H.findIndex(h => h.t > g.t); H.splice(i < 0 ? H.length : i, 0, { at: Math.round((g.t - t0) / u), t: g.t, k: 'X', line: 0, d: 2, lead: true }); }
  let place = null, under = null; for (const [i, h] of H.entries()) {
    const C = h.C = tl.at(h.t); if (C.c.nc) { h.C = null; continue; } const root = C.c.bass ?? C.c.root; if (!place || C.t0 === h.t || !i || under && under !== C) place = pedal(root, tune, place); under = C; h.place = place; h.next = H[i + 1]?.t ?? end; if (C.t0 === h.t) { if (h.k === 'X') h.line = 0, h.own = false; if (h.k === 'p') h.k = 'm', h.lead = true; } // a new chord is said plainly, even in the middle of a figure
    if (h.to && C.t0 === h.t) h.m = place.m, h.to = false; else if (h.to) { const z = t0 + (Math.floor(h.at / P) + 1) * P * u, N = tl.at(z >= tl.len ? 0 : z).c, goal = N.nc ? place : pedal(N.bass ?? N.root, tune, place); h.m = goal.m + along(ladder(N.nc ? C.c : N, key, B.pent), h.line); } else if (h.own && own != null) h.m = place.m + mod(own - root); else h.m = place.m + (h.line ? along(ladder(C.c, key, B.pent), h.line) : 0);
  }
  // A root and a fifth can't say whether a chord is major or minor. If nothing struck on it does, one of them stands on its third.
  if (!B.voice && !I.page) for (const g of tl.changes) { if (g.t >= end || g.end <= t0 || g.c.nc || !g.c.third || g.end - g.t < T) continue; const pc = g.c.tones.find(q => q.deg === g.c.third)?.pc, here = H.filter(h => h.C === g && h.k !== 'm' && h.k !== 'p'); if (pc == null || here.some(h => mod(h.m) === pc || h.k === 'X' && mod(h.m + 7) === pc)) continue; const free = here.filter(h => h.k === 'X' && h.t !== g.t && !h.to && !h.own && !(B.few && (h.t === tl.barAt(h.t).at || h.t < g.t + tl.barAt(g.t).len && g.end - g.t > tl.barAt(g.t).len))).sort((p, q) => q.d - p.d || q.t - p.t)[0]; if (free) free.m = free.place.m + mod(pc - (g.c.bass ?? g.c.root)); }
  const L = H.filter(h => h.C), low = GTR[0] + tune; for (let i = 0; i < L.length; i++) if (L[i].to) { let j = i; while (L[j + 1]?.to) j++; if (Math.min(...L.slice(i, j + 1).map(h => h.m)) < low) for (let k = i; k <= j; k++) L[k].m += 12; while (Math.max(...L.slice(i, j + 1).map(h => h.m)) > low + 26) for (let k = i; k <= j; k++) L[k].m -= 12; for (let k = i; k <= j; k++) if (L[k].m < low) L[k].m += 12; i = j; } else { if (L[i].m < low) L[i].m += 12; if (L[i].m > low + 24) L[i].m -= 12; }
  const out = L.flatMap(h => { const bar = tl.barAt(h.t), beat = (h.t - bar.at) % T === 0, ring = h.k === 'X' || h.k === 'n', d = Math.min(ring ? h.d * u : u * (I.fast ? .75 : .9), h.next - h.t, h.C.end - h.t) * (ring ? .96 : 1), v = h.k === 'X' ? h.t === bar.at ? .93 : beat ? .9 : .87 : h.k === 'n' ? h.lead ? .84 : .74 : h.k === 'm' ? .84 : .66 + (h.at % 2 ? 0 : .06); h.big = h.k === 'X' && (role === 'lift' || h.d >= 6); h.thin = !!B.cycles; const N = struck(h, h.t, d, key, tune, h.rise ? v * (.6 + .4 * h.rise) : v, B); return h.k === 'p' && I.twice[h.at % P] && ['return', 'peak', 'state'].includes(role) ? [...N.map(n => ({ ...n, d: u * .42 })), ...N.map(n => ({ ...n, t: n.t + u / 2, hit: n.t + u / 2, d: u * .42, v: n.v * .9 }))] : N; });
  out.stops = []; if (I.page) return Object.assign(out, fromBook(x)); out.bass = bassist(L, x); out.kit = drummer(L, x); out.gaps = gapsIn(L, x); out.idea = I; return out;
}
/** The others' share of a written idea: the bass's own line, the drummer's bars, and a second guitar that sings over them. */
function fromBook({ I, role, sec, style, key, tl, tune, bars, u }) {
  const W = partOf(I.page, role), [lo, hi] = style.bass?.range || [28, 47], floor = Math.min(lo, GTR[0] + tune - 12), bass = [], voice = []; let was = 71; bars.forEach((b, i) => {
    for (const h of written(barOf(W.bass, i), 0, true)) { const t = b.at + h.at * u, C = tl.at(t); if (t >= b.at + b.len || C.c.nc) continue; const place = pedal(C.c.bass ?? C.c.root, tune, null); let home = place.m; while (home > hi - 5) home -= 12; while (home - 12 >= floor) home -= 12; let m = home + along(ladder(C.c, key, false), h.line); if (m < floor) m += 12; bass.push({ t, d: Math.min(h.d * u, b.at + b.len - t, C.end - t) * .94, m, v: h.at === 0 ? .92 : h.d > 1 ? .86 : .78, art: h.d > 1 ? null : 'short', tok: 'R' }); }
    if (W.voice && i >= (role === 'state' ? W.enter || 0 : 0)) for (const h of written(barOf(W.voice, i), 0, true)) { const t = b.at + h.at * u, C = tl.at(t); if (t >= b.at + b.len || C.c.nc) continue; let m = 60 + mod((C.c.bass ?? C.c.root) - 60) + along(ladder(C.c, key, false), h.line); while (m - was > 6) m -= 12; while (was - m > 6) m += 12; if (m > 83) m -= 12; if (m < 62) m += 12; was = m; voice.push({ t, d: Math.min(h.d * u, b.at + b.len - t) * .98, m, a: .8 }); }
  }); return { bass, voice, kit: kitFor(W, role, bars, sec.e, u), gaps: [], idea: I, mute: W.mute || [] };
}
/** Where a second player belongs in a riff: high above its struck chords, landing with them, and in its silences, two steps after the hand has stopped. Not in the turn, and not more than three times a bar. */
function gapsIn(L, { u, end, made, bars, tl }) {
  const out = [], n = new Map(), say = (t, d, k) => { const b = tl.barAt(t), c = n.get(b.i) || 0; if (c > 2 || out.some(h => Math.abs(h.t - t) < u * 1.5)) return; n.set(b.i, c + 1); out.push({ t, slot: Math.round((t - b.at) / u), unit: u, d, k, b }); }, turning = t => made.turns.some(x => x.big && t >= bars[0].at + x.at * u && t < bars[0].at + (x.at + x.n) * u);
  for (const [i, h] of L.entries()) { const next = L[i + 1]?.t ?? end, room = Math.round((next - h.t) / u); if (turning(h.t)) continue; if (room >= 4 && h.k !== 'X') say(h.t + 2 * u, Math.max(u, next - h.t - 2 * u - (room > 5 ? u : 0)), room > 5 ? 'x' : 's'); else if (h.k === 'X') say(h.t, Math.max(u, Math.min(h.d * u, next - h.t)), h.d > 2 ? 'x' : 's'); } return out.sort((p, q) => p.t - q.t);
}
/** The bassist is on the low string with the guitar, an octave under it. They leave some of the light strokes to the guitar, now and then hold through a hit, let the last note ring when the guitar stops, and drive in eighths under the open chords. */
function bassist(L, { role, I, B, style, key, tl, tune, bars, u, end }) {
  const [lo, hi] = style.bass?.range || [28, 47], floor = Math.min(lo, GTR[0] + tune - 12), under = m => { while (m > hi) m -= 12; while (m - 12 >= floor) m -= 12; return m; }, out = [], put = (t, d, m, v, art = null, tok = 'R') => out.push({ t, d, m, v, art, tok });
  if (role === 'lift') {
    const hit = new Set(L.map(h => h.t)), e = u === T / 3 ? T / 3 : T / 2; for (const b of bars) for (let t = b.at; t < b.at + b.len - 1; t += e) { const C = tl.at(t); if (C.c.nc) continue; const home = under(pedal(C.c.bass ?? C.c.root, tune, null).m), N = tl.at(C.end >= tl.len ? 0 : C.end).c, lead = t + e >= C.end && !N.nc && N.root !== C.c.root, goal = lead ? under(pedal(N.bass ?? N.root, tune, null).m) : 0, m = !lead ? home : goal + (home > goal ? along(ladder(N, key, B.pent), 1) : goal - 2 >= floor ? along(ladder(N, key, B.pent), -1) : along(ladder(N, key, B.pent), 1)); put(t, Math.min(e, b.at + b.len - t) * .92, m, hit.has(t) ? .88 : (t - b.at) % T === 0 ? .78 : .68, null, lead ? 'a' : 'R'); } return out;
  }
  const S = L.filter(h => h.lead || h.k !== 'p' || role === 'open' || role === 'peak' && !I.fast && I.foot[h.at % I.P]); for (let i = 0; i < S.length; i++) {
    const h = S[i], bar = tl.barAt(h.t), next = S[i + 1]?.t ?? end, tie = !['break', 'peak'].includes(role) && !h.to && h.t === bar.at && (bar.n ?? 0) % 4 === 1 && S[i + 1] && S[i + 1].k !== 'X' && S[i + 1].t < h.C.end, z = tie ? S[i + 2]?.t ?? end : next, gap = z - h.t, long = h.k === 'X' ? h.d * u : tie || role === 'open' && gap >= T ? gap : u * 1.7;
    put(h.t, Math.min(long, gap, h.C.end - h.t) * .95, under(h.m), h.k === 'X' ? .88 : h.k === 'n' ? .8 : h.lead ? .82 : .66, h.k === 'X' || h.k === 'n' || long > u * 2 ? null : 'short', h.k === 'n' ? 'n' : 'R'); if (tie) i++;
  }
  // Where the guitar leaves room, the bassist has the answer: the note that tells you which chord this is.
  if (role === 'open' && I.call) { const from = I.call.G.reduce((p, q) => p + q, 0); for (let a = bars[0].at; a < end - 1; a += I.P * u) { const t = a + from * u, C = t < end ? tl.at(t) : null, pc = C && !C.c.nc && C.c.third && C.c.tones.find(q => q.deg === C.c.third)?.pc, before = out.findLast(n => n.t < t); if (pc == null || !before || out.some(n => n.t >= t && n.t < a + I.P * u) || C.end - t < T) continue; const root = under(pedal(C.c.bass ?? C.c.root, tune, null).m); let m = root + mod(pc - mod(root)); if (m > hi) m -= 12; before.d = Math.min(before.d, (t - before.t) * .95); put(t, Math.min(a + I.P * u, C.end) - t - u, m, .76, null, '3'); } out.sort((p, q) => p.t - q.t); }
  return out;
}
/** Backbeats that make an odd bar feel like a bar: two and four, with the end cut short. */
const backbeats = (per, q, half) => { const L = []; for (let b = half ? 2 * q : q; b <= per - q / 2; b += half ? 4 * q : 2 * q) L.push(b); return L.length ? L : [Math.floor(per / q / 2) * q]; };
/** The drummer's foot goes with the guitarist's hand. The hands keep the count, so that you always know where you are. */
function drummer(L, { role, sec, I, B, tl, bars, u, bpm, end, made }) {
  const out = [], q = T / u, e = sec.e, rate = bpm / 60 * q, hit = (t, lane, v, d = T) => { if (t >= bars[0].at - 1 && t < end - 1) out.push({ t: Math.round(t), lane, v, d }); }, feel = role === 'break' ? 'half' : role === 'lift' || role === 'peak' && B.feel === 'half' ? 'back' : role === 'open' ? B.slow || B.feel : B.feel, turns = made.turns.map(t => ({ ...t, a: bars[0].at + t.at * u, z: bars[0].at + (t.at + t.n) * u })), busy = t => turns.find(x => x.big && t >= x.a && t < x.z), soft = .84 + .18 * e;
  const eighths = role === 'open' || ['back', 'odd'].includes(feel) && role === 'state' && bpm < 165, top = { open: 'H', lift: 'O', peak: 'R', break: 'C', return: B.feel === 'half' && !B.few ? 'C' : 'R' }[role] || B.top || 'H';
  for (const b of bars) {
    // In an odd bar the quarter notes can carry on across the bar line: they come out even after two bars, and the riff leans against them.
    const per = Math.round(b.len / u), across = per % (2 * q) && ['lift', 'peak'].includes(role) && (b.n ?? 0) % 2 === 1 && b.len % T ? T / 2 : 0, z = b.at + b.len - 1;
    if (feel === 'skank') for (let t = b.at; t < z; t += T) { if (!busy(t)) hit(t, 'K', .9); if (!busy(t + T / 2)) hit(t + T / 2, 'S', .86); }
    else if (feel === 'blast' && ['peak', 'return'].includes(role)) for (let t = b.at + T / 4; t < z; t += T / 2) { if (!busy(t)) hit(t, 'S', .72); } else for (const x of backbeats(per, q, feel === 'half')) { const t = b.at + x * u + across; if (t < z && !busy(t)) hit(t, 'S', .94); }
    if (B.ride && ['state', 'return'].includes(role)) { for (let t = b.at, i = 0; t < z; t += T, i++) { if (!busy(t) || t === busy(t).a) hit(t, 'R', .74 * soft); if (i % 2) { hit(t, 'P', .5); if (t + T / 2 < z && !busy(t + T / 2)) hit(t + T / 2, 'R', .5 * soft); } } } else for (let t = b.at + across; t < z; t += eighths ? u === T / 3 ? T / 3 : T / 2 : T) { if (busy(t) && t > busy(t).a) continue; hit(t, top, (top === 'C' ? .62 : (t - b.at - across) % T === 0 ? .74 : .48) * soft); }
    if ((u === T / 4 || B.few && u !== T / 3) && ['groove', 'swagger', 'cycle', 'pedal'].includes(I.kind) && (I.kind !== 'pedal' || B.few) && ['state', 'return', 'open'].includes(role)) for (const x of B.ghosts ? [2, 3, 7, 9, 10, 11, 15] : [3, 7, 9, 15]) { const t = b.at + x * T / 4; if (I.ghosts[x % I.P] && t < z && !L.some(h => h.t === t) && !turns.some(y => t >= y.a && t < y.z)) hit(t, 'S', .26); }
  }
  const snare = new Set(out.filter(n => n.lane === 'S' && n.v > .5).map(n => n.t)), run = (B.feet && role !== 'open' || role === 'peak' && I.kind !== 'ring' && !I.fast) && role !== 'break' && bpm / 60 * 4 <= 13, feet = u === T / 3 ? T / 3 : T / 4;
  if (run) { for (const b of bars) for (let t = b.at; t < b.at + b.len - 1; t += feet) if (!busy(t)) hit(t, 'K', (t - b.at) % T === 0 ? .9 : .74); }
  for (const h of L) { if (run && !busy(h.t)) continue; const down = h.t === tl.barAt(h.t).at, light = h.k === 'p' && !h.lead; if (light && (role === 'open' || rate > 11 || !(I.foot[h.at % I.P] || h.rise))) continue; if (snare.has(h.t) && light) continue; if (feel === 'skank' && snare.has(h.t)) continue; hit(h.t, 'K', down ? .97 : h.k === 'X' ? .93 : light ? .7 * (h.rise ? .6 + .5 * h.rise : 1) : .84); }
  // The end of a phrase is the drummer's: a pickup after four bars, across the kit after eight.
  for (const x of turns) {
    const n = Math.round((x.z - x.a) / u), S = L.filter(h => h.t >= x.a && h.t < x.z), alone = x.open || S.length < 3; if (!x.big) { if (!x.open) hit(x.z - 2 * u, 'S', .4), hit(x.z - u, 'S', .62); continue; }
    for (let i = 0; i < n; i++) { const t = x.a + i * u, on = S.some(h => h.t === t), k = i / n; if (x.rise) hit(t, 'S', .34 + .56 * k); else if (alone ? i % 2 === 0 || rate < 9 && k >= .5 : on || rate < 9 && i % 2 === 0) hit(t, 'SSTTMMFF'[Math.min(7, Math.floor(k * 8))], alone ? .64 + .28 * k : on ? .84 : .5); } hit(x.z, 'C', .8, T * 5);
  }
  const seen = new Map(); for (const n of out) { const k = n.t + n.lane, o = seen.get(k); if (!o || n.v > o.v) seen.set(k, n); } return [...seen.values()].sort((a, b) => a.t - b.t);
}
