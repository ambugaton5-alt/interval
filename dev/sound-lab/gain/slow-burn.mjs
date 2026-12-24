// Slow Burn. Six four-bar phrases. E blues shifts up a whole tone
// for the last response on the derived low strings. Strings run bass to treble.
import {rate} from '../pressure/common.mjs';
export const tempo=96,beat=60/tempo;
export const start=.14,frames=Math.round(62*rate);
export function score(){
  const events=[],hands=[];
  let bar=1;
  function note(t,s,f,d,v,ms=0,other={}){
    const at=start+beat*((bar-1)*4+t)+.001*ms;
    const {slide,...extra}=other;
    const move=slide?[{at:at+slide[0]*beat,end:at+slide[1]*beat,to:slide[2]}]:[];
    events.push({bar,at,off:at+d*beat,s,f,v,move,finger:bar<5,warm:bar<5,...extra});
  }
  function shape(t,grip,d,v,roll){
    let i=0;
    for(const [s,f] of [...grip].entries()){
      if(f==='x')continue;
      const delay=i*roll;
      note(t,s,+f,d-delay*.001/beat,v*(i===0?1:.84),delay);
      i++;
    }
  }
  const mute=(t,v,d=.21,up=false)=>note(t,0,0,d,v,up?6:-2,{palm:true,sg:bar<17,up});
  const stop=(t,v)=>hands.push({at:start+beat*((bar-1)*4+t),type:'lift',v});
  const sing={vibrato:true};
  // Brush the minor third up to major. A thumb and two fingers hold
  // the bass and seventh over the change. Let the offbeat B lead into A.
  note(0,0,0,3.68,.53);
  note(.01,2,0,1.91,.43,12);
  note(.05,3,0,.89,.64,16);
  note(1,3,1,.54,.58,23);
  note(1.64,4,0,1.25,.66,14);
  note(2.65,3,2,.53,.55,16);
  note(3.31,3,0,.29,.39,9);
  note(3.68,2,2,.96,.68,10);
  bar=2;
  note(0,1,0,2.13,.52,-5);
  note(.65,3,0,1.52,.46,8);
  note(1,4,0,.49,.56,18);
  note(1.62,4,2,.46,.63,12);
  shape(2.32,'x0202x',.56,.65,9);
  stop(2.93,.18);
  note(3.37,3,2,.5,.57,-4);
  bar=3;
  note(0,0,0,3.7,.65);
  note(.06,3,0,.46,.7,13);
  note(.66,3,1,.57,.62,4);
  note(1.64,4,0,1.42,.8,7);
  note(2.68,2,2,.45,.48,18);
  note(3.29,4,3,.58,.72,-2);
  bar=4;
  shape(.01,'x2120x',.79,.69,11);
  note(1,4,1,.46,.58,18);
  note(1.66,4,0,1.27,.6,12);
  note(2.29,3,2,.51,.5);
  stop(2.99,.19);
  // A longer answer. Lean on the seventh, then let the half-step bend
  // and its recorded release cross the bar line over a low B.
  bar=5;
  note(0,0,0,2.9,.7);
  note(.02,2,5,.82,.76,8,{slide:[.21,.44,6]});
  note(.99,3,4,.5,.69,9);
  note(1.65,3,7,1.14,.88,6,sing);
  note(2.96,4,5,.47,.78,14);
  note(3.65,4,8,.76,.87,4);
  bar=6;
  note(.02,1,0,2.74,.66,-3);
  note(.57,4,5,.72,.73);
  note(1.39,3,7,.31,.62,3,{up:true});
  note(1.72,3,5,.48,.8,3,{slide:[.08,.22,6]});
  note(2.39,4,5,1.36,.82,8,sing);
  bar=7;
  shape(0,'x7678x',.71,.83,8);
  note(1,4,8,.48,.88,11);
  note(1.68,4,5,.36,.67,6);
  note(2.13,3,7,2.96,.91,11,{bendIndex:563});
  bar=8;
  note(.03,0,7,1.41,.6,3);
  note(1.38,3,4,.4,.7);
  note(1.92,2,7,.26,.6,4);
  note(2.3,2,5,.26,.63,-2,{slide:[.04,.17,6]});
  note(2.68,2,2,.79,.8,7);
  // The E–G–A figure straightens. Let the open string answer the
  // fretted thirds rather than sustaining every chord at the same length.
  for(bar of [9,11]){
    shape(0,'022xxx',.59,.91,4);
    mute(.75,.68,.18);
    shape(1,'355xxx',.38,.77,5);
    shape(1.5,'x022xx',.84,.94,4);
    mute(2.54,.66,.29);
    note(3,2,5,.8,.83,8,{slide:[.32,.57,bar===9?6:7]});
  }
  bar=10;
  shape(0,'x02xxx',.79,.83,5);
  shape(1,'x04xxx',.36,.69,6);
  shape(1.5,'x05xxx',.48,.84,5);
  note(2.26,2,4,.34,.72);
  note(2.73,2,2,.44,.7,9);
  mute(3.5,.71,.28);
  bar=12;
  shape(0,'x355xx',1.18,.88,6);
  shape(1.5,'x577xx',.6,.81,4);
  shape(2.26,'022xxx',.59,.91,4);
  stop(2.9,.17);
  // E bends toward F sharp before the answer drops to B. The measured
  // bend covers nearly two semitones and has no reliable position tag.
  bar=13;
  note(0,2,2,.56,.72,11);
  note(.74,2,5,.54,.75,5);
  note(1.5,3,2,.72,.89,8,{slide:[.22,.42,4]});
  note(2.44,3,7,.51,.81,20);
  note(3.25,4,5,3.54,.95,-5,{bendIndex:566});
  bar=14;
  note(3,4,8,.39,.75,9);
  note(3.49,4,10,.27,.63,9);
  note(3.79,4,12,1.54,.82,15,sing);
  bar=15;
  note(1.5,4,10,.69,.74,14);
  note(2.25,4,8,.46,.73,4);
  note(2.98,3,9,.43,.8,13);
  note(3.5,3,7,1.16,.75,13,{slide:[.26,.57,9]});
  bar=16;
  note(.8,3,7,.38,.74,17);
  note(1.21,2,9,.36,.69,7);
  note(1.63,2,7,.24,.67);
  note(1.98,2,5,.32,.75);
  note(2.45,2,2,.93,.87,14,sing);
  // The heel closes between the main attacks, then lets the last E ring.
  for(bar of [17,19]){
    shape(0,'022xxx',.45,.99,3);
    mute(.75,.8,.16);
    shape(1,'355xxx',.3,.84,3);
    shape(1.5,'x022xx',.66,.96,4);
    mute(2.5,.86,.19);mute(2.75,.63,.15,true);
    if(bar===17)shape(3.25,'355xxx',.48,.88,4);
    else {mute(3.24,.89,.19);mute(3.5,.68,.17,true);}
  }
  bar=18;
  mute(0,.92,.28);mute(.53,.68,.15);mute(.77,.83,.17,true);
  shape(1.25,'x355xx',.57,.92,3);
  shape(2,'x577xx',.36,.89,4);
  shape(2.75,'022xxx',.78,.98,4);
  bar=20;
  shape(0,'x355xx',.58,.96,3);
  shape(.77,'x577xx',.5,.93,4);
  shape(1.51,'022xxx',1.44,.99,3);
  stop(3,.16);
  return {events,hands,seconds:start+50.45};
}

// A second player's own picked SG attacks, hand lengths and emphasis.
// The positions were recorded in the previous EG-IPT trial.
export const right=[
  [[0,'022',.51,91,6],[.75,'m',.17,72,3],[1,'355',.36,87,9],[1.5,'x022',.62,92,4],
   [2.5,'m',.16,74,6],[2.75,'m',.15,67,4],[3.25,'355',.37,93,8]],
  [[0,'m',.24,87,3],[.5,'m',.18,63,8],[.75,'m',.15,75,3],[1.25,'x355',.61,94,6],
   [2,'x577',.32,84,9],[2.75,'022',.87,97,6]],
  [[0,'022',.52,94,3],[.75,'m',.16,68,8],[1,'355',.31,87,3],[1.5,'x022',.7,96,7],
   [2.5,'m',.21,76,4],[2.75,'m',.14,69,6],[3.25,'m',.2,79,3],[3.5,'m',.16,71,4]],
  [[0,'x355',.51,93,7],[.75,'x577',.54,87,5],[1.5,'022',1.36,99,9]]
];
