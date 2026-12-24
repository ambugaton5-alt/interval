import {writeFileSync as write} from 'node:fs';
import assert from 'node:assert/strict';
import {encode} from '../fault-ab/render.mjs';
import {pcm} from '../fault-motion/render.mjs';
import {rate,lu,normalize,ff} from '../pressure/common.mjs';
import {at} from '../groove/score.mjs';
import {out,credits,modes} from './render.mjs';
import {blank} from '../ensemble-heavy/source.mjs';

const read=(name,mode,part)=>pcm(out+name+'-'+mode+'-'+part+'.wav');
const report={};
function compare(title,part){
  const n=9.5*rate,start=at(3)-4800,stride=rate*10;
  const reel=blank(stride*modes.length);
  for(const [i,mode] of modes.entries()){
    const channels=read('dead',mode,part);
    const passage=normalize(channels.map(ch=>ch.slice(start,start+n)
      .map((v,j)=>v*Math.min(1,j/320,(n-1-j)/1800))),-23);
    for(const c of [0,1])reel[c].set(passage[c],stride*i);
  }
  const desc=' Room at 0, Punch at 10s, Close at 20s. '+(part==='kit'?'Drum bus before the extra room return.':'Complete band.');
  const file=encode(title,reel,credits+desc,out,'Dead Stop');
  const b=ff(['-i',out+title+'.mp3','-f','f32le','-']);
  const raw=new Float32Array(b.buffer,b.byteOffset,b.length/4);
  const windows=modes.map((mode,i)=>{
    const x=[0,1].map(c=>Float32Array.from({length:n},(_,j)=>raw[2*(stride*i+j)+c]));
    const level=lu(x);
    console.log(mode,level);
    assert.ok(Math.abs(level+23)<.05);
    return {mode,start:stride*i/rate,level};
  });
  report[title]={file,windows};
}
compare('01 Dead Stop - Band comparison','band');
compare('02 Dead Stop - Drum comparison','kit');
for(const [index,name,mode] of [['03','dead','Punch'],['04','dead','Close'],['05','feels','Punch']]){
  const song=name==='dead'?'Dead Stop':'Three Feels';
  const title=index+' '+song+' - '+mode;
  report[title]={file:encode(title,read(name,mode,'band'),credits+' '+mode+' drums.',out,song)};
}
write(out+'review.json',JSON.stringify(report,null,2));
