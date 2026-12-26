// From written time to performed time. One swing for the whole band, small personal
// placements, and a slow shared drift instead of dice on every note.
import { T, rng } from './theory.mjs'; import { holds } from './choices.mjs'; import { Line } from './line/play.mjs';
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
/** How hard everybody plays at each energy. A breakdown sits about 3 dB under the full band, before anyone leaves the stage. */
const level = e => .68 + .36 * e;
/**
 * How freely a drummer's limbs vary: [touch, time], where 1 is what 342 takes by real drummers measure (Groove MIDI, CC BY 4.0). Around their own pattern
 * a hit is 0.13 of full strength harder or softer, almost unrelated to the hit before it. In time a take wanders about 8 ms with everybody in it,
 * and two limbs that mean to land together are about 11 ms apart, the kick a little early.
 * Heavy styles are played tight on records, and the listening tests of 5 December chose the tight version of funk, hip-hop, bossa, ska and salsa.
 */
const LOOSE = { jazzmetal: [.7, .4], melodicprog: [.65, .3], funkmetal: [.75, .35], heavyblues: [1, .9], funk: [.9, .4], hiphop: [.8, .4], bossa: [.8, .4], samba: [.8, .5], ska: [.8, .4], salsa: [.8, .4], cumbia: [.8, .5], rumba: [.8, .5], disco: [.7, .3], citypop: [.7, .35], reggae: [.9, .6], gallop: [.55, .3], metal: [.5, .22], thrash: [.5, .25], powermetal: [.5, .22], death: [.45, .2], blackmetal: [.45, .3], djent: [.45, .18], thall: [.45, .18], lowriff: [.6, .28], prog: [.65, .35], hardcore: [.6, .4], punk: [.8, .6], doom: [.9, .7], stoner: [.95, .75], math58: [.8, .45], swing: [1, .7], jazzwaltz: [1, .7] };
export const looseness = st => st.exact ? [0, 0] : LOOSE[st.id] || [.95, .7];

/**
 * How much a player's touch wanders, in dB. 179 accompaniments by six guitarists (GuitarSet, CC BY 4.0): the same place in the bar is hit 3.5 dB harder or softer from one bar to the next.
 * Ours were within 0.4 dB, which is a loop and not a player. This is about half of what people do, because their number also holds the change of chord.
 * The rhythm guitar is left as it was, since that playing was liked: `controls.strum` gives it the same freedom for a comparison.
 */
const HAND = { bass: 1.5, keys: 1.9, keys2: 1.2, gtr2: 1.8, gtr3: 1.2 };
/** Loudness grows through a section change, never at it. */
export function arc(score) {
  const S = score.sections, W = score.swells || [], under = t => { const w = W.find(q => t >= q.a && t < q.z); if (!w) return 1; const x = t < w.peak ? (t - w.a) / (w.peak - w.a) : 1 - .45 * (t - w.peak) / (w.z - w.peak); return 10 ** ((-1.8 + 3.6 * x) / 20); };
  return t => {
    let i = 0; while (i + 1 < S.length && S[i + 1].at <= t) i++;
    const a = level(S[i].e) * under(t), n = S[i + 1]; if (!n) return a; const len = Math.min(S[i].end - S[i].at, 2 * score.chart.m.len), u = (t - (S[i].end - len)) / len;
    return u <= 0 ? a : a + (level(n.e) - a) * u * u * .75;
  };
}

