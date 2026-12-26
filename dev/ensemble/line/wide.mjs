// node dev/ensemble/line/wide.mjs [--audio]
// Transport on a virtual 48 kHz clock. Check the messages sent to the stage.
import assert from 'node:assert/strict';
import { LOOP } from '../blind.mjs';
import { drummers } from '../try-band.mjs';
import { easier } from '../../src/ensemble/gentle.mjs';
import { compose } from '../../src/ensemble/ensemble.mjs';
import { perform } from '../../src/ensemble/feel.mjs';
import { Transport, nextKey } from '../../src/ensemble/transport.mjs';

const vamp = { ...LOOP, key: 'D dorian', text: '| Dm7 | G7 |', seed: 17 };
const cases = [
  ...['funk', 'swing', 'reggae', 'bossa', 'country', 'metal', 'jazzmetal'].map(style => ({ ...vamp, style })),
  { ...vamp, style: 'prog', meter: '7/8' },
  easier({ ...vamp, style: 'citypop' }),
  { ...LOOP, style: 'neosoul', seed: 31, key: 'Eb mixolydian', text: '| Eb7 | Fm7 Abmaj7 | Cm7 | Bbm7 Dbmaj7 | Eb7 |' },
  { ...vamp, style: 'chiptune' }, // exact timing, negative control
];

// Compare against an independent complete score in each key. Count even unisons separately.
const attacks = ns => ns.map(n => [n.t, n.ch, n.lane, n.m, n.s].join('/')).sort();
function drive(doc) {
  const sent = [], changes = [];
  let now = 0, least = Infinity;
  const tr = new Transport({
    drummers,
    tell(m) { if (m.k === 'changed') changes.push([m.why, m.frame]); },
    post(m) {
      if (m.k !== 'post') return;
      for (const n of m.list) {
        least = Math.min(least, n.f - now);
        if (n.k === 'on') sent.push(n);
      }
    },
  });
  tr.load({ ...doc, blocks: 2 }).play(0);
  const before = tr.song.later(0);
  const first = tr.leg, { bars } = first.ses.score.tl, split = bars[4].at, end = bars[12].at;
  const ask = tr.frame(first, split - bars[3].len / 2), until = tr.frame(first, end);
  const key = nextKey(tr.song.chart.key, { key: 'fourths' });
  for (now = 256; now < until; now += 256) {
    tr.advance(now);
    if (now >= ask && now - 256 < ask) tr.change(s => s.setKey(key), 'setKey');
  }
  assert.deepEqual(changes, [['setKey', tr.frame(first, split)]], doc.style);
  assert.equal(tr.leg.ses.score.chart.key.name, key);
  assert.ok(least > 0, doc.style + ' posted late');
  const notes = sent.filter(n => n.t < end);
  // Use the same inputs as Transport.make. Song.events() after an edit can lock earlier parts.
  const expected = perform(compose(before), { to: split }).concat(perform(compose(tr.song.later(0)), { from: split, to: end }));
  assert.deepEqual(attacks(notes), attacks(expected), doc.style + ' lost or doubled a note');
  return { notes, least, exact: first.ses.score.styleObj.exact };
}

console.log('12 bars per case, change up a fourth at bar 5. No private band or solo books loaded.');
const identity = ({ v, d, ...other }) => other;
for (const doc of cases) {
  const off = drive({ ...doc, taste: { line: false } });
  const { notes, least, exact } = drive({ ...doc, taste: { line: true } });
  assert.deepEqual(notes.map(identity), off.notes.map(identity), doc.style);
  const changed = notes.filter((n, i) => n.v !== off.notes[i].v);
  if (exact) assert.deepEqual(notes, off.notes, doc.style);
  else assert.ok(changed.length && notes.every(n => n.v > 0 && n.v <= 1 && n.d > 0), doc.style);
  console.log(doc.style, doc.meter || '4/4', doc.ease ? 'easy' : doc.key,
    changed.length + '/' + notes.length, 'attacks changed strength,', (least / 48).toFixed(1), 'ms minimum notice');
}

if (process.argv.includes('--audio')) {
  const { check } = await import('./live.cjs');
  await check(cases.slice(0, -1));
}
