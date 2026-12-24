// Slipstream, E minor. Time is in sixteenths until the performance pass.
export const bpm=106;
export const form=[
  'Em','Em','A','B',
  'Em','A','C','B','Em','A','C','B',
  'G','D/F#','Am','B',
  'Em','A','C','B','Em','A','C','B',
  'Em','A','C/B','E'
];

// A root, a usable shell above the bass and the upper notes from which
// to answer a call. Keep the fifth out of the bass player's octave.
const harmony={
  Em:[28,[52,55,59,62],[64,67,71,74,78]],
  A:[33,[55,59,61,66],[64,66,69,73,76]],
  C:[36,[52,55,59,62],[64,67,71,74,76]],
  B:[35,[54,57,63,66],[63,66,69,72,75]],
  G:[31,[54,57,59,62],[62,66,69,71,74]],
  'D/F#':[30,[52,57,62,66],[62,64,66,69,74]],
  Am:[33,[55,59,60,64],[64,67,69,72,76]],
  E:[28,[54,56,59,61],[64,66,68,71,73]]
};
export function chord(slot){
  const t=slot%16;
  const name=form[Math.floor(slot/16)];
  const key=name==='C/B'?(t<8?'C':'B'):name;
  const [root,shell,upper]=harmony[key];
  return {root,name:key,upper,shell:key==='B'&&t<8?[54,57,64,66]:shell};
}

// Preserve the head in both readings. Each player chooses how to join
// and release it. h is a slur, x a deadened pickup, f a finger attack.
export function melody(player){
  const warm=player.touch==='finger',out=[];
  const line=(bar,row)=>{
    for(const [t,midi,length,velocity,mark] of row){
      const slot=(bar-1)*16+t;
      const join=mark==='h'||warm&&mark==='l';
      const palm=mark==='x'&&!warm;
      const art=join?'join':mark==='f'||warm&&velocity<60?'finger':undefined;
      const gate=warm||length>=4?1:palm?.88:.89;
      out.push({slot,midi,length:length*gate,part:'guitar',art,palm,vel:velocity/100,
        ...(typeof mark==='number'?{bendIndex:mark}:{})});
    }
  };
  line(4,[[10,59,1.3,42,'x'],[12,62,1,52],[13,63,1.2,49,'h'],[14,64,3.3,64]]);
  for(const bar of [5,9,21,25]){
    line(bar,[[2,67,3.6,66],[6,66,2,52,'l'],[8,64,1.35,57],[10,59,3.35,53,'f'],[14,62,2,61]]);
    if(bar===5||bar===21){
      line(bar+1,[[0,61,4.82,55,'h'],[6,59,1.4,51],[8,57,4.92,62],[14,59,1.5,47,'x']]);
    }else{
      line(bar+1,[[0,61,2,56,'h'],[2,64,3.5,61],[6,66,2,58,'l'],[8,69,5.34,68],[14,67,1.3,54]]);
    }
  }
  line(7,[[0,64,3,59],[3,67,2.8,63,'l'],[6,71,5.2,72],[12,69,1.6,58],[14,67,1.76,54,'h']]);
  line(8,[[0,66,5.2,62],[6,63,2.37,56],[10,59,1.27,46,'x'],[12,62,1,53],[13,63,1,52,'h'],[14,64,3.2,64]]);
  line(11,[[0,64,2.3,55],[3,67,2.81,62],[6,71,3.2,68],[10,74,1.92,68],[12,71,3.47,57,'h']]);
  line(12,[[0,69,2.92,57],[3,66,2.84,55],[6,63,5.41,58]]);
  // Piano has the first opportunity to take the bridge.
  line(14,[[11,57,1.4,41,'x'],[14,62,2.72,51]]);
  line(15,[[2,64,3.4,59],[6,67,2.36,56],[9,69,4.31,65],[14,72,2.4,67]]);
  line(16,[[2,71,1.85,62],[4,69,1.5,54,'h'],[6,66,3.7,61],[11,63,1.34,50],[14,64,6.3,68]]);
  line(17,[[6,59,1.28,44,'x'],[10,55,1.22,47,'x'],[14,52,2.81,55]]);
  // Enter halfway into an answer. The same seat can be left open
  // for a longer piano answer by omitting this passage.
  line(19,[[8,71,2,65],[10,72,3.43,67,'h'],warm?[14,76,5.56,68]:[14,74,5.72,69,575]]);
  line(20,[[4,75,1.6,56],[6,71,2.08,62],[9,69,1.13,53],[11,66,1.51,56],[14,64,3.45,63]]);
  line(23,[[0,64,3.5,61],[4,67,1.35,55],[6,71,2.95,66],[9,74,2.65,68],[12,76,4.51,73,'l']]);
  line(24,[[2,75,2.27,62],[6,71,3.37,66],[10,66,1.56,49],[12,63,1.74,56],[14,64,3.2,65]]);
  line(27,[[0,64,2.35,63],[3,62,2.5,52],[6,60,1.53,56],[8,59,2.17,59],[11,63,2.48,56],[14,64,3.44,62]]);
  line(28,warm?[[2,67,9.26,65,552]]:[[2,66,1.37,56],[4,68,1.61,63],[6,71,8.85,67]]);
  return out.sort((a,b)=>a.slot-b.slot);
}

// 8, 8+push, 14 is the bassist's invitation. All three contacts have
// to sound. The listener gets pitches and accents, never a call flag.
export function bassBar(bar,player,heard,log){
  const base=16*(bar-1),line=[];
  const {root,name}=chord(base);
  const next=bar<form.length?chord(base+16).root:root;
  const round=player.gate>.8;
  const fifth=name==='D/F#'?33:root+7;
  function play(t,midi,length,v,ghost=false){
    const gate=length>2.2?player.gate:.86;
    line.push({part:'bass',slot:base+t,midi,length:ghost?.75:length*gate,
      vel:v/100,...(ghost?{art:'ghost'}:{})});
  }
  play(0,root,round?4.84:3.05,78);
  if(bar===28){play(4,fifth,1.63,58);play(6,root,9.7,81);return line;}
  const recent=heard.filter(n=>n.slot>=base-8);
  const solo=recent.filter(n=>n.part==='piano'&&n.midi>=67);
  const accent=recent.findLast(n=>n.lane==='S'&&n.vel>.66);
  const room=solo.length>=2;
  if(room)log('bass',base,'hold below the high line',solo);
  if(!room&&!round&&accent){
    play(3,fifth,1.44,54);
    log('bass',base+3,'bounce off four',[accent]);
  }else if(!room&&round&&bar%2===0)play(5,root,1,35,true);
  play(6,room?root:fifth,1.96,64);
  if([1,5,11,17,23].includes(bar)){
    play(8,fifth,1.96,55);
    play(8+player.push,root+(name==='C'?11:10),1.46,62);
    play(14,root+12,1.64,79);
  }else if(bar===27){
    play(8,35,4.5,72);play(14,39,1.61,61);
  }else{
    play(8,root,room?5.4:round?3.15:2.85,72);
    if(!room)play(round?11:10,root+12,round?2.18:1.65,round?51:63);
    play(14,next===root?fifth:next+(next>root?-1:1),1.75,57);
  }
  return line;
}
