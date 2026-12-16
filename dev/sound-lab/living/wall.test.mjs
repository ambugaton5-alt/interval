import assert from 'node:assert/strict';
import test from 'node:test';
import {existsSync} from 'node:fs';
import {wall} from './wall.mjs';
import {at,rate} from './clock.mjs';
import {rms} from '../pressure/common.mjs';

const bars=[29,30,31,32].map(bar=>({bar,section:'weight',riff:[
  {i:0,n:36,d:1.68,v:1,art:'palm'},
  {i:3,n:36,d:1.46,v:.62,art:'palm'},
  {i:5,n:39,d:2.48,v:.94,art:'chord'},
  {i:10,n:36,d:.72,v:.47,art:'pickup'},
  {i:12,n:bar%2?44:47,d:3.4,v:.85,art:bar%2?'chord':'open'}
]}));
const from=at(29,-1),to=at(33);
const skip=existsSync('dev/sound-lab/out/06/gain/response.f32')?false:'Needs the local 06 measurement';
test('the two guitarists keep clean rests, alternate takes, preserve accents and stay in the pocket',{skip},()=>{
  const {pcm,notes}=wall(bars,{from,to});
  assert.equal(pcm.length,2);
  assert.equal(notes[0].length,notes[1].length);
  for(const [j,n] of notes[0].entries()){
    const peer=notes[1][j];
    assert.equal(n.pitch,peer.pitch);
    assert.notEqual(n.z.take,peer.z.take);
    assert.ok(Math.abs(n.start-peer.start)<rate*.01);
  }
  for(const [side,part] of notes.entries()){
    const low=part.filter(e=>e.pitch===36&&!e.s&&e.art==='palm');
    assert.equal(new Set(low.map(e=>e.z.take)).size,4);
    for(const n of part) {
      assert.ok(n.stop>n.start);
      assert.ok(Math.abs(n.z.root-n.pitch)<=2);
      if(n.pitch===36)assert.equal(n.z.root,36);
      if(n.art==='open')assert.equal(n.s,0);
    }
    for(const s of [0,1,2]){
      const string=part.filter(e=>e.s===s);
      for(let j=1;j<string.length;j++)assert.ok(string[j].start>string[j-1].stop);
    }
    const x=pcm[side];
    assert.equal(x.length,to-from);
    assert.ok(x.every(Number.isFinite));
    for(const {bar} of bars){
      const intensity=i=>rms(x,at(bar,i)-from,.075*rate);
      assert.ok(intensity(0)>intensity(3),bar+' '+side);
      assert.ok(intensity(3)>intensity(10));
      assert.ok(x.subarray(at(bar,8)-from,at(bar,9.75)-from).every(v=>v===0));
    }
  }
});
test('the bass pickup stays exposed, and an out-of-tuning or overlapping riff fails before printing',()=>{
  const silent=wall([{...bars[0],section:'pocket'}],{from,to:at(30)});
  assert.ok(silent.pcm.every(channel=>channel.every(x=>x===0)));
  const fail=riff=>assert.throws(()=>wall([{...bars[0],riff}],{from,to:at(30)}));
  const hit=bars[0].riff[0];
  fail([{...hit,n:35}]);
  fail([hit,{...hit,i:1}]);
});
