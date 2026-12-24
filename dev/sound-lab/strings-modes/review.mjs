// Level-match the actual Stereo Jam exports. Each A/B uses the same score
// positions, tempo, key, rig and kit. The new sample instructions may differ.
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {comparison,report} from '../heavy-jam/comparison.mjs';
import {score,out,audio} from '../heavy-jam/measure.mjs';
import {sha,rate} from '../pressure/common.mjs';

const read=f=>JSON.parse(fs.readFileSync(f+'.json'));
const cite=id=>{
  const a=read(id);
  return [a.attribution,a.source].join(' ');
};
const sources=['inst/lowgtr','inst/lowpick'].map(cite).join(' ');
const credits='Interval Jam, original writing and mix. Dixon Studio Theatre by Ben Lavin, Darren Robinson and Ya-Hsin Chou, Audiolab, University of York via OpenAIR, shaped response https://www.openair.hosted.york.ac.uk/?page_id=452. CC BY 4.0 https://creativecommons.org/licenses/by/4.0/. ';
const current='strings3';
const verify=file=>assert.deepEqual(score(file).events,score(file+'.live'));
for(const label of ['appD',current]){
  verify(label+'-djent-band');
  assert.equal(score(label+'-djent-band').kit,'punch');
}
const positions=x=>x.events.map(({inst,k,n,p,t})=>[inst,k,n,p,t]);
for(const [part,title] of [['band','01 Band'],['gtr','02 Guitars'],['bass','03 Bass']]){
  const files=['appD',current].map(label=>{
    const f=label+'-djent-'+part;
    assert.deepEqual(score(f).events,score(label+'-djent-band').events);
    return f;
  });
  const [old,now]=files.map(score);
  assert.equal(old.tempo,now.tempo);
  assert.equal(old.rig,now.rig);
  assert.deepEqual(positions(old).filter(e=>e[1]!=='off'),positions(now).filter(e=>e[1]!=='off'));
  comparison(title+' - Low B','Heavy Riff Metal (Djent Pocket)',sources+' Main riff, B at 120 bpm. Previous at 0 s. New low strings at 16 s.',files,15.5);
}
const jams=['porch-light','county-line','kite-string','long-shadows','green-line'];
for(const [i,id] of jams.entries()){
  const t=read('tracks-v2').tracks.find(x=>x.id==='v2:'+id);
  const f='practice-'+id+'-band';
  verify(f);
  const a=score(f);
  assert.equal(t.tempo,a.tempo);
  const guitar=['acoustic','nylon'].includes(a.voice)?a.voice:'electric';
  const names=['kits/'+a.kit,'inst/bass-hd','inst/'+guitar+'-hd'];
  if(a.kit==='vintage')names.push('kits/drs');
  const key=t.parts.keys.voice;
  if(['ep','piano'].includes(key) && !t.sections[t.previewSection].mute?.keys)names.push('inst/'+key+'-hd');
  let notice=credits+names.map(cite).join(' ');
  if(names.includes('inst/piano-hd'))notice+=' https://creativecommons.org/licenses/by/3.0/';
  const clip=audio(f),n=Math.floor(clip[0].length/rate*2)/2;
  comparison('0'+(i+4)+' '+t.title,t.title,t.subtitle+' '+t.tempo+' bpm. '+a.section+' with ending.',[clip],n,0,notice);
}
for(const [k,v] of Object.entries(report))assert.equal(sha(fs.readFileSync(out+k+'.mp3')),v.file.mp3);
fs.writeFileSync(out+'strings-review.json',JSON.stringify(report,null,2)+'\n');
