import {readFileSync,writeFileSync} from 'node:fs';
import {decode} from './decode.mjs';
import {createBand} from './clock.mjs';
import assert from 'node:assert/strict';
const out='dev/sound-lab/out/02/';
const bank=decode(JSON.parse(readFileSync(out+'bank.json')));
const data=[];
for(const rate of [48000,44100]){
  const band=createBand(bank,rate);
  let revision=0;
  for(let bpm=76;bpm<=124;bpm++){
    const n=Math.round(64*rate*60/bpm);
    const buffers=Array.from({length:4},()=>new Float32Array(n));
    band.start({first:0,last:16,bpm,revision:++revision});
    const passes=bpm===100?8:1;
    let peak=0,sum=0;
    for(let p=0;p<passes;p++){
      band.render(...buffers);
      const [bass,l,r,click]=buffers;
      for(let i=0;i<n;i++){
        const lo=Math.min(0,l[i],r[i])+Math.min(0,bass[i])+Math.min(0,click[i]);
        const hi=Math.max(0,l[i],r[i])+Math.max(0,bass[i])+Math.max(0,click[i]);
        peak=Math.max(peak,hi,-lo);
        sum+=(bass[i]+l[i])**2;
      }
    }
    assert.equal(band.status.overruns,0);
    assert.equal(band.status.bass,100*passes);
    assert.equal(band.status.drums,232*passes);
    assert.ok(Number.isFinite(peak) && peak<1);
    data.push({rate,bpm,peak,rms:Math.sqrt(sum/n/passes),passes});
  }
}
console.log(data.sort((a,b)=>b.peak-a.peak).slice(0,4));
writeFileSync(out+'sweep.json',JSON.stringify(data));
