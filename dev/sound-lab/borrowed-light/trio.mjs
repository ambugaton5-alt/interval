import {mkdirSync,writeFileSync} from 'node:fs';
import {beat} from './song.mjs';
import {rate} from '../pressure/common.mjs';
import {mix,level} from '../dialogue/studio.mjs';
import {print} from '../human/studio.mjs';
import {playBank} from '../after-hours/kits.mjs';
import {album,credit,ensemble,out,titles} from './studio.mjs';

// The lead starts on count four, the band on the next one. Prepend
// time only after rendering the original trio so the performance,
// cymbal tails and kit rotation stay identical.
export function countIn(){
  const start=.18;
  const offset=Math.round((start+beat*3)*rate);
  const hits=[.57,.46,.49,.45].map((v,i)=>({lane:'X',v,frame:Math.round((start+i*beat)*rate)}));
  return {offset,hits};
}

export async function backing(){
  const {parts,log}=ensemble(),trim={};
  const {offset,hits}=countIn();
  const clicks=playBank('drs',hits,offset+Math.round(beat*rate));
  const stems=parts.map(([pcm,lu,send],i)=>{
    const dry=level(pcm,lu,trim,['keys','bass','kit'][i]);
    return [dry.map((x,c)=>{
      const y=new Float32Array(offset+x.length);
      y.set(x,offset);
      if(i===2)for(let j=0;j<clicks[c].length;j++)y[j]+=clicks[c][j]*trim.kit;
      return y;
    }),send];
  });
  const pcm=await mix(stems,trim,-20);
  const piece={id:'trio',title:titles.trio,sources:credit('trio')};
  const report=print(piece,pcm,out,album);
  writeFileSync(out+piece.title+'.json',JSON.stringify({...piece,...report,trim,band:log,
    countIn:{offset,hits}},null,2)+'\n');
}

if(import.meta.main){
  mkdirSync(out,{recursive:true});
  await backing();
}
