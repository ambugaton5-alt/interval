import test from 'node:test';
import assert from 'node:assert/strict';
import {melody,tab} from './melody.mjs';
import {song,strings} from './score.mjs';
import {tail} from './voices.mjs';
import {createBand} from '../live/clock.mjs';

test('the opening leap returns in thirds, with space for the bass in between',()=>{
  const notes=melody(),bar=b=>notes.filter(e=>Math.floor(e.beat/4)===b-1);
  assert.deepEqual(bar(1).slice(0,4).map(e=>[e.at,e.n]),[[.5,64],[.75,67],[1.5,74],[2.5,72]]);
  assert.equal(bar(9).length,0);
  for(const b of [13,15,17]){
    assert.ok(bar(b).every(e=>e.at+e.duration<=2));
    assert.ok(bar(b+1).length>=5);
  }
  assert.deepEqual(bar(21).filter(e=>e.at===1.5||e.at===2.5).map(e=>e.n),[74,71,72,69]);
  assert.deepEqual([29,30,31].map(b=>bar(b)[0].n),[69,68,67]);
  assert.equal(Math.max(...notes.map(e=>e.n)),81);
  assert.deepEqual(bar(36).map(e=>e.n),[64,60]);
});

test('all four scores match their six-string tab and leave time to lift',()=>{
  for(const variant of [0,1])for(const pass of [0,1]){
    const chart=song(variant,pass);
    const notes=strings(chart,pass).events.filter(e=>e.lead);
    assert.equal(notes.length,152);
    const printed=tab(variant).flatMap((row,b)=>row.map(n=>({...n,beat:4*b+n.at})));
    const last=new Map();
    assert.equal(notes.length,printed.length);
    for(const [i,e] of notes.entries()){
      const {str,fr,at,beat,duration}=e;
      assert.deepEqual({str,fr,at,beat,duration},printed[i]);
      assert.equal([40,45,50,55,59,64][str]+fr,e.n);
      assert.ok(duration>0 && at+duration<=4 && fr>=0 && fr<=17);
      assert.ok(!last.has(str)||last.get(str)<beat);
      last.set(str,beat+duration);
    }
  }
});

test('the major option changes only the third in the three affected melody bars',()=>{
  const alt=melody(1),diff=melody().flatMap((n,i)=>n.n===alt[i].n?[]:[[1+Math.floor(n.beat/4),n.n,alt[i].n]]);
  assert.deepEqual(diff,[[10,68,69],[30,68,69],[30,68,69],[34,68,69],[34,68,69]]);
  assert.deepEqual(song(1).bars.flatMap((b,i)=>b.name!==song().bars[i].name?[i+1]:[]),[10,30,34]);
});

const frames=28800;
function fixture(events,config={}){
  const trace=[];
  const samples=['steel','nylon'].map(art=>({art,str:3,root:55,fret:0,trim:1,left:new Float32Array(96000).fill(.25)}));
  const commands=[0,1,2,3].flatMap(v=>events.map((event,i)=>({
    lane:'guitar',key:i,str:3,n:55,fr:0,duration:.7,offsetMs:0,velocity:.5,
    art:event.lead?'nylon':'steel',takes:[event.lead?1:0],...event,beat:v*12+event.beat
  })));
  const engine=createBand({acoustic:true,bpm:76,versions:4,beats:1,bars:Array.from({length:12},()=>({})),
    commands,samples,groups:[],rate:48000},48000,(e,frame,s,hold,pass,lift,tied)=>trace.push([e.art,frame,pass,!!tied]));
  assert.ok(engine.start({first:0,last:12,bpm:100,revision:1,...config}));
  function render(n){
    const lanes=Array.from({length:6},()=>new Float32Array(n));
    engine.render(...lanes);
    assert.equal(engine.status.overruns,0);
    return lanes;
  }
  return {engine,render,trace};
}
test('the two players can sustain the same G string independently',()=>{
  const {render}=fixture([{beat:0},{beat:.1,lead:true},{beat:.3}]);
  const lanes=render(frames);
  for(const channel of [4,5])for(const at of [.25,.45])assert.ok(lanes[channel][at*frames]>.05);
});
test('trade hands the second pass to the learner, then restores the lead',()=>{
  const {render,trace}=fixture([{beat:0},{beat:0,lead:true}],{last:4,trade:true});
  render(8*frames+1);
  assert.deepEqual(trace.map(([part,,pass])=>[part,pass]),[['steel',0],['nylon',0],['steel',1],['steel',2],['nylon',2]]);
});
test('carry the open G on the study wrap only, never on a cold start or seek',()=>{
  const events=[{beat:0,loop:true,tie:true},{beat:11,duration:1,carry:true}];
  const wrap=fixture(events,{seek:11});
  wrap.render(frames+1);
  assert.deepEqual(wrap.trace,[['steel',0,0,false],['steel',frames,1,true]]);
  const cold=fixture(events);
  cold.render(frames);
  assert.deepEqual(cold.trace,[]);
  const jump=fixture(events,{seek:11});
  jump.render(100);
  assert.ok(jump.engine.queue({first:0,last:12,seek:0,bpm:100,revision:2}));
  jump.render(frames);
  assert.equal(jump.trace.length,1);
});
test('long held strings keep the original attack and match one decaying tail',()=>{
  const tone=i=>Math.sin(i*2*Math.PI/240)*Math.exp(-i/96000);
  const input=Float32Array.from({length:192000},(_,i)=>tone(i));
  const {left,extension}=tail(input,214000);
  assert.ok(extension.correlation>.99999 && extension.scale<.89);
  assert.deepEqual(left.subarray(0,extension.start),input.subarray(0,extension.start));
  assert.ok(left.every((v,i)=>Math.abs(v-tone(i))<1e-6));
  assert.throws(()=>tail(input,250000),/another recording/);
  assert.throws(()=>tail(new Float32Array(192000),214000),/No stable decay/);
});
