// Compare recordings at the input of Interval's NAM processor, outside
// the mix. This runs locally and never fetches or serves a capture.
import {readFileSync,existsSync} from 'node:fs';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import {performance} from 'node:perf_hooks';

const rig='rig/', local='dev/sound-lab/out/score-band/';
const dry=readFileSync('dev/sound-lab/out/06/heavy/di.wav');
assert.deepEqual([20,22,34].map(o=>dry.readUInt16LE(o)),[1,2,24]);
const sr=dry.readUInt32LE(24);
assert.equal(sr,48000);
const start=dry.indexOf('data')+8;
assert.ok(start>8);
const x=Float32Array.from({length:dry.readUInt32LE(start-4)/6},(_,i)=>dry.readIntLE(start+6*i,3)/8388608);
const pk=x.reduce((m,v)=>Math.max(m,Math.abs(v)),0);
assert.ok(pk>0 && x.length>=sr*3);

let Unit;
globalThis.sampleRate=sr;
globalThis.AudioWorkletProcessor=class { constructor(){this.port={postMessage:v=>{this.reply=v;}};} };
globalThis.registerProcessor=(name,constructor)=>{assert.equal(name,'nam-processor');Unit=constructor;};
await import('../../../rig/nam-worklet.js');
const wasmBytes=readFileSync(rig+'nam-engine.wasm');
const db=v=>20*Math.log10(v);
const drives=[-30,-18,-6];
const fixed=JSON.parse(readFileSync(new URL('volum.json',import.meta.url)));

async function probe(file) {
  const json=readFileSync(file,'utf8');
  const {metadata,architecture,sample_rate}=JSON.parse(json);
  console.log(file,architecture,sample_rate,metadata?.gear_type,metadata?.name,metadata?.license);
  const levels=[],peaks=[],times=[];
  for (const level of drives) {
    // A fresh instance per pass. Feed 128-sample blocks as in Jam.
    const u=new Unit();
    async function send(msg){
      u.reply=null;
      await u.handleRequest(msg);
      assert.ok(u.reply?.ok,u.reply?.error||msg.type);
      return u.reply.modelInfo;
    }
    await send({type:'init',wasmBytes});
    try {
      const info=await send({type:'load-model',json,slimSize:.49});
      assert.equal(info.expectedSampleRate,sr);
      const input=new Float32Array(128),out=new Float32Array(128),ins=[[input]],outs=[[out]];
      const gain=10**(level/20)/pk;
      const process=()=>assert.equal(u.process(ins,outs),true);
      for(let i=0;i<128;i++)process();
      let peak=0,sum=0;
      const tick=performance.now();
      for(let i=0;i<x.length;i+=128){
        for(let j=0;j<128;j++)input[j]=(x[i+j]||0)*gain;
        process();
        for(let j=0;j<128&&i+j<x.length;j++){
          const v=out[j];
          peak=Math.max(peak,Math.abs(v));
          sum+=v*v;
        }
      }
      times.push((performance.now()-tick)*sr/x.length);
      assert.ok(sum>0 && Number.isFinite(sum));
      levels.push(db(Math.sqrt(sum/x.length)));
      peaks.push(db(peak));
    } finally {await send({type:'destroy'});}
  }
  const fmt=a=>a.map(v=>+v.toFixed(2));
  console.log({inputPeak:drives,rms:fmt(levels),peak:fmt(peaks),
    response:fmt([levels[1]-levels[0],levels[2]-levels[1]]),
    msPerSecond:Math.round(times.sort((a,b)=>a-b)[1])});
}

await probe(rig+'riffsmith-distorted.json');
for(const {name,bytes,blob} of fixed.files){
  if(!name.endsWith('.nam'))continue;
  const file=local+name.split('/').at(-1);
  if(!existsSync(file)){console.log('Absent',file);continue;}
  const data=readFileSync(file);
  assert.equal(data.length,bytes);
  assert.equal(createHash('sha1').update('blob '+bytes+'\0').update(data).digest('hex'),blob);
  await probe(file);
}
