import {Hands} from '../slipstream/hands.mjs';
import {lineup} from '../personality/band.mjs';

export const bpm=106;
export const chart=[
  'Am','D','Am','E','Am','D','F','E',
  'Am','D','F','E','Am','Am','Dm','E',
  'Am','D','F','E','Am','D','E','A'
];
const roots={Am:33,D:38,E:28,F:29,Dm:38,A:33};
export const shell={Am:[55,59,60,64],D:[54,60,64],E:[56,59,62,65],
  Dm:[53,57,60,64],F:[53,57,60,64],A:[54,59,61,64]};
const ms=bpm/60000;
const stop=bar=>bar===8||bar===16;
const time=(band,s,lag)=>s/4+ms*(lag+(s%2&&band.drums.hand==='R'?17:1));

// A cue is a sounded note or drum stroke. Look back only within the
// phrase. The two players cannot hear one another's pending decisions.
function bass(ctx,member){
  const {bar,t,base,past,last,cue}=ctx;
  const finger=member.id==='theo';
  const key=chart[bar-1],root=roots[key],next=roots[chart[bar]??key];
  const fifth=root+7,third=root+(['Am','Dm'].includes(key)?3:4);
  const lag=member.lag+(t%4?-2:0);
  const note=(midi,length,v,art,position,delay=lag)=>({part:'bass',midi,length,vel:v/100,lag:delay,art,position});
  if(bar===24){
    if(!t)return note(root,3.76,79);
    if(t===4)return note(root+7,1.45,59,'mute');
    if(t===6)return note(root+12,8.9,81,undefined,{from:40});
    return;
  }
  // E G A G E, first on the A string, then on the D string. The
  // keyboard sustains its chord for the whole phrase.
  if(bar===13||bar===14){
    const cell=[[0,40,2.85,72],[3,43,2.42,61],[6,45,1.75,72],[8,43,2.17,64],[11,40,3.82,69]];
    const step=cell.find(row=>row[0]===t);
    if(step)return note(...step.slice(1),undefined,{string:bar===13?1:2});
    return;
  }
  if(stop(bar)){
    const row=[[0,root,3.47,78],[4,35,1.4,55,'mute'],[6,38,1.7,68],[8,40,1.77,82]];
    const step=row.find(n=>n[0]===t);
    if(step)return note(...step.slice(1));
    return;
  }
  const riff=[1,3,5,9,17,21].includes(bar);
  if(!t)return note(root,finger?(riff?2.51:4.49):bar%2?1.91:4.86,78);
  if(t===2&&!finger&&bar%2)return note(root,1.28,50,'mute');
  if(t===3&&finger&&riff)return note(33,.66,41,'ghost');
  if(t===4&&!finger&&bar%2===1)return note(fifth,1.52,57,'short');
  if(t===6)return note(riff?third:fifth,1.68,67);
  if(t===8){
    if(riff)return note(40,3.97,73,undefined,{from:38});
    if(bar===15)return note(50,4.62,78,undefined,{from:45});
    const head=last(n=>n.lane==='S'&&n.slot===base+4&&n.vel>.64);
    const long=head&&finger&&bar%4!==0;
    if(head)cue('bass',long?'sustain after the snare':'clip after the snare',[head]);
    return note(root,long?3.92:head?2.36:2.8,73);
  }
  if(bar%2===0||bar===23){
    if(t===11&&!last(n=>n.part==='bass'&&n.slot===base+8&&n.length>3))
      return note(root+12,finger?1.7:1.32,52,'short');
    if(t===14)return note(next===root?fifth:next+(next>root?-1:1),1.63,61);
    return;
  }
  // A kick after three invites a pickup three sixteenths later. Carry
  // part of the player's actual placement, even when the foot moves.
  if(t===13||t===14){
    const foot=past.find(n=>n.lane==='K'&&n.slot===base+t-3&&!n.reply);
    if(!foot)return;
    cue('bass','pick up the kick',[foot]);
    const delay=Math.max(-6,Math.min(6,foot.lag*.55));
    const midi=riff?43:next+7;
    return {...note(midi,15.77-t,69,undefined,undefined,lag+delay),answer:true};
  }
}

