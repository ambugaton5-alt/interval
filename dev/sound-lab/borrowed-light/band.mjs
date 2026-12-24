import {Hands} from '../slipstream/hands.mjs';

export const bpm=86;
export const chart=[
  'Em9','A9','Em9','B7','Em9','A9','Cmaj7','B7',
  'G','D/F#','A9','Em','Cmaj7','Am7','B7','B7',
  'Em9','A9','Em9','B7','Cmaj7','Am7','B7','Em9'
];
const voicings={
  Em9:[50,55,59,66],A9:[49,55,59,64],B7:[51,57,59,66],
  Cmaj7:[52,55,59,64],G:[50,55,59,62],'D/F#':[50,57,62,64],
  Em:[52,55,59,64],Am7:[48,55,60,64]
};

// Dotted quarters. Each bar gets twelve subdivisions. Leave the
// opening pickup to the guitar. Fifth column gives touch or slide origin.
const line=[
  [[0,28,5.46,67],[6,35,4.68,59],[11,34,.77,49]],
  [[0,33,4.25,68],[5,33,.55,36,'ghost'],[6,40,3.81,62,38],[11,30,.7,51]],
  [[0,28,4.36,73],[6,40,2.87,67],[9,38,1.57,56],[11,36,.77,53]],
  [[0,35,5.28,72],[6,30,2.83,58],[9,35,1.47,64],[11,39,.76,58]],
  [[0,28,3.78,80],[6,40,2.67,73,38],[9,38,1.6,63],[11,34,.71,54]],
  [[0,33,2.57,74],[3,33,.64,45,'mute'],[5,40,.72,59],[6,43,2.68,70],[9,40,1.7,63],[11,37,.73,57]],
  [[0,36,4.33,75],[6,43,3.67,68],[11,36,.72,51,'short']],
  [[0,35,4.51,75],[5,30,.72,54],[6,35,2.57,69],[9,33,1.7,57],[11,30,.79,54]],
  [[0,31,5.69,70],[6,38,4.33,61],[11,31,.71,50]],
  [[0,30,5.42,68],[6,38,2.57,63],[9,33,1.48,55],[11,32,.7,49]],
  [[0,33,4.3,70],[6,40,4.28,62,38],[11,30,.72,53]],
  [[0,28,5.5,74],[6,35,2.69,63],[9,38,1.69,59],[11,37,.8,56]],
  [[0,36,3.88,74],[6,43,2.57,66],[9,40,1.46,61],[11,35,.76,56]],
  [[0,33,3.69,75],[5,33,.56,41,'ghost'],[6,40,2.74,67],[9,43,1.47,64],[11,36,.72,59]],
  [[0,35,4.34,79],[6,42,2.52,74],[9,45,1.68,68],[11,42,.71,61]],
  [[0,35,1.61,81],[2,42,.72,62],[3,45,1.53,69],[5,39,.73,65],[6,35,.94,82]],
  [[0,28,2.53,84],[3,28,.63,53,'mute'],[6,40,2.71,77,38],[9,38,1.53,68],[11,34,.73,62]],
  [[0,33,2.42,82],[3,33,.57,48,'ghost'],[5,40,.73,62],[6,43,2.64,73],[9,40,1.52,69],[11,30,.74,61]],
  [[0,28,3.67,83],[6,40,2.7,75],[9,38,1.58,68],[11,36,.72,59]],
  [[0,35,2.49,83],[3,35,.62,50,'mute'],[5,42,.75,61],[6,45,2.57,77,42],[9,42,1.64,63],[11,35,.77,56]],
  [[0,36,5.39,68],[6,43,4.21,58],[11,35,.66,45]],
  [[0,33,5.47,65],[6,40,2.89,59],[9,38,1.53,52],[11,36,.75,51]],
  [[0,35,2.43,72],[3,42,1.59,59],[5,39,.73,56],[6,35,1.02,78]],
  [[0,28,9.45,75]]
];
const energy=[-11,-10,-7,-5,0,-1,1,1,-6,-8,-6,-3,-3,0,3,5,7,6,8,5,-8,-10,-3,-6];
const ms=bpm/60000;
const accent=new Map([[3,35],[5,35],[7,40],[11,37],[13,40],[15,39],[17,35],[19,35]]);

