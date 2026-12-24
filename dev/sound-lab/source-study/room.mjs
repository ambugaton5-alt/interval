// LOCAL ONLY. Four performances from the approved archive. Match each
// set of four paths, preserving all the dynamics inside each excerpt.
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {measure} from '../../tools/loudness.mjs';
import {sha,db,lu,rate,mul} from '../pressure/common.mjs';
import {out,json,pair,sequence,sources} from './listen.mjs';
import {tone} from './tone.mjs';

const choices=[
  ['02',0,14.7,'Low strings','Follow the changing pick attacks and the slides between the bass notes.'],
  ['07',.45,13.5,'Sustain','Listen for movement in the pitch and the space between the phrases.'],
  ['09',.4,15.2,'Voices','Listen to how the upper notes overlap as the lower part changes.'],
  ['11',0,21.12,'Hard stops','This take plays 6 dB quieter to leave room for the hand stops. Listen to the last chord die away.']
];
const clips=[],levels=[],review=[];
const peak=x=>x.reduce((m,v)=>Math.max(m,Math.abs(v)),0);
const credits=sources+' Sire T7. Orange CR-12 with ECM8000. Reamped through local processing and RiffSmith Clean by Matt Hartman (MIT).';
const recordings=json('pairs');
for(const [tag,start,seconds,name,detail] of choices){
  const row=recordings.find(r=>r.tag===tag);
  const {x,y}=pair(row);
  // Preserve an uninterrupted stretch. Let the two processor passes
  // run against the actual preceding input before making the cut.
  const a=Math.round(start*rate),b=a+Math.round(seconds*rate);
  assert.ok(b<=x.length&&y.length===x.length);
  const feed=x.subarray(0,b);
  const takes=[x,y,await tone(feed,false),await tone(feed,true)].map(input=>{
    const z=input.slice(a,b);
    for(let i=0;i<z.length;i++)z[i]*=Math.min(1,i/64,(z.length-i-1)/5200);
    return z;
  });
  const loud=takes.map(ch=>lu([ch,ch]));
  const goal=Math.min(-22,...takes.map((ch,i)=>loud[i]+20*Math.log10(.715/peak(ch))));
  const tracks=takes.map((ch,i)=>{
    const dst=mul(ch,db(goal-loud[i]));
    const scale=peak(dst)/32766;
    const bits=Int16Array.from(dst,v=>Math.round(v/scale));
    const encoded=Float32Array.from(bits,v=>v*scale);
    const m=measure([encoded,encoded],rate);
    levels.push({tag,path:i,lufs:m.integratedLUFS,peak:m.truePeakDBTP});
    assert.ok(m.truePeakDBTP< -1&&Math.abs(goal-m.integratedLUFS)<.16);
    if(i>=2)review.push(encoded.slice(rate,rate*6));
    return {pcm:Buffer.from(bits.buffer).toString('base64'),scale};
  });
  clips.push({name,detail:'P3 · Take '+tag+' · '+detail,seconds,tracks});
}
const data=JSON.stringify({clips,credits});
assert.ok(!/<\/script/i.test(data));
const template=readFileSync(new URL('page.html',import.meta.url),'utf8');
const result=template.replace('BANK_JSON',()=>data);
const hash=sha(result);
writeFileSync(out+'Interval-Guitar-Room.html',result);
writeFileSync(out+'room.json',JSON.stringify({hash,choices,levels},null,2));
sequence(review,'room-preview',5,credits);
console.table(levels);
console.log(hash);
