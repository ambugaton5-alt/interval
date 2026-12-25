// Six kinds of musician. Each turns a written part and the harmony into notes a
// body could play, and can offer small changes for the others to accept or refuse.
import { levelled } from './touch.mjs'; import { T, mod, tone, low, guides, scaleFor, rng } from './theory.mjs';
import { grips, hands, connect, finger, GTR } from './hands.mjs';
import { realise, palette } from './idea.mjs';
import { crown, signOf } from './tell.mjs';

const ACC = { k: .58, X: .92, x: .72, o: .5, g: .25, S: .9, s: .64, m: .42 };
export const strip = c => c.replace(/[\s|]/g, '');

/** Fit a groove to another meter by beats, so its kick, backbeat and pickup keep their jobs. */
function refit(s, g, m) {
  const beat = k => s.slice(k * g, (k + 1) * g), half = g / 2; let out = '';
  if (m.d === 4 || m.d === 2) { let left = m.n * (m.d === 2 ? 2 : 1); while (left > 0) { const k = left >= 6 || left === 4 ? 4 : left; out += ({ 1: [3], 2: [0, 1], 3: [0, 1, 3], 4: [0, 1, 2, 3], 5: [0, 1, 2, 2, 3] })[k].map(beat).join(''); left -= k; } return out; }
  if (g % 2) return null; const G = m.grouping, n = G.length, map = n === 2 ? [0, 3] : null;
  G.forEach((len, i) => { let k = map ? map[i] : i % 4, left = len; if (len === 1) { out += beat(k).slice(0, half); return; } out += beat(k); left -= 2; while (left > 0) { out += i === n - 1 && n === 3 ? beat((k + 1) % 4).slice(0, half) : beat(k).slice(half); left--; } }); return out;
}
/** One bar of a cell, cut or extended to the meter in front of us. */
export function slots(cell, grid, bar, n) {
  if (grid === 3 && !bar.m.comp && bar.m.d === 8) { grid = 4; cell = strip(cell).replace(/(.)(.)(.)/g, (_, a, b, d) => a + (a === '-' || 'xXSsRo8'.includes(a) && b === '-' ? '-' : '.') + d + '.'); }
  const g = bar.m.comp ? 3 : grid, unit = T / g, per = Math.round(bar.len / unit); let c = strip(cell);
  if (bar.m.comp && grid === 4) c = c.replace(/(.)(.)(.)(.)/g, (_, a, b, d) => a + d + b); // four strokes become three
  const src = g * 4, bars = Math.max(1, Math.round(c.length / src)); let seg;
  if (per === src) seg = c.slice((n % bars) * src, (n % bars + 1) * src);
  else if (bar.m.comp && per === src / 2) { const h = n % (bars * 2); seg = c.slice(h * per, (h + 1) * per); }
  else { const s = c.slice((n % bars) * src, (n % bars + 1) * src), fit = bar.m.comp ? null : refit(s, g, bar.m); seg = fit?.length === per ? fit : s; while (seg.length < per) seg += s.slice(src / 2, src / 2 + per - seg.length); seg = seg.slice(0, per); }
  return { seg, unit };
}
/** Expand a chord or drum cell over bars into strokes with lengths. */
export function strokes(cell, grid, bars, hold = '-') {
  if (Array.isArray(cell)) return cell.filter(h => bars.some(b => h.t >= b.at && h.t < b.at + b.len)).map(h => ({ ...h })); const out = []; for (const b of bars) { const { seg, unit } = slots(cell, grid, b, b.n ?? b.i); for (let i = 0; i < seg.length; i++) if (seg[i] !== '.' && seg[i] !== hold && seg[i] !== '_') { let j = i + 1; while (seg[j] === hold) j++; out.push({ t: b.at + i * unit, slot: i, unit, d: (j - i) * unit, k: seg[i], b }); } else if (seg[i] === '_') out.push({ t: b.at + i * unit, slot: i, unit, d: 0, k: '_', b }); }
  return out;
}

