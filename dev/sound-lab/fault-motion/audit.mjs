import {readFileSync as read,writeFileSync as write} from 'node:fs';
import assert from 'node:assert/strict';
import {out,names,pcm} from './render.mjs';
import {credits} from '../fault-ab/render.mjs';
import {plan} from './hands.mjs';
import {metal} from '../human/metal.mjs';
import {at,rate} from '../living/clock.mjs';
import {sha} from '../pressure/common.mjs';

const report=JSON.parse(read(out+'results.json')),data=[],peaks=[];
const piece=metal(),hands=[0,1].map(c=>plan(piece,c,true));
for(const c of [0,1]){
  const old=plan(piece,c,false),line=hands[c];
  assert.equal(line.length,150);
  assert.deepEqual(line.map(n=>n.start),old.map(n=>n.start));
  assert.deepEqual(line.map(n=>n.strings[0].id),old.map(n=>n.strings[0].id));
  assert.equal(old.filter(n=>n.strings.some(s=>s.brush)).length,39);
  assert.equal(line.filter(n=>n.strings.some(s=>s.brush)).length,1);
  assert.equal(line.filter(n=>n.up).length,16);
  for(const [j,n] of line.entries()){
    const next=line[j+1];
    assert.ok(n.start<n.release&&n.release<n.end&&(!next||n.end<next.start));
    if(n.art==='pickup')assert.ok(n.up&&!next.up&&old[j+1].up);
    assert.ok(n.strings.every(s=>old[j].strings.some(t=>t.id===s.id&&t.pitch===s.pitch)));
  }
  assert.ok(line.findLast(n=>n.bar===24).end<at(24,8));
}
let paired=0;
const right=new Map(hands[1].map(n=>[16*n.bar+n.i,n]));
for(const l of hands[0]){
  const r=right.get(16*l.bar+l.i);
  if(!r)continue;
  paired++;
  assert.ok(!l.strings.some(s=>r.strings.some(t=>t.id===s.id)));
}
assert.equal(paired,142);
const windows=hands[0].filter(n=>n.bar===24).map(l=>{
  const r=right.get(16*l.bar+l.i);
  return [l.start-at(1),r.start-at(1),l.end-l.start,r.end-r.start];
});
function rmsDb(pair,start,end){
  let sum=0;
  for(const ch of pair)for(let i=start;i<end;i++)sum+=ch[i]**2;
  return +(10*Math.log10(sum/(2*(end-start)))).toFixed(2);
}
const measurements={paired,bar24ms:windows.map(x=>x.slice(2).map(t=>t/48)),levels:{}};
let quiet;
for(const [id,name] of names.entries()){
  const audio=read(out+name+'.mp3');
  const rec=report.tracks[name];
  assert.equal(rec.mp3,sha(audio));
  assert.equal(rec.wav,sha(read(out+name+'.wav')));
  assert.ok(rec.fidelity.every(c=>c>.9999));
  assert.ok(Math.abs(rec.check.integratedLUFS+20)<.01&&rec.check.truePeakDBTP< -1);
  data.push(audio.toString('base64'));
  const pair=pcm(out+name+'.wav');
  if(id<3){
    assert.ok(rmsDb(pair,37*rate,42*rate)<-110);
    measurements.levels[name]=windows.map(([a,b])=>{
      const t=Math.min(a,b);
      return [rmsDb(pair,t,t+80*48),rmsDb(pair,t+80*48,t+170*48)];
    });
  }else{
    const duet=pair.map(ch=>sha(ch.subarray(37*rate,42*rate)));
    quiet??=duet;
    assert.deepEqual(duet,quiet);
  }
  const [l,r]=pair;
  peaks.push(Array.from({length:420},(_,k)=>{
    let peak=0;
    for(let i=Math.floor(k*l.length/420);i<Math.floor((k+1)*l.length/420);i++)
      peak=Math.max(peak,Math.abs(l[i]),Math.abs(r[i]));
    return Math.round(48*Math.min(1,(peak/.68)**.65));
  }));
}
assert.equal(sha(read(out+'00 Three passes.mp3')),report.preview.audio.mp3);
console.log(JSON.stringify(measurements));
write(out+'audit.json',JSON.stringify(measurements,null,2));
const html=read(new URL('../fault-ab/player.html',import.meta.url),'utf8');
write(out+'The Seventh Fault - Three passes.html',html.replace('/*AUDIO*/',JSON.stringify(data))
  .replace('/*PEAKS*/',JSON.stringify(peaks)).replace('<!--CREDIT-->',credits));
