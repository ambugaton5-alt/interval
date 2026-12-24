// Offline measurement of the checked-in NAM processor. Only the worklet
// registration and message port are stand-ins. No audio device or files out.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';

const rate=48000,block=128;
const rig=name=>new URL('../../../rig/'+name,import.meta.url);
const provenance=JSON.parse(readFileSync(rig('PROVENANCE.json')));
function asset(name){
  const item=provenance.assets.find(r=>(r.servedAs??r.file)===name);
  const bytes=readFileSync(rig(name));
  assert.equal(createHash('sha256').update(bytes).digest('hex'),item.sha256,name);
  return bytes;
}
const wasmBytes=asset('nam-engine.wasm');
asset('nam-worklet.js');
let Processor;
globalThis.sampleRate=rate;
globalThis.AudioWorkletProcessor=class {
  constructor(){this.port={postMessage:m=>{this.reply=m;}};}
};
globalThis.registerProcessor=(name,p)=>{
  assert.equal(name,'nam-processor');
  Processor=p;
};
await import(rig('nam-worklet.js'));

const silence=new Float32Array(24576);
async function withModel(json,slimSize,task){
  const amp=new Processor();
  const request=async(data)=>{
    amp.reply=null;
    await amp.handleRequest(data);
    assert.ok(amp.reply?.ok,amp.reply?.error??data.type);
    return amp.reply.modelInfo;
  };
  const a=new Float32Array(block),b=new Float32Array(block),inputs=[[a]],outputs=[[b]];
  function render(x){
    assert.equal(x.length%block,0);
    const y=new Float32Array(x.length);
    for(let i=0;i<x.length;i+=block){
      a.set(x.subarray(i,i+block));
      assert.equal(amp.process(inputs,outputs),true);
      y.set(b,i);
    }
    assert.ok(y.every(Number.isFinite));
    return y;
  }
  await request({type:'init',wasmBytes});
  try{
    const info=await request({type:'load-model',json,slimSize});
    assert.equal(info.expectedSampleRate,rate);
    if(info.slimmable)assert.deepEqual(info.slimmableBreakpoints,[.5]);
    // A connected zero stream consumes the swap fade, an absent input does not.
    const idle=render(silence).subarray(-4096);
    assert.ok(peak(idle)<1e-6);
    return task(render,idle,()=>{
      // Looping a coherent 375 Hz tone keeps the input continuous. Time
      // only process() in Node, without browser or audio-device scheduling.
      for(let i=0;i<block;i++)a[i]=.05*Math.sin(2*Math.PI*i/block);
      for(let i=0;i<200;i++)amp.process(inputs,outputs);
      const samples=new Float64Array(1500);
      for(let i=0;i<samples.length;i++){
        const t=performance.now();
        amp.process(inputs,outputs);
        samples[i]=performance.now()-t;
      }
      assert.ok(b.every(Number.isFinite)&&peak(b)>.0001);
      samples.sort();
      const at=p=>Number(samples[Math.ceil(p*samples.length)-1].toFixed(4));
      return {p50:at(.5),p95:at(.95),p99:at(.99),max:at(1)};
    });
  }finally{
    await request({type:'destroy'});
  }
}

const db=x=>20*Math.log10(Math.max(1e-15,x));
const dot=(x,y)=>x.reduce((s,v,i)=>s+v*y[i],0);
const power=x=>dot(x,x)/x.length;
const peak=x=>x.reduce((p,v)=>Math.max(p,Math.abs(v)),0);
const round=x=>Number(x.toFixed(2));
// End at a zero crossing. Keep the last 250 ms, an integer number of
// periods for every test frequency including the intermodulation products.
function tone(level,...hz){
  const scale=10**(level/20);
  return Float32Array.from({length:24064},(_,i)=>
    hz.reduce((v,f)=>v+scale*Math.sin(2*Math.PI*f*(i-64)/rate),0));
}
function binPower(x,hz){
  assert.ok(Number.isInteger(hz*x.length/rate));
  let re=0,im=0;
  for(let i=0;i<x.length;i++){
    const angle=2*Math.PI*i*hz/rate;
    re+=x[i]*Math.cos(angle);im+=x[i]*Math.sin(angle);
  }
  return 2*(re*re+im*im)/x.length**2;
}

