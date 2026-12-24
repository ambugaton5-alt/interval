import {Hands} from '../slipstream/hands.mjs';
import {open} from '../connected/hand.mjs';

export const bpm=96;
const ms=bpm/60000;
const verse=['Amaj9','Dmaj9','Amaj9/C#','Bm7 E9','Amaj9','Dmaj9'];
export const chart=[
  ...verse,'F#m7','E9',
  'F#m7','C#m7','Dmaj9','A/C#','Bm7','C#m7','Dmaj9','E9',
  ...verse,'Bm7 E9','Amaj9'
];

// Keep the piano below the soloist. Hold E and C sharp as the bass
// changes from F sharp to C sharp and the A falls to G sharp.
const shells={
  Amaj9:[49,56,59,64],'Amaj9/C#':[52,56,59,61],Dmaj9:[54,57,61,64],
  'F#m7':[52,57,61],'C#m7':[52,56,61],'A/C#':[52,57,61],
  Bm7:[50,57,59],E9:[50,56,59,66]
};
const energy=[-9,-8,-8,-5,-3,-2,-2,0,1,2,2,3,4,5,7,7,4,2,0,-1,-4,-5,-5,-6];

// Sixteenths, MIDI, length, touch and optional articulation or slide
// origin. The short, displaced second note is the bassist's invitation.
// On those bars leave a hole after beat three for the drummer's reply.
const lines=[
  [[8,33,4.9,68],[14,37,1.65,53]],
  [[0,38,2.54,72],[3,45,1.3,58],[8,38,2.4,67],[14,35,1.5,52]],
  [[0,37,6.7,69],[8,33,5.32,62]],
  [[0,35,4.1,71],[6,42,1.5,55],[8,28,4.5,68],[14,32,1.62,56]],
  [[0,33,2.42,75],[3,40,1.31,62],[8,45,2.49,71,43],[14,37,1.65,57]],
  [[0,38,2.51,76],[3,45,1.15,58],[8,38,2.47,70],[14,33,1.51,58]],
  [[0,30,4.55,78],[6,37,1.52,59],[8,42,3.62,70,40],[13,40,1.92,60]],
  [[0,28,4.86,76],[6,28,.69,39,'ghost'],[8,35,3.28,67],[14,29,1.54,54]],
  [[0,30,2.48,79],[3,37,1.43,64],[8,42,2.51,73,40],[14,35,1.52,61]],
  [[0,37,2.57,76],[3,44,1.41,61],[8,37,2.47,70],[14,37,1.51,55,'short']],
  [[0,38,5.16,78],[6,45,1.51,60],[8,38,3.1,71],[12,33,2.69,54]],
  [[0,37,5.56,78],[6,40,1.47,66],[8,33,2.57,75],[11,33,.69,42,'ghost'],[14,34,1.51,59]],
  [[0,35,2.51,80],[3,42,1.55,65],[8,47,2.32,75,45],[14,35,1.59,60]],
  [[0,37,2.56,82],[3,44,1.52,66],[8,37,2.5,74],[14,37,1.49,61,'short']],
  [[0,38,4.1,83],[6,45,1.54,66],[8,38,3.13,78],[12,40,1.61,67],[14,42,1.5,69]],
  [[0,40,2.4,82],[3,35,1.58,68],[6,32,1.47,68],[8,28,1.32,85]],
  [[0,33,2.53,79],[3,40,1.48,64],[8,45,2.47,73,43],[14,37,1.61,60]],
  [[0,38,2.52,77],[3,45,1.35,60],[8,38,2.47,72],[14,35,1.5,55]],
  [[0,37,5.3,75],[6,40,1.53,61],[8,33,3.88,69],[13,33,.76,39,'ghost']],
  [[0,35,4.6,75],[6,42,1.51,57],[8,28,4.64,71],[14,32,1.46,58]],
  [[0,33,2.45,74],[3,40,1.28,59],[8,45,2.45,68,43],[14,37,1.56,56]],
  [[0,38,2.42,74],[3,45,1.32,57],[8,38,2.41,68],[14,33,1.46,52]],
  [[0,35,4.69,72],[6,42,1.52,59],[8,28,3.21,70],[12,30,1.58,58],[14,32,1.6,60]],
  [[0,33,13.65,73]]
];

// The two turnaround slots have a written fallback for a trio rehearsal.
// With a guitar present, hear the end of the slur, wait for the clipped
// note and leave the upper part out if the guitarist keeps the floor.
export function answer(bar,guitar){
  const start=1+4*(bar-1),seconds=60/bpm;
  let rising=bar===4,t=2,strength=1,from;
  if(guitar){
    const heard=guitar.filter(e=>e.at>=(start-1.5)*seconds&&e.at<(start+.44)*seconds)
      .sort((a,b)=>a.at-b.at);
    if(heard.length<2)return [];
    const [prev,last]=heard.slice(-2);
    const pitch=e=>open[e.s]+(e.move?.at(-1)?.to??e.f);
    const lift=(last.off/seconds-start)*4;
    if(last.at<start*seconds||prev.off>last.at||lift>4)return [];
    rising=pitch(last)>pitch(prev);
    t=Math.max(t,lift+.54);
    strength=.62+.62*last.v;
    from={part:'guitar',b:last.off/seconds,midi:pitch(last),label:last.label,previous:pitch(prev)};
  }
  const notes=rising?[66,69,68,66,64]:[64,66,68,71,68];
  const slots=[t,Math.max(5,t+1.85),8,10,12];
  return notes.map((midi,j)=>({midi,t:slots[j],d:(slots[j+1]??15.26)-slots[j]-.11,
    v:[52,47,55,49,51][j]*strength,from}));
}

