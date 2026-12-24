// A clocked symbolic improviser. Only the chart and the reply windows
// are known ahead of time. The caller supplies separate note messages.
// Each tick is a sixteenth. Return one immutable decision for that tick.
import {pc} from '../trio/chart.mjs';

const clamp=(n,a,b)=>Math.min(b,Math.max(a,n));
const slots=beat=>Math.round(beat*4);
const profile={
  pop: {centre:72,gap:1.5,max:5,step:2,late:7,voice:'piano'},
  soul:{centre:70,gap:2.2,max:6,step:1,late:23,voice:'tines'},
  prog:{centre:75,gap:1.1,max:7,step:1,late:2,voice:'piano'}
};

// Search jointly for the contour of a heard idea and a landing that
// fits the next chord. Moving a whole phrase is cheaper than losing
// its turns. Short hops and a rare expressive leap are both possible.
function pitches(target,grid,c,next,centre){
  const pool=Array.from({length:20},(_,i)=>centre-9+i).filter(n=>c.tones.includes(pc(n)));
  let prev=[];
  for(const [i,t] of target.entries()){
    const last=i===target.length-1;
    const here=pool.map(n=>{
      let cost=.82*Math.abs(n-t)+.12*Math.abs(n-centre);
      if(last){
        const lead=Math.min(...next.tones.map(x=>Math.min(pc(x-n),pc(n-x))));
        cost+=lead*.75+(c.guide.includes(pc(n))?0:.8);
      }else if(grid[i]%4===0&&!c.guide.includes(pc(n)))cost+=.48;
      if(!prev.length)return {n,cost,path:[n]};
      let best=Infinity,from;
      for(const p of prev){
        const distance=n-p.n,want=t-target[i-1];
        const step=p.cost+Math.abs(distance-want)*.62+
          (Math.sign(want)!==Math.sign(distance)?1.34:0)+
          (distance===0&&want!==0?1.6:0)+Math.max(0,Math.abs(distance)-7)*1.9;
        if(step<best){best=step;from=p}
      }
      return {n,cost:best+cost,path:[...from.path,n]};
    });
    prev=here;
  }
  return prev.sort((a,b)=>a.cost-b.cost)[0].path;
}

function proposal(cell,b,from,how,next,current){
  const cfg=profile[b.style],limit=b.group.reduce((a,v)=>a+2*v,0);
  const invert=how==='turn',recall=how==='recall';
  const call=invert?cell.notes.slice(-4):cell.notes.slice(0,cfg.max);
  const first=call[0];
  const grid=[],target=[],touch=[];
  const centre=cfg.centre+(b.energy>.78?2:0);
  const base=centre+clamp(first.n-67,-4,3)+(invert?2:0);
  for(const [i,e] of call.entries()){
    const stretch=b.style==='prog'&&how==='short'?.75:1;
    const dist=Math.round((e.on-first.on)*stretch/cfg.step)*cfg.step;
    const slot=Math.max(from+dist,(grid.at(-1)??-2)+2);
    if(slot>limit-2)break;
    grid.push(slot);
    target.push(base+(invert?-1:1)*(e.n-first.n));
    touch.push(e);
  }
  if(grid.length<2)return [];
  // Carry the end of the *current* question into the answer even
  // when its first two bars will not fit. On a return this joins the
  // remembered head to a new ending. Use register as well as contour.
  const tail=current.notes.at(-1);
  const change=clamp(tail.n-current.notes.at(-2).n,-7,7);
  const end=grid.length-1;
  const closing=centre+clamp(tail.n-68,-6,5);
  target[end]=.55*closing+.45*(target[end-1]+change*(invert?-1:1));
  touch[end]=tail;
  const line=pitches(target,grid,b.chord,next.chord,centre);
  return line.map((n,i)=>{
    const end=grid[i+1]??limit-.5,src=touch[i];
    const heard=src.off-src.on;
    const d=Math.min(end-grid[i]-.24,clamp(heard*(recall?1.18:.95),1.24,6.8));
    return {bar:b.bar,slot:grid[i],n,d,role:cfg.voice,kind:how,
      source:src.id,phrase:cell.id,ms:cfg.late+(grid[i]%4===0?0:b.style==='soul'?10:3),
      v:clamp(.39*src.v+.27+.19*b.energy-(i===line.length-1?.048:0),.38,.86)};
  });
}

