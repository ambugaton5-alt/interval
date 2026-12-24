// Follow the light: every shape, line and lap, in every key. Run: node --test dev/tests/caged.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import '../src/library/caged.js';
const M = globalThis.IVCagedMusic, { mod } = M, all = [...M.MAJ.map(n => M.chord(n)), ...M.MIN.map(n => M.chord(n, true))];
const JOIN = { CA: [1], AG: [3], GE: [0, 5], ED: [2], DC: [4] };
test('major shapes match the app’s own CAGED templates', () => {
  const APP = { C: [1, [[1, 0], [2, -1], [3, -3], [4, -2], [5, -3]]], A: [1, [[1, 0], [2, 2], [3, 2], [4, 2], [5, 0]]], G: [0, [[0, 0], [1, -1], [2, -3], [3, -3], [4, -3], [5, 0]]], E: [0, [[0, 0], [1, 2], [2, 2], [3, 1], [4, 0], [5, 0]]], D: [2, [[2, 0], [3, 2], [4, 3], [5, 2]]] };
  for (const f of M.forms(M.chord('C'))) { const [a, l] = APP[f.shape], r = f.notes.find(n => n.s === a).f; assert.deepEqual(f.notes.map(n => [n.s, n.f - r]), l); }
});
test('neighbours share the root the page says they share', () => { for (const c of all) { const fs = M.forms(c); assert.ok('CAGEDCAGEDCAGED'.includes(fs.map(f => f.shape).join(''))); for (let i = 1; i < fs.length; i++) assert.deepEqual(M.shared(fs[i - 1], fs[i]).map(p => p.s), JOIN[fs[i - 1].shape + fs[i].shape]); } });
const fine = (L, a, b, kind, where) => {
  assert.ok(L.notes.length >= (kind === 'chord' ? 3 : 5) && L.notes.length <= 8, `${where}: ${L.notes.length} notes`); assert.equal(L.rest * 2 + L.notes.length, 8);
  assert.ok(b.roots.some(r => r.s === L.end.s && r.f === L.end.f), `${where}: lands on a root of the next shape`);
  const seq = [...L.notes, L.end]; for (let i = 1; i < seq.length; i++) { const p = seq[i - 1], q = seq[i]; assert.notEqual(p.midi, q.midi, `${where}: repeats ${q.name}`); assert.ok(Math.abs(p.midi - q.midi) <= (kind === 'chord' ? 9 : 5), `${where}: leaps ${p.name} to ${q.name}`); assert.ok(Math.abs(p.f - q.f) <= 5 && Math.abs(p.s - q.s) <= 2, `${where}: out of reach ${p.s}:${p.f} to ${q.s}:${q.f}`); }
};
test('the line up the neck and back, in all 24 chords', () => { for (const c of all) for (const kind of ['chord', 'penta', 'scale']) for (const way of ['all', 'two']) { const p = M.lap({ chords: [c], way }); p.forEach((a, i) => { const b = p[(i + 1) % p.length]; assert.ok(M.shared(a, b).length, 'neighbours'); fine(M.line(a, b, kind), a, b, kind, `${c.text} ${a.shape}-${b.shape} ${kind}`); }); } });
const SONGS = ['C Am F G', 'G D Em C', 'Am F C G', 'Em C G D', 'D A Bm G', 'A E F#m D', 'E A B', 'Dm Bb F C', 'F#m D A E', 'Bb F Gm Eb', 'C#m A E B', 'Em G D A'];
test('the line through a song, staying put and climbing', () => { for (const s of SONGS) { const chords = M.parse(s).good, key = M.keyOf(chords); for (const kind of ['chord', 'penta', 'scale']) for (const way of ['all', 'two']) { const p = M.lap({ chords, way }); assert.equal(p.length % chords.length, 0, `${s} ${way} closes`); p.forEach((a, i) => { const b = p[(i + 1) % p.length]; assert.equal(a.c, chords[i % chords.length]); fine(M.line(a, b, kind, key), a, b, kind, `${s} ${way} ${a.c.text}${a.shape}-${b.c.text}${b.shape} ${kind}`); }); } } });
test('a song’s scale stays in its key', () => { const key = M.keyOf(M.parse('C Am F G').good); assert.deepEqual([...key].sort((a, b) => a - b), [0, 2, 4, 5, 7, 9, 11]); assert.deepEqual([...M.keyOf(M.parse('Em C G D').good)].sort((a, b) => a - b), [0, 2, 4, 6, 7, 9, 11]); });
