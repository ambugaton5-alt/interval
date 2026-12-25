// What to say with the language fluent.mjs learned. A solo is told in sentences: an idea, the idea again somewhere else, then a longer thought that goes home.
// The idea can be the song's own tune. It comes back, it is cut up, it climbs, and the highest note is kept for one moment about three quarters in.
// Every phrase is spoken many times over in silence and only the one that makes the most sense is played.
import { T, mod, rng, scaleFor, guides } from '../theory.mjs'; import { soft, place, lengthOf, GRID, KINDS } from './fluent.mjs'; import { warp, unwarp, swingOf } from '../feel.mjs';
const Q = T / 24, clamp = (x, a, b) => Math.max(a, Math.min(b, x)), PENT = { minor: [0, 3, 5, 7, 10], major: [0, 2, 4, 7, 9] };
/** ear: whose speech is closest. pace: notes a second in the middle of a solo. breath: how much of the time is silence. inside: how firmly it keeps to the scale. five: how much it leans on five notes. push: how often the last word is held. loose: how freely the hand varies in touch and time. late: how far behind the beat it likes to sit, in milliseconds. */
export const TELLERS = {
  blues: { loose: 1.7, late: 9, ear: 'rock', pace: 2.9, fast: 10, breath: 1.55, inside: 1.9, five: .5, push: .6, vib: 40, bend: .62, range: [57, 81], runs: 0.45, peak: 'cry' },
  rock: { loose: 1.5, late: 4, ear: 'rock', pace: 3.7, fast: 11, breath: 1.4, inside: 2.6, five: .3, push: .52, vib: 34, bend: .52, range: [55, 84], runs: .9, peak: 'cry' },
  metal: { loose: 1.0, late: 0, ear: 'rock', pace: 5.2, fast: 13, breath: .9, inside: 4, five: 0, push: .62, vib: 46, bend: .4, range: [55, 87], runs: 2, peak: 'run' },
  prog: { loose: 1.3, late: 2, ear: 'folk', pace: 4.3, fast: 12.5, breath: 1.05, inside: 4, five: 0, push: .62, vib: 36, bend: .36, range: [55, 87], runs: 1.6, peak: 'run' },
  alt: { loose: 1.5, late: 3, ear: 'rock', pace: 2.4, fast: 7.5, breath: 1.1, inside: 3.4, five: .5, push: .7, vib: 18, bend: .3, range: [55, 81], runs: 0.1, peak: 'cry' },
  funk: { loose: 1.7, late: 2, ear: 'funk', pace: 3.8, fast: 10.5, breath: 1.3, inside: 1.6, five: .4, push: .3, vib: 20, bend: .28, range: [55, 81], runs: 0.25, peak: 'line' },
  soul: { loose: 1.6, late: 9, ear: 'folk', pace: 3.1, fast: 10, breath: 1.4, inside: 2.2, five: .2, push: .5, vib: 26, bend: .4, range: [57, 80], runs: 0, peak: 'cry' },
  neo: { loose: 1.7, late: 12, ear: 'funk', pace: 3.3, fast: 10, breath: 1.25, inside: 1.4, five: .1, push: .45, vib: 16, bend: .18, range: [57, 80], runs: 0, peak: 'line' },
  jazz: { loose: 1.8, late: 10, ear: 'swing', pace: 4.2, fast: 10, breath: 1, inside: .7, five: 0, push: .3, vib: 14, bend: .06, range: [52, 81], runs: 0, peak: 'line' },
  latin: { loose: 1.6, late: 5, ear: 'latin', pace: 3, fast: 9, breath: 1.1, inside: 1.5, five: 0, push: .45, vib: 18, bend: .1, range: [54, 81], runs: 0, peak: 'line' },
  fusion: { loose: 1.4, late: 4, ear: 'swing', pace: 4.6, fast: 12, breath: 1.05, inside: .9, five: 0, push: .4, vib: 26, bend: .28, range: [54, 86], runs: 1.1, peak: 'run' },
  folk: { loose: 1.6, late: 4, ear: 'folk', pace: 3, fast: 10, breath: 1.2, inside: 2.6, five: .15, push: .45, vib: 18, bend: .15, range: [55, 80], runs: 0.2, peak: 'line' },
};
/** Who solos in each style, and what that style changes about them. The numbers replace the teller's own. */
export const SPEAKS = Object.fromEntries(Object.entries({
  blues: 'shuffle slowblues stoner heavyblues', fusion: 'jazzmetal', rock: 'rock hardcore pop', alt: 'grunge indie punk dreamwave', metal: 'gallop metal thrash powermetal doom death blackmetal', prog: 'lowriff djent thall prog math58 prog70s synthwave melodicprog',
  funk: 'funk afrobeat disco gfunk trap funkmetal', soul: 'soul68 motown gospel ballad', neo: 'neosoul lofi citypop hiphop', jazz: 'swing jazzwaltz', latin: 'bossa samba salsa cumbia rumba dembow', folk: 'folk country twostep bluegrass celtic reggae ska',
}).flatMap(([k, v]) => v.split(' ').map(id => [id, k])));
export const TWISTS = { funkmetal: { bend: .5, vib: 34, runs: .8, push: .45 }, heavyblues: { pace: 2.7, fast: 10, breath: 1.6, bend: .75, late: 12 }, melodicprog: { pace: 3.8, runs: 1.2, bend: .45, push: .7, late: 5 }, prog70s: { pace: 3.2, fast: 10, runs: .9, breath: 1.3, bend: .55, peak: 'cry', late: 5, loose: 1.5, push: .7 }, doom: { pace: 2.6, fast: 9, runs: .4, breath: 1.4, five: .5, bend: .7, peak: 'cry', late: 8 }, thrash: { pace: 6, runs: 2.4, breath: .8 }, powermetal: { pace: 5.4, runs: 2.4 }, blackmetal: { pace: 4, runs: 1, bend: .1 }, death: { pace: 5.6, inside: 2.4, runs: 2.2 }, ballad: { pace: 2.2, fast: 7, breath: 1.6, push: .7 }, synthwave: { pace: 3.2, runs: 1.2, bend: .3 }, slowblues: { pace: 2.7, fast: 10, breath: 1.7, bend: .7 }, stoner: { pace: 3 }, reggae: { pace: 2, fast: 7, breath: 1.7 }, bluegrass: { pace: 6.5, fast: 11, breath: .7, bend: .08 }, celtic: { pace: 5, breath: .8, bend: .04, inside: 5 }, country: { pace: 3.6, bend: .35 } };
/** Where the thoughts of four bars begin and end, in beats, and what each one does with the idea. `open` ends on a question. */
const SENTENCE = {
  ask: [[0, 6.5, 'idea', 1], [8, 14.5, 'answer', 0]], build: [[0, 3.2, 'idea', 1], [4, 7.4, 'again', 1], [8, 15, 'on', 0]], long: [[0, 13.5, 'line', 0]], echo: [[0, 5.2, 'idea', 1], [6.5, 9.4, 'cut', 1], [10.5, 15, 'line', 0]],
  late: [[2, 8.5, 'line', 1], [10, 15, 'answer', 0]], press: [[0, 3, 'cut', 1], [3.5, 6.5, 'cut', 1], [7, 14.5, 'on', 0]], top: [[0, 7.4, 'climb', 1], [7.5, 14, 'peak', 0]], home: [[0, 5.5, 'idea', 1], [7.5, 13, 'home', 0]],
  crown: [[0, 5.4, 'climb', 1], [5.6, 9.6, 'peak', 1], [10.6, 15, 'home', 0]], // a short solo has to climb, arrive and say goodbye in one go
};
/**
 * How people sit in a swung beat, measured on 361 solos (Weimar Jazz Database, ODbL) at each tempo: how late a note on the beat is, and where the note between the beats falls. In parts of a beat.
 * A pair comes out nearly even, about 1.1 to 1, a little behind the band. The drummer's 2 to 1 is the drummer's. Triplets sit half as far back, and four to a beat are played dead on it.
 */
