import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {measure} from '../../tools/loudness.mjs';
import {db,rate,sha,inputHashes,ff,normalize,lu} from '../pressure/common.mjs';
import {eq} from '../pressure/amp.mjs';
import {renderKit} from '../pressure/drums.mjs';
import {room} from '../connected/studio.mjs';
import {piano} from '../trio/piano.mjs';
import {wav} from '../song/wave.mjs';
import {tines} from './tines.mjs';
import {playBass,guitars} from './players.mjs';
import {arrange,out} from './arrange.mjs';

import {credits} from './credits.mjs';
const band=arrange(),play=arrange({mode:'play'});
const {frames,tempo,cues}=band;
const save=(name,data)=>writeFileSync(out+name+'.json',JSON.stringify(data,null,2));
const notes=(s,r)=>s.events.filter(e=>e.role===r);
assert.deepEqual(band.cues,play.cues);
assert.deepEqual(band.drums,play.drums);
for(const r of ['bass','piano'])assert.deepEqual(notes(band,r),notes(play,r));
assert.deepEqual(notes(band,'lead').filter(e=>!e.guest),notes(play,'lead'));
if(!process.argv.includes('--reuse'))await guitars();
const amps=JSON.parse(readFileSync(out+'amps.json'));
assert.equal(amps.hash,sha(JSON.stringify(band)),'Reprint guitar amps');
save('guide',{frames,tempo,cues,rate});
const at=bar=>bar===49?frames:cues.find(c=>c.bar===bar).frame;
function track(role){
  const data=readFileSync(out+role+'.f32');
  assert.equal(sha(data),amps[role]);
  assert.equal(data.length,4*frames);
  return new Float32Array(data.buffer,data.byteOffset,frames);
}
const mono=(x,g=1)=>[x.map(v=>v*g),x.map(v=>v*g)];
const pan=(x,pos)=>[x.map(v=>v*Math.sqrt(1-pos)),x.map(v=>v*Math.sqrt(1+pos))];
const beat=rate*60/tempo;
function space(x,panPos,times,amts){
  const tape=eq(x,['hp',320,.64],['lp',3400,.64]);
  return pan(x,panPos).map((ch,c)=>ch.map((v,i)=>{
    const lag=Math.round(beat*times[c]);
    return v+amts[c]*((tape[i-lag]??0)+.36*(tape[i-2*lag]??0));
  }));
}
const drumsLog=[];
const kit=normalize(renderKit(band.drums,frames,e=>drumsLog.push(e)),-26.3);
const bass=playBass(band);
const low=normalize(mono(bass.pcm),-26.4);
const grand=piano(band);
const pf=normalize(grand.pcm.map((ch,c)=>eq(ch.map((v,i)=>v*.78+.22*grand.pcm[1-c][i]),
  ['hp',59,.73],['peak',315,.88,-1.6],['high',3340,.7,-.7])),-24);
