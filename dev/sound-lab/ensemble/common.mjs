import {quartet} from '../pocket/quartet.mjs';
import {Exchange} from './players.mjs';

const bpm=94;
const byTime=(a,b)=>a.b-b.b;

// A melodic fragment is a single gesture, chosen at its first attack.
// Offsets are in sixteenths. A slur carries the finger into the note.
function guitarist(section){
  const pending=[];
  return ({s,b,bass,keys,kit,high,step,put,log,position})=>{
    function line(why,from,notes){
      if(!from||pending.length)return;
      log('guitar',why,[from]);
      for(const [i,[offset,midi,v,art]] of notes.entries()){
        const next=notes[i+1];
        const lag=art==='finger'?13:6;
        const duration=next?position(s+next[0])-position(s+offset):.7;
        const d=duration+(next?.[3]==='join'?.006-lag/1000:-.026)/step;
        pending.push({at:s+offset,midi,art,lag,d,v:v/100});
      }
    }
    const top=keys.findLast(e=>e.midi>=64);
    const foot=kit.findLast(e=>e.reply&&e.lane==='K');
    const ring=bass.findLast(e=>e.b+e.d>b-.25&&e.vel>.48);
    if(section==='opening'){
      if(s===27&&!high)line('catch the piano',top,[[0,59,43,'finger'],[2,62,49],[4,64,51,'join']]);
      if(s===36&&foot)line('answer the foot',foot,[[0,65,48],[3,64,40,'join'],[4,62,51]]);
      if(s===54)line('carry the suspension',ring,[[0,62,48],[4,61,42,'join'],[7,57,34,'finger']]);
    }
    if(section==='middle'){
      if(s===7&&ring)line('invert the bass third',ring,[[0,69,58],[2,72,63,'join'],[4,69,48],[5,65,55],[7,64,46,'join']]);
      if(s===22&&!high)line('fall into the inner voice',foot,[[0,67,57],[1,65,48,'join'],[4,62,52],[6,59,59],[10,58,53,'join']]);
      if(s===39)line('take the fifth',ring,[[0,62,49,'finger'],[3,65,53],[5,69,60,'join']]);
      if(s===53&&!high)line('answer the third',keys.at(-1),[[0,67,52],[2,64,51,'join'],[5,61,47,'finger']]);
    }
    if(section==='lift'){
      if(s===2)line('lift over the root',ring,[[0,62,59],[1,64,50,'join'],[3,65,59],[4,69,65],[7,72,62],[9,74,71,'join'],[13,72,49]]);
      if(s===18)line('resolve the high voice',keys.at(-1),[[0,71,61],[2,69,55,'join'],[3,67,49],[5,65,54,'join'],[8,64,58]]);
      if(s===35)line('answer the low G',ring,[[0,58,48,'finger'],[1,62,53],[3,65,65],[5,67,57,'join'],[7,69,66],[10,70,58,'join'],[11,69,54]]);
      if(s===51)line('release to the piano',keys.at(-1),[[0,67,63],[2,64,53,'join'],[4,62,54],[7,61,56,'join']]);
    }
    if(pending[0]?.at===s){
      const {lag,d,v,midi,art}=pending.shift();
      put('guitar',lag,d,v,{midi,art});
    }
  };
}

export function common(){
  const score=quartet().events;
  const events=[],trace=[];
  function theme(from,to,at){
    // Written downbeats can anticipate the grid by three milliseconds.
    const part=score.filter(e=>Math.round(e.b*4)>=from*4&&Math.round(e.b*4)<to*4);
    for(const e of part){
      const b=e.b+at-from;
      const vel=e.vel*(e.part==='drums'&&e.lane==='H'?.92:e.part==='guitar'&&from===0?.95:1);
      events.push({...e,b,vel});
    }
  }
  function trade(section,at,level){
    const history=events.filter(e=>e.b>at-8).map(e=>({...e,b:e.b-at}));
    const group=new Exchange({key:2,third:3,bpm,level,resolve:false,lead:guitarist(section),history});
    for(let s=0;s<64;s++)for(const e of group.play(s)){
      const vel=section==='opening'&&e.part==='drums'?e.vel*(.62+.38*s/64):e.vel;
      events.push({...e,b:e.b+at,vel});
    }
    trace.push({section,at,decisions:group.trace});
  }
  trade('opening',0,.46);
  theme(0,32,16);
  trade('middle',48,.53);
  trade('lift',64,.69);
  theme(48,80,80);
  return {piece:{id:'common',title:'Common Ground',bpm,bars:28,meter:4,events:events.sort(byTime)},trace};
}
