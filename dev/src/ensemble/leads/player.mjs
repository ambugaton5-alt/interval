// A soloist who has listened to people. The rhythm, the silences and the way an idea comes back are somebody's; the notes are its own, for whatever chords are under it.
// It thinks in stretches: a few bars that start and end with a breath. After one it can go on the way that player went on, say its own idea again with another ending, or leave you room.
import { T, mod, rng } from '../theory.mjs'; import { warp, unwarp, swingOf } from '../feel.mjs'; import { TELLERS, SPEAKS, TWISTS } from '../fluent/story.mjs'; import { World, fit, fitting, lifts, roles } from './fit.mjs'; import { index } from './pick.mjs'; import { ahead } from '../people/fit.mjs';
const clamp = (x, a, b) => Math.max(a, Math.min(b, x)), log2 = Math.log2;
/** Ways to fill so many bars. A number is a stretch of its own, 'b' an idea that comes back, 'n' whatever that player did next. */
const FORMS = {
  4: [['4', 3], ['2 2n', 2], ['2 2b', 2]], 8: [['8', 3], ['4 4n', 3], ['4 4b', 2.4], ['2 2b 4', 1.6], ['4 2 2n', 1]], 16: [['8 8n', 2.4], ['4 4b 8', 2.6], ['8 4 4n', 1.6], ['4 4n 4b 4', 2.2], ['4 4b 4 4n', 1.4], ['8 8b', 1.2]],
  12: [['4 4b 4', 3], ['4 4n 4', 2], ['8 4', 1.4]], 2: [['2', 1]], 3: [['3', 1], ['2 1', .4]], 6: [['4 2', 1], ['2 2b 2', 1], ['6', 1]], 1: [['1', 1]],
};
const parts = (n, r) => { if (FORMS[n]) return r.pick(FORMS[n].map(f => f[0]), FORMS[n].map(f => f[1])).split(' ').map(x => ({ bars: parseInt(x), how: x.replace(/\d+/, '') })); const big = [16, 12, 8, 6, 4, 3, 2, 1].find(k => k <= n); return [...parts(big, r), ...(n - big ? parts(n - big, r) : [])]; };

/** Whose choice of notes a player in each style has learned: horn players', lead guitarists' in front of a loud band, or people playing guitar on their own. */
const EAR = { jazz: 'horn', latin: 'horn', fusion: 'horn', metal: 'loud', prog: 'loud', rock: 'loud', alt: 'loud' };

