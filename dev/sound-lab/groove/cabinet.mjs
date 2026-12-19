import {speaker,convolver} from '../gain/speaker.mjs';
import {eq} from '../pressure/amp.mjs';
import {rate} from '../pressure/common.mjs';

// Retain the measured ridges in the well-excited band. The recording is
// a single low E, so its nearly empty C2 bin cannot set the level of C2.
// Use a continuous model below that note and above the usable mic band.
const size=4096;
function logResponse(x){
  const bins=new Float64Array(size/2+1);
  for(let j=0;j<bins.length;j++){
    const k=2*Math.cos(2*Math.PI*j/size);
    let u=0,v=0;
    for(let i=0;i<x.length;i++){
      const w=x[i]+k*u-v;
      v=u;u=w;
    }
    bins[j]=.5*Math.log(Math.max(1e-9,u*u+v*v-k*u*v));
  }
  return bins;
}

// Real cepstrum for a minimum-phase filter. Mixing magnitudes keeps
// the two candidate curves from cancelling each other through phase.
function minimumPhase(logs){
  const c=new Float64Array(1536),h=new Float32Array(c.length);
  for(let i=0;i<c.length;i++){
    const co=Math.cos(2*Math.PI*i/size);
    let a=co,b=1,power=logs[0]+(i%2?-1:1)*logs.at(-1);
    for(let j=1;j<logs.length-1;j++){
      power+=2*logs[j]*a;
      const t=2*co*a-b;
      b=a;a=t;
    }
    c[i]=(i?2:1)*power/size;
    if(!i)h[0]=Math.exp(c[0]);
    else{
      let sum=0;
      for(let j=1;j<=i;j++)sum+=j*c[j]*h[i-j];
      h[i]=sum/i;
    }
  }
  for(let i=1024;i<h.length;i++)h[i]*=.5+.5*Math.cos(Math.PI*(i-1024)/512);
  return h;
}
export function impulse(side){
  const pulse=new Float32Array(2048);
  pulse[80]=1;
  const recording=eq(speaker(pulse),['hp',64,.73],['peak',118,1.3,2.1],
    ['peak',210,1.24,-3.5],['peak',side?610:705,.81,4.2],
    ['high',1780,.7,-5.3],['peak',2280,2,-6.5],
    ['peak',side?3100:3340,3.2,-3.2],['peak',4120,4,-2.3],['lp',7900,.66]);
  const response=eq(pulse,['hp',72,.78],['peak',side?103:115,1.25,4],
    ['peak',332,.75,-3.7],['peak',side?600:740,1,-3.2],
    ['high',1910,.7,8.2],['peak',2450,2,-2.8],['peak',3150,3,-3.3],
    ['peak',side?3770:4070,3,1.8],['lp',5100,.72],['lp',6020,.7],['lp',7500,.72]);
  const measured=logResponse(recording),model=logResponse(response);
  const blend=measured.map((v,j)=>{
    const hz=j*rate/size;
    const fraction=(side?.60:.73)*Math.max(0,Math.min(1,(hz-85)/75,(5300-hz)/1600));
    return model[j]+fraction*(v-model[j]);
  });
  return minimumPhase(blend);
}
const filters=new Map();
export function cabinet(x,side){
  if(!filters.has(side))filters.set(side,convolver(impulse(side)));
  return filters.get(side)(x);
}
