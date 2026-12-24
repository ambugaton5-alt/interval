// Local source check only. The two rows share pitch, time, attack
// energy, amp, stereo position, bass and drum events.
import assert from 'node:assert/strict';
import {writeFileSync as write} from 'node:fs';
import {rate,normalize,rms,lu} from '../pressure/common.mjs';
import {at,kitScore} from '../groove/score.mjs';
import {bass} from '../groove/players.mjs';
import {amp} from '../groove/amp.mjs';
import {renderKit} from '../pressure/drums.mjs';
import {eq} from '../pressure/amp.mjs';
import {wav} from '../song/wave.mjs';
import {measure} from '../../tools/loudness.mjs';
import {out,pitch} from './bank.mjs';
import {strike} from './strings.mjs';

const length=5*rate;
const plan=[[3,0,28,5,1],[3,6,28,1.75,.74],[3,10,30,5,.92],
  [4,0,30,3.9,1],[4,5,28,1.5,.78],[4,8,28,6,.96]];
const origin=at(3)-4800;
const events=plan.map(([bar,i,n,d,v])=>({bar,i,n:n+12,d,v,ms:0,art:'chord'}));
const b=bass(events,at(6)).pcm.slice(origin,origin+length);
const k=kitScore().filter(h=>[3,4].includes(h.bar)&&h.lane!=='K')
  .map(h=>({...h,frame:h.frame-origin}));
for(const [bar,i,,,v] of plan)k.push({bar,i,lane:'K',v,limb:'RF',frame:at(bar,i)-origin});
const kit=normalize(renderKit(k.sort((a,b)=>a.frame-b.frame),length),-24.7);
const floor=normalize([b,b],-26.6)[0];
const reel=[[],[],[]],rows=[];
for(const ids of [['C0','C1','C2','C2','C3','C0'],['E0','E2','Fs1','Fs1','E1','E3']]){
  const track=new Float32Array(length);
  const notes=plan.map(([bar,i,n,d,v],j)=>{
    const start=at(bar,i)-origin,stop=at(bar,i+d)-origin;
    const row=strike(track,{start,stop,n,force:v},ids[j]);
    const g=.08*v/rms(track,start,4320);
    for(let q=start-144;q<stop;q++)track[q]*=g;
    return row;
  });
  const dry=eq(track,['hp',35,.70]);
  const voice=amp(dry,0);
  const y=normalize([voice,voice],-21.7);
  const band=kit.map((ch,c)=>ch.map((v,i)=>v+floor[i]+y[c][i]));
  const filtered=eq(track,['lp',250,.72]);
  for(const n of notes)n.body=pitch(filtered,n.start+3840,80);
  rows.push(notes);
  for(const [mode,x] of [[dry,dry],[voice,voice],band].entries()){
    const cut=normalize(x,-23);
    assert.ok(Math.abs(lu(cut)+23)<.01);
    reel[mode].push(cut);
  }
}
const result=[0,1].map(c=>{
  const x=new Float32Array(33*rate);
  reel.flat().forEach((y,j)=>x.set(y[c],j*5.5*rate));
  return x;
});
const m=measure(result,rate);
console.log(rows.map(r=>r.map(n=>n.body)),m.truePeakDBTP);
assert.ok(m.truePeakDBTP< -1);
write(out+'04 Register.wav',wav(result,'Local E1 and F sharp 1 comparison',
  'FSBS Direct, minus_28_and_falling 557299 and cabled_mess 525010 CC0, DRSKit and EG-IPT. Local checking only.'));
write(out+'register.json',JSON.stringify({rows,m},null,2));
