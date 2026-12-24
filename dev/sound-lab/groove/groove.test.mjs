import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {at,riff,strokes,kitScore,lift} from './score.mjs';
import {guitar,bass} from './players.mjs';
import {impulse} from './cabinet.mjs';
import {timing,response,contrast} from './check.mjs';
import {amp} from './amp.mjs';
import {rate,rms} from '../pressure/common.mjs';
import {melody} from './melody.mjs';
import {plan} from '../connected/hand.mjs';

test('The two-bar phrase repeats, then the hands add pickups over the old foot pattern',()=>{
  const kit=kitScore();
  const bassNotes=bass().notes;
  const slots=(b,lane)=>kit.filter(h=>h.bar===b&&h.lane===lane&&h.v>.5).map(h=>h.i);
  for(let b=1;b<=8;b++)assert.deepEqual(riff(b),riff(b%2?1:2));
  for(let b=3;b<=24;b++){
    assert.deepEqual(slots(b,'K'),[10,20].includes(b)?[0,3,6]:[0,3,6,10,12]);
    assert.deepEqual(slots(b,'S'),lift(b)?[4,12]:b===10?[8,13,15]:[8]);
    assert.deepEqual(riff(b).filter(row=>row[4]==='pickup').map(row=>row[0]),b>=21?[2,9]:[]);
  }
  for(const hit of kit.filter(h=>h.lane==='K')){
    const note=bassNotes.find(e=>e.bar===hit.bar&&e.i===hit.i);
    assert.ok(note&&note.start-hit.frame>=0&&note.start-hit.frame<=.0041*rate);
  }
  for(const limb of ['LH','RH','LF','RF']){
    const hand=kit.filter(h=>h.limb===limb);
    for(let j=1;j<hand.length;j++)assert.ok(hand[j].frame-hand[j-1].frame>rate*.1);
  }
});

test('Both hands cycle distinct picked takes with a real rest around the backbeat',()=>{
  const [left,right]=[0,1].map(c=>guitar(c).notes);
  assert.equal(left.length,right.length);
  assert.ok(left.every((e,i)=>e.id!==right[i].id));
  for(const notes of [left,right]){
    const low=notes.filter(e=>e.n===36);
    assert.equal(new Set(low.map(e=>e.id)).size,4);
    assert.ok(low.every(e=>e.root===36));
    assert.ok(!notes.some(e=>e.bar===19));
    for(const s of [0,1]){
      const string=notes.filter(e=>e.s===s);
      for(const [j,e] of string.entries()){
        assert.ok(e.stop>e.start&&Math.abs(e.n-e.root)<=2);
        if(j)assert.ok(e.start-string[j-1].stop>192);
        if(e.i===6&&!lift(e.bar))assert.ok(e.stop<at(e.bar,8,-35));
        if(e.slide)assert.equal(string[j+1].n,e.n+e.slide.by);
      }
    }
  }
});

test('The lead restates the same question before changing its ending',()=>{
  const {events,seconds}=melody();
  const notes=plan(events,seconds);
  assert.ok(notes.some(e=>e.take==='vib'));
  assert.deepEqual(notes.slice(0,8).map(e=>e.root),notes.slice(15,23).map(e=>e.root));
  assert.notEqual(notes.at(-1).root,notes[14].root);
});

const skip=existsSync('dev/sound-lab/out/06/gain/response.f32')?false:'Needs the local 06 measurement';
test('Both cabinet curves support C2 without a large step to the fifth',{skip},()=>{
  for(const c of [0,1]){
    const h=impulse(c);
    assert.ok(h.every(Number.isFinite));
    assert.ok(response(h,65.41)>-5&&response(h,98)-response(h,65.41)<6);
    assert.ok(response(h,130.81)<6&&response(h,12000)<-28);
    assert.ok(rms(h,1472)<.0001);
  }
});

test('The reamped downbeats beat the lighter palms and leave the snare exposed',{skip},()=>{
  const events=strokes().filter(e=>e.bar<=4);
  const pair=[0,1].map(c=>amp(guitar(c,events,at(5)).di,c));
  const {accentDB,lagMs}=contrast(timing(pair,events));
  assert.ok(accentDB.every(v=>v>1));
  assert.ok(lagMs[0]>=0&&lagMs[1]<=10);
  for(const x of pair)for(let b=1;b<=4;b++){
    // The mechanical lift is still audible at the backbeat. Require
    // 30 dB of space there and 60 dB after its short decay.
    const struck=rms(x,at(b,6),2400);
    assert.ok(rms(x,at(b,8),2400)<.0316*struck);
    assert.ok(rms(x,at(b,8.75),2400)<.001*struck);
  }
});
