import assert from 'node:assert/strict';
import {theme,form} from './form.mjs';
import {tempo,rate,at} from './clock.mjs';
import {B,Brain,exchange} from './exchange.mjs';

export function voices(alternate=false){
  const book=Brain.themeMemory(8),bars=form(book);
  const chart=B.buildChart({tokens:bars.map(x=>x.token),tonicPc:0,mode:'minor',bpb:4});
  for(const {bar,root,token} of bars){
    assert.equal(chart.at((bar-1)*4).root,root%12,token);
  }
  const parts={clean:[],lead:[],twin:[],grand:[],ep:[]}, log=[];
  const beat=bar=>(bar-1)*4;
  const note=(role,b,midi,d,vel,options={})=>parts[role].push({b,midi,d,vel,...options});
  function phrase(role,bar,rows,scale=1){
    for (const [i,midi,d,v,join=false] of rows)
      note(role,beat(bar)+i/4,midi,d/4,scale*v/100,{join});
  }
  const subject=(role,bar,root,stretch=1,accent=1)=>{
    const key=book.choose(beat(bar),{part:role,returning:true});
    const motif=book.voice(key,{root,stretch,offset:beat(bar),accent});
    for(const n of motif)parts[role].push({...n,theme:key});
    book.played(key,beat(bar));
  };
  function respond({call,from,until,role,voice,returning=false,register,seed}){
    const result=exchange({chart,tempo,book,call,from,until,voice,returning,register,seed});
    log.push({call,from,until,role,...result});
    for(const n of result.line)parts[role].push({...n,reply:true,join:n.orn?.legato});
  }

  // Salt water. An open-ended question and its falling answer, with
  // the third and ninth held over the changing bass.
  subject('clean',1,60,2);
  phrase('clean',3,[[0,63,5.8,67],[6,67,1.68,52],[8,70,6.6,79],[16,67,4.8,63],
    [21,65,2.5,54,true],[24,63,5.7,63]]);
  phrase('clean',5,[[0,62,5.5,59],[6,63,1.82,64,true],[8,67,7.72,76],[16,65,4.4,67],
    [21,62,2.45,55],[24,58,5.4,62]]);
  phrase('clean',7,[[0,60,4.5,55],[5,63,3.8,69],[10,67,4.7,72],[16,65,3.6,56],
    [20,62,3.53,62],[24,59,6.8,60]]);
  subject('grand',9,72,2,1.02);
  phrase('clean',11,[[0,72,5.3,67],[6,70,1.5,57],[8,67,3.1,64],[12,63,3.7,58],[16,65,9.4,70]]);
  phrase('clean',13,[[0,67,5.3,62],[6,70,1.67,55],[8,74,6.4,79],[16,72,4.4,68],
    [21,70,2.4,58,true],[24,65,4.6,62]]);
  phrase('clean',15,[[0,68,3.42,68],[4,67,3.5,57,true],[8,63,5.2,64],[16,62,4.6,55],[21,59,4.9,69]]);
  // Keys answer the bass in the spaces left by its last stroke.
  book.remember(theme.map(n=>({...n,midi:n.midi-36})),beat(18),'bass');
  phrase('clean',19,[[2,63,2.53,54],[5,67,1.9,64],[8,70,5.5,76],[16,69,2.1,62],[19,65,2,71],[22,62,4.5,60]]);
  phrase('clean',21,[[1,60,2.4,65],[4,67,2.86,79],[7,63,3.76,60],[11,62,3.4,66],[16,60,4.6,57]]);
  phrase('clean',23,[[2,67,1.6,52],[4,70,2.46,71],[7,72,4.58,76],[12,70,1.84,52,true],
    [15,65,4.76,67],[21,62,3.27,54],[25,65,2.42,58]]);
  phrase('clean',25,[[1,67,2.47,69],[4,72,2.6,74],[7,70,3.57,57],[11,67,1.69,66],[14,63,5.8,61]]);
  phrase('clean',27,[[0,65,2.62,62],[3,68,1.71,65],[5,72,5.85,79],[11,68,3.4,65],
    [16,67,2.31,66],[19,62,1.2,49],[21,59,2.4,73]]);
  // The high voice is withheld on the first statement. A compressed
  // counterline returns over the displaced low figure.
  phrase('lead',35,[[0,68,5.74,75],[6,67,1.52,63,true],[8,63,6.55,69],[16,65,9.66,78]]);
  subject('clean',37,72,2,.9);
  phrase('clean',39,[[0,70,6.35,68],[8,67,6.67,58],[16,68,5.27,64],[22,65,4.15,61]]);
  phrase('lead',43,[[0,72,3.97,84],[5,75,1.59,68],[7,79,7.82,87],[16,77,5.15,72],[22,74,3.91,63]]);
  phrase('lead',45,[[0,75,2.74,77],[3,74,1.52,61,true],[5,72,8.44,78],[16,67,9,66]]);
  for(const bar of [49,57]){
    phrase('clean',bar,[[0,67,8.7,65],[16,74,7.42,68],[32,75,9.1,61],[54,74,3.58,62],[58,72,4.56,59]]);
    phrase('clean',bar+4,[[0,67,8.6,69],[16,74,7.53,74],[32,75,8.55,68],[48,bar===49?73:71,5.54,71]]);
  }
  // Twin guitars. The lower voice starts a phrase late, holds across
  // the ascent and meets the upper player on the last note.
  const refrain=[
    [0,72,5.4,81],[6,79,3.25,93],[10,75,5.45,71],[16,74,6.28,82],[23,72,7.5,77],
    [32,67,6.4,72],[39,70,3.7,75],[43,72,3.6,84,true],[48,75,8.35,87],[57,74,3.81,72],[61,70,1.88,61]];
  phrase('lead',65,refrain);
  phrase('lead',69,[[0,72,5.35,78],[6,79,3.15,90],[10,75,5.3,72],[16,77,6.57,88],[23,75,2.81,69,true],
    [26,72,4.96,71],[32,67,5.14,62],[38,72,8.99,80],[48,74,11.38,86]]);
  phrase('twin',69,[[0,68,5.35,67],[6,72,8.95,78],[16,68,6.7,71],[23,67,2.8,57],[26,65,4.93,61],
    [32,63,5.67,56],[38,67,9.61,72],[48,70,11.2,77]]);
  phrase('lead',73,refrain,1.04);
  phrase('twin',73,[[0,68,5.4,74],[6,75,3.2,80],[10,72,5.4,65],[16,70,6.33,71],[23,65,7.46,62],
    [32,63,6.27,69],[39,67,3.41,66],[43,67,3.66,63],[48,70,8.67,78],[57,70,3.57,58],[61,67,1.83,53]]);
  const prompt=book.voice(1,{root:72,offset:beat(77),stretch:2,accent:1.14});
  parts.lead.push(...prompt);
  phrase('twin',77,[[0,65,5.23,71],[6,72,3.43,83],[10,68,5.23,64],[16,67,7.32,71],[24,72,6.58,76]]);
  phrase('lead',79,[[0,71,4.64,76],[5,74,2.56,71],[8,79,11.53,91]]);
  phrase('twin',79,[[0,67,4.65,67],[5,71,2.6,73],[8,79,11.36,85]]);

  // A turn of the floor. Replies are the actual output of Partner.
  respond({call:prompt,from:beat(81),until:beat(83),role:'lead',voice:'lead',returning:true,seed:121});
  phrase('lead',83,[[0,70,2.82,69],[3,72,1.91,73,true],[5,75,5.5,87],[11,74,2.88,61,true],
    [14,70,4.63,78],[20,65,2.57,73],[23,62,1.62,61],[25,65,4.52,71]]);
  const question=[[0,65,2.55,75],[3,68,1.74,68],[5,72,3.9,78],[10,70,1.67,61],[12,67,3.15,67]];
  phrase('twin',85,question);
  respond({call:parts.twin.slice(-5),from:beat(86),until:beat(88),role:'lead',voice:'lead',register:'high',seed:216});
  phrase('lead',88,[[0,68,1.78,68],[2,67,1.63,65,true],[4,65,1.8,70,true],[6,62,1.74,62],[8,59,3.58,72],[12,62,3.34,67]]);
  phrase('twin',89,[[0,60,2.32,67],[3,67,1.71,77],[5,63,2.63,64],[8,62,2.47,71],[11,60,4.56,68]]);
  const push=parts.twin.slice(-5);
  if(alternate){
    phrase('twin',90,[[5,70,3.61,81],[9,72,2.72,74],[12,74,8.5,70]]);
    push.push(...parts.twin.slice(-3));
  }
  respond({call:push,from:beat(90),until:beat(93),role:'lead',voice:'lead',register:'high',seed:380});
  // An expanding run out of the five-note figure. Short slurs sit
  // within each burst. The downbeats arrive at the same places.
  for(const [j,run] of [[67,72,75,74,72,67,70,72,75,79,77,75],
    [70,75,79,77,75,70,74,75,77,79,82,79],[72,77,80,79,77,72,75,77,79,80,84,80],
    [83,79,77,74,71,74,77,79,83,80,79,77]].entries()){
    run.forEach((n,k)=>note('lead',beat(93+j)+k*.25,n,k===11?1.14:.224,
      [.9,.65,.79,.58,.74,.62][k%6],{join:k%3===1&&Math.abs(run[k-1]-n)<=3}));
  }
  phrase('lead',97,[[0,75,4.6,77],[5,79,2.55,89],[8,84,6.99,96],[16,82,5.74,87],[22,77,2.58,66],
    [25,74,5.85,71],[32,71,3.72,72],[36,74,3.65,77],[40,79,7.62,91],[48,72,6.93,83]]);
  // The player can hold a note through the invitation, cut in during
  // the answer or let the invitation stand. The form still meets at 113.
  subject('clean',101,60,2,.72);
  phrase('clean',103,[[0,65,5.38,57],[6,68,3.66,62],[10,72,4.75,55],[16,67,9.29,58]]);
  const glass=book.voice(1,{root:60,offset:beat(105),stretch:2,accent:.84});
  if(alternate)glass.at(-1).d=3.71;
  parts.clean.push(...glass);
  respond({call:glass,from:beat(107),until:beat(109),role:'grand',voice:'piano',returning:true,seed:222});
  phrase('clean',109,[[0,61,4.9,59],[6,68,6.7,67],[16,65,4.7,62],[22,61,7.76,58]]);
  phrase('clean',111,[[0,62,4.9,66],[6,67,3.27,73],[10,65,5.37,62],[16,59,6.7,67]]);
  subject('clean',117,72,2,.84);
  phrase('clean',119,[[0,68,6,64],[8,67,5.86,67],[16,62,4.93,58],[22,59,5.1,61]]);
  phrase('lead',125,[[0,72,5.7,83],[6,79,3.11,92],[10,75,4.64,76],[16,74,6.26,82],[23,72,7.85,74],
    [32,68,5.64,73],[38,67,2.4,64],[41,63,4.72,71],[48,62,10.55,77]]);
  subject('clean',133,60,2,.88);
  phrase('clean',135,[[0,63,6.4,59],[8,70,7.28,74],[16,65,5.1,64],[22,62,5.42,55]]);
  subject('grand',137,72,2,.85);
  phrase('clean',139,[[0,59,4.55,58],[5,62,3.46,55],[9,67,5.76,66],[16,64,12.7,60]]);
  return {parts,bars,chart,log};
}

export function contact(n,role,i){
  const b=n.b,bar=1+Math.floor(b/4),slot=(b%4)*4;
  const lag=n.reply||n.theme?0:n.join?-1:role==='twin'?6:role==='lead'?2:6;
  const frame=at(bar,slot,lag),endFrame=frame+Math.round(n.d*rate*60/tempo);
  return {role,id:role+i,n:n.midi,v:n.vel,bar,slot,frame,endFrame,d:n.d*4,
    reply:n.reply,join:n.join,orn:n.orn};
}
