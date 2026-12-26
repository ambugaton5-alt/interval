// The chords around a chord. Bend one string of it and see what it is called now, or ask which plain chords lie one small move away. Pure.
import { grips, far, moves, own } from './lead.js'; import { roof } from './why.js';
const plain = c => c.tones.some(t => t.role === '3'), mod = (a, b) => (a % b + b) % b, KINDS = ['', 'm', 'sus4', 'sus2', 'dim', 'aug', '7', 'maj7', 'm7', 'm7b5', 'mmaj7', '6', 'm6', 'add9', '7sus4', '5'];
// What three notes of a four note chord must still say for its name to hold.
const NEED = { 7: [4, 10], maj7: [4, 11], m7: [3, 10], m7b5: [3, 6, 10], mmaj7: [3, 11], 6: [4, 9], m6: [3, 9], add9: [4, 2], '7sus4': [5, 10] };
export const SET = { '': [0, 4, 7], m: [0, 3, 7], sus4: [0, 5, 7], sus2: [0, 2, 7], dim: [0, 3, 6], aug: [0, 4, 8], 7: [0, 4, 7, 10], maj7: [0, 4, 7, 11], m7: [0, 3, 7, 10], m7b5: [0, 3, 6, 10], mmaj7: [0, 3, 7, 11], 6: [0, 4, 7, 9], m6: [0, 3, 7, 9], add9: [0, 4, 7, 2], '7sus4': [0, 5, 7, 10], 5: [0, 7], dim7: [0, 3, 6, 9], '7#9': [0, 4, 7, 10, 3] };

/**
 * What to call these pitches, the likeliest first: [{ symbol, pc, kind, whole }]. spell(pc, kind) gives a root its letters. was is the chord it came from: a name on the same root is the one a player hears, because the ear keeps its root until something moves it.
 */
export function named(mids, spell, was = null) {
  const pcs = [...new Set(mids.map(m => mod(m, 12)))], bass = mod(Math.min(...mids), 12), out = []; if (pcs.length < 2) return out;
  for (let pc = 0; pc < 12; pc++) for (const [i, kind] of KINDS.entries()) { const S = SET[kind].map(n => mod(n + pc, 12)), whole = S.length === pcs.length && pcs.every(p => S.includes(p)); if (!whole && !(NEED[kind] && pcs.length === 3 && pcs.every(p => S.includes(p)) && NEED[kind].every(n => pcs.includes(mod(n + pc, 12))))) continue;
    out.push({ symbol: spell(pc, kind) + kind, pc, kind, whole, cost: (whole ? 0 : 2.2) + i * .05 + (was && was.pc === pc ? -1 : 0) + (pc === bass ? -.3 : 0) + (kind === '6' || kind === 'm6' ? .6 : 0) }); }
  return out.sort((a, b) => a.cost - b.cost);
}

/** Where a string of this grip can be bent to: the least and the most pitch it can take without passing its neighbours or running off the neck. */
export function room(g, i, inst, lowest, top = 15) { const s = g.s0 + i, a = Math.max(inst.midi[s] + lowest, i ? g.m[i - 1] + 1 : -Infinity), z = Math.min(inst.midi[s] + Math.min(top, inst.frets), i < 2 ? g.m[i + 1] - 1 : Infinity); return [a, z]; }

/** The plain chords near this one, held where this one is held: { one: [], two: [], out: [] } of { c, by, moved }. one and two count the strings that move; out is two strings again, but to a chord the key does not have. */
export function around(c, g, chords, inst, key) {
  const mine = own(c).map(t => t.pc), found = chords.filter(d => !(d.pc === c.pc && own(d).every(t => mine.includes(t.pc)))).map(d => { let b = null; for (const h of grips(d, g.s0, inst)) { const n = far(g, h) + h.cost; if (!b || n < b.n) b = { n, h }; } if (!b) return null; const l = moves(g, b.h).filter(m => m.by); return { c: d, grip: b.h, moved: l.length, by: l.reduce((n, m) => n + Math.abs(m.by), 0), inside: own(d).every(t => key.has(t.pc)), kin: plain(d) === plain(c) }; }).filter(Boolean).sort((a, b) => a.by - b.by || b.inside - a.inside || b.kin - a.kin);
  return { one: found.filter(x => x.moved === 1), two: found.filter(x => x.moved === 2 && x.inside), out: found.filter(x => x.moved === 2 && !x.inside && !roof(c, x.c)) };
}
