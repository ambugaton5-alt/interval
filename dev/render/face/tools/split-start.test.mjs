import assert from 'node:assert/strict';
import { Transport } from '../../../src/ensemble/transport.mjs';
import { T } from '../../../src/ensemble/theory.mjs';

for (const count of [false, true]) {
  const events = [], sound = [];
  const player = new Transport({ tell: e => events.push(e), post: e => sound.push(e) });
  player.load({ text: '| C Dm | G A Bm | Em |', key: 'C', meter: '4/4', bpm: 92, style: 'funk' });
  player.countIn = count;
  for (const [chart, seg, ticks] of [[0, 1, 2*T], [1, 1, 5*T], [1, 2, 6*T], [1, 0, 4*T], [0, undefined, 0]]) {
    events.length = sound.length = 0;
    player.play(0, {chart, seg:process.env.PLANT==='first'?0:seg});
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
console.log('Split starts · 10 positions including uneven changes and count-ins');
