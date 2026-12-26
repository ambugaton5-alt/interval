// What hands can hold, and how they get from one shape to the next.
import { mod, guides, degOf } from './theory.mjs';
export const GTR = [40, 45, 50, 55, 59, 64];
/** A guitar tuned down is tuned down as a whole, so shapes stay where the hand knows them. */
export const strings = (tune = 0) => GTR.map(m => m + tune);

/** Fingers a shape needs, letting the first finger lie flat across its lowest fret. */
export function fingers(notes) {
  const fr = notes.filter(n => n.f > 0).map(n => n.f); if (!fr.length) return 0;
  const lo = Math.min(...fr), above = fr.filter(f => f > lo).length, at = fr.length - above;
  // A flat finger would stop any open string lying between the strings it covers.
  const S = notes.filter(n => n.f === lo).map(n => n.s), trapped = notes.some(n => n.f === 0 && n.s > Math.min(...S) && n.s < Math.max(...S));
  return above + (at > 1 && trapped ? at : 1);
}
export const playable = (notes, span = 4) => { const fr = notes.filter(n => n.f > 0).map(n => n.f); return new Set(notes.map(n => n.s)).size === notes.length && (!fr.length || Math.max(...fr) - Math.min(...fr) <= (Math.min(...fr) > 9 ? span + 1 : span)) && fingers(notes) <= 4; };

const memo = new Map();
export const GRIP = {
  stab: { sets: [[3, 4, 5], [2, 3, 4]], lo: 4, hi: 13, span: 3 },
  shell: { sets: [[2, 3, 4], [1, 2, 3], [2, 3, 4, 5]], lo: 3, hi: 12, span: 3, rootless: true },
  comp: { sets: [[1, 2, 3, 4], [2, 3, 4], [0, 2, 3, 4], [1, 2, 3]], lo: 2, hi: 11, span: 3, rootless: true }, // where jazz players put a chord when there is a piano: on the low and middle strings
  triad: { sets: [[2, 3, 4], [3, 4, 5], [1, 2, 3]], lo: 2, hi: 12, span: 3 },
  barre: { sets: [[0, 1, 2, 3, 4, 5], [1, 2, 3, 4, 5], [0, 1, 2, 3, 4], [1, 2, 3, 4]], lo: 1, hi: 10, span: 3, bassRoot: true },
  open: { sets: [[0, 1, 2, 3, 4, 5], [1, 2, 3, 4, 5], [2, 3, 4, 5]], lo: 0, hi: 4, span: 3, bassRoot: true, open: true },
  ring: { sets: [[0, 1, 2, 3, 4, 5], [1, 2, 3, 4, 5], [2, 3, 4, 5], [1, 2, 3, 4], [2, 3, 4]], lo: 0, hi: 4, span: 3, bassRoot: true, open: true }, // the open chords again, with the thin string left out when the note that matters is on the one below it
  power: { sets: [[0, 1], [1, 2], [0, 1, 2], [1, 2, 3]], lo: 0, hi: 10, span: 3, bassRoot: true, open: true, power: true },
  double: { sets: [[3, 4], [4, 5], [2, 3]], lo: 3, hi: 14, span: 3, two: true },
};
export function grips(c, kind = 'triad', { tune = 0, shade = [] } = {}) {
  const key = c.sym + kind + tune + shade; if (memo.has(key)) return memo.get(key);
  const G = GRIP[kind], open = strings(tune), out = [], power = G.power || c.kind === 'power', want = power ? ['1', '5'] : c.req.length ? c.req : ['3'];
  const tones = power ? c.tones.filter(t => t.deg === '1' || t.deg === '5' || t.deg === c.fifth) : [...c.tones, ...shade.filter(s => !c.pcs.has(s.pc))];
  for (const set of G.sets) for (let p = G.open ? 0 : G.lo; p <= G.hi; p++) {
    const opts = set.map(s => { const r = []; for (let f = p; f <= p + G.span; f++) { const pc = mod(open[s] + f), t = tones.find(x => x.pc === pc); if (t) r.push({ s, f, m: open[s] + f, deg: t.deg }); } if (G.open && p > 0) { const t = tones.find(x => x.pc === mod(open[s])); if (t) r.push({ s, f: 0, m: open[s], deg: t.deg }); } return r; });
    if (opts.some(o => !o.length)) continue;
    const rec = (i, acc) => {
      if (i === opts.length) {
        const fr = acc.filter(n => n.f).map(n => n.f), lo = fr.length ? Math.min(...fr) : 0; if (p > 0 && lo !== p) return; if (!playable(acc, G.span + 1)) return;
        const degs = acc.map(n => n.deg), have = new Set(degs); let v = 0; const miss = want.filter(d => !have.has(d));
        const slack = G.two ? 1 : Math.max(0, want.length - set.length); if (miss.filter(d => guides(c).includes(d)).length > (G.two ? 1 : slack) || miss.length > slack + (G.two ? 9 : 0)) return;
        v += miss.length * 1.5; const ms = acc.map(n => n.m); for (let k = 1; k < ms.length; k++) { if (ms[k] <= ms[k - 1]) return; if (ms[k] - ms[k - 1] < 3 && ms[k] < 52) v += 2; if (ms[k] - ms[k - 1] > 9) v += 1; }
        if (power && mod(ms[0]) !== c.root) return;
        if (G.bassRoot && ms.length > 3) { for (const n of acc) if (n.deg === c.third && n.m < 53) v += 2.6; if (acc.length > 4 && ms.at(-1) - ms[0] < 17) v += .5; }
        if (G.bassRoot) { const b = c.bass ?? c.root; if (mod(ms[0]) !== mod(b)) v += c.bass != null ? 1.2 : 3; }
        const dup = degs.length - have.size; v += dup * (degs.length > 4 ? .15 : .9); if (have.has(c.third) && degs.filter(d => d === c.third).length > 1 && c.sev) v += 1;
        if (!G.bassRoot && ms.length <= 4 && c.bass != null && mod(ms[0]) === c.root) v += .3;
        if (G.rootless && have.has('1') && (c.sev || c.six)) v += .7;
        if (power && acc.length === 3 && !(ms[2] - ms[0] === 12)) return; if (power && !have.has('5')) return;
        out.push({ notes: acc.slice(), v: v + Math.abs(p - (G.open ? 1 : 6)) * .07 + (acc.length < set.length ? 1 : 0), p: lo, top: ms.at(-1), bot: ms[0] }); return;
      }
      for (const o of opts[i]) rec(i + 1, [...acc, o]);
    };
    rec(0, []);
  }
  const seen = new Set(), res = out.sort((a, b) => a.v - b.v).filter(g => { const k = g.notes.map(n => n.s + ':' + n.f).join(); if (seen.has(k)) return false; seen.add(k); return true; }).slice(0, 40);
  memo.set(key, res); return res;
}

