// Put the same four bars back to back for phone listening. Read the
// lossless masters, retain their dynamics and match each excerpt once.
import {readFileSync,writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {decodeWav,measure} from '../../tools/loudness.mjs';
import {print} from '../human/studio.mjs';
import {rate,sha} from '../pressure/common.mjs';
import {folder,session} from './studio.mjs';

const title='Common Ground - Side by Side';
const sources=['Low Light','High Wire'].map(group=>folder+'Common Ground - '+group);
const reports=sources.map(source=>JSON.parse(readFileSync(source+'.players.json')));
assert.deepEqual(reports[0].desk,reports[1].desk);
assert.equal(reports[0].chart,reports[1].chart);
const start=Math.round(32*60/94*rate),end=Math.round(48*60/94*rate);
const gap=Math.round(.32*rate),length=end-start;
const pcm=[0,1].map(()=>new Float32Array(length*2+gap));
const cuts=sources.map((source,i)=>{
  const bytes=readFileSync(source+'.wav');
  const wav=decodeWav(bytes);
  assert.equal(wav.rate,rate);
  const clip=wav.channels.map(ch=>ch.slice(start,end).map((v,j)=>
    v*Math.min(1,j/(.006*rate),(length-j-1)/(.13*rate))));
  const input=measure(clip,rate).integratedLUFS;
  const gain=10**((-20-input)/20);
  const offset=i*(gap+length);
  for(const [c,ch] of clip.entries())pcm[c].set(ch.map(v=>v*gain),offset);
  return {wav:sha(bytes),start,end,input,gain,offset};
});
const report=print({id:'pair',title},pcm,folder,session);
writeFileSync(folder+title+'.json',JSON.stringify({...report,cuts},null,2));
console.log(cuts);
