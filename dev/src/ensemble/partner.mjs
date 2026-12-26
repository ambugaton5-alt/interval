// The musician who listens. It weighs several true answers, including saying
// nothing, and can explain why the one it chose belongs to this call.
import { T, mod, guides, rng } from './theory.mjs';
import { abstract, realise, move, likeness, kin, cell } from './idea.mjs';
import { sing, strip } from './players.mjs'; import { answers } from './leads/reply.mjs';

const mean = (L, f) => L.length ? L.reduce((s, x) => s + f(x), 0) / L.length : 0, clamp = (x, a, b) => Math.max(a, Math.min(b, x));

/** One time through an idea: when each note came, which way it went, and how long the last one rang. */
const way = N => ({ on: N.map(n => n.t - N[0].t), m: N.map(n => n.m), last: N.at(-1).d });

/** Ideas that were really played, a dozen at most. */
export class Memory {
  constructor(max = 12) { this.max = max; this.items = []; this.n = 0; }
  add(notes, who, bar) {
    if (notes.length < 2) return null; const near = this.items.filter(i => i.who === who).map(i => ({ i, k: kin(i.notes, notes) })).filter(x => x.k > .8).sort((a, b) => b.k - a.k)[0]?.i;
    if (near) { near.times++; near.bar = bar; near.last = this.n++; near.runs.push(way(notes)); if (near.runs.length > 8) near.runs.shift(); return near; }
    const iv = notes.slice(1).map((n, i) => n.m - notes[i].m), dur = notes.map(n => n.d), it = { id: 'm' + this.n, who, bar, first: bar, notes: notes.map(n => ({ t: n.t, d: n.d, m: n.m, v: n.v })), idea: abstract(notes, { id: 'm' + this.n }), times: 1, used: 0, last: this.n++, runs: [way(notes)], face: clamp(.3 + (new Set(iv.map(Math.sign)).size > 1 ? .2 : 0) + (iv.some(x => Math.abs(x) >= 3) ? .2 : 0) + (Math.max(...dur) > 1.9 * Math.min(...dur) ? .2 : 0) + (notes.length >= 3 && notes.length <= 7 ? .15 : 0), 0, 1) };
    this.items.push(it); if (this.items.length > this.max) this.items.splice(this.items.reduce((b, x, i, a) => this.worth(x) < this.worth(a[b]) ? i : b, 0), 1); return it;
  }
  /** The part of somebody's playing most worth building on: a figure of three to seven notes that they came back to, or failing that their most singable phrase. */
  theme(skip = []) { return this.themes(skip)[0] || null; }
  themes(skip = [], most = 4) {
    const L = [], head = N => { let z = Math.min(N.length, 7); while (z > 3 && N[z - 1].t - N[0].t > T * 7) z--; for (let i = 3; i < z; i++) if (N[i].t - N[i - 1].t > T * 1.4) { z = i; break; } return N.slice(0, z); };
    for (const it of this.items) { if (it.who !== 'you' || skip.includes(it.id)) continue; const starts = [0]; for (let i = 1; i < it.notes.length - 2; i++) if (it.notes[i].t - it.notes[i - 1].t > T * .9) starts.push(i);
      for (const s of starts) { const N = head(it.notes.slice(s)); if (N.length < 3 || N.at(-1).t - N[0].t < T) continue; const iv = N.slice(1).map((n, i) => n.m - N[i].m), io = N.slice(1).map((n, i) => n.t - N[i].t); let again = 0; for (const o of this.items) if (o.who === 'you') for (let i = 0; i + 2 < o.notes.length; i++) { if (o === it && Math.abs(i - s) < N.length) continue; if ((i === 0 || o.notes[i].t - o.notes[i - 1].t > T * .6) && kin(N, o.notes.slice(i, i + N.length)) > .84) { again++; i += N.length - 1; } }
        const shape = (new Set(iv.map(Math.sign)).size > 1 ? .25 : 0) + (iv.some(x => Math.abs(x) >= 3) ? .15 : 0) + (new Set(N.map(n => n.m % 12)).size >= 3 ? .15 : 0) + (Math.max(...io) > 1.7 * Math.min(...io) ? .2 : 0); L.push({ id: it.id, bar: it.first, notes: N.map(n => ({ ...n })), again: again + it.times - 1, v: shape + Math.min(.75, (again + it.times - 1) * .25) + Math.min(.2, N.length * .03) - (this.n - it.last) * .01 }); } }
    const out = []; for (const x of L.sort((a, b) => b.v - a.v)) if (out.length < most && !out.some(o => kin(o.notes, x.notes) > .8)) out.push(x); return out;
  }
  worth(i) { return i.face + Math.min(.6, i.times * .2) + (i.who === 'you' ? .25 : 0) - (this.n - i.last) * .03; }
}

