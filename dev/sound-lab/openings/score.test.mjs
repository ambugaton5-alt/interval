import assert from 'node:assert/strict';
import {test} from 'node:test';
import {readFileSync} from 'node:fs';
import {session} from '../../tools/sound_audit.mjs';
import {arrangeOpening, openings, scores, sha} from '../session.mjs';
import {frameClock, routes, schedule, selections} from './score.mjs';

const fixtures = JSON.parse(readFileSync(new URL('fixtures.json', import.meta.url)));
const portable = await openings();

test('the four original openings keep exact raw events and sampler inputs', async () => {
  const originals = await scores();
  assert.equal(originals.length, 4);
  const actual = originals.map(({sourceHash, ...legacy}) => {
    assert.match(sourceHash, /^[a-f0-9]{64}$/);
    return {id: legacy.id, count: legacy.events.length, frames: legacy.frames,
      chords: legacy.marks.map(m => m.name), eventHash: sha(JSON.stringify(legacy.events)),
      legacyHash: sha(JSON.stringify(legacy))};
  });
  assert.deepEqual(actual, fixtures);
});

test('one event ID reaches audio, visual cues and JSON export at both clock rates', async () => {
  const other = await openings({rate: 44100});
  const all = new Set();
  for (const [i, score] of portable.entries()) {
    assert.equal(score.song, 'v2:' + fixtures[i].id);
    assert.equal(score.version, 1);
    assert.equal(score.section.index, 0);
    assert.equal(score.pass, 1);
    assert.deepEqual(score.tuning, [40, 45, 50, 55, 59, 64]);
    const view = routes(score);
    const rows = JSON.parse(JSON.stringify(view.export));
    const moved = schedule(rows, 44100);
    assert.deepEqual(moved, JSON.parse(JSON.stringify(other[i])));
    assert.equal(view.cues.length, score.events.length + score.marks.length);
    for (const row of view.cues) {
      assert.ok(!all.has(row.eventId));
      all.add(row.eventId);
      if (row.role) assert.ok(view.audio.includes(row));
      else assert.ok(score.marks.includes(row));
    }
    for (const [j, event] of view.audio.entries()) {
      assert.equal(event.eventId, moved.events[j].eventId);
      assert.equal(event.role, event.data.inst);
      assert.equal(event.frame, Math.round(event.data.t * 48000));
      assert.equal(moved.events[j].frame, Math.round(event.data.t * 44100));
    }
  }
});

test('overlapping same-pitch bass strikes release in order, each damp owns its string', () => {
  const [a,b,c,d] = portable[0].events.filter(e => e.data.n === 31 && e.data.t > 15.89);
  assert.deepEqual([a,b,c,d].map(e => e.data.k), ['on','on','off','off']);
  assert.notEqual(a.noteId, b.noteId);
  assert.equal(a.noteId, c.noteId);
  assert.equal(b.noteId, d.noteId);
  for (const score of portable) {
    const strings = new Map();
    for (const e of score.events) {
      if (e.role !== 'gtr') continue;
      if (e.data.k === 'pluck') strings.set(e.data.s, e.noteId);
      else {
        assert.equal(strings.get(e.data.s), e.noteId);
        strings.delete(e.data.s);
      }
    }
  }
});

test('a second pass has fresh IDs and exactly the same written gestures', async () => {
  const second = await openings({pass: 2});
  for (const [i, s] of second.entries()) {
    assert.equal(s.pass, 2);
    assert.ok(s.events.every((e,j) => e.eventId !== portable[i].events[j].eventId));
    assert.equal(sha(JSON.stringify(s.events.map(e => e.data))), fixtures[i].eventHash);
  }
});

test('6/8 counts two pulses per bar and tempo changes retain fractional frames', () => {
  const s = portable[3];
  assert.equal(s.beats, 16);
  assert.deepEqual(s.marks.map(m => m.beat), [0,2,4,6,8,10,12,14]);
  const tempo = [{beat: 0, bpm: 111}, {beat: 7.25, bpm: 73}, {beat: 11, bpm: 113}];
  const moved = schedule(s, 44100, tempo);
  const expected = beat => Math.round(44100 * 60 * (
    Math.min(beat, 7.25) / 111 + Math.min(3.75, Math.max(0, beat-7.25)) / 73 +
    Math.max(0, beat-11) / 113));
  for (const row of routes(moved).cues) assert.equal(row.frame, expected(row.beat));
  assert.equal(moved.frames, expected(16));
  assert.equal(s.frames, 720000);
  assert.throws(() => frameClock([...tempo, tempo[2]], 48000), RangeError);
  assert.throws(() => schedule({...s, version: 2}, 48000), /version/);
});

test('reject a third chord before scheduling raw, imported or portable charts', async () => {
  const app = await session();
  const track = structuredClone(app.tracks.find(t => t.id === portable[0].song));
  const stub = { ...app.band, mods: {...app.band.mods, arranger: {
    arrange() { assert.fail('Called arranger for an unsupported chart'); }
  }}};
  const unsupported = {code: 'unsupported-bar'};
  const song = app.band.buildTrackV2Song(track);
  song.sections.at(-1).chords[0] = Array(3).fill({root: 0, q: 'maj'});
  track.sections[0].roman = 'I,ii,V ii7 iii7 IV I ii7 V7 I';
  const bad = {band: stub, tracks: [track]};
  assert.throws(() => arrangeOpening(bad, selections[0]), unsupported);
  stub.buildTrackV2Song = () => song;
  assert.throws(() => arrangeOpening(bad, selections[0]), unsupported);
  const copy = structuredClone(portable[0]);
  copy.section.chords[3] = song.sections.at(-1).chords[0];
  assert.throws(() => schedule(copy, 48000), unsupported);
});

test('the two halves of a split bar keep distinct marks and the next downbeat', async () => {
  const app = await session();
  const track = app.tracks.find(t => t.id === portable[0].song);
  track.sections[0].roman = 'I,ii7 ii7 iii7 IV I ii7 V7 I';
  const score = arrangeOpening(app, selections[0]);
  const [first, second, next] = score.marks;
  assert.deepEqual(score.marks.slice(0, 3).map(m => [m.name, m.beat]),
    [['C', 0], ['Dm7', 2], ['Dm7', 4]]);
  assert.notEqual(first.eventId, second.eventId);
  assert.equal(next.eventId, portable[0].marks[1].eventId);
  assert.equal(next.frame, portable[0].marks[1].frame);
});
