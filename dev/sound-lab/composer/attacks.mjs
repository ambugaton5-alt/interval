// Compare the clock in the chart with energy in the recorded output.
// Only use isolated, level-matched probe strikes for the latency figures.
import {readFileSync} from 'node:fs';
import {out} from './trial.mjs';
const rate=48000;
export function take(name){
 const data=readFileSync(out+name+'.wav');
 const {events}=JSON.parse(readFileSync(out+name+'.json'));
 if(data.readUInt32LE(24)!==rate||data.toString('ascii',36,40)!=='data')throw Error('Wrong format');
 const rms=(t,d)=>{
   let sum=0,count=0;
   for(let j=256+Math.round(t*rate),last=j+Math.round(d*rate);j<last&&44+j*4+3<data.length;j++){
     const off=44+j*4;
     sum+=data.readInt16LE(off)**2+data.readInt16LE(off+2)**2;
     count+=2;
   }
   return 10*Math.log10(sum/count/32768**2);
 };
 return {events,rms};
}
function calibrate(){
 const {events,rms}=take('elm-calibrate');
 for(const e of events.filter(e=>e.k!=='off')){
   const curve=Array.from({length:100},(_,i)=>rms(e.t+i/1000,.003));
   const peak=Math.max(...curve);
   console.log(e.p??e.n,e.lv??e.v,curve.findIndex(x=>x>=peak-15),curve.findIndex(x=>x>=peak-6),rms(e.t,.08).toFixed(1),rms(e.t+.12,.2).toFixed(1));
 }
}
if(process.argv[1]?.endsWith('attacks.mjs'))calibrate();
