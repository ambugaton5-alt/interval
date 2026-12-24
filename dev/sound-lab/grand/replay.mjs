import assert from 'node:assert/strict';
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {book} from '../dialogue/books.mjs';
import {tune, contacts} from '../lines/guitar.mjs';
import {desk,dir} from '../lines/mix.mjs';
import {render} from '../connected/hand.mjs';
import {save} from '../dialogue/studio.mjs';
import {rephrase} from './answers.mjs';
import {record,slurs} from './recording.mjs';

const path='dev/sound-lab/out/grand/';
mkdirSync(path,{recursive:true});
for(const style of process.argv.slice(2)){
  const chart=book(style),{rate,frames}=chart;
  const last=JSON.parse(readFileSync('dev/sound-lab/out/brain/'+style+'-touch.json'));
  const ref=JSON.parse(readFileSync(dir+style+'.json'));
  const melody=tune(chart);
  const events=rephrase(style,chart,last),pedals=slurs(events,rate);
  assert.deepEqual(events.map(e=>e.n),ref.keys.map(e=>e.n));
  const guitar=render({events:contacts(melody,rate),seconds:frames/rate});
  assert.deepEqual(JSON.parse(JSON.stringify(guitar.notes)),ref.notes);
  const {locked,take}=await desk(style);
  assert.deepEqual(locked,last.locked);
  let log,zones;
  const {pcm,gain}=await take(guitar.di,events,score=>{
    const grand=record({...score,pedals});
    ({log,zones}=grand);
    return grand;
  });
  const stats=save(path+chart.title,chart.title,pcm);
  writeFileSync(path+style+'.json',JSON.stringify({events,locked,pedals,gain,stats,log,zones},null,2));
}
