// Reads a full-band score somebody else wrote, and works out what it does: who plays, the home note, the scale, and the chord under every half bar.
import fs from 'node:fs'; import { midi } from '../midi-read.mjs'; import { MODES, mod } from '../../src/ensemble/theory.mjs';
const KINDS = { 5: [0, 7], '': [0, 4, 7], m: [0, 3, 7], 7: [0, 4, 7, 10], m7: [0, 3, 7, 10], maj7: [0, 4, 7, 11], dim: [0, 3, 6], sus4: [0, 5, 7] }, HOMES = ['major', 'dorian', 'phrygian', 'lydian', 'mixolydian', 'minor', 'harmonicMinor'];
/** cast: { player: [channel, …] }, channels as musicians count them in the file, from 0. Drums are always channel 9. */
export function cardOf(file, { cast, skip = [], ...about }) {
  const x = midi(fs.readFileSync(file)); if (!x) throw Error(`${file} isn’t a score I can read.`); const last = Math.max(...x.notes.map(n => n.t)), sig = x.sig.length ? x.sig : [[0, 4, 4]], bars = []; for (let t = 0; t < last - .01;) { const s = sig.filter(q => q[0] <= t + .01).at(-1) || sig[0], len = s[1] * 4 / s[2]; bars.push([t, len]); t += len; }
  const P = x.notes.filter(n => n.ch !== 9 && !skip.includes(n.ch)), B = P.filter(n => n.prog >= 32 && n.prog < 40), all = Array(12).fill(0), low = Array(12).fill(0); for (const n of P) all[mod(n.m)] += Math.min(n.d, 2); for (const n of B) low[mod(n.m)] += Math.min(n.d, 2);
  const sum = a => a.reduce((p, q) => p + q, 0) || 1e-9, A = sum(all), L = sum(low), homes = HOMES.flatMap(mode => Array.from({ length: 12 }, (_, r) => ({ mode, r, s: MODES[mode].reduce((p, o) => p + all[mod(r + o)], 0) / A + .9 * low[r] / L + .25 * low[mod(r + 7)] / L }))).sort((p, q) => q.s - p.s)[0], chords = [];
  const over = (n, a, z) => Math.min(n.t + n.d, z) - Math.max(n.t, a);
  for (const [t, len] of bars) for (const h of [0, 1]) { const a = t + h * len / 2, z = a + len / 2, w = Array(12).fill(0), lo = Array(12).fill(0); for (const n of P) { const o = over(n, a, z); if (o > .02) w[mod(n.m)] += o; } for (const n of B) { const o = over(n, a, z); if (o > .02) lo[mod(n.m)] += o * (Math.abs(n.t - a) < .05 ? 1.6 : 1); } const W = sum(w), O = sum(lo); if (W < .05) { chords.push(null); continue; }
    let best = null; for (let r = 0; r < 12; r++) for (const [kind, S] of Object.entries(KINDS)) { const s = S.reduce((p, o) => p + w[mod(r + o)], 0) / W - .045 * S.length + .55 * lo[r] / O - (kind === 'dim' || kind === 'sus4' ? .1 : 0); if (!best || s > best.s) best = { s, r, kind }; } chords.push([best.r, best.kind]); }
  const notes = Object.entries({ drums: [9], ...cast }).flatMap(([who, chs]) => x.notes.filter(n => chs.includes(n.ch)).map(n => [who, n.t, n.d, n.m, n.v / 127])).sort((p, q) => p[1] - q[1]);
  return { ...about, bpm: x.tempo[0][1], home: homes.r, mode: homes.mode, bars, chords, notes };
}
