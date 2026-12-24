// Compare an identical performance at the amp return. This records
// compression of the picked accents without equating loudness with tone.
import {readFileSync,writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import {out,base,amplified} from '../song/package.mjs';
import {decodeWav} from '../../tools/loudness.mjs';
import {voicings} from './rig.mjs';
import {bars} from './score.mjs';
if(!amplified)throw Error('Use --amplified');
const {stems}=JSON.parse(readFileSync(out+'prints.json'));
const {trim}=JSON.parse(readFileSync(out+'results.json'));
const {channels}=decodeWav(readFileSync(base+'.wav'));
const frames=channels[0].length,beat=28800;
const report={pickup:{},mutes:{},stops:[]};
for(const key of Object.keys(voicings())){
  const data=readFileSync(out+key+'.f32');
  assert.equal(createHash('sha256').update(data).digest('hex'),stems[key].hash);
  const x=new Float32Array(data.buffer,data.byteOffset,frames*2);
  const rms=at=>{
    const start=at*beat;
    let power=0;
    for(let i=start;i<start+4800;i++)power+=((x[i]+x[i+frames])*.5*trim)**2;
    return Number((10*Math.log10(power/4800)).toFixed(2));
  };
  const notes=[31.25,31.5,31.75].map(rms);
  report.pickup[key]=notes;
  report.mutes[key]=[96.5,97,97.5].map(rms);
  assert.ok(notes.every(x=>x> -45));
  if(key==='clean'||key==='edge')assert.ok(notes[0]<notes[1]&&notes[1]<notes[2]);
}
for(const [i,b] of bars.entries())for(const [a,z] of b.stops){
  let max=0;
  for(const ch of channels)for(const x of ch.subarray((4*i+a)*beat,(4*i+z)*beat))max=Math.max(max,Math.abs(x));
  assert.ok(max<=1/8388608,'more than dither in bar '+(i+1));
  report.stops.push({bar:i+1,a,z,max});
}
assert.equal(report.stops.length,8);
console.log(report);
writeFileSync(out+'phrases.json',JSON.stringify(report,null,2));
