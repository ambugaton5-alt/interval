// Run the bundled NAM worklet in a separate Node process. One mono lane
// per performance, with no post-amp note control or second cabinet.
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {sha,rate} from '../pressure/common.mjs';

const rig=file=>new URL('../../../rig/'+file,import.meta.url);
const {assets}=JSON.parse(readFileSync(rig('PROVENANCE.json')));
function local(file){
  const buf=readFileSync(rig(file));
  const entry=assets.find(a=>(a.servedAs??a.file)===file);
  assert.equal(sha(buf),entry.sha256);
  return buf;
}
const wasmBytes=local('nam-engine.wasm');
local('nam-worklet.js');
let Processor;
globalThis.sampleRate=rate;
globalThis.AudioWorkletProcessor=class {
  constructor(){this.port={postMessage:value=>{this.reply=value;}};}
};
globalThis.registerProcessor=(name,p)=>{assert.equal(name,'nam-processor');Processor=p;};
await import(rig('nam-worklet.js'));
export async function amp(x,drive=1,model='clean'){
  const unit=new Processor();
  const request=async data=>{
    unit.reply=null;
    await unit.handleRequest(data);
    assert.ok(unit.reply?.ok,unit.reply?.error??data.type);
    return unit.reply.modelInfo;
  };
  const json=local('riffsmith-'+model+'.json').toString('utf8');
  assert.equal(JSON.parse(json).metadata.gear_type,'amp_cab');
  await request({type:'init',wasmBytes});
  try{
    const info=await request({type:'load-model',json,slimSize:.49});
    assert.equal(info.expectedSampleRate,rate);
    const feed=new Float32Array(128),result=new Float32Array(128);
    const y=new Float32Array(x.length);
    const input=[[feed]],output=[[result]];
    for(let i=-16384;i<x.length;i+=128){
      for(let j=0;j<128;j++)feed[j]=(x[i+j]??0)*drive;
      assert.equal(unit.process(input,output),true);
      if(i>=0)y.set(result.subarray(0,x.length-i),i);
    }
    assert.ok(y.every(Number.isFinite));
    return y;
  }finally{await request({type:'destroy'});}
}
