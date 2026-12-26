// Who a style learns from, and which of their scenes suits these chords, this tempo and this moment of the song.
import { mod, rng, MODES } from '../theory.mjs'; import { rhythm, pairing, beats } from './match.mjs'; import { swings, gridOf, triplets, gridded } from './grid.mjs'; import { lively as rhythmOf } from './invent.mjs'; import { under } from './fit.mjs'; import { wayOut } from './fills.mjs'; import { alone } from './alone.mjs';
const metal = { 'Heavy Metal': 1, Freedoom: .95, Rock: .6, 'J-pop': .4, Pop: .3, Popular: .3, Fusion: .3 }, rock = { Rock: 1, 'J-pop': .8, Pop: .8, Popular: .8, 'Heavy Metal': .5, Freedoom: .45, Ballade: .4 }, pop = { Pop: 1, 'J-pop': 1, Popular: 1, Rock: .5 }, jazz = { 'Modern Jazz': 1, '': .9, 'Modal jazz': 1, 'Big Band': .6, Swing: .8 }, soul = { 'Soul / R&B': 1, 'J-pop': .7, Pop: .7 };
/** `heavy`: must have (or must not have) distorted riffs. `feel`: straight unless it says swing or walk. `clean`: the sections where the distortion is off, so that there is somewhere to go. `soft`: whom those sections are learned from, when it isn't the same people. `chords`: somebody has to say the ninths and thirteenths over the riff. `grows`: eight bars of a riff have a plan that goes on (invent.mjs), over a drummer who has something to say. `doubles`: in these records a heavy guitar joins the bass. `talks`: there is no riff to come back to, so nobody plays the same eight bars twice. `drags`: nobody writes music this slow, so it is learned from plain riffs that were played faster. `half`: some of its scores count twice as fast as the music goes. `steady`: how often the snare has to be there. Styles that are missing here have nobody to learn from yet and play as they did. Some were tried and left out: there are three pieces of folk, and J-pop has nothing to teach a disco drummer. */
export const TEACHERS = {
  gallop: { from: metal, heavy: true }, metal: { from: metal, heavy: true }, powermetal: { from: metal, heavy: true }, thrash: { from: metal, heavy: true }, lowriff: { from: metal, heavy: true }, prog: { from: metal, heavy: true, clean: ['open', 'break'], grows: true }, stoner: { from: metal, heavy: true }, doom: { from: metal, heavy: true, reach: .75, drags: true }, melodicprog: { from: metal, heavy: true, clean: ['open', 'break'], grows: true }, jazzmetal: { from: { Fusion: 1, 'Funky jazz': .95, 'Heavy Metal': .7, Freedoom: .6, Rock: .4 }, doubles: ['Fusion', 'Funky jazz'], heavy: true, clean: ['open', 'break'], soft: { Fusion: 1, 'Funky jazz': .95, 'Modern Jazz': .7, 'Soul / R&B': .8, Funk: .8, 'J-pop': .45 }, chords: true, grows: true }, punk: { from: rock, heavy: true },
  rock: { from: rock, heavy: true }, grunge: { from: rock, heavy: true }, indie: { from: rock }, prog70s: { from: { ...rock, Fusion: .6 } }, pop: { from: pop, heavy: false }, ballad: { from: { ...pop, Ballade: 1 }, heavy: false }, citypop: { from: { 'J-pop': 1, Pop: .9, Fusion: .7, 'Soul / R&B': .7 }, heavy: false }, neosoul: { from: soul, heavy: false },
  funkmetal: { from: { Funk: 1, 'Rap / Hip-Hop': .85, 'Soul / R&B': .8, 'Funky jazz': .85, Fusion: .75, Rock: .6, 'Heavy Metal': .5, Freedoom: .45 }, doubles: ['Funk', 'Rap / Hip-Hop', 'Soul / R&B', 'Funky jazz', 'Fusion'], heavy: true, reach: .4, clean: ['open', 'break'], soft: { Funk: 1, 'Soul / R&B': .9, 'Funky jazz': .85, 'Rap / Hip-Hop': .8, Fusion: .7 } },
  bossa: { from: { 'Bossa Nova': 1 }, reach: .36 }, samba: { from: { Samba: 1 }, steady: .45 }, reggae: { from: { Reggae: 1 }, half: true, steady: .45 }, swing: { from: jazz, heavy: false, feel: 'walk', reach: .5, talks: true }, jazzwaltz: { from: jazz, heavy: false, feel: 'swing', reach: .5, talks: true }, shuffle: { from: { Blues: 1 }, feel: 'swing', reach: .5 },
};
/**
 * Who else teaches a style once the band has also read songs by bands people know (dev/ensemble/written/songs.mjs). Only styles in which the band writes its own riffs are here, because nobody's riff may come back as it was.
 */
