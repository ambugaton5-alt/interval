import test from 'node:test';
import assert from 'node:assert/strict';
import {kitScore} from './kit.mjs';
import {frame,frames,rate,slotOf} from './clock.mjs';
import {renderKit} from '../pressure/drums.mjs';
import {rms} from '../pressure/common.mjs';

test('Undertow leaves time to move each limb and closes every open hat',()=>{
  const notes=kitScore(),last=new Map();
  for(const [i,e] of notes.entries()){
    assert.equal(e.frame,frame(e.slot,e.ms));
    assert.ok(Number.isInteger(e.slot)&&e.v>0&&e.v<=1&&Math.abs(e.ms)<20);
    assert.ok(!i||e.frame>=notes[i-1].frame);
    assert.ok(e.lane==='K'?e.limb==='RF':e.lane==='P'?e.limb==='LF':['LH','RH'].includes(e.limb));
    if(last.has(e.limb))assert.ok(e.frame-last.get(e.limb)>.11*rate,e.limb+' at '+e.slot);
    last.set(e.limb,e.frame);
  }
  const hats=notes.filter(e=>['H','O','P'].includes(e.lane));
  for(const [i,e] of hats.entries())if(e.lane==='O'){
    assert.ok(['H','P'].includes(hats[i+1]?.lane));
    assert.ok(hats[i+1].slot-e.slot<=2);
  }
});

test('Undertow moves from one backbeat to two without filling the stops',()=>{
  const notes=kitScore();
  const bar=n=>notes.filter(e=>e.slot>=slotOf(n)&&e.slot<slotOf(n+1));
  const backbeat=n=>bar(n).filter(e=>e.lane==='S'&&e.v>.85).map(e=>e.slot%16);
  assert.equal(notes[0].slot,slotOf(5));
  assert.equal(notes.at(-1).slot,slotOf(28));
  for(const [n,cut] of [[8,10],[12,9],[16,8]])assert.ok(bar(n).every(e=>e.slot%16<cut));
  for(const n of [9,11,13,15]){
    assert.deepEqual(backbeat(n),[8]);
    const kicks=bar(n).filter(e=>e.lane==='K').map(e=>e.slot%16);
    for(const slot of [0,2,7,10])assert.ok(kicks.includes(slot));
  }
  for(let n=21;n<=27;n++)assert.deepEqual(backbeat(n),[4,12]);
});

test('Undertow rotates recorded hits and leaves a quiet break and coda',()=>{
  const hits=[],last=new Map();
  const channels=renderKit(kitScore(),frames,e=>hits.push(e));
  for(const e of hits){
    assert.notEqual(e.sample,last.get(e.lane));
    last.set(e.lane,e.sample);
  }
  for(const ch of channels){
    assert.equal(ch.length,frames);
    assert.ok(ch.every(x=>Number.isFinite(x)&&Math.abs(x)<1));
    const level=(bar,slot=0,length=16)=>rms(ch,frame(slotOf(bar,slot)),
      frame(slotOf(bar,slot+length))-frame(slotOf(bar,slot)));
    // Stop at the actual kick, which anticipates the next bar slightly.
    assert.equal(rms(ch,0,hits[0].frame),0);
    const lastBeat=frame(slotOf(16,12));
    const reentry=hits.find(e=>e.slot>=slotOf(17)).frame;
    assert.ok(rms(ch,lastBeat,reentry-lastBeat)<.002);
    assert.ok(level(17)<level(18)&&level(18)<level(19)&&level(19)<level(20));
    assert.ok(level(27)>level(21));
    assert.equal(level(29,0,64),0);
  }
});
