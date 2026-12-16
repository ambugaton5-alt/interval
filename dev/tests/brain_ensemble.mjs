import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { session } from '../tools/sound_audit.mjs';

const Brain = createRequire(import.meta.url)('../../music-brain.js');
const { band, tracks } = await session();
const { arrange } = band.mods.arranger;

function changes() {
  const song = band.buildTrackV2Song(tracks[0]);
  Object.assign(song, {
    style: 'pop', seed: 21, tempo: 107, key: { tonic: 'C', mode: 'major' },
    sections: [{ name: 'A', bars: 4, energy: 3, chords: [
      [{ root: 2, q: 'm9' }], [{ root: 7, q: '13' }], [{ root: 0, q: 'maj9' }], [{ root: 9, q: '7b9' }]
    ] }]
  });
  song.band.keys = { ...song.band.keys, on: true, voice: 'piano', part: 'block' };
  song.band.bass.on = true;
  return song;
}

test('Piano shells keep defining notes of every Jam quality in every key', () => {
  for (const [q, { iv }] of Object.entries(band.mods.theory.QUALITIES)) {
    for (let root = 0; root < 12; root++) {
      const tones = Array.from(iv, n => (n + root) % 12);
      const important = iv.length <= 3 ? tones : [tones[1], tones[3], iv[2] !== 7 ? tones[2] : tones[4]];
      for (const count of [3, 4]) {
        const [notes] = Brain.solveKeysVoicings([tones], { ensemble: true, parts: [{ count, rootPlayed: true }] });
        const pcs = new Set(notes.map(n => n % 12));
        assert.equal(pcs.size, Math.min(iv.length, count));
        assert.ok(notes.every((n, i) => n >= 52 && n <= 79 && (!i || n > notes[i - 1]) && tones.includes(n % 12)));
        assert.ok(notes.at(-1) - notes[0] <= 15);
        for (const n of important) if (n != null) assert.ok(pcs.has(n), q + ' in key ' + root);
        if (count === 4 && tones.length === 6) assert.ok(pcs.has(tones[5]));
      }
    }
  }
});

test('Written soprano survives real keyboard emission over ii–V–I and the altered turnaround', () => {
  const song = changes(), topNotes = [76, 76, 74, 70];
  const plan = arrange(song, { ensemble: { topNotes } });
  for (const [i, mark] of plan.marks.entries()) {
    const right = plan.events.filter(e => e.inst === 'keys' && e.k === 'on' && e.n >= 52
      && e.t >= mark.t - .04 && e.t < mark.t + .10).map(e => e.n).sort((a, b) => a - b);
    assert.deepEqual(right, plan.brain.ensemble.keys[i]);
    assert.equal(right.at(-1), topNotes[i]);
    assert.equal(right.length, 3);
  }
  assert.throws(() => arrange(song, { ensemble: { topNotes: [75] } }), /Written top note/);
  assert.throws(() => arrange(song, { ensemble: { topNotes: [88] } }), /register/);
  assert.equal(plan.hash, arrange(song, { ensemble: { topNotes } }).hash);
});

test('Bass minimises complete travel including the cost of returning to the actual first pitch', () => {
  const pitches = Array.from({ length: 20 }, (_, i) => i + 28);
  const move = d => d + Math.max(0, d - 5) * .45 + Math.max(0, d - 7) * 2;
  let changed = false;
  for (const roots of [[9, 2, 7, 0], [7, 0, 5, 10, 3], [11, 4, 10, 2], [4, 7, 10, 1, 8], [5, 3, 0, 7]]) {
    const paths = roots.reduce((list, pc) => list.flatMap(a =>
      pitches.filter(p => p % 12 === pc).map(p => a.concat(p))), [[]]);
    let previous;
    for (const loop of [false, true]) {
      const cost = v => v.reduce((s, n, i) => s + .16 * Math.abs(n - 36)
        + (i || loop ? move(Math.abs(n - v.at(i - 1))) : 0), 0);
      const bass = Brain.solveBassLine(roots, { ensemble: true, loop });
      const notes = bass.map(b => b.midi);
      assert.deepEqual(notes.map(n => n % 12), roots);
      assert.ok(Math.abs(cost(notes) - Math.min(...paths.map(cost))) < 1e-9);
      if (!loop) assert.equal(bass.at(-1).approach, null);
      if (loop && previous.join() !== notes.join()) changed = true;
      previous = notes;
    }
  }
  assert.ok(changed, 'at least one seam should change the best path');
});

test('No invented walk through a silent bar or past the end of a slash chord', () => {
  const out = Brain.solveBassLine([0, 7, 0, { root: 2, bass: 5 }],
    { ensemble: true, loop: false, rests: [false, true, false, false] });
  assert.deepEqual(out.map(v => v.approach), [null, null, 40, null]);
  assert.equal(out[3].midi % 12, 5);
});

test('A split bar occupies one bar of phrase time. A section change and a wrap are distinct from written stops', () => {
  const song = changes();
  const [a] = song.sections;
  a.chords[0].push({ root: 7, q: '7', phraseEnd: true });
  song.sections = [{ ...a, bars: 2, chords: a.chords.slice(0, 2), energy: 1 },
    { ...a, bars: 2, chords: a.chords.slice(2), energy: 5, name: 'B' }];
  const plan = ending => arrange(song, { ensemble: true, ending }).brain.ensemble.form;
  const rows = plan(false);
  assert.deepEqual(Array.from(rows, x => x.phase), [.25, .75, .5, .25, .75]);
  assert.deepEqual(Array.from(rows, x => x.boundary), [null, 'written', 'section', null, 'wrap']);
  assert.deepEqual(Array.from(rows, x => x.energy), [1, 1, 1, 5, 5]);
  assert.equal(plan(true).at(-1).boundary, 'end');
  assert.equal(rows[3].arrival, false);
  assert.equal(arrange(song, { ensemble: { form: false } }).brain.ensemble.form, null);
});
