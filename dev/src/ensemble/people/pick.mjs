// Which arrangements a style learns from, and which scene suits these chords, this tempo and this moment of the song.
import { mod, rng, MODES } from '../theory.mjs'; import { rhythm, pairing, beats } from './match.mjs'; import { remeter } from './meter.mjs';
const metal = { 'Heavy Metal': 1, Freedoom: .85, Rock: .7, 'J-pop': .55, Pop: .5, Popular: .5, Fusion: .3 }, rock = { Rock: 1, 'J-pop': .8, Pop: .8, Popular: .8, 'Heavy Metal': .5, Freedoom: .45, Ballade: .4 };
/** `heavy`: must have (or must not have) distorted riffs. Styles that are missing here have nobody to learn from yet and play as they did. */
export const TEACHERS = {
  gallop: { from: metal, heavy: true }, metal: { from: metal, heavy: true }, powermetal: { from: metal, heavy: true }, lowriff: { from: metal, heavy: true }, prog: { from: metal, heavy: true }, stoner: { from: metal, heavy: true }, doom: { from: metal, heavy: true }, punk: { from: rock, heavy: true },
  rock: { from: rock, heavy: true }, grunge: { from: rock, heavy: true }, indie: { from: rock }, pop: { from: { Pop: 1, 'J-pop': 1, Popular: 1, Rock: .5 } }, ballad: { from: { Ballade: 1, Pop: .8, 'J-pop': .8, Popular: .8 } }, prog70s: { from: { ...rock, Fusion: .6 } }, melodicprog: { from: metal, heavy: true }, jazzmetal: { from: { ...metal, Fusion: .9 }, heavy: true },
  citypop: { from: { 'J-pop': 1, Pop: .9, Fusion: .7, 'Soul / R&B': .7 }, heavy: false }, neosoul: { from: { 'Soul / R&B': 1, 'J-pop': .7, Pop: .7 }, heavy: false }, motown: { from: { 'Soul / R&B': 1, Pop: .8, 'J-pop': .6 }, heavy: false }, disco: { from: { 'J-pop': .8, Pop: .8, 'Soul / R&B': .8, House: .5 }, heavy: false },
  bossa: { from: { 'Bossa Nova': 1 } }, samba: { from: { Samba: 1 } }, reggae: { from: { Reggae: 1 } }, gospel: { from: { Gospel: 1 } }, shuffle: { from: { Blues: 1 } }, folk: { from: { Folk: 1, 'American Folk Song': .8, 'J-pop': .4 }, heavy: false }, country: { from: { 'American Folk Song': 1, Folk: .8 }, heavy: false },
  swing: { from: { 'Modern Jazz': 1, '': .9, 'Modal jazz': 1 }, heavy: false, feel: 'walk', reach: .5 }, jazzwaltz: { from: { 'Modern Jazz': 1, '': .9, 'Modal jazz': 1 }, heavy: false, feel: 'swing', reach: .5 }, funk: null,
};
const share = (s, f) => s.parts.some(f), isHeavy = s => share(s, p => p.fam === 'heavy' && p.role === 'riff');
/** How often the chords change, and where: a scene that moves when your chords move is worth more than one that is right in every other way. */
export function pace(changes, bars, m) { const B = new Set(changes.map(c => Math.round(c[0] / m * 2) / 2)); return { per: changes.length / bars, at: Array.from({ length: Math.min(8, bars) * 2 }, (_, i) => B.has(i / 2)) }; }
const alike = (a, b) => { const n = Math.min(a.at.length, b.at.length); let both = 0, any = 0; for (let i = 0; i < n; i++) { if (a.at[i] || b.at[i]) any++; if (a.at[i] && b.at[i]) both++; } return any ? both / any : 1; };
const o_feel = (s, f) => f === 'walk' ? Math.max(0, .75 - s.walk) * 2.5 + Math.max(0, .6 - s.swing) * 12 : f === 'swing' ? Math.max(0, .6 - s.swing) * 10 : Math.max(0, s.swing - .56) * 6;
/** Something to listen to besides the beat: a riff that moves, chords, a second voice. */
const interest = s => { let k = 0; for (const p of s.parts) { if (p.role === 'riff') k = Math.max(k, new Set(p.n.map(n => n[2] % 12)).size > 3 ? .6 : .2); if (['comp', 'arp', 'line'].includes(p.role)) k += .25; if (p.role === 'pad') k += .12; } return Math.min(1, k); };
/** Lower is better. `e`: how full the moment should be, 0 to 1. */
export function suits(s, { teach, bpm, m, chart, e = .6, minor = true, room = false, loose = false, feel = teach.feel }) {
  const g = teach.from[s.genre]; if (g == null || s.m !== m) return null; const h = isHeavy(s); if (teach.heavy === true && !h || teach.heavy === false && h) return null; const far = Math.abs(Math.log2(s.bpm / bpm)); if (far > (teach.reach || .3) || (loose ? s.steady < .4 : s.steady < .8 || s.kicks < .7)) return null; const p = pace(s.anchor, s.n, s.m), third = MODES[s.key[1]].includes(3);
  return (1 - g) * 2 + far * 4 + (1 - alike(p, chart)) * 1.1 + Math.abs(Math.log2((p.per + .25) / (chart.per + .25))) * .35 + Math.abs(s.full - (.45 + .5 * e)) * 2.2 + (third === minor ? 0 : .35) + (s.n < 8 ? .2 : 0) + (room && share(s, p => p.role === 'line') ? .25 : 0) + (s.cut ? .5 : 0) + o_feel(s, feel) - .5 * interest(s);
}
/**
 * One piece to learn a whole song from: scenes for each moment, all by the same people, so the sections belong together.
 * @param want  [{ role, e, bars }]
 */
