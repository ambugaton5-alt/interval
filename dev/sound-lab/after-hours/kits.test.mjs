import test from 'node:test';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {readFileSync} from 'node:fs';
import {rate,rms} from '../pressure/common.mjs';
import {banks,playBank} from './kits.mjs';

const available=spawnSync(process.env.FFMPEG||'ffmpeg',['-version'],{windowsHide:true});
const local={skip:available.status!==0&&'Set FFMPEG for recorded kit tests'};
const hit=(lane,ms=0,v=.63)=>({lane,v,frame:48*ms});

test('only the eight recorded drum sets accept strokes on this desk',()=>{
  assert.deepEqual([...banks].sort(),['drs','jazz','lofi','metal','rock','tight','vintage','virtuosity']);
  for(const id of ['click','perc','../tight'])assert.throws(()=>playBank(id,[],rate),RangeError);
  for(const notes of [[hit('unknown')],[hit('H',10),hit('S')],[hit('S',0,0)],
    [{...hit('S'),openness:1}],[{...hit('C0',40),chokeFrame:100}]])
    assert.throws(()=>playBank('rock',notes,rate),RangeError);
});

test('all banks keep the contact, take, stereo image and dynamic order across the kit',local,()=>{
  const notes=[];
  for(const lane of ['K','S','H','P','O','C0','C1','T','M','F','R','B','X'])
    for(const v of [.22,.45,.63,.86,1])notes.push(hit(lane,notes.length*2000,v));
  for(const id of banks){
    const {zones,channels}=JSON.parse(readFileSync('kits/'+id+'.json'));
    const log=[],frames=notes.length*2*rate;
    const pcm=playBank(id,notes,frames,e=>log.push(e));
    assert.equal(log.length,notes.length);
    for(const ch of pcm){
      assert.ok(ch instanceof Float32Array&&ch.length===frames);
      assert.ok(ch.every(v=>Number.isFinite(v)&&Math.abs(v)<1));
      assert.equal(ch.at(-1),0);
    }
    assert.equal(pcm[0].every((v,i)=>v===pcm[1][i]),channels===1);
    let previous;
    for(const [i,e] of log.entries()){
      const {lane,frame,sample,kit,layer}=e;
      const tag=id+' '+lane+' '+e.v;
      assert.equal(kit,id);
      assert.equal(frame,notes[i].frame);
      const zone=zones.find(z=>z.start===sample);
      assert.equal(zone.lane+(zone.side??''),lane,tag);
      assert.equal(layer,zone.v);
      const power=(j,n)=>Math.hypot(...pcm.map(ch=>rms(ch,frame+j,n)));
      const bins=Array.from({length:80},(_,j)=>power(j*48,48));
      const first=bins.findIndex(x=>x>.26*Math.max(...bins));
      assert.ok(first>=0&&first<=2,tag+' onset '+first);
      const body=power(0,4800);
      if(lane===log[i-1]?.lane){
        assert.notEqual(log[i-1].sample,sample,tag);
        assert.ok(body>previous,tag);
      }
      previous=body;
    }
  }
});

test('half-open hats close on the pedal and a grip catches only its own plate',local,()=>{
  const notes=[{...hit('O'),openness:.52},hit('P',210),hit('C0',400),hit('C1',540),
    {...hit('C0',670),chokeFrame:48*820}];
  const log=[],mix=playBank('rock',notes,2*rate,e=>log.push(e));
  const rest=playBank('rock',[notes[1],notes[3]],2*rate);
  assert.equal(log[0].tip.kit,'rock');
  assert.equal(log[0].length,48*232);
  for(const c of [0,1]){
    assert.deepEqual(mix[c].subarray(48*232,48*400),rest[c].subarray(48*232,48*400));
    assert.deepEqual(mix[c].subarray(48*875),rest[c].subarray(48*875));
  }
});

test('exposed shell accents use their own bank’s wire tails with independent take history',local,()=>{
  const notes=[hit('K'),hit('F',160),hit('S',330),hit('K',330),hit('S',480)];
  const log=[],snare=[];
  const mix=playBank('virtuosity',notes,rate,e=>log.push(e));
  playBank('virtuosity',notes.filter(e=>e.lane==='S'),rate,e=>snare.push(e));
  assert.deepEqual(log.map(e=>e.wires?.kit),['virtuosity','virtuosity',undefined,undefined,undefined]);
  assert.deepEqual(log.filter(e=>e.lane==='S'),snare);
  assert.deepEqual(mix,playBank('virtuosity',notes,rate));
});
