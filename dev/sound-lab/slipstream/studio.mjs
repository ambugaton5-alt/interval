import {writeFileSync} from 'node:fs';
import {studio} from '../human/studio.mjs';
import {mono} from '../dialogue/studio.mjs';
import {eq} from '../pressure/amp.mjs';
import {playKit} from './kit.mjs';
import {arrange} from './players.mjs';
import {bpm} from './chart.mjs';

export const out='dev/sound-lab/out/slipstream/',album='Interval Sessions 17';
const sends=[.48,.61,.14,.59];
function seat([lead,grand,bass,drums]){
  const guitar=eq(lead[0],['hp',100,.71],['peak',2460,1.07,-1.9]);
  const piano=grand.map((x,c)=>eq(x,['hp',116,.74],['peak',355,.85,-1.1],
    ['high',4800,.71,-.7]).map(v=>v*(c?1.09:.91)));
  const low=eq(bass[0],['peak',163,.86,1.75],['high',950,.71,-2.35]);
  const kit=drums.map(x=>eq(x,['hp',33,.71],['peak',245,.83,-1.45],['high',5900,.71,.7]));
  return [[guitar.map(v=>v*1.085),guitar.map(v=>v*.915)],piano,mono(low),kit];
}

// The same six bars in each chair. Leave the entire crescendo exposed,
// add the bass for the pickup and end each pass with one band accent.
export function feature(){
  const events=[],trace=[];
  for(const [i,id] of ['low','high'].entries()){
    const start=i*28,shift=start-48;
    const source=arrange(id).piece.events;
    for(const e of source){
      if(e.slot>=18*16||e.slot<12*16)continue;
      if(!e.lane&&!(e.part==='bass'&&e.slot>=16*16))continue;
      const hit={...e,b:e.b+shift,slot:e.slot+shift*4};
      if(e.choke!=null)hit.choke+=shift;
      events.push(hit);
    }
    const b=start+24,slot=b*4;
    const add=(part,midi,vel,lag,d)=>events.push({part,slot,midi,vel,b:b+lag*bpm/60000,d});
    events.push({part:'drums',slot,lane:'K',limb:'RF',vel:.84,b,d:.12},
      {part:'drums',slot,lane:'C1',limb:'RH',vel:.61,b,d:.12});
    add('bass',36,.74,3,1.16);
    add('guitar',67,.59,7,1.36);
    for(const [j,n] of [52,55,59,62].entries())add('piano',n,.41,6+j*4,1.22);
    trace.push({id,start,withBass:start+16,accent:b});
  }
  const piece={id:'feature',title:'Slipstream - Lou and Nia',bpm,bars:14,meter:4,
    expressive:true,events:events.sort((a,b)=>a.b-b.b)};
  return {piece,trace};
}

export async function record(id){
  const duet=id==='feature';
  const {piece,trace}=duet?feature():arrange(id);
  const strokes=[];
  const report=await studio(piece,{out,album,place:seat,
    playKit:(notes,frames)=>playKit(notes,frames,e=>strokes.push(e)),
    levels:duet?[-37,-38,-29,-21]:[-23.35,-25.3,-23.94,-21.95],sends});
  writeFileSync(out+piece.title+'.events.json',JSON.stringify({...piece,trace},null,2));
  writeFileSync(out+piece.title+'.kit.json',JSON.stringify(strokes,null,2));
  return report;
}
if(import.meta.main){
  const args=process.argv.slice(2);
  for(const id of args.length?args:['low','high','feature'])await record(id);
}