const songs = o => Object.fromEntries(Object.entries(o).map(([k, v]) => ['songs ' + k, v])), hard = songs({ metal: 1, prog: .65, rock: .55, alt: .5 }), wide = songs({ prog: 1, metal: .85, fusion: .7, rock: .5 });
const KNOWN = { gallop: hard, metal: hard, powermetal: hard, thrash: hard, lowriff: hard, stoner: { ...hard, ...songs({ blues: .6 }) }, doom: hard, prog: wide, melodicprog: wide, jazzmetal: songs({ fusion: .9, prog: .8, metal: .65, funk: .5 }), funkmetal: songs({ funk: 1, alt: .8, metal: .6, rock: .6 }), rock: songs({ rock: 1, alt: .7, blues: .7, metal: .4 }), grunge: songs({ alt: 1, rock: .75, metal: .5 }), punk: songs({ alt: 1, rock: .7, metal: .4 }) }, both = {};
export const teachersOf = (style, known = false) => { const t = TEACHERS[style], k = known && KNOWN[style]; return !t || !k ? t : both[style] ||= { ...t, from: { ...t.from, ...k }, ...(t.soft ? { soft: { ...t.soft, ...(style === 'funkmetal' ? songs({ funk: .8 }) : songs({ fusion: .8, funk: .5 })) } } : {}), ...(t.doubles ? { doubles: [...t.doubles, 'songs funk', 'songs fusion'] } : {}) }; };
/** The same music counted half as fast: two of its bars are one of these, and its eighths are sixteenths. */
export function halved(s) { const half = L => L.map(([t, ...x]) => [t / 2, ...x]), late = swings(s) > .56 ? Math.min(.68, swings(s)) : .5; return { ...s, id: s.id + '/2', bpm: s.bpm / 2, n: s.n / 2, kicks: s.kicks * 2, swing: .5, walk: 0, chords: half(s.chords), anchor: half(s.anchor), how: { ...about(s), three: false, late }, parts: s.parts.map(p => ({ ...p, n: p.n.map(([t, d, m, v]) => [Math.round(t / 2), Math.max(4, Math.round(d / 2)), m, v]) })) }; }
/**
 * What a heavy guitarist does in a funk or a fusion band: he plays what the bass plays, an octave up, and leans on the roots that last. It makes a riff out of a groove two people had already locked together, and that is what a blend is.
 * Other guitars leave, and so does whoever else had the riff. Gives null when the bass has nothing worth doubling.
 */
