import assert from 'node:assert/strict';
import {mkdirSync,writeFileSync,readFileSync} from 'node:fs';
import {seat,eq} from '../pressure/amp.mjs';
import {renderKit} from '../pressure/drums.mjs';
import {room} from '../connected/studio.mjs';
import {db,lu,ff,rate,sha,normalize,inputHashes} from '../pressure/common.mjs';
import {measure} from '../../tools/loudness.mjs';
import {wav} from '../song/wave.mjs';
import {frames,at,step,out,tempo,sections,kitScore,strokes} from './score.mjs';
import {timing,contrast} from './check.mjs';
import {amp} from './amp.mjs';
import {guitar,bass} from './players.mjs';
import {sing} from './melody.mjs';

const title='Dead Stop',file=out+'07-Dead-Stop';
const credits='Interval Sessions 06. Dead Stop. Original music and programming. FreePats FSBS Electric Guitar Direct and Karoryfer Samples Black And Blue Basses finger bass (CC0). Guitar-TECHS, Hegel Pedroza, Wallace Abreu, Ryan M. Corey and Iran R. Roman, https://zenodo.org/records/14963133, P1 Ibanez PF300. EG-IPT v1 by Marco Fiorini, Nicolas Brochec, Joakim Borg and Riccardo Pasini, https://zenodo.org/records/15205644, estimated clean amp, cabinet and SM57 response. Guitar takes trimmed, tuned, damped and reamped. DRSKit by Lars Muldjord, Bent Bisballe Nyeng and Jes Eiler of DRSDrums, close mics edited and mixed. Dixon Studio Theatre by Ben Lavin, Darren Robinson and Ya-Hsin Chou, Audiolab, University of York via OpenAIR, shaped stereo response. Guitar-TECHS, EG-IPT, DRSKit and room CC BY 4.0 https://creativecommons.org/licenses/by/4.0/.';
mkdirSync(out,{recursive:true});
const track=()=>new Float32Array(frames);
const stereo=()=>[track(),track()];
const pair=[0,1].map(c=>guitar(c));
const sides=pair.map(({di},c)=>{
  const y=amp(di,c);
  return normalize([y,y],-21.7)[0];
});
const attacks=timing(sides,strokes().filter(e=>e.bar<25));
const pulse=contrast(attacks);
console.log('Guitar attacks',pulse);
assert.ok(pulse.accentDB.every(x=>x>0)&&pulse.lagMs[0]>=-2&&pulse.lagMs[1]<=12);
const rhythm=seat(sides,.71);
const entrances=[at(3,-.2),at(11,-.2),at(19,-.2)];
for(let c=0;c<2;c++){
  for(let j=0;j<frames;j++){
    const intro=j<entrances[0],hook=j>=entrances[1]&&j<entrances[2];
    rhythm[c][j]*=intro?db(1.7):hook?db(-1.95):1;
  }
}
const low=bass(),hits=[];
const bassTrack=normalize([low.pcm,low.pcm],-26.6);
const drums=normalize(renderKit(kitScore(),frames,h=>hits.push(h)),-24.7);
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
const send=track();
for(const [stem,gain] of [[rhythm,.4],[drums,.59],[lead,.48],[bassTrack,.061]]){
  for(let i=0;i<frames;i++)send[i]+=gain*(stem[0][i]+stem[1][i]);
}
const wet=normalize(await room(eq(send,['hp',185,.69],['lp',6400,.69])),-33.8);
const stems={rhythm,bassTrack,drums,lead,wet};
const sum=stereo();
for(const stem of Object.values(stems)){
  for(let c=0;c<2;c++)for(let i=0;i<frames;i++)sum[c][i]+=stem[c][i];
}
const mix=normalize(sum,-20.5);
const master=measure(mix,rate);
assert.ok(master.truePeakDBTP< -1.3);
const bytes=wav(mix,title,credits);
writeFileSync(file+'.wav',bytes);
ff(['-y','-i',file+'.wav','-map_metadata','0','-metadata','album=Interval Sessions 06',
  '-codec:a','libmp3lame','-b:a','320k',file+'.mp3']);
const mp3=readFileSync(file+'.mp3');
assert.ok(mp3.includes(credits));
const f32=ff(['-i',file+'.mp3','-f','f32le','-']);
assert.equal(f32.length,8*frames);
const x=new Float32Array(f32.buffer,f32.byteOffset,f32.length/4);
const decoded=stereo().map((ch,c)=>ch.map((_,j)=>x[j*2+c]));
const phone=measure(decoded,rate);
assert.ok(phone.truePeakDBTP< -1&&phone.monoDeltaLU> -1.5);
const correlation=mix.map((ch,c)=>{
  let xx=0,xy=0,yy=0;
  for(const [i,v] of ch.entries()){
    const y=decoded[c][i];
    xx+=v*v;xy+=v*y;yy+=y*y;
  }
  return xy/Math.sqrt(xx*yy);
});
assert.ok(correlation.every(r=>r>.999));
const cues=[];
for(const [j,[name,b]] of sections.entries()){
  const start=j?at(b):0,end=j+1<sections.length?at(sections[j+1][1]):frames;
  const slice=pcm=>pcm.map(ch=>ch.subarray(start,end));
  const levels=Object.values(stems).map(s=>lu(slice(s)));
  const m=measure(slice(decoded),rate);
  cues.push({name,b,start,end,levels,metrics:m});
  console.log(name,(start/rate).toFixed(2),m.integratedLUFS.toFixed(2),m.monoDeltaLU.toFixed(2),
    levels.map(v=>v?.toFixed(1)??'-').join(' '));
}
const report={tempo,frames,inputs:inputHashes,cues,guitars:pair.map(t=>t.notes),hits,bass:low.notes,
  melody:solo.notes,attacks,pulse,master:{...master,sha:sha(bytes)},phone:{...phone,sha:sha(mp3),bytes:mp3.length,correlation}};
writeFileSync(out+'session.json',JSON.stringify(report,null,2));
console.log('Phone',phone.integratedLUFS,phone.truePeakDBTP,phone.monoDeltaLU,correlation,mp3.length,sha(mp3));
