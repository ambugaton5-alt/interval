import {chart,pocket} from './pocket.mjs';

const chords={
  Dm:[53,60,64],G:[53,59,64],Gm:[53,58,62],A:[52,55,62],
  Bb:[53,57,62],Am:[55,60,64],F:[53,60,64],Em:[55,58,62],
  'Gm/A':[53,58,62]
};
const dominant=[52,55,61];
const tail=(a,slot)=>a.findLast(e=>e.slot<slot);

// Count the last eighth as part of the next phrase. If the bassist
// pulls the harmony forward, join on the next change instead of also
// sounding it on the downbeat. Release before the next piano attack.
export function piano(id,bass,trace){
  const {loose}=pocket(id);
  const notes=[];
  function keys(slot,pitches,d,v,lag=0){
    pitches.forEach((midi,j)=>notes.push({part:'piano',slot,midi,d,
      vel:v/100*(j===pitches.length-1?1:.79),
      lag:(loose?9:3)+lag+(loose?6:3)*j}));
  }
  const line=(bar,rows)=>{
    for(const [t,n,d,v] of rows)keys((bar-1)*16+t,[n],d,v);
  };
  for(const [i,name] of chart.entries()){
    const base=i*16,bar=i+1,chord=chords[name],turn=bar%2===0;
    const pulse=(t,group,v,len)=>keys(base+t,group,len,v);
    if(bar===1)continue;
    if(bar===24){
      pulse(0,[53,57,60,64],53,2.14);pulse(6,[53,57,60,64,69],58,8.6);continue;
    }
    const answer=bar>=11&&bar<=15;
    const pickup=tail(bass,base+12);
    if(answer){
      pulse(2,chord.slice(0,2),36,loose?3.15:1.23);
      pulse(10,chord.slice(0,2),40,1.37);
    }else{
      const lifted=bar>=17;
      const v=lifted?47:43;
      const cadence=name==='A'||bar===23;
      pulse(2,chord,v,loose?2.85:1.35);
      if(!turn||bar===2)pulse(7,chord.slice(1),v-5,loose?1.54:.94);
      if(turn||lifted)pulse(10,cadence?dominant:chord,v+1,loose?2.07:1.41);
      if(!turn&&!cadence){
        // Keep F while C gives way to B. The next offbeat fills in
        // the inner voice once the guitarist has cleared that space.
        pulse(14,name==='Dm'?[53,64]:chord.slice(0,2),v-4,loose?3.38:2.9);
      }else if(cadence&&!turn)pulse(14,dominant,48,1.28);
    }
    if(turn&&bar!==2&&pickup?.slot===base+11&&pickup.vel>=.6){
      const next=chords[chart[i+1]];
      pulse(14,next,answer?38:49,loose?3.32:2.61);
      trace.push({slot:base+14,part:'piano',choice:'anticipate with bass',from:pickup.slot});
    }
  }
  // Right hand borrows the hook two octaves above the bassist.
  line(11,[[0,81,2.54,57],[3,77,2.31,51],[6,74,4.07,58],
    [11,72,1,43],[12,74,1.67,49],[14,77,3.52,52]]);
  line(12,loose?
    [[3,76,2.72,50],[6,72,4.91,56],[11,69,1.72,45],[14,67,2,42]]:
    [[2,76,1.42,49],[4,72,1.18,51],[6,69,3.18,56],[10,67,1.22,42],[12,69,1.22,46],[14,72,1.51,49]]);
  line(13,[[0,77,2.58,58],[3,74,2.57,53],[6,70,4.28,55],[11,69,1.15,46],[13,67,1,43],[14,69,3.28,54]]);
  line(14,[[2,72,1.46,47],[4,74,1.51,52],[6,77,3.69,61],[10,76,1.9,50],
    [12,74,1.65,46],[14,72,1.25,43]]);
  line(15,loose?[[0,70,3.9,54],[6,67,2.44,49],[10,64,2.35,44],[14,62,3.14,41]]:
    [[0,70,2.31,57],[3,69,2.53,47],[6,67,4.7,54],[11,65,1.31,42],[14,64,2.08,44]]);
  return notes.sort((a,b)=>a.slot-b.slot);
}

