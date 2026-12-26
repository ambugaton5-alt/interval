'use strict';
// Run from the repo root. FAULT=color repaints a note on the second press.
const assert = require('node:assert/strict');
const engine = require('../../../../render/face/tools/engines.cjs');
const position = n => n.s + '/' + n.f;
const views = { 3: 'chord', 5: 'penta', 7: 'scale' };

engine.load('model', 'menu', 'view-neck').then(({ kit, model, menu, 'view-neck': neck }) => {
  let hands = 0, normal = 0, seen = 0;
  const scales = [...kit.SCALES, ...kit.MODES], counts = {};
  const item = id => menu.ITEMS.find(i => i.id === id);
  for (const i of menu.ITEMS) {
    const s = menu.choose(model.clean(), i);
    if (menu.chosen(s).id !== i.id) continue;
    assert.deepEqual(menu.layers(s), ['chord', 'schord', 'penta', 'spenta', 'scale'].includes(i.id) ? [3, 5, 7] : [], i.id);
  }
  assert.deepEqual(menu.layers(model.clean({ sys: 'nps' })), []);
  assert.deepEqual(menu.layers(model.clean({ yours: 'memory' })), []);
  for (const { id: scale } of scales) for (let pc = 0; pc < 12; ++pc) {
    const tonic = model.best(pc, scale), base = model.clean({ tonic, scale, over: 'Bb7', symbol: 'F7', deg: 4, sevenths: true });
    const steps = kit.makeKey(tonic, scale).degrees.map(d => (d.pc + 12 - pc) % 12);
    const triad = [0, steps[2], 7], five = steps[2] === 3 ? [0, 3, 5, 7, 10] : [0, 2, 4, 7, 9];
    const expected = steps.length !== 7 || ![3, 4].includes(steps[2]) || steps[4] !== 7 ? [] :
      five.every(n => steps.includes(n)) ? [3, 5, 7] : [3, 7];
    assert.deepEqual(menu.layers(base), expected, scale);
    if (pc === 0) (counts[expected.join('/') || 'none'] ??= []).push(scale);
    if (!expected.length) continue;
    const boxes = neck.boxes(base);
    for (const box of [null, ...boxes.keys()]) {
      const id = [tonic, scale, box ?? 'all'].join(' ');
      const labels = ['notes', 'degrees', 'fingers', 'both', 'none'][hands % 5];
      let state = model.clean({ ...base, box, labels, boxLabels: labels });
      const all = model.scene(menu.choose(state, item('scale'))).notes;
      assert.deepEqual([...new Set(all.map(n => (n.midi - pc) % 12))].sort((a, b) => a - b), steps, id);
      let before = [], frame = null;
      for (const number of expected) {
        state = menu.layer(Object.freeze(state), number);
        assert.equal(state.layer, number, id);
        assert.equal(menu.chosen(state).id, views[number], id);
        assert.deepEqual([state.tonic, state.scale, state.box, state.deg, state.sevenths, state.over, state.symbol], [tonic, scale, box, 0, false, null, null], id);
        assert.equal(menu.choose(state, item(views[number])).layer, undefined, id);
        const scene = menu.layerScene(state), set = number === 3 ? triad : number === 5 ? five : steps;
        assert.equal(scene.title, model.scene(state).title, id);
        assert.deepEqual(scene.notes.map(position), all.filter(n => set.includes((n.midi - pc) % 12)).map(position), id);
        const hand = scene.notes.filter(n => n.role !== 'rest').map(position);
        const inside = box == null ? all : boxes[box].notes;
        assert.deepEqual(hand.sort(), inside.filter(n => set.includes((n.midi - pc) % 12)).map(position).sort(), id + ' wrong hand');
        assert.deepEqual(scene.frameNotes.map(position), all.map(position), id);
        const now = [scene.frameNotes, scene.frets];
        if (frame) assert.deepEqual(now, frame, id + ' moved the view');
        frame = now;
        if (number === 5 && process.env.FAULT === 'color') scene.notes.find(n => position(n) === position(before[0])).role = 'fault';
        const marks = new Map(scene.notes.map(n => [position(n), n]));
        for (const n of before) assert.deepEqual(marks.get(position(n)), n, id + ' changed a shared note at ' + position(n));
        before = scene.notes;
        ++seen;
      }
      ++hands;
      if (scale === 'major' || scale === 'minor') ++normal;
    }
  }
  console.log('12 roots × ' + scales.length + ' scales. ' + normal + ' major/minor positions, ' + hands + ' total including whole neck, ' + seen + ' selections.');
  for (const [name, ids] of Object.entries(counts)) console.log(name, ids.join(', '));
}).catch(e => { console.error(e); process.exitCode = 1; });
