// Observe each recorded attack after processing, before the two amps
// are panned together. Millisecond-scale timing is a proxy for perception.
import {rate,rms} from '../pressure/common.mjs';
import {at} from './score.mjs';

const db=x=>20*Math.log10(Math.max(1e-9,x));
const round=x=>Number(x.toFixed(2));
function attack(x,start){
  const ms=rate/1000;
  const a=Array.from({length:95},(_,j)=>rms(x,start+(j-15)*ms,ms));
  return a.findIndex(v=>v>=.5*Math.max(...a))-15;
}
export function response(x,hz){
  let a=0,b=0;
  for(let j=0;j<x.length;j++){
    a+=x[j]*Math.cos(2*Math.PI*hz*j/rate);
    b+=x[j]*Math.sin(2*Math.PI*hz*j/rate);
  }
  return round(db(Math.hypot(a,b)));
}
export function timing(pair,notes){
  const result=[];
  for(const e of notes){
    if(e.bar===19||e.i===14)continue;
    const start=at(e.bar,e.i);
    const onset=pair.map(x=>attack(x,start));
    const power=pair.map(x=>rms(x,start,3840)**2);
    result.push({bar:e.bar,i:e.i,ms:onset,lag:onset[1]-onset[0],
      level:round(db(Math.sqrt((power[0]+power[1])*.5)))});
  }
  return result;
}
export function contrast(rows){
  const levels=i=>rows.filter(e=>e.i===i).map(e=>e.level);
  const spread=levels(0).map((v,j)=>round(v-levels(3)[j]));
  const lag=rows.map(e=>e.lag);
  return {accentDB:spread,lagMs:[Math.min(...lag),Math.max(...lag)]};
}