export function doubled(s) {
  const B = s.parts.filter(p => p.role === 'bass' && p.fam === 'bass').sort((a, b) => b.n.length - a.n.length)[0]; if (!B || B.n.length < s.n * 2.5 || (B.alive || 0) < .3) return null; const root = t => { let r = s.anchor[0][1]; for (const c of s.anchor) if (c[0] * 96 <= t + 6) r = c[1]; return r; }, n = []; for (const [t, d, m, v] of B.n) { let q = m + 12; while (q < 40) q += 12; while (q > 62) q -= 12; n.push([t, d, q, v]); if (d >= 60 && mod(m - root(t)) === 0) n.push([t, d, q + 7, v]); }
  const { how, ...bare } = s, x = { ...bare, id: s.id + '/d', full: Math.min(1, s.full + .06), parts: [{ role: 'riff', fam: 'heavy', prog: 30, ch: 20, alive: B.alive, n }, ...s.parts.filter(p => p.fam !== 'heavy' && p.role !== 'riff' && !(['clean', 'acoustic'].includes(p.fam) && p.role === 'comp'))] }; void how; return { ...x, how: about(x) };
}
const TOMS = [41, 43, 45, 47, 48, 50], CRASH = [49, 52, 55, 57], TIME = [42, 44, 46, 51, 53, 59];
/** A few scenes were cut a bar too soon: they open with the drum fill that led into them, and the crash comes a bar or two later. Those are turned round, so that they start where the music starts and the fill leads back to it. */
export function turned(s) {
  const d = s.parts.find(p => p.role === 'drums'); if (!d || s.n !== 8) return s; const U = 96, bar = s.m * U, all = s.n * bar, B = Array.from({ length: s.n }, () => ({ tom: 0, snare: 0, time: 0, crash: false })); for (const [t, , m, v] of d.n) { const b = Math.floor((t + 6) / bar), x = B[b]; if (!x || v < 30) continue; if (TOMS.includes(m)) x.tom++; else if (m === 38 || m === 40) x.snare++; else if (TIME.includes(m)) x.time++; else if (CRASH.includes(m) && t - b * bar < 10) x.crash = true; }
  const mid = k => { const L = B.map(b => b[k]).sort((a, b) => a - b); return L[L.length >> 1]; }, sn = mid('snare'), tm = mid('time'), fill = B.map(b => b.tom + Math.max(0, b.snare - sn) * .8 + (tm > 3 ? Math.max(0, tm - b.time) * .35 : 0)), k = [1, 2].find(k => fill[k - 1] >= 4 && fill[k - 1] > fill[7] + 2 && B[k].crash); if (!k) return s;
  const by = k * bar, shift = n => { const t = ((n[0] - by + 6) % all + all) % all - 6; return [t, Math.min(n[1], all - t), n[2], n[3]]; }, chords = L => { let cur = L[0]; for (const c of L) if (c[0] <= k * s.m + .01) cur = c; const out = [[0, cur[1], cur[2]]]; for (const [t, ...c] of [...L.filter(c => c[0] > k * s.m + .01).map(c => [c[0] - k * s.m, c[1], c[2]]), ...L.filter(c => c[0] < k * s.m - .01).map(c => [c[0] - k * s.m + s.n * s.m, c[1], c[2]])]) { const p = out.at(-1); if (p[1] !== c[0] || p[2] !== c[1]) out.push([t, ...c]); } return out; };
  return { ...s, chords: chords(s.chords), anchor: chords(s.anchor), parts: s.parts.map(p => ({ ...p, n: [...p.n].map(n => shift([...n])).sort((a, b) => a[0] - b[0] || a[2] - b[2]) })) };
}
/** A synthesizer that repeats its chord on every sixteenth was a sound with a pulse in it. Played by strings or an organ it is held. */
export function heldOn(s) {
  const L = s.parts.map(p => { if (!['comp', 'pad'].includes(p.role) || !['synth', 'strings', 'pad', 'organ', 'brass'].includes(p.fam) || new Set([...p.n].map(n => Math.round(n[0] / 12))).size < s.n * s.m * 2.6) return p; const last = new Map(), out = []; for (const [t, d, m, v] of [...p.n].sort((a, b) => a[0] - b[0])) { const q = last.get(m); if (q && t - q[0] - q[1] <= 14) { q[1] = t + d - q[0]; continue; } const n = [t, d, m, v]; last.set(m, n); out.push(n); } return { ...p, role: 'pad', n: out }; });
  return L.some((p, i) => p !== s.parts[i]) ? { ...s, parts: L } : s;
}
/** A drummer with brushes keeps time on the snare: taps, slaps and long sweeps. The band has no brushes, and the same pattern with sticks on a snare is a marching band, so the taps go to the ride, where a drummer with sticks would play them, and the sweeps go. */
export function sticks(s) {
  return s.parts.some(p => p.role === 'drums' && p.prog === 40) ? { ...s, parts: s.parts.map(p => p.role !== 'drums' || p.prog !== 40 ? p : { ...p, n: [...p.n].filter(n => n[2] !== 40).map(([t, d, m, v]) => [t, d, m === 38 || m === 39 ? 51 : m, m === 39 ? Math.min(110, Math.round(v * 1.05)) : v]) }) } : s;
}
/** Somebody has to say where each chord stands and somebody has to give it its color, or a loop teaches nothing. */
const bars = (s, f) => { const on = new Set(); for (const p of s.parts) if (f(p)) for (const [t, d] of p.n) for (let b = Math.floor((t + 8) / 96 / s.m), z = Math.min(s.n - 1, Math.floor((t + Math.max(12, d) - 24) / 96 / s.m)); b <= z || b === Math.floor((t + 8) / 96 / s.m); b++) on.add(b); return [...on].filter(b => b >= 0 && b < s.n).length / s.n; };
const isLow = s => s.how ? s.how.low : bars(s, p => p.role === 'bass'), isColored = s => s.how ? s.how.color : bars(s, p => ['riff', 'comp', 'pad', 'arp', 'line'].includes(p.role));
const cent = x => Math.round(x * 100) / 100;
/** Everything that has to be known about a scene before anybody picks it. It is worked out when the book is made (book.mjs), so that choosing among thousands of scenes reads no notes. */
/** What there is to hear in the drums: kicks between the beats, bars that differ, quiet strokes on the snare. */
function kit(s) {
  if (s.how) return s.how.kit ?? null; const d = s.parts.find(p => p.role === 'drums'); if (!d) return 0; const per = Math.round(s.m * 4), B = Array.from({ length: s.n }, () => [new Set(), new Set()]); let quiet = 0; for (const [t, , m, v] of d.n) { const u = Math.round(t / 24), b = Math.floor(u / per); if (b < 0 || b >= s.n) continue; if (m === 36 || m === 35) B[b][0].add(u - b * per); else if (m === 38 || m === 40) { if (v >= 50) B[b][1].add(u - b * per); else quiet++; } }
  const kicks = B.flatMap(b => [...b[0]]), kinds = new Set(B.map(b => [...b[0]].sort() + '|' + [...b[1]].sort())).size; return .5 * Math.min(1, kicks.filter(x => x % 4).length / Math.max(1, kicks.length) / .5) + .3 * Math.min(1, (kinds - 1) / 3) + .2 * Math.min(1, quiet / s.n / 2);
}
/** The rhythm of the riff: how much there is to listen to in it, how many of its bars have next to nothing in them, and where its strikes fall in the first four bars, to tell one section from another. */
function riffing(s) { if (s.how) return s.how.riff ? s.how : null; const x = s.parts.some(p => p.role === 'riff') ? gridded(s) : null, R = x?.rows.riff; if (!R) return null; let hole = 0; for (let b = 0; b < x.n; b++) if ([...R.slice(b * x.per, b * x.per + x.per)].filter(c => c !== '.').length < 3) hole++; return { riff: rhythmOf(R, x.g), hole: hole / x.n, row: R.slice(0, 4 * x.per).replace(/[^.]/g, 'x') }; }
/** How hard a scene is to hold on to for somebody still learning: strikes between the eighths, bars that don't start on the one, bars that all differ, a crowded beat, a busy foot. 0 is a riff you know after one bar. Every guitar on the riff counts. */
const knots = new WeakMap();
function knotty(s) {
  let k = knots.get(s); if (k != null) return k; const P = s.parts.filter(p => p.role === 'riff'), foot = Math.max(0, s.kicks / s.m - 1.25) * .5; if (!P.length) { knots.set(s, foot); return foot; }
  const g = gridOf(s), per = Math.round(s.m * g), B = Array.from({ length: s.n }, () => new Set()); for (const p of P) for (const n of p.n) { const i = Math.round(n[0] / 96 * g), b = Math.floor(i / per); if (B[b]) B[b].add(i - b * per); } const on = B.flatMap(b => [...b]); if (!on.length) { knots.set(s, 1); return 1; }
  const between = on.filter(i => g % 2 ? i % g === 1 : i % (g / 2)).length / on.length, ones = B.filter(b => b.has(0)).length / s.n, kinds = new Set(B.map(b => [...b].sort().join())).size, rate = on.length / (s.n * s.m);
  knots.set(s, k = between * 2.2 + (1 - ones) * 1.2 + Math.max(0, kinds - 2) * .12 + Math.max(0, rate - 1.9) * .8 + Math.max(0, .5 - rate) * 1.6 + foot); return k;
}
/** Two sections with one riff between them are one section. */
const sameRiff = (a, b) => { const p = riffing(a)?.row, q = riffing(b)?.row; if (!p || !q || p.length !== q.length) return false; let both = 0, any = 0; for (let i = 0; i < p.length; i++) if (p[i] === 'x' || q[i] === 'x') { any++; if (p[i] === q[i]) both++; } return any > 0 && both / any > .88; };
export const about = s => ({ kit: cent(kit(s)), ...(r => r ? { riff: cent(r.riff), hole: cent(r.hole), row: r.row } : {})(riffing(s)), three: triplets(s), late: cent(sixteenths(s)), wander: cent(wanders(s)), stray: cent(strays(s)), low: cent(isLow(s)), color: cent(isColored(s)), alone: alone(s), ...(x => x ? { out: x } : {})(s.how ? s.how.out : wayOut(s)) });
const stands = new WeakMap();
/** How plainly the bass says the chord: the bars that start on its root, and the time spent there. Where it wanders, your chords would wander with it. */
function wanders(s) {
  if (s.how) return s.how.wander; let k = stands.get(s); if (k != null) return k; const B = s.parts.filter(p => p.role === 'bass' && !['heavy', 'clean', 'acoustic'].includes(p.fam)).sort((a, b) => (b.fam === 'bass') - (a.fam === 'bass') || b.n.length - a.n.length)[0]; if (!B) { stands.set(s, 0); return 0; }
  const at = t => { let c = s.anchor[0]; for (const x of s.anchor) if (x[0] * 96 <= t + 6) c = x; return c[1]; }; let on = 0, all = 0, first = 0, bars = 0; for (const [t, d, m] of B.n) { const w = Math.min(d, 192); all += w; if (mod(m - at(t)) === 0) on += w; } for (let b = 0; b < s.n; b++) { const t0 = b * s.m * 96, n = B.n.find(q => q[0] >= t0 - 6 && q[0] < t0 + 48); if (n) { bars++; if (mod(n[2] - at(t0)) === 0) first++; } }
  stands.set(s, k = Math.max(0, .85 - (bars ? first / bars : 0)) * 1.5 + Math.max(0, .42 - on / Math.max(1, all)) * 1.5); return k;
}
const off = new WeakMap();
/** How much of the time the chords in a scene aren't the chords it is built on: passing chords, a harmony that keeps moving. Over a chart that stands still they would hide what you are practicing. */
function strays(s) {
  if (s.how) return s.how.stray; let k = off.get(s); if (k != null) return k; const G = under(s, true); let out = 0, all = 0; for (const p of s.parts) if (['comp', 'pad', 'arp'].includes(p.role)) for (const [t, d, m] of p.n) { const a = G.at(t / 96, Math.min(d, 48) / 96)?.g; if (!a) continue; const w = Math.min(d, 384), i = mod(m - a.root), x = a.tone; all += w; if (!(x[i] || i === 2 || !x[3] && !x[4] && i > 2 && i < 6 || (x[10] || x[11]) && i === 9)) out += w; }
  off.set(s, k = Math.max(0, (all ? out / all : 0) - .12) * 3); return k;
}
/** The other times this stretch of music was played in the same piece. */
export const others = (scenes, s) => scenes.filter(q => q !== s && q.from === s.from && q.m === s.m && q.n === s.n && letter(q) === letter(s) && q.steady >= .5 && Math.abs(q.full - s.full) < .12);
const isHeavy = s => s.parts.some(p => p.fam === 'heavy' && p.role === 'riff'), letter = s => s.id.replace(/\d*(\/.*)?$/, '');
const kept = new WeakMap();
/** How late the second of two sixteenths comes: .5 is even, .67 is a triplet. A good part of soul, hip-hop and slow pop lives on it, and it is lost when everything is put on an even grid. */
export function sixteenths(s) {
  if (s.how) return s.how.late; let k = kept.get(s); if (k) return k; if (swings(s) > .57) { kept.set(s, .5); return .5; } const L = []; for (const p of s.parts) for (const n of p.n) { const h = (((n[0] / 48) % 1) + 1) % 1; if (h > .4 && h < .8) L.push(h); } L.sort((a, b) => a - b); const m = L[L.length >> 1] ?? .5, near = L.filter(h => Math.abs(h - m) < .06).length / Math.max(1, L.length);
  kept.set(s, k = L.length < 12 || near < .6 || m < .535 ? .5 : Math.min(.68, m)); return k;
}
/** How often the chords change, and where: a scene that moves when your chords move is worth more than one that is right in every other way. changes: [[beat, …], …] */
export function pace(changes, bars, m) { const B = new Set(changes.map(c => Math.round(c[0] / m * 2) / 2)); return { per: changes.length / bars, at: Array.from({ length: Math.min(8, bars) * 2 }, (_, i) => B.has(i / 2)) }; }
export const alike = (a, b) => { const n = Math.min(a.at.length, b.at.length); let both = 0, any = 0; for (let i = 0; i < n; i++) { if (a.at[i] || b.at[i]) any++; if (a.at[i] && b.at[i]) both++; } return any ? both / any : 1; };
const lean = (s, f) => f === 'walk' ? Math.max(0, .75 - s.walk) * 2.5 + Math.max(0, .6 - swings(s)) * 12 : f === 'swing' ? Math.max(0, .6 - swings(s)) * 10 : Math.max(0, swings(s) - .56) * 6;
/** Something to listen to besides the beat: a riff that goes somewhere, a bass with ideas, chords, a second voice. */
const lively = new WeakMap(), interest = s => { let k = lively.get(s); if (k != null) return k; const top = f => Math.max(0, ...s.parts.filter(f).map(p => p.alive || 0)), riff = s.parts.some(p => p.role === 'riff'); k = (riff ? 1.25 * top(p => p.role === 'riff') : .55 * top(p => p.role === 'comp') + .4 * top(p => p.role === 'bass')) + (s.parts.some(p => p.role === 'comp') ? .15 : 0) + (s.parts.some(p => p.role === 'arp' || p.role === 'line') ? .12 : 0); lively.set(s, k); return k; };
/** How well a section has to stand up without a singer (alone.mjs) before it costs nothing. The loop Owner called good on 26 December has .84, the two he called quite bad have .72 and .69. */
const STANDS = .84;
/** Lower is better, and null won't do at all. `e`: how full the moment should be, 0 to 1. `easy`: for somebody still learning, so what is plain goes ahead of what is interesting. `main`: this is what the song is known by, so it has to be right. */
export function suits(s, { teach, bpm, meter, chart, e = .6, minor = true, main = true, loose = false, rewritten = false, clean = false, easy = false, whole = false }) {
  const g = (clean && teach.soft || teach.from)[s.genre]; if (g == null || !(s.m === meter || s.m === 4 && s.n === 8 && ![3, 4].includes(meter))) return null; if (meter % 1 && gridOf(s) === 3) return null; const h = isHeavy(s); if (teach.heavy === false && h || main && teach.heavy === true && !h) return null;
  const far = Math.abs(Math.log2(s.bpm / bpm)); if (far > (teach.reach || .3) || (loose ? s.steady < .4 : teach.feel ? s.steady < .55 : s.steady < (teach.steady || .8) || s.kicks < .7)) return null; const p = pace(s.anchor, s.n, s.m), third = MODES[s.key[1]].includes(3);
  return (1 - g) * 2 + (teach.drags && s.bpm > bpm ? Math.max(0, far - .1) * 1.1 : far * 4) + (teach.drags && !easy ? knotty(s) * .7 : 0) + (1 - alike(p, chart)) * 1.1 + Math.abs(Math.log2((p.per + .25) / (chart.per + .25))) * .35 + Math.abs(s.full - (.4 + .5 * e)) * 2.2 + (third === minor ? 0 : .35) + (s.n < 8 ? .2 : 0) + (s.m === meter ? 0 : 1.5) + lean(s, teach.feel) + (1 - isLow(s)) * (main ? 3 : loose ? .5 : 1.4) + (rewritten ? 0 : wanders(s)) + strays(s) + (1 - isColored(s)) * (main ? 2 : 1.8) + (teach.heavy === true && e > .7 && !h ? 1.5 : 0) + (main && h ? Math.max(0, .6 - Math.max(...s.parts.filter(p => p.role === 'riff').map(p => p.alive || 0))) * 2 : 0) + (main && h && riffing(s) ? (rewritten || easy ? 0 : Math.max(0, .6 - riffing(s).riff) * 2.2) + Math.max(0, riffing(s).hole - .25) * 3 : 0) - interest(s) * (easy ? .3 : main ? 1 : .6) + (easy ? knotty(s) * (main ? 1 : .7) + Math.max(0, .92 - s.steady) * 2 : main && teach.grows && kit(s) != null ? Math.max(0, .85 - kit(s)) * 1.5 : 0) + (clean ? (h ? 1.6 : 0) - (s.parts.some(p => p.role === 'arp') ? .55 : s.parts.some(p => p.role === 'comp' && ['clean', 'acoustic', 'keys'].includes(p.fam)) ? .3 : 0) : 0) + (whole ? Math.max(0, STANDS - alone(s).v) * (main ? 8 : loose ? 2.5 : 4.5) : 0);
}
/**
 * One piece to learn a whole song from: scenes for each kind of section, all by the same people, so the sections belong together. Gives several, the best mostly first.
 * `rewritten`: riff and bass will get rhythms of the band's own, so it doesn't matter where theirs stood.
 * `whole`: nobody sings over this, so every section has to stand up by itself.
 * @param want  [{ role, e, main, loose, clean: nobody distorted, like: the place in this list whose music comes back }]
 */
