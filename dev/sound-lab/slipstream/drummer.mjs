import {kickPattern} from '../personality/band.mjs';
import {bpm,form} from './chart.mjs';
import {Hands} from './hands.mjs';

// Listen for a rising three-note pickup with an accented last note.
// A missing contact, a reordered accent or a resting bass leaves
// the ordinary groove intact.
export function invitation(heard,base){
  const notes=heard.filter(e=>e.part==='bass'&&e.slot>=base-8&&e.slot<base-1&&e.art!=='ghost');
  if(notes.length!==3)return;
  const [a,b,c]=notes;
  if(a.slot!==base-8||c.slot!==base-2||![2,3].includes(b.slot-a.slot))return;
  if(a.midi<b.midi&&b.midi<c.midi&&b.vel>a.vel&&c.vel>b.vel&&c.vel>.64)return notes;
}

export function strokes(bar,player,heard,log){
  const base=(bar-1)*16;
  const loose=player.hand==='R';
  const turn=bar%2===0;
  const ending=bar===form.length;
  const offer=invitation(heard,base);
  const build=bar>=13&&bar<=16;
  const full=bar>=21;
  const fill=bar===8||bar===16||bar===20||bar===27;
  const caught=bar===4||bar===18;
  const lift=heard.findLast(e=>e.part==='guitar'&&e.slot>=base-12&&e.vel>.58&&e.midi>=69);
  const ride=(loose&&lift&&!build)||full&&loose||!loose&&bar>=21&&bar<=24;
  const out=[];
  const hit=(t,lane,v,lag=0,other)=>out.push({part:'drums',slot:base+t,lane,vel:v/100,lag,length:.42,...other});
  const kicks=ending?[0,4,6]:kickPattern(loose,bar+1);
  for(const t of kicks){
    const v=t===0?87:t===8?82:t===6?74:t%4===0?71:62;
    hit(t,'K',v+(full?3:0)-(build?(16-bar)*4:0),t?1:0);
  }
  // Short lift of the stick develops into the backbeat while the
  // bass stays on 2-and and 3. A new hand height on every half bar.
  const back=player.back*.53+[0,-2,1,-1][bar%4];
  const strength=build?32+15*(bar-13):loose?73:81;
  hit(4,'S',strength,back);
  if(ending){hit(0,'H',56,1);hit(2,'H',48,3);hit(6,'C1',76);return out;}
  hit(12,'S',strength+(build?7:4),back+1);
  if(ride){
    hit(4,'P',47,0);hit(12,'P',50,1);
    if(lift)log('drums',base,'open the ride',[lift]);
  }
  const copied=offer?.map(e=>e.slot-base+16);
  const ghost=loose?9:7;
  if(!offer&&!fill&&!caught&&(bar%4!==1||build))hit(ghost,'S',build?16+(bar-13)*3:21,1,{optional:true});
  if(!loose&&!offer&&!fill&&turn)hit(15,'S',24,0,{optional:true});
  if(offer){
    // Lou moves down the toms, Nia splits the same rhythm between
    // her right hand and her left. Keep the snare on four in both.
    const lanes=loose?['T','M','F']:['T','S','F'];
    for(const [i,t] of copied.entries()){
      hit(t,lanes[i],[45,loose?49:34,63][i],i===2?-1:1,{quote:true});
      log('drums',base+t,'develop the bass pickup',offer);
    }
  }else if(fill){
    hit(10,'T',bar===16?48:54,1);
    hit(11,'S',29,2);
    hit(13,'M',53,1);
    hit(14,'F',68,1);
    if(bar!==8)hit(15,'S',61,2);
  }
  const offbeats=loose?[57,45,56,66,59,46,54,65]:[46,66,48,74,51,68,45,75];
  for(let t=0;t<16;t+=2){
    if(fill&&t>=10||copied?.includes(t))continue;
    if(caught&&t===6){
      hit(t,'C1',59,0,{stop:base+9});
    }else if(!t&&[5,13,17,21,25].includes(bar)){
      hit(t,bar===17?'C0':'C1',bar===13?38:64,1);
    }else if(t===14&&!ride&&(turn||bar%4===3)){
      const openness=build?.35+(bar-13)*.17:turn?.76:.38;
      hit(t,'O',loose?55:61,1,{openness});
      hit(15,'P',42,2);
    }else{
      const lane=ride?(t===0&&turn?'B':'R'):'H';
      const intensity=build?.65+(bar-13)*.106:1;
      hit(t,lane,offbeats[t/2]*intensity+[1,-1,2,0][bar%4],t%4?1:3);
    }
  }
  if(!loose&&!ride&&!build)hit(3,'H',29,0,{optional:true});
  if(!offer&&!fill&&!ride&&bar%4===1)hit(11,'H',31,2,{optional:true});
  return out;
}

// Test the actual inter-stroke time after swing and placement. A
// scheduled catch reserves a hand, even though it produces no attack.
export function performKit(strokes,beat,hands=new Hands()){
  const out=[];
  const queue=[];
  for(const note of strokes){
    const e={...note};
    if(e.stop!=null){
      e.choke=beat(e.stop,0);
      queue.push({b:e.choke,catch:e.lane});
    }
    queue.push(e);
  }
  for(const e of queue.sort((a,b)=>a.b-b.b)){
    const at=e.b*60/bpm;
    if(e.catch){
      if(!hands.catch(e.catch,at))throw Error('No hand free to catch '+e.catch+' at '+at);
      continue;
    }
    const result=hands.play({...e,at});
    if(!result){
      if(e.optional)continue;
      throw Error('No limb free for '+e.lane+' at '+e.slot);
    }
    out.push({...e,...result});
  }
  return out;
}
