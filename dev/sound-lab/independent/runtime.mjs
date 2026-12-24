// Repeated plucks in the shipped mono sampler. The neural amplifiers,
// transport and kit are deliberately outside this DSP timing measurement.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import vm from 'node:vm';
import {session} from '../../tools/sound_audit.mjs';
const read=f=>readFileSync(f,'utf8');
const env={window:{},Int16Array};
vm.runInNewContext(read('dev/src/page/blocks/08-iv-band-engine.js'),env);
const bank=JSON.parse(read('inst/strokes.json'));
const buf=execFileSync(process.env.FFMPEG||'ffmpeg',['-v','error','-i','inst/'+bank.parts[0].file,'-f','s16le','-'],{maxBuffer:16000000});
const pcm=new Int16Array(buf.buffer,buf.byteOffset,buf.length/2);
assert.equal(pcm.length,bank.parts[0].frames);
const {band:B,tracks}=await session();
const hits=tracks.filter(t=>['v2:thrash-80s','v2:heavy-riff-pocket'].includes(t.id))
  .flatMap(t=>B.mods.arranger.arrange(B.buildTrackV2Song(t),{only:t.previewSection}).events.filter(e=>e.touch));
assert.ok(hits.length>100);
for(const sr of [44100,48000]){
  const processor=new (env.window.__makeBandProcessor(sr))();
  const send=data=>processor.port.onmessage({data});
  send({type:'config',voices:{gtr:'heavy'}});
  send({type:'inst',id:'electric',sr,ch:1,zones:[],pcm:new Int16Array(32)});
  send({...bank,type:'inst',id:'strokes',pcm,ch:1});
  const count=6, n=128, samples=new Float32Array(n);
  const slots=processor.slots.gtr;
  const takes=[false,true].map(layer=>Array.from({length:320*count},(_,i)=>{
    const e=hits[i%hits.length];
    return {...e,inst:'gtr',s:i%count,touch:layer?e.touch:undefined};
  }));
  // Repeat six voices continuously every ~75 ms. Include the contact,
  // envelope and cubic interpolation. Reuse buffers like the worklet.
  const blocks=Math.floor(.075*sr/n);
  function run(layer){
    let peak=0;
    const start=performance.now();
    for(let i=0;i<320;i++){
      for(let k=0;k<count;k++){
        if(slots[k])slots[k].active=false;
        processor.trigger(takes[+layer][i*count+k]);
      }
      for(let b=0;b<blocks;b++){
        samples.fill(0);
        for(let k=0;k<count;k++)slots[k].render(samples,samples,0,n);
        peak=Math.max(peak,Math.abs(samples[45]));
      }
    }
    const elapsed=performance.now()-start;
    assert.ok(peak>0&&Number.isFinite(peak));
    return +(elapsed*sr/320/blocks/n).toFixed(2);
  }
  run(false);run(true);
  const stats=[[],[]];
  for(let k=0;k<6;k++)stats[k%2].push(run(k%2));
  console.log(sr,'Hz, six guitar voices, median ms per audio second. Dry / contact',stats.map(s=>s.sort((a,b)=>a-b)[1]));
}
