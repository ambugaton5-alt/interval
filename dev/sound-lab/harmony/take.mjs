// Room to Breathe, played again. Keep the opening fifth and the returning
// octave. The last D now rings into the next bar on one vibrato take.
import assert from 'node:assert/strict';
import {mkdirSync,writeFileSync} from 'node:fs';
import {contacts} from '../lines/guitar.mjs';
import {render} from '../connected/hand.mjs';
import {clean} from '../connected/studio.mjs';
import {normalize,rate} from '../pressure/common.mjs';

// Beat, pitch, pick weight, placement (ms), lift before the next note
// (ms), touch. Joined notes move the fretting finger without a new pick.
const bars=[
  [[0,50,.71,0,21],[.5,57,.48,12,35,'finger'],[1,62,.66,5,53],
   [2,65,.75,-3,0],[2.5,64,0,9,13,'join'],[3,62,.58,4,37],[3.5,57,.42,17,66,'finger']],
  [[0,64,.67,2,995],[2.5,57,.38,15,57,'finger'],[3,60,.56,5,0],[3.5,61,0,14,29,'join']],
  [[0,62,.67,-1,48],[1,57,.47,8,42,'finger'],[1.5,60,.51,14,16],
   [2,62,.68,1,19],[2.5,65,.63,11,0],[3,64,0,3,76,'join']],
  [[0,62,.69,-2,26],[.5,69,.56,10,17],[1,72,.75,0,36],
   [1.75,69,.54,7,0],[2,67,0,1,14,'join'],[2.5,65,.53,10,42],[3,64,.68,-3,0],[3.5,65,0,8,18,'join']],
  [[0,67,.74,-2,23],[.5,69,.61,9,15],[1,72,.78,-4,0],[1.5,73,0,7,17,'join'],
   [2,74,.9,-4,43],[3,77,.86,-1,0],[3.5,76,0,12,27,'join']],
  [[0,74,.8,3,48],[1,69,.61,8,31],[1.5,65,.53,15,45,'finger'],[2,62,.74,6]]
];

export function phrasing(){
  // Preserve the original acceleration through 120 bpm. Count the rest
  // after the E separately from the short lifts between picked notes.
  const pulse=[.24];
  for(let b=0;b<26;b++)pulse.push(pulse[b]+60/Math.min(120,108+Math.max(0,b-7)));
  const clock=b=>pulse[Math.floor(b)]+(b%1)*(pulse[Math.ceil(b)]-pulse[Math.floor(b)]);
  const frame=t=>Math.round(rate*t);
  const notes=bars.flatMap((bar,i)=>bar.map(([beat,n,v,ms,gap,touch])=>{
    const b=4*i+beat;
    return {n,slot:b*4,v,frame:frame(clock(b)+ms/1000),gap,join:touch==='join',finger:touch==='finger'};
  }));
  for(const [i,e] of notes.entries()){
    const next=notes[i+1];
    e.endFrame=next?next.frame-frame(e.gap/1000):frame(clock(25.6));
    // contacts uses the duration in sixteenths to choose slide speed.
    const beat=Math.floor(e.slot/4);
    e.d=4*(e.endFrame-e.frame)/(rate*(pulse[beat+1]-pulse[beat]));
  }
  return {events:contacts(notes,rate),seconds:clock(26)+.16};
}

// Only the dry signal goes to the listener. The clean speaker runs as
// one uninterrupted amp pass and can be reused for every accompaniment.
export async function take(){
  const {di:dry}=render(phrasing());
  const speaker=await clean(dry);
  const [amp]=normalize([speaker,speaker],-20);
  assert.equal(dry.length,amp.length);
  assert.ok(dry.every(Number.isFinite)&&amp.every(Number.isFinite));
  return {dry,amp};
}

if(import.meta.main){
  const out='dev/sound-lab/out/harmony/';
  const tracks=await take();
  mkdirSync(out,{recursive:true});
  for(const [name,samples] of Object.entries(tracks)){
    writeFileSync(out+'take-'+name+'.f32',Buffer.from(samples.buffer,samples.byteOffset,samples.byteLength));
  }
}
