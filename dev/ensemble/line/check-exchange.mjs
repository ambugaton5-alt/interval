// node dev/ensemble/line/check-exchange.mjs
// A virtual 48 kHz clock. Only the written charts and the built-in players.
import assert from 'node:assert/strict';
import { Song } from '../../src/ensemble/song.mjs';
import { easier } from '../../src/ensemble/gentle.mjs';
import { Transport, nextKey } from '../../src/ensemble/transport.mjs';

const loop = {
  taste: { line: 'exchange' }, tune: false, loop: true, ending: false, stay: true, soloist: 'trade',
  controls: { space: .7, variation: .4, energy: .5 }, seconds: 180, seed: 17,
  key: 'D dorian', text: '| Dm7 | G7 |',
};
const cases = [
  ...['funk', 'swing', 'bossa', 'reggae', 'country', 'metal', 'jazzmetal'].map(style => ({ ...loop, style })),
  { ...loop, style: 'prog70s', meter: '7/8', bpm: 122, key: 'E dorian', text: '| Em7 | A7 | Bm7 | A7 |' },
  easier({ ...loop, style: 'citypop' }),
  { ...loop, style: 'neosoul', seed: 53, key: 'Bb lydian', text: '| Bbmaj7 | C Dm7 | Gm7 | Am7 C | Fmaj7 |' },
];

// Compare the performed attacks as well as written time, counting doubles separately.
const attacks = (notes, zero) => notes.map(n =>
  [n.f - zero, n.t, n.ch, n.lane, n.m, n.s, n.d, n.v, n.leg, n.art].join('/')).sort();
function drive(doc) {
  const sent = [], changes = [];
  let now = 0, least = Infinity, slack = Infinity, debt = 0, started;
  const tr = new Transport({
    backingHorizon: .35,
    post(m) {
      if (m.k !== 'post') return;
      const elapsed = debt + performance.now() - started;
      for (const n of m.list) {
        least = Math.min(least, n.f - now);
        slack = Math.min(slack, (n.f - now) / 48 - elapsed);
        if (n.k === 'on') sent.push(n);
      }
    },
    tell(m) { if (m.k === 'changed') changes.push([m.why, m.frame]); },
  });
  tr.load(doc);
  // The client loads the score before Play. The worker re-reads the
  // audio clock after preparing the opening, before scheduling the start.
  tr.song.score();
  tr.now = () => now + Math.round((performance.now() - started) * 48);
  started = performance.now();
  tr.play(0);
  debt = performance.now() - started;
  const first = tr.leg, { bars } = first.ses.score.tl;
  const split = bars[2].at, end = bars[12].at, ask = tr.frame(first, split - bars[1].len / 2);
  const key = nextKey(tr.song.chart.key, { key: 'fourths' });
  const until = tr.frame(first, end);
  for (now = 256; now < until; now += 256) {
    // Estimate the cost of the writer alone, carrying any overrun into
    // the next clock message. The virtual clock stays deterministic.
    debt = Math.max(0, debt - 256 / 48);
    started = performance.now();
    tr.advance(now);
    if (now >= ask && now - 256 < ask) tr.change(s => s.setKey(key), 'setKey');
    debt += performance.now() - started;
  }
  assert.deepEqual(changes, [['setKey', tr.frame(first, split)]], doc.style);
  assert.equal(tr.leg.ses.score.chart.key.name, key);
  assert.ok(least > 0, doc.style + ' late event');
  // Re-open each document from scratch, via the real export path. No live
  // writer state, remembered arrangement or cached input is shared.
  const expected = new Song(doc).events({ to: split })
    .concat(new Song(tr.song.doc).events({ from: split, to: end }));
  const actual = sent.filter(n => n.t < end);
  assert.deepEqual(attacks(actual, first.zero), attacks(expected, 0), doc.style + ' live attacks');
  const lead = actual.filter(n => n.ch === 'lead');
  assert.ok(lead.some(n => n.t < split) && lead.some(n => n.t >= split && n.t < bars[4].at), doc.style + ' lead across change');
  assert.ok(lead.every(n => n.t < bars[4].at || n.t >= bars[8].at), doc.style + ' player turn');
  assert.ok(lead.some(n => n.t >= bars[8].at), doc.style + ' next turn');
  console.log(doc.style, doc.meter || '4/4', doc.ease ? 'easy' : doc.key,
    actual.length, 'attacks,', lead.length, 'lead,', (least / 48).toFixed(1), 'ms minimum notice,',
    slack.toFixed(1), 'ms after writer time');
}

console.log('12 bars, up a fourth at bar 3. No recordings, books or trained players.');
for (const doc of cases) drive(doc);
