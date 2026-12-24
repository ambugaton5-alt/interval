import test from 'node:test';
import assert from 'node:assert/strict';
import {part,names} from './score.mjs';
import {metal} from '../voices/range.mjs';
import {analyzeVoicing} from '../../corpus/theory.mjs';
import {beat} from './common.mjs';

test('verify every grip including the notes that carry over on either guitar',()=>{
  for(const region of names.keys())for(const side of [0,1]){
    const active=Array(8).fill(null);
    let latest=-1;
    for(const e of part(region,side).events){
      const start=e.beat+e.offsetMs*48/beat;
      assert.ok(start>latest&&start<16&&e.v>0&&e.v<=1);
      latest=start;
      for(const [i,a] of active.entries())if(a&&a.beat+a.duration<=start)active[i]=null;
      assert.ok(!active[e.str],JSON.stringify(e));
      active[e.str]=e;
      const grip=active.map(s=>s?.fr??'x').join('.');
      const r=analyzeVoicing({tuning:'eightString',grip});
      assert.ok(r.ok,region+' '+side+' '+grip);
      assert.equal(r.notes.find(n=>n.string===8-e.str)?.midi,e.n);
    }
  }
});
test('hold Below Zero fixed and move the returning right side up an octave',()=>{
  for(const side of [0,1])assert.deepEqual(part(1,side),metal(side));
  assert.deepEqual(part(3,0).events.map(e=>e.n+12),part(3,1).events.map(e=>e.n));
  for(const side of [0,1]){
    const last=part(4,side).events.slice(-3);
    assert.deepEqual(last.map(e=>e.n),[30,37,42]);
    assert.ok(last.every(e=>e.beat===14&&e.duration>1.9));
  }
});
