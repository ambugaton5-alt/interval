import {Exchange} from './players.mjs';

// Keep the established turnaround up to the next downbeat. From there,
// generate a quarter of a beat at a time. A packet past its deadline
// is never placed in the players' memory or replayed in a burst.
export function exchange({leader,line,reply,players}){
  const {at,bpm,meter,style}=reply;
  const chord=leader.harmony.chord;
  if(!chord?.closing||meter!==4||style!=='soul')return;
  const step=60/bpm;
  const phase=(Math.round(leader.clock.position(at))%4+4)%4;
  const busy=Math.max(...leader.harmony.until.values());
  let pickup=(4-phase)%4;
  if(busy>at+step*pickup-.04)pickup+=4;
  const start=at+pickup*step;
  const history=line.slice(-12).map(n=>({part:'guitar',midi:n.midi,b:(n.t-start)/step,d:n.d/step,vel:n.vel}));
  const group=new Exchange({...chord,bpm,level:leader.feel.level,history,players});
  const bridge=reply.events.filter(e=>e.b<pickup-.09).map(e=>({...e,
    d:Math.min(e.d,pickup-e.b+(e.part==='piano'?.76:-.055))}));
  let pre=0;
  return {
    bars:4,pickup,end:start+group.length*step,trace:group.trace,
    description:players?.description??'The bass leads. Listen for the kick to pick up the rhythm, then for the piano to reply.',
    next(now,floor){
      if(floor-now>.15)return;
      const earliest=Math.max(floor,now+.025);
      const deadline=earliest+.038;
      while(pre<bridge.length){
        const beat=bridge[pre].b;
        const when=at+step*beat;
        if(when>deadline)return;
        pre++;
        if(when<earliest)continue;
        const notes=[bridge[pre-1]];
        while(pre<bridge.length&&bridge[pre].b-beat<.06)notes.push(bridge[pre++]);
        for(const e of notes)group.history.push({...e,b:e.b-pickup,slot:Math.round((e.b-pickup)*4)});
        return {type:'slice',at:when,bpm,events:notes.map(e=>({...e,b:e.b-beat}))};
      }
      while(group.cursor<64){
        const s=group.cursor,b=group.position(s),when=start+b*step;
        if(when>deadline)return;
        if(when<earliest){group.cursor++;continue;}
        const events=group.play(s,(now-start)/step);
        if(events.length)return {type:'slice',at:when,bpm,events:events.map(e=>({...e,b:e.b-b}))};
      }
    }
  };
}