function kit(ctx,member){
  const {bar,t,base,last,cue}=ctx;
  const loose=member.hand==='R',out=[];
  const push=bar>=17&&bar<=22;
  const bridge=bar>=13&&bar<=16;
  const hit=(lane,v,lag=0,extra)=>out.push({part:'drums',lane,vel:v/100,lag,length:.48,...extra});
  if(bar===24&&t>=6){
    if(t===6){hit('K',92);hit('C1',72,2);}
    return out;
  }
  if(stop(bar)&&t>=10)return out;
  const prior=last(n=>n.part==='bass'&&n.slot>=base-3&&n.slot<base&&n.vel>.63&&n.art!=='ghost');
  const echo=prior&&t===prior.slot-base+16;
  if([0,6,8].includes(t))hit('K',(t===0?89:t===6?74:81)+(push?3:0),t===6?-1:0);
  if(t===4&&(!loose&&bar%2===0||stop(bar)))hit('K',68,1);
  if(echo){
    hit('K',75,prior.lag*.5,{reply:true});
    cue('drums','keep the pickup for one bar',[prior]);
  }else if(bar%2===1&&bar!==23&&t===(loose?11:10)){
    hit('K',66,loose?5:-3);
  }
  if(t===4||t===12){
    const strength=(loose?72:80)+(t===12?5:0)+(push?3:0)-(bridge?10:0);
    hit('S',strength,member.back*.5+[1,-1,0,-2][bar%4]);
  }
  if(t===7&&bar%4===2)hit('S',22,1,{optional:true});
  if(t===9&&bar%4===1)hit('S',18,2,{optional:true});
  const fill=[4,12,20,23].includes(bar);
  if(fill&&t>=10){
    if(t===10)hit('T',51,1);
    if(t===11)hit('S',26,1);
    if(t===13)hit('M',52,1);
    if(t===14)hit('F',65);
    if(t===15&&bar===23)hit('S',61);
    return out;
  }
  if(stop(bar)&&t===8){
    hit('C1',64,0,{chokeSlot:base+10});
    return out;
  }
  if(!t&&[5,9,17,21].includes(bar))hit('C0',60,1);
  else if(t===14&&bar%2===0)hit('O',58,1,{openness:push?.81:.48});
  else if(t===15&&bar%2===0)hit('P',42,1);
  else if(t%2===0){
    const pulse=loose?[63,46,52,66,59,45,55,68]:[62,53,64,57,66,52,61,64];
    hit(push&&!loose||loose&&bridge?t===0&&bar%2?'B':'R':'H',pulse[t/2]+[0,-2,1,2][bar%4],t%4?1:3);
  }else if(loose&&!bridge&&t===3&&bar%2)hit('H',26,2,{optional:true});
  return out;
}

export function section(id,{omit=()=>false,change=e=>e,swap={}}={}){
  const band=lineup(id,swap),hands=new Hands(),events=[],trace=[];
  let catchAt;
  for(let slot=0;slot<chart.length*16;slot++){
    const t=slot%16,base=slot-t,bar=base/16+1;
    const past=events.filter(e=>e.slot>=base-4);
    const decisions=[];
    const ctx={bar,t,base,past,last:predicate=>past.findLast(predicate),
      cue:(part,choice,from)=>decisions.push({part,choice,slot,from:from.map(e=>({
        slot:e.slot,part:e.part,b:e.b,lane:e.lane,midi:e.midi
      }))})};
    if(slot===catchAt){
      if(!hands.catch('C1',time(band,slot,0)*60/bpm))throw Error('Late cymbal catch');
      catchAt=undefined;
    }
    const notes=[bass(ctx,band.bass),...kit(ctx,band.drums)].filter(Boolean);
    for(const n of notes){
      const e=change({...n,slot});
      if(omit(e))continue;
      e.b=time(band,slot,e.lag);e.d=e.length/4;
      if(e.lane){
        const stroke=hands.play({...e,at:e.b*60/bpm});
        if(!stroke){
          if(e.optional)continue;
          throw Error('No hand for '+e.lane+' at '+slot);
        }
        Object.assign(e,stroke);
        if(e.chokeSlot){catchAt=e.chokeSlot;e.choke=time(band,catchAt,0);}
      }
      events.push(e);
      trace.push(...decisions.filter(d=>d.part===e.part&&(e.part!=='drums'||e.reply)));
    }
  }
  return {events:events.sort((a,b)=>a.b-b.b),band,trace,at:(s,lag)=>time(band,s,lag)};
}