// Keep bounded state in score time. The input does not contain a
// duration, role schedule, future pitches or references to caller objects.
export class Dialogue {
  constructor({mode='listen',state,policy=state?.policy??'windows'}={}){
    if(!['listen','recent','steady'].includes(mode))throw Error('Unknown mode');
    if(!['windows','gaps'].includes(policy)||state&&state.policy!==policy)throw Error('Unknown phrase policy');
    this.mode=mode;
    this.s=state?structuredClone(state):{policy,lastUsed:-1,last:-1,tick:-1,active:[],recent:[],memory:[],
      queue:[],lastOff:-1000,opened:null,reply:null,turn:0,restUntil:-1};
  }
  snapshot(){return structuredClone(this.s)}
  input({type,id,beat,n,v}){
    const q=this.s,now=beat*4;
    if(!Number.isFinite(now)||now<q.last||now<=q.tick||typeof id!=='string'||!id)
      throw Error('Late or invalid input');
    const pos=q.active.findIndex(x=>x.id===id);
    if(type==='on'){
      if(pos>=0||q.active.length>=16||!Number.isInteger(n)||n<0||n>127||!(v>0&&v<=1))
        throw Error('Invalid attack');
      q.active.push({id,n,v,on:now});
      q.queue=[]; // The human re-entered. Only outstanding attacks are revoked.
    }else if(type==='off'&&pos!==-1&&now>q.active[pos].on){
      const [e]=q.active.splice(pos,1);
      q.lastOff=now;
      q.recent.push({...e,off:now});
      q.recent.sort((a,b)=>a.on-b.on);
      q.recent=q.recent.slice(-24);
    }else throw Error('Unowned release');
    q.last=now;
  }
  tick(b,slot,next=b){
    const q=this.s,now=slots(b.beat)+slot;
    if(!Number.isInteger(slot)||slot<0||slot>=b.group.reduce((a,v)=>a+2*v,0)||
      now<q.last||now<=q.tick||q.tick>=0&&now!==q.tick+1)throw Error('Non-contiguous clock');
    q.last=q.tick=now;
    const cfg=profile[b.style],free=q.policy==='gaps';
    if(slot===0){
      q.queue=[];
      q.opened=null;
      if(free){
        q.reply=b.bar;
        q.recent=q.recent.filter(e=>e.off>=now-32&&e.on>q.lastUsed);
      }else if(b.listenFrom!==undefined){
        q.reply=b.bar;
        q.recent=q.recent.filter(e=>e.on>=b.listenFrom*4-.5);
      }else q.reply=null;
    }
    if(this.mode==='steady'||q.reply===null)return {action:'backing'};
    if(q.active.length)return {action:'yield'};
    if(now<q.restUntil)return {action:'rest'};
    if(q.opened===null){
      if(now-q.lastOff<(free?cfg.gap+2:cfg.gap))return {action:'breathe'};
      if(!free&&slot>5)return {action:'late'};
      if(slot%cfg.step)return {action:'breathe'};
      const notes=[];
      for(const e of q.recent){
        if((free?e.on<=q.lastUsed:e.on<b.listenFrom*4-.5)||e.off-e.on<.45)continue;
        if(!notes.length||e.on-notes.at(-1).on>=1.25)notes.push(e);
      }
      if(notes.length<2)return {action:'no-call'};
      const current={id:notes[0].id,notes:notes.length<=8?notes:[...notes.slice(0,4),...notes.slice(-4)]};
      const recall=b.section==='return'&&this.mode==='listen'&&q.memory.length>1;
      const source=recall?q.memory[0]:current;
      const how=recall?'recall':b.style==='prog'&&b.group.length===3?'short':
        b.section==='lift'||q.turn%3===1?'turn':'answer';
      q.queue=proposal(source,b,slot,how,next,current);
      if(q.queue.length){
        q.opened=b.bar;
        q.lastUsed=now;
        // Preserve one opening idea, rotate the recent seven. A hold
        // or missing phrase cannot overwrite the memory of a real entry.
        if(q.memory.length>=8)q.memory.splice(1,1);
        q.memory.push(current);
        q.turn++;
      }
    }
    if(q.queue[0]?.slot!==slot)return {action:q.queue.length?'wait':'rest'};
    const note=q.queue.shift();
    q.restUntil=now+Math.floor(note.d);
    return {action:'play',note:{...note,beat:now/4,id:'reply/'+b.bar+'/'+slot}};
  }
}

// Convert a score to a test stream. In particular an attack has no
// indication of its end time. Only this replay harness sees both halves.
export function edges(notes){
  return notes.flatMap(({id,n,v,beat,d})=>[
    {type:'on',id,n,v,beat},{type:'off',id,beat:beat+d/4}
  ]).sort((a,b)=>a.beat-b.beat||Number(a.type==='on')-Number(b.type==='on'));
}

export function replay(bars,messages,{mode='listen',policy,state,nextBar}={}){
  const engine=new Dialogue({mode,policy,state}),events=[],trace=[];
  let index=0;
  for(const [i,b] of bars.entries()){
    const count=b.group.reduce((a,v)=>a+2*v,0);
    for(let slot=0;slot<count;slot++){
      const beat=b.beat+slot/4;
      while(index<messages.length&&messages[index].beat<=beat)engine.input(messages[index++]);
      const decision=engine.tick(b,slot,bars[i+1]??nextBar??b);
      if(decision.note)events.push(decision.note);
      trace.push({beat,action:decision.action});
    }
  }
  return {events,trace,state:engine.snapshot(),consumed:index};
}
