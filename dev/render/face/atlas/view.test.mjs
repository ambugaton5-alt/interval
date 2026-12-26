// Existing v1 records used omission for a question. They come back fully printed. Never turn a damaged
// record into a valid one by guessing which of two states to keep.
import assert from 'node:assert/strict';
import { rememberView, restoreView } from './view.js';

const env = {
  atlas: { forPicture: id => ({ picture: { id }, terms: [], readings: [] }) },
  clean: state => state,
  chordAt: symbol => ['G','C'].includes(symbol) && { tones: [1,3,5] }
};
const state = { tonic: 'G', scale: 'major' };
const saved = { v: 1, ...state, top: 0, id: 'boxes', view: 'apart', set: 'five' };
const read = props => restoreView({ ...saved, ...props }, env);

for (const bad of [
  { gap: 0 }, { gap: 4 }, { gap: 1, set: 'seven' }, { gap: 1, seen: true },
  { gap: 1, edge: 2 }, { gap: 1, box: 2 }, { edge: 1, box: 2, seen: true },
  { edge: 5 }, { edge: -1 }, { edge: '1' }, { edge: 0.5 }, { edge: 1, seen: true },
  { box: 0 }, { box: 1, seen: false }, { seen: 'yes' }, { v: 0 }
]) assert.equal(read(bad), null, JSON.stringify(bad));
assert.equal(read({}).o.seen, true);
assert.equal(read({ seen: true, box: 0 }).o.seen, true);
for (const [shown, key] of [['none','gap'], ['near','edge'], ['both','box']]) {
  const seen = shown === 'both';
  const v = rememberView({kind:'idea', id:'boxes', selection:{seen}, view:'apart', set:'five', front:2, shown}, state);
  assert.deepEqual(v, { ...saved, [key]:2, ...(seen ? { seen } : {}) });
  assert.equal(restoreView(v, env).o[key], 2);
}
const changed = rememberView({
  kind: 'idea', id: 'moves', o: { to:'vi' }, selection: { seen:false, to:null },
  step: 'look', cols: () => [{symbol:'G'}, {symbol:'C'}]
}, state);
assert.deepEqual(restoreView(changed, env).o, { ...state, seen:true, step:'look', chords:['G','C'] });

const door = { v:1, ...state, top:0, id:'doors', step:'look', symbol:'G', index:1, dir:1, count:7 };
const out = [2, 5, 'slide'], back = [1, 7, 'step'];
assert.equal(restoreView(door, env).o.phase, undefined, 'old Look record');
for (const pick of [{phase:'ask'}, {phase:'ask', out}, {phase:'out', out}, {phase:'out', out, back}]) {
  const v = rememberView({ kind:'idea', id:'doors', step:'look', symbol:'G',
    map:{ index:1, dir:1 }, selection:{ count:7, ...pick } }, state);
  assert.deepEqual(v, { ...door, ...pick });
  const o = restoreView(v, env).o;
  for (const key in pick) assert.deepEqual(o[key], pick[key]);
}
for (const bad of [
  { out }, { back }, { phase:'grow' }, { phase:'out' }, { phase:'ask', step:'memory' },
  { phase:'ask', count:3 }, { phase:'ask', back }, { phase:'out', out, back:[2,5,'step'] },
  ...[null, -1, 'here', [], [8,5,'slide'], [2,-1,'step'], [0,3.5,'step'], [1,4,'skip'],
    [2,4,'slide',0]].map(out => ({ phase:'out', out }))
]) assert.equal(restoreView({ ...door, ...bad }, env), null, JSON.stringify(bad));

const named = { kind:'idea', id:'moves', step:'look', o:{ term:'dominant', to:'dominant' },
  cols:() => [{ symbol:'G' }, { symbol:'C' }] };
const readNamed = { ...env, atlas:{ forPicture:(id, to) => to === 'dominant'
  ? { picture:{ id, o:{to} }, terms:[to], readings:[{id:'E01'}] } : env.atlas.forPicture(id) } };
const lesson = rememberView(named, state, 'E01');
assert.equal(restoreView(lesson, readNamed).reading.id, 'E01');
assert.equal(lesson.term, 'dominant');
for (const to of [null, 'loop']) {
  const v = rememberView({ ...named, selection:{to} }, state);
  assert.equal('term' in v, false);
  assert.ok(restoreView(v, readNamed));
  assert.equal(restoreView({ ...v, term:'dominant' }, readNamed), null);
}

// Save the player's choice. No frame of a running example can replace it.
const base = { v:1, ...state, top:0, seen:true };
for (const [id,selection] of [['modulation',{picked:0}], ['counterpoint',{picked:9,part:'low'}],
    ['metric',{part:'high'}], ['borrowed',{picked:8}], ['r:tempo',{bpm:120,step:'strokes'}]]) {
  const v = rememberView({kind:'idea',id,selection:{ seen:true,...selection }}, state);
  assert.deepEqual(v, {...base,id,...selection});
  assert.deepEqual(restoreView(v,env).o, {...state,seen:true,...selection});
}
for (const bad of [
  {id:'borrowed',picked:10}, {id:'modulation',picked:-1}, {id:'metric',picked:14},
  {id:'guides',picked:1.5}, {id:'counterpoint',picked:'1'}, {id:'cadences',part:'low'},
  {id:'metric',part:'guitar'}, {id:'r:ear',step:'strokes',bpm:80}, {id:'r:mine',step:'strokes',bpm:80},
  ...[29,221,'100',91.5,null].map(bpm=>({id:'r:tempo',bpm,step:'strokes'}))
]) assert.equal(restoreView({...base,...bad},env), null, JSON.stringify(bad));
for (const bad of [{part:'low'}, {picked:1}]) {
  assert.equal(restoreView({v:1,top:0,...state,id:'counterpoint',...bad},env), null);
}
