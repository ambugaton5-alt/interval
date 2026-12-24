import {writeFileSync} from 'node:fs';
import {studio} from '../human/studio.mjs';
import {eq} from '../pressure/amp.mjs';
import {mono} from '../dialogue/studio.mjs';
import {arrange} from './arrange.mjs';

const out='dev/sound-lab/out/momentum/';
function place([lead,grand,bass,drums]){
  // Single pick attack, no delayed copies across the offbeats.
  const guitar=eq(lead[0],['hp',89,.71],['peak',2750,1.08,-2.35]);
  const piano=grand.map((x,c)=>eq(x,['hp',115,.74],['peak',330,.85,-1.2],
    ['high',4700,.71,-.85]).map(v=>v*(c?1.09:.91)));
  const low=eq(bass[0],['peak',175,.8,1.45],['high',880,.71,-2.7]);
  const kit=drums.map(x=>eq(x,['hp',34,.71],['peak',270,.84,-1.3],['high',6100,.71,1.3]));
  return [[guitar.map(v=>v*1.065),guitar.map(v=>v*.935)],piano,mono(low),kit];
}

export async function print(id){
  const {piece,trace}=arrange(id);
  const result=await studio(piece,{out,album:'Interval Sessions 16.2',place,
    levels:[-23.4,-25.1,-24.5,-22.3],sends:[.51,.6,.14,.44]});
  writeFileSync(out+piece.title+'.events.json',JSON.stringify({...piece,trace},null,2));
  return result;
}
if(import.meta.main){
  const args=process.argv.slice(2);
  for(const id of args.length?args:['low','high'])await print(id);
}
