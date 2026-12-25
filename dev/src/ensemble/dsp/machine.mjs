// Drum machines made from first principles: tuned sweeps, shaped noise and square
// clusters. No recordings, so nothing to credit and nothing to download.
import { SR } from './bank.mjs';
const TAU = 2 * Math.PI, N = s => Math.round(s * SR);
const noise = seed => { let s = seed | 0 || 1; return () => { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; return (s >>> 0) / 2147483648 - 1; }; };
const make = (sec, f) => { const n = N(sec), x = new Float32Array(n); for (let i = 0; i < n; i++) x[i] = f(i / SR, i); return x; };
function band(x, f, q, type = 'bp') { // one small state-variable filter
  const g = Math.tan(Math.PI * Math.min(.45, f / SR)), k = 1 / q, a = 1 / (1 + g * (g + k)); let s1 = 0, s2 = 0; const y = new Float32Array(x.length);
  for (let i = 0; i < x.length; i++) { const v3 = x[i] - s2, v1 = a * s1 + g * a * v3, v2 = s2 + g * v1; s1 = 2 * v1 - s1; s2 = 2 * v2 - s2; y[i] = type === 'bp' ? v1 * k : type === 'hp' ? x[i] - k * v1 - v2 : v2; } return y;
}
const add = (...L) => { const n = Math.max(...L.map(([x]) => x.length)), y = new Float32Array(n); for (const [x, g = 1] of L) for (let i = 0; i < x.length; i++) y[i] += x[i] * g; return y; };
const env = (x, a, d) => x.map((v, i) => v * Math.min(1, i / (a * SR + 1)) * Math.exp(-i / SR / d));
const drive = (x, g) => x.map(v => Math.tanh(v * g) / Math.tanh(g));
const kick = ({ f = 48, top = 130, sweep = .03, dec = .35, click = .2, g = 1.4, len = 1 }) => { let p = 0; return drive(add([make(len, t => { p += (f + top * Math.exp(-t / sweep)) / SR; return Math.sin(TAU * p) * Math.exp(-t / dec) * Math.min(1, t * 900); })], [env(band(make(.02, noise(7)), 2600, .7), 0, .003), click]), g); };
const metal = (len, f0, seed = 0) => { const R = [2, 3, 4.16, 5.43, 6.79, 8.21]; return make(len, t => R.reduce((s, r, i) => s + (Math.sin(TAU * f0 * r * t + seed + i) > 0 ? 1 : -1), 0) / 6); };
const hiss = (len, seed) => make(len, noise(seed));
const hat = ({ f0 = 205, hp = 7000, dec = .04, len = .3, mix = .5, seed = 1 }) => env(band(add([metal(len, f0, seed), 1 - mix], [hiss(len, seed + 9), mix]), hp, .8, 'hp'), 0, dec);
const snare = ({ f = 185, dec = .12, nd = .16, hp = 1500, tone = .7, wires = .8, len = .5, seed = 3 }) => { let p = 0, q = 0; return add([make(len, t => { p += f * (1 + .5 * Math.exp(-t / .01)) / SR; q += f * 1.78 / SR; return (Math.sin(TAU * p) + .5 * Math.sin(TAU * q)) * Math.exp(-t / dec) * Math.min(1, t * 2000); }), tone], [env(band(hiss(len, seed), hp, .6, 'hp'), 0, nd), wires]); };
const clap = ({ f = 1150, tail = .13, len = .5, seed = 5 }) => { const n = band(hiss(len, seed), f, 1.1); return n.map((v, i) => { const t = i / SR; let e = 0; for (const d of [0, .010, .021]) if (t >= d) e = Math.max(e, Math.exp(-(t - d) / .006)); if (t > .029) e = Math.max(e, .75 * Math.exp(-(t - .029) / tail)); return v * e * 3; }); };
const tom = (f, dec, len = .8) => { let p = 0; return make(len, t => { p += f * (1 + .6 * Math.exp(-t / .03)) / SR; return Math.sin(TAU * p) * Math.exp(-t / dec) * Math.min(1, t * 1200); }); };
const click = (f, dec, len = .12) => env(band(make(len, t => Math.sin(TAU * f * t) + .5 * Math.sin(TAU * f * 1.62 * t)), f, 1), 0, dec);
const cow = (len = .4) => env(band(make(len, t => (Math.sin(TAU * 540 * t) > 0 ? .5 : -.5) + (Math.sin(TAU * 800 * t) > 0 ? .5 : -.5)), 900, 1.2), 0, .09);
const conga = (f, dec, slap = 0) => add([tom(f, dec, .5), 1], [env(band(hiss(.05, 21), 2400, .8), 0, .006), .3 + slap]);
const gate = (x, hold, rel) => x.map((v, i) => v * (i < hold * SR ? 1 : Math.exp(-(i / SR - hold) / rel)));

