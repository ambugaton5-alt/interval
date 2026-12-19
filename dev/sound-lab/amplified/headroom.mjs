// Static fader extremes bound all constant intermediate gain settings.
// Use the post-room 48 kHz float stems. The click is post-programme,
// and is deliberately absent from every printed mix.
import {readFileSync,writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {measure,loudness} from '../../tools/loudness.mjs';
import {voicings} from './rig.mjs';
import {bars} from './score.mjs';
import {amplified,out} from '../song/package.mjs';
import assert from 'node:assert/strict';
if(!amplified)throw Error('Use --amplified');
const frames=bars.length*115200;
const {trim}=JSON.parse(readFileSync(out+'results.json'));
const {stems}=JSON.parse(readFileSync(out+'prints.json'));
function read(k){
  const b=readFileSync(out+k+'.f32');
  assert.equal(createHash('sha256').update(b).digest('hex'),stems[k].hash);
  return [0,1].map(c=>new Float32Array(b.buffer,b.byteOffset+4*frames*c,frames));
}
const rate=48000,beat=28800;
const click=Float32Array.from({length:frames},(_,i)=>{
  const t=(i%beat)/rate;
  return t<.035?.045*Math.sin(2*Math.PI*(Math.floor(i/beat)%4?1150:1650)*t)*Math.exp(-180*t):0;
});
const bass=read('bass'),kit=read('kit'),checks=[];
function test(key,mask,guitar){
  const mix=[0,1].map(c=>{
    const out=new Float32Array(frames);
    for(let i=0;i<frames;i++)
      out[i]=trim*((mask&1?bass[c][i]:0)+(mask&2?kit[c][i]:0)+(mask&4?guitar[c][i]:0))+(mask&8?click[i]:0);
    return out;
  });
  const m=measure(mix,rate);
  assert.ok(m.truePeakDBTP< -1&&Math.abs(m.monoDeltaLU)<1);
  assert.ok(m.channels.every(c=>Math.abs(c.dc)<.001));
  checks.push({key,mask,peak:m.truePeakDBTP,lufs:m.integratedLUFS,mono:m.monoDeltaLU});
}
for(let mask=1;mask<16;mask++)if(!(mask&4))test('shared',mask);
for(const key of Object.keys(voicings())){
  const guitar=read(key);
  for(let mask=4;mask<16;mask++)if(mask&4)test(key,mask,guitar);
  // The pickup up to the bend, after the preceding ensemble choke.
  const notes=[0,1,2].map(j=>{
    const start=(31.25+j/4)*beat;
    const phrase=guitar.map(x=>x.subarray(start,start+4800));
    const peak=phrase.reduce((a,x)=>x.reduce((p,v)=>Math.max(p,Math.abs(v)),a),0);
    assert.ok(peak>.01);
    return Number((20*Math.log10(peak*trim)).toFixed(2));
  });
  console.log(key,notes,loudness(guitar,rate).integratedLUFS);
  stems[key].pickupPeaks=notes;
}
const worst=checks.reduce((a,b)=>a.peak>b.peak?a:b);
console.log({worst,unique:checks.length});
writeFileSync(out+'headroom.json',JSON.stringify({stems,worst,checks},null,2));
