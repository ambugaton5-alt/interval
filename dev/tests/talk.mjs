// How a solo keeps time and finishes a sentence, against what was measured on real ones.
//   node --test dev/tests/talk.mjs
import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs'; import crypto from 'node:crypto';
import { T, mod } from '../src/ensemble/theory.mjs'; import { Song } from '../src/ensemble/song.mjs'; import { speakWith } from '../src/ensemble/ensemble.mjs'; import { Fluent } from '../src/ensemble/fluent/fluent.mjs'; import { Performer } from '../src/ensemble/feel.mjs';
const here = p => new URL(p, import.meta.url), drummers = JSON.parse(fs.readFileSync(here('../src/ensemble/drummers.json'))); speakWith(new Fluent(fs.readFileSync(here('../src/ensemble/fluent/fluent.bin'))), { tunes: false });
const solo = (style, key, text, bpm, seed, more = {}) => new Song({ style, key, text, bpm, seed, seconds: 45, loop: false, ending: true, tune: false, soloist: 'whole', controls: { space: .5, variation: .5, energy: .5 }, taste: { time: true, talk: true }, ...more }, { drummers }).score(), CHANGES = '| Gm7 | C7 | Fmaj7 | D7 |';
/** Every note as it is heard: when, and for how long, in beats. */
const heard = x => { const P = new Performer(x), b = 60 / x.bpm; P.hear(x.tracks.drums); return x.tracks.lead.filter(n => !n.under && !n.dbl).map(n => { const e = P.note('lead', n); return { x: (e.f / 48000 - P.lead) / b, d: e.d / 48000 / b, m: n.m, t: n.t }; }).sort((p, q) => p.x - q.x); };
const phrases = (N, bpm) => { const P = [[N[0]]]; for (let i = 1; i < N.length; i++) (N[i].x - N[i - 1].x - N[i - 1].d) * 60 / bpm > .35 ? P.push([N[i]]) : P.at(-1).push(N[i]); return P.filter(p => p.length > 2); }, mid = L => L.slice().sort((a, b) => a - b)[L.length >> 1];
const jazz = [1, 2, 3, 4].map(seed => solo('swing', 'F major', CHANGES, 140, seed)), H = jazz.map(heard);

test('with the old taste every solo is note for note what it was on 24 December', () => {
  const was = JSON.parse(fs.readFileSync(here('./fixtures/solos-dec24.json'))); const S = [['swing', 'F major', CHANGES, 140, {}], ['jazzwaltz', 'C major', '| Dm7 | G7 | Cmaj7 | A7 |', 150, {}], ['metal', 'D minor', '| Dm | Bb | C | Dm |', 150, {}], ['funk', 'D dorian', '| Dm7 | G7 | Dm7 | G7 |', 104, { stay: true, tune: false, loop: true, ending: false }]];
  for (const [style, key, text, bpm, more] of S) { const x = solo(style, key, text, bpm, 1, { ...more, taste: 'old' }); assert.equal(crypto.createHash('sha1').update(JSON.stringify(x.tracks.lead.map(n => [n.t, n.d, n.m, n.v, n.off ?? 0, n.art || '', n.leg || 0, n.bend || 0, n.vib || 0]))).digest('hex').slice(0, 16), was[`${style} ${key} #1`], style); }
});
test('a jazz solo’s eighths are nearly even and laid behind the beat, not hung on the triplet', () => {
  const R = [], late = []; for (const N of H) for (let i = 0; i + 2 < N.length; i++) { const [a, b, c] = [N[i], N[i + 1], N[i + 2]], k = Math.floor(a.x + .2); if (Math.floor(b.x) === k && c.x - k > .95 && c.x - k < 1.25 && a.x - k < .2 && b.x - k > .45 && b.x - k < .75) { R.push((b.x - a.x) / (c.x - b.x)); late.push(a.x - k); } }
  assert.ok(R.length > 40, R.length + ' pairs'); assert.ok(mid(R) > .95 && mid(R) < 1.35, `the first is ${mid(R).toFixed(2)} times the second; people: 1.1`); assert.ok(mid(late) > .04 && mid(late) < .13, `on the beat means ${mid(late).toFixed(3)} beats late; people: .08`); const sorted = R.slice().sort((a, b) => a - b); assert.ok(sorted[Math.floor(R.length * .85)] - sorted[Math.floor(R.length * .15)] > .25, 'and no two pairs are alike');
});
test('they go into double time when the tempo lets a hand do it, and not when it doesn’t', () => {
  const four = (x) => { const by = new Map(); for (const n of x.tracks.lead) by.set(Math.floor(n.t / T), (by.get(Math.floor(n.t / T)) || 0) + 1); return [...by.values()].filter(n => n >= 4).length / by.size; }; assert.ok(jazz.reduce((a, x) => a + four(x), 0) / jazz.length > .03); assert.equal(four(solo('swing', 'F major', CHANGES, 230, 1)), 0);
});
test('sentences are of every length, start between the beats as often as people do, and are followed by real silence', () => {
  const P = H.flatMap(N => phrases(N, 140)), n = P.map(p => p.length).sort((a, b) => a - b), gaps = H.flatMap(N => { const Q = phrases(N, 140); return Q.slice(1).map((q, i) => q[0].x - Q[i].at(-1).x - Q[i].at(-1).d); }); assert.ok(n[Math.floor(n.length * .15)] <= 9 && n[Math.floor(n.length * .85)] >= 18, n.join(' ')); const on = P.filter(p => p[0].t % T === 0).length / P.length; assert.ok(on < .6, `${on.toFixed(2)} start on a beat; people: .26`); assert.ok(mid(gaps) > 1 && mid(gaps) < 4, `${mid(gaps).toFixed(2)} beats of silence; people: 1.9`);
});
test('they end on a colour about as often as people do, and let most last words go', () => {
  let tone = 0, all = 0; const D = []; for (const [i, x] of jazz.entries()) for (const p of phrases(H[i], 140)) { const e = p.at(-1), c = x.tl.at(Math.min(e.t, x.len - 1)).c; all++; if (c.pcs.has(mod(e.m))) tone++; D.push(e.d); } assert.ok(tone / all > .5 && tone / all < .9, `${(tone / all).toFixed(2)} on a chord tone; people: .62`); assert.ok(mid(D) < 1.4, `held ${mid(D).toFixed(2)} beats; people: .60`);
});
test('when you practice a scale nobody leaves it, however they talk', () => { for (const [style, key, text, bpm] of [['swing', 'D dorian', '| Dm7 | Dm7 | G7 | G7 |', 130], ['rock', 'A mixolydian', '| A | G | D | A |', 120], ['metal', 'D phrygian', '| Dm | Eb | Dm | Cm |', 150], ['funk', 'D dorian', '| Dm7 | G7 |', 104]]) { const x = solo(style, key, text, bpm, 3, { stay: true, loop: true, ending: false }), S = new Set(x.chart.key.scale.map(s => s.pc)); for (const n of x.tracks.lead) assert.ok(S.has(mod(n.m)), `${style}: ${n.m}`); } });
