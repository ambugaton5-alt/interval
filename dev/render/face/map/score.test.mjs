// node dev/render/face/map/score.test.mjs
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import engines from '../tools/engines.cjs';

const read = file => readFileSync(new URL('../../../../' + file, import.meta.url), 'utf8');
const cards = JSON.parse(read('terms.json')).t;
// Run the old Library's reader unchanged, including its family override and bass rule.
const source = read('dev/src/terms/terms.js');
const between = (a, b) => source.slice(source.indexOf(a), source.indexOf(b));
const library = runInNewContext(`(t, fam) => {
  ${between('const LET =', 'let playGen')}
  ${between('const spec = (t.H', 'const gen = ++playGen')}
  return ev
}`);
const { kit, model } = await engines.load('model');
const { score, player } = await import('./score.js');
const check = (card, family, events) => assert.deepEqual(events, structuredClone(library(card, family) || []));
let words = 0, sounded = 0, events = 0, faults = 0;
for (const inst of kit.INSTRUMENTS) {
  const { family } = model.instrument(model.clean({ inst }));
  for (const card of Object.values(cards)) {
    const line = score(card, family);
    check(card, family, line);
    words++;
    if (!line.length) continue;
    sounded++;
    events += line.length;
    // Alter one component at a time, including doubled notes, rests and simultaneous hits.
    for (const field of ['notes', 'drums', 't', 'd']) {
      const bad = structuredClone(line);
      const hit = bad.find(e => !Array.isArray(e[field]) || e[field].length);
      if (!hit) continue;
      if (field === 'notes') hit.notes[0]++;
      else if (field === 'drums') hit.drums.pop();
      else hit[field] += .01;
      assert.throws(() => check(card, family, bad), assert.AssertionError);
      faults++;
    }
  }
}
console.log('Cards × instruments', words, 'with sound', sounded, 'events', events, 'planted faults caught', faults);

// Simulate a slow recording, a second press and a late voice. Nothing from
// the abandoned card can start, even if its sample arrives after Stop.
const pending = [], started = [], stopped = [], states = [];
let opened = 0, wakes = 0;
const P = {
  open_: () => opened++, playing: () => states.push(voice.busy),
  board: () => ({ wake: () => wakes++ }),
  instrument: () => model.instrument(model.clean({ inst: 'ukulele' }))
};
const audio = {
  ready: () => new Promise(resolve => pending.push(resolve)),
  context: () => ({ currentTime: 10 }), heard: () => 10,
  play: async (key, s, f, midi, t) => {
    const note = { key, s, f, midi, t };
    started.push(note);
    return note;
  },
  stop: note => stopped.push(note)
};
const voice = player(P, audio);
await voice.play([]);
assert.equal(opened, 0);
const first = voice.play(score(cards.octave, 'ukulele'));
const second = voice.play(score(cards['open-chord'], 'ukulele'));
assert.ok(voice.busy);
pending.shift()();
await first;
assert.equal(started.length, 0);
pending.shift()();
await second;
assert.deepEqual(started.map(n => n.midi), [43, 47, 50, 55, 59, 67]);
assert.equal(new Set(started.map(n => n.s)).size, started.length, 'a second note would cut the first one short');
assert.ok(started.every(n => n.key === kit.keyOf(15, 0)));
assert.ok(wakes);
voice.stop();
assert.equal(voice.busy, false);
assert.deepEqual(stopped, started);
assert.equal(states[0], true);
assert.equal(states.at(-1), false);
const last = voice.play(score(cards.pitch, 'ukulele'));
voice.stop();
pending.shift()();
await last;
assert.equal(started.length, 6);
assert.equal(voice.busy, false);
console.log('Replacement and stop during loading, six simultaneous voices on four strings, centre light and stop after scheduling passed');
