import {readFileSync as read, readdirSync} from 'node:fs';
import {eq} from '../pressure/amp.mjs';
import {rate,rms} from '../pressure/common.mjs';
import {pcm} from '../fault-motion/render.mjs';
import {at} from '../groove/score.mjs';
import {measure} from '../../tools/loudness.mjs';
import assert from 'node:assert/strict';
export const out='dev/sound-lab/out/heavy-jam/';
export function audio(file){
  const wav=read(out+file+'.wav');
  assert.equal(wav.readUInt16LE(34),16);
  assert.equal(wav.readUInt32LE(24),rate);
  const pos=wav.indexOf('data')+8;
  const n=wav.readUInt32LE(pos-4)/4;
  return [0,1].map(c=>Float32Array.from({length:n},(_,i)=>wav.readInt16LE(pos+4*i+2*c)/32768));
}
export const score=f=>JSON.parse(read(out+f+'.json'));
export function metrics(file){
  const {events}=score(file);
  const x=audio(file),m=measure(x,rate);
  const channels=(l,h)=>x.map(ch=>eq(ch,['hp',l,.707],['lp',h,.707]));
  const db=(y,start,dur)=>20*Math.log10(Math.hypot(...y.map(c=>rms(c,start,dur)))/Math.SQRT2);
  const onsets=events.filter(e=>e.p==='K').map(e=>Math.round(e.t*rate)+256);
  const median=a=>a.sort((u,v)=>u-v)[a.length>>1];
  const kick=channels(45,110);
  const window=(t,d)=>median(onsets.map(i=>db(kick,i+48*t,48*d)));
  return [m.integratedLUFS,m.truePeakDBTP,m.monoDeltaLU,window(0,72),window(98,55),
    ...[[43,110],[120,280],[400,1200],[2100,4700],[6000,10500]].map(b=>db(channels(...b)))].map(v=>+v.toFixed(1));
}
function compareKick(){
  const start=at(3)-4800;
  const positions=JSON.parse(read('dev/sound-lab/out/drum-production/dead.json')).Punch.events
    .filter(e=>e.lane==='K'&&e.frame>=start&&e.frame+9600<start+9.5*rate);
  const y=pcm(out+'01 Dead Stop - Drums.wav').map(ch=>eq(ch,['hp',43,.707],['lp',98,.707]));
  const median=(offset,ms)=>{
    const sorted=positions.map(e=>{
      const begin=e.frame-start+offset+48*ms;
      return 20*Math.log10(Math.hypot(...y.map(ch=>rms(ch,begin,38*48)))/Math.SQRT2);
    }).sort((a,b)=>a-b);
    return (sorted[(sorted.length-1)>>1]+sorted[sorted.length>>1])/2;
  };
  for(const t of [0,40,90,135])console.log(positions.length,'kicks',t,'ms, change in dB',median(10*rate,t)-median(0,t));
}
if(import.meta.main&&process.argv[2]==='--kick')compareKick();
else if(import.meta.main){
  console.log('LUFS, dBTP, mono LU, median kick low early/late dB, 43–110, 120–280, 400–1200, 2100–4700, 6000–10500');
  for(const f of readdirSync(out).filter(f=>f.endsWith('.wav')&&new RegExp(process.argv[2]||'^[a-z]').test(f))){
    console.log(f,metrics(f.slice(0,-4)).join(' '));
  }
}
