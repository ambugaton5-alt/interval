// Retain the notes written for the new low string and the chord takes.
// On palm strokes use the recorded approach and a separate hand stop.
import {guitar} from '../groove/players.mjs';
import {frames,strokes} from '../groove/score.mjs';
import {amp} from '../groove/amp.mjs';
import {arrange} from '../low-strings/strings.mjs';
import {playHand} from '../living/heel.mjs';
import {eq,seat} from '../pressure/amp.mjs';
import {normalize,rate} from '../pressure/common.mjs';
import {timing,contrast} from '../groove/check.mjs';
import {writeFileSync,readFileSync} from 'node:fs';
import {out} from './kit.mjs';
import {wav} from '../song/wave.mjs';
import assert from 'node:assert/strict';

const ms=rate/1000;
export function hand(c,events=strokes(),length=frames,low=true){
  const part=low?arrange(c,'recorded'):guitar(c,events,length);
  const notes=part.notes.filter(n=>!n.s);
  const shape=[.15,-.48,.78,-.31,.33,-.55,.86,-.09];
  const palm=[];
  for(const [i,n] of notes.entries()){
    if(!n.palm)continue;
    const up=n.i===9||n.i===2||n.i===15||n.i===7||n.i===3&&n.force<.68;
    const accent=n.i===0||n.i===4;
    const next=notes[i+1]?.start??length;
    const variation=shape[(i+3*c)%shape.length];
    const end=Math.min(next-11*ms,length,n.stop+Math.round(ms*((accent?15:-4)+11*variation)));
    const start=n.start+Math.round(ms*variation);
    const strings=[];
    const j=palm.length%8;
    const id=(c?[2,3,1,2,1,2,3,0]:[0,1,3,0,2,3,0,1])[j];
    const base=Math.max(40,n.n);
    const primary=id===3&&n.n<=40?'sg':'p/'+(base+id);
    strings.push({pitch:n.n,id:primary,level:1});
    const byString=part.notes.find(x=>x.s===1&&x.bar===n.bar&&x.i===n.i);
    // The native attack of a C2 supplies a brief upper edge, while the
    // recorded palm carries the decay. The two players rotate separately.
    const hard=key=>'C2_s1_0'+(key+1);
    if(n.n===36)strings.push({pitch:n.n,id:hard(n.rr),edge:true,level:1.02+.13*variation});
    if(accent&&c===n.bar%2&&n.n===36&&byString){
      strings.push({pitch:n.n+7,id:'F2_s1_0'+(byString.rr+1),brush:true,level:.27});
    }
    const release=end-Math.min(Math.round((end-start)*.51),(up?38:58)*ms);
    assert.ok(end>start&&release>start);
    palm.push({bar:n.bar,i:n.i,start,end,release,brake:!up&&next-end>60*ms,up,
      v:Math.min(1,(n.force/1.52)**.69)*(1+variation*.055),palm:true,
      side:c,cents:n.cents,strings,art:up?'pickup':'palm',j:i});
  }
  const support=eq(playHand(palm,0,length).di,['low',230,.72,-1.5],['high',1380,.72,3.2]);
  const di=part.di.slice();
  for(const n of notes.filter(e=>e.palm)){
    const from=n.start-218,to=Math.min(length,n.stop+355);
    for(let i=from;i<to;i++){
      const mix=Math.min(1,(i-from)/56,(to-i)/56);
      const t=Math.max(0,i-n.start)/ms;
      // Retain a short amount of the original strum at the front.
      di[i]*=1-mix*(1-(.21+.55*Math.exp(-t/24)));
    }
  }
  for(let i=0;i<length;i++)di[i]+=support[i]*.93;
  return {di,palm};
}
export function revoice(di,c){
  const path=amp(di,c,c?19:20.5);
  return eq(path,['hp',66,.74],['peak',137,.95,1.6],['peak',395,1,-2.2],
    ['peak',770,1.45,-1.7],['peak',1610,1.7,-1.4],['peak',2800,1.75,1.65],
    ['high',4750,.7,-1.5],['lp',8500,.72]);
}
if(import.meta.main){
  const parts=[hand(0),hand(1)];
  const sides=parts.map((p,c)=>revoice(p.di,c));
  // Ease off the second stroke under the first one. Keep pick arrival
  // distinct from the later maximum of the ringing string.
  for(const [c,side] of sides.entries())for(const e of parts[c].palm){
    for(let i=e.start;i<e.end;i++){
      const t=(i-e.start)/ms;
      side[i]*=(1+.24*Math.min(1,t/1.8)*Math.exp(-t/9))*
        (1-(e.i===3?.155:0)*Math.min(1,t/2,(e.end-i)/(ms*12)));
    }
  }
  const pair=seat(sides,.86);
  const checked=timing(sides,strokes().filter(e=>e.bar<25));
  const pulse=contrast(checked);
  console.log(pulse,parts.map(h=>h.palm.length));
  const tag=JSON.parse(readFileSync(out+'stems.json')).credits;
  writeFileSync(out+'05 Hands.wav',wav(normalize(pair,-21),'Hands',tag));
  writeFileSync(out+'hands.json',JSON.stringify({pulse,checked,parts:parts.map(p=>p.palm)}));
}
