import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { pocket } from './pocket.mjs';
import { fingerBass } from '../sampler.mjs';

const read = path => JSON.parse(readFileSync(new URL('../../../' + path, import.meta.url)));
const bass = pocket.events.filter(e => e.inst === 'bass');
const drums = pocket.events.filter(e => e.inst === 'drums');
const beatCount = 4 * pocket.bars.length;
const slot = e => Math.round(e.beat * 4);
const inBars = (part, first, last) => part.filter(e => e.beat >= 4*(first-1) && e.beat < 4*last);

test('a 64-beat score on the live clock, with room for the final release', () => {
  assert.equal(pocket.bpm, 100);
  assert.equal(beatCount, 64);
  assert.equal(pocket.events.length, bass.length + drums.length);
  let at = 0;
  for (const e of pocket.events) {
    assert.ok(e.beat >= at && e.beat < beatCount);
    assert.ok(!('t' in e));
    assert.ok(e.v > 0 && e.v <= 1);
    at = e.beat;
  }
  assert.equal(bass[0].beat, 0);
  let end = 0;
  for (const e of bass) {
    assert.equal(e.k, 'on');
    assert.ok(e.duration > 0 && e.beat >= end);
    end = e.beat + e.duration;
  }
  assert.ok(end < beatCount - .2);
  assert.deepEqual(bass.slice(-2).map(e => e.n), [31,30]);
  assert.equal(bass[0].n, 28);
});

test('every attack has a playable exact finger bass recording or tight kit lane', () => {
  const pick = fingerBass(read('inst/bass-hd.json'));
  const kit = new Set(read('kits/tight.json').zones.map(z => z.lane));
  const dorian = new Set([4,6,7,9,11,1,2]);
  for (const e of bass) {
    assert.ok(e.n >= 28 && e.n <= 50 && dorian.has(e.n % 12));
    assert.ok(['ghost','pluck'].includes(e.art));
    const hit = pick(e);
    assert.equal(hit.ok, true);
    assert.equal(hit.zone.root, e.n);
  }
  for (const hit of drums) {
    assert.equal(hit.k, 'hit');
    assert.ok(kit.has(hit.p));
  }
});

test('kick stays with the bass, hats close, and the drummer can play each slot', () => {
  const hands = new Map();
  let open = false;
  for (const e of drums) {
    if (e.p === 'K') {
      assert.ok(bass.some(b => b.art === 'pluck' && Math.abs(e.beat - b.beat) < .01));
      continue;
    }
    if (e.p === 'H') open = false;
    if (e.p === 'O') {
      assert.equal(open, false);
      open = true;
    }
    if (!hands.has(slot(e))) hands.set(slot(e), new Set());
    const used = hands.get(slot(e));
    assert.ok(used.size < 2 && !used.has(e.p));
    used.add(e.p);
  }
  assert.equal(open, false);
});

test('the opening hook, reply space, quieter middle and return survive arrangement edits', () => {
  const roots = { Em7:28, A7:33, Gmaj7:31, 'F#m7':30, Bm7:35 };
  pocket.bars.forEach(({name}, i) => {
    const line = inBars(bass, i+1, i+1);
    const first = line[0];
    assert.equal(first.beat, i * 4);
    // Bar 15 lands on the fifth up high before dropping back to low E on 3.
    if (i === 14) {
      assert.equal(name, 'Em7');
      assert.equal(first.n, 47);
      assert.equal(line.find(e => slot(e) % 16 === 8).n, roots[name]);
    } else assert.equal(first.n, roots[name]);
  });
  const hook = bar => inBars(bass, bar, bar).slice(0,6).map(e => [slot(e) % 16, e.n, e.art]);
  assert.deepEqual(hook(5), hook(1));
  assert.deepEqual(hook(13), hook(1));
  assert.deepEqual(hook(1).map(e => e[1]), [28,28,40,38,37,35]);
  assert.ok(!bass.some(e => e.beat >= 3 && e.beat < 4));
  const middle = inBars(drums,9,12), last = inBars(drums,13,16);
  assert.ok(inBars(bass,9,12).some(e => e.duration > 1));
  assert.ok(middle.some(e => e.p === 'X'));
  assert.ok(last.some(e => e.p === 'C'));
  assert.ok(middle.length < last.length);
  assert.ok(Math.max(...middle.map(e => e.v)) < Math.max(...last.map(e => e.v)));
});
