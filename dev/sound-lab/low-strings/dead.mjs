import assert from 'node:assert/strict';
import {mkdirSync,writeFileSync,readFileSync} from 'node:fs';
import {seat,eq} from '../pressure/amp.mjs';
import {renderKit} from '../pressure/drums.mjs';
import {room} from '../connected/studio.mjs';
import {db,lu,mul,rate,sha,normalize,rms} from '../pressure/common.mjs';
import {measure} from '../../tools/loudness.mjs';
import {encode} from '../fault-ab/render.mjs';
import {arrange} from './strings.mjs';
import {pcm} from '../fault-motion/render.mjs';
import {out} from './bank.mjs';
import {frames,at,step,out as prior,kitScore,strokes} from '../groove/score.mjs';
import {timing,contrast} from '../groove/check.mjs';
import {amp} from '../groove/amp.mjs';
import {guitar,bass} from '../groove/players.mjs';
import {sing} from '../groove/melody.mjs';


const file=prior+'07-Dead-Stop.wav';
mkdirSync(out,{recursive:true});
const archived=JSON.parse(readFileSync(prior+'session.json'));
const bytes=readFileSync(file);
assert.equal(sha(bytes),archived.master.sha);
const start=bytes.indexOf('ICMT')+8;
assert.ok(start>8);
const tag=bytes.toString('utf8',start,bytes.indexOf(0,start))+
  ' Low string study. E1 by minus_28_and_falling https://freesound.org/s/557299/ and F sharp 1 by cabled_mess https://freesound.org/s/525010/ (CC0). Public MP3 previews cut, tuned, voiced and reamped. Original Dead Stop guitar amps.';
const original=pcm(file);
const events=strokes(),drumEvents=kitScore();
const pair=[0,1].map(c=>guitar(c));
assert.deepEqual(JSON.parse(JSON.stringify(pair.map(h=>h.notes))),archived.guitars);
const report={original:archived.master.sha,direct:pair.map(h=>sha(h.di)),tests:{},files:{}};
const track=()=>new Float32Array(frames);
const stereo=()=>[track(),track()];
const entrances=[at(3,-.2),at(11,-.2),at(19,-.2)];
const {pcm:bassPcm}=bass();
const bassTrack=normalize([bassPcm,bassPcm],-26.6);
const drums=normalize(renderKit(drumEvents,frames),-24.7);
const solo=await sing();
const lead=stereo();
const top=normalize([solo.pcm,solo.pcm],-25.3)[0];
const tap=eq(top,['hp',330,.75],['lp',3100,.62]);
for(let c=0;c<2;c++){
  const delay=Math.round(rate*step*(c===0?3:6));
  for(let i=solo.start;i<frames;i++){
    lead[c][i]=(top[i-solo.start]??0)+(c===0?.205:.121)*(tap[i-solo.start-delay]??0);
  }
}

let wetGain;
async function route(raw){
  const rhythm=raw.map(ch=>ch.map((s,j)=>s*(j<entrances[0]?db(1.7):
    j>=entrances[1]&&j<entrances[2]?db(-1.95):1)));
  const send=track();
  for(const [stem,gain] of [[rhythm,.4],[drums,.59],[lead,.48],[bassTrack,.061]]){
    for(let i=0;i<frames;i++)send[i]+=gain*(stem[0][i]+stem[1][i]);
  }
  const reverb=await room(eq(send,['hp',185,.69],['lp',6400,.69]));
  wetGain??=db(-33.8-lu(reverb));
  const wet=reverb.map(ch=>mul(ch,wetGain));
  const stems={rhythm,bassTrack,drums,lead,wet};
  const sum=stereo();
  for(const stem of Object.values(stems)){
    for(let c=0;c<2;c++)for(let i=0;i<frames;i++)sum[c][i]+=stem[c][i];
  }
  const mix=normalize(sum,-20.5);
  return mix;
}
const difference=(a,b,n)=>a.reduce((max,ch,c)=>{
  for(let i=0;i<n;i++)max=Math.max(max,Math.abs(ch[i]-b[c][i]));
  return max;
},0);
const round=n=>+n.toFixed(2);
function diagnostics(sides,rhythm,mix){
  const attacks=timing(sides,events.filter(e=>e.bar<25));
  const pulse=contrast(attacks);
  // These are played accents with different articulations, not a sweep.
  const levels=ch=>[0,12].map(i=>round(10*Math.log10(
    [1,3,5,7,9].reduce((s,b)=>s+rms(ch,at(b,i),3840)**2,0)/5)));
  const fold=rhythm[0].map((s,i)=>(s+rhythm[1][i])*.5);
  const stereoPulse=contrast(timing(rhythm,events.filter(e=>e.bar<25)));
  const monoPulse=contrast(timing([fold,fold],events.filter(e=>e.bar<25)));
  const result={pulse,stereoPulse,monoPulse,rootAndReply:[...sides,fold].map(levels),
    guitarMonoDelta:measure(rhythm,rate).monoDeltaLU,band:measure(mix,rate)};
  console.log(result.rootAndReply,pulse,round(result.guitarMonoDelta),round(result.band.monoDeltaLU));
  return result;
}
const gains=[];
const originalSides=pair.map(({di},c)=>{
  const y=amp(di,c);
  gains.push(db(-21.7-lu([y,y])));
  return mul(y,gains[c]);
});
const old=seat(originalSides,.71),reference=await route(old);
report.controlError=difference(reference,original,frames);
console.log('Control',report.controlError);
assert.ok(report.controlError<3e-7);
report.tests.original=diagnostics(originalSides,old,reference);

const clips=[{rhythm:old,mix:original}];
for(const source of ['retuned','recorded']){
  const hands=[0,1].map(c=>arrange(c,source));
  const changes=hands.flatMap(h=>h.changes);
  assert.equal(changes.length,16);
  assert.equal(new Set(changes.map(n=>n.bar+'-'+n.i)).size,16);
  const sides=hands.map(({di},c)=>mul(amp(di,c),gains[c]));
  const rhythm=seat(sides,.71);
  // FFT convolution can round the silent tail of an earlier block.
  assert.ok(difference(rhythm,old,at(1,12,-12))<1e-8);
  const mix=await route(rhythm);
  const stats=diagnostics(sides,rhythm,mix);
  report.tests[source]={...stats,changes};
  assert.ok(stats.pulse.accentDB.every(x=>x>0));
  const lag=stats.pulse.lagMs;
  console.log(source,lag,'mono',stats.band.monoDeltaLU);
  clips.push({rhythm,mix});
}
function print(name,x,note){
  report.files[name]=encode(name,x,tag+' '+note,out,'Dead Stop');
}
print('01 Dead Stop - Low strings',clips[2].mix,'Low string arrangement.');
function reel(name,key){
  const n=rate*9,stride=n+rate*.5;
  const y=[0,1].map(()=>new Float32Array(3*stride));
  report[name]=clips.map((item,j)=>{
    const z=normalize(item[key].map(ch=>ch.slice(0,n).map((s,i)=>s*Math.min(1,i/480,(n-1-i)/1440))),-20.5);
    z.forEach((ch,c)=>y[c].set(ch,j*stride));
    return lu(z);
  });
  print(name,y,'Original, low part from retuned C2, low part from E1 and F sharp 1.');
}
reel('02 Dead Stop - Guitars','rhythm');
reel('03 Dead Stop - Band','mix');
writeFileSync(out+'dead.json',JSON.stringify(report,null,2));
