import {writeFileSync} from 'node:fs';
import {book} from '../dialogue/books.mjs';
import {tune,contacts} from './guitar.mjs';
import {answer,stream} from './answer.mjs';
import {desk,dir} from './mix.mjs';
import {render} from '../connected/hand.mjs';
import {save} from '../dialogue/studio.mjs';

for(const style of process.argv.slice(2)){
  const chart=book(style);
  const melody=tune(chart),events=contacts(melody,chart.rate);
  const keys=answer(chart,stream(melody));
  const guitar=render({events,seconds:chart.frames/chart.rate});
  const {reference,locked,take}=await desk(style);
  const {pcm,gain}=await take(guitar.di,keys);
  const stats=save(dir+style,chart.title+' (New Leads)',pcm);
  const log={style,reference,locked,gain,keys,melody,notes:guitar.notes,...stats};
  writeFileSync(dir+style+'.json',JSON.stringify(log,null,2));
}
