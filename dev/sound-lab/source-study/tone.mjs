import {amp} from './capture.mjs';
import {eq,filter,oversample} from '../pressure/amp.mjs';
import {rate,mul,lu,db} from '../pressure/common.mjs';

// One input trim per performance. Keep the dynamics inside the phrase.
// The capture includes the cabinet. No extra speaker or parallel DI.
export async function tone(input,high){
  const src=mul(input,Math.min(db(-21-lu([input,input])),2.35));
  const pre=eq(src,['hp',high?69:51,.68],['low',270,.7,high?-6.1:-1.2],
    ['peak',high?1020:890,.86,high?2.6:1.1],['lp',9200,.67]);
  const highpass=filter('hp',90,.61,0,4*rate);
  const lowpass=filter('lp',5900,.61,0,4*rate);
  const block=filter('hp',49,.7,0,4*rate);
  let bias=0;
  const pedal=oversample(pre,x=>{
    const y=Math.tanh(x*(high?8:2.45)+.13-bias);
    bias+=(y-bias)*.00085;
    const push=lowpass(highpass(y));
    return block(Math.tanh((high?2.65:1.15)*push-.085)+Math.tanh(.085));
  });
  const y=await amp(pedal,high?.32:.34);
  const cab=eq(y,['hp',high?69:60,.78],['peak',high?318:1570,.8,high?-2.4:-1.1],
    ['peak',high?775:245,.89,high?-2.2:1],['high',2180,.71,high?1.2:-1.7],
    ['lp',high?6660:6450,.68]);
  if(!high)return cab;
  return touch(src,pre,cab);
}

// Recover part of the pick dynamics when saturated. Compare the recent
// energy of the vibrating strings with the amp return, in a common band.
// Limit the correction and only attenuate while the strings are quiet.
export function touch(src,pre,cab){
  const band=[['hp',70,.72],['lp',3400,.7]];
  const pickup=eq(src,...band),speaker=eq(cab,...band);
  let input=0,output=0,trim=1;
  const smooth=1-Math.exp(-1/(.012*rate));
  let peak=0,g=1;
  const fall=Math.exp(-1/(.021*rate));
  for(let i=0;i<cab.length;i++){
    input+=smooth*(pickup[i]**2-input);
    output+=smooth*(speaker[i]**2-output);
    // Between hard attacks leave some compression for sustain.
    const adjust=(.00008+input)/(.00008+output);
    const aim=Math.max(.29,Math.min(1.85,adjust**.37));
    trim+=(aim-trim)*.0028;
    peak=Math.max(peak*fall,Math.abs(pre[i+96]||0),Math.abs(pre[i]));
    const ratio=peak/.007;
    const target=.13+.87*ratio*ratio/(1+ratio*ratio);
    g+=(target-g)*(target>g?.061:.0017);
    cab[i]*=g*trim;
  }
  return cab;
}
