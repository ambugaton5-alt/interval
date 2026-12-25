// Odd meters the way players find them: a bar of four that loses its last eighth, or a bar of four with a piece of another behind it.
// What everybody plays together stays together, so the backbeat and the riff still lean on the same places.
const U = 96, kept = new WeakMap();
/** Where each new bar comes from: [[bar in the scene, from beat, to beat], …]. */
function cuts(m, to, n) { if (to < m) return Array.from({ length: n }, (_, b) => [[b, 0, to]]); const out = []; for (let b = 0; b + 1 < n; b += 2) out.push([[b, 0, m], [b + 1, 0, to - m]]); return out; }
export function remeter(scene, to) {
  if (scene.m === to) return scene; if (scene.m !== 4 || to < 2.5 || to > 7) return null; let c = kept.get(scene); if (!c) kept.set(scene, c = new Map()); if (c.has(to)) return c.get(to); const C = cuts(4, to, scene.n); if (C.length < 4) return null;
  const move = L => C.flatMap((P, b) => { let at = b * to * U; return P.flatMap(([src, a, z]) => { const lo = (src * 4 + a) * U, hi = (src * 4 + z) * U, x = L.filter(n => n[0] >= lo - 6 && n[0] < hi - 6).map(n => [n[0] - lo + at, Math.min(n[1], n[0] + n[1] > (src + 1) * 4 * U ? n[1] : hi - n[0]), n[2], n[3]]); at += (z - a) * U; return x; }); });
  const lay = L => { const out = []; C.forEach((P, b) => { let at = b * to; for (const [src, a, z] of P) { let cur = L[0]; for (const x of L) if (x[0] <= src * 4 + a + .01) cur = x; for (const x of [[src * 4 + a, cur[1], cur[2]], ...L.filter(x => x[0] > src * 4 + a + .01 && x[0] < src * 4 + z - .3)]) { const p = out.at(-1); if (!p || p[1] !== x[1] || p[2] !== x[2]) out.push([x[0] - src * 4 - a + at, x[1], x[2]]); } at += z - a; } }); return out; };
  const r = { ...scene, id: scene.id + '/' + to, m: to, n: C.length, chords: lay(scene.chords), anchor: lay(scene.anchor), parts: scene.parts.map(p => ({ ...p, n: move(p.n) })).filter(p => p.n.length > 1), cut: true }; c.set(to, r); return r;
}
