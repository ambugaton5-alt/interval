// The production engine now implements the measured MX3 monitor path.
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const audio=name=>fs.readFileSync('dev/src/audio/'+name+'.js','utf8').replace(/\r\n/g,'\n');
const source=audio('band-engine').replace('/*@@ROOM_DSP@@*/',audio('room-dsp').trimEnd());
function factory(src){
  const window={};
  vm.runInNewContext(src,{window,Int16Array});
  return window.__makeBandProcessor;
}
const trial=factory(source);
const stereo=n=>[new Float32Array(n),new Float32Array(n)];

test('saved trial preserves both reference mixes across monitor and click settings',()=>{
  const record=require('../project/audit/mastering-dec13/monitor.json');
  const original=require('../project/audit/mastering-dec13/s1.json');
  for(const name of ['acoustic','heavy']){
    const rows=record[name];
    assert.deepEqual(rows.map(r=>[r.volume,r.clickOn]),[[.8,false],[.4,false],[.4,true],[0,true]]);
    for(const row of rows){
      assert.equal(row.studio.floatHash,original[name][.8].floatHash);
      assert.equal(row.worker.floatHash,rows[0].worker.floatHash);
      assert.notEqual(row.worker.floatHash,row.studio.floatHash);
      for(const path of [row.studio,row.worker]){
        assert.equal(path.click,0);
        assert.equal(path.drive,1.6);
        assert.equal(path.ticks,row.clickOn?16:0);
        assert.ok(path.residual < -85);
      }
      if(row.clickOn) continue;
      assert.equal(row.music.reversed,row.studio.floatHash);
      assert.equal(row.withClick.reversed,rows[0].withClick.hash);
      assert.notEqual(row.withClick.hash,row.music.hash);
    }
  }
  assert.ok(record.stock.silent.peak>0);
  assert.equal(record.live.length,4);
  for(const run of record.live){
    assert.equal(run.saved,0);
    assert.equal(run.silent.peak,0);
    assert.equal(run.levels.restart.peak,0);
    assert.ok(run.silent.engine>0 && run.audible.peak>0);
  }
  assert.equal(record.rig.length,4);
  for(const rig of record.rig) assert.ok(rig.match.residual < -85 && rig.control.residual > -60);
  const stereo=record.stereoCheck;
  assert.equal(stereo.trialEngine,record.trialEngine);
  assert.ok(stereo.stock.silent.peaks.every(x=>x>0));
  for(const sr of [44100,48000]) for(const fallback of [true,false]){
    const run=stereo.live.find(x=>x.sr===sr && x.fallback===fallback);
    assert.deepEqual(run.silent.peaks,[0,0]);
    assert.deepEqual(run.levels.restart.peaks,[0,0]);
    assert.ok(run.audible.peaks.every(x=>x>0));
  }
});

function render(engine,count){
  const audio=stereo(128*count),block=stereo(128);
  for(let i=0;i<count;i++){
    engine.process([],[block]);
    for(let c=0;c<2;c++) audio[c].set(block[c],i*128);
  }
  return audio;
}

for(const sr of [44100,48000]){
  const Candidate=trial(sr);
  function band(Processor,tick,click=0,volume=.8){
    const p=new Processor();
    p.onMessage({type:'monitor',volume,initial:true});
    p.onMessage({type:'config',mix:{click:{vol:click},master:1.6}});
    p.onMessage({type:'events',gen:0,list:[
      {f:0,inst:'bass',k:'on',n:40,v:.9},{f:0,inst:'drums',k:'hit',p:'S',v:.8},
      ...tick?[{f:45,inst:'click',k:'tick',v:1,accent:true,...tick}]:[]]});
    return p;
  }
  test('off-grid ticks cannot change the music or glue envelope at '+sr,()=>{
    const original=render(band(Candidate),100);
    const ref=band(Candidate);
    assert.deepEqual(render(ref,100),original);
    assert.deepEqual(render(band(Candidate,{}),100),original);
    const live=band(Candidate,{},1);
    const sound=render(live,100);
    assert.equal(live.busComp.env,ref.busComp.env);
    assert.equal(live.dcYL,ref.dcYL);
    assert.ok(sound[0].some((v,i)=>v!==original[0][i]));
    const low=render(band(Candidate,{},1,.4),100);
    for(let c=0;c<2;c++) assert.deepEqual(low[c].map(x=>2*x),sound[c]);
  });
  test('12 ms ramp, reversal, exact mute, wake and tail at '+sr,()=>{
    const p=new Candidate(),frames=Math.round(.012*sr);
    const monitor=volume=>p.onMessage({type:'monitor',volume});
    // Constant signal after limiting makes every gain step observable.
    p.limiter.process=(l,r)=>{l.fill(.5);r.fill(-.25);};
    let level=1;
    const ramp=(v,n)=>{
      monitor(v);
      const [l,r]=render(p,n);
      for(let i=0;i<l.length;i++){
        const expected=level+(v/.8-level)*Math.min(1,(i+1)/frames);
        assert.ok(Math.abs(l[i]*2-expected)<1e-7);
        assert.equal(l[i],-2*r[i]);
      }
      level=l.at(-1)*2;
    };
    ramp(.4,6); ramp(.8,6); ramp(0,2); ramp(.4,6); ramp(0,6);
    assert.equal(level,0);
    assert.ok(render(p,760)[0].every(x=>x===0));
    assert.ok(!p.asleep,'muting should not lose a ringing note');
    ramp(.8,6);
    const sleeping=new Candidate();
    render(sleeping,760);
    assert.ok(sleeping.asleep);
    sleeping.onMessage({type:'monitor',volume:0});
    sleeping.onMessage({type:'events',gen:0,list:[{f:sleeping.frame,inst:'click',k:'tick',v:1}]});
    assert.ok(render(sleeping,8)[0].every(x=>x===0));
    assert.ok(!sleeping.asleep);
  });
  test('recorded full-scale click over the band stays within peak budget at '+sr,async t=>{
    const {measure}=await import('../tools/loudness.mjs');
    const p=band(Candidate,{voice:'W'},1,1);
    const pcm=new Int16Array(2*4096);
    for(let i=0;i<4096;i++) pcm[i*2]=pcm[i*2+1]=Math.round(32767*Math.cos(i*2*Math.PI*1350/sr));
    p.onMessage({type:'kit',id:'click',pcm,sr,zones:[{lane:'W',start:0,len:4096,v:1}]});
    let minimum=1;
    p.port.postMessage=m=>{if(m.type==='pos') minimum=Math.min(minimum,m.gr);};
    const full=render(p,180);
    assert.ok(p.clickKit.some(x=>x.pcm===pcm));
    const result=measure(full,sr);
    t.diagnostic(result.truePeakDBTP+' dBTP');
    assert.ok(Number.isFinite(result.truePeakDBTP) && result.truePeakDBTP<=-1);
    assert.ok(minimum<.9);
  });
}