// Directly compare with each embedded network, allowing the container's
// fixed output gain. Compare the same input history from a fresh instance.
async function selection(json){
  const entries=JSON.parse(json).config.submodels;
  assert.deepEqual(entries.map(m=>m.max_value),[.5,1]);
  const excite=render=>render(tone(-30,84,220,440));
  const refs=[];
  for(const {model} of entries)refs.push(await withModel(JSON.stringify(model),-1,excite));
  const rows=[];
  for(const size of [.5-2**-25,.5,1]){
    const y=await withModel(json,size,excite);
    if(size>=.5)assert.deepEqual(y,refs[1]);
    const fits=refs.map(x=>{
      const gain=dot(y,x)/dot(x,x);
      const delta=y.map((v,i)=>v-gain*x[i]);
      return {gainDb:round(db(gain)),residualDb:round(db(Math.sqrt(power(delta)/power(y))))};
    });
    const match=size<.5?0:1;
    assert.ok(fits[match].residualDb< -85 && fits[1-match].residualDb> -65);
    rows.push({size,weights:entries[match].model.weights.length,...fits[match],
      otherResidualDb:fits[1-match].residualDb});
  }
  return rows;
}

function measure(render,idle){
  const pulse=new Float32Array(silence.length);
  pulse[0]=.05;
  const pos=render(pulse);
  pulse[0]=-.05;
  const neg=render(pulse);
  const diff=pos.map((v,i)=>Math.abs(v-neg[i])/.1);
  const peakFrame=diff.indexOf(peak(diff));
  assert.ok(peak(diff)>.01 && peakFrame<128);
  const sweep=[];
  for(const hz of [84,220,440]){
    for(const input of [-90,-72,-66,-60,-54,-48,-36,-24,-18,-12,-6,0]){
      const x=render(tone(input,hz)).subarray(-12000);
      const fundamental=binPower(x,hz),dc=x.reduce((s,v)=>s+v,0)/x.length;
      const rest=Math.max(0,power(x)-dc*dc-fundamental);
      assert.ok(fundamental>0);
      sweep.push({hz,input,rms:round(db(Math.sqrt(power(x)))),peak:round(db(peak(x))),
        residualDb:round(db(Math.sqrt(rest/fundamental)))});
    }
  }
  const pairs=[];
  for(const each of [-72,-60,-48,-36,-24,-12]){
    const x=render(tone(each,220,296)).subarray(-12000);
    const inputs=binPower(x,220)+binPower(x,296);
    const third=binPower(x,144)+binPower(x,372);
    pairs.push({each,im3Db:round(db(Math.sqrt(third/inputs)))});
  }
  render(tone(-12,220));
  const tail=render(silence);
  const last=tail.findLastIndex(x=>Math.abs(x)>1e-4);
  assert.ok(last>=0 && peak(tail.subarray(-4096))<1e-6);
  return {idlePeakDb:round(db(peak(idle))),peakFrame,sweep,pairs,
    belowMinus80Ms:round(1000*(last+1)/rate),endPeakDb:round(db(peak(tail.subarray(-4096))))};
}

const results={node:process.version,engine:provenance.engine.version,rate,block};
for(const name of ['clean','distorted']){
  const json=asset('riffsmith-'+name+'.json').toString('utf8');
  const model=JSON.parse(json);
  assert.equal(model.metadata.gear_type,'amp_cab');
  assert.equal(model.sample_rate,rate);
  const sizes=await selection(json);
  results[name]={sizes,...await withModel(json,1,measure)};
  if(process.argv.includes('--timing')){
    const timingMs=[];
    for(const size of [.49,1]){
      const values=await withModel(json,size,(_render,_idle,time)=>time());
      timingMs.push({size,...values});
    }
    results[name].timingMs=timingMs;
  }
}
if(process.argv.includes('--json'))console.log(JSON.stringify(results,null,2));
else for(const name of ['clean','distorted']){
  const {sizes,sweep,pairs,...timing}=results[name];
  console.log(name,timing);
  console.table(sizes);
  console.table(sweep);
  console.table(pairs);
}
