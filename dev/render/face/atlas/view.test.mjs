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
