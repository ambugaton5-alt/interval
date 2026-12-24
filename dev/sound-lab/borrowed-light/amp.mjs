import {amp} from '../source-study/capture.mjs';
import {eq} from '../pressure/amp.mjs';
import {rate} from '../pressure/common.mjs';

// Both captures include their own cabinet. Feed the entire performance
// through each one, including release noise and the undriven strings.
// The gain on the compressed return follows the player's pickup level.
// No gate or note-by-note reset in either path.
export async function combo(di){
  // A slow peak memory keeps gain on a held bend as the pickup fades.
  // Compare with the recent crest so quiet attacks keep their scale.
  const slow=Math.exp(-1/(rate*.84)),fast=Math.exp(-1/(rate*.033));
  let recent=0,memory=0,lift=1;
  const held=di.map(v=>{
    recent=Math.max(Math.abs(v),recent*fast);
    memory=Math.max(recent,memory*slow);
    const amount=recent/(.008+recent);
    const aim=1+amount*Math.min(2.3,(Math.sqrt((memory+.001)/(recent+.001))-1)*1.44);
    lift+=(aim-lift)*(aim<lift?.011:.00047);
    return v*lift;
  });
  const input=eq(held,['hp',98,.73],['peak',715,.93,-1.9],['high',1780,.7,2.9]);
  const clean=await amp(input,.85);
  const hot=await amp(input,.044,'distorted');
  const hair=eq(hot,['hp',122,.72],['peak',2770,1.1,-2.1],['lp',5700,.74]);
  const release=Math.exp(-1/(rate*.145));
  let peak=0,level=0;
  const mix=clean.map((v,i)=>{
    peak=Math.max(peak*release,Math.abs(input[i]));
    const target=Math.min(1.16,(peak/.135)**.52);
    level+=(target-level)*(target>level?.005:.00085);
    // The two mic returns have slightly different arrival times.
    return v*.67+(hair[i+4]??0)*.55*level;
  });
  return eq(mix,['hp',78,.72],['peak',380,.85,-.9],['peak',825,1.3,-.45],['high',3410,.72,-1.56]);
}
