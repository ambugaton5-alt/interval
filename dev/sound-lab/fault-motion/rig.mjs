import {rate,db} from '../pressure/common.mjs';
import {amp} from '../source-study/capture.mjs';
import {at} from '../living/clock.mjs';
import {eq,filter} from '../pressure/amp.mjs';
import {desk} from '../fault-ab/render.mjs';

const ms=rate/1000,clip=t=>Math.min(1,Math.max(0,t));
const tau=t=>-Math.expm1(-1/(ms*t));

// Hold the pickup trims, detector levels and kick pattern across both hands tests.
// All gain controls work forward from the start. Offline rendering only.
function envelope(notes,length){
  const palm=new Float32Array(length),ring=palm.slice();
  for(const n of notes){
    const start=n.start-at(1),end=n.end-at(1);
    for(let i=start;i<end;i++){
      const t=(i-start)/ms;
      const release=clip((end-i)/(16*ms));
      if(n.palm)palm[i]=clip((t-5)/27)*release;
      if(n.art==='chord')ring[i]=clip(t/34)*release;
    }
  }
  return {palm,ring};
}

function kickMap(score){
  const y=new Float32Array(score.frames);
  for(const hit of score.drums){
    if(hit.lane!=='K')continue;
    for(let i=0;i<145*ms;i++){
      const t=i/ms;
      const v=hit.v*clip(t/6)*Math.exp(-Math.max(0,t-27)/34)*clip((145-t)/16);
      y[hit.frame+i]=Math.max(y[hit.frame+i],v);
    }
  }
  return y;
}

// Subtract a continuously moving fraction of a bell. Keep the state of
// both filters through the stops, including the low band's recovery.
function tame(x,hz,q,cut,threshold,a,r,kicks){
  const bell=filter('peak',hz,q,-cut);
  const fast=tau(a),slow=tau(r),lag=tau(1.2);
  let env=0,amount=0,active=0,strong=0;
  for(let i=0;i<x.length;i++){
    const d=x[i]-bell(x[i]);
    env+=(d*d-env)*(d*d>env?fast:slow);
    const target=clip((Math.sqrt(env)/threshold-1)*.85);
    const depth=kicks?(.62*target+.38*kicks[i]):target;
    amount+=lag*(depth-amount);
    x[i]-=amount*d;
    if(amount>.1)active++;
    strong=Math.max(strong,amount);
  }
  return {active:active/rate,maxDb:-20*Math.log10(1-strong*(1-db(-cut)))};
}

async function side({di,notes},c,kicks,log){
  const {palm,ring}=envelope(notes,di.length);
  const pre=eq(di,['hp',c?76:72,.72],['low',290,.7,-6.2],
    ['peak',c?960:1140,.91,4.8],['high',2800,.7,c?2.9:3.3],['lp',8500,.72]);
  // Restore some pickup weight after contact on sparse low strokes.
  // The ringing voicings get more headroom through the same capture.
  const body=eq(di,['hp',91,.68],['lp',410,.74]);
  for(let i=0;i<pre.length;i++){
    pre[i]=(pre[i]+.37*palm[i]*body[i])*(1+.38*palm[i]-.29*ring[i]);
  }
  const drive=c?.126:.139;
  const capture=await amp(pre,drive,'distorted');
  const x=eq(capture,['hp',61,.78],['peak',c?121:115,1.02,6.1],
    ['peak',202,1.4,-1.4],['peak',360,.86,-4.5],['peak',655,1.17,-2.5],
    ['peak',c?1230:1060,1.25,1.3],['high',1970,.74,3.5],
    ['peak',c?3430:3150,2.2,-1.65],['high',4700,.73,3.1],
    ['lp',7750,.71],['lp',7100,.7]);
  // A different slice of the same distorted pickup supplies extra
  // grit on the string attack. No artificial double or second cabinet.
  const bite=eq(x,['hp',1650,.75],['lp',5500,.69]);
  let held=0,env=0;
  const bodyTime=tau(21);
  for(let i=0;i<x.length;i++){
    held=Math.max(Math.abs(pre[i]),held*.99858);
    env+=bodyTime*(held-env);
    const moving=clip((held-env)/(.018+held));
    const stop=clip(held/.0028);
    const touch=Math.min(1.54,(held/.067)**.36);
    x[i]=(x[i]*(1+.26*moving)+bite[i]*(.32*moving+.11*palm[i]))*touch*stop;
  }
  log.low=tame(x,124,.95,5,.061,4,42,kicks);
  log.presence=tame(x,3010,2.5,4.2,.032,1.8,17);
  log.edge=tame(x,4100,2.1,5,.037,1.4,17);
  return x;
}

export async function rig(hands,score,{kick=true,layers}={}){
  // Zero the external input only. Keep the guitar detector and its .62
  // contribution unchanged when the kick control is disabled.
  const kicks=kick?kickMap(score):new Float32Array(score.frames);
  const stats={left:{},right:{}};
  const sides=[await side(hands[0],0,kicks,stats.left),await side(hands[1],1,kicks,stats.right)];
  if(layers)for(const c of [0,1]){
    for(let i=0;i<sides[c].length;i++)sides[c][i]+=layers[c][i];
  }
  const wide=desk(sides);
  const pair=wide.map((ch,c)=>ch.map((v,i)=>v+.061*(wide[1-c][i]-v)));
  const [l,r]=pair,attack=tau(33),release=tau(58),time=tau(4);
  let power=0,gr=0,max=0;
  for(let i=0;i<l.length;i++){
    power+=(Math.max(l[i]*l[i],r[i]*r[i])-power)*time;
    const target=Math.min(4,.71*Math.max(0,10*Math.log10(power+1e-16)+17.6));
    gr+=(target-gr)*(target>gr?attack:release);
    const g=db(-gr);
    l[i]*=g;r[i]*=g;
    max=Math.max(max,gr);
  }
  return {pair,sides,stats:{...stats,bus:max}};
}