const SWUNG = [[80, .061, .564], [115, .085, .598], [145, .081, .609], [180, .08, .611], [220, .056, .583], [260, .042, .566], [340, .004, .523]];
const swung = bpm => { const L = SWUNG, i = L.findIndex(x => x[0] >= bpm); if (i <= 0) return i ? L.at(-1).slice(1) : L[0].slice(1); const [a, b] = [L[i - 1], L[i]], k = (bpm - a[0]) / (b[0] - a[0]); return [1, 2].map(j => a[j] + (b[j] - a[j]) * k); };
/** What may follow what inside one swung beat: a pair, a triplet, or four. */
const NEXT = { 0: [6, 8, 12], 6: [12, 18], 8: [16], 12: [18] };
/** How long people hold the last note of a phrase and how long they are then silent, in beats: the 0, 10, 25, 50, 75, 90 and 100% marks of 4,570 phrases (Weimar Jazz Database; GuitarSet, CC BY 4.0). */
const HELD = { swing: [.15, .26, .38, .6, 1.08, 1.72, 2.6], rock: [.15, .25, .38, .6, 1.42, 2.1, 3], funk: [.15, .24, .33, .5, 1.4, 2.3, 3], folk: [.15, .2, .32, .62, 1.6, 2.3, 3], latin: [.2, .31, .48, .89, 2, 2.9, 3.6] };
const REST = { swing: [.6, 1, 1.3, 1.9, 2.9, 4.2, 5.5], rock: [.3, .45, .75, 1.15, 1.85, 2.5, 4], funk: [.3, .4, .75, 1.05, 1.65, 2.4, 4], folk: [.2, .35, .55, .9, 1.35, 2.1, 3.5], latin: [.4, .55, .9, 1.25, 1.85, 2.5, 4] };
const draw = (L, x) => { const M = [0, .1, .25, .5, .75, .9, 1], i = Math.max(1, M.findIndex(m => m >= x)); return L[i - 1] + (L[i] - L[i - 1]) * (x - M[i - 1]) / (M[i] - M[i - 1]); };
export class Story {
  /** strict: nobody leaves the scale. theme: the song's own tune, if a solo should grow out of it. */
  constructor({ fluent, score, seed = 1, way = 'rock', range = null, strict = false, theme = null, tries = 36 }) {
    const st = score.styleObj, w = { ...(TELLERS[way] || TELLERS.rock), ...(SPEAKS[st.id] === way ? TWISTS[st.id] : null) }; Object.assign(this, { f: fluent, score, seed, way, w, strict, theme, tries, key: score.chart.key, bps: score.bpm / 60, range: range || [w.range[0], Math.min(w.range[1], 64 + (st.tune || 0) + 21)], said: [], idea: null, past: [] });
    this.trip = st.grid === 3 || !!score.chart.m.comp; this.scale = new Float32Array(12); for (const s of this.key.scale) this.scale[s.pc] = 1; this.minor = this.key.scale.some(x => mod(x.pc - this.key.pc) === 3); this.memo = new Map(); this.h = fluent.start();
    this.talk = !!score.taste?.talk; this.jazz = !!score.taste?.time && st.swing === 'jazz' && !score.chart.m.comp; if (this.jazz) { this.lay = swung(score.bpm); this.ride = swingOf(st, score.bpm); } if (this.talk) Object.assign(this.w, { pace: this.w.pace * (way === 'jazz' ? 1.28 : ['metal', 'alt'].includes(way) ? 1.05 : 1.15), ...(strict ? {} : { inside: way === 'jazz' ? .3 : this.w.inside * .62 }) });
  }
  /** The notes of the scale that colour this chord without fighting it: ninths, thirteenths, a fourth over minor. */
  colours(u) { return u.colour ||= new Set([...Array(12).keys()].filter(p => !u.tones[p] && u.cost[p] <= .3 && this.scale[p] && !u.tones[mod(p - 1)])); }
  chord(t) { return this.score.tl.at(clamp(Math.round(t), 0, this.score.len - 1)).c; }
  /** The harmony at one moment, as the learned player reads it, and what each of the twelve notes costs here. */
  under(t) {
    const c = this.chord(t); let x = this.memo.get(c); if (x) return x; const tones = new Float32Array(12), cost = new Float32Array(12); if (!c.nc) for (const p of c.tones) if (!/9|11|13/.test(p.deg)) tones[p.pc] = 1; const sc = new Set(scaleFor(c, this.key).map(s => s.pc)), five = new Set(PENT[this.minor || c.third === 'b3' && this.key.pc === c.root ? 'minor' : 'major'].map(i => mod(i + this.key.pc)));
    if (this.way === 'blues' && !this.minor) for (const i of PENT.minor) five.add(mod(i + this.key.pc)); const home = new Set(this.key.scale.map(s => s.pc));
    for (let p = 0; p < 12; p++) { const inside = this.strict ? home.has(p) : sc.has(p) || c.pcs?.has(p); cost[p] = inside ? five.has(p) ? -this.w.five : 0 : five.has(p) && !this.strict ? .25 : this.strict ? 99 : this.w.inside; }
    const g = c.nc ? [] : guides(c).map(d => c.tones.find(q => q.deg === d)?.pc); x = { root: c.nc ? -1 : c.root, tones, cost, guide: new Set(g), c }; this.memo.set(c, x); return x;
  }
  /** Say something from beat a to about beat z. Returns the best of many tries. */
  speak(p, r) { return done(this.speaking(p, r)); }
  *speaking(p, r) {
    const { f, w } = this, flow = p.flow || (() => 1), how = { kind: w.ear, bpm: this.score.bpm, dens: p.dens, reg: null }, minStep = 24 * this.bps / w.fast, all = [], [lo, hi] = [this.range[0], Math.min(this.range[1], p.top ?? 99)], t0 = this.t0, lead = p.like?.notes;
    for (let k = 0; k < this.tries; k++) { yield;
      let h = this.h, q = p.a, m = null, N = [], lp = 0, dead = false, prev = this.last; const temp = .82 + .3 * (k / this.tries), goalN = Math.max(3, p.dens * (p.z - p.a) / 24 * (flow(.15) + flow(.5) + flow(.85)) / 3);
      { // where it starts
        const u = this.under(t0 + q * Q), want = p.reg + r.range(-3, 3); let best = null; for (let x = lo; x <= hi; x++) { if (u.cost[mod(x)] > .5) continue; const v = Math.abs(x - want) * .28 + (u.tones[mod(x)] ? 0 : 1) + u.cost[mod(x)] + r() * 1.6 + (prev ? Math.max(0, Math.abs(x - prev.m) - 7) * .12 : 0); if (!best || v < best.v) best = { v, m: x }; } if (!best) break; m = best.m; if (lead && p.like.start != null) { let x = this.near(p.like.start + (p.like.lift || 0), q); if (x != null && p.sing && q % 48 === 0 && !u.tones[mod(x)]) x = [1, -1, 2, -2, 3, -3].map(d => x + d).find(y => u.tones[mod(y)] && y >= lo && y <= hi) ?? x; if (x != null) m = x; }
      }
      let slot = prev ? clamp(Math.floor(q / 24) - Math.floor(prev.q / 24), 0, 7) * 12 + place(q) : place(q), iv = prev ? clamp(fold(m - prev.m), -14, 14) : 0, len = prev ? prev.len : 3;
      for (let i = 0; i < 64; i++) {
        const n = { q, m, slot, iv, len, a: .55, first: !prev && !i }, u = this.under(t0 + q * Q); how.dens = p.dens * flow(clamp((q - p.a) / (p.z - p.a), 0, 1)); how.reg = p.shape ? p.reg + p.shape((q - p.a) / (p.z - p.a)) : p.reg; h = f.hear(h, n, u, this.scale, how); N.push({ q, m }); if (m > hi || m < lo) dead = true;
        const copy = lead && i + 1 < lead.length ? lead[i + 1] : null; let nq = null; if (q >= p.z - 3) break;
        const S = soft(f.when(h), temp), P = new Float32Array(96), b0 = Math.floor(q / 24); let s = 0;
        for (let j = 0; j < 96; j++) { const g = GRID[j % 12], x = (b0 + Math.floor(j / 12)) * 24 + g, d = x - q; if (d < minStep - .6 || d > (p.gap ?? 44) || x > p.z + 1) continue; if (this.jazz ? !(Math.floor(x / 24) === Math.floor(q / 24) ? NEXT[mod(q, 24)] || [] : [0, 6, 8, 12]).includes(g) : this.trip ? ![0, 8, 12, 16].includes(g) || g === 12 && q > x - 12 && q % 24 || (g === 8 || g === 16) && q % 24 === 12 && q > x - 13 : (g === 8 || g === 16 || g === 4 || g === 20) && !p.threes && w.ear !== 'swing') continue; if (g % 6 === 3 && (p.sing || q % 6 !== 3 && d !== 3 && d !== 9)) continue; P[j] = S[j] * (x > p.z - 7 && x % 24 === 0 && !this.talk ? 1.6 : 1) * (this.talk && g % 12 === 6 ? this.jazz ? .7 : w.ear === 'funk' ? .6 : .5 : 1); s += P[j]; }
        if (copy) { nq = q + copy.dq; const j = clamp(Math.floor(nq / 24) - b0, 0, 7) * 12 + place(nq); if (place(nq) < 0 || nq > p.z + 1) break; slot = j; lp += Math.log(Math.max(S[j], .02)) * .5 + Math.log(.6) * .5; } else { if (s < 1e-4) break; let x = r() * s, j = 0; while (j < 95 && (x -= P[j]) > 0) j++; while (!P[j] && j) j--; slot = j; nq = (b0 + Math.floor(j / 12)) * 24 + GRID[j % 12]; lp += Math.log(S[j] + 1e-4); }
        const D = f.length(h, slot, q), dq = nq - q; let dl = 0; { let b = -1e9; for (let j = 0; j < 10; j++) { const over = j > lengthOf(dq / 24 * 1.12); const v = D[j] - (over ? 9 : 0); if (v > b) { b = v; dl = j; } } } N.at(-1).len = dl; N.at(-1).dq = dq;
        const u2 = this.under(t0 + nq * Q), M = soft(f.move(h, f.land(m, q, nq, u2, this.under(t0 + (nq + 12) * Q), this.scale), dl), temp), W = new Float32Array(29); let ws = 0, want = copy ? this.step(m, copy.st, u2) - m : 0; const far = nq > p.z - 14;
        for (let j = 0; j < 29; j++) { const y = m + j - 14; if (y < lo || y > hi || u2.cost[mod(y)] > 50) continue; let v = M[j] * Math.exp(-u2.cost[mod(y)] * (dq >= 12 || far ? 1.25 : .8)); if (copy) v = (v + .004) * Math.exp(-Math.abs(j - 14 - want) * 1.1); if (far && this.talk) { const pc = mod(y), ok = p.colour ? this.colours(u2).has(pc) : u2.tones[pc]; if (!ok) v *= .5; } else if (far) { const ok = p.open ? r.chance(.35) || u2.tones[mod(y)] || u2.guide.has(mod(y)) || this.scale[mod(y)] && mod(y - this.key.pc) === 2 : u2.tones[mod(y)]; if (!ok) v *= .3; } if (j === 14 && dq <= (this.talk ? 12 : 8)) v *= .5; W[j] = v; ws += v; }
        if (ws < 1e-9) { dead = true; break; } let x = r() * ws, j = 0; while (j < 28 && (x -= W[j]) > 0) j++; if (W[j] < 1e-7) j = W.indexOf(Math.max(...W)); iv = j - 14; lp += Math.log(M[j] + 1e-4); m += iv; q = nq; len = dl;
      }
      if (dead || N.length < 3) continue; const v = this.judge(N, p, lp / (N.length - 1), goalN); all.push({ v, N, h, lp: lp / (N.length - 1) });
    }
    all.sort((a, b) => b.v - a.v); return all[0] || null;
  }
  /** Is this worth saying? Not the likeliest phrase, which is dull, but one that makes sense, goes where it should and has a face of its own. */
  judge(N, p, lp, goalN) {
    const e = N.at(-1), u = this.under(this.t0 + e.q * Q), L = N.length, ms = N.map(n => n.m), top = Math.max(...ms), low = Math.min(...ms), iv = ms.slice(1).map((m, i) => m - ms[i]), dq = N.slice(0, -1).map(n => n.dq); let v = -Math.max(0, -3.4 - lp) * 1.4 - Math.max(0, lp + 1.9) * .8;
    const pc = mod(e.m), tone = u.tones[pc], root = pc === u.root; if (this.talk) { const c = this.colours(u).has(pc); v += p.close ? (tone ? .9 : -.9) + (pc === this.key.pc ? .7 : 0) : p.colour ? c ? .9 : tone ? .25 : -.7 : tone ? .7 + (u.guide.has(pc) ? .1 : 0) : c ? .1 : -.8; const all = N.filter(n => this.under(this.t0 + n.q * Q).tones[mod(n.m)]).length / L; v -= Math.max(0, all - .5) * 2.1; } else v += p.open ? (tone ? .5 : .35) + (root ? -.5 : 0) + (u.guide.has(pc) ? .35 : 0) : (tone ? 1 : -1.4) + (root ? .5 : 0) + (p.close && pc === this.key.pc ? .8 : 0);
    v -= Math.abs(Math.log(L / goalN)) * 1.1; v -= Math.abs(e.q - p.z) / 24 * .35; if (!this.talk && !p.open && e.q % 24 !== 0 && this.w.push > .5) v -= .35;
    v -= Math.max(0, (this.talk ? Math.min(15, 5 + L) : 8) - (top - low)) * .14 + Math.max(0, top - low - 19) * .1; const at = ms.indexOf(top) / Math.max(1, L - 1); if (p.peak) v += (top >= (p.top ?? 99) - 2 ? 1.2 : 0) + at * .6; else if (at === 0 && L > 5) v -= .25;
    // People land between the beats two times out of three.
    // Long and short belong together: a phrase of equal notes is an exercise, unless it is meant to run.
    const kinds = new Set(dq).size; v += Math.min(3, kinds) * .16; let same = 0, run = 1; for (let i = 1; i < dq.length; i++) { run = dq[i] === dq[i - 1] ? run + 1 : 1; same = Math.max(same, run); } v -= Math.max(0, same - (this.way === 'metal' || this.way === 'jazz' ? 12 : 4)) * .14; { const lg = dq.map(x => Math.log2(x)), mu = lg.reduce((a, b) => a + b, 0) / Math.max(1, lg.length), sd = Math.sqrt(lg.reduce((a, b) => a + (b - mu) ** 2, 0) / Math.max(1, lg.length)); v += .55 * Math.min(1, sd); } v -= Math.max(0, N.filter(n => n.q % 24 === 0).length / L - .36) * 1.3; if (dq.some(x => x >= 18)) v += .2;
    let pong = 0; for (let i = 3; i < L; i++) if (ms[i] === ms[i - 2] && ms[i - 1] === ms[i - 3]) pong++; v -= Math.max(0, pong - 1) * .3; let rep = 0; for (let i = 1; i < L; i++) if (ms[i] === ms[i - 1]) rep++; v -= Math.max(0, rep - 3) * .15; for (let i = 0; i + 1 < iv.length; i++) if (Math.abs(iv[i]) >= 7 && iv[i] * iv[i + 1] > 0 && Math.abs(iv[i + 1]) > 2) v -= .35;
    // Strong beats carry the harmony more often than not, but not always: only safe notes sound like nobody is home.
    const S = N.filter(n => n.q % 24 === 0), on = S.length ? S.filter(n => this.under(this.t0 + n.q * Q).tones[mod(n.m)]).length / S.length : .6; v -= this.talk ? Math.max(0, .3 - on) * 1.2 + Math.max(0, on - .7) * (S.length > 3 ? .9 : .3) : Math.max(0, .45 - on) * 1.6 + Math.max(0, on - .92) * .35 * (S.length > 3);
    // A note from outside is a step on the way somewhere. Held, it is a mistake.
    for (let i = 0; i < L; i++) if (this.under(this.t0 + N[i].q * Q).cost[mod(ms[i])] >= .6) v -= i === L - 1 ? 2 : N[i].dq >= 17 ? 1.5 : N[i].dq >= 12 ? .5 : 0;
    if (p.sing) { const st = iv.filter(x => Math.abs(x) <= 2).length / Math.max(1, iv.length), big = iv.filter(x => Math.abs(x) >= 7).length; v += .9 * Math.min(.75, st) - Math.max(0, top - low - 12) * .2 - Math.max(0, big - 1) * .5 - (dq.length && Math.min(...dq) < 6 ? .5 : 0) + (dq.some(x => x >= 24) ? .3 : 0); }
    if (p.like) v += p.like.w * this.alike(N, p.like.notes) - (p.same && this.alike(N, p.like.notes) > .97 ? .6 : 0); else for (const o of this.past.slice(-4)) v -= Math.max(0, this.alike(N, o) - .55) * 1.4; return v;
  }
  /** Same rhythm and same direction, note for note from the start. */
  alike(N, O) { const n = Math.min(N.length, O.length) - 1; if (n < 2) return 0; let s = 0; for (let i = 0; i < n; i++) { const a = N[i].dq, b = O[i + 1]?.dq ?? O[i].dq, x = N[i + 1].m - N[i].m, y = O[i + 1].iv ?? (O[i + 1].m - O[i].m); s += (a === b ? .5 : Math.abs(a - b) <= 6 ? .2 : 0) + (Math.sign(x) === Math.sign(y) ? .3 : 0) + (Math.abs(x - y) <= 1 ? .2 : 0); } return s / n; }
  near(m, q) { const u = this.under(this.t0 + q * Q); for (const d of [0, -1, 1, -2, 2, -3, 3]) if (u.cost[mod(m + d)] <= .3 && m + d >= this.range[0] && m + d <= this.range[1]) return m + d; return null; }
  /** So many notes of the scale up or down from here. */
  step(m, st, u) { let k = Math.abs(st), d = Math.sign(st), x = m; for (let i = 0; k && i < 24; i++) { x += d; if (u.cost[mod(x)] <= .3) k--; } return x; }
  /** Remember a phrase as steps, so it can be said again over other chords. */
  keep(N) { const O = [{ dq: 0, st: 0, iv: 0 }]; for (let i = 1; i < N.length; i++) { const u = this.under(this.t0 + N[i].q * Q), d = N[i].m - N[i - 1].m; let st = 0; for (let x = N[i - 1].m; x !== N[i].m;) { x += Math.sign(d); if (u.cost[mod(x)] <= .3) st += Math.sign(d); } if (!st && d) st = Math.sign(d); O.push({ dq: N[i].q - N[i - 1].q, st, iv: d }); } return O; }
  /** The start of the song's tune, as an idea to talk about. */
  borrow(h) { const L = h?.notes?.filter(n => n.t < 4 * T); if (!L || L.length < 3) return null; const N = L.map(n => ({ q: Math.round(n.t / Q / 6) * 6 })), O = [{ dq: 0, st: 0, iv: 0 }]; for (let i = 1; i < L.length && i < 7; i++) { const dq = N[i].q - N[i - 1].q; if (dq <= 0) return null; const iv = L[i].iv ?? 0; O.push({ dq, st: Math.sign(iv) * Math.max(iv ? 1 : 0, Math.round(Math.abs(iv) / 2)), iv }); } return { notes: O, start: h.first ?? null, at: N[0].q % 96 }; }

