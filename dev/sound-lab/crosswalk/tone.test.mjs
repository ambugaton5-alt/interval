import test from 'node:test';
import assert from 'node:assert/strict';
import {tone} from './tone.mjs';
import {rate,rms} from '../pressure/common.mjs';

const frame=t=>Math.round(t*rate);
const level=(x,t)=>20*Math.log10(rms(x,frame(t),frame(.07)));
const sine=(t,hz)=>Math.sin(2*Math.PI*t*hz);

// A soft and a strong attack, a quickly fading high note, then a chord.
// The odd-sized final block must drain without inserting a new onset.
const pickup=Float32Array.from({length:4*rate+33},(_,i)=>{
  const t=(i%rate)/rate,n=Math.floor(i/rate);
  if(n>3||t>.61)return 0;
  const gain=[.024,.114,.073,.093][n]*Math.exp(-t*(n===2?4:1.27))*Math.min(1,t*220,(.61-t)*50);
  return gain*(n===3?.7*sine(t,196)+.52*sine(t,329.628)+.32*sine(t,493.883):sine(t,n===2?660:440));
});

function component(x,hz){
  let a=0,b=0;
  for(let i=0;i<frame(.1);i++){
    const p=2*Math.PI*i*hz/rate,v=x[frame(2.42)+i];
    a+=v*Math.cos(p);b+=v*Math.sin(p);
  }
  return 2*Math.hypot(a,b)/frame(.1);
}

test('the two clean voicings keep pick dynamics, pitch, tails and one frame count',async()=>{
  const original=pickup.slice();
  const soul=await tone(pickup,'neosoul'),funk=await tone(pickup,'funk');
  assert.deepEqual(pickup,original);
  for(const x of [soul,funk]){
    assert.ok(x instanceof Float32Array&&x.length===pickup.length);
    assert.ok(x.every(v=>Math.abs(v)<1));
    assert.ok(level(x,1.02)-level(x,.02)>10);
    for(const t of [.86,1.86,2.86,3.86])assert.ok(level(x,t)<-100);
    const fundamental=component(x,660);
    assert.ok(fundamental>.005&&fundamental>component(x,650)*8&&fundamental>component(x,670)*8);
    const colour=component(x,1320)/fundamental;
    assert.ok(colour>.035&&colour<.24);
  }
  const tail=x=>level(x,2.43)-level(x,2.01);
  assert.ok(tail(soul)>tail(funk)+2);
  assert.deepEqual(await tone(pickup,'neosoul'),soul);
});

test('reject unsupported styles or unusable pickup data before the amp',async()=>{
  await assert.rejects(tone(pickup,'metal'),RangeError);
  await assert.rejects(tone(new Float32Array([NaN]),'funk'),TypeError);
  await assert.rejects(tone([1,2],'neosoul'),TypeError);
});
