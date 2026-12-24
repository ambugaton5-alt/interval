import {amp} from '../source-study/capture.mjs';
import {eq,filter,oversample} from '../pressure/amp.mjs';
import {rate} from '../pressure/common.mjs';

// The clean capture includes its own speaker. Both hands play through a
// continuous circuit. Its detector responds to the total pickup, even
// during a slur or a note ringing over the next chord.
export async function tone(di,style){
  if(style!=='neosoul'&&style!=='funk')throw RangeError('Unknown Crosswalk voicing');
  if(!(di instanceof Float32Array)||!di.every(Number.isFinite))throw TypeError('Expected a finite mono pickup');
  const funk=style==='funk';
  const x=eq(di,['hp',funk?115:86,.74],['peak',640,.92,funk?-2.5:-1.6],
    ['high',2180,.7,funk?9:4.6],['lp',7600,.67]);
  // Follow the contact from a higher pickup resonance into a darker
  // sustain. Crossfade two fixed responses to avoid moving filter poles.
  const bright=filter('peak',funk?2570:1810,1.42,funk?4.7:2.3);
  const dark=filter('peak',funk?1420:850,1.2,funk?2.9:1.7);
  let fast=0,slow=0,attack=0;
  const short=Math.exp(-1/(rate*.014)),long=Math.exp(-1/(rate*(funk?.54:1.42)));
  let peak=0,last=0,gain=1;
  for(let i=0;i<x.length;i++){
    peak=Math.max(Math.abs(x[i]),peak*short);
    last=Math.max(peak,last*long);
    // Let the attack through. Keep a little edge on a fading lead,
    // then relax the gain as the player's hand stops the strings.
    const fall=Math.sqrt((last+.002)/(peak+.002))-1;
    const target=1+peak/(peak+.006)*Math.min(1.7,fall*(funk?.48:1.25));
    gain+=(target-gain)*(target<gain?.017:.00047);
    fast+=(Math.abs(x[i])-fast)*.014;
    slow+=(fast-slow)*.00066;
    const onset=Math.max(0,(fast-slow)/(.004+fast));
    attack+=(onset-attack)*(onset>attack?.009:.004);
    const soft=dark(x[i]),hard=bright(x[i]);
    x[i]=(soft+(hard-soft)*attack)*gain;
  }
  // A biased soft knee colours quiet attacks differently from strong
  // ones. A slow change in operating point rounds the louder chords.
  const push=funk?3.8:4.5,bias=funk?.16:.31;
  const grit=filter('hp',funk?740:485,.68,0,rate*4);
  const body=filter('lp',440,.7,0,rate*4);
  const fall=Math.exp(-1/(rate*4*.029));
  const idle=Math.tanh(.57);
  let envelope=0,low=0;
  const block=filter('hp',55,.69,0,rate*4);
  let charge=0;
  const pre=oversample(x,v=>{
    const rest=bias-.4*charge;
    const y=Math.tanh(v*push+rest)-Math.tanh(rest);
    charge+=(Math.abs(y)-charge)*.00018;
    const top=grit(v);
    envelope=Math.max(envelope*fall,Math.abs(top));
    low=Math.max(low*fall,Math.abs(body(v)));
    // Back off the upper-band drive when a lower note is present.
    // Preserve the input's overall decay as the harmonic colour changes.
    const scale=.0015+envelope;
    const edge=Math.tanh(2.7*top/scale+.57)-idle;
    const amount=envelope/(scale+1.45*low);
    return block(y/push+(edge*scale-1.13*top)*amount*(funk?.64:.96));
  });
  const speaker=await amp(pre,funk?.76:.96,'clean');
  return eq(speaker,['hp',funk?107:73,.73],['peak',funk?320:275,.77,funk?-1.9:1.3],
    ['peak',1170,.91,funk?.78:-1.51],['peak',2730,1.45,funk?-3.6:-3.7],
    ['high',3160,.73,funk?-1.6:-3.7],['lp',funk?6550:4940,.72]);
}
