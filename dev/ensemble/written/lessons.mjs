// What the band takes away from a score: scenes of up to eight bars, each with everybody's part, the chords under it and how full it is.
// Nothing here is chosen by hand. The result is written to the sound folder on this machine, never to the repository.
import { mod, MODES } from '../../src/ensemble/theory.mjs'; import { grips, KINDS } from './read.mjs';
const sum = a => a.reduce((p, q) => p + q, 0), r3 = x => Math.round(x * 1000) / 1000, U = 96; // 96 steps to a beat

/** The note each stretch stands on. A move shorter than two beats belongs to the riff, not to the harmony. */
export function anchors(changes, len) {
  const L = changes.map(([t, r, k], i) => ({ t, r, k, d: (changes[i + 1]?.[0] ?? len) - t })), out = []; for (const c of L) { const p = out.at(-1); if (p && (p.r === c.r || c.d < 1.9 && L.length > 1)) { p.d += c.d; continue; } if (p && p.d < 1.9) { p.r = c.r; p.k = c.k; p.d += c.d; continue; } out.push({ ...c }); } return out.map(c => [r3(c.t), c.r, c.k]);
}
/** Somebody taking a solo: many notes, and no bar like another. In a band for practicing, that place is yours. */
export function soloing(p, m, n) {
  const B = Array.from({ length: n }, () => new Set()); for (const [t, , q] of p.n) { const b = Math.floor((t + 6) / U / m); if (B[b]) { B[b].add('t' + Math.round((t - b * m * U) / 12)); B[b].add('p' + Math.round((t - b * m * U) / 12) + ':' + q % 12); } } const on = B.filter(b => b.size), rate = p.n.length / (m * Math.max(1, on.length)); if (on.length < 2 || rate < 1.1) return false;
  const like = (a, b) => { let k = 0; for (const x of a) if (b.has(x)) k++; return k / (a.size + b.size - k); }; return sum(on.map((a, i) => Math.max(...on.map((b, j) => i === j ? 0 : like(a, b))))) / on.length < (rate > 1.8 ? .5 : .38);
}
/** Some writers fake an echo, or thicken a line, by copying a part a little later or an octave away. That is an effect, not another player. */
export function noCopies(parts) {
  const L = parts.filter(p => p.role !== 'drums').sort((a, b) => b.n.length - a.n.length || a.n[0][0] - b.n[0][0]), drop = new Set(); for (const a of L) for (const b of L) { if (a === b || drop.has(a) || drop.has(b) || b.n.length > a.n.length * 1.05 || a.role === 'bass' || b.role === 'bass' || a.n.length < 6 || b.n.length < 4) continue; if (['heavy', 'clean', 'acoustic'].includes(a.fam) && a.role === 'riff' && b.role === 'riff') continue; // two guitars on one riff are a left and a right
    const at = new Map(); for (const [t, , m] of a.n) { const k = Math.round(t / 6); (at.get(k) || at.set(k, new Set()).get(k)).add(m % 12); } const has = (t, m) => { const k = Math.round(t / 6); return [k - 1, k, k + 1].some(q => at.get(q)?.has(m % 12)); };
    for (let late = 0; late <= 192; late += 12) { let hit = 0; for (const [t, , m] of b.n) if (has(t - late, m)) hit++; if (hit / b.n.length > (late ? .72 : .85)) { const earlier = late && b.n[0][0] < a.n[0][0] - 3; drop.add(earlier ? a : b); break; } if (late) { let back = 0; for (const [t, , m] of b.n) if (has(t + late, m)) back++; if (back / b.n.length > .8 && b.n.length > a.n.length * .7) { drop.add(a); break; } } } } return parts.filter(p => !drop.has(p));
}
/** How hard each strike is next to this player's own loud ones, which count as 80. A snare played at a third of the accent is a ghost note, and it has to stay one. Every drum has its own idea of loud. */
export function touch(q) {
  const lane = m => q.role !== 'drums' ? 'n' : m === 35 || m === 36 ? 'k' : m >= 37 && m <= 40 ? 's' : [42, 44, 46].includes(m) ? 'h' : [51, 53, 59].includes(m) ? 'r' : [49, 52, 55, 57].includes(m) ? 'c' : [41, 43, 45, 47, 48, 50].includes(m) ? 't' : 'p', by = new Map(); for (const n of q.notes) { const k = lane(n.m); (by.get(k) || by.set(k, []).get(k)).push(n.v); }
  const ref = new Map([...by].map(([k, V]) => { V.sort((a, b) => a - b); return [k, V[Math.floor(V.length * .88)] || .7]; })); return n => Math.max(12, Math.min(100, Math.round(80 * n.v / ref.get(lane(n.m)))));
}
/** A section often starts early: everybody hits an eighth before the bar line and lets it ring. Cut at the line, the scene would open with nobody on the one, so whoever did that hits it there. */
function firsts(parts, t0) {
  const before = o => o.t < t0 - .06 && o.t > t0 - .8, tuned = new Map(); for (const q of parts) if (q.role !== 'drums' && !q.notes.some(o => o.t >= t0 - .06 && o.t < t0 + .3)) { const L = q.notes.filter(o => before(o) && o.t + (o.r ?? o.d) > t0 + .15), at = Math.max(...L.map(o => o.t)); if (L.length) tuned.set(q, L.filter(o => at - o.t < .1).map(o => ({ ...o, t: t0, d: Math.max(.1, o.d - (t0 - o.t)), ...(o.r ? { r: Math.max(.1, o.r - (t0 - o.t)) } : {}), was: o.t }))); }
  const hits = [...tuned.values()].flat().map(o => o.was), HARD = [35, 36, 49, 57, 52, 55]; return q => q.role !== 'drums' ? tuned.get(q) || [] : !hits.length || q.notes.some(o => HARD.includes(o.m) && o.t >= t0 - .06 && o.t < t0 + .2) ? [] : [...new Map(q.notes.filter(o => before(o) && HARD.includes(o.m) && hits.some(h => Math.abs(h - o.t) < .08)).map(o => [o.m, { ...o, t: t0 }])).values()];
}
export function scenesOf(x) {
  const hard = new Map(x.parts.map(q => [q.id, touch(q)]));
  const out = [], seen = {}; for (const s of x.secs) {
    for (let a = s.a; a < s.z; a += 8) { const z = Math.min(s.z, a + 8), n = z - a; if (n < 4 || n % 2) continue; const m = x.bars[a][1]; if (x.bars.slice(a, z).some(b => b[1] !== m)) continue;
      const t0 = x.bars[a][0], len = n * m, inside = L => L.filter(q => q.t >= t0 - .06 && q.t < t0 + len - .06), B = x.beats.map((b, i) => ({ b, c: x.chords[i] })).filter(o => o.b.b >= a && o.b.b < z), changes = []; for (const { b, c } of B) { const p = changes.at(-1); if (c && (!p || p[1] !== c[0] || p[2] !== c[1])) changes.push([r3(b.t - t0), c[0], c[1]]); }
      if (!changes.length) continue; if (changes[0][0] > 0) changes[0][0] = 0; const parts = [], first = firsts(x.parts, t0); for (const q of x.parts) { const L = [...first(q), ...inside(q.notes)], role = s.jobs[q.id]; if (!role || L.length < 2) continue; parts.push({ role, fam: q.fam, prog: q.prog, ch: q.ch, n: L.map(o => [Math.round((o.t - t0) * U), Math.max(4, Math.round((o.r ?? o.d) * U)), o.m, hard.get(q.id)(o)]) }); }
      const bars = (p, f) => Array.from({ length: n }, (_, i) => p.n.some(o => Math.floor((o[0] + 6) / U / m) === i && (!f || f(o)))).filter(Boolean).length / n, played = parts.filter(p => p.role !== 'voice'), drums = played.find(p => p.role === 'drums'); if (!drums || bars(drums) < .75) continue;
      const on = new Set(played.flatMap(p => p.n.map(o => Math.round(o[0] / 8)))), hits = drums.n.length / len, loud = sum(drums.n.map(o => o[3])) / drums.n.length / 100, heavy = played.some(p => p.fam === 'heavy' && p.role === 'riff'), thick = played.length;
      const K = [35, 36], S = [37, 38, 39, 40], beat = f => Array.from({ length: len }, (_, i) => drums.n.some(o => Math.floor((o[0] + 8) / U) === i && f(o[2]))), any = beat(() => true), sn = beat(m => S.includes(m)), steady = r3(any.filter(Boolean).length / len * (Array.from({ length: n }, (_, i) => sn.slice(i * m, i * m + m).some(Boolean)).filter(Boolean).length / n)), kicks = drums.n.filter(o => K.includes(o[2])).length / n;
      seen[s.name] = (seen[s.name] || 0) + 1; if (seen[s.name] > 3) continue;
      out.push({ id: `${x.id}:${s.name}${seen[s.name] > 1 ? seen[s.name] : ''}`, from: x.id, at: a, genre: x.genre, bpm: Math.round(x.bpm * 10) / 10, m, n, played: x.played, key: [s.key.home, s.key.mode], chords: changes, anchor: anchors(changes, len), steady, kicks: r3(kicks), walk: r3(walking(parts, len)), swing: r3(swinging(parts)), full: r3(.34 * Math.min(1, on.size / len / 4) + .26 * Math.min(1, thick / 8) + .2 * Math.min(1, hits / 5) + .12 * loud + (heavy ? .08 : 0)), parts: noCopies(parts).map(p => { const q = ['line', 'arp'].includes(p.role) && soloing(p, m, n) ? { ...p, role: 'solo' } : p; return ['riff', 'bass', 'comp'].includes(q.role) ? { ...q, alive: alive(q, anchors(changes, len), len) } : q; }) });
    } }
  return out;
}
/**
 * How much there is to listen to, 0 to 1, for a riff, a bass or chords: whether it leaves its root, whether its notes have different lengths, and whether any of them fall where you don't expect them.
 * Straight eighths on one string are correct, and nobody wants to practice over them for three minutes.
 */
