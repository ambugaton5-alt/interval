import {mkdirSync,writeFileSync} from 'node:fs';
import {session} from '../../tools/sound_audit.mjs';
import {arrange,titles} from './book.mjs';
import {threeWays,names} from '../expression/return.mjs';
import {scoreOf} from './session.mjs';
import {hammers} from './hammer.mjs';
import {record} from '../grand/recording.mjs';
import {playBass,instrument} from '../tidal/players.mjs';
import {renderKit} from '../pressure/drums.mjs';
import {clean} from '../connected/studio.mjs';
import {eq} from '../pressure/amp.mjs';
import {level,mix,mono,pan,save} from '../dialogue/studio.mjs';

const expression=process.argv.includes('--expression');
const dir='dev/sound-lab/out/'+(expression?'expression':'pianist')+'/';
mkdirSync(dir,{recursive:true});
const {band,tracks}=await session();
band.hydrateTracksV2({tracks});
async function print(index){
  const example=expression && index===5, i=example?0:index;
  const title=(expression?names:titles)[index];
  const a=example?threeWays(band):arrange(band,i);
  const score=scoreOf(a,i),{frames,drums,tempo}=score;
  console.log(title,a.hash,a.length);
  const {pcm:keys,log,zones}=record(score,hammers(score));
  const trim={},stems=[];
  const piano=keys.map(ch=>eq(ch,['hp',i?54:36,.76],['peak',323,.95,-1.3],['high',4700,.72,-.8]));
  if(i){
    const bass=mono(playBass(score).pcm);
    const kit=renderKit(drums,frames).map(ch=>eq(ch,['high',4900,.73,-2.2]));
    stems.push([level(kit,i===3?-26.5:-28.2,trim,'kit'),.29],[level(bass,-26.9,trim,'bass'),.13]);
    if(i===4){
      const rhythm=eq(await clean(instrument(score,'rhythm').di),['hp',129,.73],['lp',5200,.72]);
      stems.push([level(pan(rhythm,-.31,[.5,.75],tempo),-30,trim,'guitar'),.41]);
    }
  }
  stems.push([level(piano,i?-22.6:-21,trim,'piano'),.69]);
  const pcm=await mix(stems,trim,i?-19.9:-20.9);
  const result=save(dir+title,title,pcm);
  const phrasing=a.brain.ensemble.memory.map(({expression},j)=>({name:a.marks[j].name,...expression}));
  writeFileSync(dir+index+'.json',JSON.stringify({hash:a.hash,score,log,zones,trim,result,phrasing},null,2));
}
for(const index of process.argv.slice(2))if(index!=='--expression')await print(Number(index));
