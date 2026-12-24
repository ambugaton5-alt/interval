import {render} from '../connected/hand.mjs';
import {drive} from '../gain/drive.mjs';
import {rate} from '../pressure/common.mjs';
import {at,step} from './score.mjs';

// A separate standard-tuned guitar above the low pair. Sing G–F–E flat
// across the two bars, leaving the high G over the A flat underneath.
export function melody(){
  const start=at(11)-rate/4;
  const events=[];
  function note(b,i,s,f,d,v,options={}){
    const {slide,...rest}=options;
    const t=(at(b,i,4)-start)/rate;
    const move=slide?[{at:t+slide[0]*step,end:t+slide[1]*step,to:slide[2]}]:[];
    events.push({s,f,at:t,off:t+d*step,v,move,...rest});
  }
  for(const b of [11,15]){
    note(b,0,4,8,2.1,.84);
    note(b,3,4,8,1.55,.69,{up:true});
    note(b,6,4,8,7.6,.95,{slide:[4.92,5.72,6]});
    note(b,14,4,4,4.5,.81);
    note(b+1,3,4,3,6.25,.83,{vibrato:true});
    note(b+1,10,3,5,1.64,.77);
    note(b+1,12,3,7,1.75,.89,{slide:[.62,1.34,8]});
    note(b+1,14,3,7,1.65,.75,{up:true});
  }
  note(13,0,3,5,9.1,.87,{vibrato:true});
  note(13,12,2,5,1.78,.78);
  note(13,14,2,8,2.85,.86,{slide:[1.29,2.24,10]});
  note(14,3,3,5,2.1,.68);
  note(14,6,4,4,3.42,.91);
  note(14,10,4,3,1.61,.75);
  note(14,12,3,5,2.84,.86,{vibrato:true});
  note(17,0,4,4,2.1,.89);
  note(17,3,4,6,1.6,.8);
  note(17,6,4,8,6.6,.94,{vibrato:true});
  note(17,14,4,11,4.35,.93,{slide:[.77,1.68,13]});
  note(18,3,4,11,2,.88);
  note(18,6,4,8,6.74,.95,{vibrato:true});
  return {events:events.sort((a,b)=>a.at-b.at),seconds:(at(19)-start)/rate+.3,start};
}

export async function sing(){
  const part=melody();
  const {di,notes}=render(part);
  return {start:part.start,notes,pcm:await drive(di,'lead',-1.5)};
}