export function pickPiece(scenes, want, o, seed = 1, not = new Set()) {
  const by = new Map(), out = [], k0 = Math.max(0, want.findIndex(w => w.main)); for (const s of scenes) if (!not.has(s.from)) (by.get(s.from) || by.set(s.from, []).get(s.from)).push(s);
  // What each kind of section would cost with every scene there is. A piece that has no quiet part, or only one idea, borrows a section from somebody who plays like them.
  const r0 = rng(seed, 'sections'), C = want.map((w, i) => { const M = new Map(); for (const s of scenes) { if (i === k0 && not.has(s.from)) continue; const c = suits(s, { ...o, e: w.e, main: !!w.main, loose: !!w.loose || w.like != null, clean: !!w.clean }); if (c != null) M.set(s, c); } return M; }), far = want.map((w, i) => i === k0 || w.like != null ? [] : [...C[i]].map(([s, c]) => [s, c + r0() * .5]).sort((a, b) => a[1] - b[1]).slice(0, 12));
  for (const [id, L] of by) {
    const least = (i, from, extra = () => 0) => { let best = null; for (const s of from) { const c = C[i].get(s); if (c == null) continue; const v = c + extra(s); if (!best || v < best.v) best = { v, s }; } return best; }, plan = Array(want.length).fill(null), main = least(k0, L); if (!main) continue; plan[k0] = main.s; const used = new Set([letter(main.s)]); let rest = 0;
    for (const [i, w] of want.entries()) { if (plan[i]) continue; const twin = w.like != null ? plan[w.like] : null; if (twin) { plan[i] = least(i, L.filter(s => letter(s) === letter(twin)), s => s === twin ? .3 : 0)?.s || twin; continue; } // the same music, another time it was played
      const near = least(i, L, s => (used.has(letter(s)) ? 1.2 : 0) + (sameRiff(s, main.s) ? 1.1 : 0)), other = far[i].map(([s, c]) => ({ s, v: c + .45 + Math.abs(Math.log2(s.bpm / main.s.bpm)) * 3 + (s.genre === main.s.genre ? 0 : .3) + Math.abs(swings(s) - swings(main.s)) * 6 + Math.abs(sixteenths(s) - sixteenths(main.s)) * 5 + (used.has(letter(s)) ? 1.2 : 0) })).sort((a, b) => a.v - b.v)[0], x = [near, other].filter(Boolean).sort((a, b) => a.v - b.v)[0] || { s: main.s, v: 2 }; plan[i] = x.s; used.add(letter(x.s)); rest += x.v; }
    out.push({ id, plan, cost: main.v + .35 * rest / want.length });
  }
  // The best dozen take turns, and the best of them comes up a little more often, not every time. Seeds that follow each other land far apart, so another way really is another way. Anything much worse than the best never gets one.
  out.sort((a, b) => a.cost - b.cost); const low = out[0]?.cost ?? 0, L = out.filter((x, i) => x.cost < low + 1.6 || i < 7 && x.cost < 2.6).slice(0, 14), r = rng(seed, 'piece'), got = []; while (L.length) { const P = L.map((x, i) => .8 ** i * Math.exp((L[0].cost - x.cost) / 1.1)); let u = (got.length ? r() : (rng(1, 'first', o.salt || '')() + .618034 * (seed - 1)) % 1) * P.reduce((a, b) => a + b, 0), i = 0; while (i < L.length - 1 && (u -= P[i]) > 0) i++; got.push(...L.splice(i, 1)); } return got;
}