  /** A pattern carried up or down the scale, the part of the language that heavy players practice and horn players don't. One scale at a time: the chord's own, or the five notes a blues or rock player runs on. */
  run(p, r) {
    const cap = this.w.fast / this.bps, per = (this.trip ? [6, 3] : [6, 4, 3]).find(x => x <= cap && !(x === 6 && r.chance(.4))) || 2, dq = 24 / per, up = p.up ?? r.chance(.65), pat = r.pick(per === 3 || per === 6 ? [[0, 1, 2], [0, 1, 2, 3, 2, 1], [2, 1, 0], [0, 2, 1]] : [[0, 1, 2, 3], [0, 1, 2, 1], [0, 2, 1, 3], [3, 2, 1, 0], [0, 1, 2, 0]]), beats = Math.min(6, Math.floor((p.z - p.a) / 24)), n = beats * per, u0 = this.under(this.t0 + p.a * Q), five = this.w.five ? new Set(PENT[this.minor ? 'minor' : 'major'].map(i => mod(i + this.key.pc))) : null, here = five && [...five].every(x => this.scale[x]) ? five : new Set(this.strict ? this.key.scale.map(s => s.pc) : scaleFor(u0.c, this.key).map(s => s.pc)), mode = { cost: Float32Array.from(this.scale, (x, i) => here.has(i) ? 0 : 9) }; let base = clamp(Math.round(p.reg) + (up ? -9 : 6), this.range[0] + 2, this.range[1] - 5); while (mode.cost[mod(base)]) base++; for (const d of [0, -1, 1, -2, 2]) { const b = d ? this.step(base, d, mode) : base, m = this.step(b, pat[0], mode); if (u0.tones[mod(m)] && b >= this.range[0]) { base = b; break; } }
    const hi = Math.min(this.range[1], Math.floor(p.top ?? 99)), N = []; let dir = up ? 1 : -1; for (let i = 0; i < n; i++) { const g = Math.floor(i / pat.length), j = pat[i % pat.length]; if (i && i % pat.length === 0) { const nx = this.step(base, dir, mode); if (nx + 6 > hi || nx - 2 < this.range[0]) dir = -dir; base = this.step(base, dir * (r.chance(.15) ? 2 : 1), mode); } let m = this.step(base, j, mode); while (m > hi) m = this.step(m, -1, mode); N.push({ q: p.a + i * dq, m, dq, len: lengthOf(dq / 24), run: 1 }); void g; }
    const q = p.a + beats * 24, last = N.at(-1), goal = this.goal(q, last.m + (dir > 0 ? 3 : -2), hi, p); N.at(-1).dq = q - last.q; N.push({ q, m: goal }); return { N, run: true };
  }
  goal(q, near, hi, p = {}) { const u = this.under(this.t0 + q * Q); let best = null; for (let m = this.range[0]; m <= hi; m++) { const pc = mod(m); if (!u.tones[pc] && u.root >= 0) continue; if (u.cost[pc] > .5) continue; const v = Math.abs(m - near) + (p.close && pc !== this.key.pc ? 2 : 0) + (u.guide.has(pc) ? -.8 : 0); if (!best || v < best.v) best = { v, m }; } return best?.m ?? this.near(near, q) ?? near; }

