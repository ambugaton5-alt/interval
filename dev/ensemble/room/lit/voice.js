// From notes to nozzles: what a hand on a string does to the ink. Nothing here draws anything, so it can be read and tested without a graphics card.
//
//   What you hear                     What the ink does
//   how high                          how high it comes out, and how fine the thread is: low notes are thick and slow
//   what the note is to the chord     its color (hues.js)
//   how hard it was picked            a puff that rolls up into a ring, and how bright the light is
//   how it rings on                   light and ink run as long as the string does, and fade as it fades
//   hammered on, pulled off           no puff: the thread goes on from the last note to this one
//   a slide                           the nozzle travels, and draws the way
//   a bend                            the thread climbs to the pitch it reaches and burns hotter the tighter the string is
//   vibrato                           the thread waves, as wide and as quick as the hand
//   muted with the palm               a dense dark clump with one short flash in it
//   a line that climbs                warm ink: it goes on rising after the note. A line that comes down is cold and sinks
//   a fast run                        fine, quick jets strung on one bright line. Slow notes open like flowers in still water
//   drums                             no ink. The kick breathes air from the floor, the snare slaps the water, cymbals and hats ring the surface that the light plays on
import { heightOf } from '../notes.js';
/** What the picture shows of the tank from bottom to top, in tank heights at the middle of its depth: the floor, all of the water, its surface, and some of the wall above it, where the light that gets out plays. No note is ever up there. */
export const FRAME = [-.045, 1.205];
export const MOST = 48, SEMI = heightOf(61) - heightOf(60), YS = .74 * (FRAME[1] - FRAME[0]), Y0 = FRAME[0] + .12 * (FRAME[1] - FRAME[0]); // the same places as the printed notes (../notes.js)
const LANE = { bass: .30, gtr: .46, gtr2: .64, keys: .38, keys2: .56, lead: .74, you: .82 }, RING = { bass: 1.3, gtr: 1.7, gtr2: 1.7, keys: 1.5, keys2: 1.5, lead: 2.6, you: 2.2 };
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
/** How far a string is from its own pitch at a moment, in cents. */
export function cents(n, ms) {
  let c = 0; if (n.bend?.length) { const B = n.bend; let i = 0; while (i + 1 < B.length && B[i + 1][0] <= ms) i++; const a = B[i], b = B[i + 1]; c = ms <= B[0][0] ? B[0][1] : b ? a[1] + (b[1] - a[1]) * (ms - a[0]) / Math.max(1, b[0] - a[0]) : a[1]; }
  if (n.vib) { const [rate, wide, wait = 180, up = 1] = n.vib, k = smooth(wait, wait + 260, ms); c += k * wide * (up ? .5 + .5 * Math.sin((ms - wait) / 1000 * rate * 6.2832 - 1.57) : Math.sin((ms - wait) / 1000 * rate * 6.2832)); }
  if (n.from != null) { const g = n.gms || 60; c += (n.from - n.m) * 100 * (1 - smooth(0, 1, ms / g)); } return c;
}
export class Hands {
  constructor(rnd = Math.random) { this.rnd = rnd; this.L = []; this.hits = []; this.who = {}; this.power = 0; }
  clear() { this.L = []; this.who = {}; }
  /** A note was struck, at time t. It gets what only its neighbours can tell: where the line is going and how fast. */
  hear(n, t) {
    if (n.y == null) { this.hits.push({ t, x: n.x, v: n.v, lane: n.m, z: .25 + .5 * this.rnd(), dim: n.dim ?? 1 }); if (this.hits.length > 16) this.hits.shift(); return null; }
    const p = this.who[n.w] ||= { way: 0, pace: 0, last: null, t: -9 }, gap = t - p.t, m = n.m ?? 60, strum = gap < .035; let step = 0;
    if (!strum) { if (p.last != null && gap < 1.6) { step = m - p.last; const rest = gap > .55; p.way = p.way * (rest ? .1 : .45) + clamp(step / 3.2, -1, 1) * (rest ? .25 : .75); /* a leap after a rest begins a line, it doesn't continue one */ p.pace = p.pace * .55 + .45 * clamp(1 / gap, 0, 16); } else { p.way = 0; p.pace = 0; } p.way = clamp(p.way, -1, 1); }
    if (n.from != null) p.way = clamp(p.way + clamp((m - n.from) / 3, -.6, .6), -1, 1);
    const o = { ...n, m, t, d: Math.max(.05, n.d), way: p.way, pace: smooth(3.2, 9.5, p.pace), step, low: 1 - clamp((m - 34) / 46), palm: n.art === 'palm', dead: n.art === 'ghost' || n.art === 'dead', z: (LANE[n.w] ?? .5) + (this.rnd() - .5) * .05, ph: this.rnd() * 6.28, side: this.rnd() < .5 ? -1 : 1, dim: n.dim ?? 1, at: null, was: strum ? null : p.at && gap < .9 ? p.at.slice() : null };
    if (!strum || m > (p.last ?? 0)) p.last = m; p.t = t; o.p = p; this.L.push(o); if (this.L.length > 34) this.L.splice(0, this.L.length - 34); return o;
  }
  /** Everything that pours, pushes, bubbles or drops between the last step and this one. A = the shape of the tank, Z = its depth, x = where the music is, 0 to 1, thin = the finest thread the ink's grid can hold. */
  pour(dt, t, x, A, Z, calm = 1, thin = .005) {
    const out = [], drops = [], air = [], mix = e => { if (out.length < MOST) out.push({ ink: 0, lum: 0, push: 0, heat: 0, kind: 0, spin: 0, ph: 0, c: [0, 0, 0], v: [0, 0, 0], ...e }); }; let power = 0;
    this.L = this.L.filter(n => t - n.t < Math.min(n.d, 9) + .02 || !n.at); const v3 = (a, b, c) => [a * calm, b * calm, c * calm];
    for (const n of this.L) {
      const age = Math.max(0, t - n.t), ms = age * 1000, k = clamp(n.v, .05, 1.2), c = cents(n, ms), c1 = cents(n, ms + 12), y = Y0 + YS * clamp(heightOf(n.m) + c / 100 * SEMI, .02, .985), up = (c1 - c) / 100 * SEMI * YS / .012, tight = clamp(Math.abs(c) / 200) * (n.bend && n.from == null ? 1 : 0), fast = n.pace, front = n.front ? 1 : 0;
      const here = [(n.at ? Math.max(n.at[0] / A, x) : n.x) * A, y, n.z * Z], from = n.at && Math.abs(here[0] - n.at[0]) < .3 ? n.at : here, born = !n.at; n.at = here; n.p.at = here;
      const ring = n.palm ? .10 : n.dead ? .05 : RING[n.w] || 1.5, env = (n.swell ? smooth(0, .5, age) : 1) * Math.exp(-age / ring), r = (.0082 + .0085 * n.low + .003 * front) * (1 - .34 * fast) * (.78 + .42 * k) * (n.leg && age < .1 ? .8 : 1) * (1 - .22 * tight), R = Math.max(thin, r);
      const bright = n.dead ? 0 : (n.palm ? .55 : 1) * (.16 + 1.15 * k ** 1.7) * env * (1 + .75 * tight) * (front ? 3.5 : 1.8) * n.dim, much = (n.palm ? 1.5 : n.dead ? .5 : 1) * (.34 + .62 * k) * Math.sqrt(env) * (1 - .3 * fast) * n.dim; power += bright * r * 24;
      mix({ a: from, b: here, r: R, ink: much, lum: bright, c: n.rgb, heat: n.way * (.55 + .25 * k), push: 13, v: v3(.05 + .34 * fast, n.way * (.16 + .16 * k) + clamp(up * 2.4, -1.2, 1.2) + .10 * k * Math.sin(t * 4.7 + n.ph * 2), .26 * k * Math.sin(t * 3.1 + n.ph) * (1 - .6 * fast)), spin: (.16 + .22 * fast + .12 * tight) * calm, ph: n.ph });
      const soft = n.leg || n.from != null; if (!soft && age < .06) { // the pick. Hard: a ring that rolls away. Soft: hardly a breath
        const hard = k ** 1.5 * (n.palm ? .8 : 1) * (1 - .35 * fast), axis = [.18 + .5 * fast, n.way * .75 + .12 * Math.cos(n.ph), n.side * (.75 - .3 * Math.abs(n.way))], s = (.16 + 1.7 * hard) / Math.hypot(...axis); mix({ a: here, b: here, r: R * (n.palm ? 2.7 : 2.0 + .7 * k), ink: age < .035 ? much * .8 : 0, lum: age < .035 ? bright * 1.25 : 0, c: n.rgb, heat: n.way * .5, push: 34, kind: 1, v: v3(...axis.map(q => q * s)), spin: .22 * hard * calm, ph: n.ph }); }
      if (born) drops.push([here[0], here[2], .017 + .02 * n.low, .15 * k * (n.palm ? 1.4 : n.leg ? .4 : 1)]);
      if (!n.dead && this.rnd() < dt * 26 * env * k) drops.push([here[0] + (this.rnd() - .5) * .22, clamp(here[2] + (this.rnd() - .5) * .3, .02, Z - .02), .013 + .012 * this.rnd() + .012 * n.low, (this.rnd() < .5 ? 1 : -1) * .10 * k * calm]); // sound shakes water: the surface over a note shivers for as long as it rings
      if (born && n.was && (soft || fast > .35) && Math.abs(n.step) <= 9) mix({ a: n.was, b: here, r: Math.max(thin, r * .5), ink: much * .5, lum: bright * (.35 + .35 * fast + (n.leg ? .25 : 0)), c: n.rgb, push: 0, heat: n.way * .5 });
    }
    this.hits = this.hits.filter(h => t - h.t < .3); for (const h of this.hits) {
      const age = t - h.t, X = h.x * A, v = h.v * calm, l = h.lane; if (age < .075) { if (l === 'K') mix({ a: [X, .03, Z * .5], b: [X, .05, Z * .5], r: .13, push: 20, kind: 1, v: [0, .95 * v, 0] }); else if (l === 'S') mix({ a: [X, .52, Z * .12], b: [X, .52, Z * .12], r: .10, push: 22, kind: 1, v: [.08, .1 * v, .85 * v] }); else if ('TMF'.includes(l)) mix({ a: [X, .25, Z * .5], b: [X, .27, Z * .5], r: .10, push: 18, kind: 1, v: [.45 * v, .4 * v, 0] }); }
      if (!h.done) { h.done = 1; const near = r => (this.rnd() - .5) * r; if (l === 'K') air.push({ x: X, y: .012, z: Z * (.3 + .4 * this.rnd()), n: Math.round(2 + 5 * v), v }); else if (l === 'S') drops.push([X, h.z * Z, .045, .22 * v]); else if (!'TMF'.includes(l)) { const big = 'CX'.includes(l) ? 1 : l === 'O' ? .55 : .25; for (let i = 0; i < (big === 1 ? 4 : 1); i++) drops.push([X + near(.34 * big), h.z * Z + near(.3 * big), .015 + .014 * big * (1 - i * .2), -(.10 + .34 * big) * v * (i ? .7 : 1)]); } } }
    this.power += (power - this.power) * (1 - Math.exp(-dt * (power > this.power ? 9 : 1.6))); return { out, drops, air, power: this.power };
  }
}