export class Clock {
  constructor(score, { exact = false, from = 0 } = {}) {
    const st = score.styleObj, bpm = score.bpm; exact ||= !!st.exact; Object.assign(this, { free: exact ? 0 : looseness(st)[1], bpm, exact, st, grid: score.chart.m.comp ? 3 : st.grid, r: score.chart.m.comp ? 2 : exact ? (st.grid === 3 ? 2 : 1) : st.grid === 4 && score.casting?.r || swingOf(st, bpm), beat: 60 / bpm, seed: score.seed, from });
    this.drift = [0]; const g = rng(score.seed, 'drift'); this.g = g; this.own = {};
  }
  slow(k, who) { // correlated wander, a few milliseconds, clamped
    const a = who ? (this.own[who] ||= { v: [0], g: rng(this.seed, 'drift', who) }) : (this.sh ||= { v: [0], g: this.g }), sd = who ? 1.5 : 1.9 + 3.4 * this.free, wide = who ? 8 : 8 + 9 * this.free;
    while (a.v.length <= k) { const n = a.g() + a.g() + a.g() - 1.5; a.v.push(Math.max(-wide, Math.min(wide, a.v.at(-1) * .92 + n * sd))); } return a.v[k];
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
  constructor(score, { exact = false, lead = .12, id = 0 } = {}) { this.exact = exact ||= !!score.styleObj.exact; Object.assign(this, { score, lead, id, loose: exact || score.styleObj.feel === 0 ? [0, 0] : looseness(score.styleObj), ck: new Clock(score, { exact }), dyn: arc(score), hands: {}, drum: new Map() }); if (!exact && !score.pair && holds(score.taste?.line, score.style)) this.line = new Line(score); /* an idea pair is the same twice but for one fact */ }
  /** Where this player leans, and how hard they hit. */
  who(ch) { return this.score.crew?.[ch.replace(/R$/, '')] || null; }
  hear(ns) { for (const n of ns) if ('KS'.includes(n.lane)) this.drum.set(n.t, n.off || 0); }
  /** `base` is where this pass of a loop begins, in seconds. */
  note(ch, n, { base = 0, touch = 1, tag = ch, player = null, reply = null } = {}) {
    if (n.of) { // the same hit again, somewhere else (pairs.mjs). Its moment, length and strength are those of the first one, and only what was moved is moved
      const e = this.note(ch, n.of, { base, touch, tag }), ticks = t => Math.round(t / T * 60 / this.score.bpm * SR); return { ...e, f: Math.max(0, e.f + ticks(n.t - n.of.t + (n.late || 0))), d: Math.max(480, e.d + ticks(n.longer || 0)), m: n.fret ?? n.m, lane: n.lane, s: n.s, t: n.t };
    }
    const { score, ck, exact } = this, st = score.styleObj, P = this.who(ch), line = ch === 'lead' || ch === 'gtr3'; let off = n.off || 0, w = 1;
    if (ch === 'drums') { if (n.lane === 'S' || n.lane === 'X') off += st.lag?.snare || 0; if (n.lane === 'P') off += st.lag?.foot || 0; }
    else { if (this.drum.has(n.t) && !n.placed) off += this.drum.get(n.t) * .4; if ((line || n.role === 'hook') && st.swing === 'jazz' && !n.placed && n.t % T === 0 && n.d <= T) off += 60000 / score.bpm * .07; }
    let plus = 0; if (ch === 'drums' && n.tag !== 'count' && this.loose[0]) { const [touch, time] = this.loose, g = rng(score.seed, 'limb', n.t, n.lane), j = rng(score.seed, 'body', n.t), three = q => q() + q() + q() - 1.5, w = n.human === 2 ? 0 : n.human ? .7 : 1; off += time * w * (three(g) * 15 + three(j) * 12 + (n.lane === 'K' ? -2 : 0)); plus = touch * w * three(g) * (n.v < .36 ? .12 : 'HRBO'.includes(n.lane) ? .27 : 'CP'.includes(n.lane) ? .16 : .22); }
    const free = ch === 'drums' || n.role === 'solo' ? 0 : HAND[ch] ?? (/^gtrR?$/.test(ch) ? score.controls?.strum || 0 : 0);
    if (free && this.loose[0]) { // the whole hand together, then each finger, over a slow swell of a couple of bars
      const at = n.hit ?? n.t, h = rng(score.seed, 'hand', ch, at), k = rng(score.seed, 'finger', ch, n.t, n.m), bars = at / (score.chart.m.len * 2.3), s = i => rng(score.seed, 'swell', ch, i)() * 2 - 1, i = Math.floor(bars), u = bars - i, slow = s(i) * (1 - u) + s(i + 1) * u, held = n.d > 2.5 * T ? .6 : 1;
      w *= 10 ** (free * held * Math.max(.6, Math.min(1, this.loose[0])) * ((h() + h() + h() - 1.5) * 1.55 + slow * .8 + (n.hit != null ? (k() - .5) * 1.1 : 0)) / 20);
    }
    if (P) { off += P.place || 0; w *= P.touch || 1; }
    if (ch === 'gtrR' && !exact) { const h = rng(score.seed, 'second take', n.t); off += h() * 9 - 3; w *= .93 + h() * .1; }
    const a = ck.at(n.t, ch, exact ? (ch === 'drums' ? 0 : n.off || 0) : off), z = ck.at(n.t + n.d, ch, 0), v = Math.max(.05, Math.min(1, n.v * this.dyn(n.t) * w * touch + plus));
    const e = { f: Math.max(0, Math.round((a + base + this.lead) * SR)), ch, k: 'on', id: ++this.id, tag, m: n.fret ?? n.m, v, d: Math.max(480, Math.round((z - a) * SR)), lane: n.lane, s: n.s, art: n.art || undefined, bend: n.bend || undefined, vib: n.vib || undefined, leg: n.leg || undefined, from: n.from, gms: n.gms, swell: n.swell, t: n.t, ...(n.take != null ? { take: n.take } : {}) }; return this.line ? this.line.play(e, n, player, reply) : e;
  }
}
/** Everything the stage needs for a finished score, in frames. */
export function perform(score, { exact = false, mute = [], only = null, from = 0, to = Infinity, lead = .12, passes = 1 } = {}) {
  const p = new Performer(score, { exact, lead }), out = [], len = score.len / T * 60 / score.bpm; p.hear(score.tracks.drums || []);
  for (let k = 0; k < passes; k++) for (const [ch, ns] of Object.entries(score.tracks)) { if (mute.includes(ch) || only && !only.includes(ch)) continue; for (const n of ns) if (n.t >= from && n.t < to) out.push(p.note(ch, n, { base: k * len })); }
  return out.sort((x, y) => x.f - y.f);
}
export const seconds = (score, t) => t / T * 60 / score.bpm;
