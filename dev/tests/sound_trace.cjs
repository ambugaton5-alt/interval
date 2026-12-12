// Fast checks. Optionally verify an existing local render without launching Chrome.
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const {createHash}=require('node:crypto');
const trace=require('../tools/sound_trace.cjs');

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
