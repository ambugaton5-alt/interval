import assert from 'node:assert/strict';
import {mkdirSync,readFileSync,writeFileSync} from 'node:fs';
import {lu,db,ff,sha,rate,normalize,inputHashes} from '../pressure/common.mjs';
import {eq} from '../pressure/amp.mjs';
import {measure} from '../../tools/loudness.mjs';
import {renderKit} from '../pressure/drums.mjs';
import {drive} from '../gain/drive.mjs';
import {clean,room} from '../connected/studio.mjs';
import {piano} from '../trio/piano.mjs';
import {wav} from '../song/wave.mjs';
import {out} from './arrange.mjs';
import {credits} from './credits.mjs';
import {bridge} from './bridges.mjs';
import {instrument,playBass} from './players.mjs';
import {tines} from './tines.mjs';

mkdirSync(out,{recursive:true});
const recordings=[],report=[];
let pianoTrim;
for(const style of ['pop','prog']){
  const score=bridge(style),pop=style==='pop';
  const {frames,resolution}=score;
  const {di,notes}=instrument(score,'rhythm');
  const guitar=pop?await clean(di):await drive(di,'rock',-5.5);
  const bass=playBass(score);
  const keys=tines(score);
  const grand=piano(score);
  // Calibrate the grand on the common return, away from the drum kit.
  if(pop)pianoTrim=db(-24-lu(grand.pcm.map(x=>x.subarray(resolution))));
  const pf=grand.pcm.map((x,c)=>eq(x.map((v,i)=>(v*.76+.24*grand.pcm[1-c][i])*pianoTrim),
    ['hp',60,.74],['peak',285,.85,-1.4]));
  const kit=normalize(renderKit(score.drums,frames),-26.9);
  const low=normalize([bass.pcm,bass.pcm],pop?-26.5:-24.7);
  const tine=normalize(keys.pcm.map(ch=>eq(ch,['hp',116,.7],['peak',300,.78,-1.6])),pop?-29:-26.1);
  const comp=normalize([guitar.map(v=>v*1.16),guitar.map(v=>v*.82)],pop?-30:-27.3);
  const sum=kit.map((ch,c)=>ch.map((v,i)=>v+low[c][i]+tine[c][i]+comp[c][i]+pf[c][i]));
  const send=eq(sum[0].map((v,i)=>.5*(v+sum[1][i])-low[0][i]*.75),['hp',160,.7],['lp',6240,.78]);
  const wet=normalize(await room(send),-34);
  const mix=normalize(sum.map((ch,c)=>ch.map((v,i)=>
    (v+wet[c][i])*Math.min(1,i/56,(frames-1-i)/(rate*.39)))),-21);
  recordings.push(mix);
  report.push({score,notes,bass:bass.log,tines:keys.log,piano:grand.log,measurement:measure(mix,rate)});
}
const start=recordings[0][0].length+Math.round(rate*.46);
const length=start+recordings[1][0].length;
const both=recordings[0].map((ch,c)=>{
  const x=new Float32Array(length);
  x.set(ch);x.set(recordings[1][c],start);
  return x;
});
const file=out+'03-Tidal-Lock-Two-Bridges';
const title='Tidal Lock (Two Bridges)';
const data=wav(both,title,credits);
writeFileSync(file+'.wav',data);
ff(['-y','-i',file+'.wav','-map_metadata','0','-metadata','album=Interval Sessions 07B','-codec:a','libmp3lame','-b:a','320k',file+'.mp3']);
const bytes=readFileSync(file+'.mp3');
assert.ok(bytes.includes(credits));
const raw=ff(['-i',file+'.mp3','-f','f32le','-']);
assert.equal(raw.length,8*length);
const pcm=new Float32Array(raw.buffer,raw.byteOffset,raw.length/4);
const decoded=both.map((ch,c)=>ch.map((_,i)=>pcm[2*i+c]));
const phone=measure(decoded,rate);
const levels=[lu(decoded.map(x=>x.subarray(0,recordings[0][0].length))),lu(decoded.map(x=>x.subarray(start)))];
console.log(title,start/rate,length/rate,phone.integratedLUFS,phone.truePeakDBTP,phone.monoDeltaLU,levels);
writeFileSync(file+'.json',JSON.stringify({report,start,phone,levels,inputHashes,sha:sha(bytes)},null,2));
assert.ok(levels.every(l=>Math.abs(l+21)<.1)&&Math.abs(phone.monoDeltaLU)<1.5&&phone.truePeakDBTP< -1);
