// Two passes of one DI. Use the rehearsal's decisions and the same
// instrument trims in both halves, including the interrupted answer.
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {Rehearsal} from '../recognition/session.mjs';
import {catalogue} from '../recognition/book.mjs';
import {follow} from '../recognition/follow.mjs';
import {hammers} from '../pianist/hammer.mjs';
import {record} from '../grand/recording.mjs';
import {playBass} from '../tidal/players.mjs';
import {renderKit} from '../pressure/drums.mjs';
import {level,mono,mix} from '../dialogue/studio.mjs';
import {rate,ff,sha} from '../pressure/common.mjs';
import {measure} from '../../tools/loudness.mjs';
import {wav} from '../song/wave.mjs';
import {credits as source} from '../tidal/credits.mjs';

const title='Room to Breathe',album='Interval Sessions 13';
const credits=source.replace('Interval Sessions 07B. Tidal Lock.',album+'. '+title+'.')
  .replace(/jRhodes3d by Jeff Learman, [^ ]+ /,'').replace('jRhodes3d, ','').replace('tremolo and','and');
const out='dev/sound-lab/out/anticipation/';
function read(track){
  const data=readFileSync(out+'turn-'+track+'.f32');
  return new Float32Array(data.buffer,data.byteOffset,data.byteLength/4);
}
const dry=read('dry'),amp=read('amp');
assert.equal(dry.length,amp.length);
const report=[],events=[],drums=[],cuts=[];
let frames=0;
for(const timing of ['original','follow']){
  const session=new Rehearsal(catalogue(),{timing,bpm:108,style:'soul',logStops:true});
  const {actions,log}=follow(dry,session);
  const start=frames/rate;
  const replies=actions.filter(a=>a.type==='reply');
  assert.equal(log.filter(e=>e.k==='on').length,36);
  assert.equal(replies.length,timing==='follow'?1:2);
  for(const [i,a] of actions.entries()){
    if(a.type==='stop'){
      cuts.push([frames+Math.round(a.at*rate),frames+Math.round(actions[i+1].at*rate)]);
      continue;
    }
    const next=actions[i+1],until=next?.type==='stop'?next.at:Infinity;
    for(const e of a.events){
      const t=a.at+e.b*60/a.bpm;
      if(t>=until)continue;
      const frame=frames+Math.round(t*rate);
      if(e.part==='drums')drums.push({lane:e.lane,v:e.vel,frame});
      else events.push({role:e.part,id:'event'+events.length,n:e.midi,v:e.vel,
        frame,endFrame:frame+Math.round(e.d*60/a.bpm*rate)});
    }
  }
  report.push({timing,start,actions});
  console.log(timing,start,replies.map(a=>[start+a.at,a.bpm]));
  frames+=Math.ceil((replies.at(-1).end+1.38)*rate/1152)*1152;
}
const call=new Float32Array(frames),trim={};
for(const take of report)call.set(amp,Math.round(take.start*rate));
const score={events,drums,rate,frames,pedals:[]};
function interrupt(channels){
  for(const [from,to] of cuts)for(const ch of new Set(channels))
    for(let i=from;i<to;i++)ch[i]*=Math.max(0,1-(i-from)/(.014*rate));
  return channels;
}
const pcm=await mix([
  [level(mono(call),-20.5,trim,'guitar'),.47],
  [level(interrupt(record(score,hammers(score)).pcm),-23.6,trim,'grand'),.63],
  [level(interrupt(mono(playBass(score).pcm)),-25.8,trim,'bass'),.13],
  [level(interrupt(renderKit(drums,frames)),-25.8,trim,'kit'),.36]
],trim,-20.6);
const path=out+title;
writeFileSync(path+'.wav',wav(pcm,title,credits));
ff(['-y','-i',path+'.wav','-map_metadata','-1','-metadata','comment='+credits,
  '-metadata','title='+title,'-metadata','album='+album,'-metadata','artist=Interval',
  '-codec:a','libmp3lame','-b:a','320k',path+'.mp3']);
const bytes=readFileSync(path+'.mp3');
assert.ok(bytes.includes(credits));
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
console.log(frames/rate,bytes.length,check.integratedLUFS,check.truePeakDBTP,check.monoDeltaLU,fidelity);
assert.ok(Math.abs(check.monoDeltaLU)<1.5&&check.truePeakDBTP< -1&&fidelity.every(v=>v>.998));
writeFileSync(path+'.json',JSON.stringify({report,trim,check,fidelity,bytes:bytes.length,sha:sha(bytes)},null,2));
