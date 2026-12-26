// The sides of the boxes, worked out. No page needed.
// A pentatonic box has two notes on every string, so it has two sides: the note nearer the nut on each string, and the one after it. The far side of a box is the near side of the next one, the same notes at the same frets. So five boxes have five sides between them, not ten, and whoever knows the sides on either hand of a box knows the box.
// What a seven-note scale adds always falls inside the two wide gaps, the ones of three frets. Two frets are free in each, and one is taken: that is all that tells natural minor, Dorian and Phrygian apart, or major, Lydian and Mixolydian. Two gaps with two places each make four scales out of one pentatonic. The blues puts its one note into a narrow gap.
const mod = (a, n = 12) => ((a % n) + n) % n;
export const FIVE = { minor: [0, 3, 5, 7, 10], major: [0, 2, 4, 7, 9] };
// The wide gaps of each five, from the step below to the two frets inside it, and the narrow gap the blues uses.
export const WIDE = { minor: [{ from: 0, to: 3, in: [1, 2] }, { from: 7, to: 10, in: [8, 9] }], major: [{ from: 4, to: 7, in: [5, 6] }, { from: 9, to: 12, in: [10, 11] }] }, BLUE = { minor: 6, major: 3 };
export const NAMES = { minor: { '2,8': 'minor', '2,9': 'dorian', '1,8': 'phrygian', '1,9': 'dorianFlat2' }, major: { '5,11': 'major', '6,11': 'lydian', '5,10': 'mixolydian', '6,10': 'lydianDominant' } };
export const LABEL = { minor: { 0: '1', 1: '♭2', 2: '2', 3: '♭3', 5: '4', 6: '♭5', 7: '5', 8: '♭6', 9: '6', 10: '♭7' }, major: { 0: '1', 2: '2', 3: '♭3', 4: '3', 5: '4', 6: '♯4', 7: '5', 9: '6', 10: '♭7', 11: '7' } };
export const addsOf = scale => { for (const kind of ['minor', 'major']) for (const [k, v] of Object.entries(NAMES[kind])) if (v === scale) return { kind, adds: k.split(',').map(Number) }; return null; };
export const kindOf = scale => addsOf(scale)?.kind ?? (/^(major|lydian|mixo|phrygianDominant)/i.test(scale) ? 'major' : 'minor');

// Every side of the neck, nearest the nut first. On each string the scale's own frets are counted off, and the count on one string is set against the next so that the sides run as straight across as the tuning lets them. A short string that starts up the neck, as on a banjo, has no part in it.
export function sides(inst, home, kind) {
  const five = FIVE[kind], S = []; for (let s = 0; s < inst.n; s++) if (!(inst.starts?.[s] > 0)) S.push(s);
  const has = m => five.includes(mod(m - home)), row = s => { const l = []; for (let f = -24; f <= inst.frets + 24; f++) if (has(inst.midi[s] + f)) l.push(f); return l; }, R = S.map(row), at = [R[0].findIndex(f => f >= 0)];
  for (let i = 1; i < S.length; i++) { let best = null; for (let j = 5; j < R[i].length - 10; j++) { let d = 0; for (let k = 0; k < 5; k++) d += Math.abs(R[i][j + k] - R[i - 1][at[i - 1] + k]); if (!best || d < best.d) best = { d, j }; } at.push(best.j); }
  const low = Math.max(0, inst.capo || 0), out = []; for (let k = -8; k < 40; k++) { const f = S.map((_, i) => R[i][at[i] + k]); if (f.some(x => x == null || x < low || x > inst.frets)) continue; out.push({ k, notes: S.map((s, i) => ({ s, f: f[i], midi: inst.midi[s] + f[i], up: mod(inst.midi[s] + f[i] - home) })) }); }
  return out;
}
// A box is two neighbouring sides, and what lies in its gaps. adds: how far above home each added note stands.
export function boxes(inst, home, kind, adds = []) {
  const L = sides(inst, home, kind), out = []; for (let i = 0; i + 1 < L.length; i++) { if (L[i + 1].k !== L[i].k + 1) continue; const near = L[i].notes, far = L[i + 1].notes, all = [...near, ...far].map(p => p.f); out.push({ i: out.length, k: L[i].k, near, far, lo: Math.min(...all), hi: Math.max(...all), gaps: near.map((p, j) => far[j].f - p.f), inner: near.flatMap((p, j) => adds.flatMap(a => { const f = p.f + mod(a - p.up); return f > p.f && f < far[j].f ? [{ s: p.s, f, midi: inst.midi[p.s] + f, up: mod(a), string: j }] : []; })) }); }
  return out;
}
// How far a side bends: 0 is one straight finger across the neck.
export const bend = side => Math.max(...side.map(p => p.f)) - Math.min(...side.map(p => p.f));
// From home to home through a box, the way it is played: string by string, near side then what lies in the gap, then far side.
export function run(box, midiOf = p => p.midi) { const l = [...box.near, ...box.inner, ...box.far].sort((a, b) => midiOf(a) - midiOf(b) || a.s - b.s), seen = new Set(), one = l.filter(p => !seen.has(p.midi) && seen.add(p.midi)), a = one.findIndex(p => p.up === 0), z = one.findLastIndex(p => p.up === 0); return a >= 0 && z > a ? one.slice(a, z + 1) : one; }
