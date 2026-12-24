import {readFileSync,writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {createBand} from '../live/clock.mjs';
import {decode} from '../live/decode.mjs';
import {out,acoustic} from '../song/package.mjs';
if(!acoustic)throw Error('Use --acoustic');
const bank=decode(JSON.parse(readFileSync(out+'bank.json')));
const {samples,commands}=bank,notes=commands.filter(e=>e.lane==='guitar');
const memory=samples.reduce((n,s)=>n+s.left.byteLength+(s.right?.byteLength??0),0);
const extensions=samples.filter(s=>s.extension).map(s=>({str:s.str,n:s.root,...s.extension}));
assert.deepEqual(extensions.map(e=>e.n).sort(),[53,60,65]);
for(const e of notes){
  const s=samples[e.takes[0]];
  assert.equal(s.art,e.lead?'nylon':'steel');
  assert.equal(s.fret,e.fr);
  assert.equal(s.str,e.str);
  assert.equal(s.root,e.n);
  assert.ok(s.left.every(Number.isFinite));
}
const run=[],trace=[];
for(const rate of [44100,48000])for(const bpm of [68,76,104])for(const variant of [0,1]){
  const passes=bpm===76&&!variant?8:1;
  const beat=rate*60/bpm;
  let error=0,count=0,ties=0;
  const fingers=new Map(),seen=new Set();
  const engine=createBand(bank,rate,(e,frame,s,hold,pass,lift,tied)=>{
    const expected=Math.round((pass*144+e.beat%144)*beat+(tied?0:e.offsetMs??0)*rate/1000);
    error=Math.max(error,Math.abs(expected-frame));
    const key=pass+'/'+e.id;
    assert.ok(!seen.has(key),key);seen.add(key);
    if(e.lane==='guitar'){
      const string=s.art+e.str;
      if(e.tie){
        assert.ok(tied,e.id);
        const last=fingers.get(string);
        assert.equal(s,last.s);
        assert.ok(last.frame<frame);
        assert.ok((frame+hold-last.frame)*48000/rate<s.left.length-1,e.id);
        ties++;
      }else{
        assert.ok(hold*48000/rate<s.left.length-1,e.id);
        fingers.set(string,{s,frame});
      }
    }
    if(rate===48000&&bpm===76&&!variant&&!pass)
      trace.push({frame,id:e.id,lane:e.lane,str:e.str,n:e.n,hold,tied,source:s.bank??s.kit??s.id,
        part:s.part,start:s.start??s.offset,art:s.art,layer:s.layer,release:lift?.id});
    count++;
  });
  assert.ok(engine.start({first:0,last:36,revision:1,bpm,variant}));
  const n=Math.round(144*beat*passes);
  const size=rate===48000?128:509;
  const x=Array.from({length:6},()=>new Float32Array(size));
  for(let i=0;i<n;i+=size)engine.render(...(n-i>=size?x:x.map(c=>c.subarray(0,n-i))));
  for(let p=0;p<passes;p++){
    const v=2*variant+p%2;
    for(const e of commands)if(!e.loop&&Math.floor(e.beat/144)===v)assert.ok(seen.has(p+'/'+e.id),e.id);
  }
  assert.ok(error<=1);assert.equal(engine.status.overruns,0);
  run.push({rate,bpm,variant,passes,count,ties,error});
}
const results={memory,extensions,run,events:run.reduce((n,r)=>n+r.count,0),worst:Math.max(...run.map(r=>r.error))};
console.log(results);
writeFileSync(out+'timing.json',JSON.stringify(results,null,2));
writeFileSync(out+'trace.json',JSON.stringify(trace));
