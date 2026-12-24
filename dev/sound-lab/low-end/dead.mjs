import assert from 'node:assert/strict';
import {mkdirSync,writeFileSync,readFileSync} from 'node:fs';
import {seat,eq} from '../pressure/amp.mjs';
import {renderKit} from '../pressure/drums.mjs';
import {room} from '../connected/studio.mjs';
import {db,lu,mul,rate,sha,normalize,rms} from '../pressure/common.mjs';
import {measure} from '../../tools/loudness.mjs';
import {encode} from '../fault-ab/render.mjs';
import {wav} from '../song/wave.mjs';
import {rig} from '../fault-motion/rig.mjs';
import {pcm} from '../fault-motion/render.mjs';
import {at as clock} from '../living/clock.mjs';
import {frames,at,step,out as prior,kitScore,strokes} from '../groove/score.mjs';
import {timing,contrast} from '../groove/check.mjs';
import {amp} from '../groove/amp.mjs';
import {guitar,bass} from '../groove/players.mjs';
import {sing} from '../groove/melody.mjs';


const out='dev/sound-lab/out/low-end/',file=prior+'07-Dead-Stop.wav';
mkdirSync(out,{recursive:true});
const archived=JSON.parse(readFileSync(prior+'session.json'));
const bytes=readFileSync(file);
assert.equal(sha(bytes),archived.master.sha);
const start=bytes.indexOf('ICMT')+8;
assert.ok(start>8);
const tag=bytes.toString('utf8',start,bytes.indexOf(0,start))+
  ' Alternate rhythm rig uses RiffSmith Distorted by Matt Hartman (MIT). Score-keyed low EQ, no octave.';
const original=pcm(file);
const events=strokes(),drumEvents=kitScore();
const arts=new Map(events.map(e=>[e.bar+':'+e.i,e.art]));
const pair=[0,1].map(c=>guitar(c));
assert.deepEqual(JSON.parse(JSON.stringify(pair.map(h=>h.notes))),archived.guitars);
// Root controls both strings of the strum. Translate only the envelope
// coordinates to the clock used in the Fault rig. Keep the DI untouched.
const hands=pair.map(({di,notes})=>({di,notes:notes.filter(n=>!n.s).map(n=>({
  ...n,start:n.start+clock(1),end:n.stop+clock(1),art:arts.get(n.bar+':'+n.i)
}))}));
const report={original:archived.master.sha,direct:hands.map(h=>sha(h.di)),tests:{},files:{}};
const scale=(x,g)=>x.map(ch=>mul(ch,g));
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
  const wet=scale(reverb,wetGain);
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
const originalSides=pair.map(({di},c)=>{
  const y=amp(di,c);
  return normalize([y,y],-21.7)[0];
});
const old=seat(originalSides,.71),reference=await route(old);
report.controlError=difference(reference,original,frames);
console.log('Control',report.controlError);
assert.ok(report.controlError<3e-7);
report.tests.original=diagnostics(originalSides,old,reference);
const score={frames,drums:drumEvents};
const on=await rig(hands,score),off=await rig(hands,score,{kick:false});
report.firstKick=drumEvents.find(h=>h.lane==='K').frame;
report.introError=difference(on.pair,off.pair,report.firstKick);
assert.equal(report.introError,0);
report.match=db(lu(old)-lu(on.pair));
const current=scale(on.pair,report.match),control=scale(off.pair,report.match);
const after=await route(current),bypass=await route(control);
report.tests.on=diagnostics(on.sides,current,after);
report.tests.off=diagnostics(off.sides,control,bypass);
const low=x=>x.map(ch=>eq(ch,['hp',60,.71],['lp',163,.71],['lp',163,.71]));
const hitFrames=drumEvents.filter(h=>h.lane==='K'&&h.bar!==19).map(h=>h.frame);
report.kicks=hitFrames.length;
report.attackLow=[control,current].map(x=>round(10*Math.log10(low(x).reduce((sum,ch)=>
  sum+hitFrames.reduce((s,j)=>s+rms(ch,j,3840)**2,0),0)/(2*hitFrames.length))));
console.log('Kick windows',report.kicks,report.attackLow);
function print(name,x,note){
  report.files[name]=encode(name,x,tag+' '+note,out,'Dead Stop');
}
print('07 Dead Stop - Full band',after,'Full new version.');
function reel(name,clips,seconds,note){
  const n=seconds*rate,stride=n+.5*rate;
  const y=[0,1].map(()=>new Float32Array(clips.length*stride));
  report[name]=clips.map(([x,offset],index)=>{
    const cut=normalize(x.map(ch=>ch.slice(offset,offset+n).map((s,i)=>
      s*Math.min(1,i/480,(n-1-i)/1440))),-20.5);
    cut.forEach((ch,c)=>y[c].set(ch,index*stride));
    return lu(cut);
  });
  print(name,y,note);
}
reel('08 Dead Stop - Before and after',[[original,0],[after,0]],9,'Original then new, through the band entrance.');
reel('09 Dead Stop - Guitars',[[old,at(21)-4800],[current,at(21)-4800]],9,'Rhythm guitars at the return. Original then new.');
reel('10 Dead Stop - Kick check',[[bypass,at(3)-4800],[after,at(3)-4800]],9,'New rig, kick control off then on.');
// Keep the amp, desk and kick controller intact. Pull back the quiet
// response after the opening chord of each bar of the melodic lift only.
const balanced=current.map(ch=>ch.slice());
for(let b=11;b<=18;b++){
  const a=at(b,3,-22),z=at(b,5,2);
  for(let i=a;i<z;i++){
    const g=db(-2.75*Math.min(1,(i-a)/720,(z-i)/1440));
    for(const ch of balanced)ch[i]*=g;
  }
}
const final=await route(balanced);
report.tests.balance=diagnostics(on.sides,balanced,final);
print('11 Dead Stop - Accents',final,'Song mix with the quieter second stroke tucked back in bars 11 to 18.');
reel('12 Dead Stop - Middle section',[[after,at(13)-4800],[final,at(13)-4800]],9,'Direct transfer then song balance.');
// Local listening only. One amp per channel, prior to the stereo desk.
writeFileSync(out+'13 Hands.wav',wav(normalize(on.sides,-21),'Dead Stop individual amps',tag));
writeFileSync(out+'dead.json',JSON.stringify(report,null,2));

