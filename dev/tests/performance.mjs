import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import {performance as compile,coverage,frames} from '../performance/plan.mjs';
import {acousticStudy,heavyRiff,porchLight} from '../performance/studies.mjs';
import {prepareAttacks} from '../performance/recordings.mjs';

const read=file=>readFileSync(new URL('../../'+file,import.meta.url),'utf8');
const bank=id=>JSON.parse(read('inst/'+id+'.json'));
const hd=bank('acoustic-hd');
const path='dev/src/page/band/';
const window={URL,Blob,performance,addEventListener(){},setTimeout(){},clearTimeout(){}};
window.window=window;
vm.runInNewContext(read(path+'ORDER.txt').trim().split(/\r?\n/).map(f=>read(path+f)).join('\n'),window);

test('the acoustic turn moves one finger and leaves the other strings ringing',()=>{
  const p=compile(acousticStudy());
  assert.equal(p.strokes.filter(s=>s.strings.length===1).length,44);
  assert.equal(p.strokes.filter(s=>s.strings.length>1).length,27);
  const at=beat=>beat*p.secPerBeat;
  const turn=p.events.filter(e=>e.t>at(32)+.06 && e.t<at(38)-.02);
  assert.deepEqual(turn.filter(e=>e.k==='pluck').map(e=>e.n),[57,56]);
  assert.ok(turn.every(e=>e.s===3));
  const lift=turn.find(e=>e.k==='damp' && e.t>at(35));
  assert.ok(lift.t+lift.relMs/1000<turn.at(-1).t);
  const c=coverage(p,{gtr:hd});
  assert.ok(c.ready && c.notes.length===130);
  assert.ok(c.notes.some(n=>n.reused),'the bank really does reuse recordings');
  for (const stroke of p.strokes) {
    const group=c.notes.filter(n=>n.event.t>=stroke.t && n.event.t<stroke.t+.06);
    assert.equal(group.length,stroke.strings.length);
    assert.equal(new Set(group.map(n=>hd.zones[n.zone].vlo)).size,1);
  }
  const repeated=c.notes.filter(n=>n.event.s===3 && n.event.t<at(8));
  assert.equal(repeated.length,8);
  assert.equal(new Set(repeated.map(n=>n.zone)).size,2);
  assert.equal(new Set(repeated.map(n=>n.event.v)).size,8);
  assert.equal(coverage(p,{gtr:bank('acoustic')}).ready,false);
});

test('a loop carries open G through the walk up to C, the finite ending rings',()=>{
  const loop=compile(acousticStudy()), next=compile(acousticStudy(),{cycle:1});
  const ending=compile(acousticStudy({ending:true}));
  const hits=p=>p.events.filter(e=>e.k==='pluck');
  assert.deepEqual([...hits(loop).slice(-2),hits(next)[0]].map(e=>e.n),[45,47,48]);
  assert.equal(loop.events.filter(e=>e.s===3).at(-1).k,'pluck');
  const [touch,pluck]=next.events.filter(e=>e.s===3);
  assert.equal(touch.k,'damp');
  assert.ok(Math.abs(pressTime(touch)-pluck.t)<1e-8);
  function pressTime(e){return e.t+e.relMs/1000;}
  assert.deepEqual(hits(ending).slice(-5).map(e=>e.n),[48,52,55,60,64]);
  assert.ok(ending.length-hits(ending).at(-1).t>5);
  assert.equal(ending.events.at(-1).k,'pluck');
  assert.equal(loop.marks.length,12);
});

test('the four brushes have distinct rhythms and low strings clear before the next bass movement',()=>{
  const p=compile(acousticStudy());
  const rhythms=[0,1,2,3].map(i=>p.strokes.filter(s=>s.beat>=16+4*i && s.beat<20+4*i)
    .map(s=>s.beat%4).join(','));
  assert.equal(new Set(rhythms).size,4);
  const low=p.events.filter(e=>e.s<3 && e.t>15.9*p.secPerBeat && e.t<31.9*p.secPerBeat);
  for(const [i,e] of low.entries()) {
    if(e.k!=='pluck') continue;
    const next=low.slice(i+1).find(n=>n.s===e.s);
    assert.equal(next.k,'damp');
    assert.ok(next.t+next.relMs/1000-e.t < p.secPerBeat);
  }
});

