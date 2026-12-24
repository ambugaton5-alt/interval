import {frameClock} from '../openings/score.mjs';
import {song} from './chart.mjs';

// Tidal Lock. The bass can ask the right foot where it intends to land.
// All slots are sixteenths within a bar. The kick keeps the same three
// accents when the end of the bar contracts by an eighth in the bridge.
const hook=[0,6,10];
function chorusIndex(bar){
  if(bar>=17&&bar<=24)return bar-17;
  if(bar>=37&&bar<=44)return bar-37;
  return -1;
}

export function kicks({bar}){
  if(bar<=2||bar===33||bar===34)return [];
  if(bar===3||bar===35||bar===48)return [0];
  if(bar===4)return [0,10];
  if(bar<=12){
    if(bar===8)return [0,6,10,14];
    if(bar===12)return [0,6,8,11];
    return bar%2?[0,6,8]:hook.slice();
  }
  if(bar===14)return [0,6,8,10];
  if(bar===15)return [...hook,14];
  if(bar===16)return [0,6];
  const i=chorusIndex(bar);
  if(i===1||i===5)return [...hook,14];
  if(i===3||i===6&&bar>36)return [0,6,8,10];
  if(bar===28)return [...hook,12];
  return hook.slice();
}

// Timing is attached to gestures. Sit just behind the verse, lead the
// descending fills and bring the two hands closer together in seven.
function offset(bar,slot,lane,v){
  const verse=bar<=12||bar===35;
  const seven=bar>=25&&bar<=32;
  if(lane==='K')return slot===0?0:slot>=14?-2:verse?2:1;
  if(lane==='P')return -1;
  if(lane==='S')return v<40?-2:verse?11:seven?4:7;
  if(lane==='H'||lane==='R'||lane==='O')
    return (verse?3:1)+(slot%4===2?(verse?5:2):0);
  return slot===0?1:slot>=12?-3:0;
}

function touch(bar){
  if(bar<=4||bar===35)return 54;
  if(bar<=12)return [70,67,69,71,73,70,72,76][bar-5];
  if(bar<=16)return [77,81,86,89][bar-13];
  if(bar<=24)return [91,88,90,89,93,90,92,92][bar-17];
  if(bar<=32)return [80,78,82,84,88,89,92,95][bar-25];
  if(bar===36)return 75;
  if(bar<=44)return [96,92,93,94,98,94,96,99][bar-37];
  return [96,93,89,88][bar-45];
}

