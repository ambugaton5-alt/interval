import assert from 'node:assert/strict';
import {Brain} from './exchange.mjs';
import {frames,rate,tempo,at} from './clock.mjs';
import {contact} from './voices.mjs';

// Low hand and upper shells. Chord members change role as the clean
// melody moves from the ninth to the third of the incoming harmony.
const shells={
  i9:[36,43,51,58,62,67],i:[36,43,51,55,60,63],
  bVImaj7:[32,39,48,55,60,63],bVI:[32,39,48,56,60,63],
  bIIImaj7:[39,46,55,58,62,67],bIII:[39,46,51,58,63,67],
  bVII:[34,41,50,53,58,65],iv9:[41,48,56,60,63,67],iv:[41,48,53,56,60,65],
  V:[31,38,50,55,59,67],V7:[31,38,47,53,59,62],V7b9:[31,38,47,53,56,62],
  V7sus4:[31,38,50,53,60,65],bIImaj7:[37,44,53,56,60,65],
  bII:[37,44,49,56,61,65],Imaj9:[36,43,52,59,62,67]
};

export function keys({parts,bars}){
  const events=parts.grand.map((n,i)=>contact(n,'piano',i));
  const pedals=[];
  const rows=bars.map(({token,root,section})=>({
    pcs:[...new Set(shells[token].map(n=>n%12))],bassPc:root%12,
    rest:!['water','glass','shore','pocket','flight','rise'].includes(section)}));
  const cues=Brain.planPianoExpression(rows,{key:{mode:'minor',tonic:0},style:'ballad'});
  const all=parts.clean.concat(parts.grand,parts.twin,parts.lead);
  for(const {bar,section,token} of bars) {
    const cue=cues[bar-1], chord=shells[token];
    if(!cue)continue;
    const closing=[16,28,80,100,112,132,140].includes(bar);
    const volume=1+.04*cue.weight;
    function play(role,i,ns,v,d,lag,spread=9){
      for(const [j,n] of ns.entries()){
        const frame=at(bar,i,lag+spread*j);
        const endFrame=Math.min(at(bar,i+d),at(bar,closing&&bar<140?7.85:16,-19));
        if(endFrame<=frame+3600)continue;
        const b=(bar-1)*4+i/4;
        const close=all.some(x=>Math.abs(x.midi-n)<=4&&b>=x.b-.2&&b<x.b+x.d);
        const lift=cue.focus.includes(n%12)?1.12:cue.common.includes(n%12)?.89:1;
        const accent=(j===ns.length-1?1:.88)*(close?.76:1);
        events.push({bar,id:'key'+events.length,role,frame,endFrame,n,
          v:Math.min(.86,volume*v*lift*accent*(1+cue.slope*(i/16-.5)*.05))});
      }
    }
    const [lo,fifth,mid,a,b,c]=chord;
    if(section==='water'||section==='shore'||section==='glass'){
      const hush=section==='glass';
      const old=section==='shore';
      const singing=bar===9||bar===10||bar===137||bar===138||bar===107||bar===108;
      const strength=hush?.412:old?.463:bar<5?.431:.501;
      if(bar!==107&&bar!==108){
        play('piano',0,[lo],strength+.035,bar%2?7.58:10.27,bar%2?-3:9);
        play('piano',bar%2?3:2,[fifth],strength-.083,6.4,5);
      }
      // Leave the last question exposed over the low hand.
      if(bar===112)continue;
      if(bar===140){
        play('piano',1,[mid,a,b,c],.445,14,3,24);
      }else if(singing){
        if(bar!==107&&bar!==108)play('piano',5,[mid,a],.385,7.8,14,17);
      }else if(hush){
        if(bar!==105)play('piano',bar%2?6:3,[mid,a,b],strength,8.4,11,23);
      }else if(bar%4===2){
        play('piano',3,[mid,a],strength,6.25,14);
        play('piano',9,[b],strength+.066,2.53,11);
        play('piano',12,[c],strength-.043,3.45,20);
      }else{
        play('piano',bar%2?5:4,[mid,a,b],strength+.025,7.12,8,bar%2?16:9);
        if(bar%4===3&&!closing)play('piano',13,[a,c],strength-.038,2.5,15,5);
      }
      const frame=at(bar,0,55);
      const endFrame=at(bar,closing&&bar<140?7.49:15.63);
      pedals.push({id:'pedal'+bar,frame,endFrame});
    }
    if(section==='pocket'){
      const ns=[a,b,c],v=bar>24?.66:.57;
      play('tines',bar%2?2:0,ns,v,4.48,17,6);
      if(bar%4===1)play('tines',7,[mid,a],.417,1.57,20);
      if(!closing&&bar%2===1)play('tines',10,[a,c],v-.11,2.57,11,4);
      if(!closing&&bar%4===0)play('tines',13,[mid,a,b],v+.03,2.38,13,4);
    }
    if(section==='rise'&&bar>=73)play('piano',0,[mid,a,b,c],.63,7.23,3,5);
    if(section==='flight'&&bar<=88){
      play('tines',0,[mid,a,b,c],.58,6.27,8);
      if(bar%2===1)play('tines',10,[mid,a],.48,3.26,15);
    }
  }
  events.sort((x,y)=>x.frame-y.frame);
  const previous=new Map();
  for(const e of events){
    const key=e.role+e.n,p=previous.get(key);
    if(p)p.endFrame=Math.min(p.endFrame,e.frame-512);
    previous.set(key,e);
  }
  for(const e of events)assert.ok(e.endFrame>e.frame+1200,e.id);
  return {events,pedals,frames,tempo,rate};
}