test('attack preparation leaves the low strings and sustained sound untouched, even on repeated choices',()=>{
  const sample=Int16Array.from({length:18000},(_,i)=>Math.round(9000*Math.sin(i*Math.PI*.4)));
  const pcm=sample.slice();
  const zones=[{str:5,start:9000,len:9000},{str:1,start:0,len:9000}];
  assert.equal(prepareAttacks({ch:1,sr:48000,pcm,zones},[0,1,0]),1);
  assert.deepEqual(pcm.slice(0,9000),sample.slice(0,9000));
  assert.deepEqual(pcm.slice(16200),sample.slice(16200));
  assert.ok(Math.max(...pcm.slice(9450,10450))<4000);
});

test('the real transport queue and export agree at every sample over eight passes',()=>{
  const study=acousticStudy();
  for (const sr of [44100,48000]) for(const tempo of [56,76,113]) {
    const opts={sr,tempo,seed:21};
    const plan=cycle=>compile(study,{...opts,cycle});
    const wanted=frames(Array.from({length:8},(_,i)=>plan(i)),sr,256);
    const T=Object.create(Object.getPrototypeOf(window.IntervalBand.transport));
    const received=[];
    let now=0;
    Object.assign(T,{gen:1,playing:true,ctx:{sampleRate:sr},song:{},startFrame:256,cycle:0,
      opts:{loop:true,plan},sentUntil:-1e-9,scheduleFrame:()=>now,
      post:m=>{if(m.type==='events') received.push(...m.list);}});
    T.build(T.song);
    while(T.cycle<8 && now<wanted.end+sr) {T.tick(); now+=Math.round(sr*.09);}
    assert.equal(T.cycle,8);
    assert.equal(T.startFrame,256+Math.round(8*48*60/tempo*sr));
    assert.equal(T.startFrame,wanted.end);
    // Worklet messages leave the transport's VM realm through structured cloning.
    assert.deepEqual(structuredClone(received.filter(e=>e.f<wanted.end)),wanted.list);
  }
});

test('heavy score exposes missing doubles instead of accepting retuned substitutes',()=>{
  const plan=compile(heavyRiff());
  const chug=bank('chug');
  const c=coverage(plan,{gtr:chug});
  assert.equal(c.ready,false);
  assert.equal(c.notes.length,89);
  assert.equal(c.missing.length,89);
  assert.ok(c.missing.every(e=>e.inst==='gtr2'));
  assert.equal(coverage(plan,{gtr:chug,gtr2:structuredClone(chug)}).ready,false);
  for(const inst of ['gtr','gtr2']) {
    const hand=plan.strokes.filter(x=>x.inst===inst);
    assert.equal(hand.filter(s=>s.mute).length,35);
    assert.equal(hand.filter(s=>s.strings.length===3).length,18);
    const run=hand.filter(s=>s.beat>=26 && s.beat<28);
    assert.equal(run.length,8);
    assert.ok(run.every((s,i)=>!i || s.mute<run[i-1].mute));
    const active=new Set();
    for(const e of plan.events.filter(e=>e.inst===inst)) {
      if(e.k==='damp') active.delete(e.s);
      else {
        if(e.mute) assert.equal(active.size,0);
        active.add(e.s);
      }
      if(e.t>=15.5*plan.secPerBeat && e.t<16*plan.secPerBeat) assert.fail('bar four rest');
    }
  }
});

test('an independent sketch can answer on the second pass without moving the chart',()=>{
  const p=compile(porchLight()), answer=compile(porchLight({answer:true}));
  assert.deepEqual(p.marks,answer.marks);
  assert.notDeepEqual(p.events,answer.events);
  assert.ok(coverage(answer,{gtr:hd}).ready);
  assert.throws(()=>compile({...porchLight(),actions:[{beat:0,strings:'7'}]}),/Invalid stroke/);
});
