// D10 private two-player print only. No additional sample embedded in
// the live player. Separate input, clock, amp and room for each guitarist.
import {readFileSync,writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {createRequire} from 'node:module';
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
import {second} from './second.mjs';
import {dir,importGuitar} from './import.mjs';
import {electric,bars} from './score.mjs';
import {amplified,base,credits,out} from '../song/package.mjs';
import {wav} from '../song/wave.mjs';
import {offline} from '../live/offline.mjs';
import {measure,loudness,measureWav} from '../../tools/loudness.mjs';
import {createBand} from '../live/clock.mjs';
import {decode} from '../live/decode.mjs';
if(!amplified)throw Error('Use --amplified');
const rate=48000,beat=28800,frames=36*beat,preroll=4096,stereo=f=>[0,1].map(f);
const hash=b=>createHash('sha256').update(b).digest('hex');
const samples=importGuitar();
const left=electric().events.filter(e=>e.beat>=96);
const right=second();
const printed=JSON.parse(readFileSync(out+'prints.json'));
const source=JSON.parse(readFileSync(out+'trace.json')).filter(e=>e.at>=96&&e.lane==='guitar');
assert.equal(printed.version.slice(0,64),hash(readFileSync(out+'signal.html')));
const commands=right.map((e,i)=>{
  const s=samples.findIndex(x=>x.str===e.str&&x.fret===e.fr&&x.art===e.art&&x.root===e.n);
  assert.ok(s>=0);
  return {...e,beat:e.beat-96,lane:'guitar',key:i,velocity:e.v,takes:[s]};
});
const score={electric:true,amplified:true,rate,bpm:100,bars:bars.slice(24),beats:4,versions:1,
  commands,groups:[],samples:samples.map(s=>({...s,left:new Float32Array(Buffer.from(s.left,'base64').buffer)}))};
const pairs=[];
const reader=createBand(score,rate,(e,t,s,hold)=>{
  const i=pairs.length,a=source[i],b=left[i];
  assert.equal(a.id,b.id);
  assert.deepEqual([b.beat,b.n,b.fr,b.str,b.art,b.dir],[e.beat+96,e.n,e.fr,e.str,e.art,e.dir]);
  assert.ok(a.source==='lead'||a.source==='lead-takes');
  assert.equal(s.bank,'EG-IPT');
  assert.ok(hold+1<s.left.length);
  const delta=t+s.contact-(a.frame+a.contact-96*beat);
  assert.ok(Math.abs(delta)<rate*.004);
  pairs.push({left:a.id,right:e.id,source:a.source,offset:a.offset,sample:s.id,delta,at:e.beat,t});
});
assert.ok(reader.start({first:0,last:9,bpm:100,revision:1,once:true}));
const dry=Array.from({length:6},()=>new Float32Array(frames));
reader.render(...dry);
assert.equal(reader.status.overruns,0);
assert.equal(pairs.length,89);
assert.equal(new Set(pairs.map(e=>e.sample)).size,13);
assert.ok(pairs.some(x=>x.delta>0)&&pairs.some(x=>x.delta<0));
const floats=(data,n)=>new Float32Array(data.buffer,data.byteOffset,n);
function stem(name){
  const data=readFileSync(out+name+'.f32');
  assert.equal(hash(data),printed.stems[name].hash);
  const n=data.length/8,x=floats(data,n*2);
  return stereo(c=>x.subarray((c+1)*n-frames,(c+1)*n));
}
const ref=stem('heavy'),kit=stem('kit'),bass=stem('bass');
let take;
const {chromium}=createRequire(import.meta.url)('playwright');
const browser=await chromium.launch({channel:'chrome',args:['--mute-audio']});
try{
  const p=await browser.newPage({offline:true,serviceWorkers:'block'});
  await p.goto(pathToFileURL(out+'signal.html').href);
  await p.evaluate(({samples,commands})=>{
    bank.bars=bank.bars.slice(24);bank.versions=1;
    bank.commands=commands;bank.groups=[];
    bank.samples=samples.map(s=>({...s,left:new Float32Array(Uint8Array.from(atob(s.left),c=>c.charCodeAt(0)).buffer)}));
  },{commands,samples});
  const raw=await offline(p,frames+preroll,[],{bass:0,kit:0},{rigKey:'heavy',once:true,preroll});
  take=raw.map(x=>x.subarray(preroll));
}finally{await browser.close();}
const lu=pcm=>loudness(pcm,rate).integratedLUFS;
const gain=db=>10**(db/20);
const scale=(pcm,g)=>pcm.map(x=>x.map(v=>v*g));
// Ride each real stroke after its own amp. Keep palm accents audible
// through the compression. Change gain over the approach, not at the peak.
function ride(pcm,events){
  const env=new Float32Array(frames);
  let from=1,cursor=0,last=-1;
  for(const e of events){
    if(e.beat===last)continue;
    last=e.beat;
    const t=Math.round((e.beat-96)*beat);
    const start=Math.max(0,t-600);
    env.fill(from,cursor,start);
    const to=e.art==='palm'?gain(-.95+13*(e.v-.79)):gain(.5+7*(e.v-.78));
    for(let i=start;i<t;i++)env[i]=from+(to-from)*(.5-.5*Math.cos(Math.PI*(i-start)/(t-start)));
    from=to;cursor=t;
  }
  env.fill(from,cursor);
  return pcm.map(ch=>ch.map((v,i)=>v*env[i]));
}
function seat(pcm,pan){
  const theta=(pan+1)*Math.PI/4;
  const pos=[Math.cos(theta),Math.sin(theta)];
  return stereo(c=>pcm[c].map((v,i)=>{
    const a=pcm[0][i],b=pcm[1][i];
    return (a+b)*Math.SQRT1_2*pos[c]+(c?-1:1)*(a-b)*.5;
  }));
}
// Replay the first chair from bar one so the sample choices include
// the previous 24 bars. Compare both direct feeds and both returns
// before panning or any loudness matching can hide a flat accent.
const bank=decode(JSON.parse(readFileSync(out+'bank.json')));
let checked=0;
const primary=createBand(bank,rate,(e,frame,s)=>{
  if(e.lane!=='guitar'||e.beat<96)return;
  const a=source[checked++];
  assert.equal(e.id,a.id);
  assert.equal(frame,a.frame);
  assert.equal(s,bank.samples[a.sample]);
});
assert.ok(primary.start({first:0,last:bars.length,bpm:100,revision:1,once:true}));
const block=Array.from({length:6},()=>new Float32Array(beat));
const direct=new Float32Array(frames);
for(let i=0;i<bars.length*4;i++){
  primary.render(...block);
  if(i>=96)direct.set(block[4],(i-96)*beat);
}
assert.equal(primary.status.overruns,0);
assert.equal(checked,89);
function readLevel(channels){
  function rms(start,length){
    let sum=0;
    for(let i=start;i<start+length;i++){
      const x=channels.length===1?channels[0][i]:(channels[0][i]+channels[1][i])*.5;
      sum+=x*x;
    }
    return 10*Math.log10(sum/length);
  }
  const first=[.5,1,1.5].map(at=>rms(at*beat,rate/10));
  const accent=first[1]-Math.max(first[0],first[2]);
  return {overall:rms(0,frames),chord:rms(0,rate/10),first,accent};
}
const riddenLeft=ride(ref,left),riddenRight=ride(take,right);
const levels={
  first:{direct:readLevel([direct]),return:readLevel(ref),ridden:readLevel(riddenLeft)},
  second:{direct:readLevel([dry[4]]),return:readLevel(take),ridden:readLevel(riddenRight)}
};
// A louder mix alone cannot pass. Recover the middle stroke within
// half a decibel of its original lead over the louder neighbour.
for(const {direct,ridden} of Object.values(levels)){
  assert.ok(direct.accent>1&&ridden.accent>1);
  assert.ok(Math.abs(ridden.accent-direct.accent)<.5);
}
assert.ok(Math.abs(levels.first.direct.overall-levels.second.direct.overall)<1.5);
console.table(Object.entries(levels).flatMap(([side,rows])=>
  Object.entries(rows).map(([stage,{overall,chord,first,accent}])=>
    ({side,stage,overall,chord,mute1:first[0],mute2:first[1],mute3:first[2],accent}))));
const a=seat(riddenLeft,-.79),b=seat(riddenRight,.79);
const l=scale(a,gain(lu(ref)-lu(a)-3.25)),r=scale(b,gain(lu(ref)-lu(b)-3.25));
const layers=[l,r,bass,kit];
const sum=mask=>stereo(c=>Float32Array.from({length:frames},(_,i)=>
  (mask&1?l[c][i]:0)+(mask&2?r[c][i]:0)+(mask&4?bass[c][i]:0)+(mask&8?kit[c][i]:0)));
const mix=sum(15),trim=gain(-21-lu(mix));
const stops=[[15.5,16],[28.5,29],[29.5,30]];
for(const lane of layers)for(const ch of lane)for(const [s,e] of stops)
  assert.ok(ch.subarray(s*beat,e*beat).every(v=>v===0));
const info=credits+' Second guitar from EG-IPT v1, Marco Fiorini, Nicolas Brochec, Joakim Borg and Riccardo Pasini. https://doi.org/10.5281/zenodo.15205644. CC BY 4.0 https://creativecommons.org/licenses/by/4.0/. Bridge DI trimmed, resampled, tuned, arranged, amplified and mixed by Interval.';
const path=base+'-Two-Guitars.wav',file=wav(scale(mix,trim),'Copper Line - Two Guitars',info);
const master=measureWav(file);
let xy=0,xx=0,yy=0;
for(let i=0;i<frames;i++){
  const x=ref[0][i]+ref[1][i],y=take[0][i]+take[1][i];
  xy+=x*y;xx+=x*x;yy+=y*y;
}
const correlation=xy/Math.sqrt(xx*yy);
const report={credit:info,master,trim,correlation,levels,sha256:hash(file),pairs,checks:[]};
console.log({master,correlation,trim});
assert.ok(Math.abs(correlation)<.9&&master.truePeakDBTP< -1&&Math.abs(master.monoDeltaLU)<1);
writeFileSync(path,file);
for(let mask=1;mask<=15;mask++){
  const {truePeakDBTP,integratedLUFS,monoDeltaLU}=measure(scale(sum(mask),trim),rate);
  report.checks.push({mask,truePeakDBTP,integratedLUFS,monoDeltaLU});
  assert.ok(truePeakDBTP< -1);
}
console.log('Worst peak',Math.max(...report.checks.map(c=>c.truePeakDBTP)));
writeFileSync(dir+'trial.json',JSON.stringify(report,null,2));
