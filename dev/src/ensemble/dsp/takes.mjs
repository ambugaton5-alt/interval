// Nobody strikes a string twice alike, and no two guitarists strike it the same way at the same moment.
// The guitars have one recording of every place on the neck. In a metal loop 208 muted notes came from 9 recordings, and the left and the right guitar played the same file 280 times out of 280:
// what should have been a wall of two guitars was one guitar, copied. Here every note has several takes: the same place played in a line going up or down (Guitar-TECHS, the same guitarist, guitar and day),
// and the places one and two frets away, moved back into tune.
const hash = (...k) => { let h = 2166136261; for (const x of k.join('|')) { h ^= x.charCodeAt(0); h = Math.imul(h, 16777619); } h ^= h >>> 15; h = Math.imul(h, 2246822507); h ^= h >>> 13; return (h >>> 0) / 4294967296; };
/** An order for n takes, another one every time round. Both sides of a doubled guitar read the same order half a round apart, so they never meet, and nothing comes twice in a row where the rounds join. */
const memo = new Map();
export function order(n, round, key) {
  const id = n + '|' + round + '|' + key; let o = memo.get(id); if (o) return o; const half = n >> 1, free = round % 32 === 0, was = free ? null : order(n, round - 1, key), next = round % 32 === 31 ? order(n, round + 1, key) : null, meets = (a, b) => a[n - 1] === b[0] || a[(n - 1 + half) % n] === b[half % n]; // every 32nd round starts afresh, and the one before it knows how
  for (let go = 0; go < 60; go++) { o = Array.from({ length: n }, (_, i) => i); for (let i = n - 1; i > 0; i--) { const j = Math.floor(hash(key, round, go, i) * (i + 1)); [o[i], o[j]] = [o[j], o[i]]; } if (n < 3 || !(was && meets(was, o)) && !(next && meets(o, next))) break; }
  if (memo.size > 4000) memo.clear(); memo.set(id, o); return o;
}
/** Which of n takes the strike number `i` gets. side: 0, or 1 for the other half of a doubled guitar. */
export const turn = (n, i, side, key) => n < 2 ? 0 : n === 2 ? (i + (side ? 1 : 0)) % 2 : order(n, Math.floor(i / n), key)[(i % n + (side ? n >> 1 : 0)) % n];
/** Everything that can stand in for one place on the neck. long: the note lasts longer than the notes that were cut out of a line. */
export function places(banks, name, kind, str, fret, long) {
  const b = banks[name], k = name + kind + str + ':' + fret + (long ? 'l' : '') + (banks.takes ? 't' : ''), M = b.places ||= new Map(); if (M.has(k)) return M.get(k); const at = (q, f) => { const z = b.by.get(q + str + ':' + f); return z ? z.find(x => x.fret === f) || z[0] : null; }, out = [], own = at(kind, fret); if (!own) { M.set(k, null); return null; }
  const add = (bank, z) => { if (z && !out.some(o => o.z === z)) out.push({ bank, z }); }; add(b, own); const T = !long && kind === 'open' && name === 'lead' && banks.takes, run = f => T && f > 0 ? [1, -1, 0].map(d => T.by.get('run' + str + ':' + f + ':' + d)?.[0]) : [];
  for (const z of run(fret)) add(T, z); const near = d => { const f = fret + d; if (f < 0 || f === 0 && fret > 0 && kind === 'open') return; add(b, at(kind, f)); }; for (const d of [1, -1, 2, -2]) near(d); if (out.length < 5) for (const d of [3, -3]) near(d); M.set(k, out); return out;
}
/** A held note with the vibrato the guitarist really gave it. */
export function shaken(banks, str, fret, samples) { const T = banks.takes; if (!T || fret < 1) return null; const L = [0, 1, -1].map(d => T.by.get('vib' + str + ':' + (fret + d))?.[0]).filter(z => z && z.fret > 0 && z.len > samples + 4800); return L.length ? L.map(z => ({ bank: T, z })) : null; }
/** One of the recordings that suit this strength, and not the one that was heard a moment ago. Where a strength has a single recording its neighbour takes every other turn. */
export function fresh(bank, key, vel) {
  const list = bank.by.get(key); if (!list) return null; if (list.length === 1) return list[0]; const last = bank.used ||= new Map(), far = z => z.vlo != null && z.vhi != null ? vel >= z.vlo && vel < z.vhi ? 0 : Math.min(Math.abs(vel - z.vlo), Math.abs(vel - z.vhi)) : Math.abs((z.v ?? .7) - vel); let best = 1e9; for (const z of list) best = Math.min(best, far(z));
  const within = d => list.filter(z => far(z) <= best + d), now = bank.count = (bank.count || 0) + 1, when = z => last.get(z) ?? -1; let ok = within(list[0].lane ? .09 : .02); if (ok.length < 3) ok = within(.14); if (ok.length < 2) ok = [...list].sort((a, b) => far(a) - far(b)).slice(0, 2);
  // Of the ones that waited longest, whichever. A fixed round of takes is a pattern, and people hear patterns.
  const L = [...ok].sort((a, b) => when(a) - when(b)), n = Math.max(1, Math.ceil(L.length / 2)), z = L[Math.floor(hash(key, now, bank.turn || 0) * n)]; last.set(z, now); return z;
}
/** The small differences between two strikes: in cents, and how bright. The two sides of a doubled guitar are never in tune to the hair. */
export const touch = (ch, i, key, side) => ({ cents: (hash(ch, i, key, 'tune') - .5) * 5 + (side ? 2 : side === 0 ? -2 : 0), edge: .9 + .2 * hash(ch, i, key, 'edge') });
