// The foreground is a reading of the score. No recording or book is needed.
import test from 'node:test';
import assert from 'node:assert/strict';
import { T } from '../src/ensemble/theory.mjs';
import { Song } from '../src/ensemble/song.mjs';
import { Session } from '../src/ensemble/session.mjs';
import { perform, Performer } from '../src/ensemble/feel.mjs';
import { readLine } from '../src/ensemble/line/play.mjs';
import { tasteOf } from '../src/ensemble/choices.mjs';

const options = { loop: true, seconds: 24, tune: false, stay: true, ending: false, style: 'bossa',
  key: 'D dorian', text: '| Dm7 | G7 |', bpm: 116, seed: 4 };
const hit = (beat, m, more = {}) => ({ t: beat * T, d: 2 * T, m, v: .5, ...more });
function score() {
  const x = new Song({ ...options, taste: { line: true } }).score();
  // One finger moves, the other two stay. The guitar doubles that finger.
  x.tracks = { drums: [], keys: [hit(2, 60), hit(4, 53), hit(4, 59), hit(4, 62)], gtr: [hit(4, 59)] };
  return x;
}

test('C leads to the B inside G7. The piano and guitar have it together', () => {
  const x = score(), read = readLine(x, x.tl.bars[0]);
  assert.deepEqual(read.path.map(n => n.m), [60, 59]);
  assert.equal(read.peak.m, 59);
  const before = structuredClone(x.tracks);
  const old = perform({ ...x, taste: {} }), now = perform(x);
  assert.deepEqual(before, x.tracks);
  for (const [i, q] of now.entries()) {
    const { v, d, ...other } = old[i];
    assert.deepEqual({ ...q, v, d }, old[i]);
    if (q.t === 4 * T) {
      if (q.m === 59) assert.ok(q.v > v && q.d === d);
      else assert.ok(q.v < v && q.d < d);
    }
  }
  const heard = ({ id, ...e }) => e; // a seek starts numbering at one
  assert.deepEqual(perform(x, { from: 4 * T }).map(heard), now.filter(q => q.t >= 4 * T).map(heard));
});

test('the colour must belong to the chord, even if someone plays it earlier', () => {
  const x = score();
  x.tracks = { keys: [hit(1, 59), hit(4, 59)] };
  const p = readLine(x, x.tl.bars[1]);
  assert.equal(p.peak.t, 4 * T);
  assert.ok(p.path.every(n => !n.colour || n.t >= 4 * T));
});

test('an early grip follows the next chord except at the very end of the loop', () => {
  const x = score(), { tl } = x;
  for (const t of [4 * T - T / 4, tl.len - T / 4]) {
    x.tracks = { gtr: [hit(t / T, 59, { push: true })] };
    const { peak } = readLine(x, tl.barAt(t));
    if (t < 4 * T) {
      assert.equal(peak.chord, tl.next(t));
      assert.ok(peak.colour);
    } else {
      assert.ok(tl.next(t).wrap);
      assert.equal(peak.chord, tl.at(t));
    }
  }
});

test('a solo wins the space, bends keep their destination, a double is not a second solo', () => {
  const x = score(), bend = hit(4, 71, { role: 'solo', fret: 69, bend: [[0, 0], [90, 200]] });
  x.tracks.lead = [bend, hit(4, 59, { role: 'solo', under: true })];
  assert.deepEqual(readLine(x, x.tl.bars[0]).path.map(n => n.m), [71]);
  const lead = perform(x).find(e => e.ch === 'lead' && e.m === 69);
  assert.deepEqual(lead.bend, bend.bend);
  const p = new Performer(x), reply = { notes: [bend, hit(4, 59, { under: true })] };
  assert.ok(p.note('lead', bend, { reply }).v > new Performer({ ...x, taste: {} }).note('lead', bend).v);
});

test('only a confirmed player pitch takes the foreground and release gives it back', () => {
  const x = score(), s = new Session({ given: x, mode: 'short', partner: false });
  const stroke = () => s.event(x.tracks.gtr[0], 'gtr', 'gtr');
  const first = stroke();
  s.listen({ k: 'attack', id: 1, t: T, v: .8 });
  s.listen({ k: 'pitch', id: 1, t: T, m: 59, c: .4 });
  assert.equal(stroke().v, first.v);
  s.listen({ k: 'pitch', id: 1, t: T, m: 59, c: .95 });
  const quiet = stroke();
  assert.ok(quiet.v < first.v && quiet.d < first.d);
  assert.equal(quiet.f, first.f);
  s.listen({ k: 'release', id: 1, t: T * 2 });
  assert.equal(stroke().v, first.v);
});

test('off by default. Exact play and paired lessons bypass the choice', () => {
  assert.equal(tasteOf().line, false);
  const x = score(), off = { ...x, taste: { line: false } };
  assert.deepEqual(perform(x, { exact: true }), perform(off, { exact: true }));
  assert.deepEqual(perform({ ...x, pair: {} }), perform(off));
  assert.deepEqual(new Song(options).events(), new Song({ ...options, taste: off.taste }).events());
});

test('a longer queue is for backing only, even when listening starts during a song', () => {
  const x = score();
  const a = new Session({ given: { ...x, taste: {} }, mode: 'off', backingHorizon: .35 });
  const b = new Session({ given: x, mode: 'off', backingHorizon: .35 });
  assert.ok(b.hz > a.hz);
  b.mode = 'short';
  assert.equal(b.hz, a.hz);
});
