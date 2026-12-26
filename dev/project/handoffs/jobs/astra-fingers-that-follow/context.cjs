'use strict';
// FAULT=switch puts the familiar second finger back on the Em7 alternative.
const assert = require('node:assert/strict');
const engine = require('../../../../render/face/tools/engines.cjs');

engine.load('view-chords', 'grips/hand').then(({ kit, 'view-chords': face, 'grips/hand': hand }) => {
  const book = globalThis.IntervalChords, tun = kit.tuningFor('guitar', 'standard', 0);
  const chart = (symbol, t = tun) => {
    const b = face.bookOf(t, face.read(symbol)), g = b.fams.find(f => f.id === b.first.fam).grips[b.first.i];
    return hand.gripOf(g.notes, t, symbol);
  };
  const em = chart('Em'), seventh = chart('Em7'), defaults = JSON.stringify([em, seventh]);
  const row = g => g.notes.map(n => n.f).join(''), fingers = g => g.notes.map(n => n.finger).join('');
  assert.deepEqual([row(em), fingers(em), row(seventh), fingers(seventh)], ['022000', '012000', '020000', '020000']);
  const offer = face.forChange(tun, seventh, { prev: em });
  if (process.env.FAULT === 'switch') offer.notes.find(n => n.s === 1).finger = 2;
  assert.equal(fingers(offer), '010000', 'Em7 should keep finger 1 down');
  assert.deepEqual([offer.before, offer.after], [[1], []]);
  assert.deepEqual(offer.notes, seventh.notes.map(n => n.s === 1 ? { ...n, finger: 1 } : n));
  const reverse = face.forChange(tun, seventh, { next: em });
  assert.deepEqual([reverse.before, reverse.after], [[], [1]]);
  const both = face.forChange(tun, seventh, { prev: em, next: em });
  assert.deepEqual([both.before, both.after], [[1], [1]]);
  const other = face.forChange(tun, em, { prev: seventh });
  assert.deepEqual([other.before, other.after], [[2], []]);
  assert.equal(face.forChange(tun, seventh), null);
  assert.equal(face.forChange(tun, seventh, { prev: seventh, next: em }), null);
  assert.equal(face.forChange(tun, both, { prev: em }), null);
  assert.equal(JSON.stringify([em, seventh]), defaults);

  // A capo changes the absolute frets, while open strings still need no finger.
  const capo = kit.tuningFor('guitar', 'standard', 3);
  const shift = g => hand.gripOf(g.notes.map(n => ({ ...n, f: n.f + 3, midi: n.midi + 3, finger: n.finger || null })), capo);
  const up = face.forChange(capo, shift(seventh), { prev: shift(em) });
  assert.equal(row(up), '353333');
  assert.deepEqual([up.before, up.after], [[1], []]);
  assert.equal(up.notes.filter(n => n.f === 3 && n.finger).length, 0);

  // Use the chart's own definition of a stay as an independent check. Each
  // finger in a barre counts once, however many strings it holds.
  const grips = ['Em', 'Em7', 'E', 'E7', 'A', 'A7', 'Am', 'Am7', 'F', 'Fm', 'G', 'G7', 'C', 'C7', 'D', 'D7'].map(s => chart(s));
  const stays = (a, b) => hand.change(a, b).stays.map(m => m.k);
  let tests = 0, gains = 0;
  for (const g of grips) for (const prev of grips) for (const next of grips) {
    ++tests;
    const alt = face.forChange(tun, g, { prev, next });
    if (!alt) continue;
    ++gains;
    const h = hand.gripOf(alt.notes, tun), a = stays(prev, g), b = stays(g, next);
    assert.deepEqual([alt.before, alt.after], [stays(prev, h), stays(h, next)]);
    assert.ok(a.every(k => alt.before.includes(k)) && b.every(k => alt.after.includes(k)));
    assert.ok(alt.before.length + alt.after.length > a.length + b.length);
    assert.deepEqual(h.notes.map(({ finger, ...n }) => n), g.notes.map(({ finger, ...n }) => n));
  }
  assert.ok(gains);
  console.log('Em 022000 → Em7 020000 keeps finger 1. Reverse, both sides, capo and defaults passed.');
  console.log(tests, 'triples,', gains, 'offers with a gain.');

  // Recount the original book, including its short banjo strings.
  let total = 0, rejected = 0, tunings = 0;
  for (const inst of kit.INSTRUMENTS) for (const name of IntervalInstruments.current({ instrument: inst }).instrument.tunings) {
    const t = kit.tuningFor(inst, name, 0);
    ++tunings;
    for (const q of book.QUALS) for (let root = 0; root < 12; ++root) {
      const v = book.voicings(book.make(book.rootFor(root, q), q), t.raw);
      for (const g of v.fams.flatMap(f => f.rows.flatMap(r => r.grips))) {
        ++total;
        const frets = g.frets.map((f, s) => f === 0 ? kit.low(t, s) : f);
        if (face.fingersFor(t, frets, g.fingers)) continue;
        ++rejected;
        const notes = frets.flatMap((f, s) => f == null ? [] : [{ f, s, finger: g.fingers[s] }]);
        const prev = { notes: notes.filter(n => n.f > kit.low(t, n.s)).slice(0, 1).map(n => ({ ...n, finger: 1 })) };
        assert.equal(face.forChange(t, { notes }, { prev }), null);
      }
    }
  }
  assert.deepEqual([total, rejected], [253565, 6365]);
  console.log(tunings, 'tunings,', total, 'original grips,', rejected, 'still excluded.');
}).catch(e => { console.error(e); process.exitCode = 1; });