const singer=eq(track('lead'),['hp',106,.72],['peak',2500,.86,-1.5],['high',3800,.7,-1.5]);
const guitar=eq(track('rhythm'),['hp',97,.7],['peak',235,.72,-1.4]);
const sameTone=notes(band,'rhythm');
const inputLevels={};
const report=[];
for(const score of [band,play]){
  const guest=score.mode==='play';
  const keys=tines(score);
  const tine=keys.pcm.map((ch,c)=>eq(ch,['hp',106,.74],['peak',300,.88,-2],
    ['high',1940,.72,1.7]).map(v=>v*(c?1.13:.85)));
  if(!guest)inputLevels.tine=db(-29.4-lu(tine));
  const electric=tine.map(ch=>ch.map(v=>v*inputLevels.tine));
  const dry=singer.slice();
  if(guest){
    // Make the cut in the rests on either side, leaving time for the
    // guitar's last fingertip release. Echo comes after the handoff.
    for(const [a,b] of [[9,13],[37,45]]){
      const first=at(a)-6400,end=at(b)-4600;
      assert.ok(dry.subarray(first,first+480).every(v=>Math.abs(v)<.00002));
      assert.ok(dry.subarray(end-480,end).every(v=>Math.abs(v)<.00002));
      dry.fill(0,first,end);
    }
  }
  const lead=space(dry,.05,[.75,1],[.17,.118]);
  const comp=notes(score,'rhythm');
  // Same fretting and contact times on the guest pass. Follow the
  // quieter sweeps with one fader ride rather than changing takes.
  assert.deepEqual(comp,sameTone);
  const bed=space(guitar.map((v,i)=>{
    const ramp=Math.max(0,Math.min(1,(i-at(37)+3000)/3000,(at(45)-i)/5200));
    return v*(guest?1-.09*ramp:1);
  }),-.34,[.5,.75],[.063,.202]);
  const parts=[kit,low,pf,electric,bed,lead];
  const send=new Float32Array(frames);
  for(const [j,channels] of parts.entries()){
    const depth=[.35,.105,.78,.51,.51,.82][j];
    for(let i=0;i<frames;i++)send[i]+=(channels[0][i]+channels[1][i])*.5*depth;
  }
  const ambience=await room(eq(send,['hp',176,.68],['lp',6200,.7]));
  if(!guest)inputLevels.room=db(-34-lu(ambience));
  const sum=ambience.map((ch,c)=>ch.map((v,i)=>{
    let x=v*inputLevels.room;
    for(const p of parts)x+=p[c][i];
    return x;
  }));
  if(!guest)inputLevels.band=db(-20.5-lu(sum));
  const mix=sum.map(ch=>ch.map((v,i)=>v*inputLevels.band*Math.min(1,(frames-i-1)/12800)));
  const master=measure(mix,rate);
  const title=guest?'Tidal Lock (Play Along)':'Tidal Lock';
  console.log(title,master.integratedLUFS,master.truePeakDBTP,master.monoDeltaLU);
  const file=out+(guest?'02-Tidal-Lock-Play-Along':'01-Tidal-Lock');
  const data=wav(mix,title,credits);
  writeFileSync(file+'.wav',data);
  ff(['-y','-i',file+'.wav','-map_metadata','0','-metadata','album=Interval Sessions 07B','-codec:a','libmp3lame','-b:a','320k',file+'.mp3']);
  const bytes=readFileSync(file+'.mp3');
  assert.ok(bytes.includes(credits));
  const decoded=ff(['-i',file+'.mp3','-f','f32le','-']);
  assert.equal(decoded.length,frames*8);
  const pcm=new Float32Array(decoded.buffer,decoded.byteOffset,decoded.length/4);
  const stereo=mix.map((ch,c)=>ch.map((_,i)=>pcm[2*i+c]));
  const correlation=stereo.map((ch,c)=>{
    let xy=0,xx=0,yy=0;
    for(let i=0;i<frames;i++){
      const x=ch[i],y=mix[c][i];
      xy+=x*y;xx+=x*x;yy+=y*y;
    }
    return xy/Math.sqrt(xx*yy);
  });
  const phone=measure(stereo,rate);
  const sections=[1,5,9,13,17,25,29,33,37,45].map((bar,j,bars)=>{
    const segment=x=>x.map(ch=>ch.subarray(at(bar),at(bars[j+1]??49)));
    return {bar,start:at(bar)/rate,level:lu(segment(stereo)),parts:parts.map(p=>lu(segment(p)))};
  });
  const check={mode:score.mode,inputLevels,sections,master:{...master,sha:sha(data)},
    phone:{...phone,correlation,sha:sha(bytes),bytes:bytes.length}};
  report.push(check);
  save(score.mode,{...score,piano:grand.log,tines:keys.log,bass:bass.log,kit:drumsLog,inputs:{...inputHashes,...amps.inputHashes},...check});
  console.log('MP3',phone.integratedLUFS,phone.truePeakDBTP,phone.monoDeltaLU,correlation,check.phone.sha);
  for(const {bar,start,level,parts} of sections)console.log(bar,start.toFixed(2),level.toFixed(2),parts.map(x=>x?.toFixed(1)??'-').join(' '));
}
for(const {phone,master} of report){
  assert.ok(phone.correlation.every(x=>x>.998));
  assert.ok(Math.max(phone.truePeakDBTP,master.truePeakDBTP)<-1);
  assert.ok(Math.abs(phone.monoDeltaLU)<1.5);
}
