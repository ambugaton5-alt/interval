import assert from 'node:assert/strict';
import {mkdirSync,writeFileSync,readFileSync} from 'node:fs';
import {seat,eq} from '../pressure/amp.mjs';
import {renderKit} from '../pressure/drums.mjs';
import {room} from '../connected/studio.mjs';
import {db,lu,mul,rate,sha,normalize,rms} from '../pressure/common.mjs';
import {measure} from '../../tools/loudness.mjs';

import {arrange} from '../low-strings/strings.mjs';
import {pcm} from '../fault-motion/render.mjs';
const out='dev/sound-lab/out/balance/';
import {frames,at,step,out as prior,kitScore,strokes} from '../groove/score.mjs';
import {wav} from '../song/wave.mjs';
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
  return {mix,stems};
}

const drives=pair.map(({di},c)=>amp(di,c));
const gains=drives.map(x=>db(-21.7-lu([x,x])));
const old=drives.map((x,c)=>mul(x,gains[c]));
const print=async (name,p)=>{const {mix,stems}=await route(seat(p,.71));
  const path=name==='06'?file:'dev/sound-lab/out/low-strings/01 Dead Stop - Low strings.wav';
  const archivedMix=pcm(path);
  let error=0;
  for(const c of [0,1])for(let i=0;i<frames;i++)error=Math.max(error,Math.abs(archivedMix[c][i]-mix[c][i]));
  console.log(name,error);
  assert.ok(error<3e-7);
  if(name==='06')return;
  report.error=error;report.credits=tag;
  for(const [stem,x] of Object.entries(stems)){
    for(const c of [0,1])writeFileSync(out+stem+c+'.f32',x[c]);
    console.log(stem,lu(x),lu(x.map(ch=>ch.slice(at(3),at(11)))),measure(x,rate).truePeakDBTP);
  }
  writeFileSync(out+'08 Reference kit.wav',wav(drums,'Kit',tag));
  writeFileSync(out+'09 Reference guitars.wav',wav(normalize(stems.rhythm,-21),'Guitars',tag));
  writeFileSync(out+'stems.json',JSON.stringify(report,null,2));
};
await print('06',old);
const parts=[0,1].map(c=>mul(amp(arrange(c,'recorded').di,c),gains[c]));
await print('20.4',parts);
