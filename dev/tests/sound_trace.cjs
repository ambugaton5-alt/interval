// Fast checks. Optionally verify an existing local render without launching Chrome.
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const {createHash}=require('node:crypto');
const trace=require('../tools/sound_trace.cjs');
const study=require('../tools/sound_study.cjs');

test('S1 taps require a unique master, acoustic offset and strip',()=>{
  const src=trace.engine();
  for(const variant of Object.values(study.placementSources(src))) new Function(variant);
  new Function(study.driveTap(trace.tapEngine(src)));
  assert.throws(()=>study.placementSources(src.replace('-0.72 : -0.28','-0.72 : 0')),/Expected one/);
  assert.throws(()=>study.driveTap(''),/Expected one/);
});

test('MX3 reverses a known factor of two and detects changed peaks or invalid samples',()=>{
  assert.deepEqual(study.difference([1,-1],[.5,-.5]),{exact:true,residualDBFS:null});
  assert.equal(study.difference([1,-1],[.4,-.5]).exact,false);
  assert.throws(()=>study.difference([1],[NaN]));
  assert.throws(()=>study.difference([1],[]));
});

test('IN1 checks take, playback rate, release length and ownership after voice reuse',()=>{
  const events=[{k:'pluck',f:256,s:2,n:52,lv:.4},{k:'damp',f:500,s:2,relMs:46}];
  const take=[256,2,52,'acoustic',64,52,2,0,.5,1,140,0,-.28];
  const lift=[500,2,64,Math.exp(-6.9/(48000*.046)),true,256,2];
  const verify=(l,t=take)=>study.verifyNotes(events,{takes:[t],lifts:[l],nativeRate:48000},48000,false);
  assert.deepEqual(verify(lift),[]);
  assert.throws(()=>verify(lift,take.with(5,53)));
  assert.throws(()=>verify(lift,take.with(9,1.1)));
  assert.throws(()=>verify(lift.with(3,1)));
  const reused=[500,2,300,null,false,420,3];
  assert.equal(verify(reused).length,1);
  assert.throws(()=>verify(reused.with(4,true)),/sounding voice/);
  assert.throws(()=>verify(reused.with(5,290)),/stolen/);
});

test('instrumentation fails closed when the engine changes',()=>{
  const src=trace.engine();
  assert.doesNotThrow(()=>new Function(trace.tapEngine(src)));
  assert.throws(()=>trace.tapEngine(src+src),/Expected one trace point/);
  assert.throws(()=>trace.tapExport(''),/Expected one trace point/);
});

test('count repeated takes per guitar and exclude the appended ending',()=>{
  const hit=(inst,t,start)=>({event:{inst,t,s:0,n:40},bank:'chug',zone:{start,root:inst==='gtr'?40:41,pm:1}});
  const r={tempo:120,bars:4,attacks:[hit('gtr',0,1),hit('gtr2',0,2),hit('gtr',1,1),hit('gtr',8,3)]};
  assert.deepEqual(trace.recordingUse(r),{attacks:3,second:1,repitchedSecond:1,
    repeatedTake:{key:'gtr/0/40/chug/mute',hits:2,takes:1}});
});

if (process.env.INTERVAL_TRACE) for (const name of ['acoustic','heavy','control']) test(name+' saved stages',()=>{
  const dir=path.join(process.env.INTERVAL_TRACE,name);
  const r=JSON.parse(fs.readFileSync(path.join(dir,'trace.json')));
  assert.deepEqual(trace.validate(name,r),r.counts);
  assert.deepEqual(r.stages,['source','note','dry',...(name==='acoustic'?[]:['send','pre','amp','post']),'guitar','mix']);
  for (const stage of [...r.stages,'native']) {
    const bytes=fs.readFileSync(path.join(dir,stage+'.wav'));
    const m=r.measurements[stage];
    assert.equal(createHash('sha256').update(bytes).digest('hex'),m?m.sha256:r.nativeHash);
    assert.equal(bytes.readUInt32LE(24),m?r.sr:r.nativeRate);
    if (m) {
      assert.equal(bytes.length,44+4*m.frames);
      assert.ok(Math.abs(m.matched-r.measurements.mix.matched)<0.05);
    }
  }
  console.log(name,trace.recordingUse(r));
});
