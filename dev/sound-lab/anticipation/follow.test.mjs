import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync,readFileSync} from 'node:fs';
import {Pulse} from './pulse.mjs';
import {trial,interruption,stream,softReturns} from './trial.mjs';
import {Rehearsal} from '../recognition/session.mjs';
import {Ear} from '../recognition/ear.mjs';
import {follow} from '../recognition/follow.mjs';
import {catalogue} from '../recognition/book.mjs';

const notes=beats=>beats.map((b,i)=>({t:b/2,d:.11,vel:.62,midi:60+i%4}));
const band=(timing='follow')=>new Rehearsal([],{bpm:120,timing});
const replies=log=>log.filter(a=>a.type==='reply');
const hits=log=>log.filter(a=>a.type==='groove');
const edges=line=>line.flatMap(({t,d,...note},id)=>[
  {t,k:'on',id,...note},{t:t+d,k:'off',id}]);

test('changing note density and a swung pair do not double or halve the pulse',()=>{
  const c=new Pulse(120);
  for(const beat of [0,1,2,3,4,4.5,5,5.5,6,8,10,12])c.observe(beat*.5);
  assert.equal(c.beat,12);
  assert.equal(c.bpm,120);
  for(let i=12;i<34;i++){
    c.observe((i+.64)*.5);c.observe((i+1)*.5);
  }
  assert.ok(Math.abs(c.swing-.64)<.005);
  assert.ok(Math.abs(c.at(35)-17.5)<.002);
  assert.ok(c.history.length<=20);
  assert.throws(()=>c.observe(16),RangeError);
  assert.throws(()=>new Pulse(NaN),RangeError);
});

test('tension changes the drummer before release, backbeats stay put',()=>{
  const phrase=notes([0,1,2,3,4,5,6,7,8,9,10]);
  const drums=line=>hits(stream(band('cue'),line,{until:5.3}));
  const level=drums(phrase);
  const rising=drums(phrase.map((n,i)=>({...n,vel:.3+i*.06})));
  assert.ok(rising.some(a=>a.beat%1&&a.building));
  assert.ok(!level.some(a=>a.beat%1));
  for(const log of [level,rising]){
    assert.ok(log.every(a=>a.events.every(e=>e.part==='drums')));
    assert.deepEqual(log.filter(a=>a.events.some(e=>e.lane==='S')).map(a=>a.beat),[5,7,9]);
    assert.equal(new Set(log.map(a=>a.beat)).size,log.length);
  }
});

test('a breath and short pickup leave a single intact phrase for the answer',()=>{
  const phrase=notes([0,1,2,3,4,7,8,9,10]);
  const prior=stream(band('original'),phrase,{until:9});
  assert.ok(replies(prior)[0].at<3.5);
  const session=band();
  const log=stream(session,phrase,{until:9});
  assert.equal(replies(log).length,1);
  assert.ok(replies(log)[0].at>5);
  assert.equal(session.phrase.length,9);
  assert.ok(!log.some(e=>e.type==='stop'));
});

test('an explicit cue can wait indefinitely, including a held final pitch',()=>{
  const s=band('cue'),e=edges(notes([0,1,2,3,4]));
  const off=e.pop();
  assert.equal(s.cue(),false);
  s.advance(2.2,e);
  assert.equal(replies(s.advance(12)).length,0);
  assert.ok(s.cue());
  assert.equal(replies(s.advance(14)).length,0);
  assert.deepEqual(s.advance(14.1,[{...off,t:14.1}],false,14.7),[]);
  const [a]=s.advance(14.6,[],false,14.7);
  assert.equal(a.at,15);
  assert.ok(a.cued);
  assert.equal(s.cue(),false);
  assert.deepEqual(s.advance(14.7,[],true),[{type:'stop',at:14.7}]);
  assert.equal(s.turn,0);
  assert.equal(s.phrase.length,5);
  s.advance(14.78,[{k:'on',id:5,t:14.7,midi:60,vel:.18}]);
  s.advance(14.9,[{k:'off',id:5,t:14.9}]);
  assert.equal(replies(s.advance(23)).length,0);
  assert.ok(s.cue());
  assert.equal(replies(s.advance(23.1)).length,1);
  s.clear();assert.equal(s.conductor,null);
});

test('an automatic turn also waits for release and yields on the first pending pick',()=>{
  const s=band(),e=edges(notes([0,1,2,3,4]));
  const off=e.pop();
  s.advance(2.2,e);
  assert.deepEqual(s.advance(15),[]);
  s.advance(15.1,[{...off,t:15.1}]);
  assert.deepEqual(s.advance(16.5,[],false,17.1),[]);
  const [a]=s.advance(17,[],false,17.1);
  assert.ok(a.at>=17.1);
  assert.equal(s.advance(a.at+.03,[],true)[0].type,'stop');
  assert.equal(s.previous.length,5);
  assert.equal(s.line.length,0);
  assert.equal(s.conductor,null);
  assert.throws(()=>s.advance(21,[],false,NaN),RangeError);
});

