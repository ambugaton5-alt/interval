// A soloist who has listened to people. The rhythm, the silences and the way an idea comes back are somebody's; the notes are its own, for whatever chords are under it.
// It thinks in stretches: a few bars that start and end with a breath. After one it can go on the way that player went on, say its own idea again with another ending, or leave you room.
import { T, mod, rng } from '../theory.mjs'; import { warp, unwarp, swingOf } from '../feel.mjs'; import { TELLERS, SPEAKS, TWISTS } from '../fluent/story.mjs'; import { World, fitting, lifts, quoted } from './fit.mjs'; import { listening, about } from './pick.mjs'; import { ahead } from '../people/fit.mjs';
const clamp = (x, a, b) => Math.max(a, Math.min(b, x)), log2 = Math.log2;
/**
 * Ways to fill so many bars. A number is a stretch of its own, 'n' whatever that player did next, 'b' the last idea again with another way out.
 * Lead guitarists in metal, prog and rock bring their first idea back in the fifth bar half of the time, and one time in five they then end it differently (431 passages of eight bars).
 * People who are improvising hardly ever play a bar twice. They keep a rhythm and change the notes, or simply go on (7,600 passages).
 */
const FORMS = {
  told: { 1: '1', 2: '2', 3: '3 3|2 1 1', 4: '4 2|2 2b 3|2 2n 1.5', 6: '4 2n 1|2 2b 2 1.5|6 1', 8: '8 2.5|4 4b 4|2 2b 4 2|4 4n 1.5', 12: '4 4b 4 3|8 4b 1.5|4 4n 4b 1.5', 16: '8 8b 3|4 4b 8 3|4 4b 4 4n 2|4 4n 4b 4 1.5|8 4 4n 1' },
  found: { 1: '1', 2: '2', 3: '3 3|2 1 1', 4: '4 3|2 2n 2.5|2 2b 1', 6: '4 2n 2|6 2|2 2n 2 1', 8: '8 3|4 4n 3.5|4 4 1|4 4b 1|2 2b 4 .8', 12: '4 4n 4 2|8 4n 2|4 4b 4 1|4 8 1', 16: '8 8n 3|4 4n 8 2|8 4 4n 2|4 4n 4b 4 1.2|4 4 8 1' },
  blues: { 4: '4 2|2 2n 2|2 2b 2', 12: '4 4b 4 4|4 4n 4 1.5|8 4 1' },
};
const FORM = { metal: 'told', prog: 'told', rock: 'told', alt: 'told', folk: 'told' };
const formsFor = (way, n) => { const L = FORMS[way]?.[n] || FORMS[FORM[way] || 'found'][n]; return L && L.split('|').map(x => { const w = x.split(' '), k = w.length > 1 && !/[nb]$/.test(w.at(-1)) && w.slice(0, -1).reduce((a, q) => a + parseInt(q), 0) === n ? +w.pop() : 1; return [w, k]; }); };
const parts = (n, r, way) => { const F = formsFor(way, n); if (F) return r.pick(F.map(f => f[0]), F.map(f => f[1])).map(x => ({ bars: parseInt(x), how: x.replace(/\d+/, '') })); const big = [16, 12, 8, 6, 4, 3, 2, 1].find(k => k <= n); return [...parts(big, r, way), ...(n - big ? parts(n - big, r, way) : [])]; };

/** Whose choice of notes a player in each style has learned: horn players', lead guitarists' in front of a loud band, or people playing guitar on their own. */
const EAR = { jazz: 'horn', latin: 'horn', fusion: 'horn', metal: 'loud', prog: 'loud', rock: 'loud', alt: 'loud' };

/**
 * Notes a second in four bars of a real solo: the quiet end, the middle and the busy end (20, 50 and 80% of 17,000 passages). Inside one solo the busiest two bars hold three times the notes of the quietest.
 * Lead guitars in songs: metal 1.9, 3.2, 7.5; prog 1.1, 1.5, 2.4; rock 1, 2.2, 3.4; blues 1.5, 2.2, 3.3 (1,900 passages by 290 bands). Players improvising on their own play more, so these lie between the two.
 */
