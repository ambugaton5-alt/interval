import assert from 'node:assert/strict';
import {mkdirSync,writeFileSync,readFileSync} from 'node:fs';
import {measure} from '../../tools/loudness.mjs';
import {normalize,lu,db,ff,inputHashes,sha,rate} from '../pressure/common.mjs';
import {eq} from '../pressure/amp.mjs';
import {room} from '../connected/studio.mjs';
import {wav} from '../song/wave.mjs';
import {arrange,out} from './arrange.mjs';
import {piano} from './piano.mjs';
import {rhythm} from './rhythm.mjs';

const credits='Interval Sessions 07. Window Seat. Original music and programming. Salamander Grand Piano V3 by Alexander Holm, https://github.com/sfzinstruments/SalamanderGrandPiano, CC BY 3.0 https://creativecommons.org/licenses/by/3.0/. Double bass by D. Smolken, 1958 Otto Rubner, CC0. DRSKit by Lars Muldjord, Bent Bisballe Nyeng and Jes Eiler of DRSDrums, https://github.com/sfzinstruments/DrumGizmo.DRSKit. Dixon Studio Theatre by Ben Lavin, Darren Robinson and Ya-Hsin Chou, Audiolab, University of York via OpenAIR. Kit and room CC BY 4.0 https://creativecommons.org/licenses/by/4.0/. Samples selected, trimmed, resampled, dynamically shaped and mixed with a filtered room response.';
mkdirSync(out,{recursive:true});
const trio=arrange(),play=arrange({mode:'play'});
const rhythmOnly=s=>s.events.filter(e=>e.role!=='piano');
assert.deepEqual(rhythmOnly(trio),rhythmOnly(play));
assert.deepEqual(trio.cues,play.cues);
const {frames,tempo,cues}=trio;
const json=(name,value)=>writeFileSync(out+name+'.json',JSON.stringify(value,null,2));
json('guide',{rate,frames,tempo,cues});
const section=[1,9,17,25,32].map(b=>cues.find(s=>s.bar===b).frame);
const raw=rhythm(trio);
const bass=normalize(raw.bass,-27.1);
const drums=normalize(raw.drums,-32.1);
const stems=[bass,drums];
const pilot=piano(trio);
const pianoGain=db(-22.95-lu(pilot.pcm));
const sendLevel=[.23,.66,.76];
const report=[];
for(const s of [trio,play]){
  const guest=s.mode==='play';
  const keyboard=guest?piano(s):pilot;
  // Keep the close piano in the middle of the stereo picture. The
  // unmodified stereo recording tended to hide high notes on one speaker.
  const keys=keyboard.pcm.map((ch,c)=>eq(ch.map((v,i)=>.83*v+.17*keyboard.pcm[1-c][i]),
    ['hp',78,.73],['peak',283,.86,-1.4],['high',3350,.71,-1.6]).map(v=>pianoGain*v*1.11));
  const players=[...stems,keys];
  const send=new Float32Array(frames);
  for(const [j,stem] of players.entries()){
    for(let i=0;i<frames;i++)send[i]+=.5*sendLevel[j]*(stem[0][i]+stem[1][i]);
  }
  const wet=await room(eq(send,['hp',150,.71],['lp',6700,.7]));
  const roomGain=guest?report[0].roomGain:db(-33.2-lu(wet));
  const sum=wet.map((ch,c)=>ch.map((v,i)=>v*roomGain+bass[c][i]+drums[c][i]+keys[c][i]));
  const gain=guest?report[0].gain:db(-20.5-lu(sum));
  const mix=sum.map(ch=>ch.map(v=>v*gain));
  const master=measure(mix,rate);
  assert.ok(master.truePeakDBTP< -1.05,'Check peak '+master.truePeakDBTP);
  const title=guest?'Window Seat (Play Along)':'Window Seat';
  const file=out+(guest?'02-Window-Seat-Play-Along':'01-Window-Seat');
  const data=wav(mix,title,credits);
  writeFileSync(file+'.wav',data);
  ff(['-y','-i',file+'.wav','-map_metadata','0','-metadata','album=Interval Sessions 07','-codec:a','libmp3lame','-b:a','320k',file+'.mp3']);
  const bytes=readFileSync(file+'.mp3');
  assert.ok(bytes.includes(credits));
  const decoded=ff(['-i',file+'.mp3','-f','f32le','-']);
  assert.equal(decoded.length,frames*8);
  const pcm=new Float32Array(decoded.buffer,decoded.byteOffset,decoded.length/4);
  const stereo=mix.map((ch,c)=>ch.map((_,i)=>pcm[2*i+c]));
  const correlation=stereo.map((ch,c)=>{
    let xy=0,xx=0,yy=0;
    for(let i=0;i<ch.length;i++){
      const x=ch[i],y=mix[c][i];
      xy+=x*y;xx+=x*x;yy+=y*y;
    }
    return xy/Math.sqrt(xx*yy);
  });
  const phone=measure(stereo,rate);
  const sections=section.map((start,j)=>{
    const sub=x=>x.map(ch=>ch.subarray(start,section[j+1]??frames));
    return {start,level:lu(sub(stereo)),parts:players.map(p=>lu(sub(p)))};
  });
  const checks={mode:s.mode,gain,roomGain,sections,master:{...master,sha:sha(data)},
    phone:{...phone,correlation,sha:sha(bytes),bytes:bytes.length}};
  report.push(checks);
  json(s.mode,{...s,piano:keyboard.log,rhythm:raw.log,inputs:inputHashes,...checks});
  console.log(title,phone.integratedLUFS,phone.truePeakDBTP,phone.monoDeltaLU,checks.phone.sha,correlation);
  for(const {start,level,parts} of sections)console.log((start/rate).toFixed(2),level.toFixed(2),parts.map(p=>p?.toFixed(2)??'-'));
  assert.ok(correlation.every(x=>x>.998)&&phone.truePeakDBTP< -1&&Math.abs(phone.monoDeltaLU)<1.5);
}