/** Keyboard shapes: a right hand of three or four notes, a left hand that stays out of the bass. */
export function hands(c, { lo = 55, hi = 79, n = 3, left = 'none', shade = [] } = {}) {
  const key = 'k' + c.sym + lo + hi + n + left + shade.map(s => s.deg); if (memo.has(key)) return memo.get(key);
  const out = [], pool = [...c.tones, ...shade.filter(s => !c.pcs.has(s.pc))], pit = []; for (let m = lo; m <= hi; m++) { const t = pool.find(x => x.pc === mod(m)); if (t) pit.push({ m, deg: t.deg }); }
  const want = c.req.length ? c.req : ['3'];
  const rec = (i, acc) => {
    if (acc.length === n) {
      const span = acc.at(-1).m - acc[0].m; if (span > 12) return; const have = new Set(acc.map(x => x.deg)); let v = 0;
      const leftHas = left === 'shell' ? guides(c) : []; const miss = want.filter(d => !have.has(d) && !leftHas.includes(d)); v += miss.length * 1.6; v += (acc.length - have.size) * (span === 12 ? .7 : 2.2);
      for (let k = 1; k < acc.length; k++) { const g = acc[k].m - acc[k - 1].m; if (g === 1) v += k === acc.length - 1 ? 2.2 : .5; if (g <= 2 && acc[k].m < 57) v += 1; }
      if (have.has('1') && c.tones.length > 3) v += .35; if (have.has('5') && c.tones.length > 4) v += .3;
      out.push({ notes: acc.slice(), v, top: acc.at(-1).m, bot: acc[0].m }); return;
    }
    for (let k = i; k < pit.length; k++) rec(k + 1, [...acc, pit[k]]);
  };
  rec(0, []); let res = out.sort((a, b) => a.v - b.v).slice(0, 48);
  if (left !== 'none') res = res.map(g => ({ ...g, left: leftHand(c, left, g.bot) }));
  memo.set(key, res); return res;
}
function leftHand(c, kind, under) {
  const r = c.bass ?? c.root, at = (pc, lo) => { let m = lo; while (mod(m) !== mod(pc)) m++; return m; };
  if (kind === 'shell') { const g = guides(c).map(d => c.tones.find(t => t.deg === d)).filter(Boolean).map(t => ({ m: at(t.pc, 50), deg: t.deg })).filter(x => x.m < under - 1).sort((a, b) => a.m - b.m); return g; }
  if (kind === 'root') return [{ m: at(r, 36), deg: '1' }];
  if (kind === 'octave') { const m = at(r, 31); return [{ m, deg: '1' }, { m: m + 12, deg: '1' }]; }
  if (kind === 'tenth') { const m = at(r, 38), t = c.tones.find(x => x.deg === c.fifth); return t && m + 7 < under ? [{ m, deg: '1' }, { m: m + mod(t.pc - mod(m)), deg: c.fifth }] : [{ m, deg: '1' }]; }
  return [];
}

