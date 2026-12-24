import {readFileSync,writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {measure} from '../../tools/loudness.mjs';
import {rate,db,ff,sha,lu} from '../pressure/common.mjs';
import {wav} from '../song/wave.mjs';
import {eq} from '../pressure/amp.mjs';
import {credits as sources} from '../tidal/credits.mjs';
import {room} from '../connected/studio.mjs';

export const mono=x=>[x,x];
export function pan(x,bias,beats,tempo){
  const filtered=eq(x,['hp',300,.7],['lp',3800,.71]);
  return [-1,1].map((side,c)=>{
    const n=Math.round(beats[c]*rate*60/tempo);
    const g=Math.sqrt(1+side*bias);
    return x.map((v,i)=>v*g+(side===1?.162:.114)*((filtered[i-n]??0)+.36*(filtered[i-2*n]??0)));
  });
}

export function level(pcm,target,trim,key){
  trim[key]??=db(target-lu(pcm));
  return pcm.map(ch=>ch.map(v=>v*trim[key]));
}
export async function mix(tracks,trim,target=-20.8){
  const frames=tracks[0][0][0].length;
  const send=new Float32Array(frames),stereo=[send.slice(),send.slice()];
  for(const [part,amount] of tracks){
    for(let i=0;i<frames;i++){
      stereo[0][i]+=part[0][i];stereo[1][i]+=part[1][i];
      send[i]+=amount*(part[0][i]+part[1][i])*.5;
    }
  }
  const wet=level(await room(eq(send,['hp',155,.71],['lp',6430,.7])),-34,trim,'room');
  const sum=stereo.map((ch,c)=>ch.map((v,i)=>(v+wet[c][i])*Math.min(1,(frames-1-i)/12000)));
  const master=level(sum,target,trim,'master');
  // Linked soft knee on only the rarest peaks. Keep the same master
  // control on both prints, even when whole turns are missing.
  let affected=0;
  for(let i=0;i<frames;i++){
    const peak=Math.max(Math.abs(master[0][i]),Math.abs(master[1][i]));
    if(peak>.64){
      const g=(.64+.119*Math.tanh((peak-.64)/.119))/peak;
      master[0][i]*=g;master[1][i]*=g;affected++;
    }
  }
  assert.ok(affected/frames<.001,'Check gain staging');
  return master;
}

export function save(file,title,pcm){
  const credits=sources.replace('07B. Tidal Lock.','08. '+title+'.');
  const data=wav(pcm,title,credits);
  writeFileSync(file+'.wav',data);
  ff(['-y','-i',file+'.wav','-map_metadata','0','-metadata','album=Interval Sessions 08',
    '-codec:a','libmp3lame','-b:a','320k',file+'.mp3']);
  const bytes=readFileSync(file+'.mp3');
  assert.ok(bytes.includes(credits));
  const raw=ff(['-i',file+'.mp3','-f','f32le','-']);
  assert.equal(raw.length,8*pcm[0].length);
  const samples=new Float32Array(raw.buffer,raw.byteOffset,raw.length/4);
  const decoded=pcm.map((ch,c)=>ch.map((_,i)=>samples[2*i+c]));
  const match=decoded.map((ch,c)=>{
    let xy=0,xx=0,yy=0;
    for(let i=0;i<ch.length;i++){
      const x=ch[i],y=pcm[c][i];
      xy+=x*y;xx+=x*x;yy+=y*y;
    }
    return xy/Math.sqrt(xx*yy);
  });
  const phone=measure(decoded,rate);
  console.log(title,phone.integratedLUFS.toFixed(2),phone.truePeakDBTP.toFixed(2),phone.monoDeltaLU.toFixed(2),Math.min(...match).toFixed(5));
  assert.ok(match.every(r=>r>.998)&&phone.truePeakDBTP< -1&&Math.abs(phone.monoDeltaLU)<1.5);
  return {master:{...measure(pcm,rate),sha:sha(data)},phone:{...phone,match,sha:sha(bytes),bytes:bytes.length}};
}