/**
 * Other music for one kind of section, for the next times a loop comes round, best first: more of their own record where it has any, and otherwise people who play like them.
 * @param o { w: the section, as in `want` above, opts: what `suits` goes by, main: the scene the song is known by, used: Set of stretches already heard, seed }
 */
export function* spares(scenes, { w, opts, main, used, seed = 1, limit = 1e9 }) {
  const L = [], r = rng(seed, 'spare', w.role), lm = sixteenths(main), sm = swings(main); let i = 0; for (const s of scenes) {
    if (++i % 400 === 0) yield; if (used.has(s.from + letter(s))) continue; const c = suits(s, { ...opts, e: w.e, main: false, loose: !!w.loose, clean: !!w.clean }), x = r() * .5; if (c == null) continue;
    const v = c + x + (sameRiff(s, main) ? 1.1 : 0) + (s.from === main.from ? 0 : .45 + Math.abs(Math.log2(s.bpm / main.bpm)) * 3 + (s.genre === main.genre ? 0 : .3) + Math.abs(swings(s) - sm) * 6 + Math.abs(sixteenths(s) - lm) * 5); if (v < limit) L.push({ s, v }); }
  L.sort((a, b) => a.v - b.v); const seen = new Set(); return L.filter(x => { const k = x.s.from + letter(x.s); return !seen.has(k) && seen.add(k); }).slice(0, 12);
}
export const stretchOf = s => s.from + letter(s);

