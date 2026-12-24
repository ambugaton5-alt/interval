// Phone comparisons. Run after the 20.12 and 20.13 uninstrumented prints.
// Direct signals on the pickup track contain only synthesized string motion.
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import assert from 'node:assert/strict';
import {audio,score} from '../heavy-jam/measure.mjs';
import {decodeWav,measure} from '../../tools/loudness.mjs';
import {ff,rate,normalize,sha,lu,db} from '../pressure/common.mjs';
import {wav} from '../song/wave.mjs';
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'interval-2013-'));
const files=[];
function credit(id){
  const m=JSON.parse(fs.readFileSync(id+'.json'));
  return m.attribution+' '+m.source;
}
const amp='Physical guitar, Interval. Amplifier captures by Lum, VoLum, https://github.com/guitarlum/VoLum.';
const room='Room adapted from Dixon Studio Theatre, Ben Lavin, Darren Robinson and Ya-Hsin Chou, Audiolab, University of York via OpenAIR.';
function first(pcm,seconds){
  const n=Math.round(seconds*rate);
  return pcm.map(c=>c.slice(0,n).map((v,i)=>v*Math.min(1,(n-i-1)/1440)));
}
function save(name,tracks,credits){
  const n=files.length+1,title='0'+n+' - '+name,file=path.join(dir,title+'.mp3');
  const length=tracks.map(t=>t[0].length).reduce((a,b)=>a+b)+rate*.5*(tracks.length-1);
  const out=[new Float32Array(length),new Float32Array(length)];
  let at=0;
  for(const t of tracks){
    for(let j=0;j<2;j++)out[j].set(t[j],at);
    at+=t[0].length+rate*.5;
  }
  // One safety trim across the whole comparison, no compression.
  const gain=db(Math.min(0,-2-measure(out,rate).truePeakDBTP));
  for(const c of out)for(let j=0;j<c.length;j++)c[j]*=gain;
  const input=path.join(dir,title+'.wav');
  fs.writeFileSync(input,wav(out,title,credits));
  ff(['-i',input,'-map_metadata','-1','-c:a','libmp3lame','-b:a','320k','-id3v2_version','3',
    '-metadata','album=Interval Sessions 20.13','-metadata','artist=Interval','-metadata','title='+title,
    '-metadata','track='+n,'-metadata','comment='+credits,file]);
  const decoded=ff(['-i',file,'-f','f32le','-']);
  assert.equal(decoded.length,length*8);
  const floats=new Float32Array(decoded.buffer,decoded.byteOffset,2*length);
  let peak=0;
  for(const sample of floats)peak=Math.max(Math.abs(sample),peak);
  assert.ok(peak<1);
  const buf=fs.readFileSync(file);
  files.push({path:file,name:path.basename(file),size:buf.length,sha:sha(buf),levels:tracks.map(t=>+lu(t).toFixed(1)),peak:+peak.toFixed(3)});
}
const picks=[];
for(const suffix of ['-di',''])for(const id of ['lone13','loneHot13']){
  const {channels}=decodeWav(fs.readFileSync('dev/sound-lab/out/score-band/djent-'+id+suffix+'.wav'));
  picks.push(normalize(first(suffix?[channels[0],channels[0]]:channels,4),-21));
}
save('Low B - Clear then Hot - Dry then amped',picks,amp+' Same single-string part twice direct and twice through the SLO capture. Loudness matched.');
for(const style of ['djent','thrash'])for(const part of ['gtr','band']){
  const keys=['pairedTakes12','pairedPhysics13'].map(id=>id+'-'+style+'-'+part);
  const [a,b]=keys.map(score);
  assert.deepEqual(a.events,b.events.map(({wire,...e})=>e));
  const [before,after]=keys.map(audio);
  const sources=['inst/strokes','inst/chug','inst/electric','inst/lowgtr'];
  if(part==='band')sources.push('kits/punch','inst/lowpick','inst/pick-hd');
  const credits=[amp,room,...sources.map(credit),'Guitar-TECHS, EG-IPT, room and any DRSKit are CC BY 4.0. Edited, resequenced and mixed. https://creativecommons.org/licenses/by/4.0/'].join(' ');
  const name=(style==='djent'?'Djent Pocket':'Bay Area Thrash')+' - '+(part==='gtr'?'Guitars':'Band')+' - Previous then Clear';
  save(name,[normalize(first(before,8),lu(first(after,8))),after],credits);
}
console.log(JSON.stringify(files));
