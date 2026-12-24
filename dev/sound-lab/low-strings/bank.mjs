import './sources.mjs';
import {ff,rate,rms} from '../pressure/common.mjs';
import {eq} from '../pressure/amp.mjs';
export const out='dev/sound-lab/out/low-strings/';
export const read=name=>{
  const b=ff(['-i',out+name+'.mp3','-ar','48000','-ac','1','-f','f32le','-']);
  return new Float32Array(b.buffer,b.byteOffset,b.length/4);
};
export function pitch(x,start,ms=150){
  let peak=-1,lag=0;
  for(let k=850;k<=1350;k++){
    let xx=0,yy=0,xy=0;
    for(let i=start;i<start+48*ms;i+=3){
      const a=x[i],b=x[i+k];
      xx+=a*a;yy+=b*b;xy+=a*b;
    }
    const r=xy/Math.sqrt(xx*yy);
    if(r>peak){peak=r;lag=k;}
  }
  return [+(rate/lag).toFixed(2),+peak.toFixed(3)];
}
if(import.meta.main)for(const id of ['E1','Fs1']){
  const x=read(id),y=eq(x,['hp',31,.71],['lp',320,.72]);
  for(const t of id==='E1'?[0,1.15,2.51,2.88,3.35,4.6,5.98,6.39]:[0]){
    const j=Math.round(t*rate);
    let a=Array.from({length:100},(_,i)=>rms(x,j+i*48,48));
    const k=j+48*a.findIndex(z=>z>.3*Math.max(...a));
    console.log(id,t,k,k/rate,pitch(y,k,60),pitch(y,k+4800),pitch(y,k+14400));
  }
}