export class Partner {
  constructor({ score, seed, style, key, range = [50, 81], instrument = 'lead' }) { Object.assign(this, { score, seed, style, key, range, instrument, memory: new Memory(), said: [], n: 0, run: 0 }); }

  /** Phrases overheard in real solos, once somebody has looked them up: `overhearing` in leads/reply.mjs. */
  overheard = null;

  /**
   * Think of answers to a call. `win` is the room: from the first slot we could
   * enter to the place the player is likely to want back.
   */
  consider(call, win, ctx) {
    const { at, next, bars } = ctx, r = rng(this.seed, 'reply', this.n++, call.map(n => [Math.round(n.t / 60), n.m, Math.round(n.d / 80), Math.round(n.v * 12)].join('.')).join('|')), g = this.style.grid === 3 || this.score.chart.m.comp ? 3 : 4, U = T / g, Q = call.filter(n => n.m != null).slice(-8), out = [], room = win.end - win.start, C = t => at(Math.min(t, this.score.len - 1)).c;
    const loud = mean(call, n => n.v) || .6, short = mean(Q, n => clamp(n.d / Math.max(U, (Q[Q.indexOf(n) + 1]?.t ?? n.t + n.d) - n.t), .2, 1)), top = Q.at(-1)?.m ?? 67, last = call.at(-1), punch = last && last.v > loud + .08, H = Q.length ? abstract(Q.map(n => ({ ...n, a: n.v }))) : null; if (H) { const o = H.notes[0].t; H.notes = H.notes.map(n => ({ ...n, t: Math.round((n.t - o) / (U / 2)) * (U / 2), d: Math.max(U * .5, n.d) })); }
    const said = new Set(Q.map(n => mod(n.m))), before = Q.length ? at(Q.at(-1).t).c : null, g0 = Q.length ? mod(Q[0].t, T) : 0;
    /** What the new chord brings that nobody has played yet. */
    const news = c => { if (c.nc) return null; const N = c.tones.filter(t => !said.has(t.pc) && !(before && before !== c && before.pcs?.has(t.pc))), G = guides(c), a = N.filter(t => G.includes(t.deg)); return (a.length ? a : N.length ? N : c.tones.filter(t => G.includes(t.deg))).map(t => t.deg); };
    const put = (kind, idea, o = {}) => {
      if (!idea?.notes.length) return; let N = idea.notes.map(n => ({ ...n, t: n.t - idea.notes[0].t })); const len = N.at(-1).t; if (len > room - T * .5) { N = N.filter(n => n.t <= room - T * .5); if (N.length < 2 && kind !== 'support') return; }
      // Try several entrances and keep those whose last note has somewhere to land.
      const L = N.at(-1).t, tries = []; for (let s = win.start; s + L <= win.end - T * .5 && s <= win.start + T * 2.01; s += U) { const land = s + L, B = bars(land), pos = land - B.at; tries.push({ s, v: (pos % T === 0 ? 1 : .35) + (pos === 0 ? .25 : 0) + (B.m.pulses.length === 4 && (pos === 2 * T) ? .15 : 0) - (s - win.start) / T * .16 - ((s - bars(s).at) === 0 ? .1 : 0) }); }
      tries.sort((a, b) => b.v - a.v); for (const q of tries.slice(0, kind === 'silence' ? 1 : 2)) {
        const ns0 = { notes: N.map((n, i) => ({ ...n, t: q.s + n.t, a: clamp((n.a ?? .7) * .5 + loud * .5, .35, .95), d: i === N.length - 1 ? Math.min(Math.max(n.d, T * .9), win.end - T * .25 - q.s - n.t) : n.d })) }; ns0.notes[0].iv = 0;
        const landC = C(q.s + L), notes = realise(ns0, C, this.key, { lo: this.range[0], hi: this.range[1], start: clamp((o.start ?? top) + (o.shift || 0), this.range[0] + 2, this.range[1] - 2), kind: this.style.palette, land: o.land || (landC.nc ? null : o.news ? news(landC) : guides(landC)), landW: 1.2, keep: o.keep ?? .62 });
        out.push(this.judge({ kind, notes, how: idea.how || null, from: o.from || null, slot: q.v, start: q.s, instrument: o.instrument || this.instrument, punch }, { Q, H, win, at, next, bars, loud, short, r, said, before, g0 }));
      }
    };
    if (H && H.notes.length > 1) {
      put('echo', H); put('echo', { ...H, how: 'your rhythm, a new ending' }, { news: true, keep: .5 }); if (H.notes.length > 2) put('echo', { ...move.tail(H), how: 'the end of it, answered' }, { news: true });
      { const l = H.notes.at(-1), p = H.notes.at(-2), go = Math.sign(l.iv || -(p.iv || 1)) || -1; put('completion', { how: 'carries it on', notes: [...H.notes.slice(0, -1), { ...l, d: Math.min(l.d, U) }, { t: l.t + Math.max(U, Math.min(l.d, T)), d: T * 1.4, a: .86, iv: -go * 3 }] }, { news: true, keep: .5 }); if (H.notes.length > 2) put('completion', { how: 'starts yours, ends its own way', notes: [...H.notes.slice(0, 2), { t: H.notes[1].t + U, d: U, a: .6, iv: 2 * go }, { t: H.notes[1].t + U * 2, d: T * 1.4, a: .86, iv: 2 * go }] }, { news: true, keep: .5 }); } if (H.notes.length > 3) put('echo', move.head(H)); put('counterphrase', move.invert(H)); put('stretched', move.augment(move.head(H, Math.min(3, H.notes.length)), 2));
      const two = H.notes.slice(-2), d = two[1].t - two[0].t; put('completion', { how: 'finishes the thought', notes: [{ t: 0, d: Math.min(d, U * 2) * .9, a: .66, iv: 0 }, { t: Math.max(U, Math.min(d, T)), d: T * 1.5, a: .86, iv: -Math.sign(two[1].iv || 1) * 2 }] }, { land: ['3', 'b3', 'b7', '7'] });
      put('completion', { how: 'finishes the thought', notes: [...H.notes.slice(0, 2), { ...H.notes.at(-1), t: H.notes[1].t + Math.max(U, H.notes[1].t), d: T * 1.4, iv: Math.abs(H.notes[1].iv) > 2 ? -Math.sign(H.notes[1].iv) * 1 : 2 }] });
    }
    // What people went on to say after a phrase like this one.
    if (this.overheard && Q.length > 2) for (const A of answers(this.overheard, call.filter(n => n.m != null), win, { score: this.score, strict: !!this.score.stay, range: this.range, r, near: top })) {
      const l = A.notes.at(-1), B = bars(l.t), pos = l.t - B.at; A.notes.forEach(n => { n.a = clamp(n.a * .5 + loud * .5, .35, .95); }); A.notes.cost = A.cost; out.push(this.judge({ kind: 'answer', notes: A.notes, how: A.how, of: A.of, slot: (pos % T === 0 ? 1 : .35) + (pos === 0 ? .25 : 0) - (A.notes[0].t - win.start) / T * .16, start: A.notes[0].t, instrument: this.instrument, punch }, { Q, H, win, at, next, bars, loud, short, r, said, before, g0 }));
    }
    const own = this.style.hook.cells.map(c => strip(c).slice(0, g * 4)).filter(c => /[xX]/.test(c)); for (let k = 0; k < 2; k++) { const x = cell(r.pick(own), U); if (x.notes.length > 1) { const hi = r.chance(.5) ? 1 : -1; put('contrast', { how: 'a different shape', notes: x.notes.map((n, i) => ({ ...n, iv: i ? hi * [2, 3, -2, 2, -3, 2, 1][i % 7] : 0 })) }, { shift: hi * -3, keep: .4 }); } }
    for (const it of this.memory.items) if (this.memory.n - it.last >= 2 && it.face > .5) put('recall', { ...it.idea, how: 'from bar ' + (it.first + 1) }, { from: it, start: it.notes[0].m, keep: .75, instrument: this.recallOn || this.instrument });
    if (room >= T) { const c0 = C(win.start), c = c0.nc ? null : guides(c0).map(d => c0.tones.find(t => t.deg === d)); if (c?.length) put('support', { how: 'two held notes', notes: [{ t: 0, d: Math.min(room - T, T * 2), a: .5, iv: 0 }] }, { start: top > 69 ? top - 9 : top + 5 }); }
    const state = ctx.state || {}, tired = this.run; out.push({ kind: 'silence', notes: [], v: .30 + clamp((state.density || 0) - 1.6, 0, 1) * .5 + (room < T * 1.25 ? .9 : 0) + tired * .22 + (Q.length < 2 ? .25 : 0), parts: { room: +(room / T).toFixed(2), run: tired }, why: room < T * 1.25 ? 'there wasn’t room to say anything whole' : tired > 1 ? 'I had answered several in a row' : 'the space was doing its job' });
    return out.sort((a, b) => b.v - a.v);
  }

