// Verify the actual stereo sum delivered at unity, after time stretching.
// Renders are read from the local pack. No device, browser profile or output.
import { Worker,isMainThread,workerData,parentPort } from 'node:worker_threads';
import { createHash } from 'node:crypto';
import assert from 'node:assert/strict';
import path from 'node:path';
import fs from 'node:fs';
import { stretch } from '../../src/band/shuffle-time.mjs';
import { measure,decodeWav,loudness } from '../../tools/loudness.mjs';
import { generate } from './director.mjs';
import { checkBars } from './play-shuffle.mjs';
import { voiceBytes } from './voice-files.mjs';

const root=path.resolve(import.meta.dirname,'../out/stage1a');
async function check(pc){
  const variant=process.argv.includes('--long-v')?'longv':'quickchange';
  const m=JSON.parse(fs.readFileSync(path.join(root,variant==='longv'?'longv-'+pc+'.json':pc===9?'desktop.json':'desktop-'+pc+'.json')));
  assert.equal(m.track,variant==='longv'?'v2:long-v-blues':'v2:blues-shuffle');
  assert.equal(m.pc,pc);
  assert.match(m.folder,/^voices-[A-Za-z0-9_-]+$/);
  const score=generate({tonic:m.tonic,variant});
  assert.equal(score.chart.key.tonicPc,pc);
  const stats=[];
  for(const [i,r] of m.renders.entries()){
    const events=[score.drums.events,score.bass.notes.filter(n=>!i||n.art==='norm'),
      score.guitar.events.filter(n=>!i||!n.up)];
    assert.deepEqual(r.onsets,events.map(line=>line.map(e=>Math.round(e.t*48000)).sort((a,b)=>a-b)));
    const audio=r.files.flatMap(f=>{
      assert.match(f.name,/^(full|space)-(bass|drums|guitar)\.wav$/);
      const bytes=voiceBytes(path.join(root,m.folder),f);
      assert.equal(createHash('sha256').update(bytes).digest('hex'),f.sha256);
      return decodeWav(bytes).channels;
    });
    const times=r.onsets.flat().sort((a,b)=>a-b);
    for(const tempo of [84,114,144,pc%2?101:127]){
      const samples=stretch(audio,times,tempo);
      const n=Math.ceil((25*240/tempo+3.6)*48000);
      assert(samples.every(c=>c.length===n));
      const mix=[0,1].map(k=>samples[k].map((v,t)=>v+samples[k+2][t]+samples[k+4][t]));
      const {integratedLUFS:lu,truePeakDBTP:peak,monoDeltaLU:mono}=measure(mix,48000);
      const bar=48000*240/tempo;
      const levels=Array.from({length:25},(_,b)=>loudness(mix.map(c=>
        c.subarray(Math.round(b*bar),Math.round((b+1)*bar))),48000).integratedLUFS);
      const {lift}=checkBars(levels);
      const row={pc,i,tempo,lu,peak,mono,lift};
      assert(Math.abs(lu+16)<=0.2&&peak<=-1&&Math.abs(mono)<=1,JSON.stringify(row));
      stats.push(row);
    }
  }
  return stats;
}
if(!isMainThread) parentPort.postMessage(await check(workerData));
else{
  const keys=[9,4,10,0,7,1,2,3,5,6,8,11],rows=[];
  await Promise.all(Array.from({length:3},async()=>{
    while(keys.length){
      const key=keys.shift();
      const results=await new Promise((resolve,reject)=>{
        const w=new Worker(new URL(import.meta.url),{workerData:key,argv:process.argv.slice(2)});
        w.once('message',resolve);
        w.once('error',reject);
        w.once('exit',code=>{if(code) reject(Error('Verification worker stopped'))});
      });
      rows.push(...results);
      console.log('Verified',key,rows.length);
    }
  }));
  assert.equal(rows.length,96);
  for(const field of ['lu','peak','mono','lift']){
    const values=rows.map(r=>r[field]);
    console.log(field,Math.min(...values),Math.max(...values));
  }
}
