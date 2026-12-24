import {readFileSync,writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import {loudness,measureWav} from '../../tools/loudness.mjs';
import {out,base,html,title,amplified,pack} from '../song/package.mjs';
import {wav} from '../song/wave.mjs';
import {bars,sections} from './score.mjs';
import {voicings} from './rig.mjs';
if(!amplified)throw Error('Use --amplified');
const rate=48000,bar=115200,frames=bar*bars.length;
const digest=b=>createHash('sha256').update(b).digest('hex');
const sha=f=>digest(readFileSync(f));
const report=JSON.parse(readFileSync(out+'prints.json'));
pack(1,out+'recheck.html');
assert.equal(sha(out+'recheck.html')+sha('dev/sound-lab/live/offline.mjs'),report.version,'Print again');
const stereo=f=>[0,1].map(f);
const audio={};
for(const [key,stem] of Object.entries(report.stems)){
  const data=readFileSync(out+key+'.f32');
  assert.equal(digest(data),stem.hash);
  const n=key==='backing'?frames+bar:frames;
  assert.equal(data.length,n*8);
  audio[key]=stereo(c=>new Float32Array(data.buffer,data.byteOffset+4*c*n,n));
}
let difference=0;
const {trio,crunch,kit,bass}=audio;
for(let c=0;c<2;c++)for(let i=0;i<frames;i++)
  difference=Math.max(difference,Math.abs(trio[c][i]-crunch[c][i]-kit[c][i]-bass[c][i]));
console.log({difference});
assert.ok(difference<2e-6);
const lu=pcm=>loudness(pcm,rate).integratedLUFS;
const db=x=>10**(x/20);
const part=(pcm,a,b)=>pcm.map(ch=>ch.subarray(a,b));
const level=(pcm,g)=>pcm.map(ch=>ch.map(v=>v*g));
// Switch inside the silent stops, before the next pickup. The room returns
// have already closed. Each amp heard the identical performance in full.
const changes=[[0,'clean'],[3.875,'edge'],[15.8125,'crunch'],[23.875,'heavy']];
const guitar=stereo(c=>{
  const x=new Float32Array(frames);
  for(const [i,[at,key]] of changes.entries()){
    const start=at*bar,end=(changes[i+1]?.[0]??bars.length)*bar;
    if(i)assert.ok(x[start-1]===0&&audio[key][c][start]===0);
    x.set(audio[key][c].subarray(start,end),start);
  }
  return x;
});
const mix=stereo(c=>guitar[c].map((v,i)=>v+kit[c][i]+bass[c][i]));
const trim=db(-21-lu(mix));
pack(trim);
const results={trim,difference,changes,files:{},sections:[],comparison:[],player:sha(html),
  inputs:Object.fromEntries(['bank.json','prints.json','sources.json'].map(f=>[f,sha(out+f)]))};
function save(suffix,pcm,g=trim){
  const bytes=wav(level(pcm,g),title+suffix.replaceAll('-',' '));
  const stats=measureWav(bytes);
  assert.ok(stats.truePeakDBTP< -1&&stats.integratedLUFS> -32&&Math.abs(stats.monoDeltaLU)<1);
  assert.ok(stats.channels.every(s=>Math.abs(s.dc)<.001));
  const path=base+suffix+'.wav';
  writeFileSync(path,bytes);
  results.files[path]={sha256:digest(bytes),...stats};
  console.log(path,stats.integratedLUFS,stats.truePeakDBTP,stats.monoDeltaLU);
}
save('',mix);
for(const {name,first,last} of sections)
  results.sections.push({name,lufs:lu(level(part(mix,first*bar,last*bar),trim))});
console.log(results.sections);
save('-Guitar',guitar);
for(let i=0;i<8;i++)assert.ok(audio.backing[0].subarray(i*bar/4,i*bar/4+4800).some(x=>Math.abs(x)>.003));
save('-Play-Along',audio.backing);
save('-Low-E',part(mix,24*bar,frames));
// Give the pickup and the bend the same overall trim within each rig.
// The first two bars expose touch before the bend. Keep the silence
// between rigs separate from the matching measurement.
const keys=Object.keys(voicings()),length=2*bar+(10-7.75)*bar;
const demo=stereo(()=>new Float32Array((length+rate*.5)*keys.length));
for(const [j,key] of keys.entries()){
  const phrase=stereo(c=>{
    const x=new Float32Array(length);
    x.set(audio[key][c].subarray(0,2*bar));
    x.set(audio[key][c].subarray(7.75*bar,10*bar),2*bar);
    for(let i=0;i<1920;i++){
      x[2*bar-1-i]*=i/1920;
      x[length-1-i]*=i/1920;
    }
    return x;
  });
  const matched=level(phrase,db(-21-lu(phrase)));
  const at=j*(length+rate*.5);
  for(let c=0;c<2;c++)demo[c].set(matched[c],at);
  results.comparison.push({key,at:at/rate,lufs:lu(matched)});
}
save('-Amps',demo,1);
writeFileSync(out+'results.json',JSON.stringify(results,null,2));