export class Player {
  /** solos: what is in the book. own: how freely it finds notes of its own (0 plays theirs, moved to these chords). */
  constructor({ solos, ears = null, score, seed = 1, way = 'rock', range = null, strict = false, own = .5, tries = 26 }) {
    const st = score.styleObj, w = { ...(TELLERS[way] || TELLERS.rock), ...(SPEAKS[st.id] === way ? TWISTS[st.id] : null) }; Object.assign(this, { solos, score, seed, way, w, own, tries, said: [], past: [], used: new Map(), bps: score.bpm / 60, last: null });
    this.range = range || [w.range[0] - (['metal', 'prog', 'rock', 'alt', 'fusion'].includes(way) ? 3 : 0), Math.min(w.range[1], 64 + (st.tune || 0) + 22)]; this.trip = st.grid === 3 || !!score.chart.m.comp; this.jazz = st.swing === 'jazz' && !score.chart.m.comp; this.ride = this.jazz ? swingOf(st, score.bpm) : null; this.key = !['jazz', 'latin', 'fusion'].includes(way);
    this.world = new World(score, { strict, five: { blues: .3, rock: .16, alt: .2, funk: .15 }[way] || 0 }); this.all = index(solos, way); this.m = score.chart.m.len / T; this.ear = own && ears?.[EAR[way] || 'hand'] || null;
  }
  play(from, to, o) { const g = this.playing(from, to, o); let r = g.next(); while (!r.done) r = g.next(); return r.value; }
  *playing(from, to, { space = .5, e = .6, name = 'solo' } = {}) {
    const r = rng(this.seed, 'player', name, from), { tl } = this.score, b0 = tl.barAt(from), bars = tl.bars.filter(b => b.at >= from - 1 && b.at < to - 1), out = [], n = bars.length; if (!n) return out; let i = 0, prev = null; const P = parts(n, r), start = this.past.length; void b0;
    for (const [q, p] of P.entries()) {
      const a = bars[i], x = (i + p.bars / 2) / n, arc = n <= 4 ? .45 + .3 * r() : x < .72 ? .2 + .8 * x / .72 : 1 - (x - .72) / .28 * .55, last = q === P.length - 1; i += p.bars; if (!a) break;
      const slot = { at: a.at, bar: a.i, bars: p.bars, arc: arc * (.72 + .5 * e), last, first: !out.length, how: p.how, space, end: Math.min(to, a.at + bars.slice(i - p.bars, i).reduce((s, b) => s + b.len, 0)) }; let got = null;
      if (p.how === 'b' && prev) got = yield* this.again(prev, slot, r); if (!got && p.how === 'n' && prev) got = yield* this.after(prev, slot, r); if (!got && this.past.length && !q && start && r.chance(.3)) got = yield* this.again(r.pick(this.past.slice(-3)), slot, r); got ||= yield* this.fresh(slot, r); if (!got) continue;
      const N = this.shape(got, slot, r); if (!N.length) continue; out.push(...N); prev = got; this.past.push(got); this.last = { m: N.at(-1).m, end: N.at(-1).t + N.at(-1).d }; this.said.push({ src: `${this.way} ${got.back ? 'again' : p.how === 'n' ? 'on' : 'idea'}`, by: 'g', kind: this.way, at: N[0].t, back: !!got.back, of: `${got.c.s.id} ${got.c.st[0]}+${got.c.st[1] - got.c.st[0]}`, cost: +got.v.toFixed(2) });
    }
    out.sort((p, q) => p.t - q.t); for (const n of out) if (n.t + n.d > to) n.d = Math.max(60, to - n.t); return out.filter(n => n.t >= from - T * .02 && n.t < to);
  }
  /** Bars of theirs for our bars: usually one for one. At half or double the tempo two of theirs make one of ours, or the other way round. */
  time(c) { const x = this.score.bpm / c.s.bpm; return x > 1.6 ? 2 : x < .62 ? .5 : 1; }
  /** How well a stretch would suit this place, before a single note is tried. */
  suits(c, p, r) {
    const { s, st, f } = c, k = this.time(c), len = (st[1] - st[0]) * k; if (len !== p.bars) return null; const x = Math.abs(log2(this.score.bpm / s.bpm / k)); if (x > .6 || Math.abs(s.m - this.m) > (this.m > 4 ? 0 : .55) && s.m !== this.m) return null;
    const nps = f.rate * this.bps / k, want = this.w.pace * .82 * (.55 + .75 * p.arc), quick = 1 / (f.fast * k) * this.bps; if (quick > this.w.fast * 1.12) return null; if (p.first && f.first < -.02 && !this.last) return null;
    if (this.trip ? f.four > .12 : this.jazz ? s.src !== 'weimar' && f.on < .2 : false) return null; if (this.world.strict && f.out > .18) return null;
    let v = 2.2 * (1 - c.w) + 1.6 * (1 - f.lead) + x * 1.1 + Math.abs(log2(nps / want)) * .55 + (k !== 1 ? .25 : 0) + f.out * (this.key ? 2.4 : .3); if (this.trip) v += .9 * (1 - Math.min(1, f.trip * 2.5)) * (f.on < .85 ? 1 : .2);
    v += Math.max(0, f.end - (1 + 5 * p.space) * (p.bars > 3 ? 1.3 : 1)) * .12 + (f.end < -.6 ? .3 : 0); if (p.last) v += f.held * this.bps ** -1 < .5 ? .45 : -.15; if (p.arc > .8) v -= clamp((f.top - f.mean - 4) * .04, -.1, .3); if (f.L > 60) v += .2; v += (this.used.get(s.id + st[0]) || 0) * 1.5 + (this.used.get(s.id) || 0) * .12; return v + r() * .75;
  }
  /** Somebody's idea that hasn't been used yet. */
  *fresh(p, r) {
    const C = []; for (const c of this.all) { const v = this.suits(c, p, r); if (v != null) C.push([v, c]); } C.sort((a, b) => a[0] - b[0]); yield; const G = []; for (const [v, c] of C.slice(0, this.tries)) { const g = this.tryOn(c, p, r); yield; if (g) G.push({ ...g, v: v + g.v }); } G.sort((a, b) => a.v - b.v); return G[0] ? yield* this.mine(G[0], p, r) : null;
  }
  /** Its own notes on the rhythm it has chosen: a few tries, and the one that sits best is kept. */
  *mine(got, p, r, pick = null) {
    if (!this.ear || !this.own) return got; const { s, st, f } = got.c, k = this.time(got.c), one = s.ones[st[0]], at = t => p.at + this.beat((t - one) * k, s.m * k) * T, from = p.at / T, len = (p.end - p.at) / T, st0 = this.score.styleObj, ear = { taste: this.ear, ground: ahead(this.score.tl, this.world.key, from, len, T), from, meter: this.m, center: clamp(f.mean + got.lift, ...this.range), tag: ['metal', 'prog', 'rock'].includes(this.way) ? 'h' : st0.swing === 'jazz' ? 's' : 'e' }; let best = null;
    for (const seed of pick != null ? [pick] : [1, 2, 3].map(() => Math.floor(r() * 1e6))) { const g = yield* fitting(s, st, this.world, at, { lift: got.lift, lo: this.range[0], hi: this.range[1], near: this.last?.m ?? null, own: this.own, r: rng(seed, 'own'), key: this.key, five: this.world.five, ear, time: k }); if (g && (!best || g.per < best.g.per)) best = { g, seed }; } return best ? { ...got, g: best.g, pick: best.seed } : got;
  }
  /** What the same player did next. */
  *after(prev, p, r) {
    const { c } = prev, k = this.time(c), z = c.st[1], C = this.all.filter(q => q.s === c.s && q.st[0] === z && (q.st[1] - q.st[0]) * k === p.bars); yield; for (const q of C) { const g = this.tryOn(q, p, r, prev.lift); if (g && g.v < 1.35) return yield* this.mine(g, p, r); } return null;
  }
  /** An idea said again: the same start on whatever the chords are now, and sometimes another way out. */
  *again(prev, p, r) {
    const { c } = prev, k = this.time(c); let st = c.st; if ((st[1] - st[0]) * k !== p.bars) return null; yield; const up = p.arc > prev.arc + .1 && r.chance(.45) ? r.pick([12, 3, 5, 7, 2], [.5, 1, 1.4, 1, 1]) : 0, g = this.tryOn(c, p, r, prev.lift + up); if (!g || g.v > 1.9) return null; return { ...(yield* this.mine(g, p, r, up ? null : prev.pick)), back: true };
  }
  /** Find notes for it here. The home of their solo, or its chords, are laid on ours, in the octave that suits the moment. */
  tryOn(c, p, r, lift = null) {
    const { s, st, f } = c, k = this.time(c), one = s.ones[st[0]], at = t => p.at + this.beat((t - one) * k, s.m * k) * T, want = this.range[0] + 9 + (this.range[1] - this.range[0] - 16) * (.25 + .6 * p.arc), [lo, hi] = this.range; roles(s);
    const L = lift != null ? [lift] : lifts(s, st, this.world, at, { key: this.key }).slice(0, 2).map(d => [d - 36, d - 24, d - 12, d, d + 12].filter(o => f.top + o <= hi + 1 && f.low + o >= lo - 1).sort((a, b) => Math.abs(f.mean + a - want) - Math.abs(f.mean + b - want))[0]).filter(x => x != null); let best = null;
    for (const d of L) { const g = fit(s, st, this.world, at, { lift: d, lo, hi, near: this.last?.m ?? null, own: 0, r, key: this.key, five: this.world.five }); if (!g) continue; const v = g.per * 1.9 + Math.abs(f.mean + d - want) * .035; if (!best || v < best.v) best = { v, g, c, lift: d, pick: null, arc: p.arc }; } return best;
  }
  /** Their beat within the stretch as a beat of ours: a bar that is shorter here loses its end, a longer one waits. */
  beat(b, m) { if (Math.abs(m - this.m) < .01) return b; const k = Math.floor((b + .12) / m), x = b - k * m; return k * this.m + (x > this.m - .1 ? this.m - .02 : x); }
  /** From notes to a performance: when exactly, how long, how hard, and what the left hand does. */
  shape({ g, c, lift }, p, r) {
    const { s, st, f } = c, { w } = this, k = this.time(c), one = s.ones[st[0]], out = [], ms = 60000 / this.score.bpm, guitar = ['g', 'heavy', 'clean', 'acoustic'].includes(s.inst) && s.n.some(n => n.by), played = s.played && s.src !== 'rwc', mean = g.m.reduce((a, b) => a + b, 0) / g.L, top = Math.max(...g.m); void lift; let was = -1e9; this.hand ||= 0;
    for (let j = 0; j < g.L; j++) {
      const i = g.i0 + j, n = s.n[i], q = (s.q[i] / 24 - one) * k, raw = (n.t - one) * k, m = g.m[j], u = g.u[j], cut = this.beat(raw, s.m * k); if (Math.abs(cut - raw) > .3 && this.m < s.m * k && raw % (s.m * k) > this.m - .1) continue; const grid = this.beat(q, s.m * k), drift = clamp(raw - q, -.2, .2), nx = j + 1 < g.L ? this.beat((s.n[i + 1].t - one) * k, s.m * k) - cut : 9; let t, off = 0, placed = 0;
      if (this.jazz) { const here = p.at / T + grid + (played ? drift : mod(s.q[i], 24) === 12 ? .09 : .02), fr = mod(s.q[i] * k, 24), G = fr === 12 ? 16 : fr; t = p.at + (Math.floor(grid + 1e-6) + G / 24) * T; off = Math.round((here - warp(t, 3, this.ride)) * ms); placed = 1; }
      else { const fr = mod(grid * 24 + 1e-4, 24), G = this.trip ? fr === 12 ? 16 : fr === 6 ? 8 : fr === 18 ? 20 : fr : fr; t = p.at + (Math.floor(grid + 1e-6) + G / 24) * T; if (played) { off = Math.round(clamp(drift * ms, -34, 34)); placed = this.trip ? 0 : 1; } else { this.sway = (this.sway || 0) * .3 + (r() + r() + r() - 1.5) * 9 * w.loose; off = Math.round(this.sway + w.late * .6); } }
      t = Math.round(t); if (t <= was + 30 || t >= p.end - 20) continue; let d = n.d * k; if (nx < 9 && d > nx * .72) d = Math.min(d, nx) * (nx > .3 ? .97 : .99); if (j === g.L - 1) d = clamp(d * (p.last ? 1.25 : 1), .3, Math.max(.6, (p.end - t) / T)); if (!played && d < .2 && nx > .45) d = Math.min(nx * .7, .4);
      const long = d / this.bps >= .42, beat = s.q[i] % 24 === 0, up = j ? m - g.m[j - 1] : 0; this.hand = this.hand * .2 + (r() + r() + r() - 1.5) * 3 * w.loose; const db = (n.v ? clamp(n.v, -11, 8) * .62 : 1.3 * clamp((m - mean) / 6, -1.5, 1.5) + (beat ? 1 : 0) + (up >= 4 ? 1 : 0) + (long ? .9 : 0) - (nx < .3 && !beat ? 1 : 0)) + (m === top ? .6 : 0) + this.hand * (n.v ? .5 : 1) + 3 * (p.arc - .6) - .8;
      const o = { t, d: Math.max(70, Math.round(d * T)), m, a: clamp(.74 * 10 ** (db / 18), .13, 1), off, g: '', by: 0, vib: long ? Math.round((n.vib ? clamp(n.vib, 14, 60) * .6 + w.vib * .5 : w.vib) * (d / this.bps > .9 ? 1 : .8)) : 0, ...(placed ? { placed: 1 } : {}) };
      const reach = by => m >= 60 && by > 0 && by <= 3 && (u.sc.has(mod(m - by)) || by === 1 && this.way === 'blues'); if (n.by > 0 && guitar) { const by = [n.by, 2, 1].find(reach); if (by) { o.g = n.back ? 'b' : 'u'; o.by = by; if ((n.up ?? .1) < .07 || d / this.bps < .3) o.quick = 1; } } else if (long && !guitar && r.chance(w.bend * (m === top ? 1.1 : .55) * (up > 0 || !j ? 1 : .4))) { const by = [2, 1].find(reach); if (by) { o.g = 'u'; o.by = by; } }
      if (n.with && n.with <= 9 && !this.jazz) o.dbl = 1; if (j && up && Math.abs(up) <= 4 && nx < 9 && !o.g && !beat && (t - was) / T / this.bps < .2 && r.chance(.5)) o.leg = 1; was = t; out.push(o);
    } this.used.set(s.id + st[0], (this.used.get(s.id + st[0]) || 0) + 1); this.used.set(s.id, (this.used.get(s.id) || 0) + 1); return out;
  }
}
