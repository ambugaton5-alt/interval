import {test} from 'node:test';
import assert from 'node:assert/strict';
import {centre,windowPower,slurs} from './recording.mjs';
import {keyPlan} from '../trio/piano.mjs';

test('Downmix keeps an opposed mic pair audible without modifying the original sample',()=>{
  for(const sr of [44100,48000])for(const balance of [-.96,.26,1,3.8]){
    const n=sr*.15,contact=28;
    const x=new Float32Array(2*(n+contact));
    for(let i=0;i<n;i++){
      const v=.07*Math.sin(i*2*Math.PI*523.25/sr);
      x[2*(i+contact)]=v;
      x[2*(i+contact)+1]=balance*v;
    }
    const dry=x.slice(),{l,r,mono}=windowPower(x,contact,n);
    const rms=Math.sqrt((l+r)/(2*n));
    const prepared=centre({x,contact,rms},{root:72},sr);
    const p=windowPower(prepared.x,contact,n);
    if(balance<0)assert.ok(mono < -30);
    assert.ok(p.mono> -1);
    assert.ok(Math.abs(10*Math.log10((p.l+p.r)/(l+r)))<1);
    assert.deepEqual(dry,x);
    assert.equal(prepared.contact,contact);
  }
});

test('Pedal catches a connected pair without following the keyboard into the next rest',()=>{
  const events=[[0,312],[300,650],[900,1300]].map(([frame,endFrame],id)=>({
    id,frame,endFrame,role:'piano',n:60+id
  }));
  const rate=1000;
  const pedals=slurs(events,rate);
  assert.equal(pedals.length,1);
  const plan=keyPlan({events,rate,pedals,frames:2000});
  assert.equal(plan[0].damp,415);
  assert.equal(plan[1].damp,650);
  assert.equal(plan[2].damp,1300);
});
