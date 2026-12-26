// Starting on a chord inside a bar, and going round a few chosen beats. Astra's, 26 December (codex/pre-pc).
import test from 'node:test'; import assert from 'node:assert/strict';
import { Studio } from '../ensemble/live/studio.mjs'; import { Transport } from '../src/ensemble/transport.mjs'; import { T } from '../src/ensemble/theory.mjs';

test('a bar with two or three chords starts on the one you chose, with a count-in and without', async () => {
  for (const count of [false, true]) {
    const events = [], sound = [];
    const player = new Transport({ tell: e => events.push(e), post: e => sound.push(e) });
    player.load({ text: '| C Dm | G A Bm | Em |', key: 'C', meter: '4/4', bpm: 92, style: 'funk' });
    player.countIn = count;
    for (const [chart, seg, ticks] of [[0, 1, 2*T], [1, 1, 5*T], [1, 2, 6*T], [1, 0, 4*T], [0, undefined, 0]]) {
      events.length = sound.length = 0;
      player.play(0, {chart, seg:seg});
      const start = events.find(m => m.k === 'segment');
      assert.equal(start.start, ticks, 'Transport starts at the selected chord');
      assert.equal(player.leg.ses.begin, ticks);
      assert.equal(start.bars[chart].at + start.bars[chart].chords[seg || 0].t, ticks);
      assert.equal(sound.flatMap(m => m.list || []).filter(n => n.tag === 'count').length, count ? 4 : 0);
      const first = player.frame(player.leg, ticks);
      for (let f=0; f<first+18000; f+=2400) player.advance(f);
      const attacks = sound.flatMap(m => m.list || []).filter(n => n.tag !== 'count' && n.k !== 'off');
      assert.ok(attacks.length);
      assert.ok(attacks.every(n => n.f >= first-2400), 'no attacks from the previous chord');
    }
  }
});

test('the same in the band that plays on the PC', async () => {
  // The PC wire protocol and the actual transport, with no access to a studio library.
  const tr = new Transport().load({ text:'| C Dm | G |', key:'C', meter:'4/4', bpm:120, style:'funk' });
  const desk = { tr, run:0, f:48000, send() {}, pump() {} };
  const ask = m => Studio.prototype.ask.call(desk,m);
  await ask({k:'play', chart:0, seg:1});
  assert.equal(tr.leg.start, 2*T);
  await ask({k:'play', chart:0, win:{a:1,z:5}});
  assert.equal(tr.leg.start, T);
  assert.equal(tr.leg.end, 5*T);
  const before = tr.leg, picture = await ask({k:'drumBars', at:0});
  assert.ok(picture[0].some(x=>x.lane==='K'));
  assert.equal(tr.leg,before);
  assert.equal(tr.on,true);
  await ask({k:'stop'});
  assert.equal(tr.on,false);
});

test('chosen beats go round, start and end where they should, and stop', async () => {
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
});
