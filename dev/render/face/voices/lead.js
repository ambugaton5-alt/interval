// Three strings through a run of chords. Each string is one voice: it holds its fret, or it goes to the nearest one the next chord needs. Pure: chords, strings and frets in, places out.
// A chord here is { pc, name, tones: [{ pc, name, role }] }, the way changes.js reads it. An instrument is what model.instrument gives: midi, n, frets, capo, starts.
const mod = (a, b) => (a % b + b) % b, TOP = 15, REACH = 4;
export const low = (inst, s) => Math.max(inst.capo || 0, inst.starts?.[s] || 0);

// What a chord loses when a note of it is left out. Three strings cannot hold five notes, so the ones that say what the chord is go first: its third or whatever stands in the third's place, then its seventh or a bent fifth, then what was laid on top. The bass has the root, and nobody misses a plain fifth.
const third = c => c.tones.find(t => /3$/.test(t.role) && t.role !== '♯3') ?? c.tones.find(t => t.role === '4' || t.role === '2');
export const worth = (c, t) => t === third(c) ? 6 : /7$/.test(t.role) ? 4 : t.role === '♭5' || t.role === '♯5' ? 4.5 : t.role === '5' ? 0 : t.role === 'R' ? 1.2 : 3;
// A bass note that is no part of the chord belongs to the bass.
export const own = c => c.tones.filter(t => !t.guest);
// The two notes without which it is another chord: its third, and the one that makes it more than a triad.
const must = c => { const T = own(c), more = T.find(t => /7$/.test(t.role)) ?? (T.length > 3 ? T.find(t => !['R', '5'].includes(t.role) && t !== third(c)) : null); return T.length < 3 ? [] : [third(c), more].filter(Boolean).map(t => t.pc); };

/** The sets of three neighbouring strings, the thinnest first. A string tuned out of order, as on a ukulele, cannot be the bottom of one. */
export const sets = inst => Array.from({ length: Math.max(0, inst.n - 2) }, (_, i) => inst.n - 3 - i).filter(s => inst.midi[s] < inst.midi[s + 1] && inst.midi[s + 1] < inst.midi[s + 2]);

/** Every way to hold a chord on strings s0, s0+1, s0+2: { s0, f, m, t, cost }. f are frets, m pitches, t the notes, all from the lowest string up. */
export function grips(c, s0, inst) {
  const T = own(c), few = new Set(T.map(t => t.pc)).size < 3, out = [], top = Math.min(TOP, inst.frets), on = [0, 1, 2].map(i => { const l = [], s = s0 + i; for (let f = low(inst, s); f <= top; f++) { const t = T.find(t => t.pc === mod(inst.midi[s] + f, 12)); if (t) l.push({ f, m: inst.midi[s] + f, t }); } return l; });
  for (const a of on[0]) for (const b of on[1]) { if (b.m - a.m < 2) continue; if (!few && b.t.pc === a.t.pc) continue; for (const d of on[2]) {
    if (d.m - b.m < 2 || d.m - a.m > 14 || !few && (d.t.pc === a.t.pc || d.t.pc === b.t.pc)) continue; const l = [a, b, d], held = l.filter((x, i) => x.f > low(inst, s0 + i)).map(x => x.f), span = held.length ? Math.max(...held) - Math.min(...held) : 0; if (span > REACH) continue;
    if (held.length < 3 && held.length && Math.max(...held) > 5) continue;      // an open string beside a hand at the ninth fret is another kind of music
    const has = new Set(l.map(x => x.t.pc)), miss = T.reduce((n, t) => n + (has.has(t.pc) ? 0 : worth(c, t)), 0); out.push({ s0, f: l.map(x => x.f), m: l.map(x => x.m), t: l.map(x => x.t), cost: miss + (b.m - a.m === 2 ? .9 : 0) + (d.m - b.m === 2 ? .9 : 0) + (span > 3 ? .4 : 0) }); } }
  const M = must(c), full = out.filter(g => M.every(pc => g.t.some(t => t.pc === pc))); return full.length ? full : out;
}

/** How far three voices go from one grip to another. A string that has to jump counts for more than two that step, and a flat seventh that climbs has lost its way: it wants to fall. */
export const far = (a, b) => a.m.reduce((n, m, i) => { const d = Math.abs(b.m[i] - m); return n + d + Math.max(0, d - 2) * .7 + (a.t[i].role === '♭7' && b.m[i] > m + 1 ? 1.2 : 0); }, 0);
export const moves = (a, b) => a.m.map((m, i) => ({ i, by: b.m[i] - m, from: a.t[i], to: b.t[i] }));
const middle = g => g.f.reduce((a, b) => a + b) / 3;

/** Every road through the chords: from each place the first one can be held, the least movement all the way round and back to where it began. The best first, the thinnest strings before the others. */
export function roads(chords, inst, { loop = true } = {}) {
  const out = []; for (const [k, s0] of sets(inst).entries()) {
    const G = chords.map(c => grips(c, s0, inst)); if (G.some(l => !l.length)) continue;
    const least = Math.min(...G[0].map(g => g.cost)), found = []; for (const start of G[0]) { if (start.cost > least + 1.3) continue;
      let row = [{ g: start, cost: start.cost, was: null }]; for (let i = 1; i < G.length; i++) row = G[i].map(g => { let b = null; for (const r of row) { const c = r.cost + far(r.g, g) + Math.abs(middle(g) - middle(start)) * .06; if (!b || c < b.cost) b = { g, cost: c, was: r }; } return { ...b, cost: b.cost + g.cost }; });
      let end = null; for (const r of row) { const c = r.cost + (loop && G.length > 1 ? far(r.g, start) * .45 : 0); if (!end || c < end.cost) end = { r, cost: c }; } const path = []; for (let r = end.r; r; r = r.was) path.unshift(r.g); found.push({ s0, grips: path, cost: end.cost / chords.length }); }
    const best = Math.min(...found.map(r => r.cost)); for (const r of found) if (r.cost < best + 2.5) out.push({ ...r, set: k, away: Math.abs(middle(r.grips[0]) - 5) }); }
  return out.sort((a, b) => a.set - b.set || a.cost + a.away * .22 - b.cost - b.away * .22);
}

/** The line most worth playing by itself: the one that keeps moving, and by the smallest steps, onto the notes that say what each chord is. */
export function lead(path, loop = true) {
  let best = 2, most = -Infinity; const n = path.length; for (const i of [2, 1, 0]) { let v = 0; for (let k = 0; k < (loop && n > 2 ? n : n - 1); k++) { const a = path[k], b = path[(k + 1) % n], d = Math.abs(b.m[i] - a.m[i]); v += (d === 1 ? 2 : d === 2 ? 1.1 : d ? -.8 * (d - 2) : 0) + (/^♭?[37]$/.test(b.t[i].role) ? .4 : 0); } if (v > most + 1e-9) { most = v; best = i; } } return best;
}
