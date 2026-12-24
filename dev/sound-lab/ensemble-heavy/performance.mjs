import {at,kitScore,lift} from '../groove/score.mjs';
import assert from 'node:assert/strict';

// Preserve the written accents. Let the right foot rest on some answers.
// Put stick preparation, the change of cymbal and the pickups in the score.
export function plan(study=null){
  const from=study?at(3)-7200:0;
  const hits=[],limb=lane=>({K:'RF',S:'LH',P:'LF'})[lane]??'RH';
  function put(b,i,l,v,lag=0,hand=limb(l)){
    hits.push({bar:b,i,lane:l,limb:hand,v,frame:at(b,i,lag)-from});
  }
  for(const e of study??kitScore()){
    const {bar:b,i,lane:l}=e;
    if(l==='K'){
      if(!study&&((i===3&&[6,12,16,19,24].includes(b))||(i===10&&[4,8,14,18,22].includes(b))))continue;
      if(study&&i===4&&b===8)continue;
      let v=e.v;
      if(i===3||i===10)v*=b%2?.91:.85;
      if(!study&&lift(b)&&i===12)v*=.88;
      put(b,i,'K',v,0);
      continue;
    }
    if(l==='S'){
      if(!study&&[6,14,22].includes(b)&&i===15)continue;
      put(b,i,l,e.v,i===8?7:4);
      continue;
    }
    if(l==='T'||l==='M'||l==='F'){
      put(b,i,l,e.v,1,e.limb??(b===15?'LH':'RH'));
      continue;
    }
    if(!study){
      if(i===14&&[4,6,22].includes(b)){
        put(b,i,'O',b===6?.76:.62,2);
        put(b,15.75,'P',.58,0);
        continue;
      }
      if(i===0&&[7,17,23].includes(b)){put(b,i,'C1',.87);continue}
      if([9,13,17].includes(b)&&i===8){put(b,i,'C0',.76,2);continue}
      if(b===20&&i>=8)continue;
      if([18,24].includes(b)&&i>=12)continue;
    }else{
      if(b>=11&&b<15&&i===4){put(b,i,'R',.44,4);continue}
      if(b>=11&&b<15&&i===12){put(b,i,'B',.58);continue}
      if(b===4&&i===14){put(b,i,'O',.67);put(b,15.83,'P',.5);continue}
    }
    put(b,i,l,e.v,i%4===2?3.4:1.1);
  }
  if(!study){
    for(const b of [4,6,8,16,22])put(b,15,'S',b===8?.42:.34,2);
    for(const b of [3,7,9,21,23])put(b,5,'S',.29,2.2);
    for(const b of [5,9,21])put(b,14,'K',.73,1.2);
    for(const b of [11,13,15,17])put(b,7,'S',.33,2);
    for(const b of [18,24]){
      put(b,12,'M',.86,1);put(b,14,'F',.91,0);put(b,15,'S',.69,-1);
    }
    // The second stop breaks the cycle. Bass, two hands on the kit, silence.
    put(20,10,'M',.71);put(20,11,'T',.78,1,'LH');
    put(20,12,'F',.95);
  }else{
    for(const b of [3,5,7,9,11,13])put(b,15,'S',.32,1);
    for(const b of [4,8,12])put(b,7,'S',.35,1);
    for(const b of [7,9])put(b,10,'K',.74);
  }
  const occupied=new Set();
  for(const h of hits){
    const k=[h.bar,h.i,h.limb].join('/');
    assert.ok(!occupied.has(k),k);
    occupied.add(k);
  }
  // One common movement per bar underneath tip/shoulder, lead and follow.
  const tilt=[.1,-.8,.5,-.2,-1.1,.6,.3,1.2];
  const accent=[.018,-.042,.003,.025,-.018,.008,-.022];
  const step=[-.85,.32,.18,1.35,-.27,-.15,-1.02,.4,1.05,-.16,.58];
  const counts={};
  for(const h of hits.sort((a,b)=>a.frame-b.frame)){
    const j=counts[h.limb]??0;
    counts[h.limb]=j+1;
    const small=h.v<.59;
    const push=tilt[(h.bar+3)%8]+step[(j+2*h.bar)%11]*(small?2.35:h.i?1.55:.68);
    h.frame+=Math.round(push*48);
    h.v=Math.min(1,h.v*(1+accent[(j+Math.floor(h.i))%7]*(small?2:1)));
  }
  return hits.sort((a,b)=>a.frame-b.frame);
}