// ─── Drums ──────────────────────────────────────────────────────────────────
export function drumPart(part, ctx) {
  const out = [], { bars, style, e } = ctx; if (part.cell === 'riff') return (ctx.riff?.kit || []).filter(h => bars.some(b => h.t >= b.at && h.t < b.at + b.len)).map(h => ({ ...h }));
  if (part.human) {
    const H = ctx.taste?.foot ? levelled(part.human, !!style.drums.jazz) : part.human, odd = bars.filter(b => b.m.comp || b.len !== 4 * T); if (odd.length) out.push(...drumPart({ cell: style.drums.cells[0].cell }, { ...ctx, bars: odd })); bars.forEach((b, i) => { if (b.m.comp || b.len !== 4 * T) return; const src = H.bars[(part.map ? part.map[i % part.map.length] : i) % H.bars.length]; for (const [s, lane, v, off] of src) out.push({ t: b.at + s * 140, lane, v: v * (.72 + .3 * e), off: off * .5, d: T * 4, human: 1 }); });
    if (out.length) return out;
  }
  const c = part.cell; if (c.group) { // kick on every group, snare answering inside the longest one
    const loud = c.group === 'rock'; for (const b of bars) { const G = b.m.groups, u = b.m.d === 8 ? T / 2 : T / 2, n = Math.round(b.len / u), k = (b.n ?? b.i) % 2; for (let i = 0; i < n; i++) out.push({ t: b.at + i * u, lane: loud && e > .7 ? 'R' : 'H', v: G.includes(i * u) ? .8 : .5, d: T }); G.forEach((g, i) => { const end = G[i + 1] ?? b.len, back = i % 2 === 1 || G.length === 1; out.push({ t: b.at + g, lane: back ? 'S' : 'K', v: .9, d: T }); if (i === G.length - 1 && end - g > T) out.push({ t: b.at + end - (back ? u : T), lane: back ? 'K' : 'S', v: back ? .72 : .86, d: T }); if (k && !back && end - g >= T) out.push({ t: b.at + g + u * 1.5, lane: 'K', v: .6, d: T }); }); if (G.length === 2 && G.length % 2 === 0 && b.len > 3 * T) out.push({ t: b.at + G[1] - u, lane: 'K', v: .66, d: T }); }
    return out;
  }
  for (const lane of Object.keys(c)) {
    if (c[lane] === 'riff') { for (const h of ctx.riff || []) if (h.k !== 'x5' && bars.some(b => h.t >= b.at && h.t < b.at + b.len)) out.push({ t: h.t, lane, v: h.k === 'X' ? .92 : .74, d: T * 2 }); continue; }
    for (const s of strokes(c[lane], style.grid, bars)) out.push({ t: s.t, lane, v: ACC[s.k] * (lane === 'S' || lane === 'K' ? .86 + .14 * e : .7 + .3 * e) * (s.k === 'g' ? .8 + .3 * e : 1), d: T * 4 });
  }
  return out;
}
/** Two hands, two feet. Drop what a third hand would need. */
export function limbs(notes, bpm = 0) {
  const by = new Map(); for (const n of notes) { const k = Math.round(n.t / 20); (by.get(k) || by.set(k, []).get(k)).push(n); } const drop = new Set(); const rank = { S: 6, X: 6, C: 5, T: 4, M: 4, F: 4, R: 2, B: 2, O: 2, H: 1 };
  for (const g of by.values()) { const seen = new Set(); for (const n of g.slice().sort((a, b) => b.v - a.v)) { if (seen.has(n.lane)) drop.add(n); seen.add(n.lane); } const h = g.filter(n => !drop.has(n) && 'SXCTMFRBOH'.includes(n.lane)).sort((a, b) => rank[b.lane] - rank[a.lane] || b.v - a.v); h.slice(2).forEach(n => drop.add(n)); if (g.some(n => n.lane === 'P') && g.some(n => n.lane === 'O' && !drop.has(n))) g.filter(n => n.lane === 'P').forEach(n => drop.add(n)); }
  // The same drum twice in under a twentieth of a second is a hand nobody has. The quieter one goes.
  if (bpm) for (const lane of 'SRHTMFK') { const L = notes.filter(n => n.lane === lane && !drop.has(n)).map(n => ({ n, at: n.t / T * 60000 / bpm + (n.off || 0) })).sort((a, b) => a.at - b.at); for (let i = 1, p = L[0]; i < L.length; i++) { const q = L[i]; if (q.at - p.at < (lane === 'K' ? 62 : 52)) { if (q.n.v > p.n.v) { drop.add(p.n); p = q; } else drop.add(q.n); } else p = q; } }
  return notes.filter(n => !drop.has(n));
}
/** A held tune note beside a chord tone: keep the rub on purpose and well apart, or leave that tone out until the note ends. */
export function meetClash(ns, line, tl, clash = {}) {
  const L = line.filter(n => n.d >= T * .75 && !n.under), out = ns.slice(), drop = new Set();
  for (const h of L) {
    const C = tl.at(h.t).c; if (C.nc || C.pcs.has(mod(h.m))) continue; const t = C.tones.find(x => [1, 11].includes(mod(x.pc - h.m))); if (!t) continue; const how = clash[tl.barAt(h.t).i] || clash.all || 'wait';
    out.forEach((n, i) => {
      if (n.m == null || mod(n.m) !== t.pc || n.t >= h.t + h.d || n.t + n.d <= h.t || drop.has(i)) return;
      if (how === 'wait') { if (n.t >= h.t) drop.add(i); else out[i] = { ...n, d: h.t - n.t }; }
      else if (n.m > h.m - 8) { const x = n.m - 12; if (x >= 45 && n.s == null && !out.some(q => q.m === x && Math.abs(q.t - n.t) < 20)) out[i] = { ...n, m: x }; else drop.add(i); }
    });
  }
  return drop.size ? out.filter((_, i) => !drop.has(i)) : out;
}
export const FILLS = {
  4: [['one beat', { S: 'xoXx' }], ['two and drop', { S: 'X.xx........'.slice(0, 8), K: '....X.x.' }], ['down the toms', { S: 'xxxx....', T: '....xx..', F: '......xX' }], ['late flam', { S: '......xX' }], ['kick answer', { S: 'X..X..X.', K: '.xx.xx.x' }], ['whole bar', { S: 'X.xxx.xx........', T: '........xxx.....', F: '............x.xX' }]],
  3: [['pickup', { S: '.xX' }], ['triplet turn', { S: 'xxx...', T: '...xx.', F: '.....X' }], ['press and drop', { S: 'x.xX.x' }], ['long triplets', { S: 'xxxxxx......', T: '......xxx...', F: '.........xxX' }]],
};
export function fill(ctx, r, size, bank) {
  const mine = ctx.style.drums.fill;
  if (mine) { const b = ctx.bars.at(-1), g = b.m.comp ? 3 : ctx.style.grid, L = strip(Object.values(mine)[0]).length, from = Math.max(b.at, b.at + b.len - L * T / g), notes = []; for (const lane in mine) [...strip(mine[lane])].forEach((k, i) => { const t = from + i * T / g; if (ACC[k] && t < b.at + b.len) notes.push({ t, lane, v: ACC[k], d: T * 4 }); }); return { from, notes, name: 'your fill' }; }
  const b = ctx.bars.at(-1), g = b.m.comp ? 3 : ctx.style.grid, unit = T / g, beats = size;
  if (bank?.length && !b.m.comp && b.len === 4 * T && r.chance(.6)) { const ok = bank.filter(f => (f.trip === 1) === (g === 3) || g === 3 && f.bar.every(e => e[0] % 4 === 0 || e[0] % 12 === 0)); const f = ok.length ? r.pick(ok) : null; if (f) { const from = (4 - beats) * 12, ns = f.bar.filter(e => e[0] >= from).map(([s, lane, v, off]) => ({ t: b.at + s * 140, lane, v: Math.max(.3, v * .92), off: off * .5, d: T * 4 })); if (ns.length >= 3) return { from: b.at + from * 140, notes: ns, name: 'played fill', src: f.id }; } }
  const opts = FILLS[g].filter(([, c]) => Object.values(c)[0].length === beats * g); const [name, c] = r.pick(opts.length ? opts : FILLS[g].filter(([, c]) => Object.values(c)[0].length <= beats * g)); const L = Object.values(c)[0].length, from = b.at + b.len - L * unit, notes = [];
  for (const lane in c) [...c[lane]].forEach((k, i) => { if (ACC[k]) notes.push({ t: from + i * unit, lane, v: ACC[k] * (.8 + .2 * i / L), d: T * 4 }); });
  return { from, notes, name };
}

