// A made-up guitarist for long tests. It has a small vocabulary it comes back to,
// uneven time, breaths, held notes, muted strums, false starts and bad moments.
// It never hears the band, so it cannot flatter it. Simulated input, not a person.
import { T, rng, scaleFor, mod } from '../src/ensemble/theory.mjs'; import { realise } from '../src/ensemble/idea.mjs'; import { player } from './live.mjs';
const RH = { 3: [[0, 1, 2], [0, .667, 1], [0, .667, 1, 2], [.667, 1, 1.667, 2, 3], [0, 1, 1.667, 2], [0, .333, .667, 1, 2]], 4: [[0, 1, 2], [0, .5, 1], [0, .5, .75, 1.5], [.5, 1, 1.5, 2, 3], [0, .75, 1.5, 2], [0, .25, .5, 1, 1.5, 2.5]] };
export function wander(score, { seed = 1, bars = 32, from = 2, lazy = .25, mishaps = true, lo = 52, hi = 79, habit = .6, twist = 0 } = {}) {
  const r = rng('person', seed), key = score.chart.key, g = score.styleObj.grid === 3 || score.chart.m.comp ? 3 : 4, bpm = score.bpm, notes = [], what = [], tl = score.tl, own = [], pal = score.styleObj.palette;
  const lick = () => { const on = r.pick(RH[g]); return { on, iv: on.map((_, i) => i ? r.pick([-5, -3, -2, -2, 2, 2, 3, 3, 5]) : 0), len: on.map(() => .3 + r() * .5), last: r.pick([.8, 1.2, 2]) }; }; for (let i = 0; i < 4; i++) own.push(lick());
  let b = from; while (b < Math.min(bars, tl.bars.length) - 2) {
    const B = tl.bars[b], at = B.at / T, q = r(); if (q < lazy) { what.push({ bar: b, what: 'rest' }); b += r.pick([1, 2, 2, 3]); continue; }
    if (mishaps && q < lazy + .05) { notes.push([at + r() * 2, null, .1, .3 + r() * .4, { muted: true }]); what.push({ bar: b, what: 'muted strum' }); b += 1; continue; }
    if (mishaps && q < lazy + .09) { notes.push([at + r() * 3, null, .03, .2 + r() * .15, { unsure: true }]); what.push({ bar: b, what: 'false start' }); b += 1; continue; }
    let L = r.chance(habit) ? r.pick(own) : lick(); const mine = own.indexOf(L), turned = mine >= 0 && twist > 0 && r.chance(twist); if (turned) { const on = L.on.slice(); if (r.chance(.5)) on.pop(); else on[on.length - 1] += r.pick([.5, 1, 1.5]); L = { ...L, on, iv: L.iv.slice(0, on.length), len: L.len.slice(0, on.length) }; } // a new ending on an old idea
    const shift = r.chance(.2) ? r.pick([-1, 1]) * (g === 3 ? .333 : .5) : 0, ns = L.on.map((x, i) => ({ t: Math.max(0, B.at + (x + (i ? shift : 0)) * T), d: (i === L.on.length - 1 ? L.last : L.len[i]) * T, a: .62 + r() * .25, iv: L.iv[i] })), loud = .85 + r() * .3;
    const P = realise({ notes: ns }, t => tl.at(Math.min(t, tl.len - 1)).c, key, { lo, hi, start: 60 + r() * 12, kind: pal, keep: .55 }), rush = (r() - .5) * .03;
    P.forEach((n, i) => { const nx = P[i + 1]; notes.push([n.t / T + rush + (r() - .5) * .035, n.m, Math.min(n.d, nx ? (nx.t - n.t) * (.7 + r() * .28) : n.d) / T, Math.min(1, n.a * loud), { c: .7 + r() * .28 }]); }); what.push({ bar: b, what: mine >= 0 ? 'own lick ' + mine + (turned ? ', new ending' : '') : 'new', n: P.length, last: P.at(-1).t, long: P.at(-1).d });
    b += Math.ceil((P.at(-1).t + P.at(-1).d - B.at) / B.len) + r.pick([0, 1, 1, 2]);
  }
  notes.sort((a, b) => a[0] - b[0]); for (let i = 1; i < notes.length; i++) if (notes[i][0] - notes[i - 1][0] < .1) notes[i][0] = notes[i - 1][0] + .1; for (const n of notes) n[2] = Math.max(.05, n[2]); // one hand, and no note ends before it starts
  return { take: player(notes, { bpm }), what, notes };
}
