import {amp} from '../source-study/capture.mjs';
import {eq} from '../pressure/amp.mjs';
import {rate} from '../pressure/common.mjs';

// Keep the hand's attack transient and bring up the quieter sustain
// before either amp sees it. A full close lets the gain relax to unity.
export async function returns(di){
  let recent=0,memory=0,gain=1;
  const fast=Math.exp(-1/(rate*.028)),slow=Math.exp(-1/(rate*.82));
  const pickup=di.map(x=>{
    recent=Math.max(Math.abs(x),recent*fast);
    memory=Math.max(recent,memory*slow);
    const fall=Math.sqrt((memory+.001)/(recent+.001))-1;
    const target=1+Math.min(2.1,1.26*fall)*recent/(.007+recent);
    gain+=(target-gain)*(target<gain?.014:.00039);
    return x*gain;
  });
  const pre=eq(pickup,['hp',87,.74],['peak',485,.88,-1.8],['high',1870,.7,2.2]);
  const clean=await amp(pre,.84),driven=await amp(pre,.054,'distorted');
  // Both RiffSmith captures include a cabinet. Advance the later mic
  // here so the isolated comparisons and the blend share the same time.
  const align=4;
  const post=x=>eq(x,['hp',78,.71],['peak',2750,1.22,-1.8],['high',3800,.74,-1.35]);
  return {clean:post(clean),driven:post(driven.map((_,i)=>driven[i+align]??0)),align};
}

export function blend({clean,driven},at,log){
  // Pull back the driven return as two or more notes overlap. The two
  // captures themselves continue without a reset or a per-note gate.
  const start=at(9),end=at(17),change=new Int8Array(clean.length+1);
  for(const {start,end} of log){
    change[start]++;
    change[end]--;
  }
  let drive=.13,voices=0;
  return clean.map((x,i)=>{
    voices+=change[i];
    const lead=i>=start&&i<end;
    const target=(lead?.485:.185)/(1+.74*Math.max(0,voices-1));
    drive+=(target-drive)*(target<drive?.0022:.00037);
    return (lead?.78:1.03)*x+drive*driven[i];
  });
}