const SEAT = p => p.role === 'drums' ? 'drums' : p.role === 'bass' && p.fam === 'bass' ? 'bass' : p.role === 'riff' ? 'riff' : ['comp', 'pad'].includes(p.role) ? 'comp' : ['line', 'voice'].includes(p.role) ? 'line' : p.role === 'arp' ? 'arp' : null, ORDER = ['drums', 'riff', 'bass', 'comp', 'arp', 'line'];
/** How well a part sits with everybody who is already playing, by what was learned from parts that were played together. */
export function fitsWith(part, others, m, n, match, memo = new Map()) {
  const R = p => { let r = memo.get(p); if (!r) memo.set(p, r = rhythm(beats(p), m, Math.min(4, n), p.role === 'drums')); return r; }, g = SEAT(part); if (!g) return -9; let s = 0, k = 0; for (const o of others) { const h = SEAT(o); if (!h) continue; const swap = ORDER.indexOf(h) > ORDER.indexOf(g), a = swap ? part : o, b = swap ? o : part; s += match.score(pairing(R(a), R(b), SEAT(a) + '-' + SEAT(b) + ':')); k++; } return k ? s / Math.sqrt(k) : 0;
}
/** A rhythm for a tune: somebody sang or played it over something like this, it repeats enough to be remembered, and it leaves the band room. */
export function pickTune(scenes, base, { match, bpm, seed = 1, not = new Set(), busy = [2, 6], from = null }) {
  const others = base.parts.filter(p => SEAT(p) && SEAT(p) !== 'line'), memo = new Map(), L = []; for (const s of scenes) { if (s.m !== base.m || s.n !== base.n || s.from === base.from || not.has(s.from) || from && !from[s.genre] || Math.abs(Math.log2(s.bpm / bpm)) > .3 || Math.abs(swings(s) - swings(base)) > .07) continue; for (const p of s.parts) { if (!['line', 'voice'].includes(p.role) || p.fam === 'bass') continue; const on = [...new Set(p.n.map(n => Math.round(n[0] / 8)))], per = on.length / s.n; if (per < busy[0] || per > busy[1]) continue;
    const half = s.n / 2 * s.m * 12, A = new Set(on.filter(t => t < half)), B = on.filter(t => t >= half).map(t => t - half), again = B.filter(t => A.has(t)).length / Math.max(1, Math.max(A.size, B.length)); if (again < .5) continue; L.push({ s, p, v: fitsWith(p, others, s.m, s.n, match, memo) + again * .8 - (from ? (1 - from[s.genre]) * .6 : 0) }); } }
  if (!L.length) return null; L.sort((a, b) => b.v - a.v); const top = L.slice(0, 24), P = top.map(x => Math.exp((x.v - top[0].v) / 1.1)); let u = rng(seed, 'tune')() * P.reduce((a, b) => a + b, 0); for (let i = 0; i < top.length; i++) if ((u -= P[i]) <= 0) return top[i]; return top[0];
}
