import {readFileSync,writeFileSync} from 'node:fs';
import {createBand} from './clock.mjs';
import {createGraph,loadReader} from './graph.mjs';
import {decode} from './decode.mjs';

export const out='dev/sound-lab/out/02/';
export const html=out+'Interval-Pocket.html';

export function pack(trim){
  const read=name=>readFileSync(new URL(name,import.meta.url),'utf8');
  const source=createBand.toString()+'\n'+read('processor.js');
  const code=[createBand,loadReader,createGraph,decode].map(f=>f.toString()).join('\n')+
    '\nconst source='+JSON.stringify(source)+',trim='+trim+';\n'+read('app.js');
  const bank=readFileSync(out+'bank.json','utf8');
  if(/<\/script/i.test(code+bank)) throw Error('Unsafe script delimiter');
  const page=read('page.html').replace('BAND_CODE',()=>code).replace('BANK_JSON',()=>bank);
  writeFileSync(html,page);
}
