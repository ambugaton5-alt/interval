// Check ignored studio prints separately from the score-only regression suite.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {sha} from '../pressure/common.mjs';
import {session} from '../../tools/sound_audit.mjs';
import {at,out,frames,rate} from './clock.mjs';
import {voices} from './voices.mjs';
import {currents} from './currents.mjs';

const read=path=>readFileSync(out+path);
const json=name=>JSON.parse(read(name+'.json'));
const plain=x=>JSON.parse(JSON.stringify(x));
const {band,tracks}=await session();
band.hydrateTracksV2({tracks});
const suite=currents(band);
const masters=[];
for(const i of [1,2,3]) {
  const {report,title,hash,bytes,check,source,fidelity}=json(i);
  const master=read(i+'.wav'),phone=read('phone/0'+i+' - '+title+'.mp3');
  assert.equal(sha(master),source);
  assert.equal(sha(phone),hash);
  assert.equal(phone.length,bytes);
  assert.ok(check.truePeakDBTP< -1&&fidelity.every(x=>x>.998));
  if(i===3){
    assert.equal(check.frames,suite.reduce((sum,x)=>sum+x.score.frames,0));
    assert.deepEqual(report.map(r=>r.turns),plain(suite.map(s=>s.turns)));
  }else{
    assert.equal(check.frames,frames);
    const {parts,log}=voices(i===2);
    assert.deepEqual(json(i===1?'linesA':'linesB'),plain({parts,log}));
    // wave.mjs writes interleaved 24-bit stereo in the final chunk.
    assert.equal(master.subarray(-frames*6-8,-frames*6-4).toString(),'data');
    assert.equal(master.readUInt32LE(master.length-frames*6-4),frames*6);
    masters.push(master.subarray(-frames*6));
  }
  console.log(title,check.frames/rate,bytes);
}
const [a,b]=masters;
const same=(from,to)=>a.subarray(from*6,to*6).equals(b.subarray(from*6,to*6));
let first=0;
while(first<frames&&a.readUIntLE(first*6,6)===b.readUIntLE(first*6,6))first++;
// Contact noise and the first damped samples can precede the notated edge.
assert.ok(Math.abs(first-at(90,5))<=.005*rate);
assert.ok(!same(at(90,6),at(93)));
assert.ok(same(at(94),at(106,10)));
assert.ok(!same(at(107),at(109)));
assert.ok(same(at(112),frames));
console.log('First changed PCM frame',first,first/rate,'seconds');

if(process.argv.includes('--low-tide')){
  const {title,report,hash,bytes,check,source,fidelity}=json(4);
  const master=read('4.wav'),phone=read('phone/04 - '+title+'.mp3');
  assert.equal(sha(master),source);
  assert.equal(sha(phone),hash);
  assert.equal(phone.length,bytes);
  assert.ok(phone.includes('RiffSmith Distorted')&&phone.includes('SG palm mute'));
  assert.equal(check.frames,frames);
  assert.ok(check.truePeakDBTP< -1&&fidelity.every(x=>x>.998));
  assert.deepEqual(report.gain,json(1).report.gain);
  const pcm=master.subarray(-frames*6);
  // Allow the tail of the shared room to fade across a section cut.
  const sameBars=(i,j)=>a.subarray(at(i)*6,at(j)*6).equals(pcm.subarray(at(i)*6,at(j)*6));
  for(const [i,j] of [[1,28],[102,112],[134,141]])assert.ok(sameBars(i,j));
  for(const [i,j] of [[29,49],[49,65],[65,81],[81,101],[113,133]])assert.ok(!sameBars(i,j));
  for(const id of ['kitL','kitR','bassL','guitarL','guitarR'])
    assert.equal(report.lowTide[id],sha(read('low-tide/'+id+'.f32')));
  console.log(title,check.frames/rate,bytes);
}
