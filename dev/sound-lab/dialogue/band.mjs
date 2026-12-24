import {book} from './books.mjs';
import {edges,replay} from './director.mjs';
import {voice,finger} from '../tidal/parts.mjs';
import {pc} from '../trio/chart.mjs';
import {kicks,kit} from './kit.mjs';

export const out='dev/sound-lab/out/08/';
const nearest=(n,tones)=>Array.from({length:13},(_,i)=>n+i-6)
  .filter(x=>tones.includes(pc(x))).sort((a,b)=>Math.abs(a-n)-Math.abs(b-n))[0];
const root=c=>28+pc(c.bass-4);

function backing(score){
  const {bars,style}=score;
  const voicings=voice(bars.map(b=>b.chord),'piano');
  const events=[];
  for(const [i,b] of bars.entries()){
    const {bar,beat,chord:c,width:w,index,energy:r,section}=b;
    const next=bars[i+1];
    const landing=!next,strong=['hook','return'].includes(section);
    const seven=w===14,soul=style==='soul',sparse=section==='intro'&&index<2;
    const phraseEnd=index%4===3;
    const hit=(role,slot,n,d,v,kind,ms,extra={})=>events.push({
      role,bar,slot,beat:beat+slot/4,n,d,v,kind,ms,...extra,
      id:[role,bar,slot,n].join('/')});
    const n=root(c);
    const fifth=nearest(n+7,c.tones);
    const third=nearest(n+4,c.guide);
    const weight=.62+.32*r;
    let strikes=kicks(b).map((s,j)=>[s,j&&s===6&&strong?n+12:n,weight-(j?.09:0)]);
    if(seven){
      strikes=strikes.map(([s,x,v])=>[s,s===6?fifth:s===10?third:x,v]);
    }else if(soul&&!sparse&&!landing){
      strikes=strikes.map(([s,x,v])=>[s,s===7?fifth:s===6?third:s===13?n+12:x,v]);
      if(phraseEnd)strikes=strikes.filter(([s])=>s<12);
    }else if(style==='pop'&&strong){
      // Let the kick carry the quarters. Open a hole for the octave.
      strikes=[[0,n,weight],[6,n+12,weight-.1],[8,n,weight-.04],[12,fifth,weight-.14]];
    }else if(style==='prog'&&!landing&&!sparse){
      strikes=strikes.map(([s,x,v])=>[s,s===6?n+12:s===12?fifth:x,v]);
    }
    if(phraseEnd&&next&&!seven){
      const dest=root(next.chord);
      const sign=dest===28||dest<strikes.at(-1)[1]?1:-1;
      strikes.push([14,dest+sign,.54+.14*r]);
    }
    for(const [j,[s,p,v]] of strikes.entries()){
      const space=(strikes[j+1]?.[0]??w)-s;
      const d=Math.max(1.23,space-(sparse||landing?.52:seven?1.19:soul?1.36:.74));
      hit('bass',s,p,d,v,'floor',soul?(s%2?16:7):s===0?1:4);
    }
    const keys=voicings[i].pitches;
    const comp=soul?'piano':'tines';
    const press=(at,len,v,which=[0,1,2])=>which.forEach((k,j)=>{
      hit(comp,at,keys[k],len,v-.029*(2-k),'comp',(soul?18:3)+j*6);
    });
    if(sparse||landing)press(0,w-.8,landing?.52:.45);
    else if(soul){
      // Arrive a sixteenth behind the bass. Spare the space immediately
      // after the turnaround, especially when the tines are speaking.
      const late=index%2===0?1:0;
      press(late,index%2===0?4.95:5.6,.43+.19*r);
      if(index%4!==2)press(index%2===0?7:9,phraseEnd?2.75:4.3,.38+.17*r,[1,2]);
    }else if(seven){
      press(0,5.53,.53);
      press(6,3.18,.44,[1,2]);
      if(index%4!==2)press(10,2.48,.48);
    }else if(strong){
      press(0,7.4,.62);
      press(8,6.85,.51);
    }else press(0,section==='break'?13.7:10.85,.4+.24*r);

    // An independent picked line gives the bass a stable partner. Small
    // shapes on D/G/B keep the weak notes clear of the lead register.
    if(soul||sparse||section==='break'&&!seven)continue;
    if(style==='prog'&&seven){
      const riff=kicks(b).map(s=>[s,s===6?fifth:s===10?third:n]);
      riff.forEach(([s,x],j)=>{
        hit('rhythm',s,x+12,Math.min((riff[j+1]?.[0]??w)-s-.54,s===0?3.4:2.79),
          (s===0?.89:.74)-(s===3?.1:0),'echo',1,{palm:s!==10});
      });
    }
  }
  if(style!=='soul'){
    const shaped=voice(bars.map(b=>b.chord),'guitar');
    for(const [i,b] of bars.entries()){
      const {bar,beat,index,section}=b;
      if(b.width===14||section==='intro'&&index<2||section==='break')continue;
      const {frets,pitches}=shaped[i];
      const wide=['hook','return','lift'].includes(section);
      const figure=bar===bars.length?[[0,[0,1,2],12]]:
        wide?[[0,[0,1,2],5.6],[6,[2,1],1.72],[8,[0,1,2],4.72],[14,[2,1],1.34]]:
        index%2?[[0,[0],7.9],[3,[1],5.2],[6,[2],6.2],[10,[1],4.7]]:
          [[0,[0],7.1],[4,[1],6.78],[6,[2],7.65],[12,[0],3.5]];
      for(const [slot,shape,d] of figure)for(const [j,k] of shape.entries()){
        events.push({role:'rhythm',bar,beat:beat+slot/4,slot,n:pitches[k],s:2+k,f:frets[k],
          kind:'grip',ms:2+j*8,v:(wide?.68:.48)+(slot===0?.08:0)-j*.04,d,
          up:slot%4!==0,finger:!wide,id:['grip',bar,slot,k].join('/')});
      }
    }
    const echoes=events.filter(e=>e.kind==='echo');
    finger(echoes).forEach((e,i)=>Object.assign(echoes[i],e));
  }
  return events;
}

export function arrange(style,{mode='band',rate=48000}={}){
  if(!['band','play','steady','recent'].includes(mode))throw Error('Unknown listening mode');
  const score=book(style,{rate});
  const {bars,tempo,title,frames,clock,cues}=score;
  const calls=finger(score.calls).filter(e=>mode!=='play'||!bars[e.bar-1].guest);
  // Pass only the messages that have arrived. A guest creates actual
  // empty space here, with no hidden part driving a fictitious reply.
  const heard=edges(calls);
  const session=replay(bars,heard,{mode:['steady','recent'].includes(mode)?mode:'listen'});
  const events=[...backing(score),...calls,...session.events];
  for(const e of events){
    e.frame=clock(e.beat)+Math.round((e.ms??0)*rate/1000);
    e.endFrame=clock(e.beat+e.d/4);
  }
  events.sort((a,b)=>a.frame-b.frame||a.n-b.n);
  const drums=kit(bars,clock,rate);
  return {title,style,tempo,rate,frames,cues,mode,events,drums,pedals:[],trace:session.trace};
}
