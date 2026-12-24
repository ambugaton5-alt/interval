import assert from 'node:assert/strict';
import test from 'node:test';
import {eq,oversample,heavy} from './amp.mjs';
import {rate,rms} from './common.mjs';
import {bassScore} from './bass.mjs';

test('compensate for both 4x filters, including DC and high guitar partials',()=>{
  const x=new Float32Array(rate);
  x[500]=1;
  const impulse=oversample(x,u=>u);
  assert.equal(impulse.indexOf(Math.max(...impulse)),500);
  assert.ok(Math.abs(1-impulse.reduce((s,y)=>s+y,0))<.0001);
  for(const f of [100,4000,9000]){
    const y=x.map((_,i)=>Math.sin(2*Math.PI*f*i/rate));
    const out=oversample(y,u=>u);
    for(let j=100;j<out.length-100;j++)assert.ok(Math.abs(out[j]-y[j])<.0002);
  }
});

test('reject the folded third harmonic of a 10 kHz clipping probe',()=>{
  const x=Float32Array.from({length:rate},(_,i)=>Math.sin(2*Math.PI*10000*i/rate));
  const drive=u=>Math.tanh(5*u);
  function at18k(y){
    let a=0,b=0;
    for(let i=480;i<rate-480;i++){
      const w=2*Math.PI*18000*i/rate;
      a+=y[i]*Math.cos(w);b+=y[i]*Math.sin(w);
    }
    return Math.hypot(a,b);
  }
  assert.ok(at18k(oversample(x,drive))<.008*at18k(x.map(drive)));
});

test('amp stages are finite, block DC, keep the low string and stop with the hand',()=>{
  const x=Float32Array.from({length:24000},(_,i)=>.11*Math.sin(2*Math.PI*46.25*i/rate));
  assert.ok(rms(eq(x.map(()=>1),['hp',36,.68]),12000)<.00001);
  const hand=x.map((_,i)=>i<12000?1:0);
  for(const v of [0,1])for(const c of [0,1]){
    const a=heavy({di:x,hand,palm:hand},c,v);
    assert.ok(a.every(Number.isFinite));
    assert.ok(rms(a,500,11000)>.12);
    assert.ok(rms(a,16000)<1e-7);
  }
});
test('one bass player stays within the local recorded range and lifts before the next note',()=>{
  const line=bassScore();
  assert.equal(line.length,96);
  for(const [i,e] of line.entries()){
    assert.ok(e.n>=23&&e.n<=64&&e.gate>0);
    if(i)assert.ok(line[i-1].slot+line[i-1].gate<e.slot);
  }
});
