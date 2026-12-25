// Run from the repository root with node dev/render/face/rhythm/pulse.test.mjs
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fromPulse, pulseFigures, pulseVoice } from './pulse.js';
const G = globalThis.IntervalGroove;
const contents = JSON.parse(readFileSync(new URL('../../../../content-text.json', import.meta.url)));

// An independent reading of lab.js: walk cells in the original lesson, not
// beats in the converted score. Count accents even when hits is empty.
function original(state) {
  const sounds = [];
  const add = (i, lane, drum, v, accented) => sounds.push([i, lane, drum, v, !!accented]);
  for (let i = 0; i < state.pulses; i++) {
    if (state.layers) {
      state.layers.forEach((row, l) => {
        if (row.accents?.includes(i)) add(i, l, row.accentSound || row.sound, .95, true);
        else if (row.hits.includes(i)) add(i, l, row.sound, .38, false);
      });
    } else {
      let left = i;
      for (const size of state.groups) if (left > 0) left -= size;
      const start = !left;
      add(i, 0, i === 0 ? 'kick' : start ? 'rim' : 'hat', start ? .95 : .4, start);
      if (start) add(i, 1, 'accent', i === 0 ? .8 : .55, true);
    }
  }
  return sounds;
}

function verify(block, index, doc) {
  const state = block.states[index], plan = G.plan(doc);
  assert.deepEqual(doc.src.block, block, 'lesson metadata');
  assert.equal(doc.src.index, index, 'state');
  assert.equal(doc.src.counts.join(' '), state.count, 'count');
  assert.deepEqual(doc.src.groups, state.groups || null, 'grouping');
  assert.deepEqual(doc.lanes.map(x => x.name), state.layers?.map(x => x.name) || ['Pulse', 'Click'], 'lane names');
  assert.ok(Math.abs(plan.length * block.bpm / 60 - state.pulses) < 1e-9, 'duration');
  const expected = original(state);
  const sounded = plan.hits.filter(h => !h.miss);
  assert.equal(plan.events.length, expected.length, 'attacks');
  assert.equal(sounded.length, expected.length, 'hits');
  const timbre = { K: 'kick', X: 'rim', S: 'snare', H: 'hat', O: 'open', R: 'ride' };
  for (const [i, h] of sounded.entries()) {
    const [cell, lane, sound, v, accent] = expected[i];
    assert.ok(Math.abs(h.t * block.bpm / 60 - cell) < 1e-9, 'onset');
    assert.equal(h.lane, lane, 'lane');
    assert.equal(h.v, v, 'strength');
    assert.equal(!!h.marks?.includes('accent'), accent, 'accent');
    const voice = pulseVoice(doc, h);
    assert.equal(voice === 'click' ? (accent ? 'accent' : 'click') : timbre[voice.slice(6)], sound, 'voice');
  }
  return sounded.length;
}

let rejected = 0;
function plant(test, error) {
  assert.throws(test, error);
  rejected++;
}
function inventory(blocks) {
  assert.equal(new Set(blocks.map(b => b.id)).size, 24, 'figures');
  assert.equal(blocks.flatMap(b => b.states).length, 62, 'states');
}
const figures = pulseFigures(contents);
plant(() => inventory(figures.slice(1)), /figures/);
inventory(figures);

let attacks = 0;
for (const block of figures) {
  for (const index of block.states.keys()) {
    const doc = G.serialize(fromPulse(block, index));
    const corrupt = (edit, error) => {
      const copy = structuredClone(doc);
      edit(copy);
      plant(() => verify(block, index, copy), error);
    };
    corrupt(d => { delete d.src.block.states[index].listen; }, /lesson metadata/);
    corrupt(d => { d.tempo *= 2; }, /duration/);
    corrupt(d => { d.lanes.find(l => l.hits.length).hits.shift(); }, /attacks/);
    attacks += verify(block, index, doc);
  }
}

const get = (id, index = 0) => fromPulse(figures.find(b => b.id === id), index);
const drums = get('hx-drums-five', 3);
drums.lanes[1].hits.splice(0); // reader.js used only hits, silencing the snare here
plant(() => verify(drums.src.block, 3, drums), /attacks/);
const compound = get('e04-six', 1);
compound.lanes[0].raw.accentVoice = 'drums.S';
plant(() => verify(compound.src.block, 1, compound), /voice/);

function detail(doc, metre, bars, div, ties = []) {
  assert.equal(doc.meter.name, metre, 'metre');
  assert.equal(doc.bars, bars, 'bars');
  assert.deepEqual(doc.lanes.map(l => l.div), doc.lanes.map(() => div), 'division');
  const held = doc.lanes.flatMap(l => l.hits.filter(h => h.miss && h.marks.includes('tie')).map(h => h.at));
  assert.deepEqual(held, ties, 'continuation');
}
plant(() => detail(get('e04-six', 1), '3/4', 1, 2), /metre/);
plant(() => detail(get('e04-push', 2), '4/4', 1, 2), /continuation/);
detail(get('e04-six'), '3/4', 1, 2);
detail(get('e04-six', 1), '6/8', 1, 3);
detail(get('e04-swing-grid', 1), '2/4', 1, 3);
detail(get('odd-seven'), '7/8', 1, 1);
detail(get('odd-shave', 3), '5/8', 1, 1);
detail(get('poly-vs', 2), '4/4', 3, 1);
detail(get('u02-knock'), '4/4', 2, 2);
detail(get('e04-push', 1), '4/4', 1, 2, ['1.3']);
detail(get('e04-push', 2), '4/4', 1, 2, ['1.1']);
console.log(`Pulse OK · 24 figures · 62 states · ${attacks} attacks · ${rejected} planted mistakes rejected`);
