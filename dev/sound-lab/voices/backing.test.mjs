import test from 'node:test';
import assert from 'node:assert/strict';
import {metal} from './range.mjs';
import {score,step,frames} from './backing.mjs';

test('the bass and kick meet the two guitars. The last low F# has a recorded decay',()=>{
  const {kit,bass}=score();
  const left=metal(),right=metal(1);
  assert.equal(bass.length,27);
  assert.equal(frames,Math.round(16*48000*60/left.bpm)+96000);
  for(const [i,e] of bass.entries()){
    for(const part of [left,right]){
      const pick=part.events.find(g=>g.beat*4===e.slot);
      assert.equal(pick.n,e.zone.root);
      assert.ok(pick.offsetMs<7);
    }
    assert.ok(kit.some(k=>k.slot===e.slot&&k.lane==='K'));
    assert.ok(e.zone.len/32000>e.len*step/48000);
    if(i+1<bass.length)assert.ok(e.slot+e.len<bass[i+1].slot);
  }
  assert.equal(bass.at(-1).zone.root,30);
  assert.ok(bass.at(-1).slot+bass.at(-1).len>64);
});

test('the kit has at most two hands at once and leaves the last chord open',()=>{
  const {kit}=score();
  assert.equal(kit.length,69);
  for(let i=0;i<64;i++){
    const hands=kit.filter(k=>k.slot===i&&k.lane!=='K');
    assert.ok(hands.length<=2);
    assert.equal(new Set(hands.map(k=>k.lane)).size,hands.length);
  }
  assert.ok(kit.every(k=>k.slot<=56&&k.v>0&&k.v<=1));
  assert.deepEqual(kit.filter(k=>k.slot===56).map(k=>k.lane),['K','C0']);
});
