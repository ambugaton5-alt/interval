// Print each amp through the written gaps, keeping the pickup travel,
// amp decay and the break for the fingers. No note-by-note levelling.
import assert from 'node:assert/strict';
import {writeFileSync,mkdirSync} from 'node:fs';
import {guitars} from './guitars.mjs';
import {render} from '../connected/hand.mjs';
import {clean,rhythm} from '../connected/studio.mjs';
import {tone} from '../source-study/tone.mjs';
import {eq} from '../pressure/amp.mjs';
import {inputHashes,lu,db,sha} from '../pressure/common.mjs';
import {frame,slotOf,frames} from './clock.mjs';

const reamp=process.argv.includes('--gain');
const out=reamp?'dev/sound-lab/out/06/gain/':'dev/sound-lab/out/06/undertow/';
const routing={riff:'rhythm',chords:'rock',answer:'blues',rise:'edge',lead:'lead'};
const revised=reamp?await import('../gain/drive.mjs'):null;
mkdirSync(out,{recursive:true});
const score=guitars(),scoreHash=sha(JSON.stringify(score));
const [a,b]=score.map(render);
const programs=[];
const where=bar=>bar===1?0:bar===33?frames:frame(slotOf(bar,-.8));
function write(name,x){
  const b=Buffer.from(x.buffer,x.byteOffset,x.byteLength);
  writeFileSync(out+name+'.f32',b);
  return sha(b);
}
async function section(src,name,first,end,amp){
  const start=where(first),stop=where(end);
  if(stop<frames)assert.ok(src.di.subarray(stop-240,stop+240).every(x=>Math.abs(x)<.00001),name);
  const input=src.di.slice(start,Math.min(stop+12000,frames));
  input.fill(0,stop-start);
  const voice=reamp?routing[name]:null;
  const output=voice?await revised.drive(input,voice):await amp(input);
  const level=lu([output,output]);
  assert.ok(Number.isFinite(level));
  const signal=output.map(x=>x*db(-22-level));
  const digest=write(name,signal);
  programs.push({name,start,stop,level,digest,...(reamp?{voice:voice??'clean',
    pickup:sha(Buffer.from(input.buffer))}:{})});
  console.log(name,first,end,level.toFixed(2));
}
const edge=x=>tone(x,false);
// A compressor before the pedal lets the tail of the high G keep
// driving the amp. Fast peak detection catches the next picked note.
function sustain(x){
  let peak=0,gain=1;
  return x.map(v=>{
    peak=Math.max(Math.abs(v),peak*.99938);
    const target=Math.min(4.8,(.142/(.001+peak))**.72);
    gain+=(target-gain)*(target>gain?.00065:.024);
    return v*gain;
  });
}
const singing=async x=>eq(await tone(sustain(x),true),['hp',134,.72],
  ['peak',1260,.86,.6],['high',2710,.7,-1.7],['lp',5600,.73]);
await section(a,'opening',1,9,clean);
await section(a,'riff',9,17,rhythm);
await section(a,'rise',17,21,edge);
await section(a,'chords',21,28.625,rhythm);
await section(a,'close',28.625,33,clean);
await section(b,'answer',10,17,edge);
await section(b,'lead',20,29,singing);
const takes=[a,b].map(x=>x.notes);
writeFileSync(out+'amps.json',JSON.stringify({scoreHash,programs,takes,inputHashes},null,2));
