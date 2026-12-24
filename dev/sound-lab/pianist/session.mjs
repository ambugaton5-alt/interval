// Performance and accompaniment are the emitted rehearsal score. Add
// separate damper instructions for the studio recording only.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {frame} from '../connected/hand.mjs';
import {rate} from '../pressure/common.mjs';

export function pedalPlan(a,i) {
  const changes=[...a.marks.map(m=>m.t),a.barSec*a.bars],pedals=[];
  const keys=a.events.filter(e=>e.inst==='keys'&&e.k==='on');
  for(const [j,t] of changes.entries()){
    const end=changes[j+1]??a.length;
    const solo=i===0||i===4&&t>=16*a.barSec;
    // In the solo, exchange pedal just after the next hand lands.
    // The incoming attack masks the old release. Leave a breath at
    // the end of each stanza and damp repeated strings individually.
    const next=solo&&j%4!==3&&keys.find(e=>e.t>=end-.0001&&e.t<=end+.18);
    const catchNotes=(down,up)=>{
      const prior=pedals.at(-1);
      const start=Math.max(t+.045,down,prior?prior.endFrame/rate+.034:0);
      const stop=next&&up===end ? next.t+.023 : Math.min(up,end-.077);
      if(stop-start>.12)pedals.push({frame:frame(start),endFrame:frame(stop),id:'p'+pedals.length});
    };
    const beat=a.secPerBeat;
    // a.length includes a silent recording tail after the final tag.
    if(j===changes.length-1)catchNotes(t,t+1.5*a.barSec);
    else if(solo){
      // Let the broken bass ring. Clear the lower register as the
      // answering figure begins, then catch its final two notes.
      const breath=t+beat*(j%2?1.85:2.29);
      catchNotes(t,breath);
      catchNotes(breath+.12,end);
    }else if(i===4)catchNotes(t,Math.min(t+beat*2.32,end));
    else if(i===1&&j%2===1)catchNotes(t,t+.98*beat);
    else if(i===2)catchNotes(t,t+.95*beat);
    else if(i===3&&j%4===3)catchNotes(t,t+1.07*beat);
  }
  return pedals;
}

export function scoreOf(a,i){
  const frames=frame(a.length+.65);
  const drums=[],events=[];
  const held=new Map();
  for(const [j,e] of a.events.entries()){
    const id=e.inst+j,start=frame(e.t);
    if(e.inst==='drums'){
      drums.push({frame:start,lane:({C:'C0',X:'S'})[e.p]??e.p,v:e.v*(e.p==='X'?.45:1)});
    }else if(e.inst==='keys'){
      if(e.k==='on'){
        assert.ok(!held.has(e.n));
        const note={id,role:'piano',n:e.n,v:e.v,frame:start};
        events.push(note);held.set(e.n,note);
      }else if(e.k==='off'){
        const note=held.get(e.n);
        assert.equal(note.frame,frame(e.t0));
        assert.ok(start-note.frame>rate*.05,note.id);
        note.endFrame=start;
        held.delete(e.n);
      }
    }
  }
  assert.equal(held.size,0);
  if(i===4){
    const old=JSON.parse(readFileSync('dev/sound-lab/out/grand/print.json'));
    const bed=old.events.filter(e=>e.role!=='piano');
    assert.deepEqual(drums,old.drums);
    assert.deepEqual(Array.from(a.events.filter(e=>e.inst!=='keys'&&['on','pluck'].includes(e.k)),
      e=>[frame(e.t),e.n,e.s,e.v]),bed.map(e=>[e.frame,e.n,e.s,e.v]));
    events.push(...bed);
  }else{
    const bass=a.events.filter(e=>e.inst==='bass');
    for(const [j,e] of bass.entries()){
      if(e.k!=='on')continue;
      const release=bass.slice(j+1).find(x=>x.k==='off');
      const next=bass.slice(j+1).find(x=>x.k==='on');
      const start=frame(e.t);
      const endFrame=Math.min(frame(next?.t??a.length),start+frame(3.05),
        Math.max(start+4608,frame(release.t)));
      events.push({id:'bass'+j,role:'bass',bar:1+Math.floor(e.t/a.barSec),n:e.n,v:e.v,frame:start,endFrame});
    }
  }
  events.sort((x,y)=>x.frame-y.frame);
  return {events,drums,pedals:pedalPlan(a,i),tempo:60/a.secPerBeat,rate,frames};
}
