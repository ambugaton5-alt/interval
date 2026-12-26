'use strict';
// node tools/writer-repairs.cjs
const test = require('node:test');
const assert = require('node:assert/strict');
const engines = require('./engines.cjs').load('write', 'view-chords', 'songs');

test('W2 · Section names survive Start from and a second submission', async () => {
  const { write } = await engines;
  for (const name of ['1st part', 'Étude', 'Outro | both', 'Call: "Answer"', '間奏', 'Part (2)', 'A: G C D']) {
    const form = { sections: [{ id: 'a', name: 'A', bars: 1, chords: [[{ root: 0, q: 'maj' }]] }] };
    const edited = write.nameSection(form, 0, name).sections[0].name;
    const heading = write.heading ? write.heading(edited) : edited;
    const r = write.typed(heading + ': G D/F#\nReply: Em,C', 'G');
    assert.deepEqual(r.bad, [], name);
    assert.deepEqual(r.sections.map(s => [s.name, s.bars]), [[name, 2], ['Reply', 1]]);
    assert.deepEqual(r.sections[0].chords[1], [{ root: 7, q: 'maj', bass: 11 }]);
  }
  assert.ok(write.typed('Call: G D Reply: Am', 'G').bad.length, 'A second heading needs a new line');
});

test('W3 · Raised fifths match the shelf on all twelve roots', async () => {
  const { write, songs, 'view-chords': book } = await engines;
  for (const root of ['C', 'Db', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B']) {
    const card = book.read(root + '7#5');
    const quality = card.tones.map(n => (n.pc + 12 - card.pc) % 12);
    assert.deepEqual(quality, [0, 4, 8, 10]);
    for (const suffix of ['7#5', '7♯5', 'aug7', '+7']) {
      const typed = write.word(root + suffix, 'C');
      assert.deepEqual(typed, { root: card.pc, q: 'aug7' }, root + suffix);
      const symbol = songs.chord(songs.numeral(typed), 'C').symbol;
      assert.equal(book.read(symbol).pc, card.pc);
      assert.equal(book.read(symbol).q.id, card.q.id);
    }
    assert.notEqual(write.word(root + '7b5', 'C')?.q, 'aug7', 'A lowered fifth must never become a raised fifth');
  }
});
