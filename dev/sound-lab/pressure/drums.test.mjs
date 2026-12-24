import test from 'node:test';
import assert from 'node:assert/strict';
import {beat,frames,rate,rms} from './common.mjs';
import {drumScore,drums} from './drums.mjs';
import {metal} from '../voices/range.mjs';
import {part} from './score.mjs';

test('Pressure leaves both hands and feet enough time to move',()=>{
  const last=new Map(),notes=drumScore();
  for(const {slot,lane,limb,ms,v,frame} of notes){
    assert.ok(Number.isInteger(slot)&&slot>=0&&slot<320);
    assert.ok(v>0&&v<=1&&Math.abs(ms)<20);
    assert.equal(frame,Math.round(slot*beat/4+ms*rate/1000));
    assert.ok(['LH','RH','LF','RF'].includes(limb));
    assert.equal(limb.endsWith('F'),lane==='K'||lane==='P');
    if(last.has(limb))assert.ok(frame-last.get(limb)>.11*rate,limb+' at '+slot);
    last.set(limb,frame);
  }
  assert.equal(last.size,4);
  const hats=notes.filter(e=>['O','P','H'].includes(e.lane));
  for(const [i,e] of hats.entries())if(e.lane==='O'){
    assert.ok(['H','P'].includes(hats[i+1]?.lane));
    assert.ok(hats[i+1].slot-e.slot<=2);
  }
});

test('Below Zero locks to the picks and opens into a quiet four bars',()=>{
  const notes=drumScore();
  const kicks=notes.filter(e=>e.lane==='K');
  assert.equal(kicks.length,101);
  for(const part of [metal(0),metal(1)]){
    const onsets=new Set(part.events.map(e=>64+e.beat*4));
    assert.deepEqual(kicks.filter(e=>e.slot>=64&&e.slot<128).map(e=>e.slot),[...onsets]);
  }
  assert.ok(notes.some(e=>e.lane==='S'&&e.v<.3));
  assert.ok(notes.some(e=>e.lane==='S'&&e.v>.95));
  const middle=notes.filter(e=>e.slot>=128&&e.slot<192);
  assert.ok(middle.every(e=>e.v<.9));
  assert.ok(middle.some(e=>e.lane==='P')&&middle.some(e=>e.lane==='R'));
  assert.ok(notes.every(e=>e.slot<=312));
  assert.deepEqual(notes.filter(e=>e.slot===312).map(e=>e.lane).sort(),['C0','C1','K']);
  for(const lane of ['T','M','F'])assert.ok(notes.some(e=>e.slot>=304&&e.lane===lane));
});

test('both guitars meet the kick at each heavy chord, with room for the pickup notes',()=>{
  const kicks=new Map(drumScore().filter(e=>e.lane==='K').map(e=>[e.slot,e]));
  for(const section of [0,1,3,4])for(const side of [0,1]){
    const events=part(section,side).events;
    const first=new Map();
    for(const e of events)if(!first.has(e.beat))first.set(e.beat,e);
    for(const [at,e] of first){
      const slot=64*section+at*4;
      if(events.filter(x=>x.beat===at).length<2)continue;
      assert.ok(kicks.has(slot),'Missing kick at '+slot);
      assert.ok(Math.abs(e.offsetMs-kicks.get(slot).ms)<12,'Late attack at '+slot);
    }
  }
});

test('real 06 kit rotates takes, closes hats and rings into a stereo tail',()=>{
  const notes=[];
  const [left,right]=drums(e=>notes.push(e));
  const last=new Map();
  for(const [i,e] of notes.entries()){
    assert.ok(e.length>0&&e.gain>0&&e.frame+e.length<=frames);
    assert.notEqual(e.sample,last.get(e.lane),'repeated take at '+e.slot);
    last.set(e.lane,e.sample);
    if(e.lane==='O'){
      const close=notes.slice(i+1).find(x=>x.lane==='P'||x.lane==='H');
      assert.equal(e.frame+e.length,close.frame+Math.round(.021*rate));
    }
  }
  const takes=lane=>new Set(notes.filter(e=>e.lane===lane).map(e=>e.sample)).size;
  assert.ok(takes('K')>=5&&takes('S')>=10&&takes('H')>=5);
  assert.equal(frames,Math.round(80*rate*60/112)+2*rate);
  assert.notDeepEqual(left.subarray(0,12000),right.subarray(0,12000));
  const section=i=>Math.round(i*16*beat);
  for(const ch of [left,right]){
    assert.ok(ch instanceof Float32Array);
    assert.equal(ch.length,frames);
    assert.ok(ch.every(x=>Number.isFinite(x)&&Math.abs(x)<1));
    assert.equal(ch[0],0);
    const volume=i=>rms(ch,section(i),section(i+1)-section(i));
    assert.ok(volume(2)<.75*Math.min(volume(1),volume(3)));
    assert.ok(rms(ch,section(5),rate)>.0001);
    assert.ok(rms(ch,frames-2400)<.0001);
    assert.ok(ch.at(-1)===0);
  }
});
