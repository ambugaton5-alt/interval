import {Hands} from '../slipstream/hands.mjs';

export const bpm=101;
const ms=bpm/60000;

// Bass downbeat, reply pitch, piano voicing, pickup to
// the next bar. The A sharp in F sharp 7 resolves to B. A separate
// common D rings over G major 7 and G minor 6 in the neo-soul version.
const form=[
  [38,45,[54,61,64],31], // Dmaj9
  [30,37,[52,58,61],34], // F#7
  [35,42,[54,57,59,62],30], // Bm7
  [28,35,[50,56,59]], // E9
  [28,35,[50,55,59,66],32], // Em9
  [33,40,[49,55,59,66],37], // A13
  [38,45,[54,61,64],39], // Dmaj9
  [40,35,[50,55,59]], // Em7 A7
  [31,38,[54,59],33], // Gmaj7
  [31,38,[52,58],31], // Gm6
  [30,33,[50,57,62],34], // D/F#
  [35,42,[51,57,59]], // B7
  [28,35,[50,55,59,66],32], // Em9
  [33,40,[49,55,59]], // A13
  [38,45,[54,61,64]], // Dmaj9 A7
  [38,45,[50,54,57,61,64]] // Dmaj9
];
const answers={
  4:[66,68,71,66], 8:[69,67,64,61], 12:[71,69,66,63], 14:[66,71,69,67]
};
const arc=[-4,-3,-2,-4,0,2,3,1,-6,-4,-1,1,3,5,4,-2];

