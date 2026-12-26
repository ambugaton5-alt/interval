// The rhythms and riffs you write yourself. You say when, how hard, how long and in what way; the chords of the moment say which notes, so a rhythm written once fits every chord and every key.
// It takes the place of what that player would have played, and the others can be asked to lock to it. The band writes everything you leave alone.
//
//   { who, name, bars, grid, hits: [[step, length, kind, strength, pitch]], follow, fill, home }
//   grid    steps in a beat: 2, 3, 4 or 6      bars: how long before it repeats: 1, 2 or 4      length: 0 rings until the next stroke or chord
//   pitch   steps of the scale above the chord's root, or above home when `home` is on. A half is the note between two steps: 1.5 is a half step over the second
//   follow  the bass and the kick drum play this rhythm too (from the drums: the bass goes with the kick)      fill: the drummer may still fill at the end of a section
import { T, mod, low as lowOf, scaleFor, rng } from './theory.mjs'; import { shapes, sing } from './players.mjs'; import { GTR } from './hands.mjs';
export const KINDS = { drums: 'KSXHORBCTMFP', bass: ['note', 'ghost'], gtr: ['chug', 'power', 'ring', 'stab', 'mute', 'note'], gtr2: ['chug', 'power', 'ring', 'stab', 'mute', 'note'], keys: ['ring', 'stab', 'note', 'low'], keys2: ['ring', 'stab', 'note', 'low'] };
export const GRIDS = [2, 3, 4, 6];
const MOST = 400, clamp = (x, a, b) => Math.max(a, Math.min(b, x)), num = (x, d) => Number.isFinite(+x) ? +x : d;
/** A rhythm somebody wrote, or read from a file, made safe to play. Throws in words when it can't be. */
export function sound(r, id = '') {
  if (!r || !KINDS[r.who]) throw Error(`The rhythm “${id || r?.name || ''}” is for a player I don’t know.`); const grid = GRIDS.includes(+r.grid) ? +r.grid : 4, bars = [1, 2, 4].includes(+r.bars) ? +r.bars : 1, ok = KINDS[r.who], seen = new Set(), hits = [];
  for (const h of (Array.isArray(r.hits) ? r.hits : []).slice(0, MOST)) { const s = Math.round(num(h[0], -1)), k = String(h[2]), id2 = s + ':' + (r.who === 'drums' ? k : ''); if (s < 0 || s >= bars * 96 || !ok.includes(k) || r.who === 'drums' && k.length !== 1 || seen.has(id2)) continue; seen.add(id2); hits.push([s, clamp(Math.round(num(h[1], 0)), 0, 96), k, Math.round(clamp(num(h[3], .7), .1, 1) * 100) / 100, clamp(Math.round(num(h[4], 0) * 2) / 2, -7, 21)]); }
  return { who: r.who, name: String(r.name || '').slice(0, 40), bars, grid, hits: hits.sort((a, b) => a[0] - b[0]), ...(r.follow ? { follow: true } : {}), ...(r.fill === false ? { fill: false } : {}), ...(r.home ? { home: true } : {}) };
}
/** Steps in one bar. */
export const stepsIn = (len, grid) => Math.round(len / (T / grid));
/** Every stroke in these bars, in time. */
function laid(r, bars) { const out = [], u = T / r.grid; for (const b of bars) { const per = stepsIn(b.len, r.grid), k = (b.n ?? b.i) % r.bars; for (const h of r.hits) if (Math.floor(h[0] / per) === k) { const t = b.at + (h[0] - k * per) * u; out.push({ t, u, slot: h[0] - k * per, len: h[1], k: h[2], v: h[3], p: h[4], b }); } } return out.sort((a, b) => a.t - b.t); }
const near = (pc, from, lo, hi) => { let b = null; for (let m = lo; m <= hi; m++) if (mod(m) === mod(pc) && (b == null || Math.abs(m - from) < Math.abs(b - from))) b = m; return b ?? from; };
/** So many steps of the scale above a note, as half steps. The scale is the one that goes with the chord. */
export function above(c, key, p, home = false) { const root = home ? key.pc : lowOf(c), S = scaleFor(c, key).map(n => mod(n.pc - root)).filter((x, i, a) => a.indexOf(x) === i).sort((a, b) => a - b); if (S[0] !== 0) S.unshift(0); const n = S.length, w = Math.floor(p), o = Math.floor(w / 7), i = mod(w, 7); return (p > w ? 1 : 0) + 12 * o + (n >= 7 ? S[i] : S[Math.min(n - 1, Math.round(i * n / 7))]); }
/** The root a riff is counted from: the lowest one the hand can use without moving up the neck. */
const ground = (who, pc, tune) => { const guitar = who.startsWith('gtr'), base = guitar ? GTR[0] + tune : 48; if (who === 'bass') return null; let m = guitar ? base + mod(pc - base) + (who === 'gtr2' ? 12 : 0) : 60 + mod(pc - 60); if (guitar && m > base + 9 && who === 'gtr') m -= 12; return m < base ? m + 12 : m; };
const hand = (m, tune) => { const L = []; for (let s = 0; s < 6; s++) { const f = m - (GTR[s] + tune); if (f >= 0 && f <= 19) L.push({ s, f, c: Math.abs(f - 4) + (f > 9 ? 4 : 0) + s * .2 }); } return L.sort((a, b) => a.c - b.c)[0] || { s: 0, f: 0 }; };

