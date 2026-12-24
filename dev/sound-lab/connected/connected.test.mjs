import test from 'node:test';
import assert from 'node:assert/strict';
import {analyzeVoicing} from '../../corpus/theory.mjs';
import {score,bpm} from './score.mjs';
import {plan,open,frame} from './hand.mjs';
import {contact,travel} from './contact.mjs';
import {rate,rms} from '../pressure/common.mjs';

test('Night Shift has one hand position per sounding string across the whole score',()=>{
  const {events,seconds}=score();
  const times=new Set();
  assert.equal(bpm,96);
  assert.equal(events.length,155);
  for(const e of events){
    assert.ok(e.at>=0&&e.off<=seconds&&e.off>e.at);
    times.add(e.at);
    times.add(e.off);
    for(const m of e.move){
      assert.ok(m.at>e.at&&m.end>m.at&&m.end<=e.off);
      times.add(m.at);
      times.add(m.end);
    }
  }
  for(const at of times){
    const active=events.filter(e=>e.at<=at&&at<e.off);
    if(!active.length)continue;
    const fingers=open.map(()=>'x');
    for(const e of active){
      assert.equal(fingers[e.s],'x');
      fingers[e.s]=e.move.findLast(m=>m.end<=at)?.to??e.f;
    }
    const grip=fingers.join('.');
    const result=analyzeVoicing({tuning:'standard',grip});
    assert.ok(result.ok,grip);
    for(const e of active){
      assert.equal(result.notes.find(n=>n.string===6-e.s).midi,open[e.s]+fingers[e.s]);
    }
  }
});

test('the new hand rejects overlapping picks and slides past release before decoding',()=>{
  const e={at:.1,off:.4,s:1,f:3,v:.7};
  assert.throws(()=>plan([e,{...e,at:.2}],1),/Two fretted positions/);
  assert.throws(()=>plan([{...e,move:[{at:.2,end:.5,to:4}]}],1),assert.AssertionError);
  assert.throws(()=>plan([{...e,s:6}],1),assert.AssertionError);
});

test('hand stops are repeatable, decay into silence and retain a quieter lift',()=>{
  const sound=(type,ring)=>{
    const x=new Float32Array(rate);
    contact({at:.3,type,v:.6,ring},x);
    assert.ok(x.every(Number.isFinite));
    assert.ok(x.subarray(0,frame(.3)).every(v=>v===0));
    assert.ok(x.subarray(frame(.52)).every(v=>v===0));
    return x;
  };
  const hard=sound('slap',4),soft=sound('lift');
  assert.deepEqual(hard,sound('slap',4));
  assert.ok(rms(hard)>rms(soft)*3&&rms(soft)>.0001);
  assert.ok(rms(hard,frame(.375),frame(.04))>rms(soft,frame(.375),frame(.04)));
});

test('slide noise stays bounded even when the finger starts slowly',()=>{
  for(const duration of [.035,.12,.31]){
    const x=new Float32Array(rate);
    travel({s:1,hz:130.8,v:.93},{at:.25,end:.25+duration,to:5},3,x);
    assert.ok(x.every(v=>Number.isFinite(v)&&Math.abs(v)<.038));
    assert.ok(x.subarray(0,frame(.25)).every(v=>v===0));
    assert.ok(x.subarray(frame(.25+duration+.026)).every(v=>v===0));
    assert.ok(rms(x)>.00001);
  }
});
