// Guitar tunes that belong to their genre: say a short figure, then answer it with the same shape and a different ending.
// The shapes are the moves most shared between players of each genre, counted over many songs (dev/ensemble/mine-leads.mjs).
// Numbers are steps along the notes under the hand, not frets. No tune is stored here.
import { T, mod } from './theory.mjs'; import { cell, realise, face } from './idea.mjs';
/** Which guitarist a style calls for. Styles left out keep the general tune writer and the soloist who learned from horns. */
export const GUITARIST = { shuffle: 'blues', slowblues: 'blues', stoner: 'blues', rock: 'rock', punk: 'alt', grunge: 'alt', indie: 'alt', gallop: 'metal', metal: 'metal', doom: 'metal', lowriff: 'prog', djent: 'prog', funk: 'funk', soul68: 'soul', motown: 'soul', gospel: 'soul', neosoul: 'neo', lofi: 'neo' };
const S = s => s.split(' ').map(x => { const [k, w] = x.split(':'); return [k.split(',').map(Number), +w]; });
const SHAPES = {
  blues: { 2: S('0,-1:6 0,1:4.5 0,-2:2 0,2:1.4 0,3:.8 0,0:2'), 3: S('0,-1,-2:8 0,-1,0:6 0,1,3:4 0,-1,-3:3 0,1,0:3 0,1,2:2 0,-2,-3:1.6'), 4: S('0,-1,-2,-1:2 0,1,0,-2:1.8 0,-1,0,-1:1 0,-1,-2,-3:1 0,1,0,1:1 0,1,2,1:1') },
  rock: { 2: S('0,-1:15 0,1:12 0,-2:5 0,2:4 0,-3:1.6 0,3:1.4 0,0:4'), 3: S('0,-1,-2:25 0,1,0:12 0,-1,0:10 0,-1,-3:7 0,1,2:6 0,2,0:5 0,-2,-3:4 0,0,1:3 0,0,0:3'), 4: S('0,-1,-2,-3:9 0,1,0,-1:7 0,-1,0,-1:6 0,-1,-2,-1:5 0,1,2,2:5 0,1,2,3:4 0,1,0,-2:4 0,0,1,0:3') },
  metal: { 2: S('0,1:4 0,-1:3.5 0,-2:2 0,2:1.5 0,-3:.7'), 3: S('0,-1,-2:16 0,-2,-3:4 0,-1,0:3 0,-1,-3:3 0,1,2:3 0,1,0:2'), 4: S('0,-1,-2,-1:5 0,-1,-2,-3:4 0,-1,-3,-1:3 0,1,0,1:2 0,1,0,-1:2 0,1,2,1:2 0,-2,0,-2:1.5 0,1,2,3:2') },
  prog: { 2: S('0,1:3.6 0,-1:2.6 0,2:1.4 0,-2:1.2 0,-4:.6 0,3:.6'), 3: S('0,-1,-2:8 0,1,2:5 0,1,0:2 0,4,3:2'), 4: S('0,-1,-2,-1:4 0,-1,-3,-1:3 0,-2,-4,-2:3 0,1,2,3:2 0,1,0,-1:2 0,-2,-1,-2:1') },
  alt: { 2: S('0,0:4 0,-1:3 0,1:2.4 0,-3:1 0,-2:1 0,3:1'), 3: S('0,1,2:5 0,1,0:4 0,-1,-3:3 0,0,-1:4'), 4: S('0,0,0,-1:5 0,0,1,1:4 0,-1,-2,-3:4 0,-1,0,1:3 0,-1,0,-1:2') },
  funk: { 2: S('0,1:5 0,-1:4 0,0:3 0,2:1.2 0,-2:1.2'), 3: S('0,-1,-2:7 0,1,2:4 0,-1,0:4 0,-2,-3:2 0,1,0:2'), 4: S('0,-1,0,-1:3 0,-2,0,1:3 0,1,0,-1:2') },
  soul: { 2: S('0,1:5 0,-1:4.6 0,-2:2 0,2:2 0,0:1'), 3: S('0,-1,-2:7 0,-1,0:4 0,1,0:4 0,1,2:4 0,-1,-3:2.5 0,2,3:1.5'), 4: S('0,1,2,3:2 0,1,-1,0:1.6 0,-1,0,-1:1.3 0,1,0,1:1.3 0,-1,-2,-1:1.2') },
};
SHAPES.neo = SHAPES.soul;
/** Rhythms a lead part of this kind uses, beside the style's own. Two bars, sixteenths unless the style counts in threes. */
const MORE = {
  rock: ['x-x-X-x-..x-X---X-------........', '..x-X---x-x-X---..x-X-x-X-------', 'x-x-x-X-----x-x-x-x-x-X---------'],
  metal: ['x-xxx-x-X---x-x-x-xxx-x-X-------', 'X---x-x-x-x-X---x-x-x-x-X-------'],
  prog: ['X---..x-x-x-X---X-----x-X-------', 'X-----x-X---x-x-X---------------'],
  alt: ['x-x-x-x-X-----x-x-x-x-x-X-------', 'x-x-X---x-x-X---x-x-X-----------'],
  neo: ['..xxX---..x.X------x..xxX-------'],
};
const BEND = { blues: .75, rock: .6, alt: .15, funk: .2, soul: .3, neo: .1, metal: 0, prog: .25 };
export function writeTune({ way, cells, unit, at, key, rng, lo, hi, land, grid = 4, n = 140 }) {
  const minor = key.scale.some(x => mod(x.pc - key.pc) === 3), L0 = cell(cells[0], unit).len, list = [...cells, ...(grid === 4 ? (MORE[way] || []).filter(c => cell(c, unit).len === L0) : [])], all = [];
  for (let q = 0; q < n; q++) {
    // Rock and blues over a major key may sit in either pentatonic. One tune keeps to one.
    const pal = ['rock', 'blues', 'alt'].includes(way) ? (minor || key.mode !== 'major' && rng.chance(way === 'blues' ? .55 : .6) ? 'minpent' : 'majpent') : 'mode', c = cell(rng.pick(list), unit), N = c.notes, base = pal === 'minpent' ? [0, 3, 5, 7, 10].map(x => mod(x + key.pc)) : pal === 'majpent' ? [0, 2, 4, 7, 9].map(x => mod(x + key.pc)) : key.scale.map(x => x.pc), H = []; for (let m = lo - 5; m <= hi + 5; m++) if (base.includes(mod(m))) H.push(m);
    const draw = n => { const X = SHAPES[way][Math.min(4, n)], o = rng.pick(X.map(x => x[0]), X.map(x => x[1])).slice(); while (o.length < n) o.push(o.at(-1) + rng.pick([-1, 1])); return o; };
    const G = []; N.forEach((x, i) => { const p = N[i - 1]; if (!p || x.t - p.t > unit * 3.5 || G.at(-1).length >= 4 && N.length - i > 1) G.push([i]); else G.at(-1).push(i); });
    let i0 = H.findIndex(m => m >= (lo + hi) / 2 - 3) + Math.floor(rng.range(-1, 4)); const steps = [], figs = []; let at0 = i0;
    G.forEach((g, k) => { const like = figs.find(f => f.st.length === g.length), sh = g.length < 2 ? [0] : like && rng.chance(.72) ? like.st.slice() : draw(g.length); let from = like ? like.from + rng.pick([0, 0, -1, 1, 2]) : at0 + (k ? rng.pick([-2, -1, 1, 2]) : 0); if (like && k === G.length - 1 && from === like.from) sh[sh.length - 1] += rng.pick([-1, 1, -2]); figs.push({ st: sh, from }); g.forEach((i, j) => { steps[i] = from + sh[j]; }); at0 = from + sh.at(-1); });
    const want = steps.map(i => H[Math.max(0, Math.min(H.length - 1, i))]); if (['alt', 'rock'].includes(way) && rng.chance(.7)) { const U = new Map(); N.forEach((x, k) => { const h = at(x.t); if (h.third) (U.get(h) || U.set(h, []).get(h)).push(k); }); for (const [h, ks] of U) { const p = h.tones.find(y => y.deg === h.third).pc; if (ks.some(k => mod(want[k]) === p)) continue; const k = ks.reduce((a, b) => N[b].d > N[a].d ? b : a), q = [0, 1, -1, 2, -2, 3, -3, 4, -4].find(z => mod(want[k] + z) === p); if (q != null) want[k] += q; } }
    const idea = { notes: N.map((x, k) => ({ ...x, iv: k ? want[k] - want[k - 1] : 0 })), len: c.len }, r = realise(idea, at, key, { lo, hi, start: want[0], kind: pal, land, keep: .8 }), ms = r.map(x => x.m), set = new Set(base);
    // Where the guitars play power chords, the tune is what says major or minor.
    const told = new Map(); r.forEach(x => { for (const t of [x.t, x.t + x.d - 1]) { const h = at(t), k = h.tones?.find(y => y.deg === h.third); if (k) told.set(h, told.get(h) || mod(x.m) === k.pc); } });
    let v = face(r, at); if (told.size) v += (way === 'alt' || way === 'rock' ? 2.6 : .5) * [...told.values()].filter(Boolean).length / told.size; const own = ms.filter(m => set.has(mod(m))).length / ms.length; v += (own - .8) * 5; v -= ms.reduce((a, m, k) => a + Math.abs(m - want[k]), 0) / ms.length * .3; if (way === 'metal' && minor) v += ms.some(m => mod(m - key.pc) === 8 || mod(m - key.pc) === 1) ? .5 : 0; if (way === 'alt') v += .4 * Math.min(3, ms.slice(1).filter((m, k) => m === ms[k]).length); v -= Math.max(0, 5 - ms.length) * .6; if (figs.length > 1 && figs[0].st.join() === figs.at(-1).st.join()) v += .5;
    r.forEach((x, k) => { const low = [2, 1].find(d => set.has(mod(x.m - d))); if (x.d >= T * .7 && x.a > .8 && x.m >= 62 && low && rng.chance(BEND[way])) { x.g = 'u'; x.by = low; } else x.g = ''; }); all.push({ v: v + rng() * .5, r, pal, len: c.len });
  }
  all.sort((a, b) => b.v - a.v); const w = all[0]; return { id: 'idea', len: w.len, pal: w.pal, shape: way, score: +w.v.toFixed(2), first: w.r[0].m, made: w.r, tried: n, notes: w.r.map((x, i) => ({ t: x.t, d: x.d, a: x.a, iv: i ? x.m - w.r[i - 1].m : 0, g: x.g })), runners: all.slice(1, 4).map(a => ({ v: +a.v.toFixed(2), ms: a.r.map(x => x.m) })) };
}
