import assert from 'node:assert/strict';
import test from 'node:test';
import {createBand} from '../live/clock.mjs';

const options={revision:1,first:0,last:8,bpm:120};
const pcm=(n,value)=>new Float32Array(n).fill(value);
function fixture(){
  const samples=[
    {str:2,fret:5,root:55,art:'ring',trim:1,left:pcm(96000,.12)},
    ...[70,71].map(n=>({str:5,fret:n-64,root:n,art:'ring',trim:1,left:pcm(48000,.2)})),
    ...[34,35].map(n=>({root:n,trim:1,contact:0,layer:1,left:pcm(48000,.05)}))
  ];
  const bars=Array.from({length:8},(_,i)=>i%2?{edit:i>>1}:{});
  const commands=[];
  for(let version=0;version<4;version++)for(let i=0;i<8;i++){
    const v=version>>1,beat=8*version+i;
    const note={beat,lane:'guitar',velocity:.8,art:'ring',offsetMs:0,dir:'down'};
    commands.push({...note,key:i,str:2,fr:5,n:55,takes:[0],duration:i%2?.5:1,carry:i%2===0,tie:i%2===1});
    if(i%2){
      commands.push({...note,key:i+8,str:5,fr:6+v,n:70+v,takes:[1+v],duration:.19,offsetMs:12});
      commands.push({beat,key:i+16,lane:'bass',group:v,n:34+v,velocity:.7,duration:.5});
    }
  }
  return {electric:true,versions:4,bpm:120,beats:1,bars,rate:48000,samples,groups:[[3],[4]],commands};
}
function run(bank=fixture(),rate=48000){
  const seen=[];
  const band=createBand(bank,rate,(e,frame,s,hold,pass,lift,held)=>{
    seen.push({e,frame,s,hold,pass,held});
  });
  function play(n,block=512){
    const x=Array.from({length:5},()=>new Float32Array(block));
    const y=new Float32Array(n);
    for(let i=0;i<n;i+=block){
      const channels=i+block<=n?x:x.map(c=>c.subarray(0,n-i));
      band.render(...channels);
      y.set(channels[4],i);
    }
    return y;
  }
  return {band,seen,play};
}

test('each of 16 charts selects matching bass and guitar without restarting the common tone',()=>{
  for(let edits=0;edits<16;edits++){
    const {band,seen,play}=run();
    assert.ok(band.start({...options,edits,once:true}));
    const y=play(8*24000+1);
    for(let bit=0;bit<4;bit++){
      const v=edits>>bit&1;
      const [start,tie,bass,top]=seen.slice(bit*4,bit*4+4);
      assert.equal(bass.e.n,34+v);
      assert.equal(top.e.n,70+v);
      assert.ok(tie.held);
      assert.equal(tie.s,start.s);
      assert.equal(tie.frame,bass.frame);
      assert.equal(y[tie.frame-1],y[tie.frame+1]);
      assert.equal(y[tie.frame-1],y[tie.frame+575]);
      const end=tie.frame+tie.hold+Math.round((.097+.0025*3)*48000);
      assert.ok(y[end-1]>0);
      assert.ok(y.subarray(end,tie.frame+24000).every(x=>x===0));
    }
    assert.ok(band.status.done);
    assert.equal(band.status.guitar,8);
    assert.equal(band.status.overruns,0);
  }
});

test('a live edit and tempo change keep phase, preserve age and re-time the remaining hold',()=>{
  for(const rate of [44100,48000]){
    const {band,seen,play}=run(fixture(),rate);
    assert.ok(band.start(options));
    play(500);
    for(const edits of [-1,1.5,16,NaN])assert.equal(band.queue({...options,revision:2,edits}),false);
    assert.ok(band.queue({...options,revision:2,bpm:76,edits:15}));
    assert.ok(band.queue({...options,revision:3,bpm:90,edits:1}));
    const y=play(rate/2+1500,127);
    const edge=rate/2-500;
    assert.equal(y[edge-1],y[edge+1]);
    assert.ok(seen[1].held);
    assert.equal(seen[1].hold,Math.round(rate/3));
    assert.equal(seen[3].e.n,71);
    assert.equal(band.status.edits,1);
  }
});

test('cold starts, loop wraps and seeks onto a tie use a fresh attack',()=>{
  const {band,play,seen}=run();
  assert.ok(band.start({...options,first:1,last:2}));
  play(24500);
  assert.equal(seen.filter(t=>t.e.tie&&!t.held).length,2);
  assert.ok(band.queue({...options,revision:2,seek:4}));
  play(24000);
  assert.ok(seen.at(-1).e.carry);
  assert.ok(band.queue({...options,revision:3,seek:5}));
  play(25000);
  assert.equal(seen.filter(t=>t.e.tie&&!t.held).length,3);
});

test('eight repeated upstrokes avoid the prior take on the same string across written IDs',()=>{
  const bank=fixture();
  bank.samples=[.1,.13,.09].map(x=>({...bank.samples[0],left:pcm(24000,x)}));
  bank.commands=[];
  for(let b=0;b<32;b++)bank.commands.push({beat:b,lane:'guitar',key:b%8,
    velocity:.44+.065*(b%8),art:'ring',offsetMs:0,dir:'up',str:2,fr:5,n:55,takes:[0,1,2],duration:.21});
  const {band,play,seen}=run(bank);
  assert.ok(band.start(options));
  const y=play(8*8*24000);
  assert.equal(seen.length,64);
  for(let i=0;i<64;i++){
    assert.equal(y[i*24000+12000],0);
    if(i)assert.notEqual(seen[i].s,seen[i-1].s);
    if(i>=8)assert.notEqual(seen[i].s,seen[i-8].s);
  }
  assert.equal(band.status.overruns,0);
});
