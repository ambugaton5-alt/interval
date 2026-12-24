import assert from 'node:assert/strict';
import {mkdirSync,writeFileSync} from 'node:fs';
import {arrange,out} from './arrange.mjs';
import {render} from '../connected/hand.mjs';
import {clean} from '../connected/studio.mjs';
import {drive} from '../gain/drive.mjs';
import {eq,filter} from '../pressure/amp.mjs';
import {bank,read} from '../pressure/pickup.mjs';
import {rate,lu,db,inputHashes,sha} from '../pressure/common.mjs';

export function playBass(score){
  const notes=score.events.filter(e=>e.role==='bass');
  const pcm=new Float32Array(score.frames),turn=new Map(),log=[];
  const body=filter('lp',278,.7);
  let pos=0;
  for(const e of notes){
    const {n,v,frame,endFrame}=e;
    const len=endFrame-frame;
    assert.ok(len>=4608&&frame>=pos,e.id);
    while(pos<frame){body(0);pos++}
    const layer=v<.53?.4589:v<.76?.6431:v<.92?.925:1;
    const choices=bank('bass-hd').zones.filter(z=>z.root===n&&z.v===layer);
    const key=n+'/'+layer,count=turn.get(key)??0;
    const z=choices[count%choices.length];
    const sourceRate=bank('bass-hd').sr;
    assert.ok(z&&z.len>(len/rate+.11)*sourceRate,'Missing bass '+n);
    turn.set(key,count+1);
    const src=read('bass-hd',z,n,len,0,.0024*v);
    const feature=e.bar>=25&&e.bar<=28&&score.style!=='pop';
    const tail=Math.min(len*.4,rate*(feature?.045:.088));
    for(let j=0;j<len;j++){
      const low=body(src[j]),top=src[j]-low;
      const attack=Math.min(1,j/73)*(1-.17*Math.exp(-j/910));
      const off=.5-.5*Math.cos(Math.PI*Math.min(1,(len-1-j)/tail));
      const note=low+(feature?.141:.117)*Math.tanh(top*(6+4*v));
      pcm[pos++]=note*attack*off*v*(feature?1.17:1);
    }
    log.push({id:e.id,layer,part:z.part,offset:z.start});
  }
  return {log,pcm:eq(pcm,['hp',34,.72],['peak',125,.79,-1.4],['peak',805,.86,2.1],['lp',4400,.75])};
}

export function instrument(score,role){
  const events=score.events.filter(e=>e.role===role).map(e=>{
    const at=e.frame/rate,off=e.endFrame/rate;
    const glide=e.slideFrom!==undefined&&!e.palm&&role==='lead';
    return {...e,at,off,f:glide?e.slideFrom:e.f,up:e.up??!!(e.slot%4),
      move:glide?[{at:at+.006,end:at+.086,to:e.f}]:[],
      vibrato:e.art==='sing'&&off-at>.58,warm:e.bar<13};
  });
  const {notes,di}=render({events,seconds:score.frames/rate});
  return {notes,di};
}

// Continuous amps run between written rests. A common source performance
// gives the guitarist the same takes on both sides of a guest passage.
export async function guitars(){
  mkdirSync(out,{recursive:true});
  const score=arrange(),takes={},amps=[];
  const {frames,cues}=score;
  const where=bar=>bar===49?frames:cues.find(c=>c.bar===bar).frame-4400;
  async function print(role,programs){
    const {notes,di}=instrument(score,role);
    takes[role]=notes;
    const pcm=new Float32Array(frames);
    for(const [start,stop,voice,vol,trim] of programs){
      const first=where(start),end=where(stop);
      const src=di.slice(first,end);
      const quiet=v=>Math.abs(v)<.00001;
      assert.ok(src.subarray(0,480).every(quiet)&&src.subarray(-480).every(quiet),'Crossed amp split '+start);
      const y=voice==='clean'?await clean(src):await drive(src,voice,trim);
      const level=lu([y,y]);
      assert.ok(Number.isFinite(level));
      for(let i=0;i<y.length;i++)pcm[first+i]=y[i]*db(vol-level)*Math.min(1,i/240,(y.length-1-i)/1200);
      console.log(role,start,voice,level.toFixed(2));
      amps.push({role,start,stop,voice,vol,trim,level});
    }
    const data=Buffer.from(pcm.buffer);
    writeFileSync(out+role+'.f32',data);
    return sha(data);
  }
  const lead=await print('lead',[[5,25,'blues',-24,-3.3],[37,49,'blues',-23.6,-2.2]]);
  const rhythm=await print('rhythm',[[3,25,'clean',-30],[29,33,'rock',-26,-5.5],[36,49,'clean',-29.3]]);
  writeFileSync(out+'amps.json',JSON.stringify({hash:sha(JSON.stringify(score)),lead,rhythm,takes,amps,inputHashes},null,2));
}