const PACE = { metal: [1.8, 3.2, 7.4], prog: [1.1, 1.8, 3.8], rock: [1.2, 2.3, 3.8], alt: [1.1, 1.9, 2.9], blues: [1.5, 2.4, 3.6], funk: [1.8, 2.8, 4.2], soul: [1.4, 2.3, 3.3], neo: [1.9, 2.8, 3.9], jazz: [2.5, 3.6, 5.1], latin: [2, 2.9, 4.2], fusion: [1.9, 3.3, 5.4], folk: [1.9, 2.6, 3.4] };
/** The quickest four notes in a row that still belong, a second: what nine players in ten stay under. */
const QUICK = { metal: 14.5, prog: 14, rock: 11, alt: 8, blues: 10, funk: 12, soul: 10, neo: 11.5, jazz: 14.5, latin: 12, fusion: 14.5, folk: 9 };
/** How much of the time players in each style are silent, and how much it suits the style that a figure goes round and round. */
const ROOM = { metal: .06, prog: .26, rock: .16, alt: .18, blues: .28, funk: .26, soul: .24, neo: .24, jazz: .24, latin: .26, fusion: .24, folk: .15 }, SAME = { metal: .6, prog: .45, rock: .45, alt: .3, blues: .15, funk: .15, soul: .1, neo: .1, jazz: 0, latin: .05, fusion: .1, folk: .2 };

const RINGS = new Set(['metal', 'fusion']);
/** The player, the band, or the piece when nobody is named. */
const whose = s => s.by || (s.src === 'weimar' || s.src === 'guitarset' ? s.who : s.id.split(':')[0]);
/** Chords of one sort. */
const SORT = { '': 'maj', maj7: 'maj', m: 'min', m7: 'min', 7: 'dom', '7b9': 'dom', sus4: 'dom', m7b5: 'hdim', dim: 'dim', aug: 'aug', 5: 'power' };
/** The book, if this computer has one. Without it somebody else takes the solo. */
let book = null; export const listenTo = b => { book = b; }, heard = () => book;

