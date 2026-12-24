import assert from 'node:assert/strict';
import {readFileSync,statSync} from 'node:fs';
import test from 'node:test';
import {loadPlayer} from './player.mjs';

// Use the real manifests, with synthetic decoded strips that deliberately
// have a different sample rate and decoder delay. No output device is opened.
function harness(t,{marker=true,rate=48000}={}){
  const files=new Map();
  for(const path of ['/inst/piano','/inst/bass','/kits/drs']){
    const spec=JSON.parse(readFileSync('.'+path+'.json','utf8'));
    const dir=path.slice(0,path.lastIndexOf('/')+1);
    for(const [index,p] of (spec.parts||[{file:'drs.mp3',frames:spec.frames}]).entries()){
      assert.ok(statSync('.'+dir+p.file).size);
      const shift=244/rate,peak=Math.round(spec.mark*rate/spec.sr)+244;
      const buffer={sampleRate:rate,duration:p.frames/spec.sr+shift,peak,index,spec,
        copyFromChannel(x,c){assert.equal(c,0);if(marker)x[peak]=.76;}};
      files.set(dir+p.file,buffer);
    }
  }
  t.mock.method(globalThis,'fetch',async path=>{
    if(path.endsWith('.json'))return {ok:true,json:async()=>JSON.parse(readFileSync('.'+path,'utf8'))};
    assert.ok(files.has(path));
    return {ok:true,arrayBuffer:async()=>files.get(path)};
  });
  const sources=[],gains=[];
  const node=()=>({connect(target){this.to=target;},disconnect(){this.to=null;}});
  return {currentTime:1,destination:{},decodeAudioData:async buffer=>buffer,sources,gains,
    createBufferSource(){
      const src={...node(),playbackRate:{},start(time,offset){this.time=time;this.offset=offset;},
        stop(end){this.end=end;}};
      sources.push(src);
      return src;
    },
    createGain(){
      const steps=[];
      const g={...node(),steps,gain:{
        setValueAtTime:(value,time)=>steps.push(['set',value,time]),
        linearRampToValueAtTime:(value,time)=>steps.push(['linear',value,time]),
        exponentialRampToValueAtTime:(value,time)=>steps.push(['exp',value,time]),
        cancelScheduledValues:time=>steps.push(['cancel',time])
      }};
      gains.push(g);
      return g;
    }};
}
const bass={part:'bass',midi:23,b:0,d:1,vel:.8};
const piano={part:'piano',midi:72,b:1,d:1,vel:.6};
const kick={part:'drums',lane:'K',b:0,d:.1,vel:.87};
test('local strips stay aligned across rates and never read into a neighbouring take',async t=>{
  const ctx=harness(t),player=await loadPlayer(ctx);
  assert.equal(player.credits.length,3);
  const events=[bass,...[24,38,47,56].map(midi=>({...bass,midi})),
    ...[34,47,59,61,72,91].map(midi=>({...piano,midi,d:19})),
    ...['K','S','C0','C1','T','F','H','R'].map(lane=>({...kick,lane}))];
  const end=player.play(events,120,3);
  assert.equal(ctx.sources.length,events.length);
  assert.equal(Math.max(...ctx.sources.map(s=>s.end)),end);
  assert.equal(ctx.sources[0].playbackRate.value,2**(-1/12));
  for(const src of ctx.sources){
    const {sampleRate,peak,index,spec}=src.buffer;
    const frame=Math.round((src.offset-peak/sampleRate)*spec.sr)+spec.mark;
    const zone=spec.zones.find(z=>z.start===frame&&(z.part??0)===index);
    assert.ok(zone);
    assert.equal(src.time,spec.name==='piano'?3.5:3);
    assert.ok((src.end-src.time)*src.playbackRate.value<zone.len/spec.sr);
    assert.ok(src.to.steps[1][1]>0);
  }
});
test('strikes select different velocities and repeated snare hits rotate neighbouring takes',async t=>{
  const ctx=harness(t,{rate:44100}),p=await loadPlayer(ctx);
  const snare={...kick,lane:'S'};
  p.play([snare,{...snare,b:.25},piano,{...piano,vel:.97,b:2}],100);
  const [a,b,c,d]=ctx.sources;
  assert.notEqual(a.offset,b.offset);
  assert.ok(c.offset!==d.offset||c.buffer!==d.buffer);
});
test('a new attack fades the ringing voice, blocks future notes and leaves the next phrase alone',async t=>{
  const ctx=harness(t),p=await loadPlayer(ctx);
  p.play([bass,piano],120,1);
  const [ring,pending]=ctx.sources;
  const first=ring.to.to;
  p.stop(1.4);
  p.stop(1.25);
  p.stop(2);
  assert.equal(ring.end,1.264);
  assert.equal(pending.end,1.25);
  assert.deepEqual(first.steps.at(-1),['linear',0,1.264]);
  p.play([kick],100,1.5);
  const next=ctx.sources[2];
  ring.onended();pending.onended();
  assert.equal(first.to,null);
  assert.ok(next.to.to.to===ctx.destination);
  p.dispose();p.dispose();
  assert.equal(next.end,1);
  next.onended();
  assert.equal(next.to,null);
  assert.throws(()=>p.play([kick],90),/disposed/);
});
test('a malformed phrase cannot cut a sounding one or queue a partial reply',async t=>{
  const ctx=harness(t),p=await loadPlayer(ctx);
  const end=p.play([bass],90);
  assert.throws(()=>p.play([kick,{...kick,lane:'Q'}],120),RangeError);
  assert.throws(()=>p.play([piano],0),RangeError);
  assert.equal(ctx.sources.length,1);
  assert.equal(ctx.sources[0].end,end);
});
test('rolling drum hits keep their tails and rotate takes until the next interruption',async t=>{
  const ctx=harness(t),p=await loadPlayer(ctx);
  const hit={...kick,lane:'S'};
  p.play([hit],120,1,{append:true});
  const first=ctx.sources[0],tail=first.end;
  p.play([hit],120,1.25,{append:true});
  assert.equal(first.end,tail);
  assert.notEqual(ctx.sources[1].offset,first.offset);
  p.stop(1.1);
  assert.equal(ctx.sources[1].end,1.1);
  assert.equal(first.end,Math.min(1.114,tail));
  p.play([hit],120,1.5,{append:true});
  assert.equal(ctx.sources[2].offset,first.offset);
});
test('the piano bridges the answer but a new pick withdraws only the accompaniment',async t=>{
  const ctx=harness(t),p=await loadPlayer(ctx);
  p.play([kick],120,1,{append:true});
  p.play([bass,piano],120,1,{append:true,support:true});
  p.play([kick],120,1.3,{append:true});
  const [hat,low,key,next]=ctx.sources;
  assert.ok(low.end>1.3&&key.end>1.5);
  const tails=[hat.end,next.end];
  ctx.currentTime=1.32;
  p.cancelQueued();
  assert.equal(key.end,1.32);
  assert.ok(low.end>1.32);
  p.withdraw();
  assert.equal(key.end,1.32);
  assert.equal(low.end,1.334);
  assert.deepEqual([hat.end,next.end],tails);
  p.stop();
  assert.ok(next.end<=1.334);
});
test('missing alignment pulse refuses playback',async t=>{
  await assert.rejects(loadPlayer(harness(t,{marker:false})),/alignment marker/);
});
