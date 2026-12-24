import {kickPattern} from '../personality/band.mjs';

// One clock in sixteenths. Swing only the inside of each eighth.
// Backbeats keep the same phase through changes of lead and fills.
export function pocket(id){
  if(!['low','high'].includes(id))throw RangeError('Unknown pocket');
  const loose=id==='low',bpm=loose?102:112;
  const ms=bpm/60000;
  const at=(slot,delay=0)=>slot/4+ms*(delay+(slot%2?(loose?18:4):0));
  return {at,ms,bpm,loose};
}

// The same chart supports two different bass lines. Leave room after
// the octave. A moving third or seventh draws the ear to the next root.
export const chart=[
  'Dm','Dm','Dm','G','Gm','A','Dm','G',
  'Gm','A','Bb','Am','Gm','F','Em','A',
  'Dm','G','Gm','A','Dm','G','Gm/A','Dm'
];
const bassNotes={
  Dm:[38,45,48,41],G:[31,38,41,35],Gm:[31,38,41,34],A:[33,40,43,37],
  Bb:[34,41,45,38],Am:[33,40,43,36],F:[29,36,40,33],Em:[28,34,38,31],
  'Gm/A':[31,38,41,34]
};
export function bassLine(id){
  const {loose}=pocket(id),out=[];
  for(const [i,chord] of chart.entries()){
    const bar=i+1,turn=bar%2===0;
    const [root,fifth,seventh,third]=bassNotes[chord],octave=root+12;
    const next=bassNotes[chart[i+1]??'Dm'][0];
    const push=turn&&[2,6,10,16,20].includes(bar);
    const add=(t,midi,d,v,art)=>out.push({part:'bass',slot:i*16+t,midi,d,vel:v/100,
      lag:(loose?5:2)+(t===6?-3:t===14?-5:0)+[0,-1,1,0][i%4],...(art?{art}:{})});
    if(bar===24){
      add(0,38,3.1,78);add(3,45,1.55,56);add(6,38,8.1,82);continue;
    }
    if(bar===23){
      add(0,31,3.2,76);add(3,38,1.35,51);add(6,43,1.42,65);
      add(8,33,3.4,78);add(11,40,1.3,51);add(14,37,1.58,63);continue;
    }
    // Let an anticipated root cross beat one without re-plucking it.
    const held=out.at(-1);
    if(!held||held.slot+held.d<=i*16)add(0,root,loose?(turn?4.6:2.6):1.78,loose?76:81);
    if(loose&&!turn)add(3,fifth,1.68,52);
    if(!loose){
      add(2,turn?fifth:octave,turn?1.43:1.74,turn?51:61);
      if(!turn)add(4,33,.75,38,'ghost');
    }
    add(6,turn?fifth:octave,loose?1.64:1.72,turn?64:69);
    add(8,root,loose?(turn?2.79:2.38):1.8,turn?72:78);
    if(push){
      add(11,bar===2?41:third,1.53,61);
      add(14,next,3.55,73);
    }else if(turn){
      add(loose?11:10,octave,loose?1.75:1.46,56);
      add(14,next===root?fifth:next+(next>root?-1:1),1.65,60);
    }else{
      if(!loose)add(10,fifth,1.32,48);
      add(loose?11:12,seventh,loose?2.55:1.42,66);
      if(!loose||[5,9,15,19].includes(bar))add(14,third,1.45,53);
    }
  }
  return out;
}

export function drums(id,bass,trace){
  const {loose}=pocket(id),out=[];
  for(let i=0;i<chart.length;i++){
    const bar=i+1,base=16*i;
    const turn=bar%2===0,foot=kickPattern(loose,bar);
    const fill=[10,16,20].includes(bar);
    const atEnd=bar===24;
    const lift=bar>=17&&bar<=22;
    const kick=new Set(atEnd?[0,3,6]:foot);
    // Listen across the bar line. After the bassist anticipates a
    // resolution, reinforce the next answer instead of adding a fill.
    const pickup=bass.find(n=>n.slot===base-2&&n.d>2&&n.vel>.6);
    if(pickup){
      trace.push({part:'drums',slot:base+14,from:pickup.slot,choice:'return the pickup'});
      kick.add(14);
    }
    const stroke=(t,lane,v,lag=0)=>out.push({part:'drums',lane,slot:base+t,d:.48,vel:v/100,lag});
    for(const t of kick){
      const v=t===0?89:t===8?84:t===6?78:t===14?74:t===3||t===11?61:77;
      stroke(t,'K',v+([2,-1,0,1][i%4])+(lift?2:0),t===0?0:t===6?-1:1);
    }
    const back=(loose?11:5)+[1,-1,0,2][i%4];
    stroke(4,'S',loose?75:80,back);
    if(!atEnd)stroke(12,'S',(loose?80:84)+(lift?3:0),back+1);
    else {stroke(6,'C1',68);continue;}
    if(!fill&&bar%4===3)stroke(7,'S',22,2);
    if(!fill&&bar%4===2)stroke(9,'S',18,4);
    if(!fill&&turn&&!loose)stroke(15,'S',23,2);
    const hats=loose?[63,48,56,67,60,46,55,69]:[49,72,46,73,51,69,45,76];
    hats.forEach((v,j)=>{
      const t=2*j;
      if(fill&&t>=12)return;
      const open=t===14&&turn&&(bar%4===2||!loose);
      const crash=!t&&[3,11,17,21].includes(bar);
      const lane=crash?'C1':open?'O':lift&&loose?(j===0?'B':'R'):'H';
      stroke(t,lane,crash?61:open?56:v+[1,0,-2,2][i%4],j%2?1:3);
    });
    if(!loose)for(const t of [3,11])stroke(t,'H',29,1);
    if(loose&&!lift&&bar%4===1)stroke(11,'H',32,2);
    if(fill){
      // The left hand keeps four. The right hand moves to the toms.
      stroke(12,bar===20?'R':'T',52,1);
      if(bar!==20)stroke(13,'S',29,0);
      stroke(14,bar===20?'O':'F',65,1);
      if(bar===16)stroke(15,'S',61,0);
    }
    if(lift&&loose)for(const t of [4,12])stroke(t,'P',54,1);
    // Choke before the next crash or ride so an open hat can't hang
    // through beat one while the hand is on another cymbal.
    if(turn&&([3,11,17,21].includes(bar+1)||loose&&bar===18))stroke(15,'P',49,2);
  }
  return out;
}
