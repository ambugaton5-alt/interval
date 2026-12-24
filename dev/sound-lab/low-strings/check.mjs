import assert from 'node:assert/strict';
import {readFileSync as read} from 'node:fs';
import {sha} from '../pressure/common.mjs';
import {out} from './bank.mjs';
import {at} from '../groove/score.mjs';

const report=name=>JSON.parse(read(out+name+'.json'));
const session=report('dead'),study=report('study'),register=report('register');
const {original,retuned,recorded}=session.tests;
assert.ok(session.controlError<3e-7);
for(const item of [original,retuned,recorded]){
  for(const p of [item.pulse,item.stereoPulse,item.monoPulse]){
    assert.equal(p.accentDB.length,23);
    assert.ok(p.accentDB.every(x=>x>0));
  }
  assert.ok(item.pulse.lagMs[0]>=-2&&item.pulse.lagMs[1]<=12);
}
const schedule=row=>row.changes.map(({bar,i,n,start,stop,slide})=>[bar,i,n,start,stop,slide]);
assert.deepEqual(schedule(retuned),schedule(recorded));
assert.equal(recorded.changes.length,16);
for(const x of recorded.changes){
  assert.ok([28,30].includes(x.root)&&Math.abs(x.shift)<2);
  assert.equal(x.n,({6:27,12:31,14:29})[x.i]);
  assert.ok(Math.abs(x.start-at(x.bar,x.i))<480);
  if(x.i===12)assert.equal(x.slide.by,-2);
}
assert.ok(retuned.changes.every(n=>n.root===36&&Math.abs(n.shift)>4));
for(const row of register.rows){
  assert.equal(row.length,6);
  for(const {n,body:[f,r]} of row){
    const cents=1200*Math.log2(f/440)-100*(n-69);
    assert.ok(Math.abs(cents)<15&&r>.9);
  }
}
assert.equal(study.tempo,108);
assert.deepEqual(study.cues.map(x=>Math.round(x)),[0,9,18,27]);
assert.ok(study.notes.some(n=>n.id==='shortA')&&study.notes.some(n=>n.id==='shortB'));
assert.ok(study.notes.every((n,i,x)=>n.stop>n.start&&(!i||x[i-1].stop<n.start-144)));
for(const [name,row] of Object.entries({...session.files,'05 Three feels':study.print})){
  for(const ext of ['wav','mp3'])assert.equal(sha(read(out+name+'.'+ext)),row[ext]);
  const data=read(out+name+'.mp3');
  for(const id of ['525010','557299'])assert.ok(data.includes(id));
  assert.ok(row.fidelity.every(v=>v>.998)&&row.check.truePeakDBTP< -1);
  assert.ok(Math.abs(row.check.monoDeltaLU)<1.6);
  const levels=session[name]??[row.check.integratedLUFS];
  assert.ok(levels.every(x=>Math.abs(x+20.5)<.05));
  console.log(name,data.length,row.check.integratedLUFS,row.check.truePeakDBTP);
}
