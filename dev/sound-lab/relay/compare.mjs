import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {measure} from '../../tools/loudness.mjs';

export const out='dev/sound-lab/out/relay/';
export function read(stem,live=false) {
  const b=readFileSync(out+stem+(live?'.live':'.wav'));
  // Jam's offline graph leaves 256 frames of preroll before the first event.
  const n=live?b.length/8:(b.length-44)/4-256;
  if(!live)assert.equal(b.readUInt32LE(24),48000);
  const pcm=[new Float32Array(n),new Float32Array(n)];
  for(let c=0;c<2;c++)for(let i=0;i<n;i++)
    pcm[c][i]=live?b.readFloatLE(8*i+4*c):b.readInt16LE(44+4*(256+i)+2*c)/32768;
  return pcm;
}
function describe(ch) {
  const {integratedLUFS,truePeakDBTP,monoDeltaLU}=measure(ch,48000);
  return [integratedLUFS,truePeakDBTP,monoDeltaLU].map(v=>+v.toFixed(3));
}
export function compare(stem){
  const mix=read(stem),live=read(stem,true);
  assert.equal(mix[0].length,live[0].length);
  const residual=mix.map((x,c)=>{
    let xx=0,xy=0,yy=0,err=0;
    for(let i=0;i<x.length;i++){
      const a=x[i],b=live[c][i];
      xx+=a*a;xy+=a*b;yy+=b*b;err+=(a-b)**2;
    }
    return {correlation:+(xy/Math.sqrt(xx*yy)).toFixed(6),errorDB:+(10*Math.log10(err/xx)).toFixed(2)};
  });
  const stats={frames:live[0].length,live:describe(live),export:describe(mix),residual};
  return stats;
}
if(import.meta.main)for(const stem of process.argv.slice(2))console.log(stem,compare(stem));
