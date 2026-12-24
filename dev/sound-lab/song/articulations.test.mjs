import assert from 'node:assert/strict';
import test from 'node:test';
import {prepareTouch,tuneShort} from './articulations.mjs';
import {createBand} from '../live/clock.mjs';
const source=(freq=110)=>Float32Array.from({length:25000},(_,i)=>
  i<1056?0:.15*Math.cos(2*Math.PI*freq*(i-1056)/44100));

test('recover a sharp staccato with the correct sign and keep four milliseconds before the attack',()=>{
  const x=source(110*2**(15/1200));
  const take=prepareTouch(x,{art:'stac',n:45,rr:1});
  assert.ok(Math.abs(take.tune+15)<=1);
  assert.ok(Math.abs(take.contact-192)<=1);
  assert.equal(take.skip,880);
  assert.ok(take.left.every(Number.isFinite));
  assert.throws(()=>tuneShort(new Float32Array(22000),45),/Unstable/);
});

test('ghost, short and release are different recordings and an unpitched stroke needs no pitch correction',()=>{
  const x=source(90);
  const ghost=prepareTouch(x,{art:'ghost',n:28,rr:2});
  const release=prepareTouch(x,{art:'rel',n:28,rr:2});
  assert.equal(ghost.tune,0);
  assert.equal(release.skip,0);
  assert.ok(ghost.left.length<release.left.length);
  assert.throws(()=>prepareTouch(x,{art:'slide',n:28}),/complete/);
  assert.throws(()=>prepareTouch(new Float32Array(23000),{art:'ghost',n:28}),/Silent/);
});

function fixture(){
  const event={beat:0,lane:'bass',n:28,velocity:.75,group:0,duration:.5,key:0,technique:'regular',lifts:[1]};
  const sample={root:28,trim:1,layer:1,contact:0,left:new Float32Array(48000)};
  return {rate:48000,bars:[{}],beats:4,bpm:120,groups:[[0]],commands:[event],
    samples:[sample,{...sample,art:'rel',left:source()}]};
}
function play(bank){
  const band=createBand(bank,48000);
  assert.ok(band.start({revision:1,bpm:120,first:0,last:1}));
  const out=Array.from({length:5},()=>new Float32Array(64000));
  band.render(...out);
  return out[0];
}

test('the owner plays one lift in open space, with no detached lift after a retrigger',()=>{
  const bank=fixture(),sounding=play(bank);
  assert.ok(sounding.subarray(0,12000).every(v=>v===0));
  assert.ok(sounding.subarray(12000,16000).some(v=>Math.abs(v)>.005));
  bank.commands.push({...bank.commands[0],beat:.38,lifts:undefined,key:1});
  assert.ok(play(bank).every(v=>v===0));
  bank.commands[1].beat=.57;
  assert.ok(play(bank).every(v=>v===0));
});

test('reject a missing release, the wrong pitch and a regular note marked as a recorded ghost',()=>{
  const bank=fixture();
  bank.commands[0].lifts=[7];
  assert.throws(()=>play(bank),/release/);
  bank.commands[0].lifts=[1];
  bank.samples[1].root=33;
  assert.throws(()=>play(bank),/release/);
  bank.commands[0].technique='ghost';
  assert.throws(()=>play(bank),/bass command/);
});
