import {createRequire} from 'node:module';
import {scenes} from './scenes.mjs';
import {Returns} from './memory.mjs';
import {catalogue} from '../recognition/book.mjs';
import {Rehearsal} from '../recognition/session.mjs';
import {follow} from '../recognition/follow.mjs';
import {form} from '../living/form.mjs';
import {rate,tempo} from '../living/clock.mjs';

const brain=createRequire(import.meta.url)('../../../music-brain.js');
export const memory=()=>new Returns(brain);
export const intro=4.55;
export const when=beat=>Math.round((intro+beat*60/tempo)*rate);
export function performance(dry,enabled=true){
  const guest=new Rehearsal(catalogue()),book=memory();
  const {actions}=follow(dry,guest);
  if(actions.length!==1||actions[0].type!=='reply')throw Error('Play one complete phrase');
  const [decision]=actions;
  const cue=book.hear(guest.phrase,decision,0);
  if(!cue)throw Error('Insufficient pitch or rhythm');
  return {cue,heard:decision.match,parts:scenes().map(s=>book.visit(s,{enabled}))};
}

// Score the two guitar hands from the same bass decision that moved
// the kick. Preserve the original voicing and rhythm on unaffected bars.
export function arrange(parts){
  const source=form(),events=[],drums=[],pedals=[],bars=[];
  for(const s of parts){
    const start=s.at/4+1;
    for(let i=0;i<4;i++){
      const row=source[s.bar-1+i],bar=start+i;
      let riff=row.riff;
      if(s.recall&&s.role==='riff'){
        const hits=s.events.filter(e=>e.part==='bass'&&Math.floor(e.b/4)===i);
        riff=hits.map((e,j)=>{
          const slot=Math.round((e.b%4)*4),accent=e.vel>.86;
          return {i:slot,n:e.midi+12,d:e.d*4,v:Math.min(.98,e.vel*1.08),
            art:accent&&e.d>.37?'chord':j===hits.length-1&&e.d>.39?'open':'palm'};
        });
      }
      bars.push({...row,bar,sourceBar:row.bar,riff});
      if(['water','glass','shore'].includes(s.section)){
        const b=s.at+4*i;
        const last=s.bar+i===140;
        const halfway=s.recall&&i<3;
        const push=(from,to)=>pedals.push({id:'p'+pedals.length,frame:when(b+from),endFrame:when(b+to)});
        push(.093,halfway?2.22:last?5.57:3.81);
        if(halfway)push(2.32,3.85);
      }
    }
    for(const e of s.events){
      const frame=when(s.at+e.b);
      if(e.part==='drums')drums.push({lane:e.lane,frame,v:e.vel});
      else events.push({role:e.part==='piano'&&s.section==='pocket'?'tines':e.part,
        id:'player'+events.length,n:e.midi,frame,endFrame:when(s.at+e.b+e.d),v:e.vel});
    }
  }
  // End the room tail on a complete MPEG audio frame. Some decoders
  // keep a few samples of padding on a very short last packet.
  const frames=Math.ceil(when(16*parts.length+4)/1152)*1152;
  return {events,drums,pedals,bars,frames,rate,tempo};
}