export function alive(p, anchor, len) {
  const G = []; for (const x of [...p.n].sort((a, b) => a[0] - b[0] || a[2] - b[2])) if (!G.length || x[0] - G.at(-1)[0] > 5) G.push(x); if (G.length < 6) return 0; const root = t => { let r = anchor[0][1]; for (const c of anchor) if (c[0] <= t / U + .05) r = c[1]; return r; }, moves = G.filter(x => (x[2] - root(x[0]) + 144) % 12 !== 0).length / G.length;
  const gaps = new Map(); G.slice(1).forEach((x, i) => { const g = Math.min(16, Math.round((x[0] - G[i][0]) / 24)); gaps.set(g, (gaps.get(g) || 0) + 1); }); const kinds = [...gaps.values()].filter(k => k / (G.length - 1) > .07).length, at = x => (((x[0] / U) % 1) + 1.02) % 1, odd = G.filter(x => at(x) > .15 && Math.abs(at(x) - .52) > .12).length / G.length, push = G.filter((x, i) => Math.abs(at(x) - .52) < .12 && (G[i + 1]?.[0] ?? 1e9) - x[0] > 60).length / G.length;
  return r3(.4 * Math.min(1, moves / .35) + .35 * Math.min(1, (kinds - 1) / 2) + .25 * Math.min(1, (odd + push) / .3)); void len;
}
/** How much of the bass is one note to a beat, and how late the offbeats of the cymbals come: .5 is even, .67 is a triplet. */
const walking = (P, len) => { const b = P.find(p => p.role === 'bass' && p.fam === 'bass'); if (!b) return 0; const on = new Set(), off = new Set(); for (const [t] of b.n) { const q = Math.round(t / U); (Math.abs(t / U - q) < .2 ? on : off).add(q); } return Math.max(0, on.size - off.size * .7) / len; };
const swinging = P => { const d = P.find(p => p.role === 'drums'), L = d ? d.n.filter(o => [42, 44, 46, 51, 53, 59].includes(o[2])).map(o => (o[0] / U + 100) % 1).filter(x => x > .4 && x < .85) : []; return L.length < 6 ? .5 : L.sort((a, b) => a - b)[L.length >> 1]; };
export const UNIT = U;