function playBar(cell,hit){
  const {bar}=cell;
  if(bar<=2||bar===33||bar===34)return;
  const strength=touch(bar);
  const right=(s,l,v)=>hit(s,l,'RH',v);
  const left=(s,v,l='S')=>hit(s,l,'LH',v);
  const foot=(s,v)=>hit(s,'P','LF',v);
  const pulse=(lane,velocities)=>velocities.forEach((v,j)=>{
    if(v)right(j*2,lane,v);
  });
  for(const s of kicks(cell)){
    const dip=s===0?0:s>=12?17:s===6?8:s===10?4:11;
    hit(s,'K','RF',strength-dip);
  }

  // A little pedal in the opening. When the piano returns the hats
  // remember this figure, then a tom descent calls everyone back.
  if(bar===3||bar===35){
    foot(4,43);foot(12,49);
    return;
  }
  if(bar===4){
    pulse('H',[38,0,41,0,43,30,48,35]);
    left(12,51);
    return;
  }
  if(bar===36){
    pulse('H',[44,27,47,33]);
    left(4,58);
    right(8,'T',55);left(9,36);
    right(10,'M',63);left(11,45,'T');
    right(12,'F',75);left(12,79);
    return;
  }

  if(bar<=12){
    const i=bar-5;
    const a=strength-21;
    pulse('H',[a+3,a-17,a-2,a-11,a+1,a-16,a,i===3||i===7?0:a-12]);
    left(4,strength-5);left(12,strength);
    if(i===1||i===5)left(9,26);
    if(i===3||i===7){
      right(14,'O',a+2);foot(15,45);
    }
    if(i===6)left(15,28);
    return;
  }

  if(bar<=16){
    const a=strength-20;
    if(bar===16){
      // Cut together on the second accent, leaving the pickup bare.
      right(0,'F',80);right(4,'M',66);left(4,81);
      right(6,'F',84);left(6,87);
      return;
    }
    pulse('H',[a,a-17,a-5,a-9,a+2,a-15,a,0]);
    left(4,strength-3);left(12,strength+1);
    if(bar===15){
      right(14,'T',74);left(15,61,'M');
    }else{
      right(14,'O',a);foot(15,50);
    }
    return;
  }

  const i=chorusIndex(bar);
  if(i>=0){
    const last=bar>=37,a=strength-26;
    left(4,strength-3);left(12,strength+1);
    if(i===1||i===5)left(7,last?36:28);
    if(i===3||i===7){
      // Answer the vocal rhythm on the toms. In bar 24 leave the
      // final eighth empty before the shorter riff arrives.
      pulse('R',[a,a-20,a-7,a-12]);
      right(8,'T',a+1);right(10,'M',a+7);right(12,'F',a+16);
      if(last)left(11,54,'T');
      if(i===3||last)right(14,'F',a+4);
      return;
    }
    if(i===2||i===6){
      pulse('H',[a+3,a-17,a,a-5,a+1,a-9,a+2]);
      right(14,'O',a+2);foot(15,57);
      return;
    }
    if(i===0||i===4)right(0,i===0?'C0':'C1',strength-5);
    else right(0,last?'B':'R',a+2);
    pulse('R',[0,a-21,a-5,last?0:a-12,a,last?0:a-13,a+1,a-18]);
    if(last){
      right(6,'B',a+3);right(10,'B',a+5);
    }
    foot(4,53);foot(12,57);
    return;
  }

  if(bar<=32){
    // 3 + 2 + 2. Keep the backbeat on the fourth eighth while the
    // third group migrates from the hats to the floor and ride bell.
    const a=strength-20;
    left(6,strength-1);
    if(bar===32){
      right(0,'B',a);right(2,'R',a-19);right(4,'T',a-4);
      right(6,'M',a+1);right(8,'M',a-7);
      right(10,'F',a+16);left(10,strength);
      return;
    }
    if(bar<=28){
      pulse('H',[a,a-23,a-15,a-5,a-20,bar%2?a+1:0,bar===28?0:a-16]);
      if(bar%2===0)right(10,'F',a+5);
      if(bar===28)right(12,'F',a+10);
    }else{
      right(0,bar===29?'C1':'B',a+7);
      pulse('R',[0,a-19,a-10,0,a-15,0,a-21]);
      right(6,'B',a);right(10,'B',a+3);
      foot(6,58);
    }
    if(bar===26||bar===30)left(3,27);
    return;
  }

  // Restore the missing eighth. One big backbeat between the last two
  // kicks, then just a downbeat and the natural decay of the crash.
  if(bar===48){
    right(0,'C0',81);
    return;
  }
  right(0,bar===45?'C1':'B',strength-11);
  right(6,bar===47?'T':'B',strength-19);
  left(8,strength);
  right(10,'F',strength-10);
  foot(4,49);foot(12,53);
}

export function kit(bars,rate,frameAt=frameClock([{beat:0,bpm:song.tempo}],rate)){
  const notes=[72,60,67,61].map((v,i)=>({
    bar:0,slot:4*i,frame:frameAt(i),lane:'H',limb:'RH',v:v/100
  }));
  for(const cell of bars){
    const {bar,beat}=cell;
    playBar(cell,(slot,lane,limb,touch)=>{
      const ms=offset(bar,slot,lane,touch);
      const frame=frameAt(beat+slot/4)+Math.round(ms*rate/1000);
      notes.push({bar,slot,frame,lane,limb,v:touch/100});
    });
  }
  return notes.sort((a,b)=>a.frame-b.frame);
}
