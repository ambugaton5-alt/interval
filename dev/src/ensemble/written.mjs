// Parts written by hand, one idea for the whole band.
//
// Rules can say which notes are allowed and where the foot goes. They can't say why anybody would want to hear it again. So each of these was composed: a phrase to hum, everybody built around it,
// a first ending that asks and a second one that comes home. It fits any chords, because every bar is written from its own chord, in steps of the scale.
//
// In a bar:  1 to 9 a step of the scale above the chord (1 is the chord itself, 8 the octave), z y x the steps below it · m a hard palm mute, p a light one · - it rings on · . silence
// A drummer's bar is written as everywhere else: X hard, x lighter, o light, g a ghost.
import { T } from './theory.mjs';

export const WRITTEN = {
  metal: [{
    id: 'two answers', // the groove stays on the chord. Every other bar it answers, first with a step up and back, then with three steps down into the beginning
    riff: ['1-pp.pp.1-pp.p1-', '1-pp.pp.1-2-1-..', '1-pp.pp.1-pp.p1-', '1-pp.pp.3-2-1-..'],
    bass: ['1--1--1-1--1--1-', '1--1--1-1-2-1-..', '1--1--1-1--1--1-', '1--1--1-3-2-1-..'],
    kit: { K: ['X..x..x.X..x..x.', 'X..x..x.X.X.....', 'X..x..x.X..x..x.', 'X..x..x.X.X...x.'], S: ['....X.......X...'], H: ['X.x.X.x.X.x.X.x.', 'X.x.X.x.X.x.X...', 'X.x.X.x.X.x.X.x.', 'X.x.X.x.X.x.X...'] },
    open: { riff: ['1-------........', '........1-2-1-..', '1-------........', '........3-2-1-..'] }, // the foot and the bass carry the groove, and only the answers are left
    lift: { riff: ['1-----1---------', '1-----1---2-----', '1-----1---------', '1-----3---2-----'], bass: ['1.1.1.1.1.1.1.1.', '1.1.1.1.1.2.2.2.', '1.1.1.1.1.1.1.1.', '1.1.1.3.3.2.2.2.'], kit: { K: ['X.....X...X.....'], S: ['....X.......X...'], H: ['X...X...X...X...'] } },
  }],
  prog: [{
    id: 'over the bridge', single: true, meter: '7/8', mute: ['keys'], // two and two and three. It climbs, asks at the top, climbs again and walks home. Every note of it lands on a drum
    riff: ['1-p.3-p.4-3-1-', '1-p.3-p.5-4-3-', '1-p.3-p.4-3-1-', '1-p.3-p.2-1-z-'],
    bass: ['1---3---4-3-1-', '1---3---5-4-3-', '1---3---4-3-1-', '1---3---2-1-z-'],
    kit: { K: ['X.....x.X.x...', 'X.....x.X.x...', 'X.....x.X.x...', 'X..x..x.X.x...'], S: ['....X.......X.'], H: ['X.x.X.x.X.x.X.'] },
    voice: ['5-------------', '3-------------', '5---------4---', '3-------1-----'], enter: 4,
    open: { riff: ['..............'], kit: { K: ['X.....x.X.....'], X: ['....X.......X.'], H: ['X.x.X.x.X.x.X.'] } }, // the bass has the riff to itself
    lift: { chords: true, riff: ['1-------1-----', '1-------1-----', '1-------1-----', '1-------z-----'], bass: ['1.1.1.1.1.1.1.', '1.1.1.1.1.1.1.', '1.1.1.1.1.1.1.', '1.1.1.1.z.z.z.'], voice: ['8-----7---5---', '3---------5---', '8-----9---8---', '5---4---3-----'], kit: { K: ['X.......X.x...'], S: ['....X.......X.'], H: ['X...X...X...X.'] } },
  }],
};
const STEP = { z: -1, y: -2, x: -3 }, step = c => STEP[c] ?? (/[1-9]/.test(c) ? +c - 1 : null);
/** Which of a style's ideas fits this meter, chosen by the take. */
export function pickWritten(id, sig, seed) { const L = (WRITTEN[id] || []).filter(w => (w.meter || '4/4') === sig); return L.length ? L[Math.abs(seed - 1) % L.length] : null; }
/** One written bar as strokes: where, which step, how long. */
export const strokesOf = (cell, at0 = 0, one = false) => [...cell].flatMap((c, i) => { const s = step(c); if (s == null && c !== 'm' && c !== 'p') return []; let d = 1; while (cell[i + d] === '-') d++; return [{ at: at0 + i, k: s == null ? c : one ? 'n' : 'X', line: s ?? 0, d, lead: s != null || c === 'm' && cell[i - 1] !== 'm' }]; });
export const barOf = (L, i) => L[i % L.length];
/** What of an idea belongs in a kind of section. Whatever a section doesn't say for itself, it takes from the riff. */
export const partOf = (W, role) => { const own = { open: W.open, open2: W.open, lift: W.lift, break: W.open, stop: W.open }[role]; return own ? { ...W, voice: W.voice, ...own, single: own.chords ? false : W.single } : W; };
const V = { X: .88, x: .68, o: .48, g: .25 };
/** The drummer's bars for a section, with the last beat of it across the kit. */
export function kitFor(P, role, bars, e, u) {
  const out = [], top = { lift: 'O', return: 'R', peak: 'R' }[role] || 'H', soft = .82 * (.84 + .18 * e); bars.forEach((b, i) => { const last = i === bars.length - 1, n = Math.round(b.len / u); for (const [lane, L] of Object.entries(P.kit)) { const cell = barOf(L, i); for (let s = 0; s < n; s++) { const v = V[cell[s % cell.length]]; if (!v || last && s >= n - 4 && lane !== 'S') continue; out.push({ t: b.at + s * u, lane: lane === 'H' ? top : lane, v: lane === 'H' ? v * soft : v, d: T }); } }
    if (last) [['S', .5], ['S', .68], ['T', .82], ['F', .94]].forEach(([lane, v], k) => out.push({ t: b.at + b.len - (4 - k) * u, lane, v, d: T })); }); const seen = new Map(); for (const n of out) { const k = n.t + n.lane; if (!seen.has(k) || seen.get(k).v < n.v) seen.set(k, n); } return [...seen.values()].sort((a, b) => a.t - b.t);
}
