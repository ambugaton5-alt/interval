import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { follow, rhythmPlan } from './play.js';
import { examples } from './examples.js';
import { fromPulse, pulseFigures } from './pulse.js';

const G = globalThis.IntervalGroove;
const content = JSON.parse(await readFile(new URL('../../../../content-text.json', import.meta.url)));
const figures = pulseFigures(content).flatMap(b => b.states.map((_, i) => fromPulse(b, i)));
const terms = examples.map(e => e.doc);
const plan = id => rhythmPlan(examples.find(e => e.id === id).doc);
const near = (a, b) => assert.ok(Math.abs(a - b) < 1e-7, a + ' ≠ ' + b);
const picks = p => p.events.filter(e => e.k === 'pluck');
let caught = 0;
function check(value, plant, verify) {
  const bad = structuredClone(value);
  plant(bad);
  assert.throws(() => verify(bad), assert.AssertionError);
  ++caught;
  verify(value);
}

check(plan('swing'), p => picks(p)[5].t = p.secPerBeat / 2, p => {
  near(picks(p)[5].t, p.secPerBeat * 2 / 3);
  near(picks(p)[5].duration, p.secPerBeat / 3);
});
check(plan('tie'), p => picks(p)[5].duration /= 2, p => {
  near(picks(p)[5].duration, p.secPerBeat);
  assert.equal(picks(p).length, 7 * 5);
});
check(plan('anticipation'), p => picks(p)[5].n++, p => {
  assert.deepEqual(picks(p).slice(0, 5).map(e => e.n), [48, 52, 55, 60, 64]);
  assert.deepEqual(picks(p).slice(5, 11).map(e => e.n), [67, 59, 55, 50, 47, 43]);
  near(picks(p)[5].duration, 1.5 * p.secPerBeat);
});
check(plan('groove'), p => picks(p).at(-1).duration += 1, p => {
  const guitar = picks(p);
  assert.ok(guitar[10].v < guitar[5].v / 2);
  assert.ok(guitar.at(-1).mute && guitar.at(-1).duration < .07);
});
check(plan('gap-click'), p => p.events.push({ t: p.barSec }), p => {
  assert.ok(p.events.every(e => e.t < p.barSec));
  near(p.length, 2 * p.barSec);
});
check(plan('pickup'), p => p.events[0].t += 1, p => {
  near(p.startBeat, 3);
  near(p.events[0].t, 0);
  near(p.marks[1].t, p.secPerBeat);
  near(p.length, 5 * p.secPerBeat);
});
check(rhythmPlan(figures.find(f => f.src.block.id === 'e04-six')), p => p.events[0].p = 'H', p => {
  assert.deepEqual(p.events.filter(e => e.p).map(e => e.p), ['K','H','X','H','X','H']);
});

// No new transport for the shared player. Read back the audible clock,
// including the missing beats before a pickup, then unsubscribe.
globalThis.requestAnimationFrame = () => 37;
let cancelled;
globalThis.cancelAnimationFrame = id => { cancelled = id; };
const arr = rhythmPlan(examples.find(e => e.id === 'pickup').doc, 3);
let frame;
follow({ clock: { position: () => ({ arr, sec: arr.secPerBeat / 2 }) } },
  (beat, p, pass) => { frame = [beat, pass]; })();
check([...frame, cancelled], x => x[0] = .5, x => { near(x[0], 3.5); assert.deepEqual(x.slice(1), [3, 37]); });

const plans = [...terms, ...figures].map(d => {
  const before = JSON.stringify(d), p = rhythmPlan(d);
  return { p, same: JSON.stringify(d) === before, length: G.secPerBeat(d.meter, d.tempo) * d.meter.beats * d.bars };
});
check(plans, ps => ps.at(-1).p.events[0].t = NaN, ps => {
  for (const { p, same, length } of ps) {
    assert.ok(same);
    near(p.length + p.startBeat * p.secPerBeat, length);
    let last = 0;
    for (const e of p.events) {
      assert.ok(e.t >= last && e.t <= p.length + 1e-7);
      if (e.k === 'pluck') assert.ok(e.duration > 0 && e.t + e.duration <= p.length + 1e-7);
      last = e.t;
    }
    for (const h of p.hits.filter(h => !h.miss)) {
      const t = h.t - p.startBeat * p.secPerBeat;
      assert.ok(p.events.some(e => e.k !== 'damp' && Math.abs(e.t - t) < 1e-7));
    }
  }
});
console.log('Playback · ' + caught + ' planted errors caught · ' + terms.length + ' examples and ' + figures.length + ' lesson states passed');
