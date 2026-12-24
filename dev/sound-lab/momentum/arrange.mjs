import {pocket,chart,bassLine,drums} from './pocket.mjs';
import {piano,guitar} from './tune.mjs';
import {lineup} from '../personality/band.mjs';

// Share a phrase contour without speeding up every time the band
// grows louder. Keep the feet and the backbeat near their usual level.
const arc=[.94,.99,1.03,.98,.97,1.02,.89,.92,.96,1.02,.94,.91,.93,.98,
  1.02,1.09,1.11,1.05,1.03,1.07,1.02,.97,1.03,1.04];
function touch(e){
  const i=Math.floor(e.slot/16),t=e.slot%16;
  const weight=e.lane==='K'||e.lane==='S'?.37:e.part==='bass'?.63:1;
  const lead=i>=10&&i<=14&&e.part==='piano'&&e.midi>=64;
  const rise=arc[i]+((arc[i+1]??arc[i])-arc[i])*t/16;
  return e.vel*(1+(rise-1)*weight)*(lead?1.06:1);
}

export function arrange(id,{omit=()=>false}={}){
  const {at,bpm,ms}=pocket(id);
  const trace=[];
  const keep=events=>events.filter(e=>!omit(e));
  const bass=keep(bassLine(id));
  const kit=keep(drums(id,bass,trace)).sort((a,b)=>a.slot-b.slot);
  const keys=keep(piano(id,bass,trace));
  const lead=guitar(id,keys,kit,trace);
  const events=[...bass,...kit,...keys,...lead].map(e=>({
    ...e,b:at(e.slot,e.lag),d:e.d/4,vel:touch(e)
  })).sort((a,b)=>a.b-b.b);
  const last=new Map();
  for(const e of events){
    if(e.lane)continue;
    const key=e.part==='piano'?'key'+e.midi:e.part;
    const prev=last.get(key);
    if(e.art==='join')prev.d=e.b-prev.b;
    else if(prev)prev.d=Math.min(prev.d,e.b-prev.b-12*ms);
    last.set(key,e);
  }
  const title='Common Ground - '+lineup(id).name+' (In Motion)';
  const pedals=[{b:at(23*16+6,36),d:2.3}];
  const piece={id:'momentum',title,bpm,bars:chart.length,meter:4,expressive:true,pedals,events};
  return {piece,trace:trace.sort((a,b)=>a.slot-b.slot)};
}
