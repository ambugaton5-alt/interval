import assert from 'node:assert/strict';
import { createPlayer } from './listen.js';

let paint, now = 5, release;
globalThis.requestAnimationFrame = f => { paint = f; return 1; };
globalThis.cancelAnimationFrame = () => { paint = null; };
const frames = [], attacks = [];
const sound = {
  open() {}, use() {}, ready() {}, silence() {}, levels() {},
  clock: () => ({ currentTime: 5 }), heard: () => now,
  play(key, s, f, midi, t, _velocity, d) { attacks.push({ key, s, f, midi, t, d }); }
};
const player = createPlayer(t => frames.push(t), sound);

// Unsorted notes with two attacks sharing a string, and a chord on the beat.
const plate = { play: [
  { string: 1, fret: 3, midi: 67, t: .5, d: .25 },
  { string: 6, fret: 3, midi: 43, t: 0, d: .5 },
  { string: 1, fret: 0, midi: 64, t: 0, d: .5 }
] };
await assert.rejects(() => player.play({ play: [{ ...plate.play[0], midi: 68 }] }), RangeError);
await player.play(plate);
const expected = [
  { key: 3, s: 0, f: 3, midi: 43, t: 5.08, d: .5 },
  { key: 160, s: 5, f: 0, midi: 64, t: 5.08, d: .5 },
  { key: 163, s: 5, f: 3, midi: 67, t: 5.58, d: .25 }
];
const check = calls => assert.deepEqual(calls, expected);
for (const field of Object.keys(expected[0])) {
  const bad = structuredClone(attacks);
  ++bad[1][field];
  assert.throws(() => check(bad), assert.AssertionError);
}
check(attacks);

now = 5.33;
paint();
now = 5.83;
paint();
const checkFrames = times => assert.deepEqual(times, [.25, null]);
assert.throws(() => checkFrames([.33, null]), assert.AssertionError);
checkFrames(frames);

// A late sample cannot wake a stopped passage.
sound.ready = () => new Promise(resolve => { release = resolve; });
const pending = player.play(plate);
player.stop();
release();
await pending;
assert.throws(() => check([...attacks, attacks[0]]), assert.AssertionError);
check(attacks);
console.log('Audition · 9 planted errors caught · pitches, places, timing and Stop passed');