// ─── Staying in the scale ───────────────────────────────────────────────────
/** The first of these steps above the root that the key allows here. Blues figures keep their own sixth and seventh in major keys, unless the song asked for the scale and nothing else. */
export function allowed(ctx, c, root, steps) { if (!ctx.stay && ['major', 'mixolydian', 'blues'].includes(ctx.key.mode)) return steps[0]; const S = new Set(scaleFor(c, ctx.key).map(x => x.pc)); return steps.find(s => S.has(mod(root + s))) ?? steps.at(-1); }

// ─── Bass ───────────────────────────────────────────────────────────────────
const near = (pc, from, lo, hi) => { let b = null; for (let m = lo; m <= hi; m++) if (mod(m) === mod(pc) && (b == null || Math.abs(m - from) < Math.abs(b - from))) b = m; return b ?? from; };
export function bassPart(part, ctx) {
  const { bars, at, next, style, r } = ctx, [lo, hi] = ctx.range || style.bass.range; let last = ctx.last ?? null; const out = [];
  if (part.cell === 'walk' || part.cell === 'two') return walk(part, ctx, lo, hi, last);
  if (part.cell === 'group') { for (const b of bars) b.m.groups.forEach((g, i) => { const t = b.at + g, end = b.at + (b.m.groups[i + 1] ?? b.len), C = at(t); if (C.c.nc) return; const m = near(low(C.c), last ?? lo + 8, lo, hi), f = C.c.fifth ? near(tone(C.c, C.c.fifth).pc, m, lo, hi) : m; out.push({ t, d: Math.min(end - t, C.end - t) * .9, m: i % 2 && (b.n ?? b.i) % 2 ? f : m, v: i ? .74 : .9, tok: 'R', first: C.t0 === t }); if (end - t > T && ctx.e > .4) out.push({ t: end - T / 2, d: T * .42, m, v: .62, tok: 'R' }); last = m; }); return out; }
  if (part.cell === 'riff' && ctx.riff?.bass) return ctx.riff.bass.filter(h => bars.some(b => h.t >= b.at && h.t < b.at + b.len)).map(h => ({ ...h }));
  if (part.cell === 'riff') { for (const h of ctx.riff || []) if (h.k !== 'x5' && bars.some(b => h.t >= b.at && h.t < b.at + b.len)) out.push({ t: h.t, d: h.d, m: h.m - 12 < lo ? h.m : h.m - 12, v: h.k === 'X' ? .84 : .66, art: h.k === 'X' ? null : 'short', tok: h.k }); return out; }
  for (const b of bars) {
    const { seg, unit } = slots(part.cell.replace(/\^/g, ''), style.grid, b, b.n ?? b.i), heavy = new Set(); { let raw = strip(part.cell), k = 0; const src = seg.length, all = strip(part.cell.replace(/\^/g, '')).length; for (const ch of raw) { if (ch === '^') { heavy.add(k); continue; } k++; } const off = all > src ? ((b.n ?? b.i) % Math.round(all / src)) * src : 0; if (off) for (const h of [...heavy]) { heavy.delete(h); if (h >= off) heavy.add(h - off); } }
    for (let i = 0; i < seg.length; i++) {
      const k = seg[i]; if (k === '.' || k === '-') continue; let j = i + 1; while (seg[j] === '-') j++; const t = b.at + i * unit; let d = (j - i) * unit; if (k === 'N') { // the four before the one: it belongs to the chord that is coming, and rings into it
        const C = at(t), z = at(C.end), n = C.end - t > T * .76 ? C : z.t0 === C.end ? z : next(t); if (!n || n.c.nc) continue; const m = near(low(n.c), last ?? lo + 9, lo, hi); out.push({ t, d: (j - i + (seg.length - j > 0 ? 0 : Math.max(0, [...seg].findIndex(x => x !== '.' && x !== '-')))) * unit * .94, m, v: .88, art: null, tok: 'R', first: n !== C, over: true }); last = m; continue; } const C = at(t), c = C.c; if (c.nc) continue; if (C.end && t + d > C.end) d = C.end - t;
      const root = near(low(c), last == null ? (lo + 7) : t === b.at || C.t0 === t ? Math.min(last, lo + 12) : last, lo, Math.min(hi, lo + 14)), rel = s => { let m = root + s; if (m > hi) m -= 12; if (m < lo) m += 12; return m; }; const base = c.bass != null ? c.root : low(c);
      const deg = x => { const q = tone(c, x); return q ? mod(q.pc - base) : null; }; let m, art = null, v = heavy.has(i) ? .92 : i % (seg.length / (bars[0].m.comp ? b.m.beats : 4)) === 0 ? .78 : .68; const third = deg('3') ?? deg('b3'), fifth = c.fifth ? mod(tone(c, c.fifth).pc - base) : 7;
      if (k === 'R') m = root; else if (k === '8') { m = root + 12 <= hi ? root + 12 : root; } else if (k === 'v') { m = near(low(c) + fifth, root - 4, lo, hi); if (m > root) m = root; } else if (k === 'g') { m = last ?? root; art = 'ghost'; v = .34; }
      else if (k === 'a') { const n = C.end <= b.at + b.len + 1 ? next(t) : C; m = approach(c, n, last ?? root, seg[i + 1] === 'a' ? 2 : 1, r, ctx.key, lo, hi, root, ctx.stay); } else {
        const s = k === '3' ? third ?? fifth : k === '5' ? fifth : k === '6' ? (c.kind === 'power' ? fifth : deg('6') ?? (c.third === 'b3' ? deg('b7') ?? allowed(ctx, c, base, [10, 9, 8, fifth]) : allowed(ctx, c, base, [9, 10, 8, fifth]))) : k === '7' ? (c.kind === 'power' ? 12 : c.sev ? mod(tone(c, c.sev).pc - base) : fifth) : k === '9' ? allowed(ctx, c, base, [2, fifth]) : 0;
        m = c.bass != null ? near(base + s, last ?? root, lo, hi) : rel(s); }
      if (k !== 'R' && k !== 'g' && C.t0 === t && (c.bass != null || at(t - 1)?.c.root !== c.root || at(t - 1)?.c.third !== c.third)) { m = root; } // a new chord is named by its bass
      out.push({ t, d, m, v, art, tok: k, first: C.t0 === t }); if (k !== 'g') last = m;
    }
    // A chord that arrives inside the bar gets its name said too, even when the figure would have held through it.
    for (let t = b.at + T; t < b.at + b.len; t += T / 2) { const C = at(t); if (C.t0 !== t || C.c.nc || C.end - t < T) continue; const pc = low(C.c), said = out.find(n => n.t >= t && n.t < C.end && n.art !== 'ghost'), named = said && said.t - t <= T * .75 && mod(said.m) === pc || out.some(n => n.t < t && t - n.t <= T / 2 && mod(n.m) === pc); if (named) continue; const m = near(pc, out.filter(n => n.t < t && n.art !== 'ghost').at(-1)?.m ?? last ?? lo + 7, lo, hi); for (const n of out) if (n.t < t && n.t + n.d > t) n.d = t - n.t; out.push({ t, d: Math.min(said ? said.t : C.end, C.end) - t, m, v: .8, art: null, tok: 'R', first: true }); out.sort((p, q) => p.t - q.t); last = out.at(-1).m; }
  }
  return out;
}
function approach(c, n, last, left, r, key, lo, hi, root, stay = false) {
  if (!n || n.c.nc) return root; const goal = near(low(n.c), last, lo, hi); if (mod(goal) === mod(low(c))) { const f = tone(c, c.fifth || '5'); return near(f ? f.pc : root + 7, last, lo, hi); }
  const from = last < goal ? -1 : 1, sc = new Set(scaleFor(c, key).map(x => x.pc)); if (left === 2) { const s = goal + from * 3; return Math.max(lo, sc.has(mod(goal + from * 2)) ? goal + from * 2 : stay && !sc.has(mod(s)) ? goal + from * 4 : s); }
  const opts = [goal - 1, goal + 1].filter(m => m >= lo && m <= hi); const dia = [goal - 2, goal - 1, goal + 1, goal + 2].filter(m => m >= lo && m <= hi && sc.has(mod(m))); const pick = r.chance(.62) && !stay ? opts : dia.length || stay ? dia : opts; return pick.filter(m => m !== last).sort((a, b) => Math.abs(a - last) - Math.abs(b - last))[0] ?? pick[0] ?? root;
}
/** A walking line chosen as a whole: roots under the changes, half steps into them, and a reason to turn round. */
function walk(part, ctx, lo, hi, last) {
  const { bars, at, next, r, key, stay } = ctx, two = part.cell === 'two', beats = []; for (const b of bars) for (const [i, p] of b.m.pulses.entries()) { if (two && i % 2) continue; const C = at(b.at + p); beats.push({ t: b.at + p, C, i, first: C.t0 === b.at + p, d: two ? T * 2 : T, lastBeat: next(b.at + p) && (C.end - (b.at + p)) <= (two ? 2 : 1) * T + 1 }); }
  if (!beats.length) return []; let S = [{ m: last ?? lo + 9, v: 0, dir: 0, prev: null, run: 0 }]; const noise = rng('walk', ctx.seed, beats[0].t);
  for (const q of beats) {
    const c = q.C.c, nx = next(q.t), N = []; if (c.nc) { q.skip = 1; } const sc = new Set(scaleFor(c, key).map(x => x.pc)), goal = nx && !nx.c.nc ? low(nx.c) : null;
    for (let m = lo; m <= hi; m++) {
      const pc = mod(m); let v = 0; const t = c.nc ? null : c.tones.find(x => x.pc === pc);
      if (q.first) v += pc === low(c) ? 0 : t && ctx.again && !two ? 1.4 : t ? (two ? 6 : 2.3) : 9; else if (q.lastBeat && goal != null) { const d = mod(pc - goal + 6) - 6; v += stay && !sc.has(pc) ? 9 : Math.abs(d) === 1 ? 0 : Math.abs(d) === 2 && sc.has(pc) ? .35 : mod(pc - goal) === 7 ? .7 : t ? 1.1 : 6; if (d === 0) v += 1.5; } else if (two && ctx.style?.ease) v += q.i === 0 ? (pc === low(c) ? 0 : t ? 1.6 : 6) : t ? (pc === c.root ? 1.2 : t.deg === c.fifth || /5/.test(t.deg) ? 0 : .4) : 6; else v += t ? (pc === c.root ? .5 : 0) : sc.has(pc) ? .55 : stay ? 9 : 5;
      v += Math.max(0, m - (hi - 5)) * .25 + Math.max(0, lo + 4 - m) * .12 + noise() * .55; let best = null;
      for (const s of S) { const g = m - s.m, a = Math.abs(g), dir = Math.sign(g), run = dir === s.dir ? s.run + 1 : 1; let x = s.v + (a === 0 ? 2.2 : a <= 2 ? 0 : a <= 5 ? .35 : a === 7 ? .7 : a === 12 ? 1 : a < 10 ? 1.1 : 3) + (run > 4 ? (run - 4) * .7 : run === 1 && s.run < 2 && s.dir ? .3 : 0); if (!best || x < best.x) best = { x, s, dir, run }; } N.push({ m, v: v + best.x, dir: best.dir, run: best.run, prev: best.s, q });
    }
    S = N.sort((a, b) => a.v - b.v).slice(0, 16);
  }
  let e = S[0]; const out = []; while (e.q) { if (!e.q.skip) out.unshift({ t: e.q.t, d: e.q.d * (two ? .94 : .93), m: e.m, v: e.q.i % 2 ? .76 : .72, tok: e.q.first ? 'R' : e.q.lastBeat ? 'a' : 'w', first: e.q.first }); e = e.prev; }
  return out;
}

