import fs from 'node:fs';
import assert from 'node:assert/strict';
import {audio,out} from './measure.mjs';
import {rate,normalize,lu,ff} from '../pressure/common.mjs';
import {blank} from '../ensemble-heavy/source.mjs';
import {encode} from '../fault-ab/render.mjs';
const read=f=>fs.readFileSync(f);
const json=f=>JSON.parse(read(f));
const punch=json('kits/punch.json'),old=json('kits/metal.json');
const credits='Interval Jam. Original music. '+punch.attribution+' '+punch.source+' '+old.attribution+' '+old.source+
  ' Guitar-TECHS P1 Ibanez PF300, Hegel Pedroza, Wallace Abreu, Ryan M. Corey and Iran R. Roman, https://zenodo.org/records/14963133. Cut, tuned, mixed, reamped. Dixon Studio Theatre by Ben Lavin, Darren Robinson and Ya-Hsin Chou, Audiolab, University of York via OpenAIR, shaped response https://www.openair.hosted.york.ac.uk/?page_id=452. CC BY 4.0 https://creativecommons.org/licenses/by/4.0/. FreePats FSBS and Karoryfer Samples Growlybass and Killer Bass CC0. RiffSmith Distorted by Matt Hartman, MIT.';
export const report={};
export function comparison(title,song,desc,parts,seconds=9.5,from=0,attribution=credits){
  const n=seconds*rate,stride=n+.5*rate;
  const reel=blank(parts.length*stride);
  for(const [i,take] of parts.entries()){
    const x=typeof take==='string'?audio(take):take;
    const cut=normalize(x.map(ch=>ch.slice(from,from+n).map((v,j)=>v*Math.min(1,j/80,(n-1-j)/1440))),-22);
    assert.equal(cut[0].length,n);
    for(const c of [0,1])reel[c].set(cut[c],stride*i);
  }
  const file=encode(title,reel,attribution+' '+desc,out,song);
  const b=ff(['-i',out+title+'.mp3','-f','f32le','-']);
  const y=new Float32Array(b.buffer,b.byteOffset,b.length/4);
  const windows=parts.map((_,i)=>{
    const level=lu([0,1].map(c=>Float32Array.from({length:n},(_,j)=>y[2*(i*stride+j)+c])));
    assert.ok(Math.abs(level+22)<.05,level);
    return {time:i*stride/rate,level};
  });
  console.log(title,windows);
  report[title]={file,windows};
}