// The falling A–F–D is the refrain. Different answers can trail it,
// but the three main attacks stay on the same three taps of the foot.
export function guitar(id,keys,kit,trace){
  const {loose}=pocket(id),notes=[];
  function line(bar,rows){
    for(const [t,midi,d,v,art] of rows){
      const slot=(bar-1)*16+t;
      const e={part:'guitar',slot,midi,d,vel:v/100,lag:(loose?8:3)+(v<50?4:0)};
      if(art==='h')e.art='join';
      if(art==='f'||loose&&v<51&&!art)e.art='finger';
      if(art==='x')e.palm=true;
      if(typeof art==='number')e.bendIndex=art;
      if(art!=='h'){
        const accent=kit.findLast(k=>k.lane==='S'&&k.vel>.6&&k.slot<slot&&k.slot>=slot-2);
        const key=keys.findLast(k=>k.midi>=62&&k.slot<slot&&k.slot+k.d>=slot);
        if(loose&&key){
          e.vel*=.89;e.lag+=3;
          trace.push({part:'guitar',slot,choice:'lean back against the keys',from:key.slot});
        }else if(!loose&&accent){
          e.vel*=1.06;e.lag-=3;
          trace.push({part:'guitar',slot,choice:'lean on the backbeat',from:accent.slot});
        }
      }
      notes.push(e);
    }
  }
  line(2,[[11,57,1.24,42,'x'],[14,62,1.75,53]]);
  for(const bar of [3,7,17,21]){
    const lift=bar>=17?5:0;
    line(bar,[[0,69,loose?2.87:2.07,67+lift],[3,65,2.44,56+lift],[6,62,loose?4.77:3.81,64+lift]]);
    if(bar===3||bar===17)line(bar,[[11,60,1,49],[12,62,1.75,56,'h'],[14,65,3.1,63]]);
    else line(bar,[[11,57,1.26,43,'x'],[14,62,1.78,57]]);
  }
  line(4,[[2,64,2.34,49],[6,62,2.31,58],[9,59,1.66,51],[11,57,1.45,47,'h'],[14,62,1.76,58]]);
  line(5,[[0,69,2.77,65],[3,65,2.49,55],[6,62,4.28,64],[11,58,1.26,47],[14,60,2,53]]);
  line(6,[[0,61,3.7,59,'h'],[6,64,2.46,61],[9,67,3.22,58],[14,69,1.24,56]]);
  line(8,loose?[[0,65,8.36,67,554],[10,65,1.7,58],[12,64,1.68,49,'h'],[14,62,1.81,54]]:
    [[0,65,1,64],[1,67,4.75,59,'h'],[7,69,1.78,55],[10,71,1.65,64],[12,69,1.92,59,'h'],[14,67,1.74,52]]);
  line(9,[[0,70,2.73,68],[3,69,2.5,56,'h'],[6,65,4.35,64],[11,62,1.45,53],[14,64,2.7,61]]);
  line(10,[[3,67,2.63,60],[6,69,7.07,67]]);
  // Play a quiet counter-rhythm only after the piano takes the lead.
  for(const bar of [11,12,13,14,15]){
    const base=16*(bar-1);
    const lead=keys.find(e=>e.slot>=base&&e.slot<base+5&&e.midi>=67);
    if(!lead)continue;
    const [a,b]=[[53,57],[52,55],[50,53],[53,57],[52,55]][bar-11];
    line(bar,[[7,a,1.03,39,'x'],[10,b,1.37,45,'x'],[14,a,1.2,41,'x']]);
    trace.push({part:'guitar',slot:base+7,from:lead.slot,choice:'mute under the piano'});
  }
  line(16,[[2,57,1.36,46,'x'],[6,61,1.86,52],[8,64,1.77,55],[10,67,1.88,61],[14,69,1.24,59]]);
  line(18,[[2,64,2.7,58],[6,67,4.32,68],[11,69,9.26,67,560]]);
  // Let the bend bloom into G minor before returning to the refrain.
  line(19,[[6,62,4.28,64],[11,58,1.26,47],[14,60,2,53]]);
  line(20,[[0,61,3.5,61,'h'],[6,64,2,63],[8,67,3.34,57,'h'],[12,69,1.6,62],[14,72,1.46,66]]);
  line(22,[[0,65,1.85,61],[2,67,3.24,64,'h'],[6,69,2,59],[8,71,2.44,67],[11,69,1.43,58,'h'],[14,65,1.44,57]]);
  line(23,[[0,62,2.58,65],[3,58,2.63,56],[6,55,1.62,62],[8,57,2.36,58],[11,61,2.16,61],[14,62,1.73,64]]);
  line(24,[[0,69,2.61,67],[3,65,2.41,57],[6,62,8.93,69]]);
  return notes.sort((a,b)=>a.slot-b.slot);
}
