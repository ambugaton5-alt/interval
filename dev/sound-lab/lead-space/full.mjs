// Full Studio backings. Preserve the relative levels and tempo, leaving
// a little extra headroom for the MP3 encode. There is no lead overdub.
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {out,score} from '../heavy-jam/measure.mjs';
import {rate,ff,sha} from '../pressure/common.mjs';
import {measure} from '../../tools/loudness.mjs';
const rows=JSON.parse(fs.readFileSync('tracks-v2.json')).tracks;
const credits=['kits/punch','inst/electric-hd','inst/lowgtr','inst/chug','inst/pick-hd','inst/lowpick'].map(f=>{
  const a=JSON.parse(fs.readFileSync(f+'.json'));return a.attribution+' '+a.source;
}).join(' ')+' Guitar-TECHS recorded by Hegel Pedroza, Wallace Abreu, Ryan M. Corey and Iran R. Roman, notes trimmed, tuned and reamped. Dixon Studio Theatre by Ben Lavin, Darren Robinson and Ya-Hsin Chou, Audiolab, University of York via OpenAIR, shaped response https://www.openair.hosted.york.ac.uk/?page_id=452. CC BY 4.0 https://creativecommons.org/licenses/by/4.0/. RiffSmith Distorted by Matt Hartman, MIT.';
const report={};
for(const [id,name] of [['thrash','08 Thrash - Full backing - E minor 176'],['djent','09 Djent - Full backing - B Phrygian 120']]){
  const base='playF-'+id+'-band';
  const take=score(base);
  const row=rows.find(t=>t.id===take.id);
  const seconds=row.sections.reduce((n,x)=>n+x.bars,0)*240/row.tempo;
  assert.ok(take.events.every(e=>!['synth','lead'].includes(e.inst)));
  assert.ok(take.events.at(-1).t>seconds);
  const file=out+name+'.mp3';
  ff(['-y','-i',out+base+'.wav','-af','volume=-2dB','-map_metadata','-1','-metadata','title='+name,
    '-metadata','comment='+credits,'-metadata','artist=Interval','-metadata','album=Interval Sessions 20.6f',
    '-codec:a','libmp3lame','-b:a','320k',file]);
  const bytes=fs.readFileSync(file);
  assert.ok(bytes.includes(credits));
  const buf=ff(['-i',file,'-f','f32le','-']);
  const y=new Float32Array(buf.buffer,buf.byteOffset,buf.length/4);
  const n=y.length/2;
  assert.ok(n/rate>seconds+2 && n/rate<seconds+6);
  const a=measure([0,1].map(c=>Float32Array.from({length:n},(_,j)=>y[2*j+c])),rate);
  console.log(id,n/rate,a.integratedLUFS,a.truePeakDBTP);
  assert.ok(a.truePeakDBTP< -1 && Number.isFinite(a.integratedLUFS));
  report[name]={file:{mp3:sha(bytes)},seconds:n/rate,check:a};
}
fs.writeFileSync(out+'lead-full.json',JSON.stringify(report,null,2)+'\n');
