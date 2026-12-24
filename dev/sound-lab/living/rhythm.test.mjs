import test from 'node:test';
import assert from 'node:assert/strict';
import {at,frames,rate} from './clock.mjs';
import {rhythm} from './rhythm.mjs';
import {form} from './form.mjs';

const sections=[[1,'water'],[17,'pocket'],[29,'weight'],[49,'drift'],[65,'rise'],
  [81,'flight'],[101,'glass'],[113,'fault'],[133,'shore']];
const cuts=[48,64,80,100,112,132];
// Deliberately send strokes both sides of the written silences. One
// whole displaced bar has no riff and another is consecutive sixteenths.
const bars=Array.from({length:140},(_,j)=>{
  const bar=j+1,section=sections.findLast(([first])=>first<=bar)[1];
  const root=[36,44,39,46][j%4];
  const slots=['water','glass','shore'].includes(section)||bar===52?[]:
    bar===53?Array.from({length:16},(_,i)=>i):
    section==='drift'?[1,4,7,10,13]:[0,3,5,8,12];
  const riff=slots.map((i,k)=>({i,n:36+(root-36+k)%12,d:k%2 ? .53 : 3.7,
    v:k%2 ? .61 : .95,art:k%2?'pickup':k%4?'palm':'chord'}));
  return {bar,section,root,riff};
});
const {drums,bass}=rhythm(bars);

test('kick and bass follow each sounding riff event under an independent 4/4 pulse',()=>{
  const hit=(bar,lane)=>drums.filter(e=>e.bar===bar&&e.lane===lane);
  for(const {bar,section,riff} of bars){
    if(['water','glass','shore'].includes(section))continue;
    const sounded=riff.filter(e=>!cuts.includes(bar)||e.i<8);
    const kicks=hit(bar,'K'), low=bass.filter(e=>e.bar===bar);
    assert.deepEqual(kicks.map(e=>e.i),sounded.map(e=>e.i));
    assert.deepEqual(low.map(e=>[e.i,e.n]),sounded.map(e=>[e.i,e.n-12]));
    for(const [i,e] of low.entries()){
      const lag=(e.frame-kicks[i].frame)/rate;
      assert.ok(lag>0&&lag<.012);
      if(section==='pocket')assert.ok(lag>.008);
      if(section==='fault')assert.ok(lag<.004);
    }
    if(section==='drift'){
      const hand=drums.filter(e=>e.bar===bar&&e.limb==='RH'&&e.i%4===0);
      assert.deepEqual(hand.map(e=>e.i),bar===64?[0,4]:[0,4,8,12]);
      assert.deepEqual(hit(bar,'S').filter(e=>e.v>.8).map(e=>e.i),bar===64?[4]:[4,12]);
    }
  }
  assert.deepEqual(bass[0].n,24);
  assert.deepEqual(hit(29,'S').map(e=>e.i),[8]);
  assert.deepEqual(hit(65,'S').map(e=>e.i),[4,12]);
  assert.deepEqual(hit(113,'S').map(e=>e.i),[8]);
  assert.deepEqual(rhythm(bars),{drums,bass});
});

test('no competing limbs, orphaned hi-hat or overlapping bass contacts',()=>{
  const last=new Map();
  let open=false,prev=0;
  for(const {frame,v,limb,lane} of drums){
    assert.ok(frame>=prev&&frame<frames&&v>0&&v<=1);
    assert.ok(['K','S','H','P','O','T','M','F','C0','C1','B','R'].includes(lane));
    assert.ok(['RH','LH','RF','LF'].includes(limb));
    assert.ok(frame-(last.get(limb)??-Infinity)>.1*rate,limb+' '+frame);
    last.set(limb,frame);
    if(lane==='O'){assert.ok(!open);open=true;}
    if(lane==='H'||lane==='P')open=false;
    prev=frame;
  }
  assert.ok(!open);
  assert.equal(new Set(bass.map(e=>e.id)).size,bass.length);
  prev=0;
  for(const e of bass){
    assert.ok(e.frame>prev&&e.endFrame<=frames);
    assert.ok(e.v>0&&e.v<=1&&e.n>=23&&e.n<=64);
    assert.ok(e.endFrame-e.frame>=4608&&e.endFrame-e.frame<3.05*rate);
    prev=e.endFrame;
  }
});

test('the rhythm section honours six stops and leaves the ending clear',()=>{
  for(const bar of cuts){
    assert.ok(!drums.some(e=>e.frame>=at(bar,8)&&e.frame<at(bar+1)));
    assert.ok(!bass.some(e=>e.endFrame>at(bar,8)&&e.frame<at(bar+1)));
  }
  assert.ok(drums.at(-1).frame<at(137)&&bass.at(-1).endFrame<at(137));
  assert.ok(drums[0].frame>=at(13)&&bass[0].frame>=at(17));
});

test('recorded bass spans the full form, including the flat II approach and the short gallop',t=>{
  const rows=form();
  const {drums,bass}=rhythm(rows);
  const last=new Map();
  for(const e of drums){
    assert.ok(e.frame-(last.get(e.limb)??-Infinity)>.1*rate,e.limb+' bar '+e.bar);
    last.set(e.limb,e.frame);
  }
  const riffs=rows.flatMap(r=>r.riff.map(e=>[r.bar,e.i,e.n-12]));
  const kicks=drums.filter(e=>e.lane==='K');
  assert.deepEqual(kicks.map(e=>[e.bar,e.i]),riffs.map(([b,i])=>[b,i]));
  const low=bass.filter(e=>rows[e.bar-1].riff.length);
  assert.deepEqual(low.map(e=>[e.bar,e.i,e.n]),riffs);
  for(const [j,e] of bass.entries()){
    assert.ok(e.n>=23&&e.n<=64&&Number.isInteger(e.n),e.id);
    assert.ok(e.endFrame-e.frame>=4608&&e.endFrame-e.frame<rate*3.05,e.id);
    assert.ok(e.frame>(bass[j-1]?.endFrame??0),e.id);
    if(cuts.includes(e.bar))assert.ok(e.endFrame<=at(e.bar,8));
  }
  assert.throws(()=>rhythm([{bar:27,root:37,section:'pocket',riff:[{i:5,n:32,d:2,v:.7}]}]),/Bass range at bar 27/);
  t.diagnostic(JSON.stringify({bars:rows.length,drums:drums.length,bass:bass.length,locked:kicks.length}));
});
