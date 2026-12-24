import assert from 'node:assert/strict';
import {readFileSync as read} from 'node:fs';
import {rate,sha} from '../pressure/common.mjs';
import {align} from './production.mjs';
import {out,modes} from './render.mjs';
import {json} from '../ensemble-heavy/mix.mjs';
import {at} from '../groove/score.mjs';

const load=name=>JSON.parse(read(out+name+'.json'));
for(const name of ['dead','feels']){
  const {events,ledger}=json(name+'Drums');
  const test=load(name);
  assert.deepEqual(test.Room.events,ledger);
  const adjusted=align(events,name==='dead'?0:at(3)-7200);
  const position=h=>[h.bar,h.i,h.lane,h.v,h.limb].join('/');
  assert.deepEqual(adjusted.map(position).sort(),events.map(position).sort());
  const limbs={};
  for(const h of adjusted){
    if(h.limb in limbs)assert.ok(h.frame-limbs[h.limb]>.09*rate);
    limbs[h.limb]=h.frame;
  }
  for(const m of modes.slice(1)){
    const t=test[m],last={};
    assert.equal(t.events.length,events.length);
    for(const [i,h] of t.events.entries()){
      assert.equal(h.frame,adjusted[i].frame);
      assert.equal(h.lane,adjusted[i].lane[0]);
      assert.notEqual(last[h.lane],h.id);
      last[h.lane]=h.id;
    }
    assert.ok(t.takes>=10&&t.snareLag>0&&t.snareLag<test.Room.snareLag);
    assert.ok(t.warmth>test.Room.warmth+3&&t.kickTail<test.Room.kickTail-5);
    assert.ok(Math.abs(t.kitLU-test.Room.kitLU)<.05&&Math.abs(t.mono)<1);
    console.log(name,m,t.events.length,'events',t.takes,'kicks');
  }
  assert.ok(test.Close.kickTail<test.Punch.kickTail-4);
}
const masters=load('review');
assert.equal(Object.keys(masters).length,5);
for(const [name,{file,windows}] of Object.entries(masters)){
  for(const ext of ['mp3','wav'])assert.equal(file[ext],sha(read(out+name+'.'+ext)));
  assert.ok(read(out+name+'.mp3').includes('DRSKit'));
  assert.ok(file.check.truePeakDBTP< -1&&file.fidelity.every(r=>r>.998));
  if(windows){
    assert.deepEqual(windows.map(w=>w.mode),modes);
    assert.ok(windows.every((w,i)=>w.start===10*i&&Math.abs(w.level+23)<.05));
  }else assert.ok(Math.abs(file.check.integratedLUFS+20.5)<.05&&Math.abs(file.check.monoDeltaLU)<1);
  console.log(name,'ok');
}