export function band({omit=()=>false,change=e=>e,guitar}={}){
  const events=[],trace=[];
  for(const [i,name] of chart.entries()){
    const bar=i+1,start=1+i*4,weight=energy[i];
    const bridge=bar>=9&&bar<=15;
    const pocket=bridge?11:15;
    const [first,last]=name.split(' ');
    function play(t,n,from,choice){
      const e=change({...n,slot:16*i+t,bar,t});
      if(omit(e))return;
      e.b=start+t/4+e.lag*ms;
      if(from){
        if(e.b<=from.b)throw Error('Unheard cue');
        trace.push({part:e.part,slot:e.slot,choice,b:e.b,
          from:[{part:from.part,slot:from.slot,b:from.b,midi:from.midi,lane:from.lane}]});
      }
      events.push(e);
      return e;
    }
    const hit=(t,lane,v,lag=0,extra,from,choice)=>play(t,
      {part:'drums',lane,vel:v/100,d:.12,lag,...extra},from,choice);
    const keys=(t,notes,d,v,from)=>notes.forEach((midi,j)=>play(t,{
      part:'piano',midi,d:d/4,vel:v/100*(j===notes.length-1?1:.82),
      lag:pocket+5*j+(from?from.lag*.4:0)
    },j?null:from,'echo the short bass reply'));

    if(bar!==1)hit(0,'K',84+weight);
    if(bar!==24)hit(8,'K',79+weight);
    if(bar===24){
      hit(0,'C0',47,4);
      keys(0,shells[first],14.24,45);
    }else{
      const barEnd=bar===16?8:16;
      for(let t=bar===1?8:0;t<barEnd;t+=2){
        const back=t===4||t===12;
        if(back){
          hit(t,bar<5||bar>=21?'X':'S',73+weight+(t===12?3:0),pocket-(t===12?2:0));
          if(bridge)hit(t,'P',45,3);
        }
        if(t===14&&[8,15,23].includes(bar)){
          hit(t,'M',48+weight,4);
          hit(15,'F',57+weight,8);
        }else if(t===0&&[5,9,17].includes(bar))hit(t,'C0',54+weight,3);
        else if(t===14&&[2,6,18,22].includes(bar))hit(t,'O',48,1,{openness:.38});
        else hit(t,bridge?'R':'H',(t%4?41:back?49:61)+weight,t%4?-2:3);
      }
      if(bar===16){
        hit(8,'C1',68,1,{choke:start+2.36});
        keys(0,shells[first],2.69,45);
        keys(8,shells[first],1.19,55);
      }
      if([7,11,12,15,16,19].includes(bar))hit(6,'K',61+weight,-2);
      if([6,10,14,18].includes(bar))hit(7,'S',21+weight,6);
    }

    let cue;
    for(const [t,midi,d,v,touch] of lines[i]){
      const n=play(t,{part:'bass',midi,d:d/4,vel:v/100,lag:t%2?10:t%4?4:6,
        ...(typeof touch==='number'?{position:{from:touch}}:{art:touch})});
      if(t===3&&bar!==16)cue=n;
    }
    // Repeat the distance from the downbeat. The foot pulls the second
    // skip a little earlier. The bassist answers after the next downbeat.
    let reply;
    if(cue){
      const kick=hit(6,'K',34+cue.vel*47,(cue.lag-10)*.52-2,{},cue,'repeat the displaced bass accent');
      if(kick)reply=play(11,{part:'bass',midi:cue.midi,art:'short',
        vel:.25+.45*kick.vel,d:.23,lag:11+kick.lag*.5},kick,'clip the fifth in reply');
    }

    if([1,3,16,24].includes(bar))continue;
    if(bar===4||bar===8){
      keys(0,shells[first].slice(0,2),7.61,40);
      keys(8,shells.E9.slice(0,2),6.89,42);
      for(const {t,midi,d,v,from} of answer(bar,guitar)){
        const e=play(t,{part:'piano',midi,d:d/4,vel:v/100,lag:pocket});
        if(e&&from)trace.push({part:e.part,slot:e.slot,b:e.b,choice:'answer the released guitar',from:[from]});
      }
    }else if(last){
      keys(0,shells[first],5.56,42);
      keys(8,shells[last],5.65,44);
    }else if(bridge){
      keys(0,shells[first].slice(0,3),i%2?7.2:10.9,42+weight*.4);
    }else{
      keys(2,shells[first],4.3,44+weight*.44);
      if(reply)keys(14,shells[first].slice(1),1.18,40+weight*.4,reply);
    }
  }
  events.sort((a,b)=>a.b-b.b);
  const hands=new Hands();
  for(const e of events)if(e.part==='drums'){
    const stroke=hands.play({lane:e.lane==='X'?'S':e.lane,at:e.b*60/bpm,vel:e.vel});
    if(!stroke)throw Error('Unplayable '+e.lane+' in bar '+e.bar);
    Object.assign(e,stroke);
    if(e.choke&&!hands.catch(e.lane,e.choke*60/bpm))throw Error('Missed catch');
  }
  return {events,trace};
}
