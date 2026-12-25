// Idea pairs: the same groove twice, with one musical fact changed. These prove that it is only one.
//   node --test dev/tests/pairs.mjs
import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs';
import { T, mod, parseKey } from '../src/ensemble/theory.mjs'; import { FAMILY } from '../src/ensemble/styles.mjs'; import { Song } from '../src/ensemble/song.mjs'; import { Transport } from '../src/ensemble/transport.mjs'; import { FACTS, pair, audit, suits } from '../src/ensemble/pairs.mjs';
const drummers = JSON.parse(fs.readFileSync(new URL('../src/ensemble/drummers.json', import.meta.url))), SR = 48000, KEYS = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B'], song = (...a) => new Song(pair(...a), { drummers });

test('in every pair, in every key and in every style, one fact changes and nothing else does', () => {
  let n = 0; for (const [i, id] of Object.keys(FACTS).entries()) for (const [j, style] of Object.keys(FAMILY).entries()) {
    if ((i + j) % 3) continue; const x = song(id, { style, tonic: KEYS[(i * 5 + j) % 12] }).score(), a = audit(x), where = `${id} in ${style}`; assert.deepEqual(a.other, [], where); assert.ok(a.hits > 8, where); n++;
    if (FACTS[id].kind === 'mode') { assert.equal(x.pair.changed.length, 1, where); assert.ok(a.pitch > 0, where + ' changes nothing'); for (const L of Object.values(x.tracks)) for (const q of L) if (q.of && q.m != null) assert.ok(Math.abs(q.m - q.of.m) <= 1, where); }
    if (FACTS[id].kind === 'hand') for (const [w, L] of Object.entries(x.tracks)) { const of = half => { const M = new Map(); for (const q of L) if (!!q.of === half && q.m != null) { const g = x.tl.at((q.of || q).t); (M.get(g) || M.set(g, new Set()).get(g)).add(mod(q.m)); } return [...M.values()].map(s => [...s].sort((a, b) => a - b)); }; assert.deepEqual(of(true), of(false), `${where}: under every chord the ${w} has to keep the same notes`); }
    if (FACTS[id].kind === 'time') assert.equal(a.pitch, 0, where);
  }
  assert.ok(n > 400);
});
test('a pair says what changed, in which bars, and who plays it', () => {
  const p = song('dorian').score().pair; assert.equal(p.words, 'B♭ becomes B, so Gm7 becomes G7.'); assert.deepEqual(p.changed.map(c => [c.was, c.now]), [['B♭', 'B']]); assert.deepEqual(p.halves.map(h => [h.label, h.from, h.n, h.key]), [['Natural minor', 0, 4, 'D minor'], ['Dorian', 4, 4, 'D dorian']]); assert.deepEqual(p.halves[1].chords, ['Dm7', 'G7', 'Dm7', 'G7']);
  const t = song('tritone').score().pair; assert.equal(t.words, 'G13 becomes D♭9.'); assert.deepEqual(t.moved.filter(m => m.who === 'bass').map(m => m.was + '>' + m.now), ['F♯>C', 'G>D♭', 'B>D♭'], 'the bass walks into the new chord, stands on it and slides home from it');
  const h = song('leading').score().pair; assert.ok(h.travel[1] > 3 * h.travel[0], 'the hand that jumps travels at least three times as far');
  for (const F of Object.values(FACTS)) for (const s of [F.title, F.ask, F.tell]) assert.doesNotMatch(s, /secret|magic|journey|unlock|dive|let’s|practis|superpower/i);
});
test('the bass keeps its job under another chord, and never leaves its strings', () => {
  for (const id of ['tritone', 'minorFour', 'secondary', 'inversion', 'held']) for (const style of ['swing', 'funk', 'rock', 'metal', 'bossa', 'pop']) { const x = song(id, { style }).score(), [lo, hi] = x.styleObj.bass.range; for (const n of x.tracks.bass) if (n.m != null) assert.ok(n.m >= Math.min(lo, 23) && n.m <= hi + 12, `${id} ${style} ${n.m}`); for (const n of x.tracks.bass.filter(n => n.of && n.m !== n.of.m)) assert.ok(Math.abs(n.m - n.of.m) <= 12, `${id} ${style}`); }
});
test('a fact of your own can be written as plain chords, and one that isn’t a single fact is refused', () => {
  const x = song({ kind: 'chord', key: 'G major', a: '| G | Em | C | D |', b: '| G | E7 | C | D |', label: ['Em', 'E7'] }, { style: 'folk' }).score(); assert.deepEqual(audit(x).other, []); assert.equal(x.pair.words, 'Em becomes E7.'); assert.ok(x.pair.changed.some(c => c.was === 'G' && c.now === 'G♯'));
  assert.throws(() => pair({ kind: 'mode', from: 'minor', to: 'major' }), /differ in 3 notes/); assert.throws(() => pair('nonsense'), /no pair called/); assert.throws(() => pair({ a: '| C | G |', b: '| C |', key: 'C major' }), /same number of bars/);
  assert.equal(suits('ghosts', 'funk', drummers), true); assert.equal(suits('ghosts', 'pop', drummers), false); assert.equal(suits('leading', 'metal', drummers), false);
});
test('a pair can be moved to another key, slowed down and undone like any song', () => {
  const s = song('dorian'), was = s.score().pair.words; s.setKey('A minor'); const p = s.score().pair; assert.equal(p.halves[1].key, 'A dorian'); assert.deepEqual(p.changed.map(c => [c.was, c.now]), [['F', 'F♯']]); assert.deepEqual(audit(s.score()).other, []); s.setTempo(70); assert.deepEqual(audit(s.score()).other, []); s.undo(); s.undo(); assert.equal(s.score().pair.words, was);
  const t = song('tritone'); t.setKey('Eb major'); assert.deepEqual(audit(t.score()).other, []); assert.equal(Song.open(t.save(), { drummers }).score().pair.words, t.score().pair.words);
});
test('played live, both halves arrive on time and are the same hits, and either half can go round by itself', () => {
  const play = (what, set = () => {}, seconds = 40) => { const posts = [], tr = new Transport({ drummers, post: m => posts.push(m), tell: () => {} }); tr.load(pair(what)); set(tr); let late = Infinity; for (let f = 256; f < seconds * SR; f += 256) { const n = posts.length; tr.advance(f); for (const m of posts.slice(n)) if (m.k === 'post') for (const e of m.list) late = Math.min(late, e.f - f); } return { tr, late, notes: posts.filter(m => m.k === 'post').flatMap(m => m.list) }; };
  const { tr, late, notes } = play('dorian', tr => tr.play(0)), x = tr.song.score(), half = Math.round(x.len / 2 / T * 60 / x.bpm * SR), zero = notes[0].f; assert.ok(late > 0, 'nothing is late'); const A = notes.filter(n => n.f < zero + half - 2000), B = notes.filter(n => n.f >= zero + half - 2000 && n.f < zero + 2 * half - 2000); assert.equal(B.length, A.length); const key = n => [n.ch, Math.round(n.f / 3), n.lane || '', n.v.toFixed(4), n.take].join(), a = A.map(n => key({ ...n, f: n.f - zero })).sort(), b = B.map(n => key({ ...n, f: n.f - zero - half })).sort(); assert.deepEqual(b, a);
  const only = play('dorian', tr => tr.play(0, { only: [4, 7] }), 30); assert.ok(only.notes.length > 200); assert.ok(only.notes.every(n => n.m == null || n.ch === 'drums' || mod(n.m) !== 10), 'going round the Dorian half there is never a B flat');
});