export function pickPiece(scenes, want, o, seed = 1, not = new Set()) {
  const by = new Map(); for (const s of scenes) { if (not.has(s.from)) continue; (by.get(s.from) || by.set(s.from, []).get(s.from)).push(s); } const out = [];
  for (const [id, L] of by) { let sum = 0, ok = true; const used = [], plan = want.map(w => { let best = null; for (const s of L) { const c = suits(s, { ...o, e: w.e, room: w.room, loose: w.loose }); if (c == null) continue; const v = c + used.filter(u => u === s).length * .5 + (w.same != null && used[w.same] !== s ? 3 : 0); if (!best || v < best.v) best = { v, s }; } if (!best) { ok = false; return null; } used.push(best.s); sum += best.v; return best.s; }); if (ok) out.push({ id, plan, cost: sum / want.length }); }
  // The best few take turns. Anything much worse than the best never gets one.
  out.sort((a, b) => a.cost - b.cost); const low = out[0]?.cost ?? 0, L = out.filter(x => x.cost < low + 1.3).slice(0, 14), r = rng(seed, 'piece'), got = []; while (L.length) { const P = L.map(x => Math.exp((low - x.cost) / .55)), z = P.reduce((a, b) => a + b, 0); let u = r() * z, i = 0; while (i < L.length - 1 && (u -= P[i]) > 0) i++; got.push(...L.splice(i, 1)); } return got;
}

/** Scenes in this meter, and scenes in four cut to it. The ones somebody wrote in the meter go first. */
export const inMeter = (scenes, m) => m === 4 || m === 3 ? scenes.filter(s => s.m === m) : [...scenes.filter(s => s.m === m), ...scenes.filter(s => s.m === 4 && s.n === 8).map(s => remeter(s, m)).filter(Boolean)];

const SEAT = p => p.role === 'drums' ? 'drums' : p.role === 'bass' && p.fam === 'bass' ? 'bass' : p.role === 'riff' ? 'riff' : ['comp', 'pad'].includes(p.role) ? 'comp' : ['line', 'voice'].includes(p.role) ? 'line' : p.role === 'arp' ? 'arp' : null, ORDER = ['drums', 'riff', 'bass', 'comp', 'arp', 'line'];
/** How well a part sits with everybody who is already playing, by what was learned from parts that were played together. */
export function fitsWith(part, others, m, n, match, memo = new Map()) {
  const R = p => { let r = memo.get(p); if (!r) memo.set(p, r = rhythm(beats(p), m, Math.min(4, n), p.role === 'drums')); return r; }, g = SEAT(part); if (!g) return -9; let s = 0, k = 0; for (const o of others) { const h = SEAT(o); if (!h) continue; const swap = ORDER.indexOf(h) > ORDER.indexOf(g), a = swap ? part : o, b = swap ? o : part; s += match.score(pairing(R(a), R(b), SEAT(a) + '-' + SEAT(b) + ':')); k++; } return k ? s / Math.sqrt(k) : 0;
}
/** A rhythm for a tune: somebody sang or played it over something like this, it repeats enough to be remembered, and it leaves the band room. */
export function pickTune(scenes, base, { match, bpm, seed = 1, not = new Set(), busy = [2, 6], from = null }) {
  const others = base.parts.filter(p => SEAT(p) && SEAT(p) !== 'line'), memo = new Map(), L = []; for (const s of scenes) { if (s.m !== base.m || s.n !== base.n || s.from === base.from || not.has(s.from) || from && !from[s.genre] || Math.abs(Math.log2(s.bpm / bpm)) > .3 || Math.abs(s.swing - base.swing) > .07) continue; for (const p of s.parts) { if (!['line', 'voice'].includes(p.role) || p.fam === 'bass') continue; const on = [...new Set(p.n.map(n => Math.round(n[0] / 8)))], per = on.length / s.n; if (per < busy[0] || per > busy[1]) continue;
    const half = s.n / 2 * s.m * 12, A = new Set(on.filter(t => t < half)), B = on.filter(t => t >= half).map(t => t - half), again = B.filter(t => A.has(t)).length / Math.max(1, Math.max(A.size, B.length)); if (again < .5) continue; L.push({ s, p, v: fitsWith(p, others, s.m, s.n, match, memo) + again * .8 - (from ? (1 - from[s.genre]) * .6 : 0) }); } }
  if (!L.length) return null; L.sort((a, b) => b.v - a.v); const top = L.slice(0, 24), r = rng(seed, 'tune')(), P = top.map(x => Math.exp((x.v - top[0].v) / 1.1)), z = P.reduce((a, b) => a + b, 0); let u = r * z; for (let i = 0; i < top.length; i++) if ((u -= P[i]) <= 0) return top[i]; return top[0];
}