export function band({omit=()=>false,change=e=>e}={}){
  const events=[],trace=[],hands=new Hands();
  for(const [i,key] of chart.entries()){
    const bar=i+1,weight=energy[i],ride=bar>=9&&bar<=12||bar>=17&&bar<=20;
    const stop=bar===16||bar===23;
    const pocket=bar<5?15:ride?10:12;
    const shell=voicings[key];
    const start=1+i*4;
    function play(t,n,from,choice){
      const e=change({...n,slot:12*i+t,bar,t});
      if(omit(e))return;
      e.b=start+t/3+e.lag*ms;
      if(from){
        if(!(from.b<e.b))throw Error('Unheard cue');
        trace.push({part:e.part,slot:e.slot,choice,b:e.b,
          from:[{part:from.part,slot:from.slot,b:from.b,midi:from.midi,lane:from.lane}]});
      }
      events.push(e);
      return e;
    }
    const hit=(t,lane,v,lag=0,extra,from,choice)=>play(t,
      {part:'drums',lane,vel:v/100,lag,d:.12,...extra},from,choice);
    const chord=(t,notes,length,v,from)=>notes.forEach((midi,j)=>play(t,{
      part:'piano',midi,d:length/3,lag:pocket+5*j,vel:v/100*(j===notes.length-1?1:.81)
    },j?null:from,'place the shell behind the returning kick'));

    // The bass answers the first skip in the shuffle. The drummer then
    // picks up the bass accent a pulse later. Leave straight time alone.
    const root=hit(0,'K',83+weight);
    if(bar===24){
      hit(0,'C0',47,4);
      chord(0,shell,10.3,43);
    }else{
      const limit=stop?6:12;
      hit(6,'K',78+weight,stop?0:-1);
      for(let t=0;t<limit;t++){
        const back=t===3||t===9;
        if(back)hit(t,bar<=3||bar===21||bar===22?'X':'S',
          70+weight+(t===9?4:0),pocket+(t===9?-2:1));
        if(t===7&&[2,6,10,14,18].includes(bar))hit(t,'S',22,4);
        if(t===4&&[5,13,19].includes(bar))hit(t,'S',19,3);
        const fill=[4,8,12,15,20].includes(bar);
        if(fill&&t>=9){
          if(t>9)hit(t,t===10?(bar===4?'S':'M'):'F',t===10?44:58,2);
          continue;
        }
        if(!t&&[5,13,17].includes(bar))hit(t,'C0',60+weight,3);
        else if(t===11&&[3,6,14,22].includes(bar))hit(t,'O',54,1,{openness:.47});
        else if(t%3!==1||bar>=13&&bar<=20&&t===1){
          const lane=ride?(t===0&&bar%2?'B':'R'):'H';
          hit(t,lane,(t%3===1?25:t%3?43:back?51:t===6?61:64)+weight, t%3?-2:4);
        }
        if(ride&&back)hit(t,'P',49,1);
      }
      if(stop){
        hit(6,'C1',62,1,{choke:start+2.38});
        chord(0,shell,2.12,44);
        chord(6,shell,1.06,52);
      }
    }

    const invitation=accent.has(bar)&&hit(2,'K',62+weight,-3);
    for(const [t,midi,d,v,touch] of line[i]){
      if(t===0&&!root)continue;
      play(t,{part:'bass',midi,d:d/3,vel:v/100,lag:t%3?3:6,
        ...(typeof touch==='number'?{position:{from:touch}}:{art:touch})});
    }
    let echo;
    if(invitation){
      const skip=play(5,{part:'bass',midi:accent.get(bar),vel:(62+weight)/100,d:.24,
        lag:5+invitation.lag*.5},invitation,'answer the foot with the fifth or third');
      if(skip)echo=hit(8,'K',64+weight,skip.lag*.5,{},skip,'carry the bass accent');
    }
    if(stop||bar===24||bar===1)continue;
    if(bar===4||bar===8){
      chord(0,[51,57],6.74,39);
      const top=bar===4?[66,69,66,64,63]:[63,66,69,66,62];
      [3,5,6,8,9].forEach((t,j)=>chord(t,[top[j]],[1.91,.91,1.91,.94,2.2][j],48+[2,-4,4,-3,1][j]));
    }else if(bar>=9&&bar<=12||bar===21||bar===22){
      chord(0,shell,9.2,40+weight*.33);
    }else{
      chord(bar===2?3:2,shell,bar<5?5.34:2.28,43+weight*.5);
      if(echo)chord(9,shell.slice(1),1.66,41+weight*.5,echo);
      else if(bar%2===0&&bar>4)chord(8,shell.slice(0,3),2.7,42+weight*.5);
    }
  }

  const ordered=events.sort((a,b)=>a.b-b.b);
  for(const e of ordered.filter(e=>e.part==='drums')){
    const stroke=hands.play({lane:e.lane==='X'?'S':e.lane,at:e.b*60/bpm,vel:e.vel});
    if(!stroke)throw Error('Unplayable drum '+e.lane+' in bar '+e.bar);
    Object.assign(e,stroke);
    if(e.choke&&!hands.catch(e.lane,e.choke*60/bpm))throw Error('Missed choke');
  }
  return {events:ordered,trace};
}