test('a missed callback never projects ghost drum strokes or reuses a false start',()=>{
  const s=band('cue');
  const log=stream(s,notes([0,1,2,3,4]),{schedule:1,until:5});
  assert.deepEqual(log,[]);
  const next=notes([60])[0];
  s.advance(30.2,edges([next]));
  assert.equal(s.cue(),false);
  assert.equal(s.line.length,1);
  assert.deepEqual(s.advance(30.41),[]);
});

test('a staccato fourth beat and an empty downbeat still admit a soft pickup',()=>{
  const line=notes([0,1,2,3,4,5,6,7,9,10]);
  line[8].vel=.17;
  const s=band();
  const log=stream(s,line,{detect:.05,schedule:.08,until:8});
  assert.equal(replies(log).length,1);
  assert.ok(replies(log)[0].at>5);
  assert.equal(s.phrase.length,10);
});

test('a repeated three or seven count survives handoff and learning',()=>{
  for(const [meter,beats] of [[3,[0,1,2]],[3.5,[0,1,1.5,2.5]]]){
    const line=notes([0,1,2].flatMap(i=>beats.map(b=>b+meter*i)));
    line.forEach((n,i)=>n.midi=[58,61,65,68][i%beats.length]);
    const s=band('cue');
    stream(s,line,{until:6});
    assert.ok(s.cue());
    const [a]=s.advance(6.1);
    assert.equal(a.meter,meter);
    assert.equal(s.remember().meter,meter);
  }
});

for(const direction of [-1,1])test('delayed clock trials, tempo direction '+direction,()=>{
  for(const detect of [0,.05])for(const schedule of [0,.08]){
    const report=trial('follow',detect,schedule,direction);
    const chase=trial('chase',detect,schedule,direction);
    const fixed=trial('steady',detect,schedule,direction);
    assert.ok(report.hits>=20);
    assert.equal(report.intrusions,0);
    assert.equal(report.late,0);
    assert.equal(report.missed,false);
    assert.ok(report.driftMs!==null&&Math.abs(report.driftMs)<25);
    assert.ok(Math.abs(report.entranceMs)<25);
    assert.ok(report.p95Ms<35&&report.p95Ms<chase.p95Ms&&report.p95Ms<fixed.p95Ms);
    const ms=interruption(detect,schedule);
    const min=1000*(detect+schedule)+14;
    assert.ok(ms>=min&&ms<=min+8);
  }
});

test('a quiet fresh pick trips the gate before naming, steady hum and low noise stay out',()=>{
  assert.equal(softReturns(false).filter(r=>r.detected==null).length,2);
  assert.ok(softReturns().every(r=>r.detected!=null&&r.detected<4));
  for(const rate of [44100,48000,96000]){
    const ear=new Ear(rate,{softPicks:true});
    let seed=1;
    const noise=Float32Array.from({length:rate},(_,i)=>{
      seed=seed*16807%2147483647;
      return .007*Math.sin(2*Math.PI*60*i/rate)+.0004*(seed/2147483647-.5);
    });
    for(let i=0;i<rate;i+=128){
      assert.deepEqual(ear.push(noise.subarray(i,i+128)),[]);
      assert.equal(ear.pending,false);
    }
  }
});

const path='dev/sound-lab/out/anticipation/turn-dry.f32';
test('Room to Breathe keeps the pickup and answers the new tempo from dry sound alone',
  {skip:!existsSync(path)&&'Prepare the local take first'},()=>{
    const bytes=readFileSync(path);
    const x=new Float32Array(bytes.buffer,bytes.byteOffset,bytes.byteLength/4);
    const listen=timing=>follow(x,new Rehearsal(catalogue(),{timing,bpm:108,style:'soul'}));
    const baseline=listen('original'),{actions,log}=listen('follow');
    assert.ok(replies(baseline.actions)[0].at<3.86);
    assert.equal(log.filter(e=>e.k==='on').length,36);
    assert.equal(replies(actions).length,1);
    const [a]=replies(actions);
    assert.ok(Math.abs(a.at-12.9784)<.03&&Math.abs(a.bpm-120)<1);
    assert.ok(hits(actions).some(e=>e.building));
    assert.equal(a.events.filter(e=>e.lane==='S').length,4);
    const cut=follow(x.subarray(0,6*48000),new Rehearsal(catalogue(),{timing:'follow',bpm:108,style:'soul'}));
    assert.deepEqual(hits(cut.actions).filter(a=>a.at<6),hits(actions).filter(a=>a.at<6));
  });
