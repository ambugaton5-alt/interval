import test from 'node:test';
import assert from 'node:assert/strict';
import {book} from '../dialogue/books.mjs';
import {arrange} from '../dialogue/band.mjs';
import {tune} from '../lines/guitar.mjs';
import {answer, stream} from '../lines/answer.mjs';
import {rephrase} from './answers.mjs';

// 09 changed the performance of these notes, preserving the score.
// Recreate it here so tests need no recordings or ignored render files.
function score(style, rate) {
  const chart = book(style, {rate}), guitar = tune(chart);
  const original = {events:answer(chart, stream(guitar))};
  return {chart, guitar, original};
}

const identity = ({bar, role, n, phrase, kind}) => ({bar, role, n, phrase, kind});
const slots = (line, bar) => line.filter(n => n.bar === bar).map(n => n.slot);

for (const style of ['pop', 'prog']) {
  test(style + ' keeps each answer intact and gives the guitar room at both ends', () => {
    for (const rate of [44100, 48000, 96000]) {
      const {chart, guitar, original} = score(style, rate);
      const before = structuredClone(original);
      const line = rephrase(style, chart, original);
      assert.deepEqual(original, before);
      assert.deepEqual(tune(chart), guitar);
      assert.deepEqual(rephrase(style, chart, original), line);
      assert.deepEqual(line.map(identity), before.events.map(identity));
      assert.equal(line.length, style === 'pop' ? 21 : 28);
      assert.equal(new Set(line.map(n => n.id)).size, line.length);
      const gaps = [];
      for (const [i, n] of line.entries()) {
        assert.equal(n.beat, chart.bars[n.bar-1].beat + n.slot/4);
        assert.equal(chart.clock(n.beat) + Math.round(n.ms * rate/1000), n.frame);
        assert.equal(chart.clock(n.beat + n.d/4), n.endFrame);
        assert.ok(n.endFrame - n.frame > .1 * rate && n.v > 0 && n.v < 1);
        assert.ok(guitar.every(g => g.endFrame + .1 * rate < n.frame || n.endFrame + .18 * rate < g.frame));
        const next = line[i+1];
        if (next?.bar === n.bar) gaps.push((next.frame - n.endFrame) / rate);
      }
      assert.ok(gaps.every(g => g > -.012 && g < .065));
      assert.ok(gaps.some(g => g < 0) && gaps.some(g => g > .025));
    }
  });

  test(style + ' borrows guitar rhythms and phrases to the played kick and snare', () => {
    const {chart, guitar, original} = score(style, 48000);
    const line = rephrase(style, chart, original);
    const drums = arrange(style).drums.filter(d => d.lane === 'K' || d.lane === 'S');
    const shared = line.filter(n => drums.some(d => Math.abs(n.frame - d.frame) < chart.rate * .009));
    assert.equal(shared.length, style === 'pop' ? 13 : 20);
    for (const bar of style === 'pop' ? [15] : [15,27]) {
      const echo = slots(line, bar);
      assert.deepEqual(echo, slots(guitar, bar-1).slice(0, echo.length));
    }
    if (style === 'pop') {
      const hook = slots(guitar, 1).slice(0, 3);
      for (const bar of [3,19,35]) assert.deepEqual(slots(line, bar).slice(0, 3), hook);
    } else {
      for (const bar of [7,27]) {
        const notes = line.filter(n => n.bar === bar);
        const heads = notes.filter(n => [0,6,10].includes(n.slot));
        assert.equal(heads.length, 3);
        const inner = notes.filter(n => !heads.includes(n));
        assert.ok(Math.min(...heads.map(n => n.v)) > Math.max(...inner.map(n => n.v)));
      }
    }
  });
}

test('rejects electric keys and incomplete or extra acoustic turns', () => {
  const {chart, original} = score('pop', 48000);
  const {events} = original;
  assert.throws(() => rephrase('soul', book('soul'), original), /acoustic chart/);
  assert.throws(() => rephrase('pop', chart, {events:events.slice(1)}), /Unexpected turn/);
  assert.throws(() => rephrase('pop', chart, {events:[...events, events[0]]}), /Extra piano/);
});
