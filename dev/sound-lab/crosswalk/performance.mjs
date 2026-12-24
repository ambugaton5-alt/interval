import assert from 'node:assert/strict';
import {beat,seconds,chart,electric} from './chart.mjs';
import {band} from './band.mjs';

export function performance(style,section=band(style)){
  const funk=style==='funk',rows=chart(),events=[],free=[],hands=[];
  const plan=electric.plan(style,rows);
  assert.ok(plan.active);
  const slots=rows.map((row,i)=>{
    const start=1+4*row.position;
    const grid=Array.from({length:row.width*16+1},(_,j)=>(start+j/4)*beat);
    const band=section.events.filter(x=>x.bar===Math.floor(row.position)+1).map(e=>({
      inst:e.part==='piano'?'keys':e.part,k:e.part==='drums'?'hit':'on',t:e.b*beat,n:e.midi,p:e.lane
    }));
    const final=i===rows.length-1;
    const {notes}=electric.perform(plan,i,{grid,band,final});
    for(const [j,n] of notes.entries()){
      if(n.job==='brush'){
        hands.push({type:'brush',at:n.at,v:n.v*1.56});
        continue;
      }
      const solo=n.job==='answer';
      const e={...n,label:i+'.'+j,finger:!funk&&!solo,place:funk?(n.up?.084:.12):solo?.145:.218,
        release:final?'ring':funk||n.job==='cut'?'stop':'lift'};
      if(!funk&&solo&&n.off-n.at>.39){
        e.shake={after:.253,depth:15+3*(i%3),speed:1.04};
        e.hold=.43;
      }
      if(final){e.fade=.59;e.hold=.46;}
      events.push(e);
    }
    if(!funk){
      for(const [s,pc] of [4,9,2,7,11,4].entries())if(row.pcs.includes(pc)){
        free.push({s,at:grid[0],off:grid.at(-1)});
      }
    }
    return notes;
  });
  return {score:{events,hands,free,seconds},plan,slots,section};
}
