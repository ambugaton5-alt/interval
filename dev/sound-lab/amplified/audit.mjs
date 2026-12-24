// Real samples, two rates and every integer tempo in the desk.
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {decode} from '../live/decode.mjs';
import {createBand} from '../live/clock.mjs';
import {out,amplified} from '../song/package.mjs';
if(!amplified)throw Error('Use --amplified');
const hash=x=>createHash('sha256').update(x).digest('hex');
const sources=JSON.parse(readFileSync(out+'sources.json'));
for(const [file,sha] of Object.entries(sources.files)){
  if(file.startsWith('dev/src/page/band/'))continue;
  assert.equal(hash(readFileSync(file)),sha,file);
}
const cat=readFileSync('dev/src/page/band/04-catalogue-templates.js','utf8');
const io=readFileSync('dev/src/page/band/05-transport-io.js','utf8');
assert.equal(hash(cat.slice(cat.indexOf('__mods["kits"]'))+io.split('__mods["exporters"]')[0]),sources.loaderHash);
const bank=decode(JSON.parse(readFileSync(out+'bank.json')));
const {bars,samples,commands}=bank,beats=bars.length*4;
const memory=samples.reduce((a,s)=>a+s.left.byteLength+(s.right?.byteLength??0),0);
const entries=commands.filter(e=>e.lane==='guitar'&&e.beat<beats);
const pool=samples.filter(s=>s.bank);
assert.equal(new Set(pool.map(s=>s.bank+'/'+s.part+'/'+s.start)).size,pool.length,'duplicated pickup recording');
const counts=a=>a.reduce((r,k)=>{r[k]=(r[k]??0)+1;return r;},{});
const ids=new Map(samples.map((s,i)=>[s,i]));
for(const e of entries){
  const physical=new Set();
  for(const i of e.takes){
    const s=samples[i];
    assert.deepEqual([s.str,s.fret,s.root],[e.str,e.fr,e.n]);
    assert.equal(s.position==='suggested',e.art==='bend');
    assert.ok(s.recorded===e.art||e.art==='ring'&&s.recorded==='run');
    assert.ok(s.contact<=96&&s.left.length>=Math.min(3.44,e.duration*60/76)*48000,'source '+e.id);
    physical.add([s.bank,s.part,s.start].join('/'));
  }
  assert.equal(physical.size,e.takes.length);
}
const result={memory,buffers:samples.length,recordings:counts(pool.map(s=>s.recorded)),
  choices:counts(entries.map(e=>e.takes.length)),maxContact:Math.max(...pool.map(s=>s.contact)),
  count:0,delta:0,overruns:0,eligible:0,changed:0,cases:[]};
const trace=[];
for(const rate of [48000,44100]){
  const size=4096,block=Array.from({length:6},()=>new Float32Array(size));
  for(let bpm=76;bpm<=124;bpm++){
    const passes=bpm===100?8:1,beat=60*rate/bpm,frames=Math.round(beats*beat*passes);
    const seen=new Set(),previous=new Map();
    let count=0,delta=0;
    const b=createBand(bank,rate,(e,frame,s,hold,pass,lift)=>{
      const at=e.beat%beats;
      const expected=Math.round((pass*beats+at)*beat+(e.offsetMs??0)*rate/1000);
      delta=Math.max(delta,Math.abs(frame-expected));
      const key=pass+'/'+e.id;
      assert.ok(!seen.has(key),key);
      seen.add(key);
      if(rate===48000&&bpm===100){
        if(e.takes?.length>1&&previous.has(e.id)){
          result.eligible++;
          if(previous.get(e.id)!==s)result.changed++;
        }
        if(!pass)trace.push({id:e.id,frame,at,lane:e.lane,sample:ids.get(s),source:s.bank,part:s.part,
          offset:s.start??s.offset,gesture:s.recorded,contact:s.contact,hold,lift:lift?.id});
        previous.set(e.id,s);
      }
      count++;
    });
    assert.ok(b.start({bpm,first:0,last:bars.length,revision:1}));
    for(let f=0;f<frames;f+=size)b.render(...(frames-f>=size?block:block.map(x=>x.subarray(0,frames-f))));
    assert.ok(delta<=1&&b.status.overruns===0);
    for(let p=0;p<passes;p++)for(const e of commands)
      if(Math.floor(e.beat/beats)===p%2)assert.ok(seen.has(p+'/'+e.id));
    result.count+=count;
    result.overruns+=b.status.overruns;
    result.delta=Math.max(delta,result.delta);
    result.cases.push({rate,bpm,passes,count,delta});
  }
}
assert.equal(result.eligible,result.changed);
writeFileSync(out+'trace.json',JSON.stringify(trace));
writeFileSync(out+'sweep.json',JSON.stringify(result,null,2));
console.log({...result,cases:result.cases.length});
