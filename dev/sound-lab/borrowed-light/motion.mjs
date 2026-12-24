import {bank,recorded} from '../pressure/pickup.mjs';
import {rate} from '../pressure/common.mjs';

// Measure the held portion of an existing P1 vibrato, without exporting
// the attack or a second audio voice. The take map is low E to high E.
const cache=new Map();
const stride=rate/100;
const ease=x=>x*x*(3-2*x);

function pitch(x,at,p,tune){
  // Search only near the annotated fundamental. The ±1 sample margins
  // allow a parabolic refinement of the autocorrelation peak.
  const lo=Math.floor(p*.94),hi=Math.ceil(p*1.045);
  const corr=new Float64Array(hi-lo+1);
  let best=lo;
  for(let lag=lo;lag<=hi;lag++){
    let xx=0,xy=0,yy=0;
    for(let i=at;i<at+3*stride;i+=3){
      const a=x[i],b=x[i+lag];
      xx+=a*a;xy+=a*b;yy+=b*b;
    }
    const c=xx>1e-7&&yy>1e-7?xy/Math.sqrt(xx*yy):0;
    corr[lag-lo]=c;
    if(c>corr[best-lo])best=lag;
  }
  const j=best-lo;
  if(best===lo||best===hi||corr[j]<.72)return;
  const a=corr[j-1],b=corr[j],c=corr[j+1];
  const delta=(a-c)*.5/(a+c-2*b);
  const cents=tune+1200*Math.log2(p/(best+delta));
  if(Number.isFinite(cents)&&Math.abs(cents)<94)return cents;
}

function measure(z){
  const {src}=recorded('lead-takes',z);
  const p=rate/(440*2**((z.root-69)/12));
  const start=Math.max(10,Math.round(z.von*100)-3);
  // Keep a contiguous section. A broken tail must never turn into a
  // pitch jump or a fabricated slide through a missing observation.
  let section=[],longest=[];
  for(let i=start;i*stride<src.length-10*stride;i++){
    const value=pitch(src,i*stride,p,z.tune);
    if(value==null||section.length&&Math.abs(value-section.at(-1))>32)section=[];
    if(value!=null)section.push(value);
    if(section.length>longest.length)longest=section;
  }
  if(longest.length<85)return;
  const y=longest.slice(2,-2).map((v,i)=>
    (longest[i]+4*longest[i+1]+6*v+4*longest[i+3]+longest[i+4])/16);
  // Remove the fretted pitch, slow drift and asymmetric DC bias.
  const mean=y.reduce((s,v)=>s+v,0)/y.length;
  const mid=(y.length-1)/2;
  const slope=y.reduce((s,v,i)=>s+(i-mid)*(v-mean),0)/y.reduce((s,v,i)=>s+(i-mid)**2,0);
  const centred=y.map((v,i)=>v-mean-slope*(i-mid));
  const sorted=centred.slice().sort((a,b)=>a-b);
  const depth=sorted[Math.floor(.95*sorted.length)]-sorted[Math.floor(.05*sorted.length)];
  if(depth<7||depth>85)return;
  const crosses=[];
  let below=false;
  for(let i=1;i<centred.length-1;i++){
    if(centred[i]<-.16*depth)below=true;
    if(below&&centred[i]<=0&&centred[i+1]>0){
      const x=i-centred[i]/(centred[i+1]-centred[i]);
      if(!crosses.length||x-crosses.at(-1)>10)crosses.push(x);
      below=false;
    }
  }
  if(crosses.length<3)return;
  const first=crosses[0],period=crosses.at(-1)-first;
  const hz=100*(crosses.length-1)/period;
  if(hz<2.2||hz>8)return;
  return {centred,depth,hz,period,first};
}

export function motion(s,f,seconds){
  if(!Number.isInteger(s)||s<0||s>5||!Number.isInteger(f)||f<0||f>22||
     !Number.isFinite(seconds)||seconds<=0)throw RangeError('Invalid vibrato position or length');
  const source=bank('lead-takes');
  if(source.sr!==rate)throw Error('Unexpected take sample rate');
  const choices=source.zones.map((z,index)=>({z,index}))
    .filter(({z})=>z.kind==='vib'&&z.str===s)
    .sort((a,b)=>Math.abs(a.z.fret-f)-Math.abs(b.z.fret-f));
  for(const {index,z} of choices){
    if(!cache.has(index))cache.set(index,measure(z));
    const shape=cache.get(index);
    if(!shape)continue;
    const {centred,depth,hz,period,first}=shape;
    // Join full cycles only when the requested shake outlasts the take.
    // The first and last rising zero crossing have matching pitch.
    const repeated=seconds*100>centred.length-1-first;
    function cents(t){
      if(t<=0)return 0;
      const elapsed=100*Math.min(seconds,t);
      const x=first+(repeated?elapsed%period:elapsed);
      const i=Math.floor(x),u=x-i;
      return (centred[i]+u*((centred[i+1]??centred[i])-centred[i]))*ease(Math.min(1,t/.045));
    }
    return {index,depth,hz,repeated,cents};
  }
  throw Error('No voiced vibrato on string '+s);
}
