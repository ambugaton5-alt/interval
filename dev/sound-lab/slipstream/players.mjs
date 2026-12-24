import {lineup} from '../personality/band.mjs';
import {bpm,bassBar,chord,form,melody} from './chart.mjs';
import {performKit,strokes} from './drummer.mjs';
import {Hands} from './hands.mjs';

// Read the sounding toms and snare. No flag from the bassist or the
// drummer can trigger this response. A regular fill starts too late.
function drumLine(past,base){
  const hits=past.filter(e=>e.part==='drums'&&e.slot>=base-8);
  const first=hits.find(e=>e.slot===base-8&&e.lane==='T');
  const middle=hits.find(e=>[base-6,base-5].includes(e.slot)&&['S','M'].includes(e.lane)&&e.vel>.26);
  const last=hits.find(e=>e.slot===base-2&&e.lane==='F'&&e.vel>.48);
  if(first&&middle&&last)return [first,middle,last];
}

// Transform a rhythm over the current changes. The first three attacks
// inherit the displaced middle accent. Alma reaches up to a ninth.
// Sol walks down to the third and changes register in the second half.
function answer(call,start,open){
  const gap=call[1].slot-call[0].slot;
  const rhythm=[0,gap,6,9,12,16,20,22];
  const pitch=open?[0,1,2,3,4,3,1,0]:[3,2,1,0,2,3,2,1];
  const length=open?[gap-.28,5.62-gap,2.65,2.74,3.53,3.23,1.76,4.1]:
    [1.43,1.62,2.37,1.52,2.81,1.6,1.36,2.87];
  return rhythm.map((t,i)=>{
    const slot=start+t;
    return {slot,midi:chord(slot).upper[pitch[i]],length:length[i],
      vel:[.51,.45,.58,.48,.62,.51,.45,.5][i],part:'piano',solo:true};
  });
}

function pianist(player,past,base,active,log){
  const t=base%16,bar=Math.floor(base/16)+1;
  const open=player.risk==='suspension';
  const lead=past.findLast(e=>e.part==='guitar');
  const out=[];
  if(t===2){
    const call=drumLine(past,base-t);
    if(call){
      if(lead&&lead.slot+lead.length>base-2){
        log('piano',base,'leave the guitar in front',[...call,lead]);
      }else{
        active.start=base;
        active.notes=answer(call,base,open);
        log('piano',base,open?'lift the tom figure':'turn the tom figure down',call);
      }
    }
  }
  if(active.notes&&lead&&lead.slot>=active.start){
    log('piano',base,'yield on the next subdivision',[lead]);
    const ringing=past.findLast(e=>e.solo&&e.slot>=active.start);
    if(ringing)ringing.d=Math.min(ringing.d,(base+.18)/4-ringing.b);
    active.notes=null;
  }
  if(active.notes){
    if(active.notes[0].slot===base)out.push(active.notes.shift());
    if(!active.notes.length)active.notes=null;
  }
  // A small supporting left hand, even when the right hand declines.
  if(bar===1||bar===2&&t<10)return out;
  const {name,shell}=chord(base);
  function comp(v,d,tones=shell){
    const notes=active.notes||out.some(e=>e.solo)?tones.slice(0,2):tones;
    notes.forEach((midi,j)=>out.push({slot:base,part:'piano',midi,
      vel:v*(j===notes.length-1?1:.77),length:d,roll:j*player.roll*.7}));
  }
  if(bar===form.length){
    if(!t)comp(.46,2.6);
    if(t===6)comp(.57,8.82,[52,56,61,64,71]);
  }else if(open){
    if(t===2)comp(.41,bar===27?3.35:bar%2?5.83:3.67);
    if(t===10)comp(.38,name==='B'?1.68:bar%2?2.57:4.87,shell.slice(0,3));
  }else{
    if(t===2||t===10){
      const altered=name==='B'&&t===10;
      comp(t===2?.45:.49,altered?1.65:1.69,altered?[55,57,63]:shell.slice(0,3));
    }
    if(t===7&&bar%2===1&&!active.notes)comp(.35,1.2,shell.slice(1));
  }
  return out;
}

function timing(players){
  const ms=bpm/60000;
  const beat=(slot,lag)=>slot/4+ms*(lag+(slot%2?(players.drums.hand==='R'?16:3):0));
  const put=e=>{
    const bar=Math.floor(e.slot/16);
    const p=players[e.part];
    let lag=e.lag??0;
    if(e.part==='guitar')lag=(p.touch==='finger'?11:4)+(e.vel<.5?4:-1);
    if(e.part==='piano')lag=p.lag*.58+(e.roll??0);
    if(e.part==='bass')lag=p.lag+(e.slot%4?-2:0);
    const weight=[.95,1,.95,1, 1,.97,1.07,.96, .97,.98,1.05,.91,
      .82,.88,.94,1.03, 1.03,.97,.99,1.06, 1.08,1.02,1.06,.98, 1.02,1,.95,1.01][bar];
    const scale=e.part==='drums'?1:e.part==='bass'?.64+.36*weight:weight;
    return {...e,b:beat(e.slot,lag),d:e.length/4,vel:e.vel*scale};
  };
  return {put,beat};
}

// All voices in one subdivision use the same preceding history. Record
// trace links by actual onset so a removed, muted or late cue is visible.
export function arrange(id,{swap={},omit=()=>false}={}){
  const players=lineup(id,swap),{put,beat}=timing(players);
  const trace=[],events=[],active={},hands=new Hands();
  const log=(part,slot,choice,heard)=>trace.push({part,slot,choice,from:heard.map(e=>({
    part:e.part,slot:e.slot,b:e.b,midi:e.midi,lane:e.lane
  }))});
  const theme=melody(players.guitar);
  for(let i=0;i<form.length;i++){
    const start=i*16;
    const heard=events.filter(e=>e.slot>=start-16);
    const line=bassBar(i+1,players.bass,heard,log);
    const kit=performKit(strokes(i+1,players.drums,heard,log).filter(e=>!omit(e)).map(put),beat,hands);
    const plan=[...line,...theme.filter(e=>e.slot>=start&&e.slot<start+16)];
    for(let s=start;s<start+16;s++){
      const past=events.filter(e=>e.slot>=s-24);
      const keys=pianist(players.piano,past,s,active,log);
      events.push(...kit.filter(e=>e.slot===s));
      for(const e of [...plan.filter(n=>n.slot===s),...keys]){
        if(omit(e))continue;
        events.push(put(e));
      }
    }
  }
  const take=events.sort((a,b)=>a.b-b.b);
  const previous=new Map();
  for(const e of take){
    if(e.lane)continue;
    const voice=e.part==='piano'?'key'+e.midi:e.part;
    const p=previous.get(voice);
    if(e.art==='join'&&p&&Math.abs(p.b+p.d-e.b)<.15)p.d=e.b-p.b;
    else{
      if(e.art==='join')delete e.art;
      if(p)p.d=Math.min(p.d,e.b-p.b-.026);
    }
    previous.set(voice,e);
  }
  const pedals=[{b:beat(27*16+6,40),d:2.31}];
  const piece={title:'Slipstream - '+players.name,id:'slipstream',bpm,bars:form.length,meter:4,
    expressive:true,events:take,pedals};
  return {piece,trace:trace.sort((a,b)=>a.slot-b.slot)};
}
