import {amp} from '../source-study/capture.mjs';
import {eq,filter,oversample} from '../pressure/amp.mjs';
import {rate,db} from '../pressure/common.mjs';
import {speaker} from './speaker.mjs';

// A gain here is a voltage ratio. All curves see the absolute pickup level.
// Output loudness matching is deliberately outside the signal paths.
export const voices=['edge','blues','rock','lead','rhythm','low'];
const sr=rate*4;
const pole=hz=>1-Math.exp(-2*Math.PI*hz/sr);
const soft=x=>x/Math.sqrt(1+x*x);
function diode(corner,drive,parallel,level){
  let low=0;
  const a=pole(corner);
  return x=>{
    low+=(x-low)*a;
    return level*(parallel*x+soft(drive*(x-low))/drive);
  };
}

// Unequal headroom about the bias point. Carry the slow shift to the
// next sample, then couple into the next stage through an RC network.
function valve(gain,bias,hp,lp,shift){
  let charge=0,dc=0,output=0;
  const lo=pole(hp),hi=pole(lp);
  return x=>{
    const pushed=x*gain;
    const difference=Math.max(0,soft(pushed-1.04))-charge;
    charge+=difference*(difference>0?.0029:.00016);
    const b=bias-shift*charge;
    const y=soft(pushed+b)-soft(bias);
    dc+=lo*(y-dc);
    output+=hi*(y-dc-output);
    return output;
  };
}
function power(sag,level){
  let load=0,feedback=0;
  const dc=filter('hp',32,.66,0,sr);
  return x=>{
    const v=level*x-.21*feedback;
    const a=Math.abs(v)-load;
    load+=a*(a>0?.00083:.000083);
    const rail=1/(1+sag*load);
    const y=rail*Math.tanh(v/rail);
    feedback+=(y-feedback)*.22;
    return dc(y);
  };
}

async function combo(input,blues,boost){
  // Both branches enter the same model family. Neither bypasses a cabinet.
  // The headroom branch carries low frequencies and uncompressed pick.
  const body=eq(input,['hp',58,.74],['low',240,.71,-1.6],['high',2450,.71,-2]);
  const lift=diode(blues?720:265,blues?18:6,blues?.18:.48,blues?6.5:3.2);
  const colour=valve(blues?3.3:2.25,.28,53,blues?3200:5400,.22);
  const settle=power(.19,1.32);
  const drive=oversample(body,x=>settle(colour(lift(x*boost))));
  // The captured path runs at its fixed native rate. Reserve headroom
  // there so most of the clipping occurs inside the oversampled stage.
  const pad=1/8;
  const warm=await amp(drive,pad*(blues?.37:.48));
  const headroom=await amp(body,pad*.86);
  const blend=warm.map((v,i)=>(v+headroom[i]*(blues?.92:1.48))/pad);
  return eq(blend,['hp',60,.71],['peak',164,.83,-1.9],['peak',626,.7,blues?4.3:2.7],
    ['high',2350,.71,blues?-3.6:-2.1],['lp',blues?5400:6700,.73]);
}

function push(src){
  let peak=0,gain=1;
  return src.map(v=>{
    peak=Math.max(Math.abs(v),peak*.99938);
    const target=Math.min(2.63,(.108/(.001+peak))**.41);
    gain+=(target-gain)*(target>gain?.00034:.024);
    return v*gain;
  });
}

// The detector hears the dry pickup. It follows accents gently even
// when the later stages have run out of headroom. Only rhythm uses a gate.
function accents(x,y,voice){
  const tight=voice==='rhythm'||voice==='low';
  const slope={edge:.027,blues:.072,rock:.127,lead:.081,rhythm:.151,low:.138}[voice];
  let level=0,peak=0,gate=0;
  const fall=Math.exp(-1/(rate*.012));
  return y.map((v,i)=>{
    const t=x[i];
    level+=(t*t-level)*(t*t>level?.009:.00081);
    peak=Math.max(peak*fall,Math.abs(t),Math.abs(x[i+36]??0));
    const target=Math.min(1,Math.max(0,(peak-.0014)/.005));
    gate+=(target-gate)*(target>gate?.084:.0034);
    return v*(tight?gate:1)*Math.min(1.42,((level+.00006)/.0036)**slope);
  });
}

export function preamp(input,voice,boost=1){
  const low=voice==='low',tight=voice==='rhythm'||low,lead=voice==='lead';
  const src=lead?push(input):input;
  const pre=eq(src,['hp',low?39:tight?58:56,.7],['low',308,.71,low?-5:tight?-3.1:-1.5],
    ['peak',tight?1160:1040,.68,tight?2.9:1.7],['high',2850,.7,tight?3.1:1.8],['lp',8500,.67]);
  const pedal=diode(tight?645:lead?545:310,tight?4.9:lead?11:6.7,tight?.35:lead?.38:.67,tight?3.8:lead?2.32:2.05);
  const a=valve(tight?5.1:4.5,.21,tight?57:41,8600,.24);
  const b=valve(tight?3.85:lead?2.97:1.85,-.38,tight?78:58,tight?6350:4900,.29);
  const c=valve(tight?2.37:lead?1.91:1.13,.13,tight?42:39,7800,.23);
  const bright=filter('high',3250,.72,tight?3.7:-1.5,sr);
  const stack=filter('low',265,.7,tight?1.1:-1.3,sr);
  const powerStage=power(tight?.071:.215,tight?1.24:1.52);
  return oversample(pre,v=>powerStage(bright(stack(c(b(a(pedal(v*boost))))))));
}

// Bring back the cabinet thump AFTER clipping. Hold down the resonance
// when a chord keeps exciting it, allowing it to return between mutes.
function resonance(y,low){
  const bump=filter('peak',low?94:104,1.68,low?11:4.3);
  let stored=0;
  return y.map(v=>{
    const band=bump(v)-v;
    stored+=(band*band-stored)*.00047;
    return v+band/Math.sqrt(1+1.13*stored);
  });
}

export function mic(x,voice){
  const low=voice==='low',tight=voice==='rhythm'||low,lead=voice==='lead';
  const y=eq(speaker(x),['hp',low?47:tight?64:78,.73],
    ['peak',low?92:105,1.22,low?10:tight?6.7:1],
    ['peak',173,1.1,tight?-2.5:-3.3],['peak',360,1.3,tight?-3.6:-1.1],
    ['peak',640,.92,lead?4.1:tight?3.9:3.8],
    ['peak',1090,1.2,lead?3.3:tight?.85:1.2],
    ['high',1770,.67,lead?-6.8:tight?-4.7:-4.8],['peak',2320,3,tight?-5.1:-2.2],
    ['high',3860,.71,tight?3.1:1.8],['peak',4140,4.4,tight?-2.9:-1.7],
    ['peak',2830,1.33,low?-1.6:-.45],['lp',tight?6900:5600,.71]);
  return tight?resonance(y,low):y;
}

export async function drive(input,voice,trimDB=0){
  if(!voices.includes(voice)||!Number.isFinite(trimDB))throw Error('Unknown gain setting');
  const boost=db(trimDB);
  const comboPath=voice==='edge'||voice==='blues';
  const y=comboPath?await combo(input,voice==='blues',boost):mic(preamp(input,voice,boost),voice);
  const z=accents(input,y,voice);
  return z.map(v=>v*(comboPath?.29:voice==='rock'?.117:.058));
}
