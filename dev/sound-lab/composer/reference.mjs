// Regression fixture only. Reconstruct the rejected 23.1 performance
// without depending on a private audio file or an installation profile.
import {createHash} from 'node:crypto';
import {loopTrial} from './loops.mjs';
function random(bar,salt){
 let x=(413+Math.imul(bar+19,0x9e3779b1)+Math.imul(salt+7,0x27d4eb2d))|0;
 x=Math.imul(x^(x>>>16),0x7feb352d);x=Math.imul(x^(x>>>15),0x846ca68b);
 return ((x^(x>>>16))>>>0)/4294967296;
}
export function rejected(T){
 const a=loopTrial(T,'elm',{referencePulse:true});
 const events=a.events.filter(e=>e.inst!=='keys');
 const time=s=>.125*(s+Math.min(s%4,4-s%4)*(2*.621-1));
 for(let k=0;k<10;k++)for(let i=0;i<4;i++){
   const pass=(k+7)%8,coin=s=>random(pass*4+i,s);
   const shade=.965+coin(1)*.067;
   const pitches=[[53,57,58,62],[52,57,58,62],[52,55,57,60],[53,57,60,62]][i];
   function block(pos,d,vel,notes=pitches){
     const start=i*16+pos,length=d*(.938+coin(pos+40)*.054);
     for(const [j,n] of notes.entries()){
       const ms=9+3*j;
       const t=time(start)+ms/1000+8*k;
       const off=Math.min(time(start+length)+ms/1000,time(i*16+16)-.022)+8*k;
       const v=vel*(j===notes.length-1?1:.89)*(shade*(1+(coin(pos*2+7)-.5)*.092));
       events.push({inst:'keys',k:'on',n,t,v},{inst:'keys',k:'off',n,t:off,t0:t});
     }
   }
   const shapes=[[[0,6.08],[10,2.86]],[[2,8.7]],[[0,8.17],[10,3.22]],[[2,6.76]]][i];
   for(const [j,[pos,d]] of shapes.entries())if(!j||pass===0||coin(4)>=.43)block(pos,d,j?.347:.419);
   if(i===3&&pass===5)block(10,3.1,.352,[53,60,65]);
 }
 events.sort((x,y)=>x.t-y.t);
 const hash=createHash('sha256').update(JSON.stringify(events)).digest('hex');
 if(hash!=='f2e103c8ee056d9a192aa66f9ecdd9e72a5ad5aa974ffa94edf97d8f2e487378')throw Error('23.1 reference drift '+hash);
 return {...a,events};
}