// ─── Guitar and keys: chords ────────────────────────────────────────────────
/** Solve the shapes for a whole section at once, so voices lead across bar lines. */
export function shapes(kind, spec, ctx) {
  const seq = ctx.changes, shade = c => ctx.shade && !c.nc && c.sev ? scaleFor(c, ctx.key).filter(n => !c.pcs.has(n.pc) && !c.pcs.has(mod(n.pc - 1)) && [2, 9].includes(mod(n.pc - c.root))).map(n => ({ deg: mod(n.pc - c.root) === 2 ? '9' : '13', semi: 0, pc: n.pc, l: n.l, added: true })) : [];
  const lists = seq.map(x => { if (x.c.nc) return null; const L = kind === 'gtr' ? grips(x.c, x.c.kind === 'power' && spec.grip !== 'power' ? 'power' : spec.grip === 'open' && ctx.signs?.length ? 'ring' : spec.grip, { tune: ctx.style.tune || 0, shade: shade(x.c) }) : hands(x.c, { ...spec.grip, left: spec.left || 'none', shade: shade(x.c) }); return L.length ? L : null; });
  const ph = spec.free ? ctx.r() * 6 : 0, arc = [0, 2, 4, 5, 3, 1, -1, -3], base = spec.target ?? 70, live = lists.filter(Boolean), got = connect(live, { target: spec.free ? i => base + arc[Math.floor(ph + i) % 8] : spec.target ?? null, seed: ctx.r, jitter: .5, loop: ctx.loop, from: ctx.from, still: spec.free ? .55 : 0, ...(ctx.signs?.length && spec.grip !== 'power' ? { extra: (C => (g, i) => C[i](g))(seq.filter((x, i) => lists[i]).map(x => crown(x.c, ctx.signs))) } : {}) }); let k = 0; const map = new Map(); seq.forEach((x, i) => { let G = lists[i] ? got[k++] : null; if (G && spec.free && !(ctx.signs?.length && signOf(x.c, ctx.signs) != null)) { const near = lists[i].filter(g => g.top !== G.top && Math.abs(g.top - G.top) <= 5 && Math.abs(g.bot - G.bot) <= 4 && g.v < G.v + 1.2).map(g => ({ g, v: g.v + g.notes.reduce((s, n) => s + Math.min(...G.notes.map(o => Math.abs(o.m - n.m))), 0) * .22 })).sort((a, b) => a.v - b.v)[0]; G = { ...G, alt: near?.g || null }; } map.set(x.t, G); }); return map;
}
const shapeAt = (map, C) => map.get(C.t0) || null;
/** The last of several strokes on one chord may move the top note, so the comping has a line of its own. */
const turned = (G, S, i, C) => G.alt && S[i - 1]?.t >= C.t0 && !(S[i + 1]?.t < C.end) ? { ...G, notes: G.alt.notes } : G;

