import {mkdirSync,writeFileSync} from 'node:fs';
import {Hands} from '../slipstream/hands.mjs';
import {rate,normalize} from '../pressure/common.mjs';
import {mix,mono} from '../dialogue/studio.mjs';
import {print} from '../human/studio.mjs';
import {playBank} from './kits.mjs';
import {performBass} from './bass.mjs';
import {album,out,credits,kitTone} from './studio.mjs';

// Five seconds per pair of bars. Change one kit at a time. The bass
// stays the same within each family and the notes stay the same across
// all eight. Let each old room tail cross the boundary into the next.
export const order=['jazz','virtuosity','vintage','lofi','drs','tight','rock','metal'];
export const voices=['upright','upright','finger','finger','finger','finger','pick','pick'];
export const title='After Hours - Eight Kits';
const length=5*rate,frames=length+rate;
const frame=(slot,ms=0)=>Math.round(slot*length/32+ms*rate/1000);

export function phrase(){
  const drums=[];
  for(const offset of [0,16]){
    const hit=(t,lane,v,lag=0,other)=>drums.push({lane,frame:frame(offset+t,lag),v:v/100,...other});
    for(const t of [0,6,8,11])hit(t,'K',t===0?86:t===11?63:78);
    hit(4,'S',75,9);hit(12,'S',81,9);
    if(!offset){
      [57,46,58,64,56,42,53].forEach((v,i)=>hit(i*2,'H',v,3));
      hit(9,'S',21,5);hit(14,'O',59,2,{openness:.65});hit(15,'P',51,0);
    }else{
      hit(0,'C0',53,2);
      for(const t of [2,4,6,8])hit(t,t===4?'B':'R',t===4?59:52,2);
      hit(10,'T',50,2);hit(13,'M',54);hit(14,'F',62);
    }
  }
  const hands=new Hands();
  for(const d of drums.sort((a,b)=>a.frame-b.frame)){
    const touch=hands.play({lane:d.lane,at:d.frame/rate,vel:d.v});
    if(!touch)throw Error('Unplayable comparison');
    d.limb=touch.limb;d.v=touch.vel;
  }
  const events=[[0,33,4.83,78],[6,36,1.69,59],[8,40,3.7,71],[14,43,1.63,57],
    [16,38,4.51,75],[22,33,1.68,61],[24,28,2.41,73],[27,30,1.61,59],[30,31,1.34,54]]
    .map(([slot,n,d,v],i)=>({role:'bass',slot,n,v:v/100,id:'bass'+i,frame:frame(slot,3),endFrame:frame(slot+d,3)}));
  return {drums,events,rate,frames};
}

export async function record(){
  mkdirSync(out,{recursive:true});
  const lengthAll=order.length*length+2*rate;
  const bass=new Float32Array(lengthAll),kit=[new Float32Array(lengthAll),new Float32Array(lengthAll)];
  const score=phrase(),cache=new Map(),trace=[];
  for(const [i,id] of order.entries()){
    const voice=voices[i],start=i*length,strokes=[];
    if(!cache.has(voice)){
      const {pcm}=performBass(score,voice);
      cache.set(voice,normalize(mono(pcm),-23)[0]);
    }
    const drums=normalize(kitTone(playBank(id,score.drums,frames,e=>strokes.push(e))),-22);
    const line=cache.get(voice);
    for(let j=0;j<frames;j++){
      bass[start+j]+=line[j];
      for(let c=0;c<2;c++)kit[c][start+j]+=drums[c][j];
    }
    trace.push({start:start/rate,id,voice,strokes});
  }
  const trim={bass:1,kit:1};
  const pcm=await mix([[mono(bass),.12],[kit,.4]],trim,-20);
  const piece={id:'comparison',title,sources:credits(order,voices,false)};
  const report=print(piece,pcm,out,album);
  writeFileSync(out+title+'.json',JSON.stringify({...report,trim,trace},null,2));
  return report;
}
if(import.meta.main)await record();
