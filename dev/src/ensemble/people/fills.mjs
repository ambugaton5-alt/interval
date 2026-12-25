// How a drummer leads into the next section. The same eight bars come round many times in a loop, and nobody leaves them the same way every time.
import { rng } from '../theory.mjs';
const U = 96, TOMS = [41, 43, 45, 47, 48, 50], SNARE = [37, 38, 40], TIME = [42, 44, 46, 51, 53, 59], CRASH = [49, 52, 55, 57], KICK = [35, 36], SHAKEN = [54, 69, 70, 82], mid = L => [...L].sort((a, b) => a - b)[L.length >> 1] ?? 0;
const drumsOf = s => s.parts.filter(p => p.role === 'drums').sort((a, b) => b.n.length - a.n.length)[0] || null;
/** How many beats before the end the drummer leaves the beat he was keeping, and how much he does there: [beats, weight], or null when he plays straight on. Every bar is counted back from its end, so that it works in seven too. */
export function wayOut(s) {
  const d = drumsOf(s); if (!d || s.n < 4) return null; const bar = s.m * U, K = Math.floor(s.m), B = Array.from({ length: s.n }, () => Array.from({ length: K }, () => [0, 0, 0])); for (const [t, , m, v] of d.n) { if (v < 28) continue; const b = Math.floor((t + 6) / bar), k = Math.floor(((b + 1) * bar - t - 6.01) / U); if (b < 0 || b >= s.n || k < 0 || k >= K) continue; const x = B[b][k]; if (TOMS.includes(m)) x[0]++; else if (SNARE.includes(m)) x[1]++; else if (TIME.includes(m)) x[2]++; }
  const struck = B.at(-1).map((x, k) => x[0] + Math.max(0, x[1] - mid(B.map(b => b[k][1]))) * .9), last = struck.map((x, k) => x + Math.max(0, mid(B.map(b => b[k][2])) - B.at(-1)[k][2]) * .4); let beats = 0, w = 0, hit = 0; for (let k = 0; k < K; k++) { if (last[k] < .8 && (last[k + 1] ?? 0) < 1.6) break; beats = k + 1; w += last[k]; hit += struck[k]; } return w >= 1.7 && hit >= Math.max(1.4, beats * .8) ? [beats, Math.round(w * 10) / 10] : null; // a drummer who only stops isn't leading anywhere
}
const known = new WeakMap(), outOf = s => { if (s.how) return s.how.out || null; let x = known.get(s); if (x === undefined) known.set(s, x = wayOut(s)); return x; };
/** The last beats of a scene, counted back from its end, as loud beside its own backbeat as they were there. */
const cut = (s, beats) => { const d = drumsOf(s), end = s.n * s.m * U, back = mid(d.n.filter(n => SNARE.includes(n[2]) && n[3] > 50).map(n => n[3])) || 90; return { beats, id: s.id, from: s.from, n: d.n.filter(n => n[0] >= end - beats * U - 6 && !SHAKEN.includes(n[2])).map(([t, l, m, v]) => [t - end, l, m, v / back]) }; };
/**
 * Other ways out of a scene, by the same drummer where there are any, and otherwise by one who plays like him.
 * @param o { scenes, from: whom this style learns from, bpm, seed, feel: what has to be alike, a function of a scene that gives numbers, most, calm: short ones only }
 */
export function waysOut(scene, { scenes, from, bpm, seed = 1, feel, most = 4, calm = false }) {
  const r = rng(seed, 'out', scene.id), f0 = feel(scene), L = [], odd = scene.m % 1 || scene.m !== 4; for (const s of scenes) { const w = from[s.genre], h = w == null ? null : outOf(s); if (!h || calm && (h[0] > 2 || h[1] > 4.5) || w < .3 || s.id === scene.id || s.m !== scene.m && !(odd && s.m === 4 && h[0] <= 2)) continue; const far = Math.abs(Math.log2(s.bpm / bpm)); if (far > .28) continue; const f = feel(s); if (f.some((x, i) => Math.abs(x - f0[i]) > .06)) continue; L.push({ s, h, v: far * 3 + (1 - w) + (s.from === scene.from ? 0 : .8) + Math.max(0, h[1] - 9) * .1 + r() * .7 }); }
  L.sort((a, b) => a.v - b.v); const out = [], seen = new Set(), sign = x => x.n.map(n => Math.round(n[0] / 12) + ':' + n[2]).join(); for (const { s, h } of L) { if (out.length >= most) break; const x = cut(s, Math.min(h[0], scene.m)), k = sign(x); if (seen.has(k)) continue; seen.add(k); out.push(x); } return out;
}
/** A scene with that at its end. Whoever shakes a tambourine goes on, and so does the kick when the fill has none. */
export function leaving(s, out) {
  const d = drumsOf(s); if (!d || !out) return s; const end = s.n * s.m * U, at = end - out.beats * U - 6, back = mid(d.n.filter(n => SNARE.includes(n[2]) && n[3] > 50).map(n => n[3])) || 90, kicks = out.n.some(n => KICK.includes(n[2])), kept = d.n.filter(n => n[0] < at || SHAKEN.includes(n[2]) || !kicks && KICK.includes(n[2]));
  return { ...s, parts: s.parts.map(p => p !== d ? p : { ...p, n: [...kept, ...out.n.map(([t, l, m, v]) => [t + end, l, m, Math.max(20, Math.min(127, Math.round(v * back)))])].sort((a, b) => a[0] - b[0] || a[2] - b[2]) }) };
}
/** After a fill somebody hits a cymbal on the one. */
export function landing(s) {
  const d = drumsOf(s); if (!d || d.n.some(n => n[0] < 10 && CRASH.includes(n[2]))) return s; const loud = mid(d.n.filter(n => SNARE.includes(n[2]) && n[3] > 50).map(n => n[3])) || 85; return { ...s, parts: s.parts.map(p => p !== d ? p : { ...p, n: [[0, 96, 49, Math.min(120, Math.round(loud * 1.02))], ...p.n.filter(n => !(n[0] < 10 && TIME.includes(n[2])))] }) };
}