/**
 * What the player plays in these bars. @param c { bars, at, next, key, style, changes, sec, seed, bpm, stay, low: the lowest note of the bass so far }
 */
export function play(r, c) {
  const S = laid(r, c.bars), who = r.who, tune = c.style.tune || 0, z = c.bars.at(-1).at + c.bars.at(-1).len, R = rng('own', c.seed, r.name, c.bars[0].at), out = []; if (!S.length) return out;
  if (who === 'drums') return S.map(h => ({ t: h.t, lane: h.k, v: clamp(h.v * (.97 + R() * .06), .1, 1), d: T * 4, own: 1 }));
  const heavy = !!c.style.heavy || ['chug', 'riff'].includes(c.style.gtr?.type), sustained = S.filter(h => !['mute', 'ghost'].includes(h.k)), after = h => S.find(x => x.t > h.t)?.t ?? z; void sustained;
  const until = (h, C) => { const free = Math.min(after(h), C.end); return h.len ? Math.min(h.len * h.u, C.end - h.t) : Math.max(h.u, free - h.t); }, key = c.key;
  if (who === 'bass') {
    const [lo, hi] = c.style.bass?.range || [28, 52]; let last = null; for (const h of S) { const C = c.at(h.t); if (C.c.nc) continue; const root = near(r.home ? key.pc : lowOf(C.c), last == null ? lo + 6 : clamp(last, lo, lo + 13), lo, lo + 13); if (h.k === 'ghost') { out.push({ t: h.t, d: h.u * .5, m: last ?? root, v: .34 * (.6 + h.v * .6), art: 'ghost', tok: 'g', own: 1 }); continue; } let m = root + above(C.c, key, h.p, r.home); while (m > hi + 5) m -= 12; while (m < lo) m += 12; out.push({ t: h.t, d: until(h, C) * .97, m, v: h.v * (.98 + R() * .04), art: null, tok: h.p ? 'n' : 'R', first: C.t0 === h.t, own: 1 }); if (!h.p) last = m; } return out;
  }
  const guitar = who.startsWith('gtr'), spec = c.style[who] || {}, full = S.some(h => ['ring', 'stab', 'mute'].includes(h.k)), ctx = { style: c.style, key, seed: c.seed, bpm: c.bpm, at: c.at, next: c.next, stay: c.stay, signs: [], taste: c.taste, changes: c.changes, loop: false, r: rng('own shape', c.seed, who, c.sec?.i ?? 0) };
  const grip = spec.grip && spec.grip !== 'power' && guitar ? spec.grip : 'open', map = full ? c.kept?.[who] || shapes(guitar ? 'gtr' : 'keys', guitar ? { grip, target: spec.target ?? (who === 'gtr2' ? 70 : null) } : { grip: typeof spec.grip === 'object' ? spec.grip : { lo: 55, hi: 74, n: 3 }, left: spec.left || 'none', target: spec.target ?? (who === 'keys2' ? 77 : 70) }, ctx) : null; if (map && c.kept) c.kept[who] = map;
  const root = (C, p) => ground(who, r.home ? key.pc : lowOf(C.c), tune) + above(C.c, key, p, r.home);
  for (const h of S) {
    let C = c.at(h.t); if (C.c.nc) continue; const up = guitar && (r.grid === 3 || r.grid === 6 ? h.slot % r.grid === r.grid - 1 : h.slot % 2 === 1);
    if (h.k === 'chug' || h.k === 'power') { const m = root(C, h.p), q = hand(m, tune), palm = h.k === 'chug', d = palm ? h.u * .82 * Math.max(1, h.len) : until(h, C) * .97; out.push({ t: h.t, d, m, s: q.s, f: q.f, v: h.v, art: palm ? 'palm' : null, off: 0, hit: h.t, tok: palm ? 'p' : 'X', deg: h.p ? null : '1', ...(palm ? {} : { power: true }), own: 1 });
      const five = C.c.fifth && !h.p && !r.home ? mod(C.c.tones.find(x => x.deg === C.c.fifth).pc - C.c.root) || 7 : 7, fits = key.scale.some(x => x.pc === mod(m + five)) || C.c.pcs.has(mod(m + five)) || !c.stay; if (!palm && fits && q.s < 5) { const f = m + five - (GTR[q.s + 1] + tune); if (f >= 0) out.push({ t: h.t, d, m: m + five, s: q.s + 1, f, v: h.v * .94, off: 2, hit: h.t, tok: 'X', own: 1 }); const f8 = m + 12 - (GTR[q.s + 2] + tune); if (!heavy && q.s < 4 && f8 >= 0) out.push({ t: h.t, d, m: m + 12, s: q.s + 2, f: f8, v: h.v * .88, off: 4, hit: h.t, tok: 'X', own: 1 }); } continue; }
    if (h.k === 'note') { if (!guitar) { out.push({ t: h.t, d: until(h, C) * .95, m: root(C, h.p), v: h.v, off: 0, hit: h.t, tok: 'x', hand: 'R', own: 1 }); } else out.push({ line: 1, t: h.t, d: until(h, C) * .97, m: root(C, h.p), a: h.v }); continue; }
    if (h.k === 'low') { let m = 36 + mod(lowOf(C.c) - 36); if (m > 45) m -= 12; if (m < 33) m += 12; out.push({ t: h.t, d: until(h, C) * .95, m, v: h.v * .9, off: 0, hit: h.t, tok: 'L', hand: 'L', own: 1 }); continue; }
    if (C.end - h.t <= h.u * 1.01 && h.u <= T / 2 && c.next(h.t) && !c.next(h.t).wrap && !c.next(h.t).c.nc && h.k !== 'mute' && h.slot % r.grid) C = c.next(h.t); // struck just before the change: it belongs to the chord that is coming
    const G = map?.get(C.t0); if (!G) continue; const dead = h.k === 'mute', short = h.k === 'stab', d = dead ? h.u * .3 : short ? Math.min(h.u * .8, T * .3) * Math.max(1, h.len) : h.len ? Math.min(h.len * h.u, C.end - h.t) : Math.max(h.u, Math.min(after(h), C.end) - h.t) - T * .03;
    if (!guitar) { G.notes.forEach((x, j) => out.push({ t: h.t, d, m: x.m, deg: x.deg, v: h.v * .86 * (j === G.notes.length - 1 ? 1 : .88), off: j * 2.5, hit: h.t, tok: 'x', hand: 'R', own: 1 })); continue; }
    const N = dead ? G.notes.slice(-3) : G.notes, order = up ? N.slice().reverse() : N, wide = short ? 3.2 : dead ? 2.4 : h.v > .85 ? 6 : 9, whole = N.length > 4 && !short ? .8 : 1; /* six strings that ring are louder than the two or three a band's guitar plays */ order.forEach((n, j) => { if (up && !dead && N.length > 4 && j > 3) return; out.push({ t: h.t, d, m: n.m, s: n.s, f: n.f, deg: n.deg, v: h.v * whole * (dead ? .5 : up ? .9 : 1) * (1 - j * .025), art: dead ? 'dead' : null, off: j * wide, hit: h.t, tok: dead ? 'm' : 'x', own: 1 }); });
  }
  const L = out.filter(n => n.line); if (!L.length) return out; const sung = sing(L.map(({ t, d, m, a }) => ({ t, d, m, a })), { tune, pal: 'none', plain: true, ctx: { ...ctx, key }, touch: 'line' }).map(n => ({ ...n, tok: 'n', own: 1 })); return [...out.filter(n => !n.line), ...sung].sort((a, b) => a.t - b.t || a.m - b.m);
}
/** The others go with it: the bass plays the same rhythm, on the riff's own notes where it has some, and the kick drum falls on it. */
export function locked(r, c, tracks) {
  const [lo, hi] = c.style.bass?.range || [28, 52], out = {}; let on = laid(r, c.bars).filter(h => r.who === 'drums' ? h.k === 'K' : !['mute', 'ghost'].includes(h.k)); on = on.filter((h, i) => !i || h.t !== on[i - 1].t); if (!on.length) return out; const z = c.bars.at(-1).at + c.bars.at(-1).len; let last = null;
  if (r.who !== 'bass') out.bass = on.flatMap((h, i) => { const C = c.at(h.t); if (C.c.nc) return []; const p = ['chug', 'power', 'note'].includes(h.k) ? h.p : 0, nx = on[i + 1]?.t ?? z; let m = near((r.home ? c.key.pc : lowOf(C.c)) + above(C.c, c.key, p, r.home), last ?? lo + 6, lo, Math.min(hi, lo + 14)); last = m; const gap = Math.min(nx, C.end) - h.t; return [{ t: h.t, d: (h.k === 'chug' || h.k === 'stab' ? Math.min(gap, h.u * .9) : h.len ? Math.min(gap, h.len * h.u) : Math.min(gap, T * 4)) * .97, m, v: clamp(.55 + h.v * .38, .4, .98), art: null, tok: 'R', first: C.t0 === h.t, own: 1 }]; });
  if (r.who !== 'drums' && tracks.drums) { const a = c.bars[0].at, keep = tracks.drums.filter(n => !(n.lane === 'K' && n.t >= a - 40 && n.t < z)), snare = new Set(keep.filter(n => n.lane === 'S').map(n => Math.round(n.t / 40))); out.kick = on.filter(h => !snare.has(Math.round(h.t / 40))).map(h => ({ t: h.t, lane: 'K', v: clamp(.6 + h.v * .36, .4, .98), d: T * 2, own: 1 })); }
  return out;
}
/** Put what you wrote into the performance, for the bars from a to z. */
export function yours(tracks, sec, a, z, env) {
  const P = sec.play; if (!P) return; const bars = env.tl.bars.filter(b => b.at >= a - 1 && b.at < z - 1 && b.sec === sec); if (!bars.length) return; const c = { bars, at: env.tl.at, next: env.tl.next, key: env.key, style: env.style, changes: env.tl.changes.filter(x => x.sec === sec), sec, seed: env.seed, bpm: env.bpm, stay: env.stay, taste: env.taste, kept: (sec.shapes ||= {}) };
  const clear = (w, from = a, to = z) => { tracks[w] = (tracks[w] || []).filter(n => n.t < from - 40 || n.t >= to).map(n => n.t < from && n.t + n.d > from && w !== 'drums' ? { ...n, d: from - n.t } : n); }, put = (w, L) => tracks[w].push(...L.map(n => ({ ...n, sec: sec.i })));
  for (const w of ['drums', 'bass', 'gtr', 'gtr2', 'keys', 'keys2']) { const r = P[w] && env.rhythms[P[w]]; if (!r) continue; let L = play(r, c), end = z;
    if (w === 'drums') { const last = sec.end <= z + 1 && sec.n >= 4 && r.fill !== false, B = (tracks.drums || []).filter(n => n.t >= sec.end - 2 * T && n.t < sec.end); if (last && (B.filter(n => 'TMF'.includes(n.lane)).length >= 2 || B.filter(n => n.lane === 'S' && n.v > .45).length >= 4)) { end = sec.end - 2 * T; L = L.filter(n => n.t < end); } if (a <= sec.at + 1 && sec.e >= .5 && !L.some(n => n.t === sec.at && n.lane === 'C')) L = [...L.filter(n => !(n.t === sec.at && 'HRO'.includes(n.lane))), { t: sec.at, lane: 'C', v: .62 + .3 * sec.e, d: T * 6, own: 1 }]; }
    clear(w, a, end); put(w, L); if (w === 'gtr' && (env.twice || env.style.gtr?.double)) { clear('gtrR'); if (env.twice) put('gtrR', L.map(n => ({ ...n, take: 2 }))); } else if (w === 'gtr') clear('gtrR'); if (w === 'gtr2') clear('gtr3'); }
  for (const w of ['drums', 'gtr', 'gtr2', 'keys', 'bass']) { const r = P[w] && env.rhythms[P[w]]; if (!r?.follow) continue; const o = locked(r, c, tracks); if (o.bass && !P.bass) { clear('bass'); put('bass', o.bass); } if (o.kick && !P.drums) { tracks.drums = tracks.drums.filter(n => !(n.lane === 'K' && n.t >= a - 40 && n.t < z)); put('drums', o.kick); } break; }
}
/** Which players somebody has written for, anywhere in the song. */
export const written = form => [...new Set((Array.isArray(form) ? form : []).flatMap(x => Object.entries(x?.play || {}).filter(([, id]) => id).map(([w]) => w)))];

