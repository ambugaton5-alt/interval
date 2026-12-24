import {amp} from '../source-study/capture.mjs';
import {eq} from '../pressure/amp.mjs';

// The two sides feed complete amp, speaker and microphone captures.
// Leave the processor running between attacks. The input is deliberately
// quiet because the measured capture compresses even small signals.
export async function stack(x,side){
  const pre=eq(x,['hp',side?69:64,.75],['low',280,.7,-5.6],
    ['peak',side?960:1140,.91,3.8],['high',2800,.76,3.5],['lp',8500,.73]);
  const y=await amp(pre,side?.079:.095,'distorted');
  let hold=0,slow=0;
  const out=eq(y,['hp',69,.68],['peak',side?105:118,1.03,5.8],['peak',side?367:310,.83,-3.1],
    ['peak',side?765:630,.91,-2.8],['peak',2950,2.45,-2.4],['lp',8100,.67],
    ['high',1700,.72,3.8],['peak',3900,2,-2.4],['peak',440,.73,-2.3],
    ['peak',145,1.15,2.4],['lp',6600,.67]);
  // A fast follower preserves pick emphasis. The slower one recognises
  // sustained pressure and keeps a repeated note from swelling at rest.
  return out.map((v,i)=>{
    const mag=Math.abs(pre[i]);
    hold=Math.max(mag,hold*.99892);
    slow+=(hold-slow)*.00089;
    return v*Math.min(1.42,(hold/.068)**.33)*(1+.49*Math.max(0,(hold-slow)/(.027+hold)));
  });
}
