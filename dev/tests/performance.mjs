import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import {performance as compile,coverage,frames} from '../performance/plan.mjs';
import {acousticStudy,performedStudy,editableStudy,chordChoices,heavyRiff,porchLight} from '../performance/studies.mjs';
import {prepareNote,voiceEvents,releaseCurve} from '../performance/acoustic.mjs';
import {strumPhrase} from '../performance/phrase.mjs';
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

test('editable sweeps use real positions and track every string through all chord pairs',()=>{
  const packed=new Set();
  for(const chord of chordChoices) for(const loopOnly of [true,false]){
    const s=editableStudy({chords:Array(4).fill(chord),loopOnly,ending:!loopOnly});
    const c=coverage(compile(s),{gtr:hd});
    assert.ok(c.ready);
    c.notes.forEach(n=>packed.add(n.zone));
  }
  const subset={...hd,zones:[...packed].map(i=>hd.zones[i])};
  for(const from of chordChoices) for(const to of chordChoices) for(const tempo of [56,144]){
    const chords=[to,from,to,from];
    const score=editableStudy({chords,tempo,loopOnly:true});
    const p=compile(score), next=compile(score,{cycle:1});
    assert.deepEqual(p.marks.map(m=>m.name),chords);
    assert.equal(p.length,Math.round(48000*16*60/tempo)/48000);
    const events=[...p.events,...next.events.map(e=>({...e,t:e.t+p.length}))];
    const voices=voiceEvents(events);
    assert.ok(voices.length>100);
    for(const {event,release} of voices) if(release) assert.ok(release.time>event.t);
    assert.ok(coverage(p,{gtr:subset}).ready);
    const full=compile(editableStudy({chords,tempo,ending:true}));
    assert.ok(coverage(full,{gtr:subset}).ready);
    voiceEvents(full.events);
  }
});

test('note preparation removes long lead-ins while keeping the tail, and hand contact fades smoothly',()=>{
  const data=new Int16Array(9600);
  data[75]=8000;
  data.fill(9000,1800);
  const {skip,data:out}=prepareNote(data);
  assert.ok(skip>1300 && skip<1600);
  assert.equal(out[0],0);
  assert.equal(out.at(-1),9000/32768);
  assert.equal(releaseCurve[0],1);
  assert.equal(releaseCurve[64],.5);
  assert.equal(releaseCurve[128],0);
  assert.ok(releaseCurve.every((y,i)=>!i||y<=releaseCurve[i-1]));
});

test('one native phrase replaces every brush and carries the common C across its entrance',()=>{
  const study=performedStudy(), p=compile(study);
  assert.equal(study.tempo,98);
  assert.throws(()=>compile(study,{tempo:76}),/native tempo/);
  assert.deepEqual(p.marks.map(m=>m.name),['C','G','Am','F','C','G','Am','F','F','Fm','C','G']);
  const middle=p.events.filter(e=>e.t>=p.marks[4].t && e.t<p.marks[8].t-.01);
  assert.deepEqual(middle.map(e=>[e.k,e.s]),[['phrase',undefined],['damp',4]]);
  assert.equal(middle[0].t,p.marks[4].t);
  assert.equal(coverage(p,{gtr:hd}).ready,false);
  assert.ok(coverage(p,{gtr:hd,phrases:[middle[0].name]}).ready);
  const passes=frames([p,compile(study,{cycle:1})],48000);
  assert.deepEqual(passes.list.filter(e=>e.k==='phrase').map(e=>e.f),
    [16,64].map(beat=>Math.round(beat*48000*60/98)));
});

test('the mic edit keeps the first three bars together and excludes the Em attack',()=>{
  for (const sr of [44100,48000]) {
    const f=b=>Math.round(sr*b*60/98);
    const take=new Float32Array(f(53));
    take.fill(1,0,f(12)-Math.round(.025*sr));
    take.fill(9,f(12)-Math.round(.025*sr),f(16));
    take.fill(2,f(48),f(52));
    const pcm=strumPhrase(take,sr);
    assert.equal(pcm.length,f(16));
    assert.equal(pcm[0],0);
    assert.equal(pcm.at(-1),0);
    assert.deepEqual(pcm.subarray(f(1),f(11)),take.subarray(f(1),f(11)));
    assert.equal(pcm[f(14)],2);
    assert.ok(pcm.every(x=>x>=0 && x<=2));
    assert.throws(()=>strumPhrase(take.subarray(0,f(51)),sr),/Incomplete/);
  }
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

test('S1 uses the editable twelve bars and keeps the finite C out of the loop',()=>{
  for(const sr of [44100,48000]) for(const ending of [false,true]) {
    const p=compile(editableStudy({ending}),{sr,seed:21});
    assert.equal(p.bars,12);
    assert.equal(p.secPerBeat,60/76);
    assert.equal(p.strokes.length,ending?81:80);
    const c=coverage(p,{gtr:hd});
    assert.ok(c.ready);
    assert.equal(c.notes.length,ending?160:155);
    const turn=p.events.filter(e=>e.t>p.marks[8].t+.08 && e.t<38*p.secPerBeat-.02);
    assert.ok(turn.every(e=>e.s===3));
    assert.deepEqual(turn.map(e=>e.n??e.relMs),[24,57,46,56]);
    if(ending) {
      assert.deepEqual(c.notes.slice(-5).map(n=>n.event.n),[48,52,55,60,64]);
      assert.ok(p.length-p.events.at(-1).t>5);
    } else {
      assert.equal(p.events.filter(e=>e.s===3).at(-1).k,'pluck');
      const next=compile(editableStudy(),{sr,seed:21,cycle:1});
      const [lift,hit]=next.events.filter(e=>e.s===3);
      assert.equal(lift.k,'damp');
      assert.ok(Math.abs(lift.t+lift.relMs/1000-hit.t)<1e-8);
    }
  }
});

for(const score of [acousticStudy,editableStudy])
test(score.name+' transport queue and export agree at every sample over eight passes',()=>{
  const study=score();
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
