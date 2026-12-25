// Who a style learns from, and which of their scenes suits these chords, this tempo and this moment of the song.
import { mod, rng, MODES } from '../theory.mjs'; import { rhythm, pairing, beats } from './match.mjs';
const metal = { 'Heavy Metal': 1, Freedoom: .85, Rock: .7, 'J-pop': .55, Pop: .5, Popular: .5, Fusion: .3 }, rock = { Rock: 1, 'J-pop': .8, Pop: .8, Popular: .8, 'Heavy Metal': .5, Freedoom: .45, Ballade: .4 }, pop = { Pop: 1, 'J-pop': 1, Popular: 1, Rock: .5 }, jazz = { 'Modern Jazz': 1, '': .9, 'Modal jazz': 1, 'Big Band': .6, Swing: .8 }, soul = { 'Soul / R&B': 1, 'J-pop': .7, Pop: .7 }, folk = { Folk: 1, 'American Folk Song': .9, 'J-pop': .4, Pop: .4 };
/** `heavy`: must have (or must not have) distorted riffs. `feel`: straight unless it says swing or walk. Styles that are missing here have nobody to learn from yet and play as they did. */
export const TEACHERS = {
  gallop: { from: metal, heavy: true }, metal: { from: metal, heavy: true }, powermetal: { from: metal, heavy: true }, thrash: { from: metal, heavy: true }, lowriff: { from: metal, heavy: true }, prog: { from: metal, heavy: true }, stoner: { from: metal, heavy: true }, doom: { from: metal, heavy: true }, melodicprog: { from: metal, heavy: true }, jazzmetal: { from: { ...metal, Fusion: .9 }, heavy: true }, punk: { from: rock, heavy: true },
  rock: { from: rock, heavy: true }, grunge: { from: rock, heavy: true }, indie: { from: rock }, prog70s: { from: { ...rock, Fusion: .6 } }, pop: { from: pop, heavy: false }, ballad: { from: { ...pop, Ballade: 1 }, heavy: false }, citypop: { from: { 'J-pop': 1, Pop: .9, Fusion: .7, 'Soul / R&B': .7 }, heavy: false }, neosoul: { from: soul, heavy: false }, motown: { from: { ...soul, Pop: .8 }, heavy: false }, disco: { from: { 'J-pop': .8, Pop: .8, 'Soul / R&B': .8, House: .5 }, heavy: false },
  bossa: { from: { 'Bossa Nova': 1 } }, samba: { from: { Samba: 1 } }, reggae: { from: { Reggae: 1 } }, folk: { from: folk, heavy: false }, country: { from: folk, heavy: false }, swing: { from: jazz, heavy: false, feel: 'walk', reach: .5 }, jazzwaltz: { from: jazz, heavy: false, feel: 'swing', reach: .5 }, shuffle: { from: { Blues: 1 }, feel: 'swing', reach: .5 },
};
const isHeavy = s => s.parts.some(p => p.fam === 'heavy' && p.role === 'riff'), letter = s => s.id.replace(/\d*(\/.*)?$/, '');
/** How often the chords change, and where: a scene that moves when your chords move is worth more than one that is right in every other way. changes: [[beat, …], …] */
export function pace(changes, bars, m) { const B = new Set(changes.map(c => Math.round(c[0] / m * 2) / 2)); return { per: changes.length / bars, at: Array.from({ length: Math.min(8, bars) * 2 }, (_, i) => B.has(i / 2)) }; }
const alike = (a, b) => { const n = Math.min(a.at.length, b.at.length); let both = 0, any = 0; for (let i = 0; i < n; i++) { if (a.at[i] || b.at[i]) any++; if (a.at[i] && b.at[i]) both++; } return any ? both / any : 1; };
const lean = (s, f) => f === 'walk' ? Math.max(0, .75 - s.walk) * 2.5 + Math.max(0, .6 - s.swing) * 12 : f === 'swing' ? Math.max(0, .6 - s.swing) * 10 : Math.max(0, s.swing - .56) * 6;
/** Something to listen to besides the beat: a riff that goes somewhere, a bass with ideas, chords, a second voice. */
const lively = new WeakMap(), interest = s => { let k = lively.get(s); if (k != null) return k; const top = f => Math.max(0, ...s.parts.filter(f).map(p => p.alive || 0)), riff = s.parts.some(p => p.role === 'riff'); k = (riff ? 1.25 * top(p => p.role === 'riff') : .55 * top(p => p.role === 'comp') + .4 * top(p => p.role === 'bass')) + (s.parts.some(p => p.role === 'comp') ? .15 : 0) + (s.parts.some(p => p.role === 'arp' || p.role === 'line') ? .12 : 0); lively.set(s, k); return k; };
/** Lower is better, and null won't do at all. `e`: how full the moment should be, 0 to 1. `main`: this is what the song is known by, so it has to be right. */
export function suits(s, { teach, bpm, meter, chart, e = .6, minor = true, main = true, loose = false }) {
  const g = teach.from[s.genre]; if (g == null || !(s.m === meter || s.m === 4 && s.n === 8 && ![3, 4].includes(meter))) return null; const h = isHeavy(s); if (teach.heavy === false && h || main && teach.heavy === true && !h) return null;
  const far = Math.abs(Math.log2(s.bpm / bpm)); if (far > (teach.reach || .3) || (loose ? s.steady < .4 : s.steady < .8 || s.kicks < .7)) return null; const p = pace(s.anchor, s.n, s.m), third = MODES[s.key[1]].includes(3);
  return (1 - g) * 2 + far * 4 + (1 - alike(p, chart)) * 1.1 + Math.abs(Math.log2((p.per + .25) / (chart.per + .25))) * .35 + Math.abs(s.full - (.4 + .5 * e)) * 2.2 + (third === minor ? 0 : .35) + (s.n < 8 ? .2 : 0) + (s.m === meter ? 0 : .5) + lean(s, teach.feel) - interest(s) * (main ? 1 : .6);
}
/**
 * One piece to learn a whole song from: scenes for each kind of section, all by the same people, so the sections belong together. Gives several, the best mostly first.
 * @param want  [{ role, e, main, loose, like: the place in this list whose music comes back }]
 */