  judge(c, { Q, H, win, at, next, bars, loud, short, r, said, before, g0 }) {
    const N = c.notes, l = N.at(-1), ch = at(l.t), deg = ch.c.nc ? null : ch.c.tones.find(t => t.pc === mod(l.m))?.deg, P = {};
    P.landing = deg ? (guides(ch.c).includes(deg) ? .5 : deg === '1' ? .3 : .34) : -.35; P.place = (c.slot || 0) * .24; P.fit = -N.cost * .34;
    const like = Q.length > 1 ? likeness(Q, N) : 0; P.belongs = Q.length > 1 ? .55 * Math.exp(-(((like - .66) / .3) ** 2)) : .1; // related, not copied
    P.near = -Math.max(0, Math.abs(N[0].m - (Q.at(-1)?.m ?? N[0].m)) - 5) * .05; P.leaves = clamp((win.end - (l.t + l.d)) / T, 0, 1.5) * .12; P.length = -(c.kind === 'answer' ? 0 : Math.max(0, N.length - Math.max(4, Q.length + 1)) * .09) - Math.max(0, Math.min(3, Q.length) - N.length) * .16;
    const turn = Q.length && at(Q.at(-1).t).c !== ch.c; const old = said?.has(mod(l.m)); P.change = deg && turn && !before.pcs?.has(mod(l.m)) ? (old ? .1 : .34) : deg && !old ? .12 : 0; // the note the new chord brought, if you have not said it already
    P.pulse = Q.length && mod(c.start, T) === mod(Math.round(g0 / 140) * 140, T) ? .08 : 0; { const iv = N.length > 1 ? Math.abs(l.m - N.at(-2).m) : 2; P.arrive = iv === 0 ? -.2 : iv <= 2 ? .1 : iv <= 5 ? .06 : 0; }
    const again = this.said.slice(-4).map(s => likeness(s.notes, N) * (s.notes.map(n => n.m % 12).join() === N.map(n => n.m % 12).join() ? 1.25 : .8)); P.fresh = -Math.max(0, ...again, 0) * .5; P.kind = { answer: .1, echo: .03, counterphrase: .04, stretched: -.05, completion: 0, contrast: -.18, recall: -.14, support: -.24 }[c.kind] || 0;
    const kinds = this.said.slice(-3).map(s => s.kind); P.turns = -kinds.filter(k => k === c.kind).length * .16; if (c.from) { const mine = c.from.who === 'partner'; P.memory = (c.from.face - .5) * .5 + Math.min(.3, c.from.times * .12) + (c.from.used ? -.35 * Math.max(0, c.from.used - (mine ? 0 : (c.from.times - 1) / 3)) : .12) + (this.memory.n - c.from.last >= 4 ? .1 : 0) + (mine ? -.3 : c.from.times > 1 ? .2 : .1); /* yours before its own, and an idea you keep coming back to doesn't wear out */ }
    if (c.kind === 'recall') { const i = this.said.map(s => s.kind).lastIndexOf('recall'), ago = i < 0 ? 99 : this.said.length - i; P.rare = ago <= 5 ? -.7 + ago * .08 : this.n < 4 ? -.4 : 0; } // a memory brought back every time is a habit
    if (c.punch) P.answer = l.a > .7 ? .08 : 0; P.taste = r() * .24;
    if (this.overheard) { const room = (win.end - win.start) / T; if (room >= 6) P.fills = .55 * Math.min(1, (l.t + l.d - win.start) / T / (room * .62)); } // four bars are given to somebody to be used
    c.like = like; c.land = deg; c.v = +Object.values(P).reduce((a, b) => a + b, 0).toFixed(3); c.parts = Object.fromEntries(Object.entries(P).map(([k, v]) => [k, +v.toFixed(2)])); return c;
  }

