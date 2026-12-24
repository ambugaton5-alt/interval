import {melody} from './melody.mjs';
import {bass} from './bass.mjs';
import {piano} from './piano.mjs';
import {drummer} from './drummer.mjs';
import {lineup} from '../personality/band.mjs';

const bpm=94,ms=bpm/60000;
const byTime=(a,b)=>a.b-b.b;
const shape=[.82,.88,.97,1,1.08,.95,.87,.93,.97,1,1.03,1.05,.98,1.03,1.09,1.03,
  1.12,1.05,1,.99,.98,.92,.86,.88];
// Rates at the bar lines. An easy pickup, a small push through the
// climb, a broader second statement and a long release at the end.
const pulse=[88,91,93,94,95,94,92,93,94,94,95,96,95,96,97,94,93,96,95,95,94,93,92,86,79];

export function clock(id){
  const relaxed=id==='low';
  const points=pulse.map((p,i)=>bpm/(p+(relaxed?0:i===15||i===16?1:2)));
  const edges=[0];
  for(let i=0;i<24;i++)edges.push(edges[i]+2*(points[i]+points[i+1]));
  // Integrate the changing beat length before placing the subdivision.
  return beat=>{
    const i=Math.min(23,Math.max(0,Math.floor(beat/4)));
    const fraction=beat-Math.floor(beat);
    const lilt=(relaxed?.072:.014)*(1.3-.43*shape[i]);
    const x=beat-4*i+lilt*Math.sin(Math.PI*fraction)**2;
    return edges[i]+points[i]*x+(points[i+1]-points[i])*x*x/8;
  };
}

function damper(id,at){
  // Lift before a chord change. Keep the solo lightly pedalled and
  // let the final chord decay over the last guitar release.
  const catches=[[3.06,3.93],[8.07,9.86],[12.06,13.9],[18.04,19.84],
    [24.08,25.78],[28.1,29.88],[32.05,33.91],[39.05,39.89],[40.02,41.81],
    [48.05,49.9],[53.08,55.83],[64.05,66],[72.06,73.94],[84.05,85.87],
    [88.3,89.93],[92.03,95.99]];
  return catches.filter((_,i)=>id==='low'||i%2||i===4).map(([b,end])=>({b:at(b),d:at(end)-at(b)}));
}

// All players share one clock. The timing between a pluck and the kick
// depends on who is making the pickup. A join never gets a second onset.
function performance(id,notes,at,log){
  const warm=id==='low';
  const guitar=notes.filter(e=>e.part==='guitar');
  const keys=notes.filter(e=>e.part==='piano');
  const drums=notes.filter(e=>e.part==='drums');
  const events=notes.map(e=>{
    const i=Math.floor(e.b/4),t=Math.round(e.b*4)%16;
    let lag=e.ms??0;
    let weight=shape[i];
    if(e.part==='bass'){
      lag+=t%4===0?(warm?6:3)-(i%3)*2:-(warm?1:4)-(i%4)*1.4;
      weight=.58+.42*weight;
    }else if(e.part==='guitar'){
      const snare=drums.findLast(k=>k.lane==='S'&&k.vel>.4&&k.b<e.b&&e.b-k.b<.72);
      const piano=keys.findLast(n=>n.b<e.b&&e.b-n.b<1.4&&n.midi>=62&&n.b+n.d>e.b-.16);
      if(e.b>0)lag+=(warm?14:4)+(e.vel<.5?5:-4)-(i%4)*1.9;
      if(warm&&piano&&e.art!=='join'){
        weight*=.89;lag+=8;
        log.push({part:'guitar',b:e.b,choice:'ease in under a ringing key',from:piano.b});
      }else if(!warm&&snare&&e.vel>.57&&t%4&&e.art!=='join'){
        weight*=1.055;lag-=3;
        log.push({part:'guitar',b:e.b,choice:'push off the snare',from:snare.b});
      }
    }else if(e.part==='piano'){
      const last=guitar.findLast(n=>n.b<=e.b-.16&&n.b+n.d>e.b&&n.midi>=62);
      if(last&&e.midi>=60&&e.b<24||last&&e.b>=44)weight*=.89;
      if(e.b>=24&&e.b<44)weight*=1.045;
    }else weight=1;
    const b=at(e.b)+lag*ms;
    const d=e.part==='drums'?e.d:at(e.b+e.d)-at(e.b);
    return {...e,slot:Math.round(4*e.b),written:e.b,b,d,vel:Math.min(.93,weight*e.vel)};
  }).sort(byTime);
  const previous=new Map();
  for(const e of events){
    if(e.lane)continue;
    const key=e.part==='piano'?'key'+e.midi:e.part;
    const p=previous.get(key);
    if(p){
      if(e.art==='join')p.d=e.b-p.b;
      else p.d=Math.min(p.d,e.b-p.b-ms*(e.part==='guitar'?22:14));
    }
    previous.set(key,e);
  }
  return events;
}

export function arrange(id,{omit=()=>false}={}){
  const trace=[];
  const players=lineup(id);
  const at=clock(id);
  const keep=notes=>notes.filter(e=>!omit(e));
  const upper=keep([...melody(id),...piano(id)]).sort(byTime);
  const line=keep(bass(id,upper,trace));
  const kit=keep(drummer(id,[...upper,...line],trace));
  const events=performance(id,[...upper,...line,...kit],at,trace);
  const piece={id:'phrasing',title:'Common Ground - '+players.name,bpm,bars:24,meter:at(96)/24,
    expressive:true,pedals:damper(id,at),events};
  return {piece,trace:trace.sort(byTime)};
}
