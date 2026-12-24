// One measured linear path, including the clean amp and close microphone.
// Compensate the peak lag for this offline render. Keep earlier arrivals.
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {sha,rate} from '../pressure/common.mjs';

export const out='dev/sound-lab/out/06/gain/';
function fft(re,im,sign){
  const n=re.length;
  for(let i=1,j=0;i<n;i++){
    let bit=n>>1;
    while(j&bit){j^=bit;bit>>=1;}
    j^=bit;
    if(j>i){
      [re[i],re[j]]=[re[j],re[i]];
      [im[i],im[j]]=[im[j],im[i]];
    }
  }
  for(let half=1;half<n;half*=2){
    const c=Math.cos(sign*Math.PI/half),s=Math.sin(sign*Math.PI/half);
    for(let i=0;i<n;i+=half*2){
      let a=1,b=0;
      for(let j=i;j<i+half;j++){
        const k=j+half;
        const u=re[k]*a-im[k]*b,v=re[k]*b+im[k]*a;
        re[k]=re[j]-u;im[k]=im[j]-v;
        re[j]+=u;im[j]+=v;
        const next=a*c-b*s;
        b=b*c+a*s;a=next;
      }
    }
  }
}

export function convolver(h,advance=0){
  assert.ok(h.length>0&&h.every(Number.isFinite)&&Number.isInteger(advance)&&advance>=0&&advance<h.length);
  const n=2**Math.ceil(Math.log2(2*h.length)),stride=n-h.length+1;
  const hr=new Float64Array(n),hi=hr.slice();
  hr.set(h);
  fft(hr,hi,-1);
  return x=>{
    const y=new Float32Array(x.length),re=new Float64Array(n),im=re.slice();
    for(let p=0;p<x.length;p+=stride){
      re.fill(0);im.fill(0);re.set(x.subarray(p,p+stride));
      fft(re,im,-1);
      for(let j=0;j<n;j++){
        const a=re[j]*hr[j]-im[j]*hi[j];
        im[j]=(re[j]*hi[j]+im[j]*hr[j])/n;
        re[j]=a/n;
      }
      fft(re,im,1);
      for(let j=Math.max(0,advance-p);j<n&&p+j-advance<y.length;j++)y[p+j-advance]+=re[j];
    }
    return y;
  };
}

let cabinet;
export function speaker(x){
  if(!cabinet){
    const data=readFileSync(out+'response.f32');
    const meta=JSON.parse(readFileSync(out+'response.json'));
    assert.equal(meta.rate,rate);
    assert.equal(data.length,1536*4);
    assert.equal(sha(data),meta.digest);
    assert.ok(meta.correlation>.98&&meta.errorDB< -15);
    cabinet=convolver(new Float32Array(data.buffer,data.byteOffset,1536),32);
  }
  return cabinet(x);
}
