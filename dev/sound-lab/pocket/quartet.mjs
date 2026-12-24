import {guitar} from './guitar.mjs';

// Still Moving. D minor. Time is in quarters, rows in sixteenths.
// The bass leads the odd sixteenths, guitar sits inside them, piano
// follows. Leave the written backbeat alone when the bass anticipates.
const bpm=96;
const beats=ms=>ms*bpm/60000;
const time=(bar,s,lag=0)=>4*(bar-1)+s/4+beats(lag+(s%2?18:0));
const byTime=(a,b)=>a.b-b.b;

export function bassLine(){
  const out=[];
  function bar(i,row){
    for(const [s,midi,length,v,lag=0] of row){
      const ghost=length===0;
      out.push({part:'bass',midi,b:time(i,s,lag-3),d:ghost?.18:length/4,vel:v/100,
        ...(ghost?{art:'ghost'}:{})});
    }
  }
  // Let the opening fifth through first. Start with the offbeat that
  // carries the end of the tune into the next change.
  bar(1,[[10,38,3.2,57],[14,36,1.5,44,6]]);
  bar(2,[[0,40,5.6,62,4],[6,43,1.4,51],[8,33,5,65],[13,33,0,30],[15,37,1,46]]);
  bar(3,[[0,38,5.9,70,5],[6,33,1.2,47],[9,36,1.7,49],[11,38,3.8,59],[15,30,1,42]]);
  bar(4,[[0,31,5.2,66],[6,38,1.6,54],[8,36,4,68],[13,31,1.3,53],[15,40,1,47]]);
  bar(5,[[0,41,5.2,71],[6,36,1.4,50],[7,33,0,28],[8,33,5.3,63],[14,37,1.65,57]]);
  bar(6,[[0,38,6.9,71,6],[7,34,6.2,61,6],[14,41,1.6,45]]);
  bar(7,[[0,33,6.1,65],[7,40,2,49],[10,45,2.7,57],[14,37,1.8,57]]);
  bar(8,[[0,38,6.8,64,7],[7,45,2.1,50],[10,41,2.7,51],[13,36,2.1,48]]);
  // A three-note push (on 1, the last sixteenth of 1 and the 'and'
  // of 2). The kit hears it once before putting a foot under the return.
  bar(9,[[0,34,2.6,72],[3,41,2.7,55],[6,45,4.8,66],[11,41,1.5,45],[14,36,1.5,53]]);
  bar(10,[[0,33,2.4,69],[3,40,2.3,56],[6,43,4,65],[11,33,0,26],[13,36,2,49]]);
  bar(11,[[0,31,2.6,71],[3,38,2.7,58],[6,41,4.25,68],[11,45,1.9,54],[14,38,1.5,50]]);
  bar(12,[[0,33,5.1,74],[6,40,1.2,54],[8,43,2.4,62],[11,40,1.75,51],[14,37,1.8,50]]);
  bar(13,[[0,38,5.5,69],[6,31,0,33],[7,45,2.4,60],[10,41,3.25,58],[14,38,1.75,58]]);
  bar(14,[[0,31,5.65,67],[6,38,1.3,51],[9,41,1.6,56],[11,43,2.65,64],[14,35,1.8,56]]);
  bar(15,[[0,34,5.8,67],[6,31,3.5,61],[10,38,2.2,49],[13,41,2.25,61]]);
  bar(16,[[0,36,6,71],[6,43,1.4,59],[9,46,2,57],[11,43,1.6,47],[14,40,1.75,53]]);
  bar(17,[[0,41,5.75,69],[6,36,1.5,52],[8,33,4.8,63],[13,36,1.55,50],[15,35,1,42]]);
  bar(18,[[0,34,7.5,64],[8,41,3.25,51],[12,36,3.5,52]]);
  bar(19,[[0,33,8.7,56],[10,40,2.65,45],[14,37,1.7,41,7]]);
  bar(20,[[0,38,11.5,58,11]]);
  for(let i=0;i<out.length-1;i++)out[i].d=Math.min(out[i].d,out[i+1].b-out[i].b-beats(14));
  return out;
}

