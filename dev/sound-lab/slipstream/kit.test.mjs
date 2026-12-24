import assert from 'node:assert/strict';
import test from 'node:test';
import {rate,rms} from '../pressure/common.mjs';
import {renderKit} from '../pressure/drums.mjs';
import {playKit} from './kit.mjs';

const hit=(lane,ms=0,v=.65)=>({lane,frame:ms*48,v});

test('opening the same hat changes its decay without adding another strike',()=>{
  const open=openness=>playKit([{...hit('O',20),openness}],rate);
  const shut=open(0),half=open(.5),wide=open(1);
  assert.deepEqual(shut,playKit([hit('H',20)],rate));
  assert.deepEqual(wide,playKit([hit('O',20)],rate));
  for(const c of [0,1]){
    const [a,b,d]=[shut,half,wide].map(x=>rms(x[c],48*230,48*60));
    assert.ok(3*a<b&&2*b<d);
    for(const x of [shut,half,wide]){
      assert.ok(x[c].subarray(0,48*20).every(v=>v===0));
      assert.ok(rms(x[c],48*20,48*5)>.0005);
    }
  }
});

test('foot or stick closes the wash and keeps its own recorded contact',()=>{
  for(const lane of ['P','H']){
    const close=hit(lane,210),log=[];
    const mix=playKit([hit('O'),close],rate,e=>log.push(e));
    const alone=playKit([close],rate);
    assert.equal(log.length,2);
    const end=close.frame+22*48;
    assert.equal(log[0].length,end);
    for(const c of [0,1]){
      assert.ok(rms(mix[c],close.frame-480,480)>.001);
      assert.deepEqual(mix[c].subarray(end),alone[c].subarray(end));
      assert.ok(rms(mix[c],end,48*50)>.0005);
    }
  }
});

test('a catch damps all earlier strokes on that plate alone, including the bell',()=>{
  for(const [first,second,other] of [['C0','C0','C1'],['R','B','C0']]){
    const chokeFrame=48*410;
    const events=[hit(first),hit(other,160),hit(second,220)];
    const free=playKit(events,rate);
    events[2].chokeFrame=chokeFrame;
    const caught=playKit(events,rate),untouched=playKit([events[1]],rate);
    for(const c of [0,1]){
      const end=chokeFrame+55*48;
      assert.deepEqual(caught[c].subarray(0,chokeFrame),free[c].subarray(0,chokeFrame));
      assert.notDeepEqual(free[c].subarray(end),untouched[c].subarray(end));
      assert.deepEqual(caught[c].subarray(end),untouched[c].subarray(end));
    }
  }
});

test('only exposed shell accents excite a quiet recorded snare tail',()=>{
  const notes=[hit('K',0,.84),hit('T',250,.78),hit('F',510,.83),hit('S',510),hit('K',740,.31)];
  const log=[],dry=renderKit(notes,rate);
  const mix=playKit(notes,rate,e=>log.push(e));
  assert.deepEqual(log.map(e=>!!e.wires),[true,true,false,false,false]);
  assert.notEqual(log[0].wires.sample,log[1].wires.sample);
  for(const c of [0,1]){
    const difference=mix[c].map((v,i)=>v-dry[c][i]);
    for(const {frame} of notes.slice(0,2)){
      const ratio=rms(difference,frame,4800)/rms(dry[c],frame,4800);
      assert.ok(ratio>.002&&ratio<.04);
      assert.ok(difference.subarray(frame,frame+4*48).every(v=>v===0));
    }
    assert.ok(difference.subarray(48*400).every(v=>v===0));
  }
});

test('fresh histories rotate the same recordings each pass with or without a trace',()=>{
  const notes=[0,140,280,420].map(t=>Object.freeze({...hit('O',t),openness:.58,limb:'RH'}));
  notes.push(hit('P',540),hit('S',650));
  const log=[],mix=playKit(notes,rate,e=>log.push(e));
  assert.deepEqual(log.map(e=>e.lane),notes.map(n=>n.lane));
  for(let i=1;i<4;i++){
    assert.notEqual(log[i].sample,log[i-1].sample);
    assert.notEqual(log[i].tip.sample,log[i-1].tip.sample);
  }
  assert.deepEqual(mix,playKit(notes,rate));
  assert.notDeepEqual(mix[0],mix[1]);
  for(const ch of mix){
    assert.ok(ch instanceof Float32Array&&ch.length===rate&&ch.every(Number.isFinite));
    assert.equal(ch.at(-1),0);
  }
});

test('the score must place openings, grips and strokes on valid surfaces and frames',()=>{
  for(const note of [{...hit('S'),openness:.7},{...hit('O'),openness:1.1},
    {...hit('K'),chokeFrame:480},{...hit('R',50),chokeFrame:400},hit('S',1001)])
    assert.throws(()=>playKit([note],rate),RangeError);
  assert.throws(()=>playKit([hit('P',60),hit('O')],rate),RangeError);
});