export function band(style,{change=e=>e,omit=()=>false}={}){
  if(!['neosoul','funk'].includes(style))throw RangeError('Unknown Crosswalk style');
  const funk=style==='funk',events=[],trace=[];
  for(const [i,[root,fifth,shell,pickup]] of form.entries()){
    const bar=i+1,start=1+4*i,weight=arc[i];
    const split=bar===8||bar===15,reply=answers[bar],stop=bar===16;
    const breath=bar===9||bar===10;
    const lag=funk?7:19;
    function add(t,note,source,choice){
      const e=change({bar,t,slot:i*16+t,...note});
      if(omit(e))return;
      e.b=start+t/4+e.lag*ms;
      if(source){
        if(e.b<=source.b)throw Error('Premature reply');
        trace.push({part:e.part,slot:e.slot,b:e.b,choice,from:[{
          part:source.part,b:source.b,slot:source.slot,midi:source.midi,lane:source.lane
        }]});
      }
      events.push(e);
      return e;
    }
    const hit=(t,lane,v,lag=0,extra,source,reason)=>add(t,{
      part:'drums',lane,vel:v/100,d:.12,lag,...extra
    },source,reason);
    const bass=(t,midi,d,v,touch,delay,source)=>add(t,{
      part:'bass',midi,d:d/4,vel:v/100,lag:delay??(funk?(t%2?4:2):(t%2?16:9)),
      ...(typeof touch==='number'?{position:{from:touch}}:{art:touch})
    },source,'answer the displaced kick');
    function keys(t,notes,d,v){
      notes.forEach((midi,j)=>add(t,{
        part:'piano',midi,d:d/4,vel:v/100*(j===notes.length-1?1:.84),
        lag:lag+(funk?2:6)*j
      }));
    }

    hit(0,'K',84+weight);
    if(stop){
      hit(0,'C0',funk?61:49,4);
      bass(0,root,13.6,76);
      keys(0,shell,14.2,48);
      continue;
    }

    // The backbeat stays in place. The lighter side of the hi-hat
    // subdivides the funk pattern, leaving holes for the snare ghost.
    const fill=bar===8||bar===15;
    for(let t=0;t<16;t++){
      const back=t===4||t===12;
      if(back)hit(t,!funk&&(i<4||breath)?'X':'S',(funk?77:73)+weight+(t===12?2:0),lag);
      if(fill&&t>=14){
        hit(t,t===14?'M':'F',t===14?47:60,4);
      }else if(t===0&&(bar===5||bar===13)){
        hit(t,'C0',funk?57:48,3);
      }else if(funk&&[5,11].includes(t)){
        if(!reply||t===5)hit(t,'S',t===5?18:25,7);
      }else if(t%2===0){
        if(t===14&&[2,6,12,14].includes(bar))hit(t,'O',49,1,{openness:funk?.52:.28});
        else hit(t,breath&&!funk?'R':'H',(t%4?43:back?50:62)+weight,t%4?-2:2);
      }else if(funk&&!breath&&[1,7,9,15].includes(t)){
        hit(t,'H',t===7?38:28,3);
      }
    }

    // Leave room for the borrowed minor chord and let the bassist
    // lead into the inversion with G falling to F sharp.
    if(breath){
      bass(0,root,funk?3.1:6.45,74+weight);
      hit(7,'K',65,-1);
      bass(7,fifth,funk?1.36:3.8,65+weight);
      bass(12,bar===9?35:34,funk?1.24:1.68,62+weight);
    }else{
      bass(0,root,funk?1.63:5.18,(funk?81:74)+weight);
      if(funk)bass(2,root>=38?33:root,.6,38,'ghost');
      const skip=funk?3:6;
      const cue=bass(skip,fifth,funk?1.36:1.85,65+weight,funk?'short':undefined);
      // A bass fifth suggests a kick three sixteenths later. The split
      // chords reserve the foot for the change to A7 on beat three.
      const foot=cue&&!split?hit(skip+3,'K',35+cue.vel*54,
        (cue.lag-(funk?4:9))*.56+(funk?-3:7),{},cue,'echo the bass syncopation'):null;
      if(funk)bass(6,root+12,1.41,70+weight,[1,5,13].includes(bar)?root+10:'short');
      if(split){
        hit(8,'K',80+weight);
        bass(8,33,funk?2.52:4.81,73+weight);
        if(bar===15){
          hit(11,'K',66,-1);
          if(funk)bass(11,40,1.32,60,'short');
        }
      }else if(funk){
        hit(9,'K',69+weight,-1);
        bass(9,root,1.52,70+weight);
      }else{
        const slide=[2,5,13].includes(bar);
        bass(9,slide?root+12:root,reply?4.32:2.46,69+weight,slide?root+10:undefined);
      }
      if(foot&&!reply){
        bass(funk?11:12,fifth,1.09,27+foot.vel*49,'short',
          (funk?5:11)+foot.lag*.48,foot);
      }
    }
    if(pickup){
      const approach=bass(14,pickup,1.61,56+weight);
      if(approach&&funk&&i%2===0)hit(15,'K',29+42*approach.vel,1,{},approach,'lead into the next one');
    }

    // A long inner voice descends B, B flat, A while D is held above.
    // The funk pianist instead clips each chord and answers on the snare.
    if(breath){
      keys(0,funk?[...shell,62]:shell,funk?2.42:14.78,47+weight*.5);
      if(!funk&&bar===9)keys(.1,[62],30.45,48);
    }else{
      const t=funk&&!split&&bar%2===0?4:0;
      keys(t,shell,funk?1.58:split||reply?6.9:10.7,46+weight*.55);
    }
    if(split)keys(8,[49,55],funk?1.65:6.4,43);
    if(reply){
      const rhythm=funk?[8,9,12,14]:[8,10,11,14];
      reply.forEach((note,j)=>{
        const t=rhythm[j],space=(rhythm[j+1]??16)-t;
        keys(t,[note],funk?Math.min(1.48,space-.2):space-.16,[54,46,51,45][j]+weight*.5);
      });
    }
  }
  events.sort((a,b)=>a.b-b.b);
  const hands=new Hands();
  for(const e of events)if(e.part==='drums'){
    const stroke=hands.play({lane:e.lane==='X'?'S':e.lane,at:e.b*60/bpm,vel:e.vel});
    if(!stroke)throw Error('Unplayable '+e.lane+' at '+e.slot);
    Object.assign(e,stroke);
  }
  return {events,trace};
}
