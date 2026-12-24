// Dead Stop. Drop C, 4/4. The two-bar answer is the unit of repetition.
// The times are sixteenth notes. Length means all the way to silence.
import {rate} from '../pressure/common.mjs';

export const tempo=108,step=15/tempo,origin=.15;
export const at=(bar,i=0,ms=0)=>Math.round(rate*(origin+((bar-1)*16+i)*step+ms/1000));
export const frames=at(26,4);
export const out='dev/sound-lab/out/06/groove/';
export const sections=[['Guitars',1],['Band',3],['Repeat',7],['Lift',11],
  ['High answer',15],['Break',19],['Return',21],['Last hit',25]];
export const lift=b=>b>=11&&b<=18;
export const pocket=[0,0,2,1,0,1,-1,0,0,1,3,0,0,0,2,0];
const lean=[0,.8,-.7,-1.2];
export const push=(b,i)=>pocket[i]+lean[(b-1)%4];

// The low string speaks twice. The open accent ends before the snare.
// A reply falls from G to F or hangs on D flat before returning to C.
export function riff(b){
  if(b===25)return [[0,36,8.85,1,'chord']];
  if(b===20||b===10)return [[0,36,2.12,.99,'palm'],[3,36,1.50,.74,'palm'],[6,39,1.61,1,'chord']];
  if(lift(b)){
    const root=[44,46,36,36,44,46,39,41][b-11];
    const last=b===18;
    return [[0,root,2.65,1,'chord'],[3,root,1.64,.69,'palm'],
      [6,root,3.68,.95,'chord'],[10,root,1.21,.69,'palm'],
      [12,last?43:root,last?2.1:3.42,.93,'chord']];
  }
  const call=[[0,36,2.15,1,'palm'],[3,36,1.54,.65,'palm'],[6,39,1.62,.99,'chord'],
    [10,36,1.25,.71,'palm']];
  // On the last four passes the pick catches two extra upstrokes.
  // Keep the accented contacts and let the foot play through unchanged.
  if(b>=21){
    call[0][2]=1.62;
    call.splice(1,0,[2,36,.73,.43,'pickup']);
    call.splice(4,0,[9,36,.66,.36,'pickup']);
  }
  if(b%2)return [...call,[12,43,1.9,.98,'chord'],[14,41,1.79,.88,'chord']];
  if(b===24)return [...call,[12,37,1.03,1,'chord']];
  return [...call,[12,37,3.02,.98,'chord']];
}

export function strokes(){
  const notes=[];
  for(let b=1;b<=25;b++){
    for(const [i,n,d,v,art] of riff(b)){
      notes.push({bar:b,i,n,d,v,art,slot:(b-1)*16+i,ms:push(b,i)});
    }
  }
  return notes;
}

// Kicks keep the call underneath both the falling and the suspended reply.
// Play a plain backbeat in the higher section, half time everywhere else.
export function kitScore(){
  const kit=[];
  function hit(b,i,lane,v,limb,lag=0){
    const ms=push(b,i)+lag;
    kit.push({bar:b,i,slot:(b-1)*16+i,lane,v:v/100,limb,ms,frame:at(b,i,ms)});
  }
  for(let b=3;b<=25;b++){
    const high=lift(b);
    const crash=[3,11,15,21,25].includes(b);
    const fill=b===10||b===20, last=b===25;
    const strong=b%2?99:96;
    for(const [i,,,,art] of riff(b)){
      if(i!==14&&art!=='pickup')hit(b,i,'K',({0:strong,3:78,6:95,10:82,12:94})[i],'RF');
    }
    if(last){
      hit(b,0,'C1',97,'RH');hit(b,0,'F',88,'LH');break;
    }
    for(const i of high?[4,12]:[8])hit(b,i,'S',i===4?93:strong,'LH',high?5:7.5);
    for(let j=0;j<8;j++){
      const i=2*j;
      if(fill&&i>=10)break;
      const bell=high&&i%8===0;
      const edge=b===19||b===20;
      const ride=high||b>=7&&b<=10;
      const lane=crash&&!i?b===15?'C1':'C0':ride?bell?'B':'R':edge?'F':'H';
      if(edge&&j%2)continue;
      const strength=lane.startsWith('C')?92:edge?66:bell?65:
        [73,43,63,46,76,42,65,49][j]+(b%2?0:-2);
      hit(b,i,lane,strength,'RH',j%2?4:1.3);
    }
    if(b===10){
      hit(b,12,'T',82,'RH');hit(b,13,'S',65,'LH');hit(b,14,'F',86,'RH');hit(b,15,'S',87,'LH');
    }else if([6,14,22].includes(b)){
      hit(b,15,'S',28,'LH',-2);
    }
  }
  return kit.sort((a,b)=>a.frame-b.frame);
}
