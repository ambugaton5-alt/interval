import test from 'node:test';
import assert from 'node:assert/strict';
import {rms} from '../pressure/common.mjs';
import {tinePlan,tines} from './tines.mjs';

const key=(id,n,v,frame,endFrame)=>({role:'tines',id,n,v,frame,endFrame});
const mono=([l,r])=>l.map((v,i)=>(v+r[i])*.5);

test('The Stage 73 changes recorded touch as well as level and folds safely to mono',()=>{
  const rate=48000;
  const events=[.22,.42,.64,.8,.94].map((v,i)=>key(i,62,v,rate*i,rate*i+24000));
  const {pcm,log}=tines({rate,frames:5*rate,events});
  const mix=mono(pcm);
  assert.deepEqual(log.map(e=>e.source.layer),[1,2,3,4,5]);
  assert.equal(new Set(log.map(e=>e.source.offset)).size,5);
  let last=0;
  for(const e of log){
    const level=rms(mix,e.frame,7200);
    assert.ok(level>last*1.12);
    assert.ok(Math.abs(level/e.source.target-1)<.09);
    assert.ok(rms(mix,e.frame,96)>1e-4);
    assert.ok(mix.subarray(e.stop,e.frame+rate).every(x=>x===0));
    last=level;
  }
  const side=pcm[0].map((v,i)=>(v-pcm[1][i])*.5);
  assert.ok(rms(side)>.055*rms(mix)&&rms(side)<.14*rms(mix));
  assert.ok(pcm[0].every((x,i)=>x*pcm[1][i]>=0));
});

test('A pedal release cannot damp the later strike in the same slot',()=>{
  for(const rate of [44100,48000]){
    const strike=key('held',69,.58,12000,50100);
    const first=key('early',69,.43,1200,5500);
    const score={rate,frames:2*rate,events:[strike,first,{role:'guitar'}],
      pedals:[{id:'lift',frame:3000,endFrame:28164}]};
    const {log:[a,b],pcm}=tines(score);
    const solo=tines({...score,events:[strike]});
    assert.equal(a.pedal,'lift');
    assert.equal(a.replacedBy,b.id);
    assert.equal(a.damp,b.frame);
    assert.equal(a.handle.slot,b.handle.slot);
    assert.equal(b.handle.generation,a.handle.generation+1);
    assert.ok(a.stop>12000&&a.stop<28164);
    assert.equal(b.damp,strike.endFrame);
    for(let k=0;k<2;k++){
      assert.deepEqual(pcm[k].subarray(a.stop),solo.pcm[k].subarray(a.stop));
      assert.ok(rms(pcm[k],29000,9000)>.001);
      assert.ok(pcm[k].subarray(b.stop).every(v=>v===0));
    }
  }
});

test('Retired key-ups leave a later hammer alone after the player changes slots',()=>{
  const events=[key('left',45,.35,0,8000),key('a',64,.45,500,18000),
    key('b',64,.59,9500,39000),key('c',64,.65,22000,46000)];
  const [left,a,b,c]=tinePlan({rate:48000,frames:72000,events});
  assert.equal(left.handle.slot,b.handle.slot);
  assert.notEqual(a.handle.slot,b.handle.slot);
  assert.equal(a.damp,b.frame);
  assert.equal(b.damp,c.frame);
  assert.equal(c.damp,46000);
  assert.ok(left.source.contact>0);
  assert.ok(Math.abs(left.source.skip-left.source.contact)<1e-6);
});

test('Lifting and immediately repeating a key retires the old tail within 32 ms',()=>{
  const events=[key('early',59,.56,0,10000),key('late',59,.76,10000,36000)];
  const [a,b]=tinePlan({rate:48000,frames:48000,events:events.reverse()});
  assert.equal(a.damp,b.frame);
  assert.equal(a.stop,b.frame+1536);
  assert.equal(b.damp,36000);
  assert.ok(b.stop>36000);
});

test('Treble layer gaps keep the pitch group, expose the substitute and preserve touch',()=>{
  const events=[.59,.71,.87,.98].map((v,i)=>key(i,i===3?81:71,v,i*12000,i*12000+3000));
  const score={rate:44100,frames:52000,events};
  const rows=tinePlan(score);
  assert.deepEqual(rows.map(e=>e.source.root),[71,71,71,81]);
  assert.deepEqual(rows.map(e=>e.source.substituted),[true,true,false,true]);
  assert.deepEqual(rows.map(e=>e.source.layer),[2,3,3,3]);
  assert.equal(rows[1].source.offset,rows[2].source.offset);
  assert.ok(rows[1].source.gain<rows[2].source.gain);
  assert.throws(()=>tinePlan({...score,events:[events[0],events[0]]}),/Duplicate/);
  assert.throws(()=>tinePlan({...score,events:[key('bad',64,.6,200,100)]}),/Bad time/);
  assert.throws(()=>tinePlan({...score,events:[key('bad',12,.6,0,100)]}),/Bad tine/);
  assert.throws(()=>tinePlan({...score,frames:100000,events:[key('short',96,.6,0,98000)]}),/Short tine/);
});