export class Player {
  /** book: what it has listened to. own: how freely it finds notes of its own (0 plays theirs, moved to these chords). */
  constructor({ book, score, seed = 1, way = 'rock', range = null, strict = false, own = .5, tries = 26 }) {
    const st = score.styleObj, w = { ...(TELLERS[way] || TELLERS.rock), ...(SPEAKS[st.id] === way ? TWISTS[st.id] : null) }; Object.assign(this, { book, score, seed, way, w, own, tries, said: [], past: [], used: new Map(), bps: score.bpm / 60, last: null });
    this.range = range || [w.range[0] - (['metal', 'prog', 'rock', 'alt', 'fusion'].includes(way) ? 3 : 0), Math.min(w.range[1], 64 + (st.tune || 0) + 22)]; this.jazz = st.swing === 'jazz' && !score.chart.m.comp; this.trip = !this.jazz && (st.grid === 3 || !!score.chart.m.comp); this.ride = this.jazz ? swingOf(st, score.bpm) : null; this.key = !['jazz', 'latin', 'fusion'].includes(way);
    this.world = new World(score, { strict, blue: way === 'blues', five: { blues: .3, rock: .16, alt: .2, funk: .15 }[way] || 0 }); this.all = null; this.m = score.chart.m.len / T; this.modal = score.chart.bars.every(b => b.chords.every(c => c.c.nc || c.c.tones.every(t => this.world.scale.has(t.pc)))) && new Set(score.chart.bars.flatMap(b => b.chords.map(c => c.c.root))).size <= 2; this.ear = own && book.ears?.[EAR[way] || 'hand'] || null; this.landing = null;
  }
  /** Solos out of well known songs teach it rhythm and shape. Their notes are never played, so without an ear of its own it leaves them alone. */
  *listen() { const L = yield* listening(this.book, this.way); return this.ear && this.own >= .5 ? L : L.filter(c => c.s.src !== 'songs'); }
  play(from, to, o) { const g = this.playing(from, to, o); let r = g.next(); while (!r.done) r = g.next(); return r.value; }
  *playing(from, to, { space = .5, e = .6, name = 'solo' } = {}) {
    const r = rng(this.seed, 'player', name, from), { tl } = this.score, b0 = tl.barAt(from), bars = tl.bars.filter(b => b.at >= from - 1 && b.at < to - 1), out = [], n = bars.length; if (!n) return out; this.all ||= yield* this.listen(); let i = 0, prev = null; const P = parts(n, r, this.way), start = this.past.length; let top = -1; void b0; if (n >= 8) { let k = 0, best = 0; P.forEach((p, j) => { const x = (k + p.bars / 2) / n, v = 1 - Math.abs(x - .72); k += p.bars; if (v > best) { best = v; top = j; } }); }
    for (const [q, p] of P.entries()) {
      const a = bars[i], x = (i + p.bars / 2) / n, arc = n <= 4 ? .45 + .3 * r() : x < .72 ? .2 + .8 * x / .72 : 1 - (x - .72) / .28 * .55, last = q === P.length - 1; i += p.bars; if (!a) break;
      const slot = { at: a.at, bar: a.i, bars: p.bars, arc: arc * (.72 + .5 * e), last, first: !out.length, how: p.how, space, end: Math.min(to, a.at + bars.slice(i - p.bars, i).reduce((s, b) => s + b.len, 0)) }; let got = null;
      let how = p.how; if (!q && start && !prev) { const x = r(), old = this.past.at(-1); if (n <= 4 ? x < .35 : x < .18) { prev = r.pick(this.past.slice(-3)); how = 'b'; } else if (n <= 4 && x < .65) { prev = old; how = 'n'; } }
      if (!how && prev?.c.st[4] && r.chance(.5)) how = 'n'; if (how === 'b' && prev) got = yield* this.again(prev, slot, r); if (!got && how === 'n' && prev) got = yield* this.after(prev, slot, r); got ||= yield* this.fresh(slot, r); if (!got) continue;
      for (const g of Array.isArray(got) ? got : [got]) { const had = this.landing; this.landing = null; const N = this.shape(g, g.slot || slot, r); if (!N.length) { this.landing = had; continue; } this.arrive(out, had, N[0].t); this.ring(out.at(-1), N[0].t); out.push(...N); const l = this.landing || N.at(-1); this.last = { m: l.m, end: l.t + l.d }; this.said.push({ src: `${this.way} ${q === top && g === (Array.isArray(got) ? got[0] : got) ? 'peak' : g.back ? 'again' : how === 'n' ? 'on' : 'idea'}`, by: 'g', kind: this.way, at: N[0].t, back: !!g.back, of: `${g.c.s.id} ${g.c.st[0]}+${g.c.st[1] - g.c.st[0]}`, cost: +g.v.toFixed(2) }); }
      if (!Array.isArray(got)) prev = got; this.past.push(prev);
    }
    this.arrive(out, this.landing, to); this.landing = null; out.sort((p, q) => p.t - q.t); for (const n of out) if (n.t + n.d > to) n.d = Math.max(60, to - n.t); return out.filter(n => n.t >= from - T * .02 && n.t < to);
  }
  /** A run lands on the downbeat after it, unless the next idea starts right there: then that is where it lands. */
  arrive(out, n, next) { if (n && next - n.t > T * .3) out.push({ ...n, d: Math.min(n.d, Math.round((next - n.t) * .94)) }); }
  /** In metal a held note rings until the next idea. Everybody else leaves air: real leads in prog and rock are silent a tenth to a fifth of the time. */
  ring(l, next) { if (!l || !RINGS.has(this.way) || l.d < T * .8) return; const gap = next - l.t - l.d; if (gap > 0 && gap < T * 1.6 && next - l.t < T * 4.2) l.d = next - l.t - Math.round(T * .03); }
  /** Does their bar lie straight on ours? In 6/8 two of ours are one of theirs. Otherwise each bar of theirs goes into a bar of ours: a shorter one loses its end, a longer one leaves room to breathe. */
  fits(s) { return s.m === this.m || s.m % this.m === 0 && this.m >= 2 || this.m % s.m === 0; }
  /** Bars of theirs for our bars: usually one for one. At half or double the tempo two of theirs make one of ours, or the other way round. */
  time(c) { const x = this.score.bpm / c.s.bpm; return x > 1.6 ? 2 : x < .62 ? .5 : 1; }
  /** How many notes a second belong at this moment. Horn players keep up with a fast tune; guitarists don't try. */
  busy(arc) { const [a, b, c] = PACE[this.way] || PACE.rock, x = clamp(arc, 0, 1.05), v = x < .5 ? a + (b - a) * x / .5 : b + (c - b) * (x - .5) / .5; return v * (this.jazz || this.way === 'fusion' ? clamp((this.score.bpm / 138) ** .7, .9, 1.7) : clamp((this.score.bpm / 105) ** .6, .7, 1)); }
  /** How many bars of ours a stretch takes up. */
  bars({ s, st }, k) { return (st[1] - st[0]) * k * (this.fits(s) ? s.m / this.m : 1); }
  /** How well a stretch would suit this place, before a single note is tried. */
  suits(c, p, r) {
    const { s, st, f } = c, k = this.time(c), len = this.bars(c, k); if (len !== p.bars) return null; const x = Math.abs(log2(this.score.bpm / s.bpm / k)), odd = this.fits(s) ? 0 : Math.abs(s.m - this.m); if (x > .6 || odd > 1.6 || odd && k !== 1) return null;
    const nps = f.rate * this.bps / k, want = this.busy(p.arc), quick = 1 / (f.fast * k) * this.bps; if (quick > QUICK[this.way]) return null; if (p.first && f.first < -.02 && !this.last || st[4] && p.last || this.landing && f.first < -.1) return null;
    if (this.trip ? f.four > .34 : this.jazz ? s.src !== 'weimar' && f.on < .2 : false) return null; if (this.world.strict && f.out > .18) return null;
    let v = (st[4] ? .1 : 0) + 2.2 * (1 - c.w) + 1.6 * (1 - f.lead) + Math.max(0, x - .06) * 2.4 + Math.abs(log2(nps / want)) * .95 + (k !== 1 ? .25 : 0) + Math.max(0, f.stuck - 4) * .12 + odd * .3 + (this.modal && s.ton ? s.ton === 'modal' ? -.45 : .1 : 0) + Math.max(0, f.leap - .04) * 5 + f.out * (this.key ? 2.4 : .3); if (this.trip) v += .5 * (1 - Math.min(1, f.trip * 2.5)) * (f.on < .85 ? 1 : .2) + f.four * 3.2;
    v += Math.abs(f.rest + (Math.max(0, f.end) + Math.max(0, f.first)) / f.beats - ROOM[this.way] * (.35 + 1.3 * p.space)) * 1.1 + (f.end < -.6 ? .3 : 0) - Math.min(.7, f.again) * SAME[this.way]; if (f.kinds < 3 && p.bars > 1) v += .5; if (p.last) v += f.held * this.bps ** -1 < .5 ? .45 : -.15; if (p.arc > .8) v -= clamp((f.top - f.mean - 4) * .04, -.1, .3); if (f.L > 60) v += .2; v += (this.used.get(s.id + st[0]) || 0) * 1.5 + (this.used.get(s.id) || 0) * .12; return v + (this.knows(s) ? 0 : 1.1) + r() * .8;
  }
  /** Somebody's idea that hasn't been used yet. */
  *fresh(p, r, kin = null) {
    const C = []; let n = 0, bar = 1e9; for (const [k, L] of this.lengths()) { const [len, m] = k; if (![.5, 1, 2].some(x => len * x * (this.fits({ m }) ? m / this.m : 1) === p.bars)) continue; for (const c of L) { if (++n % 1200 === 0) yield; let v = this.suits(c, p, r); if (v == null) continue; if (kin && c.s === kin) v -= .5; if (v >= bar) continue; let i = C.length; while (i && C[i - 1][0] > v) i--; C.splice(i, 0, [v, c]); if (C.length > this.tries) C.pop(); if (C.length === this.tries) bar = C.at(-1)[0]; } } yield; const G = []; for (const [v, c] of C) { const g = yield* this.tryOn(c, p, r); yield; if (g) G.push({ ...g, v: v + g.v }); } G.sort((a, b) => a.v - b.v); for (let q = 0; q < 4 && G.length; q++) { const near = G.filter(g => g.v < G[0].v + .7), got = r.pick(near, near.map(g => Math.exp((G[0].v - g.v) / .22))), mine = yield* this.mine(got, p, r); if (mine) return mine; G.splice(G.indexOf(got), 1); } return null;
  }
  /** Its own notes on the rhythm it has chosen: a few tries, and the one that sits best is kept. */
  *mine(got, p, r, pick = null) {
    if (!this.ear || !this.own) return got; const { s, st, f } = got.c, k = this.time(got.c), one = s.ones[st[0]], at = t => p.at + this.beat((t - one) * k, s.m) * T, from = p.at / T, len = (p.end - p.at) / T, st0 = this.score.styleObj, ear = { taste: this.ear, ground: ahead(this.score.tl, this.world.key, from, len, T), from, meter: this.m, center: clamp(f.mean + got.lift, ...this.range), tag: ['metal', 'prog', 'rock'].includes(this.way) ? 'h' : st0.swing === 'jazz' ? 's' : 'e' }, known = s.src === 'songs'; let best = null;
    for (const seed of pick != null ? [pick] : [1, 2, 3].map(() => Math.floor(r() * 1e6))) { const g = yield* fitting(s, st, this.world, at, { lift: got.lift, lo: this.range[0], hi: this.range[1], near: this.last?.m ?? null, own: this.own, r: rng(seed, 'own'), key: this.key, five: this.world.five, ear, time: k, apart: known }); if (!g) continue; const v = g.per + (known ? Math.max(0, quoted(s, g) - 4) : 0); if (!best || v < best.v) best = { g, seed, v }; } return best && !(known && quoted(s, best.g) > 5) ? { ...got, g: best.g, pick: best.seed } : known ? null : got;
  }
  /** Every song has another soloist, who grew up on other players. Otherwise the phrase that fits best turns up in every song, and nobody has a voice. */
  knows(s) { const m = this.grew ||= new Map(), who = whose(s); let k = m.get(who); if (k == null) m.set(who, k = rng(this.seed, 'grew up on', who)() < .33); return k; }
  /** The pool by length and meter, so that a place for four bars doesn't look at everything. */
  lengths() { return this.all.lengths ||= (() => { const G = new Map(); for (const c of this.all) { const k = c.st[1] - c.st[0] + '/' + c.s.m; (G.get(k) || G.set(k, [[c.st[1] - c.st[0], c.s.m], []]).get(k))[1].push(c); } return [...G.values()]; })(); }
  /** Everything this style can take from one solo. */
  of(s) { const m = this.all.by ||= new Map(); if (!m.size) for (const c of this.all) (m.get(c.s) || m.set(c.s, []).get(c.s)).push(c); return m.get(s) || []; }
  /** What the same player did next. */
  *after(prev, p, r) {
    const { c } = prev, k = this.time(c), z = c.st[1], C = this.of(c.s).filter(q => q.st[0] === z && this.bars(q, k) === p.bars); yield; for (const q of C) { const g = yield* this.tryOn(q, p, r, prev.lift); const mine = g && g.v < 1.35 ? yield* this.mine(g, p, r) : null; if (mine) return mine; } return null;
  }
  /**
   * The last idea again with another way out. Its first half comes back, on whatever the chords are now, and then somebody goes somewhere else with it.
   * A lead that was thought out brings back the notes. Somebody improvising brings back the rhythm, higher or lower.
   */
  *again(prev, p, r) {
    const { c } = prev, { s, st } = c, k = this.time(c), told = FORM[this.way] === 'told', half = Math.max(1, Math.floor(p.bars / 2)), mine = half / k / (this.fits(s) ? s.m / this.m : 1); if (!Number.isInteger(mine) || st[1] - st[0] < mine) return null; let z = st[2]; const edge = s.ones[st[0]] + mine * s.m - .08; while (z < st[3] && s.n[z].t < edge) z++; if (z - st[2] < 2) return null; yield;
    const head = { s, st: [st[0], st[0] + mine, st[2], z, 0, st[5] ?? Math.round(c.f.lead * 100)], w: c.w }; head.f = about(s, head.st); const one = { ...p, bars: half, last: false, end: p.at + (p.end - p.at) * half / p.bars }, up = told && r.chance(.75) ? 0 : r.pick([2, 3, 5, -2, 7, 12], [1.4, 1.2, 1.2, .8, .6, told ? .8 : .2]);
    const g = (yield* this.tryOn(head, one, r, prev.lift + up)) || (yield* this.tryOn(head, one, r)); if (!g || g.v > 2.2) return null; const said = yield* this.mine(g, one, r, told && !up ? prev.pick : null); if (!said) return null; const first = { ...said, back: true, slot: one }; if (told && !up && first.lift === prev.lift) this.keep(first, prev);
    const last = this.last; this.last = { m: first.g.m.at(-1) }; const two = { ...p, at: one.end, bars: p.bars - half, first: false }, rest = yield* this.fresh(two, r, s); this.last = last; return rest ? [first, { ...rest, slot: two }] : [first];
  }
  /** The same notes as the first time wherever they still belong. */
  keep(now, prev) { const { g } = now; for (let j = 0; j < g.L; j++) { const m = prev.g.m[j], u = g.u[j], w = now.c.s.role[g.i0 + j].w; if (m != null && u.sc.has(mod(m)) && !(w > .75 && u.rub.has(mod(m)))) g.m[j] = m; } }
  /** How much of it was played over the very chords it lands on: the same root and the same kind of chord, from 0 to 1. */
  kin(s, g, d) { let a = 0, all = 0; for (let j = 0; j < g.L; j++) { const o = s.role[g.i0 + j], u = g.u[j]; all += o.w; if (o.c && !u.c.nc && mod(o.c[1] + d - u.root) === 0 && SORT[o.c[2]] === (u.c.kind === 'sus' ? 'dom' : u.c.kind === 'power' ? SORT[o.c[2]] : u.c.kind)) a += o.w; } return all ? a / all : 0; }
  /** Find notes for it here. The home of their solo, or its chords, are laid on ours, in the octave that suits the moment. */
  *tryOn(c, p, r, lift = null) {
    const { s, st, f } = c, k = this.time(c), one = s.ones[st[0]], at = t => p.at + this.beat((t - one) * k, s.m) * T, want = this.range[0] + 9 + (this.range[1] - this.range[0] - 16) * (.25 + .6 * p.arc), [lo, hi] = this.range;
    const L = lift != null ? [lift] : lifts(s, st, this.world, at, { key: this.key }).slice(0, 2).map(d => [d - 36, d - 24, d - 12, d, d + 12].filter(o => f.top + o <= hi + 1 && f.low + o >= lo - 1).sort((a, b) => Math.abs(f.mean + a - want) - Math.abs(f.mean + b - want))[0]).filter(x => x != null); let best = null;
    for (const d of L) { const g = yield* fitting(s, st, this.world, at, { lift: d, lo, hi, near: this.last?.m ?? null, own: 0, r, key: this.key, five: this.world.five, wide: 10 }); if (!g) continue; const v = g.per * 1.9 + Math.abs(f.mean + d - want) * .035 - (this.key ? .15 : .55) * this.kin(s, g, d); if (!best || v < best.v) best = { v, g, c, lift: d, pick: null, arc: p.arc }; } return best;
  }
  /** Their beat within the stretch as a beat of ours: a bar that is shorter here loses its end, a longer one waits. At half or double the tempo a bar is still a bar. */
  beat(b, m) { if (m === this.m || m % this.m === 0 && this.m >= 2 || this.m % m === 0) return b; const k = Math.floor((b + .12) / m), x = b - k * m; return k * this.m + (x > this.m - .1 ? this.m - .02 : x); }
  /** From notes to a performance: when exactly, how long, how hard, and what the left hand does. */
  shape({ g, c, lift }, p, r) {
    const { s, st, f } = c, { w } = this, k = this.time(c), one = s.ones[st[0]], out = [], ms = 60000 / this.score.bpm, guitar = ['g', 'heavy', 'clean', 'acoustic'].includes(s.inst) && s.n.some(n => n.by), played = s.played && s.src !== 'rwc', mean = g.m.reduce((a, b) => a + b, 0) / g.L, top = Math.max(...g.m); void lift; let was = -1e9; this.hand ||= 0;
    for (let j = 0; j < g.L; j++) {
      const i = g.i0 + j, n = s.n[i], q = (s.q[i] / 24 - one) * k, raw = (n.t - one) * k, m = g.m[j], u = g.u[j], cut = this.beat(raw, s.m); if (this.m < s.m && !this.fits(s) && raw % s.m > this.m - .1) continue; const grid = this.beat(q, s.m), drift = clamp(raw - q, -.2, .2), nx = j + 1 < g.L ? this.beat((s.n[i + 1].t - one) * k, s.m) - cut : 9; const land = st[4] && j === g.L - 1; let t, off = 0, placed = 0;
      if (this.jazz) { const here = p.at / T + grid + (played ? drift : mod(s.q[i], 24) === 12 ? .09 : .02), u24 = Math.round(grid * 24), fr = mod(u24, 24), G = fr === 12 ? 16 : fr; t = p.at + (Math.floor(u24 / 24) + G / 24) * T; off = Math.round((here - warp(t, 3, this.ride)) * ms); placed = 1; }
      else { const u24 = Math.round(grid * 24), fr = mod(u24, 24), G = this.trip ? { 12: 16, 6: 8, 18: 20, 3: 4, 9: 12, 15: 18, 21: 22 }[fr] ?? fr : fr; t = p.at + (Math.floor(u24 / 24) + G / 24) * T; if (played) { off = Math.round(clamp((this.trip && s.feel === 'SWING' ? raw - (t - p.at) / T : drift) * ms, -34, 34)); placed = this.trip ? 0 : 1; } else { this.sway = (this.sway || 0) * .3 + (r() + r() + r() - 1.5) * 9 * w.loose; off = Math.round(this.sway + w.late * .6); } }
      t = Math.round(t); if (t <= was + 30 || t >= p.end - 20 && !land) continue; let d = n.d * k; if (land && d < .9) d = 1 + r(); if (nx < 9 && d > nx * .72) d = Math.min(d, nx) * (nx > .3 ? .97 : .99); if (j === g.L - 1) d = clamp(d * (p.last ? 1.25 : 1), .3, Math.max(.6, (p.end - t) / T)); if (!played && d < .2 && nx > .45) d = Math.min(nx * .7, .4);
      const long = d / this.bps >= .42, beat = s.q[i] % 24 === 0, up = j ? m - g.m[j - 1] : 0; this.hand = this.hand * .2 + (r() + r() + r() - 1.5) * 3 * w.loose; const db = (n.v ? clamp(n.v, -11, 8) * .62 : 1.3 * clamp((m - mean) / 6, -1.5, 1.5) + (beat ? 1 : 0) + (up >= 4 ? 1 : 0) + (long ? .9 : 0) - (nx < .3 && !beat ? 1 : 0)) + (m === top ? .6 : 0) + this.hand * (n.v ? .5 : 1) + 3 * (p.arc - .6) - .8;
      const o = { t, d: Math.max(70, Math.round(d * T)), m, a: clamp(.74 * 10 ** (db / 18), .13, 1), off, g: '', by: 0, vib: long ? Math.round((n.vib ? clamp(n.vib, 14, 60) * .6 + w.vib * .5 : w.vib) * (d / this.bps > .9 ? 1 : .8)) : 0, ...(placed ? { placed: 1 } : {}) };
      const reach = by => m >= 60 && by > 0 && by <= 3 && (u.sc.has(mod(m - by)) || by === 1 && this.way === 'blues'); if (n.by > 0 && guitar) { const by = [n.by, 2, 1].find(reach); if (by) { o.g = n.back ? 'b' : 'u'; o.by = by; if ((n.up ?? .1) < .07 || d / this.bps < .3) o.quick = 1; } } else if (long && !guitar && r.chance(w.bend * (m === top ? 1.1 : .55) * (up > 0 || !j ? 1 : .4))) { const by = [2, 1].find(reach); if (by) { o.g = 'u'; o.by = by; } }
      if (n.with && n.with <= 9 && !this.jazz) o.dbl = 1; if (j && up && Math.abs(up) <= 4 && nx < 9 && !o.g && !beat && (t - was) / T / this.bps < .2 && r.chance(.5)) o.leg = 1; was = t; if (land) this.landing = o; else out.push(o);
    } this.used.set(s.id + st[0], (this.used.get(s.id + st[0]) || 0) + 1); this.used.set(s.id, (this.used.get(s.id) || 0) + 1); return out;
  }
}
