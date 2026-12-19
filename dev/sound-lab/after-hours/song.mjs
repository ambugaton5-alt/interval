import {bpm,chart,shell,section} from './section.mjs';

// The intro belongs to the rhythm section. Keep the guitar pickups
// across the stops clear of the second half of the bass answers.
function melody(soft){
  const out=[];
  function phrase(bar,notes){
    for(const [t,midi,len,v,touch] of notes){
      const art=touch==='h'||soft&&touch==='l'?'join':soft&&v<60?'finger':undefined;
      out.push({part:'guitar',slot:16*(bar-1)+t,midi,length:len,vel:v/100,art,
        ...(touch==='x'&&!soft?{palm:true}:{}),...(typeof touch==='number'?{bendIndex:touch}:{})});
    }
  }
  const pickup=bar=>phrase(bar,[[12,64,1.41,51],[14,68,1,56],[15,69,3.15,64,'h']]);
  for(const bar of [4,8,16,20])pickup(bar);
  for(const bar of [5,9,17,21]){
    const energy=bar===17?6:0;
    phrase(bar,[[3,72,2.45,63+energy],[6,71,2,56,'l'],[8,69,3.24,62+energy],[12,67,1.36,51],[14,64,4.55,61]]);
    if(bar===5||bar===21)
      phrase(bar+1,[[3,62,2,52],[5,64,3.31,60,'h'],[10,66,3.21,56],[14,69,1.74,66]]);
    else phrase(bar+1,[[3,66,2.53,54],[6,69,3.21,62],[10,72,1.53,55],[12,74,3.73,63,'l']]);
  }
  phrase(7,[[0,72,3.35,58],[4,69,2,54],[6,65,4.16,62],[11,64,2.27,57],[14,62,1.64,49,'l']]);
  phrase(8,[[0,59,2.56,50],[3,62,2.57,57],[6,64,1.68,58,'l'],[8,68,1.74,64]]);
  phrase(11,[[0,76,5.5,69],[6,72,2.21,60],[9,69,2.76,54],[12,65,1.6,59],[14,64,1.73,54,'h']]);
  phrase(12,[[0,62,2.58,54],[3,59,2.32,51],[6,56,2,53],[8,57,6.62,58,'h']]);
  // Keep the two passes on different bass strings exposed.
  phrase(15,[[0,57,1.35,39,'x'],[3,60,1.73,43],[6,62,2.6,48,'h'],[11,65,2.3,51],[14,64,1.63,49,'l']]);
  phrase(16,[[0,62,2.77,55],[4,59,1.64,47],[6,56,1.52,55],[8,52,1.55,57]]);
  phrase(19,soft?[[0,76,4.77,66],[6,72,1.61,57],[8,69,3.81,65],[12,67,2.21,57,'l']]:
    [[0,74,6.46,68,575],[8,72,2.05,64],[11,69,1.52,55],[14,67,1.74,57,'h']]);
  phrase(20,[[0,68,3.37,61],[4,71,1.51,54],[6,74,2,63],[8,71,2.49,56,'l']]);
  phrase(23,[[0,68,2.78,59],[3,71,2.6,57],[6,74,2,64],[8,76,3.51,69,'l'],[12,74,1.75,60],[14,71,1.64,56]]);
  phrase(24,[[0,69,3.53,63],[4,68,1.7,53],[6,69,9.27,65,'h']]);
  return out;
}

function keys(member,rhythm,trace){
  const open=member.risk==='suspension',out=[];
  for(const [i,key] of chart.entries()){
    const bar=i+1,base=i*16,notes=shell[key];
    function chord(t,tones,len,v){
      tones.forEach((midi,j)=>out.push({part:'piano',slot:base+t,midi,length:len,
        vel:v*(j===tones.length-1?1:.8)/100,roll:member.roll*j*.68}));
    }
    if(bar===1||bar===2)continue;
    if(bar===13||bar===14){
      // One chord over both statements. Keep the bass player's
      // change of string audible beneath the decay.
      if(bar===13)chord(0,[55,60,64,69],30.1,37);
      continue;
    }
    if(bar===24){
      chord(0,[52,57,61,64],2.77,48);chord(6,[54,59,61,64],8.91,53);continue;
    }
    if(bar===8||bar===16){
      chord(0,notes.slice(0,3),3.67,43);chord(8,notes,1.44,52);continue;
    }
    if(bar===15)continue;
    const v=bar>=17&&bar<=20?47:42;
    chord(2,notes,open?(bar===7?3.48:4.74):1.43,v);
    if(!open&&bar%2===0)chord(7,notes.slice(1),1.29,v-7);
    const old=rhythm.find(e=>e.slot>=base-4&&e.slot<base&&e.reply);
    if(old){
      chord(10,notes.slice(0,3),open?4.26:1.74,v+4);
      trace.push({part:'piano',slot:base+10,choice:'answer the returning kick',from:[{part:'drums',slot:old.slot,b:old.b,lane:'K'}]});
    }else if(bar%2===0)chord(10,bar===12?[55,60,64]:notes.slice(0,3),open?2.75:1.37,v-3);
    if(bar===3||bar===4){
      const line=bar===3?[69,72,71]:[68,66,64];
      [6,9,12].forEach((t,j)=>chord(t,[line[j]],j===2?2.88:2.22,50-j*3));
    }
  }
  return out;
}

export function song(id,options){
  const {events,trace,band,at}=section(id,options);
  const upper=[...melody(band.guitar.touch==='finger'),...keys(band.piano,events,trace)];
  const last=new Map();
  for(const e of upper.sort((a,b)=>a.slot-b.slot)){
    const g=e.part==='guitar';
    const lag=g?(band.guitar.touch==='finger'?11:4):band.piano.lag*.57+e.roll;
    e.b=at(e.slot,lag);e.d=e.length/4;
    const k=g?'guitar':'key'+e.midi,prev=last.get(k);
    if(prev)prev.d=e.art==='join'?e.b-prev.b:Math.min(prev.d,e.b-prev.b-.028);
    last.set(k,e);
    events.push(e);
  }
  events.sort((a,b)=>a.b-b.b);
  const piece={id:'after-hours',title:'After Hours - '+band.name,bpm,bars:chart.length,meter:4,
    expressive:true,events,pedals:[{b:92+1.6,d:2.26}]};
  return {piece,trace:trace.sort((a,b)=>a.slot-b.slot)};
}
