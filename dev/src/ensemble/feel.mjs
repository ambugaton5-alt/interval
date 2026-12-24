// From written time to performed time. One swing for the whole band, small personal
// placements, and a slow shared drift instead of dice on every note.
import { T, rng } from './theory.mjs';
const SR = 48000;

/** Ride swing holds near 2.2:1 until about 170 bpm, then straightens (Honing & de Haas 2008). */
export function swingOf(style, bpm) {
  if (style.swing !== 'jazz') return style.swing || (style.grid === 3 ? 2 : 1);
  const beat = 60000 / bpm; return beat >= 350 ? 2.2 : Math.max(1.3, 2.2 - (350 - beat) / 100 * .9);
}
export function warp(t, grid, r) {
  const b = Math.floor(t / T), x = (t - b * T) / T;
  if (grid === 3) { const p = r / (1 + r), y = x <= 2 / 3 ? x * p * 1.5 : p + (x - 2 / 3) * 3 * (1 - p); return b + y; }
  if (r === 1) return t / T; const h = x < .5 ? 0 : .5, u = (x - h) * 2, p = r / (1 + r); return b + h + (u <= .5 ? u * 2 * p : p + (u - .5) * 2 * (1 - p)) / 2;
}
/** The other direction: which written moment a performed beat belongs to. */
export function unwarp(b, grid, r) {
  const k = Math.floor(b), y = b - k, p = r / (1 + r); if (grid === 3) return (k + (y <= p ? y / p * 2 / 3 : 2 / 3 + (y - p) / (1 - p) / 3)) * T;
  if (r === 1) return b * T; const h = y < .5 ? 0 : .5, u = (y - h) * 2; return (k + h + (u <= p ? u / p * .5 : .5 + (u - p) / (1 - p) * .5) / 2) * T;
}
const level = e => .85 + .17 * e;

/** Loudness grows through a section change, never at it. */
export function arc(score) {
  const S = score.sections; return t => {
    let i = 0; while (i + 1 < S.length && S[i + 1].at <= t) i++;
    const a = level(S[i].e), n = S[i + 1]; if (!n) return a; const len = Math.min(S[i].end - S[i].at, 2 * score.chart.m.len), u = (t - (S[i].end - len)) / len;
    return u <= 0 ? a : a + (level(n.e) - a) * u * u * .75;
  };
}

export class Clock {
  constructor(score, { exact = false, from = 0 } = {}) {
    const st = score.styleObj, bpm = score.bpm; exact ||= !!st.exact; Object.assign(this, { bpm, exact, st, grid: score.chart.m.comp ? 3 : st.grid, r: score.chart.m.comp ? 2 : exact ? (st.grid === 3 ? 2 : 1) : swingOf(st, bpm), beat: 60 / bpm, seed: score.seed, from });
    this.drift = [0]; const g = rng(score.seed, 'drift'); this.g = g; this.own = {};
  }
  slow(k, who) { // correlated wander, a few milliseconds, clamped
    const a = who ? (this.own[who] ||= { v: [0], g: rng(this.seed, 'drift', who) }) : (this.sh ||= { v: [0], g: this.g }), sd = who ? 1.5 : 1.9;
    while (a.v.length <= k) { const n = a.g() + a.g() + a.g() - 1.5; a.v.push(Math.max(-8, Math.min(8, a.v.at(-1) * .92 + n * sd))); } return a.v[k];
  }
  /** Seconds at which a written tick sounds for this player. */
  at(t, who = null, off = 0) {
    const b = warp(t, this.grid, this.r) * this.beat; if (this.exact) return b;
    const k = Math.max(0, Math.floor(t / T)), u = t / T - k; let ms = off + this.slow(k) * (1 - u) + this.slow(k + 1) * u;
    if (who && who !== 'drums') ms += this.slow(k, who) * .6 + (this.st.lag?.[who.replace(/[\dR]$/, '')] ?? 3);
    return b + ms / 1000;
  }
}

/** One written note becomes one performed event. Live play and export both use this. */
export class Performer {
  constructor(score, { exact = false, lead = .12, id = 0 } = {}) { this.exact = exact ||= !!score.styleObj.exact; Object.assign(this, { score, lead, id, ck: new Clock(score, { exact }), dyn: arc(score), hands: {}, drum: new Map() }); }
  /** Where this player leans, and how hard they hit. */
  who(ch) { return this.score.crew?.[ch.replace(/R$/, '')] || null; }
  hear(ns) { for (const n of ns) if ('KS'.includes(n.lane)) this.drum.set(n.t, n.off || 0); }
  /** `base` is where this pass of a loop begins, in seconds. */
  note(ch, n, { base = 0, touch = 1, tag = ch } = {}) {
    const { score, ck, exact } = this, st = score.styleObj, P = this.who(ch), line = ch === 'lead' || ch === 'gtr3'; let off = n.off || 0, w = 1;
    if (ch === 'drums') { if (n.lane === 'S' || n.lane === 'X') off += st.lag?.snare || 0; if (n.lane === 'P') off += st.lag?.foot || 0; }
    else { if (this.drum.has(n.t)) off += this.drum.get(n.t) * .4; if ((line || n.role === 'hook') && st.swing === 'jazz' && n.t % T === 0 && n.d <= T) off += 60000 / score.bpm * .07; }
    if (P) { off += P.place || 0; w *= P.touch || 1; }
    if (ch === 'gtrR' && !exact) { const h = rng(score.seed, 'second take', n.t); off += h() * 9 - 3; w *= .93 + h() * .1; }
    const a = ck.at(n.t, ch, exact ? (ch === 'drums' ? 0 : n.off || 0) : off), z = ck.at(n.t + n.d, ch, 0), v = Math.max(.05, Math.min(1, n.v * this.dyn(n.t) * w * touch));
    return { f: Math.max(0, Math.round((a + base + this.lead) * SR)), ch, k: 'on', id: ++this.id, tag, m: n.fret ?? n.m, v, d: Math.max(480, Math.round((z - a) * SR)), lane: n.lane, s: n.s, art: n.art || undefined, bend: n.bend || undefined, vib: n.vib || undefined, leg: n.leg || undefined, from: n.from, gms: n.gms, swell: n.swell, t: n.t };
  }
}
/** Everything the stage needs for a finished score, in frames. */
export function perform(score, { exact = false, mute = [], only = null, from = 0, to = Infinity, lead = .12, passes = 1 } = {}) {
  const p = new Performer(score, { exact, lead }), out = [], len = score.len / T * 60 / score.bpm; p.hear(score.tracks.drums || []);
  for (let k = 0; k < passes; k++) for (const [ch, ns] of Object.entries(score.tracks)) { if (mute.includes(ch) || only && !only.includes(ch)) continue; for (const n of ns) if (n.t >= from && n.t < to) out.push(p.note(ch, n, { base: k * len })); }
  return out.sort((x, y) => x.f - y.f);
}
export const seconds = (score, t) => t / T * 60 / score.bpm;
