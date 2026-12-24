import test from 'node:test';
import assert from 'node:assert/strict';
import {analyzeVoicing} from '../../corpus/theory.mjs';
import {convolver} from './speaker.mjs';
import {score,right} from './slow-burn.mjs';
import {drive,voices,preamp} from './drive.mjs';
import {plan,open} from '../connected/hand.mjs';
import {rate,rms} from '../pressure/common.mjs';

test('Measured route matches direct convolution across block seams including peak advance',()=>{
  const h=Float32Array.from({length:1536},(_,i)=>Math.sin(i*.1)*Math.exp(-i/114));
  const filter=convolver(h,32);
  const x=new Float32Array(12484);
  const impulses=[0,1,2527,2560,2561,4096,5122,12483];
  for(const i of impulses)x[i]=Math.cos(i*.01);
  const y=filter(x);
  for(let i=0;i<x.length;i++){
    let expected=0;
    for(const j of impulses)expected+=x[j]*(h[i+32-j]??0);
    assert.ok(Math.abs(y[i]-expected)<1e-6);
  }
  assert.ok(filter(new Float32Array(3200)).every(v=>v===0));
});

test('Slow Burn grips survive every release and slide. Both bends have enough tape.',()=>{
  const {events,seconds}=score();
  for(const at of new Set(events.flatMap(e=>[e.at,e.off,...e.move.map(m=>m.end)]))){
    const active=events.filter(e=>e.at<=at&&e.off>at);
    if(!active.length)continue;
    const frets=open.map(()=>'x');
    for(const e of active){
      assert.equal(frets[e.s],'x');
      frets[e.s]=e.move.findLast(m=>m.end<=at)?.to??e.f;
    }
    const grip=frets.join('.');
    assert.ok(analyzeVoicing({tuning:'standard',grip}).ok,grip);
  }
  const notes=plan(events,seconds);
  const bends=notes.filter(e=>e.take==='bend');
  assert.deepEqual(bends.map(e=>[e.root,e.position]),[[62,'suggested'],[64,'suggested']]);
  for(const e of bends)assert.ok((e.off-e.at)/rate>e.rise);
  assert.throws(()=>plan([{...events[0],bendIndex:566}],seconds),/recorded bend/);
  for(const line of right)for(const [,shape] of line){
    const grip=(shape==='m'?'0':shape).padEnd(6,'x');
    assert.ok(analyzeVoicing({tuning:'standard',grip}).ok,grip);
  }
});

test('Oversampled stages recover cleanly between stops and have no shared state',()=>{
  const x=Float32Array.from({length:rate*.4},(_,i)=>i<7200?.13*Math.sin(2*Math.PI*180*i/rate):0);
  for(const voice of voices.slice(2)){
    const y=preamp(x,voice);
    assert.ok(y.every(Number.isFinite)&&rms(y,200,5000)>.01);
    assert.ok(rms(y,14000)<.0001,voice);
    assert.deepEqual(preamp(x,voice),y);
  }
});

test('Both blues sounds keep pickup dynamics and unclipped quiet notes',async()=>{
  for(const voice of voices.slice(0,2)){
    const x=Float32Array.from({length:rate*.28},(_,i)=>.1*Math.sin(2*Math.PI*220*i/rate));
    const snapshot=x.slice();
    const high=await drive(x,voice);
    assert.deepEqual(x,snapshot);
    const low=await drive(x.map(v=>v*.1),voice);
    assert.ok(rms(high,4800)>rms(low,4800)*5);
    assert.ok(high.every(v=>Math.abs(v)<1));
  }
  await assert.rejects(drive(new Float32Array(480),'absent'));
});
