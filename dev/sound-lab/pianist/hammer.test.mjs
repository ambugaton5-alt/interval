import {test} from 'node:test';
import assert from 'node:assert/strict';
import {keyPlan} from '../trio/piano.mjs';
import {hammers} from './hammer.mjs';

function fixture({rate=48000,n=64,lift=.012,v=.49,pedal=false,elapsed=.31}={}){
  const f=t=>Math.round(t*rate);
  const score={rate,frames:f(2),events:[
    {role:'piano',n,frame:f(.1),endFrame:f(.1+elapsed-lift),v:.62,id:0},
    {role:'piano',n:65,frame:f(.1+elapsed),endFrame:f(1.4),v,id:1}
  ],pedals:pedal?[{id:0,frame:f(.15),endFrame:f(.90)}]:[]};
  const plan=keyPlan(score);
  const contact=()=>hammers(score)(plan[1],1,plan);
  return {contact,start:plan[1].frame};
}

function first(options){
  const {contact,start}=fixture(options);
  return contact()?.filter(0,start,1)??1;
}

test('A connected finger softens the edge independently of the velocity layer',()=>{
  const gap=first({lift:.095});
  assert.ok(first({lift:0})<gap);
  assert.equal(first({lift:-.012}),first({lift:.012}));
  assert.equal(first({n:50}),gap);
  assert.equal(first({elapsed:.026,lift:.008}),gap);
  assert.ok(first({v:.32})<first({v:.54}));
  assert.equal(first({v:.81,lift:.095}),1);
});

test('A quick return hears the same strings through the pedal, a detached return does not',()=>{
  const dry=first({n:65,lift:.16});
  const caught=first({n:65,lift:.16,pedal:true});
  const short=first({n:65,lift:.02});
  assert.ok(caught<short&&short<dry);
  assert.equal(first({n:60,lift:.16,pedal:true}),dry);
});

test('Contact is repeatable, stereo independent and over before the held body',()=>{
  for(const rate of [44100,48000,96000]){
    const {contact,start}=fixture({rate,v:.32});
    const a=contact(),b=contact();
    assert.ok(a.end-start<=Math.ceil(.102*rate));
    for(let i=start-60;i<a.end;i++){
      const value=Math.sin((i-start)*2*Math.PI*521/rate);
      const x=a.filter(0,i,value);
      assert.equal(x,b.filter(0,i,value));
      assert.equal(a.filter(1,i,0),0);
      if(i===a.end-1)assert.ok(Math.abs(x-value)<1e-6);
    }
  }
});
