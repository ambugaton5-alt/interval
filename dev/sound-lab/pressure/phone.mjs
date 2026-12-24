import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {decodeWav,measure} from '../../tools/loudness.mjs';
import {out,base,sha,ff,credits} from './common.mjs';

const outputs={};
for(const name of ['','-Cinder','-Tone','-Guitars','-Backing']){
  const file=base+name;
  const wav=readFileSync(file+'.wav');
  const ref=decodeWav(wav);
  ff(['-y','-i',file+'.wav','-map_metadata','0','-metadata','album=Interval Sessions 06',
    '-codec:a','libmp3lame','-b:a','320k',file+'.mp3']);
  const mp3=readFileSync(file+'.mp3');
  assert.ok(mp3.includes(credits));
  const raw=ff(['-i',file+'.mp3','-f','f32le','-']);
  const samples=new Float32Array(raw.buffer,raw.byteOffset,raw.length/4);
  assert.equal(samples.length,2*ref.channels[0].length);
  const channels=ref.channels.map((x,c)=>x.map((_,i)=>samples[2*i+c]));
  const correlation=channels.map((x,c)=>{
    const y=ref.channels[c];
    let xx=0,yy=0,xy=0;
    for(let i=0;i<x.length;i++){xx+=x[i]*x[i];yy+=y[i]*y[i];xy+=x[i]*y[i];}
    return xy/Math.sqrt(xx*yy);
  });
  const m=measure(channels,ref.rate);
  console.log(name||'Flint',correlation,m.integratedLUFS,m.truePeakDBTP,m.monoDeltaLU);
  assert.ok(correlation.every(x=>x>.99)&&m.truePeakDBTP< -1&&m.monoDeltaLU> -2.2);
  outputs[name||'Flint']={wav:sha(wav),mp3:sha(mp3),correlation,m};
}
writeFileSync(out+'phone.json',JSON.stringify(outputs,null,2));
