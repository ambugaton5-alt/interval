import test from 'node:test';
import assert from 'node:assert/strict';
import {rate,rms} from '../pressure/common.mjs';
import {rhythm} from './rhythm.mjs';

const note=(id,frame,n=38,v=.65,len=18000)=>({id,role:'bass',frame,endFrame:frame+len,n,v});
const hit=(id,frame,lane,v=.43)=>({id,role:'drums',frame,lane,v});
const silent=x=>x.every(v=>v===0);

test('The upright stops on the written frame and keeps a new pluck independent',()=>{
  const frames=128000;
  const events=[0,1,2,3].map(i=>note('b'+i,1000+32000*i));
  const {bass:[x,y],drums,log}=rhythm({rate,frames,events});
  assert.equal(new Set(log.map(e=>e.sample)).size,4);
  assert.deepEqual(x,y);
  assert.notEqual(x,y);
  assert.ok(drums.every(silent)&&silent(x.subarray(0,1000)));
  for(const [j,e] of log.entries()){
    assert.equal(e.frame,events[j].frame);
    assert.equal(e.off,events[j].endFrame);
    assert.ok(rms(x,e.frame,2400)>.01);
    assert.ok(rms(x,e.off-240,240)<.001);
    assert.ok(silent(x.subarray(e.off,log[j+1]?.frame)));
  }
});

test('Three upright dynamics and whole recorded sustains survive the high end of the line',()=>{
  const events=[.44,.65,.84].map((v,j)=>note(j,108000*j,51,v,100800));
  const {bass:[x],log}=rhythm({rate,frames:324000,events});
  assert.equal(new Set(log.map(e=>e.layer)).size,3);
  assert.ok(log.every(e=>Math.abs(e.root-e.n)<=3));
  const levels=log.map(e=>rms(x,e.frame,4608));
  assert.ok(levels[0]<levels[1]&&levels[1]<levels[2]);
  for(const e of log)assert.ok(rms(x,e.frame+92000,4800)>1e-6);
  assert.throws(()=>rhythm({rate,frames:400000,events:[note('long',0,43,.61,390000)]}),/complete upright/);
});

test('Kit attack is timed from the recorded contact and brush taps ring into silence',()=>{
  const events=['K','P','Z','S','X','R','C'].map((p,j)=>hit('h'+j,1800+j*96000,p));
  const {bass,drums:[left,right],log}=rhythm({rate,frames:7*96000,events});
  assert.ok(bass.every(silent));
  for(const [j,e] of log.entries()){
    assert.equal(e.source,e.lane==='Z'?'perc':'jazz');
    assert.equal(e.frame,events[j].frame);
    assert.equal(e.start+e.contact-e.skip,e.frame);
    const bins=Array.from({length:48},(_,i)=>{
      const at=e.frame-720+i*48;
      return Math.hypot(rms(left,at,48),rms(right,at,48));
    });
    const onset=bins.findIndex(v=>v>.33*Math.max(...bins))-15;
    assert.ok(Math.abs(onset)<=2,e.lane+' onset '+onset);
    for(const x of [left,right]){
      assert.ok(rms(x,e.frame,4320)>.001);
      assert.ok(silent(x.subarray(e.off,log[j+1]?.start)));
    }
  }
});

test('Kit and bass survive an absent pianist with identical timing, takes and audio',()=>{
  const events=[hit('kick',0,'K'),note('one',0),hit('foot',32000,'P'),
    hit('tap',32000,'Z'),note('three',64000,41),hit('tap2',96000,'Z')];
  const score={rate,frames:128000,events};
  const alone=rhythm(score);
  const full=rhythm({...score,events:[...events,{role:'piano',id:'key',frame:0}]});
  assert.deepEqual(full,alone);
  const brush=full.log.filter(e=>e.lane==='Z');
  assert.notEqual(brush[0].sample,brush[1].sample);
  assert.throws(()=>rhythm({...score,events:[hit('bad',400,'unknown')]}),/Missing trio lane/);
});