export function piano(){
  const out=[];
  // Lift the fingers in order as well as rolling into the voicing.
  function keys(bar,slot,len,vel,...notes){
    for(const [i,midi] of notes.entries()){
      const top=i===notes.length-1;
      const b=time(bar,slot,11+i*8+(bar%3)*3);
      out.push({part:'piano',midi,b,d:len/4-beats(i*4),vel:vel*(top?1:i?.71:.83)/100});
    }
  }
  keys(1,11,5.6,35,53,60,64);
  keys(2,2,4.3,39,55,58,62);
  keys(2,7,5.3,42,55,61,65);
  keys(3,0,6.2,41,53,60,64);
  keys(3,11,3.7,36,57,60);
  keys(4,0,5.5,41,53,58,62);
  keys(4,9,5.3,44,52,58,62,69);
  keys(5,2,4.95,46,52,57,60);
  keys(5,8,4.3,43,55,61,65);
  // F and A belong to both chords. Hold A through the bass change,
  // then let the inner F move to E as the guitar supplies the fourth.
  keys(6,0,14.8,43,53);
  keys(6,0,20.7,39,57);
  keys(6,7,6.6,38,60);
  keys(7,0,7.4,37,52,55);
  keys(7,3,3,49,69);
  keys(7,6,1.65,40,67);
  keys(7,8,5.9,40,55,61);
  keys(7,9,4.2,51,64);
  keys(7,14,4,50,65);
  keys(8,0,7.5,36,53,57,60);
  keys(8,3,2.25,45,64);
  keys(8,6,5.2,51,62);
  keys(8,12,2.1,37,57);
  // The bassist takes a phrase. Wait through its first appearance.
  // Answer its 3+3 rhythm once, give up the high voice to the guitar.
  keys(9,9,4.8,44,57,60,65);
  keys(9,14,1.8,42,69);
  keys(10,3,2.4,46,67);
  keys(10,6,3,41,60,64);
  keys(11,1,3.8,40,53,58);
  keys(11,6,4.4,49,62,69);
  keys(11,11,1.5,45,70);
  keys(11,13,3.5,52,69);
  keys(12,1,2.7,45,55,62,67);
  keys(12,5,1.6,41,65);
  keys(12,7,3.6,44,55,61,64);
  keys(13,0,5.3,43,53,57,60);
  keys(13,10,3.1,37,53,60);
  keys(14,1,5.4,40,53,59,64);
  keys(14,7,2.1,36,57,62);
  keys(15,0,5.8,43,53,62,65);
  keys(15,10,3.8,39,53,58,62);
  keys(16,0,6.8,43,52,58,62);
  keys(16,8,2.6,49,69);
  keys(16,11,1.7,43,67);
  keys(16,13,5.3,49,64);
  keys(17,0,6.8,39,53,57,60);
  keys(17,8,4.8,41,57,64,67);
  keys(18,1,7.2,39,53,57,62);
  keys(18,10,4.6,36,53,60);
  keys(19,0,7.4,35,52,55,62);
  keys(19,8,6.8,36,52,55,61);
  keys(20,0,12.4,36,53,57,60);
  keys(20,3,10.9,37,64);
  return out;
}

// Pick up a short syncopation that crosses beat two. Leave longer
// walking lines and muted touches alone. Read only the completed bar.
export function borrow(bass,bar){
  const head=bass.filter(e=>e.b>=4*(bar-2)-.02&&e.b<4*(bar-2)+2&&e.art!=='ghost');
  if(head.length!==3||head[2].vel<head[1].vel)return [];
  const [one,push,answer]=head.map(e=>Math.round(4*(e.b-4*(bar-2))));
  return one===0&&push>=2&&push<4&&answer>4&&answer<8?[push,answer]:[];
}

export function drums(bass){
  const out=[];
  const kick=[ [0,10],[0,7,10],[0,10],[0,7,10],[0,6,10],[0,7],[0,10],[0,7],
    [0],[0,10],[0,10],[0,6,11],[0,7,10],[0,9],[0,6,10],[0,6,11],[0,7,10],[0,8],[0,10],[0] ];
  const energy=[.59,.66,.78,.83,.94,.8,.75,.67,.64,.75,.89,.97,.91,.88,.87,.96,.87,.74,.6,.56];
  for(let bar=1;bar<=20;bar++){
    const v=energy[bar-1];
    function hit(s,lane,weight,ms=0){
      out.push({part:'drums',lane,b:time(bar,s,ms),d:.12,vel:v*weight});
    }
    const motif=borrow(bass,bar);
    const foot=new Set(kick[bar-1]);
    for(const s of motif){
      foot.delete(s-1);foot.delete(s+1);foot.add(s);
    }
    for(const s of foot)hit(s,'K',s===0?.87:s===3?.56:.72,s===0?0:3);
    if(bar===20){hit(0,'R',.64,6);continue;}
    const ride=bar>=13&&bar<=18;
    for(const [j,weight] of [72,32,49,41,64,30,50,39].entries()){
      if(bar===19&&j>4||bar===8&&j===7||bar===12&&j>5)continue;
      const lane=ride?(j===0&&bar===13?'B':'R'):'H';
      hit(2*j,lane,(weight+(bar%2===0&&j===3?9:0))*(ride?.0081:.01),j%2?9:3);
    }
    for(const s of [4,12])if(!(s===12&&(bar===19||bar===12)))
      hit(s,'S',s===4?.56:.64,23-v*10+(s===4?2:0));
    if([3,6,10,14,17].includes(bar))hit(9,'S',.22,9);
    if([4,7,11,15,18].includes(bar))hit(7,'S',.24,6);
    if([2,5,11,16].includes(bar))hit(15,'S',.19,12);
    if(bar===12){
      hit(12,'S',.48,11);hit(13,'T',.28,6);hit(14,'F',.38,10);
    }
    if(ride){hit(4,'P',.53,1);hit(12,'P',.49,2);}
  }
  return out.sort(byTime);
}

export function quartet(){
  const bass=bassLine();
  const events=[...guitar(),...bass,...drums(bass),...piano()].sort(byTime);
  return {id:'pocket',title:'Still Moving',bpm,bars:20,meter:4,events};
}
