// Original offline phrase study. Same pulse and pickup path, three arrangements.
import assert from 'node:assert/strict';
import {writeFileSync,readFileSync} from 'node:fs';
import {renderKit} from '../pressure/drums.mjs';
import {seat,eq} from '../pressure/amp.mjs';
import {normalize,rate,lu} from '../pressure/common.mjs';
import {guitar,bass} from '../groove/players.mjs';
import {at,step,tempo} from '../groove/score.mjs';
import {amp} from '../groove/amp.mjs';
import {encode} from '../fault-ab/render.mjs';
import {out} from './bank.mjs';
import {strike} from './strings.mjs';

const start=at(3)-7200,end=at(16),len=end-start;
const low=new Float32Array(end),notes=[],tops=[],bottom=[],hits=[];
const stamp=(bar,i,lane,v,ms=0)=>hits.push({bar,i,lane,v,frame:at(bar,i,ms)-start});
let turn=0,short=0;
function play(bar,i,n,d,v,options={}){
  const {ghost=false,kick=true,sustain=false,top=n+12,hold=d,foot=true}=options;
  const t=at(bar,i,-.85+(.5*(bar%3)));
  const stop=t+Math.round(rate*step*d);
  const id=ghost?(short++%2?'shortB':'shortA'):n===30?'Fs1':'E'+([0,2,1,3][turn++%4]);
  assert.ok(!notes.length||notes.at(-1).stop<t-144);
  notes.push(strike(low,{bar,i,n,start:t,stop,force:v},id));
  if(top)tops.push({bar,i,n:top,d:hold,v,ms:1.1,art:sustain?'chord':'palm'});
  if(foot&&!ghost)bottom.push({bar,i,n:n+12,d:d-.11,v,art:'chord',ms:0});
  if(kick)stamp(bar,i,'K',v);
}
for(let b=3;b<=14;b++){
  const first=[3,7,11].includes(b);
  const endPhrase=b===6||b===10||b===14;
  if(b<7){
    // Weight moves from the muted pickup into the open reply.
    play(b,0,28,1.9,1);
    play(b,3,28,.83,.57,{ghost:true,top:0,kick:false});
    play(b,6,30,1.55,.88,{sustain:true});
    play(b,10,b%2?31:28,endPhrase?1.24:3.3,.96,{sustain:true});
    if(!endPhrase)play(b,14,28,.84,.56,{ghost:true,top:0,kick:false});
  }else if(b<11){
    // Higher player gallops over the eighth-string accents.
    play(b,0,28,1.48,.99);
    play(b,4,28,1.45,.92);
    play(b,8,30,1.45,.94,{sustain:true});
    play(b,12,b%2?31:28,1.37,1,{sustain:true});
    for(const i of [2,3,6,7,10,11,...(endPhrase?[]:[14,15])]){
      tops.push({bar:b,i,n:40,d:.62,ms:i%2?2.1:.3,v:i%2?.55:.65,art:'palm'});
    }
  }else{
    // Slow answer. Let the upper voice cross the second bass attack.
    play(b,0,28,5,1,{sustain:true,hold:7.6,top:b%2?47:43});
    play(b,5.55,28,1.15,.57,{top:0,kick:false,foot:false});
    play(b,8,30,3.1,.83,{sustain:true,top:45});
    play(b,12,b%2?31:28,endPhrase?1.3:3.46,.96,{sustain:true,top:b%2?43:40});
  }
  for(const i of b<7?[8]:b<11?[4,12]:[8])stamp(b,i,'S',.95,b<11?4:10);
  for(let i=0;i<16;i+=b>=11?4:2){
    if(endPhrase&&i>=12)continue;
    stamp(b,i,first&&!i?'C0':b<7?'H':b<11?'R':'C1',first&&!i?.97:i%4?.46:.7,1.8);
  }
  if(endPhrase){
    stamp(b,12,'T',.79);stamp(b,14,'F',.89);stamp(b,15,'S',.81);
  }
}
play(15,0,28,5,1,{sustain:true,hold:9,top:40});
stamp(15,0,'C1',.94);stamp(15,0,'F',.87);
tops.sort((a,b)=>a.bar-b.bar||a.i-b.i);
const high=guitar(1,tops,end);
const crop=x=>x.slice(start,end);
const kit=normalize(renderKit(hits.sort((a,b)=>a.frame-b.frame),len),-25);
const bassPart=crop(bass(bottom,end).pcm);
const floor=normalize([bassPart,bassPart],-26.2)[0];
const sides=[eq(crop(low),['hp',35,.70]),crop(high.di)].map((x,c)=>{
  const a=amp(x,c);
  return normalize([a,a],-22.3)[0];
});
const rhythm=seat(sides,.58);
const mix=normalize(rhythm.map((ch,c)=>ch.map((v,i)=>v+floor[i]+kit[c][i])),-20.5);
const original=readFileSync('dev/sound-lab/out/06/groove/07-Dead-Stop.wav');
const j=original.indexOf('ICMT')+8;
const credits=original.toString('utf8',j,original.indexOf(0,j)).replace('Interval Sessions 06. Dead Stop.','Low strings study.')+
  ' E1 by minus_28_and_falling https://freesound.org/s/557299/ and F sharp 1 by cabled_mess https://freesound.org/s/525010/ (CC0). HQ previews edited, tuned and reamped.';
const cues=[3,7,11,15].map(b=>(at(b)-start)/rate);
console.log(cues,notes.length,tops.length,lu(mix));
const print=encode('05 Three feels',mix,credits,out,'Low strings');
writeFileSync(out+'study.json',JSON.stringify({tempo,cues,notes,tops,bottom,hits,print},null,2));
