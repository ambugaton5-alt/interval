// Room to Breathe. Six bars, one clean electric guitar. Only the dry
// samples reach the listener. Do not export the score to the rehearsal.
import assert from 'node:assert/strict';
import {mkdirSync,writeFileSync} from 'node:fs';
import {contacts} from '../lines/guitar.mjs';
import {render} from '../connected/hand.mjs';
import {clean} from '../connected/studio.mjs';
import {rate,normalize} from '../pressure/common.mjs';
import {Ear} from '../recognition/ear.mjs';

// Beat in bar, pitch, length, pick weight and placement in milliseconds.
// The open fifth and falling third come back an octave higher. After a
// breath on the ninth, a soft pickup brings the line back to D.
const bars=[
  [[0,50,.45,.78,0],[.5,57,.37,.55,11],[1,62,.89,.71,4],
   [2,65,.43,.75,-4],[2.5,64,.33,.48,8],[3,62,.46,.65,3],[3.5,57,.35,.51,13]],
  [[0,64,.76,.74,1],[2.5,57,.37,.39,11],[3,60,.45,.54,2],[3.5,61,.36,.49,10]],
  [[0,62,.87,.73,-3],[1,57,.36,.54,6],[1.5,60,.35,.52,14],
   [2,62,.42,.73,0],[2.5,65,.41,.64,12],[3,64,.73,.58,2]],
  [[0,62,.38,.75,-2],[.5,69,.38,.59,9],[1,72,.65,.81,-1],
   [1.75,69,.17,.56,7],[2,67,.4,.67,1],[2.5,65,.39,.53,9],[3,64,.45,.73,-4],[3.5,65,.37,.61,7]],
  [[0,67,.41,.77,-3],[.5,69,.37,.64,8],[1,72,.39,.83,-4],[1.5,73,.35,.68,6],
   [2,74,.8,.94,-5],[3,77,.43,.89,0],[3.5,76,.33,.64,10]],
  [[0,74,.86,.85,2],[1,69,.43,.63,5],[1.5,65,.38,.55,12],
   [2,62,1.13,.78,3]]
];
// Integrate the changing pulse once, including fractional note releases.
const clock=[.24];
for(let b=0;b<24;b++)clock.push(clock[b]+60/Math.min(120,108+Math.max(0,b-7)));
const time=b=>clock[Math.floor(b)]+(b%1)*(clock[Math.ceil(b)]-clock[Math.floor(b)]);
const hits=bars.flatMap((bar,i)=>bar.map(([beat,n,d,v,ms])=>{
  const b=4*i+beat,frame=Math.round(rate*(time(b)+ms/1000));
  return {n,frame,endFrame:Math.round(rate*time(b+d)),v,d:d*4,slot:b*4};
}));
const seconds=clock.at(-1)+.16;
const {di:dry}=render({events:contacts(hits,rate),seconds});
const ear=new Ear(rate),log=[];
for(let i=0;i<dry.length;i+=128)log.push(...ear.push(dry.subarray(i,i+128)));
const heard=log.filter(e=>e.k==='on');
for(const {frame,n} of hits){
  const note=heard.find(e=>Math.abs(e.t-frame/rate)<.025);
  assert.equal(note?.midi,n,'Check pick at '+(frame/rate).toFixed(3));
}
assert.equal(heard.length,hits.length);
const ending=log.at(-1),breath=log[15],pickup=log[16];
assert.equal(ending.k,'off');
assert.equal(breath.k,'off');
assert.equal(pickup.k,'on');
console.log({picks:heard.length,breath:breath.t,pickup:pickup.t,soft:pickup.vel,
  space:pickup.t-breath.t,release:ending.t,downbeat:clock.at(-1),seconds:dry.length/rate});
const speaker=await clean(dry);
const [amp]=normalize([speaker,speaker],-20);
const out='dev/sound-lab/out/anticipation/';
mkdirSync(out,{recursive:true});
for(const [name,x] of Object.entries({dry,amp})){
  assert.ok(x.every(Number.isFinite));
  writeFileSync(out+'turn-'+name+'.f32',Buffer.from(x.buffer,x.byteOffset,x.byteLength));
}
