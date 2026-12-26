// What a hand on a string does to the ink (dev/ensemble/room/lit/voice.js). No graphics card is needed: these are the rules, and the picture follows them.
import test from 'node:test'; import assert from 'node:assert/strict'; import { Hands, cents, MOST, FRAME, Y0, YS, SEMI } from '../ensemble/room/lit/voice.js'; import { heightOf } from '../ensemble/room/notes.js';
const A = 2.6, Z = .75, RGB = [1, .3, .1], N = (m, more = {}) => ({ m, y: heightOf(m), x: .3, v: .8, d: 1, w: 'lead', rgb: RGB, ...more });
/** Plays notes given as [when, note] and returns what poured at every step. */
const play = (L, until = 1.2, dt = 1 / 60) => { const h = new Hands(() => .4), out = []; let k = 0; for (let t = 0; t < until; t += dt) { while (k < L.length && L[k][0] <= t + 1e-9) h.hear(L[k++][1], t); out.push({ t, ...h.pour(dt, t, .3 + t * .1, A, Z) }); } return out; };
const threads = s => s.out.filter(e => e.kind === 0 && e.push > 0 && e.ink > 0), puffs = R => R.flatMap(s => s.out.filter(e => e.kind === 1 && e.push > 0)), light = R => Math.max(...R.flatMap(s => threads(s).map(e => e.lum)));

test('higher notes come out higher and finer, and exactly where the printed notes are', () => {
  const lo = threads(play([[0, N(40)]])[3])[0], hi = threads(play([[0, N(76)]])[3])[0]; assert.ok(hi.b[1] > lo.b[1] + .3); assert.ok(hi.r < lo.r);
  for (const m of [40, 60, 76]) { const y = threads(play([[0, N(m)]])[3])[0].b[1], seen = (y - FRAME[0]) / (FRAME[1] - FRAME[0]); assert.ok(Math.abs(seen - (.12 + .74 * heightOf(m))) < 1e-6, String(m)); }
});
test('a hard pick is brighter and throws a stronger ring than a soft one, and a hammered note throws none', () => {
  const soft = play([[0, N(64, { v: .25 })]]), hard = play([[0, N(64, { v: 1 })]]), leg = play([[0, N(64, { leg: 1 })]]), force = R => Math.max(0, ...puffs(R).map(e => Math.hypot(...e.v))); assert.ok(light(hard) > light(soft) * 3); assert.ok(force(hard) > force(soft) * 3); assert.equal(puffs(leg).length, 0);
});
test('ink runs as long as the string rings, and its light fades with it', () => { const R = play([[0, N(64, { d: .5 })]]); assert.ok(threads(R[20]).length); assert.equal(threads(R[40]).length, 0); const L = R.slice(5, 28).map(s => threads(s)[0].lum); assert.ok(L.at(-1) < L[0]); });
test('a line that climbs is warm and rises, a line that falls is cold and sinks', () => {
  const run = ms => play(ms.map((m, i) => [i * .2, N(m, { d: .2 })])), up = run([57, 60, 64, 67, 72]).at(-14), down = run([72, 67, 64, 60, 57]).at(-14); assert.ok(threads(up)[0].heat > .4 && threads(up)[0].v[1] > 0); assert.ok(threads(down)[0].heat < -.4 && threads(down)[0].v[1] < 0);
});
test('a leap up after a rest does not make the line that falls from there a warm one', () => { const R = play([[0, N(64, { d: .2 })], [.2, N(69, { d: .3 })], [1, N(76, { d: .2 })], [1.2, N(74, { d: .2 })], [1.4, N(72, { d: .2 })]], 1.6), at = t => threads(R[Math.round(t * 60) + 3]).at(-1).heat; assert.ok(at(1) < .35); assert.ok(at(1.2) < 0); assert.ok(at(1.4) < at(1.2)); });
test('a bend climbs to the pitch it reaches and burns hotter there', () => {
  const n = N(64, { bend: [[0, 0], [100, 0], [300, 200], [1000, 200]] }), R = play([[0, n]], .9), a = threads(R[2])[0], z = threads(R[30])[0], plain = threads(play([[0, N(64)]], .9)[30])[0]; assert.ok(Math.abs(z.b[1] - a.b[1] - 2 * SEMI * YS) < 1e-6); assert.ok(z.lum > plain.lum * 1.4); assert.ok(threads(R[14])[0].v[1] > .2, 'and pulls the water up on its way');
});
test('vibrato waves as quickly as the hand', () => { const R = play([[0, N(64, { vib: [5, 50, 100, 0] })]], 1.4).slice(30).map(s => threads(s)[0]).filter(Boolean).map(e => e.b[1]), mid = Y0 + YS * heightOf(64); let turns = 0; for (let i = 1; i < R.length; i++) if (R[i - 1] < mid && R[i] >= mid) turns++; const seconds = R.length / 60; assert.ok(Math.abs(turns / seconds - 5) < 1.6, String(turns / seconds)); });
test('a slide starts where it came from and arrives', () => { const n = N(72, { from: 64, gms: 300 }); assert.equal(cents(n, 0), -800); assert.ok(Math.abs(cents(n, 300)) < 1e-9); const R = play([[0, n]]); assert.ok(threads(R[0])[0].b[1] < threads(R[30])[0].b[1] - .05); });
test('a fast run is finer, quicker and strung on one line, and slow notes are left alone', () => {
  const run = gap => { const ms = [60, 62, 64, 65, 67, 69, 71, 72], R = play(ms.map((m, i) => [i * gap, N(m, { d: gap })]), gap * 8); return { r: threads(R[Math.floor(gap * 7.4 * 60)])[0], tied: R.flatMap(s => s.out.filter(e => e.push === 0 && e.lum > 0)).length }; }, fast = run(.09), slow = run(.6); assert.ok(fast.r.r < slow.r.r); assert.ok(fast.r.v[0] > slow.r.v[0] * 3); assert.ok(fast.tied >= 4); assert.equal(slow.tied, 0);
});
test('a muted note is a dense clump with one short flash', () => { const p = play([[0, N(40, { art: 'palm', d: .3 })]]), o = play([[0, N(40, { d: .3 })]]); assert.ok(threads(p[1])[0].ink > threads(o[1])[0].ink); assert.ok(threads(p[15])[0].lum < threads(o[15])[0].lum * .3); });
test('drums give no ink: the kick breathes air, cymbals ring the surface', () => { const D = m => ({ m, y: null, x: .5, v: .9, rgb: [1, 1, 1], w: 'drums' }), all = (R, k) => R.flatMap(s => s[k]); for (const m of 'KSTXCHR') { const R = play([[0, D(m)]], .3); assert.ok(all(R, 'out').every(e => !e.ink && !e.lum), m); } assert.ok(all(play([[0, D('K')]], .3), 'air').length); assert.ok(all(play([[0, D('C')]], .3), 'drops').length > all(play([[0, D('H')]], .3), 'drops').length); });
test('however much is played, there are never more sources than the tank holds, and less movement is less', () => { const L = Array.from({ length: 120 }, (_, i) => [i * .01, N(40 + i % 40, { w: ['gtr', 'keys', 'lead', 'bass'][i % 4], d: 3 })]), R = play(L, 1.4); assert.ok(R.every(s => s.out.length <= MOST)); const h = new Hands(() => .4); h.hear(N(64), 0); const still = h.pour(1 / 60, 0, .3, A, Z, .15).out[0]; assert.ok(Math.hypot(...still.v) < .1); });

