// Reperform only the keyboard line in 08B, preserving each written pitch
// and all the guitar contacts. Refuse to render against a changed score.
import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { book } from '../dialogue/books.mjs';
import { tune, contacts } from '../lines/guitar.mjs';
import { answer, stream } from '../lines/answer.mjs';
import { desk, dir } from '../lines/mix.mjs';
import { render } from '../connected/hand.mjs';
import { save } from '../dialogue/studio.mjs';
const { pianoLine } = createRequire(import.meta.url)('../../../music-brain.js');
const destination = 'dev/sound-lab/out/brain/';
for (const style of process.argv.slice(2)) {
  const chart = book(style);
  const { rate, tempo, frames } = chart;
  const original = JSON.parse(readFileSync(dir + style + '.json'));
  const melody = tune(chart);
  const keyboard = answer(chart, stream(melody));
  assert.deepEqual(JSON.parse(JSON.stringify(melody)), original.melody);
  assert.deepEqual(JSON.parse(JSON.stringify(keyboard)), original.keys);
  const events = [];
  const bars = [...new Set(keyboard.map(k => k.bar))];
  for (const bar of bars) {
    const old = keyboard.filter(k => k.bar === bar);
    const next = melody.find(e => e.frame > old.at(-1).frame);
    const notes = old.map(k => ({ ...k, t:k.frame/rate, off:k.endFrame/rate, pass:k.kind === 'pass' }));
    const turn = pianoLine(notes, { beat:60/tempo, style, replyAt:next ? next.frame/rate : frames/rate });
    for (const [j,e] of turn.entries()) {
      const frame = Math.round(e.t * rate), endFrame = Math.round(e.off * rate);
      assert.ok(endFrame > frame + rate * .052);
      assert.ok(!melody.some(g => g.frame < endFrame && g.endFrame > frame), e.id);
      events.push({ ...old[j], v:e.v, frame, endFrame, ms:(frame - chart.clock(e.beat)) / rate * 1000 });
    }
  }
  assert.deepEqual(events.map(e => e.n), original.keys.map(e => e.n));
  const guitar = render({ events: contacts(melody,rate), seconds:frames/rate });
  assert.deepEqual(JSON.parse(JSON.stringify(guitar.notes)), original.notes);
  const { locked, take } = await desk(style);
  assert.deepEqual(locked, original.locked);
  const { pcm, gain } = await take(guitar.di, events);
  const stats = save(destination + chart.title, chart.title + ' (Piano phrasing)', pcm);
  writeFileSync(destination + style + '-touch.json', JSON.stringify({ events, locked, gain, stats },null,2));
}