  /** How well would this answer suit that call? The same scales the partner uses, without its moods or its history. */
  weigh(call, notes, win, { at, next, bars }) {
    const Q = call.filter(n => n.m != null).slice(-8), H = Q.length ? abstract(Q.map(n => ({ ...n, a: n.v }))) : null, loud = mean(call, n => n.v) || .6, short = mean(Q, n => clamp(n.d / T, .2, 1)), start = notes[0].t, L = notes.at(-1).t, B = bars(L), pos = L - B.at, keep = { said: this.said, r: null };
    this.said = []; const N = notes.map(n => ({ ...n, a: n.a ?? n.v })); N.cost = 0; const c = this.judge({ kind: 'echo', notes: N, slot: (pos % T === 0 ? 1 : .35) + (pos === 0 ? .25 : 0) - Math.max(0, start - win.start) / T * .16, start, punch: Q.at(-1)?.v > loud + .08 }, { Q, H, win, at, next, bars, loud, short, r: () => 0, said: new Set(Q.map(n => mod(n.m))), before: Q.length ? at(Q.at(-1).t).c : null, g0: Q.length ? mod(Q[0].t, T) : 0 }); this.said = keep.said; const { taste, kind, turns, fresh, fit, ...parts } = c.parts; return { v: +Object.values(parts).reduce((a, b) => a + b, 0).toFixed(2), parts, like: c.like, land: c.land };
  }
  /** Turn the chosen answer into hands on an instrument. */
  voice(c, { loud = .65, short = .8, at }) {
    if (!c.notes.length) return []; const dry = short < .55, base = c.notes.map((n, i) => ({ ...n, d: i === c.notes.length - 1 ? n.d : Math.min(n.d, ((c.notes[i + 1]?.t ?? 1e12) - n.t)) * (dry ? .6 : .96) }));
    const ns = sing(base, { bank: c.instrument === 'keys' ? 'keys' : 'gtr', pal: this.style.palette, touch: c.kind === 'support' ? 'double' : 'line', ctx: { at, key: this.key }, soft: clamp(.72 + loud * .4, .7, 1.05), tune: 0 }); const end = c.notes.at(-1);
    if (c.punch && c.kind !== 'support') { const x = sing([base.at(-1)], { bank: c.instrument === 'keys' ? 'keys' : 'gtr', touch: 'double', ctx: { at, key: this.key }, soft: 1 }).find(n => n.under); if (x) ns.push({ ...x, t: end.t }); }
    return ns.map(n => ({ ...n, tag: 'partner', role: 'reply' }));
  }
}
