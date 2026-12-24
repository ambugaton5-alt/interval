import assert from 'node:assert/strict';
import {readFileSync as read} from 'node:fs';
import {sha,rate,rms} from '../pressure/common.mjs';
import {kitScore} from '../groove/score.mjs';
import {out,source} from './source.mjs';
import {plan} from './performance.mjs';

const load=name=>JSON.parse(read(out+name+'.json'));
const stats=load('dead'),review=load('review');
assert.ok(load('mix').dead.control<3e-7);
for(const [name,{file,windows}] of Object.entries(review)){
  for(const ext of ['wav','mp3'])assert.equal(file[ext],sha(read(out+name+'.'+ext)));
  assert.ok(file.fidelity.every(v=>v>.998)&&file.check.truePeakDBTP< -1);
  assert.ok(read(out+name+'.mp3').includes('DRSKit'));
  if(windows)assert.ok(windows.every(w=>Math.abs(w.decoded+23)<.05));
  else{
    assert.ok(Math.abs(file.check.integratedLUFS+20.5)<.05);
    assert.ok(Math.abs(file.check.monoDeltaLU)<1);
  }
  console.log(name,read(out+name+'.mp3').length);
}
assert.equal(stats.pulse.accentDB.length,23);
assert.ok(stats.pulse.accentDB.every(v=>v>0));
assert.ok(stats.pulse.lagMs[0]>=-2&&stats.pulse.lagMs[1]<=12);
assert.equal(stats.palms[0].length,67);
for(const [i,e] of stats.palms[0].entries()){
  const other=stats.palms[1][i];
  assert.deepEqual([other.bar,other.i],[e.bar,e.i]);
  assert.notEqual(e.strings[0].id,other.strings[0].id);
}
for(const name of ['dead','feels']){
  const {events,ledger,bank}=load(name+'Drums');
  assert.equal(bank,'rock');
  assert.equal(ledger.length,events.length);
  assert.deepEqual(events,plan(name==='dead'?null:JSON.parse(read('dev/sound-lab/out/low-strings/study.json')).hits));
  const played={},time={};
  for(const [i,e] of ledger.entries()){
    assert.equal(e.frame,events[i].frame);
    assert.notEqual(played[e.lane],e.id);
    played[e.lane]=e.id;
    const limb=events[i].limb;
    if(limb in time)assert.ok(e.frame-time[limb]>rate*.09);
    time[limb]=e.frame;
  }
  for(const key of [name,name+'Drums'])for(const [file,hash] of Object.entries(load(key).hashes)){
    assert.equal(hash,sha(read(out+file)));
  }
}
const prev=JSON.parse(read('dev/sound-lab/out/balance/kit.json')).ledger.filter(h=>h.l==='K'&&h.frame===h.begin);
const earlier=kitScore().filter(e=>e.lane==='K');
assert.deepEqual(earlier.map(e=>e.frame),prev.map(e=>e.frame));
const old=prev.map((e,i)=>({...earlier[i],id:e.offset})),fresh=load('deadDrums').ledger.filter(h=>h.lane==='K');
const sets=rows=>[0,3,6,10,12].map(i=>{
  const seq=rows.filter(e=>e.i===i);
  return [i,seq.length,new Set(seq.map(e=>e.id)).size];
});
function body(name,rows){
  // Compare source takes without playback gain, tuning or bus processing.
  const pool=source(name).K;
  const values=rows.map(e=>{
    const {x,contact}=pool.find(s=>s.id===e.id);
    const window=j=>Math.hypot(...x.map(ch=>rms(ch,contact+j,4800)));
    return 20*Math.log10(window(4800)/window(0));
  }).sort((a,b)=>a-b);
  console.log(name,rows.length,new Set(rows.map(e=>e.id)).size,sets(rows),values[values.length>>1]);
}
body('metal',old);body('rock',fresh);
assert.ok(sets(fresh).every(([i,n,count])=>count>=5));
assert.ok(new Set(fresh.map(e=>e.id)).size>=10);
