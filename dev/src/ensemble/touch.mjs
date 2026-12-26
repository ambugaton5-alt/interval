// How hard a recorded drummer hit, put on one scale.
//
// The drummers in the Groove recordings played electronic kits, and every kit was set up differently. The same firm kick is written down as .24 by one of them and .93 by another. Read as it stands,
// the first drummer has hardly any foot at all: against the typed patterns the faders were set with, the kick of the recordings was 5 to 12 dB too quiet, and sampled soft and dull to match.
// Each recording is measured against itself instead. Its usual firm stroke on a drum becomes a firm stroke, and everything softer stays as much softer as it was played.
const FIRM = { K: .98, S: 1, X: .9, H: .78, R: .78, B: .66, O: .84, C: .96, T: .95, M: .95, F: .95, P: .42 }, SOFT = { K: .56 }; // in jazz the foot is felt more than heard
const seen = new WeakMap(), at = (L, p) => L[Math.min(L.length - 1, Math.floor(L.length * p))];
export function levelled(x, jazz = false) {
  let by = seen.get(x); if (!by) seen.set(x, by = {}); if (by[jazz]) return by[jazz]; const V = {}; for (const b of x.bars) for (const [, lane, v] of b) if (lane !== 'S' || v > .4) (V[lane] ||= []).push(v); const ref = {}; for (const lane in V) { V[lane].sort((a, b) => a - b); ref[lane] = at(V[lane], lane === 'K' || lane === 'S' ? .5 : .65); }
  return by[jazz] = { ...x, bars: x.bars.map(b => b.map(([s, lane, v, off]) => [s, lane, +Math.min(1, ((jazz && SOFT[lane]) || FIRM[lane] || .8) * (v / (ref[lane] || .9)) ** .85).toFixed(3), off])) };
}