/** Choose one shape per chord so the whole passage moves well, not only each pair. */
export function connect(lists, { from = null, target = null, top = .55, move = .34, hold = null, seed = null, loop = false, jitter = 0, still = 0, extra = null } = {}) {
  if (!lists.length) return []; const cost = (a, b) => {
    if (!a) return 0; let v = 0; const A = a.notes.map(n => n.m), B = b.notes.map(n => n.m); if (A.join() === B.join()) return hold ?? still * .6;
    for (const x of B) v += Math.min(6, Math.min(...A.map(y => Math.abs(x - y)))) * move; for (const x of A) v += Math.min(6, Math.min(...B.map(y => Math.abs(x - y)))) * move * .5;
    const d = Math.abs(a.top - b.top); if (!d) v += still; v += d > 2 ? (d - 2) * top : 0; if (a.p != null) v += Math.max(0, Math.abs(a.p - b.p) - 2) * .45;
    const P = B[0] - A[0], Q = b.top - a.top; if (P && P === Q && mod(b.top - B[0]) === mod(a.top - A[0]) && [0, 7].includes(mod(b.top - B[0]))) v += .8; // parallel outer fifths or octaves
    return v;
  };
  const own = (g, i) => g.v + (target ? Math.abs(g.top - (typeof target === 'function' ? target(i) : target)) * .16 : 0) + (jitter && seed ? seed() * jitter : 0) + (extra ? extra(g, i) : 0);
  let best = lists[0].map(g => ({ g, v: own(g, 0) + (from ? cost(from, g) : 0), prev: null }));
  for (let i = 1; i < lists.length; i++) best = lists[i].map(g => { let b = null; for (const p of best) { const v = p.v + cost(p.g, g); if (!b || v < b.v) b = { v, prev: p }; } return { g, v: b.v + own(g, i), prev: b.prev }; });
  if (loop) best.forEach(b => { let r = b; while (r.prev) r = r.prev; b.v += cost(b.g, r.g) * .7; });
  let e = best.reduce((a, b) => b.v < a.v ? b : a); const out = []; while (e) { out.unshift(e.g); e = e.prev; } return out;
}

/** Fingering for a single line: string, fret and hand position, moving the hand as little as the line allows. */
export function finger(ms, { tune = 0, lo = 0, hi = 19, pos = 5, prefer = null } = {}) {
  const open = strings(tune); let best = [{ s: null, p: pos, v: 0, prev: null }];
  for (const n of ms) {
    const next = []; for (let s = 0; s < 6; s++) { const f = n.m - open[s]; if (f < lo || f > hi || (n.bend && (f < 3 || s < 2))) continue; const span = f === 0 ? [null] : [f, f - 1, f - 2, f - 3]; for (const q of span) { if (q != null && q < 1) continue; let b = null; for (const p of best) { const pp = q ?? p.p, v = p.v + Math.abs(pp - p.p) * .8 + (p.s == null ? 0 : Math.abs(s - p.s) * .22) + (f === 0 ? .5 : 0) + (n.bend ? (s === 2 ? .5 : 0) + (q === f ? 1.2 : 0) : 0) + (prefer != null ? Math.abs(f - prefer) * .05 : 0) + (p.s === s && n.leg === false ? .1 : 0); if (!b || v < b.v) b = { v, prev: p, p: pp }; } next.push({ s, f, p: b.p, v: b.v, prev: b.prev }); } }
    if (!next.length) return null; best = next.sort((a, b) => a.v - b.v).slice(0, 24);
  }
  let e = best[0]; const out = []; while (e.s != null) { out.unshift({ s: e.s, f: e.f, p: e.p }); e = e.prev; } return out;
}
export { degOf };
