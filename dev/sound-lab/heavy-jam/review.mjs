import vm from 'node:vm';
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {score,out} from './measure.mjs';
import {pcm} from '../fault-motion/render.mjs';
import {rate,sha,ff} from '../pressure/common.mjs';
import {blank} from '../ensemble-heavy/source.mjs';
import {comparison,report} from './comparison.mjs';
import {at} from '../groove/score.mjs';
import {align} from '../drum-production/production.mjs';

const read=f=>fs.readFileSync(f);
const json=f=>JSON.parse(read(f));
const punch=json('kits/punch.json');
function dead(){
  // Play the previous study's exact drum plan through the generated app
  // processor. A diagnostic score only, never inserted into saved songs.
  const ctx={window:{},Int16Array};
  vm.runInNewContext(read('dev/src/page/blocks/08-iv-band-engine.js').toString(),ctx);
  const Engine=ctx.window.__makeBandProcessor(rate),e=new Engine();
  const post=data=>e.port.onmessage({data});
  const raw=ff(['-i','kits/punch.mp3','-f','s16le','-']);
  const samples=new Int16Array(raw.buffer,raw.byteOffset,raw.length/2);
  assert.equal(samples.length,punch.frames*2);
  post({...punch,type:'kit',id:'punch',pcm:samples});
  post({type:'config',voices:{kit:'punch'},mix:{drums:{vol:.78,rev:0},master:1,room:0},tempo:108});
  const hits=align(json('dev/sound-lab/out/ensemble-heavy/deadDrums.json').events,0);
  const prev=json('dev/sound-lab/out/drum-production/dead.json').Punch.events;
  assert.deepEqual(hits.map(h=>[h.frame,h.v,h.lane[0]]),prev.map(h=>[h.frame,h.v,h.lane]));
  const list=hits.map(h=>({inst:'drums',k:'hit',f:h.frame,p:h.lane[0],v:h.v,side:h.lane[1]?Number(h.lane[1]):undefined}));
  post({type:'events',gen:0,list});
  const x=blank(16*rate),b=blank(128);
  for(let i=0;i<x[0].length;i+=128){
    ctx.currentFrame=i;for(const c of b)c.fill(0);
    e.process([],[b]);
    for(const c of [0,1])x[c].set(b[c],i);
  }
  return x;
}
const control=pcm('dev/sound-lab/out/drum-production/dead-Punch-kit.wav');
comparison('01 Dead Stop - Drums','Dead Stop','Punch 20.6b, then Jam Punch. Same Dead Stop drum events.',[control,dead()],9.5,at(3)-4800);
const title='Heavy Riff Metal (Djent Pocket)';
comparison('02 Djent - Band',title,'Previous Jam, new guitar with Metal kit, then new guitar and Punch with bass clearance.',
  ['old-djent-band','metal-djent-band','jam-djent-band']);
comparison('03 Djent - Guitars',title,'Before and after. Isolated rhythm pair.',
  ['before-djent-gtr','final-djent-gtr'],7.5);
comparison('04 Thrash - Band','80s Bay Area Thrash','Previous Jam, then Punch and revised band.',
  ['old-thrash-band','jam-thrash-band'],7.5);
for(const k of ['djent','thrash']){
  const file='jam-'+k+'-band';
  assert.deepEqual(score(file).events,score(file+'.live'));
  assert.equal(score(file).kit,'punch');
}
for(const [a,b] of [['before','old'],['final','jam']]){
  const guitar=f=>score(f).events.filter(e=>e.inst.startsWith('gtr'));
  assert.deepEqual(guitar(a+'-djent-gtr'),guitar(b+'-djent-band'));
}
assert.deepEqual(score('metal-djent-band').events,score('jam-djent-band').events);
for(const k of Object.keys(report))assert.equal(sha(read(out+k+'.mp3')),report[k].file.mp3);
fs.writeFileSync(out+'review.json',JSON.stringify(report,null,2));
