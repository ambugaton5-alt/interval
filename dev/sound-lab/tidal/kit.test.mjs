import test from 'node:test';
import assert from 'node:assert/strict';
import {timeline,song} from './chart.mjs';
import {kit,kicks} from './kit.mjs';

const {bars,clock,rate}=timeline();
const score=kit(bars,rate);
const at=n=>score.filter(e=>e.bar===n);
const pattern=(n,lane,threshold=0)=>at(n).filter(e=>e.lane===lane&&e.v>=threshold).map(e=>e.slot);

test('Tidal Lock counts four and keeps the bass and drummer on the same attacks',()=>{
  assert.deepEqual(at(0).map(e=>e.frame),[0,1,2,3].map(clock));
  assert.ok(at(0).every(e=>e.lane==='H'));
  for(const b of bars)assert.deepEqual(pattern(b.bar,'K'),kicks(b));
  for(const b of [1,2,33,34])assert.equal(at(b).length,0);
  assert.ok(at(16).every(e=>e.slot<=6));
  assert.ok(at(32).every(e=>e.slot<=10));
  assert.deepEqual(at(48).map(e=>[e.slot,e.lane]),[[0,'K'],[0,'C0']]);
});

test('The chorus keeps two and four through both passes and the hook survives 7/8',()=>{
  for(const start of [17,37]){
    for(let n=start;n<start+8;n++){
      assert.deepEqual(pattern(n,'S',.75),[4,12]);
      for(const slot of [0,6,10])assert.ok(pattern(n,'K').includes(slot));
    }
  }
  for(let n=25;n<=32;n++){
    const groups=bars[n-1].groups;
    const accents=groups.map((_,i)=>groups.slice(0,i).reduce((slot,g)=>slot+2*g,0));
    assert.deepEqual(pattern(n,'K').slice(0,3),accents);
    assert.equal(pattern(n,'S',.7)[0],6);
    assert.ok(at(n).every(e=>e.slot<14));
  }
  for(let n=45;n<=47;n++){
    assert.deepEqual(pattern(n,'S'),[8]);
    assert.deepEqual(pattern(n,'K'),[0,6,10]);
  }
  const backbeat=n=>at(n).find(e=>e.lane==='S'&&e.slot===4);
  assert.ok(backbeat(5).v<backbeat(17).v&&backbeat(17).v<backbeat(37).v);
  assert.deepEqual(pattern(17,'B'),[]);
  assert.deepEqual(pattern(37,'B'),[6,10]);
});

test('Each limb has time to travel, hats close and tempo changes leave every gesture in its bar',()=>{
  for(const tempo of [90,song.tempo,128])for(const rate of [44100,48000]){
    const {bars,clock}=timeline({...song,tempo},{rate});
    const notes=kit(bars,rate,clock);
    if(tempo===song.tempo&&rate===48000)assert.deepEqual(notes,score);
    const last=new Map();
    for(const [i,e] of notes.entries()){
      assert.ok(e.frame>=(notes[i-1]?.frame??0));
      assert.ok(e.v>0&&e.v<=1&&Number.isInteger(e.slot)&&e.slot>=0);
      const cell=bars[e.bar-1];
      const start=cell?.beat??0;
      assert.ok(e.slot<(cell?.slots??16));
      assert.ok(Math.abs(e.frame-clock(start+e.slot/4))<.012*rate);
      if(cell)assert.ok(e.frame>=cell.cells[0].frame&&e.frame<cell.cells.at(-1).endFrame);
      assert.ok(e.lane==='K'?e.limb==='RF':e.lane==='P'?e.limb==='LF':['LH','RH'].includes(e.limb));
      if(last.has(e.limb))assert.ok(e.frame-last.get(e.limb)>.11*rate);
      last.set(e.limb,e.frame);
    }
    const hats=notes.filter(e=>['O','H','P'].includes(e.lane));
    for(const [i,e] of hats.entries())if(e.lane==='O'){
      const next=hats[i+1];
      assert.equal(next.lane,'P');
      assert.equal(next.bar,e.bar);
      assert.equal(next.slot,e.slot+1);
    }
  }
});
