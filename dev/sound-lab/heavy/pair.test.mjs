import test from 'node:test';
import assert from 'node:assert/strict';
import {createBand} from '../live/clock.mjs';
import {shapeMute} from './score.mjs';

const pcm=(hz,n=40000)=>Float32Array.from({length:n},(_,i)=>.2*Math.sin(i*2*Math.PI*hz/48000));
const sample=player=>({str:0,fret:0,root:40,art:'ring',player,trim:1,left:pcm(82+player)});
function fixture(){
  const notes=[0,1].map(player=>({beat:0,key:player,lane:'guitar',player,str:0,fr:0,n:40,art:'ring',
    offsetMs:2+player,duration:1,velocity:.8,takes:[player],opening:1,returnGain:1}));
  return {amplified:true,electric:true,paired:true,rate:48000,bpm:100,beats:4,
    bars:[{stops:[[1.5,2]]}],samples:[sample(0),sample(1)],groups:[],commands:notes};
}
function play(bank,n,block=n,rate=48000){
  const engine=createBand(bank,rate);
  assert.ok(engine.start({bpm:100,revision:1,first:0,last:1,once:true}));
  const out=Array.from({length:9},()=>new Float32Array(n).fill(NaN));
  for(let i=0;i<n;i+=block)engine.render(...out.map(x=>x.subarray(i,i+block)));
  assert.ok(out.every(x=>x.every(Number.isFinite)));
  assert.equal(engine.status.overruns,0);
  return out;
}
test('the other guitarist cannot shorten, release or steal the same string',()=>{
  const b=fixture();
  const original=play(b,42000);
  b.commands.push({...b.commands[0],key:2,beat:.25,duration:.125});
  const extra=play(b,42000);
  assert.notDeepEqual(extra[4],original[4]);
  assert.deepEqual(extra[6],original[6]);
  assert.deepEqual(extra[8],original[8]);
  assert.ok(extra[7][18000]===0&&extra[8][18000]>.5);
});
test('each return is owned and the clock rejects a cross-wired take or invalid level',()=>{
  for(const change of [{takes:[1]},{returnGain:NaN},{player:2},{opening:-1},{lead:true}]){
    const b=fixture();
    Object.assign(b.commands[0],change);
    assert.throws(()=>createBand(b,48000),/owner/);
  }
});
test('paired control signals, the post-room cut and end are invariant to callback size',()=>{
  for(const rate of [44100,48000]){
    const n=rate*3;
    const a=play(fixture(),n,128,rate),b=play(fixture(),n,517,rate);
    assert.deepEqual(a,b);
    assert.ok(a[5].subarray(.9*rate,1.2*rate).every(v=>v===0));
    for(const x of a)assert.ok(x.subarray(rate*2.4).every(v=>v===0));
  }
});
test('derived mutes preserve source identities and energy across the palm opening',()=>{
  const palm={...sample(0),id:'mute',contact:96,left:pcm(83,14400)};
  const ring={...sample(0),id:'ring'};
  const prior=palm.left.slice();
  const shapes=Array.from({length:16},(_,i)=>shapeMute(palm,ring,0,i));
  for(const s of shapes){
    assert.deepEqual(s.parents,['mute','ring']);
    assert.equal(s.contact,96);
    const level=Math.sqrt(s.left.subarray(0,4800).reduce((a,v)=>a+v*v,0)/4800)*s.trim;
    assert.ok(Math.abs(level-.078)<1e-6);
  }
  assert.notDeepEqual(shapes[0].left,shapes[15].left);
  assert.deepEqual(prior,palm.left);
});
