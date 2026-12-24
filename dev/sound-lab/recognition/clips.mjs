// Studio sources are never needed to open the live input. These optional
// calls make a reproducible, hands-free check of the same ears and timing.
import {mkdirSync,writeFileSync,readFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {rate,at} from '../living/clock.mjs';
import {form} from '../living/form.mjs';
import {pickup} from '../living/heel.mjs';
import {stack} from '../living/stack.mjs';
import {contacts} from '../lines/guitar.mjs';
import {render} from '../connected/hand.mjs';
import {clean} from '../connected/studio.mjs';
import {normalize} from '../pressure/common.mjs';
import {studies} from './book.mjs';

export const out='dev/sound-lab/out/recognition/';
export const clips=['water','stone','arc','rain','stranger'];
export function call(id){
  if(id==='water'){
    const from=at(29,0,-240),to=at(33,0,-60);
    return pickup(form(),1,{from,to}).di;
  }
  const study=studies.find(s=>s.id===id);
  // Same first gesture, distinct notes and rhythm thereafter. Withheld
  // from the library. A nearby phrase should not be assigned a title.
  const notes=id==='stranger'?[[0,50],[3,57],[5,50],[6,60],[8,57],[11,56],[14,53],
    [16,54],[18,57],[21,61],[23,62],[25,61],[27,59],[28,54]].map(([i,midi])=>({b:i/4,midi})):
    study.notes.slice(0,id==='stone'?14:undefined);
  const spb=60/({stone:119,rain:113,arc:101,stranger:104}[id]);
  const shift=id==='stone'?3:id==='rain'?-2:0;
  const accents=[.89,.56,.66,.85,.63,.75,.59];
  const hits=notes.map(({b,midi},j)=>{
    const t=.24+b*spb+[0,.006,-.004,.009,.002,-.008,.002][j%7];
    const gap=(notes[j+1]?.b??b+1.4)-b;
    const len=gap*spb*(id==='arc'?.54:j%3===1?.76:.85);
    return {n:midi+shift,frame:Math.round(t*rate),endFrame:Math.round((t+len)*rate),
      v:accents[j%7],slot:b*4,d:len/spb*4,id:'pick'+j};
  });
  const seconds=hits.at(-1).endFrame/rate+.28;
  const events=contacts(hits,rate).map(e=>({...e,palm:id==='arc'&&e.v<.64}));
  return render({events,seconds}).di;
}
export function readClip(id,track){
  if(!clips.includes(id)||!['dry','amp'].includes(track))throw RangeError('Clip');
  const data=readFileSync(out+id+'-'+track+'.f32');
  return new Float32Array(data.buffer,data.byteOffset,data.byteLength/4);
}
export async function prepare(){
  mkdirSync(out,{recursive:true});
  for(const id of clips){
    const dry=call(id);
    const speaker=id==='water'?await stack(dry,1):await clean(dry);
    const [amp]=normalize([speaker,speaker],-20);
    for(const [track,x] of Object.entries({dry,amp})){
      if(!x.every(Number.isFinite))throw Error(id+' '+track);
      writeFileSync(out+id+'-'+track+'.f32',Buffer.from(x.buffer,x.byteOffset,x.byteLength));
    }
    console.log(id,dry.length/rate);
  }
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url)await prepare();
