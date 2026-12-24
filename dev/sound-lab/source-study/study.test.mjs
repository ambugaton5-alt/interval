import test from 'node:test';
import assert from 'node:assert/strict';
import {bank} from '../pressure/pickup.mjs';
import {beat,rate,rms,frames} from '../pressure/common.mjs';
import {names,part} from '../pressure/score.mjs';
import {plan} from './native.mjs';
import {tone} from './tone.mjs';

const events=plan();

test('one six-string part keeps the rhythm, with the original clean melody',()=>{
  assert.equal(events.length,210);
  for(const [region] of names.entries()){
    const melody=region===2;
    const original=part(region,melody?1:0).events;
    const section=events.filter(e=>e.region===region);
    assert.equal(section.length,original.length);
    for(const [j,e] of section.entries()){
      const note=original[j];
      assert.equal(e.at,region*16+note.beat);
      assert.equal(e.n,note.n+(melody?0:12));
      assert.equal(e.duration,note.duration);
      assert.equal(e.v,note.v);
      assert.equal(e.palm,note.art==='palm');
      assert.ok(Math.abs(e.frame-e.at*beat)<.02*rate);
      if(melody)assert.equal(e.order,0);
    }
  }
});

test('every contact uses a recorded pitch on that string and fret',()=>{
  const strings=[40,45,50,55,59,64];
  for(const e of events){
    assert.ok(['lead','lead-takes'].includes(e.layer));
    const b=bank(e.layer),z=b.zones[e.zone];
    assert.equal(b.sr,rate);
    assert.equal(e.n,strings[e.str]+e.fr);
    assert.deepEqual([z.root,z.str,z.fret],[e.n,e.str,e.fr]);
    assert.ok(Math.abs(z.tune??0)<16);
  }
  const mutes=events.filter(e=>e.palm);
  assert.equal(mutes.length,35);
  assert.equal(mutes.filter(e=>e.kind==='palm').length,11);
  assert.equal(mutes.filter(e=>e.kind==='run').length,24);
});

test('chord contacts use different source audio and arrive in pick order',()=>{
  let pending=new Set(),last=-1,previous;
  for(const e of events){
    const b=bank(e.layer),z=b.zones[e.zone],id=b.parts[z.part].file+'/'+z.start;
    if(!e.order)pending.clear();
    assert.ok(e.frame>last&&e.frame<frames);
    assert.equal(pending.size,e.order);
    assert.ok(!pending.has(id));
    assert.notEqual(previous,id);
    pending.add(id);
    previous=id;
    last=e.frame;
  }
});

test('driven amp keeps the stronger attack louder, preserves decay and settles at rest',async()=>{
  const src=new Float32Array(rate*2);
  for(let i=0;i<.45*rate;i++){
    const t=i/rate;
    const v=.21*Math.exp(-3*t)*(Math.sin(2*Math.PI*110*t)+.42*Math.sin(2*Math.PI*165*t));
    src[i]=v*.36;
    src[rate+i]=v;
  }
  for(const high of [false,true]){
    const x=await tone(src,high);
    assert.equal(x.length,src.length);
    assert.ok(x.every(Number.isFinite));
    const level=t=>rms(x,Math.round(t*rate),4800);
    assert.ok(level(1.02)>1.4*level(.02));
    assert.ok(level(1.02)>1.35*level(1.30));
    assert.ok(level(1.02)>.001);
    assert.ok(level(1.89)<level(1.02)*.001);
  }
});
