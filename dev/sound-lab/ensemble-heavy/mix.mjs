import assert from 'node:assert/strict';
import {readFileSync as read,writeFileSync as write} from 'node:fs';
import {shape} from '../../../studio-room.js';
import {convolver} from '../gain/speaker.mjs';
import {drums as oldDrums,bass as oldBass} from '../balance/desk.mjs';
import {frames,at} from '../groove/score.mjs';
import {pcm} from '../fault-motion/render.mjs';
import {eq} from '../pressure/amp.mjs';
import {rate,db,normalize,lu,sha,ff} from '../pressure/common.mjs';
import {compress} from './drums.mjs';
import {out,mix,gain} from './source.mjs';
import {wav} from '../song/wave.mjs';
import {measure} from '../../tools/loudness.mjs';

const prior='dev/sound-lab/out/balance/';
export const json=file=>JSON.parse(read(out+file+'.json'));
export const tags=JSON.parse(read(prior+'stems.json')).credits+
  ' Alternate performance and mix. Retuned SG and Guitar-TECHS P1 palm strokes, one DRSKit room mix, velocity and timing changes, additional shared room, separate bass processing. Earlier comparisons also include MuldjordKit by Lars Muldjord and the DrumGizmo team (SFZ by kinwie), https://github.com/sfzinstruments/DrumGizmo.MuldjordKit CC BY 4.0.';
const read32=b=>new Float32Array(b.buffer,b.byteOffset,b.length/4);
export function stem(name,part,count=2){
  const {hashes}=json(name);
  return Array.from({length:count},(_,c)=>{
    const key=name+'-'+part+c+'.f32',data=read(out+key);
    assert.equal(sha(data),hashes[key]);
    return read32(data);
  });
}
const oldStem=name=>[0,1].map(c=>read32(read(prior+name+c+'.f32')));
const section=x=>lu(x.map(ch=>ch.subarray(at(3),at(11))));
const pad=x=>x.map(ch=>ch.slice(0,frames));
const ref=JSON.parse(read(prior+'results.json'));
function reference(){
  const archive=prior+'02 Dead Stop - New hands.wav';
  assert.equal(sha(read(archive)),ref.prints['02 Dead Stop - New hands'].wav);
  const old=pad(pcm(archive));
  const raw=pcm(prior+'05 Hands.wav').map(ch=>ch.map((s,i)=>s*(i>=at(11,-.2)&&i<at(19,-.2)?db(-1.95):1)));
  const guitar=gain(raw,ref.levels[4]-section(raw));
  const kit=oldDrums(pcm(prior+'07 Kit.wav'));
  const floor=oldBass(oldStem('bassTrack')),lead=gain(oldStem('lead'),-1.8);
  const control=normalize(mix([kit,floor,lead,guitar]),-20.5);
  let error=0;
  for(const c of [0,1])for(let j=0;j<frames;j++)error=Math.max(error,Math.abs(old[c][j]-control[c][j]));
  console.log('20.5 control',error);
  assert.ok(error<3e-7);
  return {old,kit,floor,lead,guitar,error};
}
// A single stereo send. Use one seat from the four-channel theatre IR.
// Feed the actual kit into it. No separately triggered sample or predelay.
export function room(send,level=-34.15){
  const spec=JSON.parse(read('rooms/rooms.json')).room;
  const raw=read32(ff(['-i','rooms/'+spec.file,'-f','f32le','-']));
  const seat=[0,1].map(c=>Float32Array.from({length:raw.length/4},(_,i)=>raw[4*i+c]));
  const {ch}=shape(seat,rate,spec,.46);
  const pre=eq(send,['hp',158,.76],['lp',7200,.71]);
  const wet=ch.map(ir=>convolver(ir)(pre));
  return level===null?wet:normalize(wet,level);
}
function save(name,x){
  const m=measure(x,rate);
  console.log(name,m.integratedLUFS.toFixed(2),m.truePeakDBTP.toFixed(2),m.monoDeltaLU.toFixed(2));
  write(out+name+'.wav',wav(x,name,tags));
  return m;
}
function listen(name,x){
  return save(name,normalize(x,-23));
}
export function master(x){
  const air=x.map(ch=>eq(ch,['hp',24,.69],['peak',295,.9,-.55],['high',6800,.7,.96]));
  const gl=compress(air,.096,1.85,26,107,.64);
  return normalize(gl.map(ch=>ch.map(v=>.81*Math.tanh(v/.81))),-20.5);
}
export const space=x=>x.map((ch,c)=>ch.map((v,i)=>{
    // Very quiet early wall reflections, independent of the dry centre.
    const other=x[1-c];
    return v+.062*(other[i-(c?811:627)]??0)-.052*(ch[i-(c?1543:1873)]??0);
  }));
export const leadTrack=(raw=gain(oldStem('lead'),-1.8))=>raw.map(ch=>eq(ch,['hp',147,.72],['peak',1450,1.35,-1.8],['high',3200,.7,1.25]));
function make(name,old=null){
  const kit=stem(name+'Drums','kit'),guitar=stem(name,'guitar'),floor=stem(name,'floor');
  const [send]=stem(name+'Drums','send',1);
  const lead=old?leadTrack(old.lead):null;
  // Send drums and lead to the same space for both guitar comparisons.
  const sum=send.map((v,i)=>v+(lead ? .31*(lead[0][i]+lead[1][i]) : 0));
  const air=room(sum);
  const band=master(mix([kit,floor,space(guitar),air,...(lead?[lead]:[])]));
  const report={};
  report.full=save(old?'01 Dead Stop':'02 Three feels',band);
  const meter=old?section:lu;
  report.levels=[kit,floor,guitar,air].map(x=>meter(x));
  console.log(name,report.levels);
  if(old){
    const kitOnly=normalize(mix([kit,old.floor,old.lead,old.guitar]),-20.5);
    const fixed=gain(old.guitar,section(guitar)-section(old.guitar));
    const bandOnly=master(mix([kit,floor,space(fixed),air,lead]));
    report.control=old.error;
    listen('30 New kit',kit);
    listen('31 New guitars',guitar);
    listen('32 Old kit',old.kit);
    listen('33 Old guitars',old.guitar);
    listen('34 Kit change',kitOnly);
    listen('35 Mix change',bandOnly);
    listen('36 New kick',stem(name+'Drums','foot'));
  }
  return report;
}
if(import.meta.main){
  const result={dead:make('dead',reference()),feels:make('feels')};
  write(out+'mix.json',JSON.stringify(result,null,2));
}