export function pickPiece(scenes, want, o, seed = 1, not = new Set()) {
  const by = new Map(), out = [], k0 = Math.max(0, want.findIndex(w => w.main)); for (const s of scenes) if (!not.has(s.from)) (by.get(s.from) || by.set(s.from, []).get(s.from)).push(s);
  for (const [id, L] of by) {
    const of = (w, from, avoid) => { let best = null; for (const s of from) { const c = suits(s, { ...o, e: w.e, main: !!w.main, loose: !!w.loose }); if (c == null) continue; const v = c + (avoid ? avoid.has(letter(s)) ? .45 : 0 : 0); if (!best || v < best.v) best = { v, s }; } return best; }, plan = Array(want.length).fill(null), main = of(want[k0], L); if (!main) continue; plan[k0] = main.s; const used = new Set([letter(main.s)]); let rest = 0;
    for (const [i, w] of want.entries()) { if (plan[i]) continue; const twin = w.like != null ? plan[w.like] : null, x = twin ? of({ ...w, loose: true }, L.filter(s => letter(s) === letter(twin))) || { s: twin, v: 1 } : of(w, L, used) || { s: main.s, v: 2 }; plan[i] = x.s; used.add(letter(x.s)); rest += x.v; }
    out.push({ id, plan, cost: main.v + .25 * rest / want.length + (used.size < Math.min(3, want.length) ? .35 : 0) });
  }
  // The best few take turns. Anything much worse than the best never gets one.
  out.sort((a, b) => a.cost - b.cost); const low = out[0]?.cost ?? 0, L = out.filter(x => x.cost < low + 1.3).slice(0, 14), r = rng(seed, 'piece'), got = []; while (L.length) { const P = L.map(x => Math.exp((low - x.cost) / .55)); let u = r() * P.reduce((a, b) => a + b, 0), i = 0; while (i < L.length - 1 && (u -= P[i]) > 0) i++; got.push(...L.splice(i, 1)); } return got;
}

const SEAT = p => p.role === 'drums' ? 'drums' : p.role === 'bass' && p.fam === 'bass' ? 'bass' : p.role === 'riff' ? 'riff' : ['comp', 'pad'].includes(p.role) ? 'comp' : ['line', 'voice'].includes(p.role) ? 'line' : p.role === 'arp' ? 'arp' : null, ORDER = ['drums', 'riff', 'bass', 'comp', 'arp', 'line'];
/** How well a part sits with everybody who is already playing, by what was learned from parts that were played together. */
export function fitsWith(part, others, m, n, match, memo = new Map()) {
  const R = p => { let r = memo.get(p); if (!r) memo.set(p, r = rhythm(beats(p), m, Math.min(4, n), p.role === 'drums')); return r; }, g = SEAT(part); if (!g) return -9; let s = 0, k = 0; for (const o of others) { const h = SEAT(o); if (!h) continue; const swap = ORDER.indexOf(h) > ORDER.indexOf(g), a = swap ? part : o, b = swap ? o : part; s += match.score(pairing(R(a), R(b), SEAT(a) + '-' + SEAT(b) + ':')); k++; } return k ? s / Math.sqrt(k) : 0;
}
/** A rhythm for a tune: somebody sang or played it over something like this, it repeats enough to be remembered, and it leaves the band room. */
export function pickTune(scenes, base, { match, bpm, seed = 1, not = new Set(), busy = [2, 6], from = null }) {
  const others = base.parts.filter(p => SEAT(p) && SEAT(p) !== 'line'), memo = new Map(), L = []; for (const s of scenes) { if (s.m !== base.m || s.n !== base.n || s.from === base.from || not.has(s.from) || from && !from[s.genre] || Math.abs(Math.log2(s.bpm / bpm)) > .3 || Math.abs(s.swing - base.swing) > .07) continue; for (const p of s.parts) { if (!['line', 'voice'].includes(p.role) || p.fam === 'bass') continue; const on = [...new Set(p.n.map(n => Math.round(n[0] / 8)))], per = on.length / s.n; if (per < busy[0] || per > busy[1]) continue;
    const half = s.n / 2 * s.m * 12, A = new Set(on.filter(t => t < half)), B = on.filter(t => t >= half).map(t => t - half), again = B.filter(t => A.has(t)).length / Math.max(1, Math.max(A.size, B.length)); if (again < .5) continue; L.push({ s, p, v: fitsWith(p, others, s.m, s.n, match, memo) + again * .8 - (from ? (1 - from[s.genre]) * .6 : 0) }); } }
  if (!L.length) return null; L.sort((a, b) => b.v - a.v); const top = L.slice(0, 24), P = top.map(x => Math.exp((x.v - top[0].v) / 1.1)); let u = rng(seed, 'tune')() * P.reduce((a, b) => a + b, 0); for (let i = 0; i < top.length; i++) if ((u -= P[i]) <= 0) return top[i]; return top[0];
}
