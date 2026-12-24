import {readFileSync,writeFileSync} from 'node:fs';
import {rate,db,lu,mul} from '../pressure/common.mjs';
import {wav} from '../song/wave.mjs';

export const out='dev/sound-lab/out/06/source-study/';
export const json=f=>JSON.parse(readFileSync(out+f+'.json'));
export const sources='Guitar-TECHS by Hegel Pedroza, Wallace Abreu, Ryan M. Corey and Iran R. Roman (ICASSP 2025), https://zenodo.org/records/14963133. Player 3. Direct and microphone tracks aligned and levelled for local evaluation. CC BY 4.0 https://creativecommons.org/licenses/by/4.0/.';
export function samples(f){
  const b=readFileSync(out+f+'.f32');
  return new Float32Array(b.buffer,b.byteOffset,b.byteLength/4);
}
export function pair(row){
  const {tag,frames,micFrames,lag}=row;
  const n=Math.min(frames,micFrames-lag);
  const x=samples(tag+'-directinput').subarray(0,n);
  const y=samples(tag+'-micamp').subarray(lag,lag+n);
  return {x,y};
}
export function listenLevel(x,target=-22){
  const gain=Math.min(db(target-lu([x,x])),.76/x.reduce((p,v)=>Math.max(p,Math.abs(v)),0));
  return mul(x,gain);
}
export function sequence(list,name,seconds,credit=sources){
  const stride=Math.round(rate*seconds);
  const result=new Float32Array(stride*list.length);
  for(const [j,x] of list.entries()){
    const n=Math.min(stride-9600,x.length);
    for(let i=0;i<n;i++)result[j*stride+i]=x[i]*Math.min(1,i/480,(n-1-i)/2400);
  }
  writeFileSync(out+name+'.wav',wav([result,result],name,credit));
}
if(process.argv.includes('--preview')){
  const rows=json('pairs');
  const cases=rows.map(row=>pair(row));
  for(const part of ['x','y']){
    const list=cases.map((p,i)=>{
      const start=rows[i].at+Math.round(1.8*rate);
      return listenLevel(p[part].slice(start,start+5*rate));
    });
    sequence(list,part==='x'?'direct':'mic',5);
  }
}
