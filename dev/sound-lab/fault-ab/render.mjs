// A local reprint of the 13.5 session. The four desks and room stay locked.
import assert from 'node:assert/strict';
import {readFileSync as read,writeFileSync as write,mkdirSync} from 'node:fs';
import {scoreFor} from '../human/studio.mjs';
import {metal} from '../human/metal.mjs';
import {guitarBars} from '../human/wall.mjs';
import {pickup} from '../living/heel.mjs';
import {stack} from '../living/stack.mjs';
import {at} from '../living/clock.mjs';
import {rate,sha,db,lu,ff,mul,rms} from '../pressure/common.mjs';
import {eq} from '../pressure/amp.mjs';
import {renderKit} from '../pressure/drums.mjs';
import {bass} from '../human/bass.mjs';
import {record} from '../grand/recording.mjs';
import {hammers} from '../pianist/hammer.mjs';
import {mix,mono} from '../dialogue/studio.mjs';
import {wav} from '../song/wave.mjs';
import {measure} from '../../tools/loudness.mjs';

export const out='dev/sound-lab/out/fault-ab/';
const src='dev/sound-lab/out/human/The Seventh Fault';
const ref=JSON.parse(read(src+'.json')),original=read(src+'.wav');
const comment=original.indexOf('ICMT')+8;
assert.ok(comment>8);
export const credits=original.toString('utf8',comment,original.indexOf(0,comment));
assert.ok(credits.includes('RiffSmith Distorted'));
export const files=['01 Guitars - Before','02 Guitars - After','03 Band - Before','04 Band - After'];
const scale=(pcm,g)=>pcm.map(ch=>mul(ch,g));

export function desk(sides){
  const low=sides.map(s=>eq(s,['lp',260,.72]));
  return sides.map((s,c)=>eq(s.map((v,i)=>
    v+.154*sides[1-c][i]+.18*(low[1-c][i]-low[c][i])),
    ['peak',1740,1.4,-1.5],['peak',3550,1.6,-1.1]));
}

export function encode(name,master,info=credits,destination=out,song='The Seventh Fault'){
  const title=song+' · '+name;
  const path=destination+name;
  const frames=Math.ceil(master[0].length/1152)*1152;
  const pcm=master.map(ch=>{
    const y=new Float32Array(frames);
    y.set(ch);
    return y;
  });
  const bytes=wav(pcm,title,info);
  write(path+'.wav',bytes);
  ff(['-y','-i',path+'.wav','-map_metadata','-1','-metadata','comment='+info,
    '-metadata','title='+title,'-metadata','album='+song+' · Tone comparison',
    '-metadata','artist=Interval','-codec:a','libmp3lame','-b:a','320k',path+'.mp3']);
  const mp3=read(path+'.mp3');
  assert.ok(mp3.includes(info));
  const raw=ff(['-i',path+'.mp3','-f','f32le','-']);
  assert.equal(raw.length,frames*8);
  const x=new Float32Array(raw.buffer,raw.byteOffset,raw.length/4);
  const decoded=pcm.map((ch,c)=>ch.map((_,i)=>x[i*2+c]));
  const fidelity=decoded.map((ch,c)=>{
    let xy=0,xx=0,yy=0;
    for(let i=0;i<frames;i++){
      const a=ch[i],b=pcm[c][i];
      xy+=a*b;xx+=a*a;yy+=b*b;
    }
    return xy/Math.sqrt(xx*yy);
  });
  const check=measure(decoded,rate);
  console.log(name,check.integratedLUFS,check.truePeakDBTP,check.monoDeltaLU,fidelity);
  assert.ok(check.truePeakDBTP< -1&&fidelity.every(v=>v>.998));
  return {check,fidelity,wav:sha(bytes),mp3:sha(mp3)};
}

async function render(){
  mkdirSync(out,{recursive:true});
  const piece=metal(),score=scoreFor(piece);
  assert.equal(sha(JSON.stringify(score)),ref.score);
  assert.equal(sha(read(src+'.mp3')),ref.sha);
  const from=at(1),to=from+score.frames;
  const hands=[0,1].map(side=>pickup(guitarBars(piece,side),side,{from,to}));
  const setting=ref.trim;
  const parts=[
    [scale(record(score,hammers(score)).pcm,setting.grand),.63],
    [scale(mono(bass(score).pcm),setting.bass),.13],
    [scale(renderKit(score.drums,score.frames),setting.kit),.36]
  ];
  const before=desk([await stack(hands[0].di,0),await stack(hands[1].di,1)]);
  console.log('Original pair',lu(before),'DIs',hands.map(h=>[h.notes.length,rms(h.di),sha(h.di)]));
  const route=async pair=>{
    const guitar=[scale(pair,setting.guitar),.23];
    const full=await mix([guitar,...parts],{...setting});
    const solo=await mix([guitar],{...setting});
    return {full,solo:scale(solo,db(-20-lu(solo)))};
  };
  const a=await route(before);
  const data=original.indexOf('data')+8;
  const baseline=wav(a.full,'reference',credits);
  const offset=baseline.indexOf('data')+8;
  let error=0;
  for(let i=0;i<score.frames*6;i+=3){
    error=Math.max(error,Math.abs(baseline.readIntLE(offset+i,3)-original.readIntLE(data+i,3)));
  }
  console.log('Largest change from original 24-bit PCM in integer steps',error);
  assert.ok(error<=4,'Reproduction drifted');
  const report={original:sha(original),error,score:ref.score,files:{}};
  report.files[files[0]]=encode(files[0],a.solo);
  report.files[files[2]]=encode(files[2],a.full);
  if(process.argv.includes('--before'))return;
  const {reamp}=await import('./tone.mjs');
  const {pair,stats}=await reamp(hands,from,desk);
  const match=db(lu(before)-lu(pair));
  const b=await route(scale(pair,match));
  console.log('Guitar match',match,'LUFS of B',lu(b.full));
  const info=credits+' Alternate input voicing, dynamic EQ, guitar bus compression and a reamped lower octave during the breakdown.';
  report.files[files[1]]=encode(files[1],b.solo,info);
  report.files[files[3]]=encode(files[3],b.full,info);
  for(const [i,j] of [[0,1],[2,3]]){
    const m=k=>report.files[files[k]].check;
    assert.ok(Math.abs(m(i).integratedLUFS-m(j).integratedLUFS)<.1);
    assert.ok(Math.abs(m(j).monoDeltaLU)<(i===0?1.8:1.5));
  }
  write(out+'results.json',JSON.stringify({...report,match,stats},null,2));
}
if(import.meta.main)await render();
