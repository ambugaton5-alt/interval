import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { runInNewContext } from 'node:vm';

const app = { IL: {} };
app.window = app;
for (const src of ['page/blocks/05-iv-instruments.js', 'lenses/engine/theory.js', 'lenses/engine/fingering.js']) {
  runInNewContext(readFileSync(new URL('../src/' + src, import.meta.url), 'utf8'), app);
}
const { T, F } = app.IL;
const context = (mode = 'major', tuning = 'standard', capo = 0, tonic = 'C') => {
  const i = app.IntervalInstruments.current({ tuning, capo });
  assert.equal(i.tuning.id, tuning);
  const tun = T.tuningFromApp({ ...i, tuning: i.midi, openSpellings: i.tuning.notes.map(n => T.parseNote(n).sp) });
  return { key: T.makeKey(T.parseNote(tonic).sp, mode), tun, i };
};

test('only intact major and minor pentatonics can carry two mode colours', () => {
  for (const root of 'C Db D Eb E F F# G Ab A Bb B'.split(' ')) {
    const modes = { major: [5, 11], lydian: [6, 11], mixolydian: [5, 10], dorian: [2, 9], minor: [2, 8], phrygian: [1, 8] };
    for (const [mode, extra] of Object.entries(modes)) {
      const m = context(mode, 'standard', 0, root), g = F.rectStack(m);
      assert.equal(g.twoColours, true);
      assert.deepEqual(Array.from(g.colourNotes, d => d.step), extra);
      assert.ok(g.pentaPcs.every(p => m.key.has(p)));
    }
  }
  for (const mode of ['locrian', 'harmonicMinor', 'melodicMinor', 'phrygianDominant']) {
    const g = F.rectStack(context(mode));
    assert.equal(g.twoColours, false);
    assert.equal(g.rectangles.length + g.stacks.length, 0);
    if (mode === 'locrian') {
      assert.deepEqual(Array.from(g.missing), [7]);
      assert.deepEqual(Array.from(g.colourNotes, d => d.pc), [1, 6, 8]);
    }
  }
});

test('all endpoints are playable, stay in the crop and rise a perfect fourth per physical row', () => {
  for (const tuning of ['standard', 'allFourths', 'ukuleleHighG', 'ukuleleLowG', 'bassStandard', 'bass6', 'dropD', 'banjoOpenG']) {
    for (const capo of [0, 3]) {
      const m = context('majorPentatonic', tuning, capo), i = m.i;
      const g = F.rectStack(m, { from: 1, to: 15 });
      assert.ok(g.rectangles.length);
      if (tuning === 'bassStandard') assert.ok(g.stacks.length);
      for (const [groups, rows, span] of [[g.rectangles, 2, 3], [g.stacks, 3, 2]]) {
        for (const { strings, points } of groups) {
          assert.equal(strings.length, rows);
          assert.equal(points.length, rows * 2);
          const first = [];
          for (const s of strings) {
            const fs = points.filter(p => p.s === s).map(p => p.f).sort((a, b) => a - b);
            assert.equal(fs.length, 2);
            assert.equal(fs[1] - fs[0], span);
            for (const f of fs) {
              assert.ok(f >= 1 && f <= 15 && i.playable(s, f));
              assert.ok([0, 2, 4, 7, 9].includes(i.pitch(s, f) % 12));
            }
            first.push(i.pitch(s, fs[0]));
          }
          for (let k = 1; k < rows; k++) assert.equal(first[k] - first[k - 1], 5);
        }
      }
    }
  }
});

test('tuning comparisons honour every seam and never move a playable cell', () => {
  const m = context();
  assert.deepEqual(Array.from(F.warpOffsets(m.tun)), [0,0,0,0,1,1]);
  assert.deepEqual(Array.from(F.warpOffsets(context('major','ukuleleHighG').tun)), [0,0,1,1]);
  assert.deepEqual(Array.from(F.warpOffsets(context('major','allFourths').tun)), [0,0,0,0,0,0]);
  assert.deepEqual(Array.from(F.warpOffsets({ n: 5, open: [40,44,49,53,58] })), [0,1,1,2,2]);
  const a = F.rectStack(m), b = F.rectStack(m, {unwarp:true});
  for (const type of ['rectangles','stacks']) {
    assert.deepEqual(a[type].map(g => g.cells), b[type].map(g => g.cells));
    for (const { points } of b[type]) assert.equal(new Set(points.map(p => p.f)).size, 2);
  }
});

test('3NPS printed key and both causes of a shift come from intervals', () => {
  const m = context('major', 'standard', 0, 'G');
  const g = F.chunks3nps(m, F.nps(m, 0));
  assert.equal(g.strings.map(x => x.chunk).join(''), 'XXYYZZ');
  const chunks = rows => F.chunks3nps(m, { notes: rows.flatMap(([s, ...frets]) => frets.map(f => ({ s, f, midi: m.i.pitch(s, f) }))) });
  const both = chunks([[3,5,7,9],[4,7,8,10]]);
  assert.equal(both.tags.length, 2);
  assert.ok(both.tags.every(t => t.shift === 2));
  for (const rows of [[[1,5,7,9],[2,5,6,8]], [[1,5,7,9],[2,5,7,8]], [[0,7,9,11],[2,3,5,6]]]) {
    assert.equal(chunks(rows).tags.length, 0);
  }
});
