import assert from 'node:assert/strict';
import { Transport } from '../../../src/ensemble/transport.mjs';
import { T } from '../../../src/ensemble/theory.mjs';

for (const count of [true, false]) for (const win of [{ a: 2, z: 5 }, { a: 3, z: 4 }, { a: 4, z: 7 }]) {
  const posted = [], segments = [];
  const clock = new Transport({
    post: m => posted.push(...m.list || []),
    tell: m => { if (m.k === 'segment') segments.push(m); }
  });
  clock.load({ text: '| C Dm | G A Bm | Em |', key: 'C', meter: '4/4', bpm: 120, style: 'funk' });
  clock.countIn = count;
  clock.play(0, { win });
  const first = clock.frame(clock.leg, win.a * T), length = (win.z - win.a) * 24000;
  assert.equal(clock.leg.ses.begin, win.a * T);
  for (let f = 0; f < first + 3 * length; f += 480) clock.advance(f);
  assert.equal(posted.filter(n => n.tag === 'count').length, count ? 4 : 0);
  assert.ok(segments.length >= 3);
  for (const [i, leg] of segments.entries()) {
    assert.equal(leg.start, win.a * T);
    assert.equal(leg.end, win.z * T);
    assert.equal(leg.zero, segments[0].zero + length * i);
  }
  const notes = posted.filter(n => n.tag !== 'count' && n.k !== 'off');
  assert.ok(notes.length);
  for (const n of notes) {
    assert.ok(n.f >= first);
    assert.ok((n.f - first) % length + (n.d || 0) <= length, 'release outside the selected beats');
  }
  clock.stop();
  assert.equal(clock.on, false);
  clock.play(0, { chart: 0 });
  assert.equal(clock.leg.start, 0);
  assert.ok(clock.leg.end >= 12 * T);
}
console.log('Six beat windows including a one-beat loop, count-in, three rounds, stop and restart');
