import {mkdirSync} from 'node:fs';
import {barTime,solo} from './song.mjs';
import {out,session,printLocal} from './studio.mjs';

// Re-articulate the fretting hand's targets at their original landing
// times. The end of the entire gesture and the following pick stay put.
export function separate(e){
  if(!e.move.length)return [e];
  const start=[e.at,...e.move.map(m=>m.end-(m.kind==='slide'?.009:.004))];
  return start.map((at,i)=>{
    const prev=e.move[i-1];
    const {shake,...base}=e;
    const copy={...base,at,off:start[i+1]??e.off,move:[],
      f:prev?.to??e.f,v:prev?.v??e.v,up:i%2?!e.up:e.up};
    if(shake&&i===e.move.length)copy.shake={...shake,after:shake.after-(at-e.at)};
    return copy;
  });
}

export function study(){
  const {events,free}=solo();
  const move=(e,dt)=>({...e,at:e.at+dt,off:e.off+dt,
    move:e.move.map(m=>({...m,at:m.at+dt,end:m.end+dt}))});
  const call=events.filter(e=>e.at<barTime(3));
  const ring=free.filter(e=>e.at<barTime(3));
  const unison=events.filter(e=>e.label==='7.0');
  const duo=offset=>unison.map(e=>move(e,offset-barTime(7)));
  const top=events.filter(e=>e.at>barTime(16)+1.75&&e.at<barTime(20))
    .map(e=>move(e,23-barTime(17)));
  return {
    events:[...call.flatMap(separate),...call.map(e=>move(e,7)),
      ...duo(14).filter(e=>e.bendIndex),...duo(18),...top],
    free:[...ring,...ring.map(e=>({...e,at:e.at+7,off:e.off+7})),
      {s:3,at:14,off:16.72},{s:3,at:18,off:20.72}],
    seconds:33.5
  };
}
if(import.meta.main){
  mkdirSync(out,{recursive:true});
  await printLocal('hands',await session(study()));
}
