// A musician's arrangement in the scale you are practicing. Every note keeps its place: the same step of the scale, over the same step of the harmony,
// at the same moment, just as hard. Where the new scale has no stable chord on a step, a chord that does the same job stands in for it.
//
// A card is a score somebody wrote, as plain data (dev/ensemble/written/score.mjs reads one from a file):
//   { home, mode, bars: [[start, length]], chords: [[pitch class, kind] | null, two to a bar], notes: [[player, start, length, pitch, strength]] }, all in beats.
import { parseKey, MODES, mod, spell } from './theory.mjs';
import { ABOUT } from './modes.mjs';

/** Which step of the scale a pitch is, and how far above that step if it isn't in the scale. */
export const stepOf = (S, home, m) => { const o = mod(m - home), k = S.indexOf(o); if (k >= 0) return { k, alt: 0 }; const below = S.filter(s => s < o).length - 1; return { k: below, alt: o - S[below] }; };
const fifth = (S, k) => mod(S[(k + 4) % 7] - S[k]) === 7;

/**
 * For each step of a scale, the step whose chord is played there. Only steps without a perfect fifth are moved, and home never is.
 * `power`: heavy guitars sound the root and the fifth only, so the note that names the scale has to be one of those two to be heard.
 */
export function stand(mode, power = false) {
  const S = MODES[mode], { own = [], end = {} } = ABOUT[mode] || {}, three = k => [0, 2, 4].map(i => S[(k + i) % 7]), heard = k => power ? [S[k], S[(k + 4) % 7]] : three(k);
  return S.map((_, k) => { if (!k || fifth(S, k)) return k; const lost = new Set(three(k));
    return S.map((_, j) => j).filter(j => j !== k && fifth(S, j)).map(j => ({ j, s: three(j).filter(x => lost.has(x)).length + (heard(j).some(x => own.includes(x)) ? power ? 1.6 : .8 : 0) + (end[j + 1] || 0) * .7 - (j ? 0 : 1.2) })).sort((a, b) => b.s - a.s)[0]?.j ?? k; });
}
/** If nothing in a stretch says which scale this is, the last chord before home becomes the one that does. { half bar: step } */
function tellIt(card, mode, sub, from, a, z) {
  const S = MODES[mode], { own = [], end = {} } = ABOUT[mode] || {}, says = k => own.includes(S[k]) || own.includes(S[(k + 4) % 7]), L = card.chords.slice(a, z).map(c => c && sub[stepOf(from, card.home, c[0]).k]);
  const best = S.map((_, k) => k).filter(k => k && fifth(S, k) && says(k)).sort((p, q) => (end[q + 1] || 0) - (end[p + 1] || 0))[0]; if (best == null) return {};
  let i = L.length - 1; while (i >= 0 && !L[i]) i--; if (i < 0) i = L.length - 1; const was = L[i], out = {}; for (; i >= 0 && L[i] === was && L.length - i < 9; i--) out[a + i] = best; return out;
}
/** How much of the time the scale's own note is sounding, in anybody's part. */
function telling(notes, home, own) { let all = 0, mine = 0; for (const [who, , d, m] of notes) if (who !== 'drums') { const x = Math.min(d, 2); all += x; if (own.includes(mod(m - home))) mine += x; } return all ? mine / all : 0; }

