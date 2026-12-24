import test from 'node:test';
import assert from 'node:assert/strict';
import {voices} from './chains.mjs';
import {pieces} from './music.mjs';
import {metal} from './range.mjs';
import {analyzeVoicing} from '../../corpus/theory.mjs';

test('ten distinct signal chains cover each part with at least two alternatives',()=>{
  assert.equal(voices.length,10);
  for(const key of ['name','id','chain'])
    assert.equal(new Set(voices.map(v=>JSON.stringify(v[key]))).size,10,key);
  for(const phrase of [...pieces,metal()]){
    assert.ok(voices.filter(v=>v.phrase===phrase.id).length>=2);
    assert.ok(60/phrase.bpm<1,'Maximum feedback delay');
  }
  assert.deepEqual(voices.filter(p=>p.highGain).map(p=>p.id),['iron','fault']);
  assert.deepEqual(voices.filter(p=>p.tight).map(p=>p.id),['fault']);
  assert.deepEqual(new Set(voices.map(p=>p.fx)),new Set(['echo','slap','chorus','tremolo']));
  for(const v of voices){
    for(const key of ['drive','tone','space','mix'])assert.ok(v[key]>=0&&v[key]<=100);
    if(v.fx==='slap')assert.ok(v.delay>0&&v.delay*1.15<1000);
    if(v.clip)assert.ok(Number.isFinite(v.bias)&&v.clip>0);
    assert.ok(v.amp>0&&v.low>0&&v.low<v.body[0]&&v.focus[0]<v.top&&v.top<24000);
  }
});

test('Below Zero uses playable eight-string grips with independent pick offsets and dynamics',()=>{
  const [a,b]=[metal(),metal(1)];
  assert.equal(a.events.length,51);
  assert.equal(b.events.length,a.events.length);
  assert.equal(Math.min(...a.events.map(e=>e.n)),30);
  for(const [i,e] of a.events.entries()){
    const other=b.events[i];
    assert.deepEqual([e.beat,e.str,e.n,e.art],[other.beat,other.str,other.n,other.art]);
    const r=analyzeVoicing({tuning:'eightString',grip:e.grip.padEnd(8,'x')});
    assert.ok(r.ok);
    assert.equal(r.notes.find(n=>n.string===8-e.str)?.midi,e.n);
    assert.notEqual(Math.round(e.offsetMs*48),Math.round(other.offsetMs*48));
    assert.notEqual(e.v,other.v);
    if(e.art==='palm')assert.equal(e.n,30);
  }
  for(const {events,bpm} of [a,b])for(const [i,e] of events.entries()){
    const next=events.slice(i+1).find(x=>x.str===e.str);
    if(next)assert.ok(e.beat+e.duration<=next.beat+next.offsetMs*bpm/60000);
    assert.ok(e.v>0&&e.v<=1&&e.duration>0);
  }
});