export const MACHINES = {
  808: () => ({ K: kick({ f: 47, top: 70, sweep: .018, dec: .55, click: .08, g: 1.3, len: 1.8 }), S: snare({ f: 178, dec: .09, nd: .13, hp: 1800, tone: .75, wires: .55 }), X: click(1700, .012), L: clap({ f: 1050, tail: .12 }), H: hat({ dec: .032, f0: 205 }), O: hat({ dec: .22, len: 1, f0: 205 }), T: tom(165, .2), M: tom(125, .24), F: tom(88, .3), R: hat({ dec: .5, len: 1.6, hp: 5200, f0: 262 }), C: hat({ dec: .8, len: 2.4, hp: 4200, mix: .65 }), Q: cow(), Y: env(band(hiss(.12, 31), 7600, 1.1), .012, .025), Z: click(2500, .02) }),
  909: () => ({ K: kick({ f: 51, top: 190, sweep: .028, dec: .24, click: .5, g: 2.3, len: .7 }), S: snare({ f: 200, dec: .08, nd: .17, hp: 1200, tone: .6, wires: .9 }), X: click(1900, .014), L: clap({ f: 1200, tail: .15 }), H: hat({ dec: .028, mix: .8, hp: 8200 }), O: hat({ dec: .17, mix: .8, len: .8, hp: 7600 }), T: tom(190, .16), M: tom(140, .2), F: tom(96, .26), R: hat({ dec: .55, mix: .55, len: 1.8, hp: 6000, f0: 310 }), C: hat({ dec: .9, mix: .85, len: 2.6, hp: 4600 }), Q: cow(), Y: env(band(hiss(.1, 33), 8200, 1.1), .008, .02), Z: click(2400, .02) }),
  '80s': () => ({ K: kick({ f: 56, top: 150, sweep: .02, dec: .16, click: .45, g: 1.9, len: .5 }), S: gate(add([snare({ f: 210, dec: .1, nd: .22, hp: 900, tone: .7, wires: .9, len: .6 }), 1], [env(band(hiss(.6, 41), 2100, .5), 0, .4), .5]), .19, .02), X: click(1500, .02), L: clap({ f: 1000, tail: .2, len: .7 }), H: hat({ dec: .035, mix: .7, hp: 7600 }), O: hat({ dec: .2, mix: .7, len: .9, hp: 7000 }), T: gate(tom(210, .3), .26, .03), M: gate(tom(150, .34), .3, .03), F: gate(tom(100, .4), .34, .03), R: hat({ dec: .5, mix: .5, len: 1.6, hp: 5800, f0: 290 }), C: hat({ dec: 1, mix: .85, len: 2.8, hp: 4200 }), Q: env(band(hiss(.2, 43), 9000, 2), .003, .05), Y: env(band(hiss(.1, 45), 7800, 1.1), .01, .022), Z: click(2300, .02) }),
  chip: () => { const hold = (x, k) => x.map((v, i) => x[i - i % k]); return { K: make(.22, t => { const f = 190 * Math.exp(-t / .035) + 46; return (((t * f) % 1) < .5 ? .7 : -.7) * Math.exp(-t / .07); }), S: env(hold(hiss(.2, 51), 5), 0, .06), X: env(hold(hiss(.06, 52), 3), 0, .015), L: env(hold(hiss(.2, 53), 4), 0, .05), H: env(hold(hiss(.05, 54), 2), 0, .012), O: env(hold(hiss(.2, 55), 2), 0, .06), T: tom(260, .08, .25), M: tom(190, .09, .25), F: tom(130, .1, .3), R: env(hold(hiss(.12, 56), 2), 0, .03), C: env(hold(hiss(.7, 57), 3), 0, .25), Q: env(hold(hiss(.06, 58), 2), 0, .015), Y: env(hold(hiss(.05, 59), 2), 0, .01), Z: click(1800, .02) }; },
  // Hand percussion for kits that have none.
  // U slap, V open and W low congas, I clave, J bell. A percussionist, not a third drummer's hand.
  hand: () => ({ U: conga(330, .045, .3), V: conga(218, .13), W: conga(162, .17), I: click(2450, .022, .2), J: cow(.5), Y: env(band(hiss(.12, 61), 6800, .9), .014, .024), L: clap({ f: 1300, tail: .07 }) }),
};
/** Pack a machine the same way a recorded kit is packed. */
export function machine(name) {
  const L = MACHINES[name](), zones = [], parts = []; let off = 0;
  for (const lane in L) { const x = L[lane]; let pk = 1e-6, sum = 0, top = 0; for (const v of x) pk = Math.max(pk, Math.abs(v)); const m = Math.min(x.length, N(.1)); for (let i = 0; i < m; i++) { const v = x[i] / pk; sum += v * v; top = Math.max(top, Math.abs(v)); } zones.push({ lane, v: .7, len: x.length, off, rms: Math.max(1e-5, Math.sqrt(sum / m)), pk: top || 1e-4, q: 1 / 32000 }); parts.push([off, x, pk]); off += x.length + 8; }
  const pcm = new Int16Array(off); for (const [o, x, pk] of parts) for (let i = 0; i < x.length; i++) pcm[o + i] = Math.round(x[i] / pk * 32000); return { name: 'm' + name, stereo: false, L: pcm, R: null, zones, license: 'made here', attribution: '' };
}
