import {writeFileSync} from 'node:fs';
import {wav} from '../song/wave.mjs';
import {rate,beat} from '../pressure/common.mjs';
import {performance} from './native.mjs';
import {tone} from './tone.mjs';
import {out,sequence,listenLevel,json,pair} from './listen.mjs';

const {di,rows}=performance();
writeFileSync(out+'notes.json',JSON.stringify(rows,null,2));
const n=Math.round(beat*16);
const input=di.slice(n,2*n);
const list=[input,await tone(input,false),await tone(input,true)];
sequence(list.map(x=>listenLevel(x)),'six',9,'Guitar-TECHS, local input study');
for(const tag of ['11','02']){
  const {x,y}=pair(json('pairs').find(r=>r.tag===tag));
  const signal=x.slice(0,7*rate);
  const a=[signal,y.slice(0,7*rate),await tone(signal,false),await tone(signal,true)];
  sequence(a.map(x=>listenLevel(x)),'preview-'+tag,7);
}
