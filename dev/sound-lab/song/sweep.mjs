// Use the actual prepared recordings. This is a CPU sample-reader check,
// separate from Chromium running NAM, the convolver and the output device.
import {readFileSync,writeFileSync} from 'node:fs';
import {createBand} from '../live/clock.mjs';
import {decode} from '../live/decode.mjs';
import {out} from './package.mjs';
import assert from 'node:assert/strict';
const bank=decode(JSON.parse(readFileSync(out+'bank.json')));
const parts=Array.from({length:4},(_,v)=>bank.commands.filter(e=>Math.floor(e.beat/192)===v));
const memory=bank.samples.reduce((a,s)=>a+s.left.byteLength+(s.right?.byteLength??0),0);
const trace=[],checks=[],sampleId=new Map(bank.samples.map((s,i)=>[s,i]));
for(const rate of [44100,48000]){
  const size=4096,channels=Array.from({length:5},()=>new Float32Array(size));
  let revision=0;
  for(let bpm=76;bpm<=124;bpm++){
    const variant=bpm===100?0:bpm%2,passes=bpm===100?8:1;
    const beat=rate*60/bpm,n=Math.round(192*beat*passes);
    const seen=new Set(),prev=new Map();
    let count=0,delta=0,changed=0,shared=0;
    const band=createBand(bank,rate,(e,frame,s,hold,pass,lift,tied)=>{
      const pos=e.beat%192,expected=Math.round((pass*192+pos)*beat+(tied?0:e.offsetMs??0)*rate/1000);
      delta=Math.max(delta,Math.abs(frame-expected));
      const key=pass+'|'+e.id;
      assert.ok(!seen.has(key));seen.add(key);
      if(e.lane==='bass' && prev.has(e.id)){
        shared++;
        if(prev.get(e.id)!==s)changed++;
      }
      prev.set(e.id,s);
      if(rate===48000 && bpm===100 && pass===0)
        trace.push({id:e.id,bar:1+Math.floor(pos/4),beat:pos,frame,hold:Number.isFinite(hold)?hold:null,
          lane:e.lane,n:e.n,str:e.str,take:sampleId.get(s),bank:s.bank,recorded:s.recorded,tied,art:s.art,source:s.id,lift:lift?.id,part:s.part,start:s.start??s.offset});
      if(bank.electric && e.lane==='guitar')assert.equal(!!tied,!!e.tie,'tie '+e.id);
      count++;
    });
    assert.ok(band.start({bpm,variant,first:0,last:48,revision:++revision}));
    for(let i=0;i<n;i+=size)band.render(...(n-i>=size?channels:channels.map(c=>c.subarray(0,n-i))));
    assert.equal(band.status.overruns,0);
    assert.ok(delta<=1,'attack timing at '+bpm);
    for(let p=0;p<passes;p++)for(const e of parts[variant*2+p%2])
      assert.ok(seen.has(p+'|'+e.id),'missing '+e.id);
    checks.push({rate,bpm,passes,variant,count,delta,changed,shared,overruns:band.status.overruns});
    if(passes>1)console.log(checks.at(-1));
  }
}
const result={memory,checks,events:checks.reduce((s,c)=>s+c.count,0),worstFrame:Math.max(...checks.map(c=>c.delta))};
console.log({memory,events:result.events,worstFrame:result.worstFrame});
writeFileSync(out+'sweep.json',JSON.stringify(result,null,2));
writeFileSync(out+'trace.json',JSON.stringify(trace));