/** A chord that arrives while the last one would still be ringing is struck when it arrives. */
function arrivals(S, ctx) {
  const add = []; for (const b of ctx.bars) for (let t = b.at + T / 2; t < b.at + b.len; t += T / 2) { const C = ctx.at(t); if (C.t0 !== t || C.c.nc || C.end - t < T) continue; if (S.some(h => h.t > t - T * .55 && h.t < t + T * .8 && !'m_'.includes(h.k))) continue; const p = S.filter(h => h.t < t).at(-1), n = S.find(h => h.t > t)?.t ?? Infinity; add.push({ ...(p || {}), t, k: 'x', d: Math.min(C.end, n) - t, unit: p?.unit || T / 2, slot: 0 }); }
  return add.length ? [...S, ...add].sort((p, q) => p.t - q.t) : S;
}
export function chordPart(part, ctx, spec, map) {
  const boom = typeof part.cell === 'string' && part.cell.includes('B'), out = [], { bars, at, next, style } = ctx, S = arrivals(strokes(part.cell, style.grid, bars), ctx), g = spec.grid || style.grid;
  S.forEach((h, i) => {
    if (h.k === '_') return; let C = at(h.t); const push = C.end - h.t <= h.unit * (g === 4 ? 2 : 1) && next(h.t) && 'XSx'.includes(h.k) && (part.push || h.k === 'X' && h.slot > 0); if (push && next(h.t) && !next(h.t).wrap) C = next(h.t); if (C.c.nc) return; let G = shapeAt(map, C); if (!G) return; if (spec.free && h.k !== 'k') G = turned(G, S.filter(x => x.k !== 'k'), S.filter(x => x.k !== 'k').indexOf(h), C);
    if (h.k === 'k') { if (ctx.stay) return; const N = S[i + 1] && shapeAt(map, at(S[i + 1].t)); if (N) N.notes.forEach((n, j) => { if (n.f > 0 && n.f < 16) out.push({ t: h.t, d: h.unit * .9, m: n.m + 1, s: n.s, f: n.f + 1, v: ACC.k * (1 - j * .025), off: j * 4, hit: h.t, tok: 'k', pass: true }); }); return; }
    if (h.k === 'B') { // the thumb: the root by itself, then the fifth or whatever the next low string has, left to ring under the strums
      const low = G.notes.slice().sort((a, b) => a.m - b.m), root = low.find(n => mod(n.m) === (C.c.bass ?? C.c.root)) || low[0], other = low.find(n => n.s !== root.s && Math.abs(n.s - root.s) <= 1 && C.c.fifth && n.deg === C.c.fifth) || low.find(n => n.s === root.s + 1) || root, n = Math.floor(h.slot * h.unit / T) % 2 ? other : root, end = S.slice(i + 1).find(x => x.k === 'B')?.t ?? bars.at(-1).at + bars.at(-1).len; out.push({ t: h.t, d: Math.min(end, C.end) - h.t, m: n.m, s: n.s, f: n.f, deg: n.deg, v: .84, off: 0, hit: h.t, tok: 'B' }); return; }
    if (boom) G = { ...G, notes: G.notes.slice(-Math.max(3, G.notes.length - 2)) };
    const nx = S[i + 1]?.t ?? bars.at(-1).at + bars.at(-1).len, short = h.k === 'S' || h.k === 's', dead = h.k === 'm'; let d = short ? Math.min(h.unit * (g === 3 ? .62 : .8), T * .3) : dead ? h.unit * .3 : Math.max(h.d, nx - h.t); if (!short && !dead) d = Math.min(d, C.end - h.t + (C.t0 > h.t ? C.end - C.t0 : 0)) - T * .03;
    const up = g === 4 ? h.slot % 2 === 1 : h.slot % 3 === 2, notes = dead ? G.notes.slice(-3) : G.notes, order = up ? notes.slice().reverse() : notes, wide = short ? 3.2 : dead ? 2.4 : h.k === 'X' ? 6 : 9;
    order.forEach((n, j) => { if (up && !dead && notes.length > 4 && j > 3) return; out.push({ t: h.t, d, m: n.m, s: n.s, f: n.f, deg: n.deg, v: (ACC[h.k] ?? .7) * (up ? .9 : 1) * (1 - j * .025), art: dead ? 'dead' : null, off: j * wide - (h.k === 'X' ? 4 : 0), hit: h.t, tok: h.k, push: push || undefined }); });
  });
  return out;
}
export function boogie(part, ctx) {
  const out = [], { bars, at, style } = ctx;
  for (const h of strokes(part.cell, style.grid, bars)) {
    const C = at(h.t), c = C.c; if (c.nc) continue; const r = c.bass ?? c.root; let str = 1, f = mod(r - 45); if (mod(r - 40) < f || f > 7) { str = 0; f = mod(r - 40); } if (f > 9) { str = 1; f = mod(r - 45); } if (mod(r) === 2) { str = 2; f = 0; }
    const far = f > 0, root = GTR[str] + f, up = c.fifth && c.fifth !== '5' ? mod(tone(c, c.fifth).pc - r) : 7, major = c.third !== 'b3', six = far ? [9, up] : [9, 10, 12], q = h.k === '5' ? (c.kind === 'power' ? 7 : up) : c.kind === 'power' ? allowed(ctx, c, r, h.k === '6' || far ? six : [10, 9, 12]) : h.k === '6' ? (major ? allowed(ctx, c, r, six) : far ? (ctx.stay ? allowed(ctx, c, r, [9, up]) : up) : allowed(ctx, c, r, [10, 9, 12])) : far ? (major ? allowed(ctx, c, r, six) : up) : major || c.sev === 'b7' ? allowed(ctx, c, r, [10, 9, 12]) : 12; // the seventh is only in reach over an open string
    const on = h.slot % style.grid === 0, d = on ? h.unit * (style.grid === 3 ? 1.5 : 1.4) : h.unit * .8, m2 = root + q, f2 = m2 - GTR[str + 1]; if (f2 < 0) continue;
    [[root, str, f], [m2, str + 1, f2]].forEach(([m, s, f], j) => out.push({ t: h.t, d: Math.min(d, C.end - h.t), m, s, f, v: (on ? .74 : .6) - j * .04, art: on ? null : 'palm', off: j * 4, hit: h.t, tok: h.k, deg: j ? null : '1' }));
  }
  return out;
}
export function chug(part, ctx, map) {
  const out = [], { bars, at } = ctx; const S = strokes(part.cell, ctx.style.grid, bars);
  S.forEach((h, i) => { const C = at(h.t); if (C.c.nc) return; const G = shapeAt(map, C); if (!G) return; const nx = S[i + 1]?.t ?? bars.at(-1).at + bars.at(-1).len; if (h.k === 'p') { const n = G.notes[0], five = G.notes[1]; out.push({ t: h.t, d: h.unit * .8, m: n.m, s: n.s, f: n.f, v: h.slot % 4 === 0 ? .8 : .66, art: 'palm', off: 0, hit: h.t, tok: 'p', deg: '1' }); if (h.slot % 4 === 0 && five) out.push({ t: h.t, d: h.unit * .8, m: five.m, s: five.s, f: five.f, v: .6, art: 'palm', off: 1, hit: h.t, tok: 'p' }); } else G.notes.forEach((n, j) => out.push({ t: h.t, d: Math.min(Math.max(h.d, h.unit * 1.6), C.end - h.t, nx - h.t) * .97, m: n.m, s: n.s, f: n.f, v: .86, off: j * 2, hit: h.t, tok: 'X', deg: n.deg })); });
  return out;
}
export function arp(part, ctx, map, spec = {}) {
  const out = [], { bars, at } = ctx;
  const most = ctx.signs?.length ? Math.max(...[...strip(part.cell)].map(k => +k || 0)) : 0;
  for (const h of strokes(part.cell, ctx.style.grid, bars)) { const C = at(h.t); if (C.c.nc) continue; const G = shapeAt(map, C); if (!G) continue; const n = G.notes[most && +h.k === most && signOf(C.c, ctx.signs) != null ? G.notes.length - 1 : Math.min(G.notes.length - 1, +h.k - 1)]; if (!n) continue; out.push({ t: h.t, d: Math.min(C.end - h.t, T * 1.6), m: n.m, s: n.s, f: n.f, deg: n.deg, v: h.slot % ctx.style.grid === 0 ? .66 : .52, off: 0, hit: h.t, tok: h.k }); }
  if (spec.octaves) for (const n of out.slice()) out.push({ ...n, m: n.m - 12, v: n.v * .9, hand: 'L' });
  return out;
}
/** Chords that mark the way the bar is counted. */
export function groupPart(part, ctx, spec, map) {
  const out = []; for (const b of ctx.bars) b.m.groups.forEach((g, i) => { const t = b.at + g, end = b.at + (b.m.groups[i + 1] ?? b.len), C = ctx.at(t), G = C.c.nc ? null : shapeAt(map, C); if (!G) return; const hold = i === 0 || ctx.e < .5; G.notes.forEach((n, j) => out.push({ t, d: Math.min(hold ? end - t : T * .45, C.end - t) * .95, m: n.m, s: n.s, f: n.f, deg: n.deg, v: (i ? .74 : .9) - j * .02, off: j * 3, hit: t, tok: hold ? 'X' : 'S' })); if (ctx.e > .5 && end - t >= T) for (let x = t + T / 2; x < end - 10; x += T / 2) G.notes.slice(0, 2).forEach((n, j) => out.push({ t: x, d: T * .3, m: n.m, s: n.s, f: n.f, deg: n.deg, v: .56, art: 'palm', off: j * 2, hit: x, tok: 's' })); }); return out;
}
export function linePart(part, ctx, spec) {
  const S = strokes(part.cell, ctx.style.grid, ctx.bars).map(h => ({ t: h.t, d: h.unit * .7, a: ACC[h.k], iv: [0, 0, 3, -3, 0, 2, -2][h.slot % 7] })), [lo, hi] = spec.reg, ns = realise({ notes: S }, t => ctx.at(t).c, ctx.key, { lo, hi, start: (lo + hi) >> 1, kind: 'mode', keep: .35 });
  const fing = finger(ns.map(n => ({ m: n.m })), { pos: 5 }) || []; return ns.map((n, i) => ({ t: n.t, d: n.d, m: n.m, s: fing[i]?.s ?? 2, f: fing[i]?.f ?? 5, v: .62 * (n.a + .3), art: 'palm', off: 0, hit: n.t, tok: 'x', deg: n.deg }));
}
/** One struck fifth that is allowed to ring. */
export function landing(c, t, tune) { const base = GTR[0] + tune, r = c.bass ?? c.root; let m = base + mod(r - base); if (m > base + 9) m -= 12; if (m < base) m += 12; const x = { t, d: T * 1.45, s: 0, f: m - base, m, v: .95, off: 0, hit: t, k: 'X', tok: 'X', power: true, land: true }; return [x, { ...x, m: m + 7, s: 1, f: m + 7 - GTR[1] - tune, v: .9, off: 1, k: 'x5' }]; }
/** What the others do in that bar: the bass rings longest, and the drummer keeps the count quietly. */
export function landTogether(w, ns, a, z) {
  const out = ns.filter(n => n.t < a || n.t >= z), here = ns.filter(n => n.t >= a && n.t < z); if (w === 'drums') return [...out, { t: a, lane: 'K', v: .96, d: T }, { t: a, lane: 'C', v: .84, d: T * 6 }, ...Array.from({ length: Math.round((z - a) / T) - 1 }, (_, i) => ({ t: a + (i + 1) * T, lane: 'R', v: .3 + .04 * i, d: T }))];
  if (w === 'bass') return [...out, ...here.slice(0, 1).map(n => ({ ...n, d: T * 1.95, v: .92, art: null }))]; return ns;
}
/** A riff whose length does not divide the bar. The loop is cut where the phrase ends, so everyone lands together. */
export function riffPart(part, ctx) {
  const { unit, cell } = part.cell, st = T / 4, out = [], t0 = ctx.bars[0].at, end = ctx.bars.at(-1).at + ctx.bars.at(-1).len, steps = Math.round((end - t0) / st), tune = ctx.style.tune || 0, sc = ctx.key.scale, tonic = ctx.key;
  for (let i = 0; i < steps; i++) {
    const k = cell[i % unit], cyc = Math.floor(i / unit); if (k === '.' || k === '-') continue; const t = t0 + i * st, C = ctx.at(t); if (C.c.nc) continue; let j = 1; while (i + j < steps && cell[(i + j) % unit] === '.') j++;
    const r = C.c.bass ?? C.c.root, base = GTR[0] + tune; let root = base + mod(r - base); if (root > base + 9) root -= 12; if (root < base) root += 12;
    if (k === 'X') { // the accent walks through the mode while the low string stays put
      const walk = [0, 1, 0, 2, 0, 1, 4, 1][cyc % 8], n = C.c.root === tonic.pc ? sc[walk % sc.length] : cyc % 4 === 3 ? sc.find(x => x.pc === mod(C.c.root + 7)) || null : null, m = n ? base + mod(n.pc - base) : root, mm = m < base ? m + 12 : m; const f = mm - base; out.push({ t, d: st * Math.min(j, 2) * .95, m: mm, s: 0, f, v: .9, off: 0, hit: t, k: 'X', tok: 'X', power: true }); if (sc.some(x => x.pc === mod(mm + 7)) || C.c.pcs.has(mod(mm + 7))) out.push({ t, d: st * Math.min(j, 2) * .95, m: mm + 7, s: 1, f: mm + 7 - GTR[1] - tune, v: .84, off: 1, hit: t, k: 'x5', tok: 'X' });
    } else out.push({ t, d: st * .85, m: root, s: 0, f: root - base, v: .74, art: 'palm', off: 0, hit: t, k: 'p', tok: 'p' });
  }
  return out;
}
export function padPart(part, ctx, map) {
  const out = [], open = new Map(), { bars, at } = ctx, end = bars.at(-1).at + bars.at(-1).len; let G0 = null;
  for (const x of ctx.changes) { if (x.end <= bars[0].at || x.t >= end) continue; const t = Math.max(x.t, bars[0].at), G = map.get(x.t); const ms = new Set((G ? G.notes : []).map(n => n.m)); for (const [m, n] of open) if (!ms.has(m)) { n.d = t - n.t; open.delete(m); } for (const n of G ? G.notes : []) if (!open.has(n.m)) { const o = { t, d: end - t, m: n.m, v: .5 + .22 * ctx.e, deg: n.deg, off: 0, hit: t, tok: 'x' }; open.set(n.m, o); out.push(o); } G0 = G; }
  return out;
}
export function keysPart(part, ctx, spec, map) {
  if (spec.type === 'pad') return padPart(part, ctx, map);
  const out = []; const S = arrivals(strokes(part.cell, ctx.style.grid, ctx.bars), ctx);
  S.forEach((h, i) => {
    let C = ctx.at(h.t); const n = ctx.next(h.t), push = part.push && n && !n.wrap && C.end - h.t <= h.unit * 1.01; if (push) C = n; if (C.c.nc) return; let G = shapeAt(map, C); if (!G) return; if (spec.free) G = turned(G, S, i, C); const short = h.k === 'S' || h.k === 's', nx = S[i + 1]?.t ?? ctx.bars.at(-1).at + ctx.bars.at(-1).len, trip = spec.type === 'triplets';
    let d = short ? T * .3 : trip ? h.unit * .96 : Math.min(Math.max(h.d, h.unit), C.end - h.t + (push ? C.end - C.t0 : 0)); if (!short && !trip && h.d <= h.unit) d = Math.min(nx - h.t, C.end - h.t + (push ? C.end - C.t0 : 0), T * 2);
    const v = (ACC[h.k] ?? .7) * (.62 + .3 * ctx.e); G.notes.forEach((x, j) => out.push({ t: h.t, d, m: x.m, deg: x.deg, v: v * (j === G.notes.length - 1 ? 1 : .86), off: j * 2.5, hit: h.t, tok: h.k, hand: 'R', push: push || undefined }));
    if (G.left?.length && (h.k === 'X' || h.k === 'x' && h.d > T)) G.left.forEach((x, j) => out.push({ t: h.t, d: Math.max(d, T * .8), m: x.m, deg: x.deg, v: v * .84, off: j * 2, hit: h.t, tok: h.k, hand: 'L' }));
  });
  if (spec.type === 'triplets' || spec.lh) for (const b of ctx.bars) for (const x of b.m.comp ? [0] : b.m.pulses.filter((_, i) => i % 2 === 0)) { const C = ctx.at(b.at + x); if (C.c.nc) continue; let m = 36 + mod(low(C.c) - 36); if (m > 45) m -= 12; out.push({ t: b.at + x, d: Math.min(b.len, C.end - b.at - x) * .96, m: m + 12, v: .46, off: 0, hit: b.at + x, tok: 'L', hand: 'L', deg: '1' }); }
  return out;
}

