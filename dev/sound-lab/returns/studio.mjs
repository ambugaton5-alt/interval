import {mkdirSync,readFileSync,writeFileSync} from 'node:fs';
import {arrange,performance,when} from './band.mjs';
import {print,out} from './print.mjs';
import {readClip} from '../recognition/clips.mjs';
import {hammers} from '../pianist/hammer.mjs';
import {record} from '../grand/recording.mjs';
import {playBass} from '../tidal/players.mjs';
import {tines} from '../tidal/tines.mjs';
import {renderKit} from '../pressure/drums.mjs';
import {eq} from '../pressure/amp.mjs';
import {level,mix,mono,pan} from '../dialogue/studio.mjs';
import {out as source,at,rate,tempo} from '../living/clock.mjs';
import {pickup} from '../living/heel.mjs';
import {stack} from '../living/stack.mjs';
import {sha} from '../pressure/common.mjs';

mkdirSync(out,{recursive:true});
const dry=readClip('stone','dry'),amp=readClip('stone','amp');
const guest=performance(dry);
const trim={};
const fresh=n=>new Float32Array(n);
const splice=(to,y,start,offset,length)=>{
  const n=Math.min(length,to.length-start,y.length-offset);
  for(let i=0;i<n;i++)to[start+i]+=y[offset+i]*Math.min(1,i/340,(n-i-1)/1350);
};
function stem(name){
  const b=readFileSync(source+name+'.f32');
  return new Float32Array(b.buffer,b.byteOffset,b.byteLength/4);
}

// Render both hands for the transformed riffs. Original unaltered
// passages come from the same prior takes as The Living Band.
async function wall(score,parts){
  const channels=[];
  for(const [side,suffix] of ['L','R'].entries()){
    const original=stem('low-tide/guitar'+suffix);
    const track=fresh(score.frames);
    for(const scene of parts){
      if(!['weight','rise','fault'].includes(scene.section))continue;
      const start=when(scene.at)-2400,len=when(scene.at+16)-start;
      const from=at(scene.bar)-2400;
      if(scene.recall){
        const bars=score.bars.slice(scene.at/4,scene.at/4+4).map(row=>({...row,bar:row.sourceBar}));
        const {di}=pickup(bars,side,{from,to:from+len});
        const output=await stack(di,side);
        splice(track,output,start,0,len);
      }else splice(track,original,start,from,len);
    }
    channels.push(track);
  }
  return channels;
}
function previous(parts,frames,name){
  const x=fresh(frames),take=stem(name+'A');
  for(const s of parts){
    if([9,17,105,113,121].includes(s.bar))continue;
    const first=when(s.at)-1300;
    splice(x,take,first,at(s.bar)-1300,when(s.at+16)-first);
  }
  return x;
}
function instruments(score){
  const piano=record(score,hammers(score)).pcm;
  const electric=tines({...score,pedals:[]}).pcm;
  const bass=playBass(score).pcm;
  const kit=renderKit(score.drums,score.frames);
  return [
    [level(piano.map(x=>eq(x,['hp',60,.7],['peak',321,.8,-1.25])),-25.4,trim,'piano'),.7],
    [level(electric,-25.6,trim,'electric'),.58],
    [level(mono(bass),-25.4,trim,'bass'),.11],
    [level(kit,-25.1,trim,'kit'),.34]
  ];
}

async function take(parts,full){
  const score=arrange(parts),caller=fresh(score.frames);
  caller.set(amp);
  const tracks=[
    [level(mono(caller),-22.1,trim,'call'),.58],
    ...instruments(score),
    [level(await wall(score,parts),-22.8,trim,'wall'),.4]
  ];
  if(full){
    for(const [name,target,bias] of [['clean',-26.2,-.19],['lead',-25.5,.18],['twin',-26.9,-.43]]){
      const p=pan(previous(parts,score.frames,name),bias,[.75,.5],tempo);
      tracks.push([level(p,target,trim,name),name==='clean'?.78:.57]);
    }
  }
  return mix(tracks,trim,-20.7);
}
const report={heavy:true,heard:guest.heard,cue:guest.cue,source:sha(Buffer.from(dry.buffer,dry.byteOffset,dry.byteLength)),
  form:guest.parts.map(s=>({bar:s.bar,at:when(s.at)/rate,section:s.section,return:s.recall})),trim};
if(process.argv.includes('--short')){
  Object.assign(trim,JSON.parse(readFileSync(out+'trim.json')));
}else{
  const pcm=await take(guest.parts,true);
  print(pcm,1,'The Long Way Home',report);
  writeFileSync(out+'trim.json',JSON.stringify(trim));
}

// Same lead-in and instrument levels. Within each pair the first
// four bars play as written, then the opening guest shapes all four.
const before=performance(dry,false);
const samples=[];
for(const bar of [9,17,113])for(const version of [before,guest])
  samples.push({...version.parts.find(s=>s.bar===bar),at:16*samples.length});
const compare=await take(samples,false);
print(compare,2,'Three Returns',{heavy:true,trim,order:samples.map(s=>[s.bar,when(s.at)/rate,!!s.recall])});
