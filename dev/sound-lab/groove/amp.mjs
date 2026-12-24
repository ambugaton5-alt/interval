import {cabinet} from './cabinet.mjs';
import {filter,eq,oversample} from '../pressure/amp.mjs';
import {rate} from '../pressure/common.mjs';

// Tighten before clipping. The low shelf and coupling capacitors control
// how long a low C can hold the stages shut after an attack.
function stack(side,drive){
  const sr=rate*4;
  const stage=(gain,bias,hp,lp)=>{
    const couple=filter('hp',hp,.61,0,sr),roll=filter('lp',lp,.68,0,sr);
    let biasShift=0;
    return x=>{
      const u=x*gain+bias-biasShift;
      const load=Math.max(0,u-1.1)*.17;
      biasShift+=(load-biasShift)*(load>biasShift?.0018:.00029);
      return couple(roll(Math.tanh(u)-Math.tanh(bias)));
    };
  };
  const input=stage(drive, .08,85,12500);
  const a=stage(3.1,-.26,63,8400);
  const b=stage(side?2.17:2.5,.18,31,7900);
  const inter=filter('low',450,.71,-3.5,sr);
  const presence=filter('high',2900,.71,2.4,sr);
  const cut=filter('hp',36,.63,0,sr);
  let rail=1;
  return x=>{
    const v=presence(b(a(inter(input(x)))));
    const target=1-.19*Math.min(1,Math.abs(v));
    rail+=(target-rail)*(target<rail?.00063:.000094);
    return cut(rail*Math.tanh(v*1.27/rail));
  };
}

export function amp(x,side,drive=26){
  const pre=eq(x,['hp',81,.74],['low',335,.71,-6.1],
    ['peak',side?1100:930,.72,3.8],['high',2200,.7,3.1],['lp',7400,.71]);
  const y=oversample(pre,stack(side,drive));
  const cab=cabinet(y,side);
  // Carry the pickup's slow energy contour through the clipped signal.
  // A brief pick takes priority. The mic decays after the strings stop.
  let env=0;
  return cab.map((v,j)=>{
    const power=x[j]*x[j];
    env+=(power-env)*(power>env?.012:.0012);
    return v*Math.min(1.35,((env+.000015)/.008)**.119);
  });
}
