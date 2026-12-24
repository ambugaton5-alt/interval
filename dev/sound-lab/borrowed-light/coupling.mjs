import assert from 'node:assert/strict';
import {open} from '../connected/hand.mjs';
import {rate} from '../pressure/common.mjs';

const frame=t=>Math.round(t*rate);
const exp=Math.exp;

// A free string responds to bridge motion at its own partials. Drive each
// mode with the actual other five strings. The hand decides which open
// lengths are free. A fretted note, palm or lift cancels this free length.
export function resonance(strings,notes,free){
  assert.equal(strings.length,6);
  const len=strings[0].length;
  const bridge=new Float32Array(len);
  for(const x of strings){
    assert.equal(x.length,len);
    for(let i=0;i<len;i++)bridge[i]+=x[i];
  }
  const ring=new Float32Array(len),log=[];
  for(let s=0;s<6;s++){
    const own=strings[s],mask=new Uint8Array(len);
    for(const {s:target,at,off} of free)if(s===target){
      assert.ok(at>=0&&off>at&&frame(off)<=len);
      mask.fill(1,frame(at),frame(off));
    }
    for(const n of notes)if(n.s===s)mask.fill(0,n.start,n.end);
    const f=440*2**((open[s]-69)/12);
    const modes=Array.from({length:6},(_,i)=>{
      const h=i+1;
      const hz=f*h*Math.sqrt(1+.000052*h*h);
      // Two-pole resonator with a zero at DC and Nyquist. Normalise
      // for unity steady-state response before bridge attenuation.
      const r=exp(-(1+.093*h*h)/((.155+s*.009)*rate));
      return {a:2*r*Math.cos(2*Math.PI*hz/rate),b:-r*r,g:(1-r)*.145/Math.sqrt(h)};
    });
    let energy=0,peak=0;
    for(let i=0;i<len;){
      if(!mask[i]){i++;continue;}
      const start=i;
      while(i<len&&mask[i])i++;
      const end=i;
      const y=new Float32Array(end-start);
      for(const {a,b,g} of modes){
        let prev=0,prev2=0,x1=0,x2=0;
        for(let j=start;j<end;j++){
          const x=bridge[j]-own[j];
          const v=a*prev+b*prev2+g*(x-x2);
          prev2=prev;prev=v;
          x2=x1;x1=x;
          y[j-start]+=v;
        }
      }
      for(let j=start;j<end;j++){
        const t=Math.min(1,(j-start)/96,(end-j-1)/480);
        const v=y[j-start]*t*t*(3-2*t);
        ring[j]+=v;
        energy+=v*v;peak=Math.max(peak,Math.abs(v));
      }
    }
    log.push({s,hz:f,energy,peak});
  }
  return {ring,log,bridge};
}
