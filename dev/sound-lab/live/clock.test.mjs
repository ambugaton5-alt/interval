import test from 'node:test';
import assert from 'node:assert/strict';
import {createBand} from './clock.mjs';

const start={bpm:113,first:0,last:2,revision:1};
const channels=n=>Array.from({length:4},()=>new Float32Array(n));
const tone=(v,n=5000)=>Float32Array.from({length:n},(_,i)=>v*Math.cos(i*.08));
const hit=(beat,sample=0)=>({beat,sample,lane:'S',gain:1});
const pluck=beat=>({beat,lane:'bass',n:28,velocity:.6,group:0,duration:.08});
const fixture=(commands=[hit(0),pluck(0),hit(3.25),pluck(3.5),hit(4.75)],beats=3.5)=>({
  rate:48000,bpm:113,bars:[{},{}],beats,commands,groups:[[2,3]],
  samples:[.1,-.08].map(v=>({left:tone(v),right:tone(-v)}))
    .concat([.1,-.08].map(v=>({left:tone(v),trim:1,layer:.6,root:28,contact:100})))
});
function render(rate,blocks,click=true) {
  const bank=fixture(), band=createBand(bank,rate);
  assert.ok(band.start(start));
  const length=Math.round(8*7*60*rate/start.bpm)+16;
  const out=channels(length);
  for(let i=0,j=0;i<length;j++){
    const size=blocks[j%blocks.length];
    band.render(...out.slice(0,click?4:3).map(c=>c.subarray(i,i+size)));
    i+=size;
  }
  assert.deepEqual([band.status.passes,band.status.bass,band.status.drums,band.status.overruns],[8,17,25,0]);
  for(let pass=0;pass<=8;pass++){
    const at=Math.round(pass*7*60*rate/start.bpm);
    assert.ok(out[0][at]>.01 && out[1][at]>.05 && out[2][at]<-.05,'downbeat '+pass);
    assert.ok(out[3][at]===0 && (!click || out[3][at+1]>0));
    if(at) assert.ok(Math.abs(out[0][at-1])<1e-6 && Math.abs(out[1][at-1])<1e-6);
  }
  return out;
}

for(const rate of [44100,48000]) test(rate+' Hz · 7/8 pickup and eight returns are sample-identical across block sizes',()=>{
  const ref=render(rate,[128]);
  for (const blocks of [[64],[512],[1,77,11,258,39,4093]]){
    const out=render(rate,blocks,blocks.length===1);
    for(let c=0;c<(blocks.length===1?4:3);c++)
      assert.equal(out[c].findIndex((x,i)=>x!==ref[c][i]),-1,'first differing frame on channel '+c);
  }
});

test('silence stays digital zero, including after Stop and a queued change',()=>{
  const band=createBand(fixture([hit(1),pluck(1)]),48000);
  assert.ok(band.start(start));
  const silent=channels(8000);
  band.render(...silent);
  assert.ok(silent.slice(0,3).every(c=>c.every(x=>x===0)));
  band.render(...channels(18000));
  assert.equal(band.status.bass,1);
  assert.ok(band.queue({...start,bpm:120,revision:2}));
  band.stop();
  band.render(...silent);
  assert.ok(silent.every(c=>c.every(x=>x===0)));
  assert.ok(!band.start(start));
  assert.ok(band.start({...start,revision:3}));
  band.render(...channels(100000));
  assert.equal(band.status.bpm,113);
  assert.equal(band.status.bass,1);
});

test('only the latest valid change lands at the original boundary, preserving the tail',()=>{
  const band=createBand(fixture([hit(3.48),pluck(3.5)]),48000);
  band.start(start);
  const frames=Math.round(3.5*48000*60/start.bpm);
  band.render(...channels(frames-1));
  const update={...start,first:1,bpm:97,revision:3};
  assert.ok(band.queue({...start,last:1,bpm:115,revision:2}));
  assert.ok(band.queue(update));
  assert.ok(!band.queue({...start,revision:2}));
  for(const p of [{bpm:125},{first:-1},{last:0},{last:3},{bpm:NaN}]){
    assert.ok(!band.queue({...start,...p,revision:4}));
  }
  update.bpm=77;
  band.render(...channels(1));
  assert.equal(band.status.revision,1);
  const out=channels(16);
  band.render(...out);
  assert.equal(band.status.bar,1);
  assert.equal(band.status.bpm,97);
  assert.ok(out[1].some(x=>Math.abs(x)>.01));
  assert.ok(out[0][0]>.01);
  band.render(...channels(Math.round(3.5*48000*60/97)));
  assert.equal(band.status.bass,2);
  assert.equal(band.status.passes,1);
});

test('each lane rotates between passes and resets its takes on restart',()=>{
  const event={...hit(0),alternatives:[{sample:1,gain:1}]};
  const band=createBand(fixture([event,pluck(0)],1),48000);
  const first={...start,bpm:120,last:1};
  band.start(first);
  const out=channels(48000);
  band.render(...out);
  for(const ch of out.slice(0,2))assert.ok(ch[0]>0 && ch[24000]<0);
  band.start({...first,revision:2});
  const restart=channels(48000);
  band.render(...restart);
  assert.deepEqual(out,restart);
});

test('an open hat closes on a foot stroke without cutting a ringing cymbal',()=>{
  const kit=fixture([{...hit(0),open:true,hat:true},{...hit(.02,1),hat:true,gain:0}]);
  const run=()=>{
    const band=createBand(kit,48000),out=channels(4000);
    band.start(start);
    band.render(...out);
    return Math.max(...out[1].slice(3500));
  };
  assert.ok(run()<.002);
  kit.commands[0].open=false;
  assert.ok(run()>.07);
});

test('a long pluck rings after a punch has stopped and a ghost keeps its initial contact',()=>{
  function take(duration,ghost=false){
    const kit=fixture([{...pluck(0),duration,ghost}]);
    kit.samples[2].left=tone(.1,44000);
    const band=createBand(kit,48000),out=channels(40000);
    band.start({...start,bpm:120});
    band.render(...out);
    return out[0];
  }
  const peak=(x,i)=>Math.max(...x.subarray(i,i+300).map(Math.abs));
  const held=take(1),punch=take(.2),ghost=take(.2,true);
  assert.deepEqual(punch.slice(0,350),ghost.slice(0,350));
  assert.ok(peak(punch,3000)>.05 && peak(ghost,3000)<.002);
  const after=48*55;
  assert.ok(peak(held,24000+after)>.015);
  assert.ok(peak(punch,4800+after)<.002);
});

test('reject incomplete banks and count pool exhaustion instead of overwriting a voice',()=>{
  assert.throws(()=>createBand(fixture([hit(0,44)]),48000),/drum/);
  assert.throws(()=>createBand(fixture([{...pluck(0),n:45}]),48000),/bass/);
  assert.throws(()=>createBand(fixture([hit(3),hit(1)]),48000),/Unordered/);
  const band=createBand(fixture(Array.from({length:51},()=>hit(0))),48000);
  band.start(start);
  band.render(...channels(1));
  assert.equal(band.status.overruns,3);
});
