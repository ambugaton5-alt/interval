// A known clock is available to the scorer alone. The rehearsal receives
// pending flags, then timestamped notes, on a delayed worklet timeline.
import {pathToFileURL} from 'node:url';
import {Rehearsal} from '../recognition/session.mjs';
import {Ear} from '../recognition/ear.mjs';

export function stream(band,notes,{detect=0,schedule=0,until,block=.008}={}){
  const events=notes.flatMap(({t,d,...info},id)=>[
    {wall:t+detect,flag:true},
    {wall:t+detect+.068,flag:false,edge:{...info,t,id,k:'on'}},
    {wall:t+d+detect,edge:{id,k:'off',t:t+d}}
  ]).sort((a,b)=>a.wall-b.wall);
  const log=[];
  let i=0,pending=false;
  for(let tick=0;tick*block<=until;tick++){
    const t=tick*block,edges=[];
    while(i<events.length&&events[i].wall<=t){
      const e=events[i++];
      if(e.edge)edges.push(e.edge);
      if(e.flag!=null)pending=e.flag;
    }
    for(const a of band.advance(t,edges,pending,t+schedule+.025))
      log.push({...a,issued:t+schedule});
  }
  return log;
}
const ms=t=>Math.round(t*10000)/10;
const percentile=(arr,p)=>arr.slice().sort((a,b)=>a-b)[Math.ceil(p*arr.length)-1];

// Two different tempo curves. Twice as many attacks, half as many,
// staccato, a held note, a mid-phrase breath, then a quiet pickup.
function performance(direction){
  const bpm=b=>108+direction*Math.min(b,24)*.6;
  const grid=[.23];
  for(let b=0;b<40;b++)grid.push(grid[b]+60/bpm(b));
  const time=b=>grid[Math.floor(b)]+b%1*(grid[Math.ceil(b)]-grid[Math.floor(b)]);
  const notes=[];
  for(let b=0;b<=30;b+=b<8?1:b<16?.5:b<22?2:1){
    if(b===5||b===6)continue;
    const jitter=[0,.012,-.009,.005,-.014,.007,.001,-.003][notes.length%8];
    const t=time(b)+jitter,d=b===30?time(31.12)-t:b===18?.91:.12;
    notes.push({t,d,midi:50+notes.length%5,vel:b===7?.18:b>=8&&b<16?.82:.55});
  }
  return {notes,time};
}

export function trial(clock,detect=0,schedule=0,direction=1){
  const {notes,time}=performance(direction);
  const band=new Rehearsal([],{timing:'follow',bpm:108,clock});
  const end=time(32);
  const log=stream(band,notes,{detect,schedule,until:end+2.6});
  const replies=log.filter(a=>a.type==='reply');
  const final=replies.at(-1);
  // A false handoff starts a fresh phrase. Its beat numbers no longer
  // refer to the test grid, so score only the uninterrupted prefix.
  const firstStop=log.find((a,i)=>a.type==='stop'&&
    log.slice(0,i).findLast(e=>e.type==='reply').at<=a.issued-schedule)?.issued??Infinity;
  const beats=log.filter(a=>a.type==='groove'&&Number.isInteger(a.beat)&&a.beat<32&&a.issued<firstStop);
  const errors=beats.map(a=>Math.abs(a.at-time(a.beat)));
  const occupied=replies.filter(a=>{
    const stop=log.find(e=>e.type==='stop'&&e.issued>=a.issued);
    return a.at<notes.at(-1).t&&(!stop||stop.issued>a.at);
  });
  const drift=firstStop===Infinity&&band.conductor?ms(band.conductor.clock.at(32)-end):null;
  return {clock,direction,detect:ms(detect),schedule:ms(schedule),hits:beats.length,
    medianMs:ms(percentile(errors,.5)),p95Ms:ms(percentile(errors,.95)),
    driftMs:drift,entranceMs:final?ms(final.at-end):null,
    intrusions:occupied.length,missed:!final||final.at<notes.at(-1).t,
    late:log.filter(a=>a.type!=='stop'&&a.at<a.issued+.025-1e-7).length};
}

// Re-entry during an answer, including the 14 ms player gain ramp.
// This is modelled silence at the bus, before the physical output path.
export function interruption(detect,schedule){
  const band=new Rehearsal([],{timing:'follow',bpm:120});
  const notes=Array.from({length:8},(_,j)=>({t:j*.5,d:.15,midi:56+j,vel:.65}));
  const at=6.133;
  notes.push({t:at,d:.16,midi:55,vel:.18});
  const actions=stream(band,notes,{detect,schedule,until:at+.6});
  const stop=actions.find(a=>a.type==='stop');
  return stop?ms(stop.issued+.014-at):null;
}

// Count quiet *audio* contacts separately from the symbolic stream.
export function softReturns(softPicks=true){
  return [.08,.04,.02,.01].map(level=>{
    const ear=new Ear(48000,{softPicks});
    const x=new Float32Array(48000);
    for(let i=0;i<7200;i++)x[14400+i]=level*Math.sin(2*Math.PI*220*i/48000);
    let detected=null;
    for(let i=0;i<x.length;i+=128){
      ear.push(x.subarray(i,i+128));
      if(ear.pending&&detected==null)detected=ms(ear.frame/48000-.3);
    }
    return {level,detected};
  });
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  for(const direction of [1,-1]){
    const rows=[];
    for(const clock of ['steady','chase','follow'])for(const d of [0,.05])for(const s of [0,.08])
      rows.push({...trial(clock,d,s,direction),silenceMs:interruption(d,s)});
    console.table(rows);
  }
  console.table({original:softReturns(false).map(r=>r.detected),follow:softReturns().map(r=>r.detected)});
}
