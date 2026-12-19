import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {out} from '../dialogue/band.mjs';
import {book} from '../dialogue/books.mjs';
import {save} from '../dialogue/studio.mjs';
import {rate,sha,ff,lu,db} from '../pressure/common.mjs';
import {dir} from './mix.mjs';

// Same four bars from each master, original first. Avoid chopping
// the pickup on either side of the bar, then leave a short gap.
const reels=[],cuts=[];
let length=0;
for(const [style,first] of [['soul',17],['pop',17],['prog',41]]){
  const {bars,clock}=book(style);
  const read=p=>JSON.parse(readFileSync(p+'.json'));
  const orig=out+style+'/Band';
  const ref=read(out+style+'/band'),take=read(dir+style);
  assert.equal(ref.master.sha,take.reference);
  const a=clock(bars[first-1].beat)-Math.round(.125*rate);
  const end=clock(bars[first+3].beat)-Math.round(.02*rate);
  const gap=Math.round(.72*rate);
  for(const [pass,name,manifest] of [['original',orig,ref],['revision',dir+style,take]]){
    const source=name+'.wav';
    assert.equal(sha(readFileSync(source)),manifest.master.sha);
    const raw=ff(['-i',source,'-f','f32le','-']);
    const x=new Float32Array(raw.buffer,raw.byteOffset,raw.byteLength/4);
    assert.equal(x.length,2*ref.score.frames);
    const part=[0,1].map(c=>Float32Array.from({length:end-a},(_,i)=>{
      const t=Math.min(1,i/(.105*rate),(end-a-1-i)/(.14*rate));
      return x[2*(a+i)+c]*(.5-.5*Math.cos(Math.PI*t));
    }));
    const g=db(-20.8-lu(part));
    const pair=part.map(ch=>ch.map(v=>g*v));
    const level=lu(pair);
    assert.ok(Math.abs(level+20.8)<.03);
    cuts.push({style,pass,first,from:length/rate,source:a/rate,level});
    reels.push({from:length,pair});
    length+=end-a+gap;
  }
}
const pcm=[0,1].map(c=>{
  const x=new Float32Array(length);
  for(const {from,pair} of reels)x.set(pair[c],from);
  return x;
});
const stats=save(dir+'Leads','Same Band, New Leads',pcm);
writeFileSync(dir+'cuts.json',JSON.stringify({cuts,...stats},null,2));
console.table(cuts);
