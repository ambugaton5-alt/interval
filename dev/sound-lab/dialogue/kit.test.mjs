import test from 'node:test';
import assert from 'node:assert/strict';
import {frameClock} from '../openings/score.mjs';
import {kit,kicks} from './kit.mjs';

const tempi={pop:112,soul:84,prog:120};
function trial(style,rate=48000){
  const bars=[];
  const clock=frameClock([{beat:0,bpm:tempi[style]}],rate);
  let beat=4;
  for(const section of ['intro','verse','lift','hook','break','return','outro']){
    const size=['verse','hook','return'].includes(section)?8:4;
    for(let index=0;index<size;index++){
      const group=style==='prog'&&['verse','break'].includes(section)?[3,2,2]:[2,2,2,2];
      bars.push({bar:bars.length+1,index,section,size,style,group,beat,energy:index/(size-1)});
      beat+=group.reduce((a,b)=>a+b)/2;
    }
  }
  const notes=kit(bars,clock,rate);
  function at(section,index,lane){
    const bar=bars.find(b=>b.section===section&&b.index===index).bar;
    return notes.filter(e=>e.bar===bar&&(!lane||e.lane===lane));
  }
  return {bars,clock,notes,at};
}

test('Count, kick agreement, limb travel, hat pedal and last downbeat in all three settings',()=>{
  for(const style of Object.keys(tempi))for(const rate of [44100,48000]){
    const {notes,bars,clock,at}=trial(style,rate);
    assert.deepEqual(notes.filter(e=>!e.bar).map(e=>e.frame),[0,1,2,3].map(clock));
    const prior=new Map();
    for(const [i,e] of notes.entries()){
      assert.ok(e.v>0&&e.v<=1);
      assert.ok(e.frame>=(notes[i-1]?.frame??0));
      assert.ok(e.lane==='P'?e.limb==='LF':e.lane==='K'?e.limb==='RF':['LH','RH'].includes(e.limb));
      if(prior.has(e.limb))assert.ok(e.frame-prior.get(e.limb)>.11*rate,e.limb+' in '+style+' bar '+e.bar);
      prior.set(e.limb,e.frame);
      if(!e.bar)continue;
      const b=bars[e.bar-1];
      const slots=2*b.group.reduce((a,b)=>a+b);
      assert.ok(e.slot>=0&&e.slot<slots&&Number.isInteger(e.slot));
      assert.ok(e.frame>=clock(b.beat)&&e.frame<clock(b.beat+slots/4));
      if(e.lane==='O'){
        const next=notes.slice(i+1).find(x=>['P','O','H'].includes(x.lane));
        assert.equal(next.lane,'P');
        assert.equal(next.bar,e.bar);
        assert.equal(next.slot,e.slot+1);
      }
    }
    for(const b of bars){
      assert.deepEqual(at(b.section,b.index,'K').map(e=>e.slot),kicks(b));
      const foot=kicks(b);
      assert.ok(foot.every((s,i)=>!i||s-foot[i-1]>=2));
    }
    assert.ok(at('intro',0).length<=3&&at('intro',1).length<=4);
    assert.ok(at('outro',3).every(e=>e.slot===0));
    assert.equal(at('outro',3).length,2);
  }
});

test('Pop marks the floor, soul delays its backbeat, prog moves the snare between groups',()=>{
  const pop=trial('pop'),soul=trial('soul'),prog=trial('prog');
  const slots=(t,s,i,l)=>t.at(s,i,l).map(e=>e.slot);
  assert.deepEqual(slots(pop,'verse',0,'K'),[0,6,8]);
  assert.deepEqual(slots(pop,'hook',0,'K'),[0,4,8,12]);
  assert.deepEqual(slots(soul,'verse',0,'K'),[0,7,10]);
  const delay=t=>t.at('verse',0,'S')[0].frame-t.clock(t.bars[4].beat+1);
  assert.ok(delay(soul)>delay(pop));
  assert.deepEqual(slots(prog,'verse',0,'K'),[0,6,10]);
  assert.deepEqual(slots(prog,'verse',0,'S'),[6]);
  assert.deepEqual(slots(prog,'break',0,'S'),[10]);
  assert.deepEqual(slots(prog,'hook',0,'K'),[0,6,12]);
  assert.deepEqual(slots(prog,'hook',0,'S'),[4,12]);
});

test('Resuming a phrase keeps all strokes. Fills stay out of the questions',()=>{
  for(const style of Object.keys(tempi)){
    const {notes,bars,clock,at}=trial(style);
    const from=bars.findIndex(b=>b.section==='hook'&&b.index===3);
    assert.deepEqual(kit(bars.slice(from),clock,48000).filter(e=>e.bar),
      notes.filter(e=>e.bar>=bars[from].bar));
    for(const section of ['verse','hook','return']){
      for(const i of [0,1,4,5])assert.ok(at(section,i).every(e=>!['F','M','T','O'].includes(e.lane)));
      const penultimate=at(section,7);
      assert.ok(penultimate.some(e=>['F','M','T','O'].includes(e.lane)));
    }
  }
});
