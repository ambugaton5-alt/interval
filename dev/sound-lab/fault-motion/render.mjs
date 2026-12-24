import assert from 'node:assert/strict';
import {mkdirSync,readFileSync as read,writeFileSync as write} from 'node:fs';
import {performance} from './hands.mjs';
import {pickup} from '../living/heel.mjs';
import {at} from '../living/clock.mjs';
import {guitarBars} from '../human/wall.mjs';
import {rig} from './rig.mjs';
import {scoreFor} from '../human/studio.mjs';
import {metal} from '../human/metal.mjs';
import {bass} from '../human/bass.mjs';
import {renderKit} from '../pressure/drums.mjs';
import {record} from '../grand/recording.mjs';
import {hammers} from '../pianist/hammer.mjs';
import {mix,mono} from '../dialogue/studio.mjs';
import {db,lu,sha,rate,mul} from '../pressure/common.mjs';
import {out as previous,files,credits,encode} from '../fault-ab/render.mjs';

export const out='dev/sound-lab/out/fault-motion/';
export const names=['01 Guitars - Previous','02 Guitars - New rig','03 Guitars - New rig and hands',
  '04 Band - Previous','05 Band - New rig','06 Band - New rig and hands'];
const scale=(x,g)=>x.map(ch=>mul(ch,g));
const prior=JSON.parse(read(previous+'results.json'));
const {trim,score:hash}=JSON.parse(read('dev/sound-lab/out/human/The Seventh Fault.json'));
const piece=metal(),score=scoreFor(piece);
assert.equal(sha(JSON.stringify(score)),hash);
assert.equal(hash,prior.score);

export function pcm(path){
  const wav=read(path);
  assert.equal(wav.readUInt16LE(34),24);
  const start=wav.indexOf('data')+8;
  const n=wav.readUInt32LE(start-4)/6;
  return [0,1].map(c=>Float32Array.from({length:n},(_,i)=>wav.readIntLE(start+6*i+3*c,3)/8388608));
}

function excerpt(){
  // Equal-length windows across all three versions, with a short breath
  // between takes. No gain changes inside the reel.
  const plays=names.map((name,i)=>({name,at:i<3?i*4.5:13.5+(i-3)*9,
    from:i<3?2:42.68,length:i<3?4:8.5}));
  const y=[0,1].map(()=>new Float32Array(40.5*rate));
  for(const {name,at,from,length} of plays){
    const src=pcm(out+name+'.wav');
    const start=Math.round(from*rate),dest=at*rate,n=length*rate;
    for(const c of [0,1])for(let j=0;j<n;j++)
      y[c][dest+j]=src[c][start+j]*Math.min(1,j/480,(n-j)/1920);
  }
  return {plays,audio:encode('00 Three passes',y,credits+' Previous, new rig, then new rig with revised picking. Guitars followed by full band.',out)};
}

async function run(){
  mkdirSync(out,{recursive:true});
  const report={hash,tracks:{},rig:{}};
  for(const [id,idx] of [[1,0],[3,3]]){
    const ref=prior.files[files[id]];
    for(const ext of ['wav','mp3']){
      const bytes=read(previous+files[id]+'.'+ext);
      assert.equal(sha(bytes),ref[ext]);
      write(out+names[idx]+'.'+ext,bytes);
    }
    report.tracks[names[idx]]=ref;
  }
  const parts=[
    [scale(record(score,hammers(score)).pcm,trim.grand),.63],
    [scale(mono(bass(score).pcm),trim.bass),.13],
    [scale(renderKit(score.drums,score.frames),trim.kit),.36]
  ];
  for(const change of [false,true]){
    const idx=change?2:1;
    const hands=[0,1].map(side=>performance(piece,side,change));
    const direct=hands.map(h=>sha(h.di));
    if(!change)assert.deepEqual(direct,[0,1].map(side=>sha(pickup(guitarBars(piece,side),
      side,{from:at(1),to:at(1)+score.frames}).di)));
    const {pair,stats}=await rig(hands,score);
    const g=db(-20-lu(pair));
    console.log(names[idx],direct,stats,g);
    report.rig[names[idx]]={direct,stats,g};
    const guitar=[scale(pair,g),.23];
    const solo=await mix([guitar],{...trim});
    const full=await mix([guitar,...parts],{...trim});
    const tag=credits+' New rig with kick-timed low EQ, no lower octave.'+
      (change?' Revised picking, pressure and stops.':' Earlier picking.');
    report.tracks[names[idx]]=encode(names[idx],scale(solo,db(-20-lu(solo))),tag,out);
    report.tracks[names[idx+3]]=encode(names[idx+3],full,tag,out);
  }
  for(const {check} of Object.values(report.tracks)){
    assert.ok(Math.abs(check.integratedLUFS+20)<.1);
    assert.equal(check.frames,3388032);
    assert.ok(Math.abs(check.monoDeltaLU)<1.75);
  }
  report.preview=excerpt();
  write(out+'results.json',JSON.stringify(report,null,2));
}
if(import.meta.main)await run();