  /** A whole solo between two moments. */
  play(from, to, o) { return done(this.playing(from, to, o)); }
  *playing(from, to, { space = .5, e = .6, name = 'solo' } = {}) {
    const r = rng(this.seed, 'story', name, from), tl = this.score.tl, b0 = tl.barAt(from), bar = Math.round(b0.len / Q), group = bar * 4, whole = Math.round((to - from) / Q), k = bar / 96, out = [], { w } = this; this.t0 = from; const quote = this.borrow(this.theme); if (this.idea == null && quote && r.chance(.7)) this.idea = { ...quote, from: 'tune' };
    const slow = this.bps < 1.35, G = Math.max(1, Math.round(whole / group)), top = this.range[1], P = []; const each = slow ? 2 : 1; // at a slow tempo a sentence takes two bars
    for (let g = 0; g < G; g++) for (let s = 0; s < each; s++) {
      const n = G * each, i = g * each + s, x = (i + .5) / n, peak = n > 2 && i === Math.min(n - 2, Math.round(n * .72 - .5)), last = i === n - 1, kind = n === 1 ? r.pick(['ask', 'build', 'echo', 'crown'], [3, 2, 1.5, 1]) : last ? n === 2 ? 'crown' : 'home' : peak ? 'top' : i === 0 ? r.pick(['ask', 'build', 'echo'], [3, 3, 1.5]) : r.pick(['build', 'long', 'late', 'press', 'ask', 'echo'], [2, 2.4 * (w.pace > 3 ? 1.3 : .7), 1.4 * w.breath, 1.2, 1, 1]); const arc = kind === 'crown' ? .9 : x < .72 ? .15 + .85 * x / .72 : last ? .4 : .85;
      for (const [a, z, does, open] of SENTENCE[kind]) { const f = v => Math.round((g * group + (s + v / 16) * group / each) / 6) * 6; P.push({ a: f(a), z: f(z), does, open, arc, kind, i, last: last && does === 'home', peak: does === 'peak' }); }
    }
    let was = null; const cap = top - 5 + 0; if (this.talk) this.vary(P, r);
    for (const p of P) {
      if (p.a >= whole - 24) break; p.z = Math.min(p.z, whole - 12); if (this.talk) { if (!this.enter(p, r, space)) continue; } const prev = this.last; if (!this.talk) { const late = r.pick([0, 0, 0, 12, 24, -12, 6], [4, 2, 1, 2, 1, was ? 1.2 : 0, w.ear === 'funk' ? 2 : .4]); p.a = Math.round((p.a + late) / 6) * 6; if (this.trip && p.a % 24) p.a = Math.round(p.a / 24) * 24; const busy = prev ? Math.max(prev.q + 9, (prev.end ?? prev.q) + 24 * (.12 + space * .7) * w.breath * (1.3 - p.arc * .5)) : -99; if (p.a < busy) p.a = Math.ceil(busy / (this.trip ? 24 : 12)) * (this.trip ? 24 : 12); if (p.z - p.a < 36) continue; }
      p.dens = clamp(w.pace / this.bps * (.72 + .62 * p.arc) * (.82 + .36 * e), .8, 5); p.reg = 62 + (this.range[0] - 55) * .5 + 10 * p.arc + r.range(-3, 3); p.top = p.peak ? top : cap - (1 - p.arc) * 5; p.close = p.last; p.gap = slow ? 34 : 46; p.threes = r.chance(w.ear === 'rock' ? .2 : .12); { const f = r.pick(['gather', 'burst', 'even', 'spill'], [3, 2.4, 1.2, 1.6]), c = r.range(.35, .7); p.flow = f === 'gather' ? x => .45 + 1.35 * x ** 1.3 : f === 'burst' ? x => .55 + 1.5 * Math.exp(-(((x - c) / .2) ** 2)) : f === 'spill' ? x => 1.6 - 1.15 * x : () => 1; }
      const u = this.idea, B = p.does; if (B === 'climb') { p.shape = x => -4 + 10 * x; p.dens *= 1.15; } else if (B === 'home') { p.shape = x => 3 - 8 * x; p.dens *= .8; } else if (B === 'peak') { p.reg = top - 6; p.dens *= w.peak === 'cry' ? .55 : 1; } else if (r.chance(.6)) { const s = r.pick([1, -1, 1]); p.shape = x => s * (this.talk ? 9 : 5) * Math.sin(Math.PI * x); }
      if (u && ['idea', 'again', 'answer', 'cut', 'home'].includes(B)) { const cut = B === 'cut' ? Math.max(3, Math.ceil(u.notes.length * .6)) : u.notes.length; p.like = { notes: u.notes.slice(0, cut), w: 1.1, start: u.start, lift: B === 'again' ? r.pick([2, 3, -2, 5]) : B === 'cut' ? r.pick([3, 5, 7]) : B === 'answer' ? r.pick([0, -2, 2]) : 0 }; if (p.arc > .55 && B !== 'home') p.like.lift += 4; p.same = B !== 'idea'; if (this.talk && B !== 'idea') this.change(p, u, r); }
      let c = null; if ((B === 'climb' || B === 'on') && r.chance(Math.min(.85, (B === 'climb' ? .3 : .14) * w.runs * (.6 + p.arc)))) c = this.run({ ...p, up: B === 'climb' || r.chance(.6) }, r); c ||= yield* this.speaking(p, r); if (!c && p.like) c = yield* this.speaking({ ...p, like: null }, r); if (!c) continue;
      const N = c.N; if (c.run) { let h = this.h, pv = prev; for (const n of N) { h = this.f.hear(h, { q: n.q, m: n.m, slot: pv ? clamp(Math.floor(n.q / 24) - Math.floor(pv.q / 24), 0, 7) * 12 + Math.max(0, place(n.q)) : 0, iv: pv ? clamp(fold(n.m - pv.m), -14, 14) : null, len: 1, a: .6, first: !pv }, this.under(this.t0 + n.q * Q), this.scale, { kind: w.ear, bpm: this.score.bpm, dens: p.dens, reg: n.m }); pv = n; } this.h = h; } else this.h = c.h;
      if (!this.idea && N.length >= 4) { const k = N.findIndex((n, i) => i >= 3 && (n.dq >= 18 || n.q - N[0].q >= 60)), O = this.keep(N.slice(0, Math.min(8, k < 0 ? 6 : k + 1))); this.idea = { notes: O, start: N[0].m, from: 'here' }; } else if (B === 'line' && r.chance(.3) && p.arc > .4) this.idea = { notes: this.keep(N.slice(0, 5)), start: N[0].m, from: 'here' }; // a new thought can become the subject
      const z = this.shape(N, p, r, out); this.past.push(this.keep(N)); this.last = { q: N.at(-1).q, m: N.at(-1).m, len: lengthOf(z), end: N.at(-1).q + z * 24 }; this.said.push({ src: `${this.way} ${c.run ? 'run' : B}`, by: 'g', kind: this.way, at: from + N[0].q * Q, back: !!p.like, tune: !!p.like && u?.from === 'tune' }); was = p;
    }
    this.last = this.last && { ...this.last, q: this.last.q - whole, end: (this.last.end ?? 0) - whole };
    for (const n of out) if (n.t + n.d > to) n.d = Math.max(60, to - n.t); return out.filter(n => n.t < to).sort((a, b) => a.t - b.t);
  }
  // ─── The way people talk ──────────────────────────────────────────────────
  /** Sentences of every length. Some are a remark of a few notes with silence round it, some run on through the next one. The first time an idea is said it is said shortly, so that it can be known again. */
  vary(P, r) { for (const [i, p] of P.entries()) { const x = r(); if (p.peak || p.last || !i) continue; if (x < .2) p.z = p.a + Math.round(r.range(1.2, 2.8) * 4) * 6; else if (x < (p.does === 'line' || p.does === 'on' ? .6 : .4)) p.z += Math.round(r.range(3, this.w.ear === 'swing' ? 15 : 10)) * 24; } }
  /** When the next one starts: after a silence as long as people leave, and more often between the beats than on one. */
  enter(p, r, space) {
    const prev = this.last, unit = this.trip ? 12 : 6, rest = draw(REST[this.w.ear] || REST.rock, r()) * (.3 + space) * (1.15 - .4 * p.arc) * (.7 + .3 * this.w.breath), free = prev ? Math.max(prev.q + 9, (prev.end ?? prev.q) + rest * 24) : 0; p.a = Math.max(p.a, free); p.a = Math.ceil(p.a / 12 - .01) * 12; if (p.a % 24 === 0 && !p.peak && r.chance(.62)) p.a += r.pick(unit === 12 || this.w.ear !== 'funk' ? [12, -12] : [12, 12, 6, -12, -6]); if (p.a < free - 7) p.a += 24; if (p.a < 0) p.a = 0;
    p.held = draw(HELD[this.w.ear] || HELD.rock, r()) * (1 + .4 * (this.w.push - .3)); if (p.peak) p.held = Math.max(p.held, r.range(1, 2.4)); if (p.last) p.held = Math.max(p.held, r.range(1, 2.8)); p.colour = !p.peak && !p.last && r.chance(.45); return p.z - p.a >= 30;
  }
  /** An idea that comes back is never quite what it was. The last change is not used twice in a row. */
  change(p, u, r) {
    const L = u.notes, sum = L.reduce((a, n) => a + n.dq, 0), can = ['lift', 'lift', 'turn', ...(L.length > 4 ? ['tail', 'tail'] : []), ...(sum <= 48 && sum * 2 <= p.z - p.a ? ['stretch'] : []), ...(!this.jazz && L.slice(1).every(n => n.dq >= 12 && n.dq % 12 === 0) || this.jazz && L.slice(1).every(n => n.dq >= 24 && n.dq % 24 === 0) ? ['squeeze'] : []), 'late', 'late'].filter(x => x !== this.changed), how = this.changed = r.pick(can), like = p.like;
    if (how === 'turn') { like.notes = like.notes.map(n => ({ ...n, st: -n.st, iv: -n.iv })); like.lift += 2; } else if (how === 'tail') { const k = Math.max(1, L.length - r.pick([3, 4])); like.notes = L.slice(k).map((n, i) => i ? n : { dq: 0, st: 0, iv: 0 }); like.lift += r.pick([0, 2, 4]); } else if (how === 'stretch') like.notes = like.notes.map(n => ({ ...n, dq: n.dq * 2 })); else if (how === 'squeeze') like.notes = like.notes.map(n => ({ ...n, dq: n.dq / 2 })); else if (how === 'late') { p.a += this.trip ? 12 : r.pick([6, 12]); } p.how = how;
  }
  /** Where each note of a swung phrase falls, in beats: the whole phrase leans a little, each hand wanders a little, and pairs are more even in some phrases than in others. */
  seat(N, r) {
    const [on, off] = this.lay, B = q => Math.floor(q / 24), by = new Map(), ms = 60000 / this.score.bpm; for (const n of N) (by.get(B(n.q)) || by.set(B(n.q), new Set()).get(B(n.q))).add(mod(n.q, 24)); const all = clamp((r() + r() + r() - 1.5) * 22, -24, 24) / ms, even = clamp(1 + (r() + r() - 1) * .9, .15, 1.9); let w = 0, was = -9;
    return N.map((n, i) => { const S = by.get(B(n.q)), g = mod(n.q, 24), four = S.has(6) || S.has(18), three = !four && (S.has(8) || S.has(16)); w = w * .25 + (r() + r() + r() - 1.5) * 26 / ms; const x = B(n.q) + (four ? .01 + g / 24 : three ? on * .55 + g / 24 : g ? .5 + (off - .5) * even : on) + (four ? .4 : 1) * all + w + (i ? i === N.length - 1 ? -5 : 0 : 5) / ms; was = Math.max(x, was + .06); return { x: was, g: g === 12 && !four ? 16 : g }; });
  }
  /** From notes to a performance: how long, how hard, and what the left hand does. */
  shape(N, p, r, out) {
    const { w } = this, L = N.length, ms = N.map(n => n.m), top = Math.max(...ms), mean = ms.reduce((a, b) => a + b, 0) / L, HOLD = [.13, .22, .32, .46, .68, 1, 1.5, 2.2, 3.2, 4.4], end = N.at(-1); let held = 0;
    const room = Math.max(.5, (p.peak ? 3.2 : p.last ? 3 : p.open ? 1.1 : 2) * (.8 + .5 * r())), push = p.peak || p.last || r.chance(w.push * (p.open ? .5 : 1)); held = push ? room : r.pick([.22, .35, .55, .8]); held = Math.max(.25, held); if (this.talk && p.held) held = p.held; const tilt = this.talk && !this.jazz ? clamp((r() + r() + r() - 1.5) * 13 * w.loose, -20, 24) : 0; const flat = [], seat = this.jazz ? this.seat(N, r) : null;
    N.forEach((n, i) => {
      const at = this.t0 + (this.trip && n.q % 24 === 12 ? n.q + 4 : n.q) * Q, nx = N[i + 1], beat = n.q % 24 === 0, bar = n.q % 96 === 0; let d = i === L - 1 ? held : Math.min(HOLD[n.len ?? 3], n.dq / 24); if (nx && d > n.dq / 24 * .74) d = n.dq / 24 * .97; if (nx && !n.run && n.dq >= 6 && r.chance(.06 + .05 * w.loose)) d = Math.max(.12, n.dq / 24 * r.range(.5, .8)); const up = i ? n.m - N[i - 1].m : 0, x = i / Math.max(1, L - 1);
      // Some notes are let go early. Real players' soft and hard notes are 17 dB apart, and a rule explains only an eighth of it (measured on 15,435 notes of GuitarSet). The rule is here: up is louder, so are the beat, the first word, a leap and a note that falls. The rest is the hand.
      const lean = nx ? nx.m < n.m : false; this.hand = (this.hand || 0) * .15 + (r() + r() + r() - 1.5) * 4 * w.loose; let db = 1.4 * clamp((n.m - mean) / 6, -1.6, 1.6) + (beat ? 1 : 0) + (q3(n.q) ? .6 : 0) + (n.m === top ? .7 : 0) + (up >= 4 ? 1.1 : 0) + (i === 0 ? 1.2 : 0) + (lean ? .8 : 0) + (d > .6 ? .8 : 0) - (n.dq < 8 && !beat ? 1.2 : 0) + this.hand + 3.2 * (p.arc - .6) + (p.peak ? 1.5 : 0) - 1.2 - (p.last ? 1.5 * x : 0); const a = .74 * 10 ** (db / 18);
      if (seat) { // the note is written on the band's grid and says for itself how far from there it falls
        const s = seat[i], z = seat[i + 1], t = this.t0 + (Math.floor(n.q / 24) * 24 + s.g) * Q, b0 = this.t0 / T, here = b0 + s.x, long = z ? Math.min((z.x - s.x) * (r.chance(s.g ? .1 : .04) ? r.range(.35, .6) : clamp(.88 + (r() + r() - 1) * .14, .72, 1)), z.x - s.x > .9 ? Math.max(.45, HOLD[n.len ?? 3]) : 9) : held, end = unwarp(here + long, 3, this.ride), u = this.under(t), low = [1, 2].find(k => u.cost[mod(n.m - k)] <= .3) || 0, o = { t, d: Math.max(70, Math.round(end - t)), m: n.m, a: clamp(a, .13, 1), off: Math.round((here - warp(t, 3, this.ride)) * 60000 / this.score.bpm), placed: 1, g: '', by: 0, vib: long >= .62 ? w.vib * (long > 1.2 ? 1 : .8) : 0 };
        if (n.m >= 62 && low && long >= .62 && r.chance(w.bend)) { o.g = 'u'; o.by = low; } if (i && Math.abs(up) <= 4 && up && N[i - 1].dq <= 12 && !beat && !o.g && r.chance(.45)) o.leg = 1; flat.push(o); return;
      }
      const o = { t: at, d: Math.max(70, Math.round(d * T)), m: n.m, a: clamp(a, .13, 1), off: Math.round((this.sway = this.talk ? (this.sway || 0) * .25 + (r() + r() + r() - 1.5) * 16 * w.loose : (this.sway || 0) * .55 + (r() + r() - 1) * 9 * w.loose / 1.6) + (i < 3 ? 6 - 2 * i : 0) + w.late + tilt), g: '', by: 0, vib: 0 }; const u = this.under(at), low = [1, 2].find(k => u.cost[mod(n.m - k)] <= .3) || 0, long = d >= .62; if (long) o.vib = w.vib * (d > 1.2 ? 1 : .8);
      if (n.m >= 62 && low && !n.run) { if (long && r.chance(w.bend * (n.m === top ? 1.25 : .8))) { o.g = d > 1.3 && i < L - 1 ? r.pick(['u', 'b'], [2, 1]) : 'u'; o.by = low; } else if (i && up > 0 && up === low && d >= .3 && r.chance(w.bend * .4)) { o.g = 'u'; o.by = low; o.quick = 1; } }
      if (p.peak && i === L - 1 && low && n.m >= 62 && w.bend > .3) { o.g = 'u'; o.by = low; }
      if (i && Math.abs(up) <= 4 && up && N[i - 1].dq <= 9 && !beat && !o.g && r.chance(.5)) o.leg = 1; flat.push(o);
    }); out.push(...flat); return held;
  }
}
/** The third beat of the bar. */
const q3 = q => mod(q, 96) === 48;
/** Do it all now. The generators exist so a band that is already playing can think a little at a time. */
const done = g => { let r = g.next(); while (!r.done) r = g.next(); return r.value; };
const fold = d => { while (d > 14) d -= 12; while (d < -14) d += 12; return d; };
export { KINDS };
