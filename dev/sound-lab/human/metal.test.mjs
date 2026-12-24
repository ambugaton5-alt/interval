import test from 'node:test';
import assert from 'node:assert/strict';
import {metal} from './metal.mjs';
import {guitarBars} from './wall.mjs';
import {hands} from '../living/heel.mjs';
import {at,rate} from '../living/clock.mjs';

test('eight rotations cross seven bars of four, then return under the longer piano line',()=>{
  const {events,riff,meter}=metal();
  const hook=from=>riff.filter(n=>n.b>=from&&n.b<from+28);
  const first=hook(4),last=hook(96);
  assert.equal(meter,4);
  assert.deepEqual(events.filter(e=>e.part==='piano'&&e.b<4).map(e=>e.midi),[48,60,67,66,63,62]);
  assert.equal(first.length,56);
  for(let turn=0;turn<8;turn++){
    const row=first.slice(turn*7,turn*7+7);
    assert.deepEqual(row.map(e=>(e.b-4-3.5*turn)*4),[0,2,3,6,8,10,12]);
    assert.deepEqual(row.map(e=>e.midi),[36,36,43,42,36,39,turn%2?37:38]);
  }
  assert.deepEqual(last.map(e=>[e.b-96,e.midi]),first.map(e=>[e.b-4,e.midi]));
  assert.notDeepEqual(last.map(e=>e.art),first.map(e=>e.art));
  for(const start of [4,96]){
    const snare=events.filter(e=>e.lane==='S'&&e.b>=start&&e.b<start+28);
    // A snare on three, or on two and four, regardless of riff rotation.
    for(let b=start;b<start+28;b+=4){
      const hits=snare.filter(e=>e.b>=b&&e.b<b+4).map(e=>Math.round(e.b-b));
      assert.deepEqual(hits,hits.length===1?[2]:[1,3]);
    }
  }
});

test('the quartet leaves the piano and bass alone, then makes a full stop',()=>{
  const p=metal();
  assert.deepEqual(p,metal());
  const {events,riff}=p;
  const inDuet=e=>e.b>=64&&e.b<80;
  assert.deepEqual(new Set(events.filter(inDuet).map(e=>e.part)),new Set(['bass','piano']));
  assert.ok(!riff.some(inDuet));
  assert.ok(![...events,...riff].some(e=>e.b<96&&e.b+e.d>94.5));
  assert.equal(riff.at(-1).midi,36);
  assert.equal(events.at(-1).midi,72);
  for(const e of [...events,...riff]){
    assert.ok(e.b>=0&&e.d>0&&e.b+e.d<=p.bars*p.meter);
    assert.ok(e.vel>0&&e.vel<=1);
    if(e.part!=='drums')assert.ok(Number.isInteger(e.midi));
  }
  const bass=events.filter(n=>n.part==='bass');
  for(const [i,n] of bass.entries()){
    assert.ok(n.midi>=24&&n.midi<=55);
    assert.ok(n.d*60/p.bpm>=.096&&n.b+n.d<(bass[i+1]?.b??Infinity));
  }
  const drums=events.filter(e=>e.part==='drums');
  for(const e of drums)assert.match(e.lane,/^(?:[HSRKTMFP]|C[01])$/);
  for(const limb of ['HRCM','TFS','K','P']){
    const hits=drums.filter(e=>limb.includes(e.lane[0]));
    for(let i=1;i<hits.length;i++)assert.ok((hits[i].b-hits[i-1].b)*60/p.bpm>.12);
  }
});

test('the two continuous guitar parts use independent recordings and leave real release space',()=>{
  const p=metal();
  const [left,right]=[0,1].map(side=>hands(guitarBars(p,side),side));
  for(const line of [left,right]){
    assert.equal(line.length,p.riff.length);
    assert.ok(line.some(e=>e.slide)&&line.some(e=>e.palm));
    for(const [j,n] of line.entries()){
      assert.ok(n.start<n.release&&n.release<n.end);
      assert.ok(n.end<(line[j+1]?.start??at(p.bars+1)));
      assert.ok(n.end<at(17)||n.start>=at(21,0,-15));
    }
  }
  let together=0;
  for(const [i,l] of left.entries()){
    const r=right[i];
    assert.ok(l.strings.every(x=>r.strings.every(y=>x.id!==y.id)));
    if(l.bar===r.bar&&l.i===r.i){
      together++;
      assert.ok(l.start!==r.start&&Math.abs(r.start-l.start)<=.011*rate);
    }
  }
  assert.equal(together,142);
  assert.equal(at(p.bars+1)-at(1),Math.round(p.bars*p.meter*60/p.bpm*rate));
});
