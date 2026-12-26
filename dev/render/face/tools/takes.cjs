'use strict';
// node dev/render/face/tools/takes.cjs — two windows, one invented edit fixture. No browser or real saves.
const { strict: assert } = require('node:assert');
const { test } = require('node:test');
const engines = require('./engines.cjs').load('keep', 'write');
const form = (q = 'maj', end = 5) => ({
  title: 'Scratch', key: { tonic: 'C', mode: 'major' }, tempo: 92, meter: '4/4', style: 'pop',
  band: { drums: { on: true } }, sections: [
    { id: 'a', name: 'First', bars: 2, chords: [[{ root: 0, q }], [{ root: 2, q: 'min' }]] },
    { id: 'b', name: 'Last', bars: 2, chords: [[{ root: 4, q: 'min' }], [{ root: end, q: 'maj' }]] }
  ]
});
const song = (f, id = 'x') => ({ id, form: f, at: 123 });
function windows(K, seed = { mine: [song(form())] }) {
  let data = JSON.stringify(seed);
  const box = { getItem: () => data, setItem(k, v) { if (box.full) throw Error('full'); data = v; } };
  const open = () => K.shelf(box, 'scratch');
  return { box, open, a: open(), b: open(), read: () => JSON.parse(data) };
}
const openSong = w => w.keep({ song: 'me:x' });
const change = (w, f) => w.keep({ mine: w.store.mine.map(x => x.id === 'x' ? { ...x, form: f, at: 999 } : x) });
function both(store, a, b) {
  assert.equal(store.mine.length, 2);
  assert.equal(new Set(store.mine.map(x => x.id)).size, 2);
  for (const wanted of [a, b]) assert(store.mine.some(x => JSON.stringify(x.form) === JSON.stringify(wanted)));
}
for (const event of [false, true]) test('J1 · both edits survive a reload, storage event ' + (event ? 'before' : 'after'), async () => {
  const { keep: K } = await engines, { a, b, open } = windows(K);
  openSong(a); openSong(b);
  change(a, form('maj7'));
  if (event) { b.heard(); b.keep({ desk: { volume: .3 } }); }
  assert.equal(b.store.mine.length, 1);
  change(b, form('maj', 7));
  both(open().store, form('maj7'), form('maj', 7));
  change(b, form('maj', 9));
  both(open().store, form('maj7'), form('maj', 9));
});
test('J1 · old forms, equal edits, fresh opens and other settings stay single', async () => {
  const { keep: K } = await engines, { a, b, read, open } = windows(K);
  const before = read();
  assert.deepEqual(open().store, before);
  openSong(a); openSong(b); change(a, form('maj7')); b.heard();
  b.keep({ desk: { volume: 0 } });
  assert.deepEqual(read().mine, [ { ...song(form('maj7')), at: 999 } ]);
  change(b, form('maj7')); openSong(b); change(b, form('maj', 7));
  assert.deepEqual(read().mine.map(x => x.form), [form('maj', 7)]);
  a.heard(); openSong(a); change(a, form('maj', 10));
  assert.deepEqual(read().mine.map(x => x.form), [form('maj', 10)]);
});
test('J1 · a failed save can retry even after the other window edits', async () => {
  const { keep: K } = await engines, { a, b, box, open } = windows(K);
  openSong(a); openSong(b); box.full = true;
  assert.equal(change(b, form('maj', 7)), false);
  box.full = false; change(a, form('maj7')); b.heard();
  assert.equal(b.keep({ count: true }), true);
  both(open().store, form('maj7'), form('maj', 7));
});
test('J1 · a draft conflict preserves the displaced edit under Yours', async () => {
  const { keep: K } = await engines, { a, b, open } = windows(K, {});
  for (const w of [a, b]) w.keep({ song: 'pr:fixture' });
  const edit = (w, f) => w.keep({ drafts: { 'pr:fixture': { form: f, at: 1 } } });
  edit(a, form('maj7')); b.heard(); edit(b, form('maj', 7));
  const { drafts, mine } = open().store;
  assert.deepEqual(drafts['pr:fixture'].form, form('maj', 7));
  assert.deepEqual(mine[0].form, form('maj7'));
});
test('J2 · older restore, repeated restore, unreadable entries and matching timestamps', async () => {
  const { keep: K } = await engines, { a, open } = windows(K);
  const data = { mine: [song(form('maj7')), song(form('maj7')), {}, song(form(), 'y')] };
  const before = structuredClone(data);
  for (const [added, skipped] of [[2, 1], [0, 3]]) {
    const r = K.bring(a.store, data);
    assert.deepEqual([r.added, r.skipped, r.bad], [added, skipped, 1]);
    a.keep(r.part);
    const saved = open().store;
    assert.deepEqual(saved.mine.find(x => x.id === 'x'), song(form()));
    assert.equal(saved.mine.length, 3);
    both({ mine: saved.mine.filter(x => x.id !== 'y') }, form('maj7'), form());
    assert.deepEqual(data, before);
  }
  assert.deepEqual(K.bring({}, { mine: before.mine.slice(0, 1) }).part.mine, [song(form('maj7'))]);
});
test('J2 · restoring an older draft leaves both forms and counts each once', async () => {
  const { keep: K } = await engines, store = { drafts: { one: { form: form() } } };
  const copy = { drafts: { one: { form: form('maj7') }, two: {} }, pins: [], favs: ['p', 'p'] };
  const r = K.bring(store, copy);
  assert.deepEqual([r.added, r.skipped, r.bad], [2, 1, 1]);
  assert.deepEqual(r.part.mine[0].form, form('maj7'));
  assert.deepEqual(store.drafts.one.form, form());
  assert.equal(K.bring({ ...store, ...r.part }, copy).added, 0);
});
test('J4 · a hold needs a previous chord, a comma needs two neighbours', async () => {
  const { write: W } = await engines;
  for (const text of ['% Am - F', '- Am', 'C,,G', ',C', 'C,', 'C, G', ',', 'G|,|A']) {
    const r = W.typed(text, 'G');
    assert(r.bad.length, text);
    if (text.includes(',')) {
      const hole = text.split(/[ |]+/).find(x => x.includes(','));
      assert(r.bad.some(w => w.includes(hole) && w.includes('comma')), text);
      if (text === 'C,,G') assert.deepEqual(r.sections, []);
    }
    if (/^[-%]/.test(text)) assert.deepEqual(r.sections[0].chords[0], [{ root: 2, q: 'min' }]);
  }
  const r = W.typed('A: Am -\nB: %,C G,D,F#,Em', 'G');
  assert.deepEqual(r.bad, []);
  assert.deepEqual(r.sections[1].chords[0], [{ root: 2, q: 'min' }, { root: 5, q: 'maj' }]);
  assert.equal(W.typed('G,D,F#,Em,C', 'G').bad.length, 1);
});
test('Hear the first different bar, including split chords, local key, holds and a shorter take', async () => {
  const { write: W } = await engines;
  const a = form(), b = form();
  a.sections[1].key = b.sections[1].key = { tonic: 'D', mode: 'major' };
  a.sections[1].chords[1].push({ root: 7, q: '7', bass: 11 });
  b.sections[1].chords[1].push({ root: 7, q: '7', bass: 2 });
  const snapshot = JSON.stringify([a, b]);
  const diff = W.firstDifference(a, b);
  assert.equal(diff.bar, 4);
  assert.deepEqual(diff.takes.map(t => t.chords), ['G A7/C#', 'G A7/E']);
  for (const [i, src] of [a, b].entries()) {
    const { form: cut } = diff.takes[i];
    assert.equal(cut.sections.length, 1);
    assert.equal(cut.sections[0].bars, 1);
    assert.deepEqual(cut.sections[0].chords, [src.sections[1].chords[1]]);
    assert.equal(cut.key.tonic, 'D');
    assert.deepEqual(cut.band, src.band);
  }
  assert.equal(JSON.stringify([a, b]), snapshot);
  const held = form(); held.sections[1].chords[1] = null;
  assert.equal(W.firstDifference(held, form('maj', 7)).takes[0].chords, 'Em');
  const short = form(); short.sections[1].bars = 1;
  assert.deepEqual(W.firstDifference(short, form()).takes[0], null);
  assert.equal(W.firstDifference(a, { ...a, title: 'Changed title only' }), null);
  assert.equal(W.firstDifference(form(), { ...form(), tempo: 100 }).bar, 1);
});
test('J1 · two writes that both read the very same storage value', async () => {
  const { keep: K } = await engines;
  let data = JSON.stringify({ mine: [song(form())] }), overlap;
  const box = { getItem: () => data, setItem(k, value) { const send = overlap; overlap = null; send?.(); data = value; } };
  const a = K.shelf(box, 'scratch'), b = K.shelf(box, 'scratch');
  openSong(a); openSong(b);
  overlap = () => change(b, form('maj', 7));
  change(a, form('maj7'));
  b.heard(); a.heard();
  both(JSON.parse(data), form('maj7'), form('maj', 7));
  openSong(b); change(b, form('maj', 10)); a.heard();
  both(JSON.parse(data), form('maj', 10), form('maj', 7));
});
test('J1 · saving another song cannot silently rebase the live editor', async () => {
  const { keep: K } = await engines, { a, b, read } = windows(K);
  openSong(a); openSong(b);
  change(a, form('maj7'));
  b.keep({ mine: [...b.store.mine, song(form(), 'y')] });
  change(b, form('maj', 7));
  both({ mine: read().mine.filter(x => x.id !== 'y') }, form('maj7'), form('maj', 7));
});
test('J1 · the snapshot seen by a direct shelf client survives heard()', async () => {
  const { keep: K } = await engines, { a, b, read } = windows(K);
  change(a, form('maj7')); b.heard();
  change(b, form('maj', 7));
  both(read(), form('maj7'), form('maj', 7));
});
test('J1 · old save opens and an unrelated preference round-trips each field', async () => {
  const { keep: K } = await engines, original = form();
  original.privateExtension = { unfamiliar: [false, 7, 'synthetic'] };
  original.sections[1].key = { tonic: 'A', mode: 'minor' };
  const seed = { mine: [song(original)], drafts: { scratch: { form: original, at: 50 } }, desk: { volume: .6 } };
  const { a, open } = windows(K, seed);
  openSong(a); a.keep({ desk: { volume: 0 } });
  assert.equal(JSON.stringify(open().store.mine), JSON.stringify(seed.mine));
  assert.equal(JSON.stringify(open().store.drafts), JSON.stringify(seed.drafts));
  const fresh = windows(K, {});
  fresh.a.keep(K.bring({}, seed).part);
  assert.equal(JSON.stringify(fresh.open().store.mine), JSON.stringify(seed.mine));
});
test('J2 · an unreadable collection contributes to the warning', async () => {
  const { keep: K } = await engines;
  const report = K.bring({}, { mine: {}, drafts: [], pins: [null] });
  assert.deepEqual([report.added, report.skipped, report.bad], [0, 0, 3]);
});
test('J1 · reaching the same edit twice does not fork the next local change', async () => {
  const { keep: K } = await engines, { a, b, read } = windows(K);
  openSong(a); openSong(b);
  change(a, form('maj7')); change(b, form('maj7'));
  change(b, form('maj', 10));
  assert.deepEqual(read().mine.map(x => x.form), [form('maj', 10)]);
});
test('J1 · a damaged neighbour cannot prevent opening an older save', async () => {
  const { keep: K } = await engines;
  const { a, read } = windows(K, { mine: [null, song(form())] });
  openSong(a);
  assert.deepEqual(read().mine[1], song(form()));
});
