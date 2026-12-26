import assert from 'node:assert/strict';
import { Transport } from '../../../src/ensemble/transport.mjs';
import { T } from '../../../src/ensemble/theory.mjs';
import engines from './engines.cjs';
const { 'line/play': { cut, scaleScore, timeline }, passage:{ bounds } } = await engines.load('line/play','passage');

for (const [meter, n, unit] of [['7/8',7,T/2],['5/8',5,T/2],['9/8',9,T/3],['15/8',15,T/3],['6/8',2,T],['12/8',4,T],['4/4',4,T]]) {
  const form = { text:'| C Dm | G |', meter, key:'C major', style:'rock', bpm:120, page:{} };
  const marks = timeline(form), arr = scaleScore(form,120);
  assert.equal(marks.at(-1).z,2*n,meter);
  assert.equal(marks[2].a,n);
  assert.equal(arr.marks[0].beatsPerBar,n);
  assert.equal(arr.secPerBeat,.5*unit/T);
  const beats = bounds(form,120,0);
  assert.equal(beats.length,n*2);
  assert.deepEqual(beats[n-1],{bar:0,beat:n-1,seg:1});
  const counts = [], segments = [];
  const tr = new Transport({post:m => counts.push(...(m.list||[]).filter(x=>x.tag==='count')),
    tell:m => { if (m.k==='segment') segments.push(m); }}).load(form);
  const win = { a:n-1, z:n+1 };
  const {plan,beatAt} = cut(arr,win);
  assert.ok(Math.abs(plan.length-unit/T)<1e-6);
  assert.ok(Math.abs(beatAt(plan.length/2)-n)<1e-6);
  tr.countIn=true;
  tr.play(0,{win});
  assert.equal(tr.leg.start,(n-1)*unit);
  assert.equal(tr.leg.end,(n+1)*unit);
  assert.equal(counts.length,n);
  assert.equal(counts[1].f-counts[0].f,24000*unit/T);
  const first = tr.frame(tr.leg,tr.leg.start);
  for (let f=0; f<first+72000; f+=480) tr.advance(f);
  assert.ok(segments.length>1,meter);
  assert.equal(segments[1].zero-segments[0].zero,48000*unit/T);
  assert.equal(segments[1].bars[0].beats,n);
  tr.stop();
}
const mixed = {text:'| C | (4/4) F | (6/8) G |', meter:'7/8', key:'C major', bpm:120, style:'rock', page:{}};
assert.deepEqual(timeline(mixed).map(({a,z})=>[a,z]),[[0,7],[7,11],[11,13]]);
assert.equal(cut(scaleScore(mixed,120),{a:6,z:12}).plan.length,2.75);
const tr = new Transport().load(mixed);
tr.play(0,{win:{a:6,z:12}});
assert.deepEqual([tr.leg.start,tr.leg.end],[3*T,8.5*T]);
tr.stop();
console.log('Count-in, repeat, selection, scale score in 5/8, 7/8, 9/8, 15/8, 6/8, 12/8, 4/4 and mixed metre');