// ─── the sheet under the tank is the sheet under the neck ────────────────────
import fs from 'node:fs'; import { STOCK, FILM } from '../ensemble/room/lit/sheet.wgsl.js';
const neck = f => fs.readFileSync(new URL('../render/face/' + f, import.meta.url), 'utf8'), tight = s => s.replace(/\s+/g, '').replace(/([^\d.])0\./g, '$1.');
test('paper, tooth and film have the neck’s own numbers', () => {
  const S = tight(STOCK), F = tight(FILM), show = tight(neck('show.wgsl')), sheet = tight(neck('sheet.wgsl')), trace = tight(neck('trace.wgsl'));
  for (const v of ['.478,.446,.399', '.0206,.0192,.0176']) assert.ok(S.includes(v) && (sheet + show + trace).includes(v), v); const tooth = [/TOOTHN:f32=([\d.]+)/, /TOOTHD:f32=([\d.]+)/].map(r => +sheet.match(r)[1]); assert.ok(S.includes(`mix(${tooth[0]},${tooth[1]},day)`), 'tooth ' + tooth);
  for (const name of ['curve', 'pq', 'unpq', 'toI', 'fromI']) { const body = s => { const a = s.indexOf('fn' + name + '('); let n = 0, i = s.indexOf('{', a); for (const from = i; i < s.length; i++) { n += s[i] === '{' ? 1 : s[i] === '}' ? -1 : 0; if (!n) return s.slice(from, i); } }; const nums = s => (body(s).match(/-?\.?\d+(\.\d+)?/g) || []).join(); assert.equal(nums(F), nums(show), name); }
  for (const v of ['1.660491,-.587641,-.072850', '.627404,.329283,.043313', '.972,1.002,1.075']) assert.ok(F.includes(v) && show.includes(v), v);
});
