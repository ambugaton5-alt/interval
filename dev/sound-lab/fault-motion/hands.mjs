// A second reading of the same 150 contacts. Times here are frames on the
// original 48 kHz studio clock. Only the shape inside a note can change.
import {hands,playHand} from '../living/heel.mjs';
import {guitarBars} from '../human/wall.mjs';
import {at,rate} from '../living/clock.mjs';

const ms=rate/1000;
const ease=t=>t<0?0:t>=1?1:t*t*(3-2*t);
const stops=new Map([
  // bar.sixteenth -> ringing time including stop (ms), force and palm pressure
  ['21.6',[154,.88,.70]],['22.3',[132,.83,.77]],['22.6',[185,.95,.41]],
  ['23.4',[166,.84,.56]],['23.6',[116,.74,.83]],
  ['24.0',[167,.90,.49]],['24.3',[100,.72,.94]],['24.6',[207,.99,.27]]
]);

export function plan(piece,side,change){
  const line=hands(guitarBars(piece,side),side);
  if(!change)return line;
  return line.map((n,j)=>{
    const next=line[j+1];
    const pickup=n.art==='pickup',lead=next?.art==='pickup';
    const mute=n.palm;
    const hit=stops.get(n.bar+'.'+n.i);
    // Up into the accented downstroke. Keep the hand moving through the
    // sixteenth, even when the other player catches a single string.
    const up=pickup;
    const endMs=hit?.[0]??(pickup?77:lead?193:n.section==='rise'?144:138);
    const end=mute?Math.min(n.end,n.start+(endMs+(side?3:-2))*ms):n.end;
    const pressure=hit?.[2]??(pickup?.92:lead?.39:n.v<.75?.72:.54);
    const force=hit?.[1]??(pickup?n.v*.96:lead?Math.min(.99,n.v+.045):n.v);
    // A genuine single pitch on the fast mutes. Keep a brushing fifth
    // only on the last big downstroke into the bare kit and bass.
    const brush=n.bar===24&&n.i===6;
    const strings=n.strings.filter(s=>!s.brush||brush).map(s=>({
      ...s,level:s.edge?s.level*(1.03-.59*pressure):s.brush?.21:s.level
    }));
    return {...n,end,up,strings,pressure:mute?pressure:0,v:force,
      brake:mute?!pickup:n.brake,
      release:mute?end-(pickup?27:46)*ms:n.release,
      cents:n.cents*.64};
  });
}

export function performance(piece,side,change){
  const from=at(1),to=at(piece.bars+1)+2*rate;
  const hand=playHand(plan(piece,side,change),from,to);
  if(!change)return hand;
  const {di,notes}=hand;
  for(const n of notes){
    if(!n.palm)continue;
    const start=n.start-from,end=n.end-from;
    let smooth=di[start];
    for(let i=start;i<end;i++){
      const t=(i-start)/ms,remaining=(end-i)/ms;
      // The palm lets the pick through, returns to the bridge, then both
      // hands land. The last contact can be heard after the highs close.
      const returnToBridge=ease((t-6)/(39-22*n.pressure));
      const stop=ease((23-remaining)/20);
      const cutoff=12500*Math.exp(-3.15*n.pressure*returnToBridge-1.7*stop);
      smooth+=(di[i]-smooth)*(-Math.expm1(-2*Math.PI*cutoff/rate));
      di[i]=smooth*(1-.88*stop)*Math.exp(-.0038*n.pressure*t)*ease(remaining/3);
    }
  }
  return hand;
}
