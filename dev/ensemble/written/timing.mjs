// Learns when people strike, from the same scenes: every place in every bar is a decision, seen with some of the other players or without them.
import { gridded, VOICES } from '../../src/ensemble/people/grid.mjs'; import { placed, answer, MOVES, feelOf, level } from '../../src/ensemble/people/time.mjs';
/** How the others are heard while learning: everybody who might already be playing when this voice comes in. */
export const BEFORE = { K: ['S', 'H', 'riff', 'bass'], S: ['K', 'H', 'riff'], H: ['K', 'S', 'riff'], riff: ['K', 'S', 'H', 'tune'], bass: ['K', 'S', 'H', 'riff', 'comp'], comp: ['K', 'S', 'H', 'bass', 'tune'], tune: ['K', 'S', 'riff', 'bass', 'comp'] };
export const turnsOf = (s, g) => new Set(s.anchor.map(c => Math.round(c[0] * g)));
export function choices(scenes, v, { seed = 11, most = 260000 } = {}) {
  const names = new Map(), id = x => { let i = names.get(x); if (i == null) names.set(x, i = names.size); return i; }, data = []; let sd = seed; const r = () => (sd = (sd * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff, use = scenes.map(s => ({ s, x: gridded(s) })).filter(o => o.x.rows[v]); let size = use.reduce((a, o) => a + o.x.rows[v].length, 0), share = Math.min(1, most / size);
  for (const { s, x } of use) { if (r() > share) continue; const row = x.rows[v], on = [...row].filter(c => c !== '.').length, much = level(on / (s.m * s.n)), rows = Object.fromEntries(Object.entries(x.rows).map(([k, R]) => [k, R])), turns = turnsOf(s, x.g), given = BEFORE[v].filter(w => x.rows[w] && r() < .62), o = { rows, row, v, g: x.g, per: x.per, turns, feel: feelOf(s.genre), bpm: s.bpm, much, given };
    for (let i = 0; i < row.length; i++) { const F = placed({ ...o, i }), C = [Uint16Array.from(answer(F, row[i]), id)]; for (const y of MOVES[v]) if (y !== row[i]) C.push(Uint16Array.from(answer(F, y), id)); data.push({ C, from: s.from }); } }
  return { names, data };
}
void VOICES;
