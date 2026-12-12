import assert from 'node:assert/strict';
import test from 'node:test';
import vm from 'node:vm';
import { readFileSync } from 'node:fs';

const read = path => readFileSync(new URL('../../' + path, import.meta.url), 'utf8');
const path = 'dev/src/page/band/';
const window = { URL, Blob, performance, addEventListener() {}, setTimeout() {}, clearTimeout() {} };
window.window = window;
vm.runInNewContext(read('music-brain.js'), window);
vm.runInNewContext(read(path + 'ORDER.txt').trim().split(/\r?\n/).map(file => read(path + file)).join('\n'), window);
const band = window.IntervalBand;
const { arrange } = band.mods.arranger;
const tracks = JSON.parse(read('tracks-v2.json')).tracks;

test('split chords, guide tones and explanations follow every catalogue mark', t => {
  let marks = 0, bars = 0;
  for (const track of tracks) {
    const song = band.buildTrackV2Song(track);
    const arr = arrange(song);
    const brain = band.brainTelemetry();
    assert.equal(brain.analysis.length, arr.marks.length, track.title);
    assert.equal(brain.guides.length, arr.marks.length);
    marks += arr.marks.length;
    bars += arr.bars;
    for (const [i, mark] of arr.marks.entries()) {
      const chord = brain.analysis[i];
      assert.equal(chord.root, mark.chord.root);
      assert.equal(chord.quality, mark.chord.q);
      assert.equal(chord.bar, mark.bar);
      const pcs = band.mods.theory.chordPcs(mark.chord, song.key);
      assert.ok(brain.guides[i].guidePcs.every(pc => pcs.includes(pc)), mark.name);
      const explanation = band.explainBar(mark.bar, mark.seg);
      assert.equal(explanation.func, chord.func);
      assert.equal(explanation.bar, mark.bar);
    }
  }
  assert.ok(marks > bars);
  t.diagnostic(`${tracks.length} tracks · ${marks} chord marks in ${bars} bars`);
});

test('finite endings, repeating vamps and a borrowed iv have distinct evidence', () => {
  const song = band.buildTrackV2Song(tracks[0]);
  const I = { root: 0, q: 'maj' }, IV = { root: 5, q: 'maj' }, V = { root: 7, q: 'maj' };
  const iv = { root: 5, q: 'min' }, vi = { root: 9, q: 'min' };
  song.key = { tonic: 'C', mode: 'major' };
  song.sections = [{ name: 'Verse', bars: 4, chords: [[I], [V], [vi], [IV]], energy: 3 }];
  assert.equal(arrange(song).brain.analysis[1].cadence, 'none');
  song.sections[0].chords = [[I], [IV], [V], [vi]];
  assert.equal(arrange(song, { ending: true }).brain.analysis[2].cadence, 'deceptive');
  song.sections[0].chords = [[I], [IV, iv], [I], [V]];
  const finite = arrange(song, { ending: true }).brain;
  assert.equal(finite.analysis[0].func, 'T');
  assert.equal(finite.analysis.at(-1).cadence, 'half');
  assert.equal(finite.guides.at(-1).resolutions.length, 0);
  assert.equal(finite.analysis[2].label, 'borrowed iv');
  assert.equal(finite.guides[1].guidePcs[0], 9);
  assert.equal(finite.guides[2].guidePcs[0], 8);
  assert.equal(band.explainBar(1, 1).func, 'Modal');
  const cycle = arrange(song).brain.analysis;
  assert.equal(cycle.at(-1).cadence, 'turnaround');
  assert.equal(cycle[2].cadence, 'none');
  assert.doesNotMatch(band.explainBar(3, 0).summary, /turnaround cadence/);
  song.sections[0].chords = [[I], [V, { ...I, phraseEnd: true }], [IV], [V]];
  assert.equal(arrange(song).brain.analysis[1].cadence, 'authentic');
  song.sections[0].chords = [[I], [{ ...V, phraseEnd: true }, I], [IV], [V]];
  assert.equal(arrange(song).brain.analysis[1].cadence, 'half');
});
