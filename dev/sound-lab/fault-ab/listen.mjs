import {readFileSync as read,writeFileSync as write} from 'node:fs';
import assert from 'node:assert/strict';
import {out,files,credits,encode} from './render.mjs';
import {rate,sha} from '../pressure/common.mjs';

const reports=JSON.parse(read(out+'results.json')).files;
const data=[],tracks=[];
for(const name of files){
  const mp3=read(out+name+'.mp3');
  const bytes=read(out+name+'.wav');
  assert.equal(sha(mp3),reports[name].mp3);
  assert.equal(sha(bytes),reports[name].wav);
  data.push(mp3.toString('base64'));
  const start=bytes.indexOf('data')+8;
  const frames=(bytes.length-start)/6;
  assert.equal(frames,reports[name].check.frames);
  tracks.push([0,1].map(c=>Float32Array.from({length:frames},(_,i)=>bytes.readIntLE(start+i*6+c*3,3)/8388608)));
}
const wave=tracks.map(([l,r])=>Array.from({length:420},(_,k)=>{
  let peak=0;
  for(let i=Math.floor(k*l.length/420);i<(k+1)*l.length/420;i++){
    peak=Math.max(peak,Math.abs(l[i]),Math.abs(r[i]));
  }
  return Math.round(48*Math.min(1,(peak/.68)**.65));
}));
const html=read(new URL('player.html',import.meta.url),'utf8');
write(out+'The Seventh Fault.html',html.replace('/*AUDIO*/',JSON.stringify(data))
  .replace('/*PEAKS*/',JSON.stringify(wave)).replace('<!--CREDIT-->',credits));
if(process.argv.includes('--quick')){
  // Two four-second phrases followed by the breakdown in the band.
  const clips=[[0,2,4],[1,2,4],[2,42.68,8],[3,42.68,8]];
  const pcm=[0,1].map(c=>{
    const result=new Float32Array(26*rate);
    for(const [j,[id,sec,length]] of clips.entries()){
      const x=tracks[id][c],count=rate*length,at=Math.round(sec*rate);
      const dest=[0,4.5,9,17.5][j]*rate;
      for(let i=0;i<count;i++)result[dest+i]=x[at+i]*Math.min(1,i/480,(count-i)/1920);
    }
    return result;
  });
  const name='00 Quick comparison';
  const report=encode(name,pcm,credits+' Guitars before and after, then band before and after. The second mix adds a reamped lower octave during the breakdown.');
  write(out+'quick.json',JSON.stringify(report,null,2));
}