// ─── A single line, as a guitarist would finger it ──────────────────────────
export function sing(ns, { bank = 'gtr', tune = 0, pal = 'blues', touch = 'line', ctx = null, soft = 1, pos = 5, r = null, plain = false, hi = 22 } = {}) {
  const byOf = n => n.by || (n.g && ctx?.key && !ctx.key.scale.some(x => x.pc === mod(n.m - 2)) && ctx.key.scale.some(x => x.pc === mod(n.m - 1)) ? 1 : 2);
  const N = ns.map((n, i) => { const p = ns[i - 1], up = p ? n.m - p.m : 0, near = p && n.t - (p.t + p.d) < T * .3; const bend = n.g != null ? !plain && /[ubr]/.test(n.g) && n.m >= 62 : !plain && !n.grace && touch === 'line' && bank === 'gtr' && pal !== 'none' && n.d >= T * .62 && (up === 2 || up === 1 || (up >= 3 && n.d >= T * 1.4)) && n.m >= 62; return { ...n, bend, near }; });
  const F = bank === 'gtr' ? finger(N.map(n => ({ m: n.bend ? n.m - byOf(n) : n.m, bend: n.bend })), { tune, pos, prefer: 7, hi }) || finger(N.map(n => ({ m: n.m })), { tune, pos, hi }) || [] : [];
  const out = N.map((n, i) => { const p = N[i - 1], f = F[i], o = { t: n.t, d: n.d, m: n.m, v: Math.min(1, (n.a ?? .74) * soft), s: f?.s, f: f?.f, deg: n.deg, off: n.off || 0, tok: 'lead', ...(n.placed ? { placed: 1 } : {}) }; const by = byOf(n), useBend = n.bend && f && GTR[f.s] + tune + f.f === n.m - by;
    if (useBend) { o.fret = n.m - by; const c = by * 100, ms = n.d / T * 60000 / (ctx?.bpm || 110), slow = n.quick ? Math.min(90, ms * .5) : Math.min(190, n.d / T * 120 + 60); o.bend = n.g === 'b' ? [[0, 0], [40, 0], [40 + slow, c], [Math.max(80 + slow, ms * .62), c], [Math.max(200 + slow, ms * .62 + 150), 0]] : n.g === 'r' ? [[0, c], [Math.max(90, ms * .5), c], [Math.max(230, ms * .5 + 140), 0]] : [[0, 0], [n.quick ? 12 : 40, 0], [(n.quick ? 12 : 40) + slow, c]]; } else if (bank === 'gtr' && p && f && F[i - 1]?.s === f.s && n.near && Math.abs(n.m - p.m) <= 4 && n.m !== p.m && n.t % T !== 0 && n.t - p.t <= T * .7 && !p.bend) { o.leg = true; o.v *= .86; }
    if ((n.leg || n.grace && F[i - 1]?.s === f?.s) && !useBend) o.leg = true; if (n.dbl) o.dbl = 1; if (n.oct) o.oct = 1;
    if (n.g != null ? n.vib && n.d >= T * .8 : n.d >= T * .9) o.vib = [n.vib > 34 ? 5.6 : 5.1, n.vib || (bank === 'gtr' ? 26 : 18), Math.min(420, 160 + n.d / T * 90), bank === 'gtr' ? 1 : 0]; return o; });
  for (const n of out.slice()) if (n.oct && n.s != null) { const s = n.s - 2, f = n.m - 12 - (GTR[s] + tune); if (s >= 0 && f >= 0 && f <= 17 && Math.abs(f - n.f) <= 4) out.push({ ...n, m: n.m - 12, s, f, fret: undefined, v: n.v * .9, off: -3, bend: null, vib: null, leg: false, under: true }); }
  if ((touch === 'double' || ns.some(n => n.dbl)) && ctx) for (const n of out.slice()) { if (touch !== 'double' && !n.dbl) continue; if (touch === 'double' && n.d < T * .3 && n.t % T) continue; const c = ctx.at(n.t).c; if (c.nc) continue; let h = null; for (const k of [3, 4, 5, 8, 9]) { const q = c.tones.find(x => x.pc === mod(n.m - k)); if (q) { h = { m: n.m - k, deg: q.deg }; break; } } if (!h) continue; if (n.s != null) { const s = n.s - 1; if (s < 0) continue; const f = h.m - (GTR[s] + tune); if (f < 0 || f > 17 || Math.abs(f - n.f) > (n.bend ? 2 : 4)) continue; out.push({ ...n, ...h, s, f, fret: undefined, v: n.v * .82, off: -4, bend: null, vib: n.bend ? null : n.vib, leg: false, under: true }); } else out.push({ ...n, ...h, fret: undefined, bend: null, v: n.v * .8, under: true }); }
  return out;
}
/** Power chords and a bass never say major or minor. One guitar holds the note that does, low and quiet, and moves as little as it can. */
export function holdLine(sec, ctx, { own = [], lo = 55, hi = 69, last = null } = {}) {
  const out = []; for (const C of ctx.changes) {
    if (C.sec !== sec || C.c.nc) continue; const c = C.c, third = c.third ? tone(c, c.third)?.pc : scaleFor(c, ctx.key).find(s => [3, 4].includes(mod(s.pc - c.root)))?.pc, held = pc => c.pcs.has(pc) || pc === third, bar = ctx.at(C.t) && ctx.bars?.[0]?.len || 4 * T, two = bar * 2;
    for (let t = C.t; t < C.end - T / 2; t += two) {
      const z = Math.min(C.end, t + two), L = []; for (let m = lo; m <= hi; m++) { const pc = mod(m); let v = own.includes(pc) && held(pc) ? 0 : pc === third ? .15 : c.sev && pc === tone(c, c.sev).pc ? .45 : c.pcs.has(pc) ? .85 : null; if (v == null) continue; if (last != null) v += Math.abs(m - last) * .09 + (m === last ? t > C.t ? .5 : .12 : 0); L.push([v, m]); }
      if (!L.length) continue; const m = L.sort((a, b) => a[0] - b[0])[0][1]; out.push({ t, d: z - t - T * .1, m, a: .62, deg: null }); last = m;
    }
  }
  return out;
}
/** A second guitar a third or fourth above, always inside the harmony of the moment. */
export function twin(ns, ctx, up = 1) {
  return ns.filter(n => !n.under).map(n => { const c = ctx.at(n.t).c, sc = scaleFor(c, ctx.key).map(x => x.pc), pal = palette(c, ctx.key, 'mode'); let best = null; for (const k of [3, 4, 5]) { const pc = mod(n.m + up * k); if (!sc.includes(pc)) continue; const v = (pal.get(pc).rub || 0) * (n.d > T * .6 ? 1 : .3) + pal.get(pc).w * (n.d > T * .6 ? 1 : .4) + (k === 5 ? .5 : 0); if (!best || v < best.v) best = { v, m: n.m + up * k }; } return { ...n, m: best ? best.m : n.m + 12, deg: null, bend: null, twin: true }; });
}
export { guides };