/** The lowest note each player has. A writer who went lower had a lower string. */
const LOWEST = { bass: 28, gtr: 40, gtrR: 40, gtr2: 40, gtr3: 40, lead: 40 }, HIGHEST = { bass: 60, gtr: 84, gtrR: 84, gtr2: 86, gtr3: 86, lead: 86 };
/** What falls off the neck is played an octave away, the whole grip together, as anybody would. `also` are the same notes in the other scale of a pair, so both make the same choice. */
function onTheNeck(notes, card, also = null) {
  const low = {}, grips = new Map(); for (const [who, , , m] of card.notes) if (LOWEST[who]) low[who] = Math.min(low[who] ?? LOWEST[who], m);
  notes.forEach((n, i) => { if (!LOWEST[n[0]]) return; const k = n[0] + ':' + n[1].toFixed(2), m = [n[3], also?.[i][3] ?? n[3]], g = grips.get(k) || { lo: 999, hi: 0, L: [] }; g.lo = Math.min(g.lo, ...m); g.hi = Math.max(g.hi, ...m); g.L.push(n); grips.set(k, g); });
  for (const [k, g] of grips) { const who = k.split(':')[0], by = g.lo < low[who] ? 12 : g.hi > HIGHEST[who] ? -12 : 0; if (by) for (const n of g.L) n[3] += by; } return notes;
}
/**
 * @param stretches  [[first bar, bar after the last]], each judged by itself. The whole piece if left out.
 * @param tell  false keeps every chord on its own step, for hearing one scale against another with nothing else changed.
 * @param against  that other scale, so that both halves of the pair lie in the same place on the neck.
 */
export function adapt(card, key, { stretches = null, tell = true, against = null } = {}) {
  const K = parseKey(key), to = MODES[K.mode], from = MODES[card.mode], own = ABOUT[K.mode]?.own || [], lift = mod(K.pc - card.home + 6) - 6, at = b => card.bars[b]?.[0] ?? Infinity;
  if (to.length !== 7) throw Error(`${key} doesn’t have seven notes, so a written part can’t be laid over it.`);
  const slot = t => { let i = card.bars.findIndex(([a, l]) => t < a + l - .02); if (i < 0) i = card.bars.length - 1; const [a, l] = card.bars[i]; return i * 2 + (t - a >= l / 2 - .02 ? 1 : 0); }, chordAt = h => card.chords[h] || card.chords[h - h % 2];
  const write = (sub, fix, a, z) => card.notes.filter(n => n[1] >= a - .02 && n[1] < z - .02).map(([who, t, d, m, v]) => { if (who === 'drums') return [who, t, d, m, v];
    const h = slot(t + .01), c = tell ? chordAt(h) : null, r = c ? stepOf(from, card.home, c[0]).k : 0, q = stepOf(from, card.home, m), oct = Math.floor((m - card.home - from[q.k]) / 12); let by = (c ? fix[h] ?? sub[r] : 0) - r; if (by > 3) by -= 7; if (by < -3) by += 7;
    const k = q.k + by; return [who, t, d, card.home + lift + 12 * (oct + Math.floor(k / 7)) + to[mod(k, 7)], v]; });
  const notes = [], steps = card.chords.map(() => null), said = [];
  for (const [b0, b1] of stretches || [[0, card.bars.length]]) {
    const a = at(b0), z = at(b1), [plain, power] = [false, true].map(p => { const sub = stand(K.mode, p), notes = write(sub, {}, a, z); return { sub, fix: {}, notes, own: telling(notes, K.pc, own) }; });
    let pick = plain.own >= .04 || power.own <= plain.own + .02 ? plain : power;
    if (tell && pick.own < .025) { const fix = tellIt(card, K.mode, pick.sub, from, b0 * 2, Math.min(card.chords.length, b1 * 2)), n = write(pick.sub, fix, a, z), o = telling(n, K.pc, own); if (o > pick.own) pick = { ...pick, fix, notes: n, own: o }; }
    notes.push(...pick.notes); said.push({ from: b0, to: Math.min(b1, card.bars.length), own: pick.own, changed: Object.keys(pick.fix).length });
    for (let h = b0 * 2; h < Math.min(card.chords.length, b1 * 2); h++) { const c = card.chords[h]; if (c) steps[h] = tell ? pick.fix[h] ?? pick.sub[stepOf(from, card.home, c[0]).k] : stepOf(from, card.home, c[0]).k; }
  }
  const loose = notes.map(n => n.slice()); onTheNeck(notes, card, against && adapt(card, against, { stretches, tell }).loose); const root = k => mod(K.pc + to[k]); return { ...card, key, home: K.pc, mode: K.mode, lift, notes, steps, chords: steps.map((k, h) => k == null ? null : [root(k), card.chords[h][1]]), names: steps.map(k => k == null ? null : spell(K.scale.find(s => s.pc === root(k)).l, root(k))), said, loose };
}