// ─── reading what the band plays ─────────────────────────────────────────────
/** What somebody plays in a section now, as a rhythm you can change. Two bars of it, or one when both are the same. */
export function lift(score, who, i, bars = 2) {
  const sec = score.sections[i], B = score.tl.bars.filter(b => b.sec === sec), from = Math.min(B.length > 4 ? 2 : 0, Math.max(0, B.length - bars)), U = B.slice(from, from + bars), L = (score.tracks[who] || []).filter(n => U.length && n.t >= U[0].at - T / 5 && n.t < U.at(-1).at + U.at(-1).len - T / 5 && !(n.pass)); if (!U.length) return null; const key = score.chart.key, tune = score.styleObj.tune || 0;
  const cost = g => L.reduce((s, n) => { const x = (n.t - U[0].at) / (T / g); return s + Math.abs(x - Math.round(x)) / g; }, 0), beat = U[0].m.comp ? [3, 6] : [4, 3, 6], grid = !L.length ? beat[0] : beat.map(g => [cost(g) + (g === 6 ? .03 * L.length : g === 3 && !U[0].m.comp ? .012 * L.length : 0), g]).sort((a, b) => a[0] - b[0])[0][1], u = T / grid, per = stepsIn(U[0].len, grid), at = new Map();
  for (const n of L) { const s = Math.max(0, Math.round((n.t - U[0].at) / u)); if (s >= per * U.length) continue; const k = who === 'drums' ? s + n.lane : s; (at.get(k) || at.set(k, { s, L: [] }).get(k)).L.push(n); }
  let hits = [...at.values()].map(({ s, L }) => { const v = Math.max(...L.map(n => n.v ?? .7)), n = L.slice().sort((a, b) => a.m - b.m)[0], d = Math.max(...L.map(n => n.d)), len = Math.max(1, Math.round(d / u)); if (who === 'drums') return KINDS.drums.includes(n.lane) ? [s, 1, n.lane, v, 0] : null; const C = score.tl.at(Math.min(U[0].at + s * u + 1, U.at(-1).at + U.at(-1).len - 1)); if (C.c.nc) return null;
    const p = (() => { const r0 = lowOf(C.c), g = who === 'bass' ? 28 + mod(r0 - 28) - (28 + mod(r0 - 28) > n.m + 1 ? 12 : 0) : ground(who, r0, tune); let best = 0, far = 99; for (let q = -7; q <= 21; q += .5) { const x = Math.abs(n.m - g - above(C.c, key, q)) + (q % 1 ? .3 : 0) + Math.abs(q) * .001; if (x < far) { far = x; best = q; } } return best; })(), pcs = new Set(L.map(n => mod(n.m)));
    if (who === 'bass') return [s, len, n.art === 'ghost' ? 'ghost' : 'note', v, n.art === 'ghost' ? 0 : p]; if (L.every(n => n.art === 'dead')) return [s, 1, 'mute', Math.min(1, v * 1.6), 0]; if (who.startsWith('keys')) { const lowOnly = L.every(n => n.hand === 'L'); return [s, d < u * .9 ? 1 : len, lowOnly ? 'low' : L.length < 2 ? 'note' : d < T * .32 ? 'stab' : 'ring', v, L.length < 2 ? p : 0]; }
    if (L.some(n => n.art === 'palm')) return [s, 1, 'chug', v, p]; if (pcs.size <= 2 && L.length > 1 && [5, 6, 7, 0].includes(mod(L.map(n => n.m).sort((a, b) => a - b)[1] - n.m))) return [s, len, 'power', v, p]; if (L.length === 1) return [s, len, 'note', v, p]; return [s, d < T * .32 ? 1 : len, d < T * .32 ? 'stab' : 'ring', v, 0]; }).filter(Boolean);
  const half = hits.filter(h => h[0] < per), rest = hits.filter(h => h[0] >= per).map(h => [h[0] - per, ...h.slice(1)]), word = H => H.map(h => [h[0], h[2], h[4]].join()).sort().join('|'); let n = U.length; if (n === 2 && word(half) === word(rest)) { hits = half; n = 1; } if (n === 3) n = 2; return sound({ who, name: '', bars: n === 0 ? 1 : n, grid, hits });
}
