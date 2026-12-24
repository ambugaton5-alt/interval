import {mkdirSync,writeFileSync} from 'node:fs';
import {record} from '../grand/recording.mjs';
import {hammers} from '../pianist/hammer.mjs';
import {playBass} from '../tidal/players.mjs';
import {tines} from '../tidal/tines.mjs';
import {renderKit} from '../pressure/drums.mjs';
import {keys} from './keys.mjs';
import {voices} from './voices.mjs';
import {wall} from './wall.mjs';
import {rhythm} from './rhythm.mjs';
import {out,frames} from './clock.mjs';

mkdirSync(out,{recursive:true});
function store(stem,pcm){
  for(const [i,ch] of pcm.entries()){
    if(ch.length!==frames||!ch.every(Number.isFinite))throw Error(stem);
    writeFileSync(out+stem+['L','R'][i]+'.f32',Buffer.from(ch.buffer));
  }
  console.log(stem,frames);
}
const a=voices(), base=keys(a);
if(process.argv.includes('--wall'))store('wall2',wall(a.bars).pcm);
if(!process.argv.includes('--keys')){
  const {drums,bass}=rhythm(a.bars);
  store('bass',[playBass({frames,events:bass}).pcm]);
  store('kit',renderKit(drums,frames));
}
store('ep',tines({...base,pedals:[]}).pcm);
for(const tag of ['A','B']){
  const score=tag==='A'?base:keys(voices(true));
  store('piano'+tag,record(score,hammers(score)).pcm);
}
