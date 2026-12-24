import {mkdirSync,writeFileSync} from 'node:fs';
import {wav} from '../song/wave.mjs';
import {drive} from '../gain/drive.mjs';
import {seat} from '../pressure/amp.mjs';
import {normalize,sha} from '../pressure/common.mjs';
import {guitar} from './players.mjs';
import {amp} from './amp.mjs';
import {strokes,at,out} from './score.mjs';
import {contrast,timing,response} from './check.mjs';
import {mic} from '../gain/drive.mjs';
import {impulse} from './cabinet.mjs';

mkdirSync(out,{recursive:true});
const notes=strokes().filter(e=>e.bar<5);
const lines=[0,1].map(c=>guitar(c,notes,at(5)).di);
const probe=new Float32Array(8192);
probe[200]=.001;
const paths=[mic(probe,'low').map(v=>v*1000),impulse(0),impulse(1)];
const transfer=[65.41,98,130.81,260,500,1000,2000,3500,4800,6000,8000].map(hz=>{
  const [previous,left,right]=paths.map(x=>response(x,hz));
  return {hz,previous,left,right};
});
console.table(transfer);
const report={transfer,inputs:lines.map(x=>sha(Buffer.from(x.buffer)))};
for(const [label,run] of [['previous',(x)=>drive(x,'low')],['test',amp]]){
  const sides=await Promise.all(lines.map((x,c)=>run(x,c)));
  const tracks=sides.map(s=>normalize([s,s],-20.5)[0]);
  const audio=normalize(seat(tracks,.71),-20.5);
  writeFileSync(out+label+'.wav',wav(audio,label,'Local guitar comparison'));
  const rows=timing(tracks,notes);
  report[label]={rows,...contrast(rows)};
  console.log(label,contrast(rows));
}
writeFileSync(out+'comparison.json',JSON.stringify(report,null,2));
