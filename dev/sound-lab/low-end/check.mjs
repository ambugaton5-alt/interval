import assert from 'node:assert/strict';
import {readFileSync as read} from 'node:fs';
import {sha,rms} from '../pressure/common.mjs';
import {pcm} from '../fault-motion/render.mjs';
import {at,strokes} from '../groove/score.mjs';
import {timing} from '../groove/check.mjs';

const out='dev/sound-lab/out/low-end/';
const fault=JSON.parse(read(out+'fault.json')),dead=JSON.parse(read(out+'dead.json'));
function verify(name,print){
  for(const ext of ['wav','mp3'])assert.equal(sha(read(out+name+'.'+ext)),print[ext]);
  assert.ok(print.check.truePeakDBTP< -1&&print.fidelity.every(v=>v>.998));
}
assert.equal(Object.keys(fault.variants).length,4);
assert.equal(fault.times.length,13);
for(const [name,row] of Object.entries(fault.variants)){
  for(const [label,file] of [['Band',row.band],['Guitars',row.guitars]]){
    verify(name+' - '+label,file);
    assert.ok(Math.abs(file.check.integratedLUFS+20)<.05);
  }
  assert.ok(row.gap< -100&&row.bare< -100);
}
assert.ok(fault.controlError<3e-7&&dead.controlError<3e-7);
assert.equal(dead.introError,0);
assert.ok(dead.attackLow[1]<dead.attackLow[0]);
for(const [name,print] of Object.entries(dead.files)){
  verify(name,print);
  if(dead[name])assert.ok(dead[name].every(x=>Math.abs(x+20.5)<.05));
  else assert.ok(Math.abs(print.check.integratedLUFS+20.5)<.05);
}
for(const key of ['stereoPulse','monoPulse']){
  const accents=dead.tests.balance[key].accentDB;
  assert.equal(accents.length,23);
  assert.ok(accents.every(x=>x>0));
}
// The legacy measure follows half the loudest 1 ms within the window.
// Retain it alongside earlier threshold crossings to expose onset vs swell.
const pair=pcm(out+'13 Hands.wav');
const attacks=timing(pair,strokes().filter(e=>e.bar<25));
for(const fraction of [.1,.2,.25,.35,.5]){
  const lags=attacks.map(e=>{
    const [l,r]=pair.map(ch=>{
      const values=Array.from({length:95},(_,i)=>rms(ch,at(e.bar,e.i)+(i-15)*48,48));
      const threshold=Math.max(...values)*fraction;
      return values.findIndex(v=>v>=threshold)-15;
    });
    if(fraction===.5)assert.equal(r-l,e.lag);
    return r-l;
  }).sort((a,b)=>a-b);
  console.log(fraction,lags.length,[lags[0],lags[lags.length>>1],lags.at(-1)],
    'outside -2..12 ms',lags.filter(v=>v< -2||v>12).length);
}
console.log('Verified both sessions. Review the half-peak timing spread by ear.');
