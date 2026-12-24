import {readFileSync,writeFileSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
import assert from 'node:assert/strict';
import {decodeWav,measure} from '../../tools/loudness.mjs';
import {out,sha,credits} from './package.mjs';

const solo=process.argv.includes('--solo');
const names=['Signal-Chain','Velvet','Fault-Line'];
if(!solo)names.push('Below-Zero');
function ff(...args){
  const r=spawnSync(process.env.FFMPEG||'ffmpeg',['-loglevel','error',...args],
    {windowsHide:true,maxBuffer:90000000});
  if(r.error)throw r.error;
  assert.equal(r.status,0,r.stderr.toString());
  return r.stdout;
}
const report={};
for(const name of names){
  const path=out+'Interval-'+name;
  const ref=decodeWav(readFileSync(path+'.wav'));
  ff('-y','-i',path+'.wav','-map_metadata','0','-metadata','album=Sessions 06','-codec:a','libmp3lame','-b:a','256k',path+'.mp3');
  const mp3=readFileSync(path+'.mp3');
  assert.ok(mp3.includes(credits));
  if(name==='Below-Zero')assert.ok(mp3.includes('DRSKit'));
  const b=ff('-i',path+'.mp3','-f','f32le','-');
  assert.equal(b.length,ref.channels[0].length*8);
  const xy=new Float32Array(b.buffer,b.byteOffset,b.length/4);
  const channels=[0,1].map(c=>Float32Array.from({length:xy.length/2},(_,i)=>xy[i*2+c]));
  const correlation=channels.map((ch,c)=>{
    const source=ref.channels[c];
    let xx=0,yy=0,xy=0;
    for(let i=0;i<ch.length;i++){
      const x=ch[i],y=source[i];
      xx+=x*x;yy+=y*y;xy+=x*y;
    }
    return xy/Math.sqrt(xx*yy);
  });
  const result=measure(channels,ref.rate);
  console.log(name,correlation,result.integratedLUFS,result.truePeakDBTP,result.monoDeltaLU);
  assert.ok(correlation.every(v=>v>.98)&&result.truePeakDBTP< -1&&result.monoDeltaLU> -2);
  report[name]={sha256:sha(mp3),correlation,result};
}
writeFileSync(out+(solo?'solo-phone.json':'phone.json'),JSON.stringify(report,null,2));
