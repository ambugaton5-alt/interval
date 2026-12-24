// Attack-anchored waveform-similarity overlap/add for the desktop shuffle.
// All arrays are at the native 48 kHz. Both stereo channels use the same cuts.
// Never resample a note to change its length or move a separate drum mic.
const rate=48000;
const clamp=(v,lo,hi)=>Math.max(lo,Math.min(hi,v));

function findShift(left,right,at,size,want,min,max){
  // Search at low resolution first, then refine around the strongest match.
  // Compare stereo energy as well as phase, so a loud hit cannot get repeated
  // simply because its pitch resembles the tail immediately before it.
  let best=clamp(want,min,max),cost=Infinity;
  const tryShift=(shift,step)=>{
    let error=0,energy=1e-9;
    for(let j=0;j<size;j+=step){
      const a=at+j,b=a-shift;
      const l=left[a],r=right[a],x=left[b],y=right[b];
      error+=(l-x)**2+(r-y)**2;
      energy+=l*l+r*r+x*x+y*y;
    }
    const c=error/energy+0.22*((shift-want)/360)**2;
    if(c<cost){cost=c;best=shift}
  };
  for(let i=min;i<=max;i+=8) tryShift(i,12);
  const rough=best;
  cost=Infinity;
  for(let i=Math.max(min,rough-8);i<=Math.min(max,rough+8);i++) tryShift(i,4);
  return best;
}

export function stretch(channels,onsets,tempo){
  if(!Number.isFinite(tempo)||tempo<84||tempo>144) throw Error('Tempo outside the shuffle range');
  if(tempo===114) return channels;
  // Use the stereo bus as the match reference. A common edit across all
  // six channels keeps the distributed tape and room corrections in phase.
  const [left,right]=channels.length===2?channels:[0,1].map(side=>{
    const x=channels[side],y=channels[side+2],z=channels[side+4];
    const ref=new Float32Array(x.length);
    for(let j=0;j<x.length;j++) ref[j]=x[j]+y[j]+z[j];
    return ref;
  });
  const ratio=114/tempo;
  const length=Math.ceil((25*240/tempo+3.6)*rate);
  const out=channels.map(()=>new Float32Array(length));
  const ending=Math.round(rate*24*240/114);
  const groups=[{start:0,end:0}];
  for(const t of onsets){
    if(!Number.isInteger(t)||t<groups.at(-1).end||t>left.length) throw Error('Invalid attack map');
    if(t>=ending) break;
    // One strum and all near-simultaneous kit hits move as a single unit.
    if(t-groups.at(-1).end<rate*0.065) groups.at(-1).end=t;
    else groups.push({start:t,end:t});
  }
  groups.push({start:ending,end:ending});
  let cursor=0,delay=0;
  function copy(end){
    for(let ch=0;ch<channels.length;ch++) out[ch].set(channels[ch].subarray(cursor,end),cursor+delay);
    cursor=end;
  }
  for(let i=1;i<groups.length;i++){
    const a=groups[i-1].end,b=groups[i].start;
    const count=Math.max(1,Math.round((b-a)/7200));
    for(let step=1;step<=count;step++){
      const lo=Math.round(a+(b-a)*(step-1)/count)+(step===1?864:0);
      const hi=Math.round(a+(b-a)*step/count)-(step===count?288:0);
      const want=Math.round((a+(b-a)*step/count)*(ratio-1))-delay;
      const span=hi-lo;
      const size=Math.min(960,Math.floor(span*0.40));
      if(size<90||Math.abs(want)<80) continue;
      const shift=clamp(want,size-span,span-size);
      const at=Math.floor((lo+hi-size+shift)/2);
      const min=Math.max(at+size-hi,shift-360);
      const max=Math.min(at-lo,shift+360);
      const delta=findShift(left,right,at,size,shift,min,max);
      if(delta===0) continue;
      copy(at);
      for(let j=0;j<size;j++){
        const w=0.5-0.5*Math.cos(Math.PI*(j+1)/size);
        for(let ch=0;ch<channels.length;ch++){
          const x=channels[ch];
          out[ch][at+delay+j]=x[at+j]*(1-w)+x[at+j-delta]*w;
        }
      }
      cursor=at+size-delta;
      delay+=delta;
    }
  }
  // Leave the last ringing chord at its original speed. Only the quiet
  // decay can be padded or shortened when the last bar is longer or shorter.
  copy(Math.min(left.length,length-delay));
  // Fixed-duration transients occupy less of the bar at slow tempos.
  // Compensate the measured change in integrated level, +0.21 to -0.12 dB.
  const gain=10**(0.59*(ratio-1)/20);
  for(const x of out) for(let j=0;j<x.length;j++) x[j]*=gain;
  return out;
}
