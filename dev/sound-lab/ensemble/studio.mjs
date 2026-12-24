import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {Rehearsal} from '../recognition/session.mjs';
import {follow} from '../recognition/follow.mjs';
import {rehearsalBook} from '../human/book.mjs';
import {studio} from '../human/studio.mjs';
import {pan} from '../dialogue/studio.mjs';
import {eq} from '../pressure/amp.mjs';
import {sha} from '../pressure/common.mjs';
import {common} from './common.mjs';
import {exchange} from './live.mjs';

const out='dev/sound-lab/out/ensemble/',album='Interval Sessions 15';
const folder='dev/sound-lab/out/harmony/';
function read(id){
  const b=readFileSync(folder+'take-'+id+'.f32');
  return new Float32Array(b.buffer,b.byteOffset,b.length/4);
}
export function take(){
  const dry=read('dry'),amp=read('amp');
  const ref=JSON.parse(readFileSync(folder+'The Turn.events.json'));
  assert.equal(sha(dry),ref.dry);
  assert.equal(sha(amp),ref.amp);
  let band;
  const session=new Rehearsal(rehearsalBook(),{timing:'ensemble',style:'soul',bpm:108},args=>band=exchange(args));
  const {actions,log}=follow(dry,session);
  const replies=actions.filter(a=>a.type==='reply');
  assert.equal(replies.length,1);
  const answer=replies[0];
  assert.ok(answer.rolling&&actions.every(a=>a.type!=='stop'));
  assert.equal(answer.events.length,0);
  const events=actions.flatMap(a=>a.events.map(e=>({...e,b:a.at+e.b*60/a.bpm,d:e.d*60/a.bpm})));
  return {piece:{id:'trade',title:'Trade Places',bpm:60,bars:1,meter:answer.end,amp,events},
    trace:{actions,log,decisions:band.trace,dry:ref.dry,amp:ref.amp}};
}
export async function print({piece,trace},{folder:output=out,session=album,desk={}}={}){
  const live=piece.id==='trade';
  const place=([guitar,piano,bass,kit])=>[
    pan(eq(guitar[0],['hp',76,.71],['peak',2850,1.1,live?-1.4:-2.4]),live?-.12:-.17,[.75,.5],live?120:piece.bpm),
    piano.map((x,i)=>eq(x,['hp',91,.71],['high',4300,.71,-1.1]).map(v=>v*(i?1.06:.94))),
    bass,kit
  ];
  const trim=live?JSON.parse(readFileSync(folder+'The Turn.json')).trim:{...desk};
  // Preserve the old take's input and desk levels. Only set the final
  // gain again to account for the longer ensemble passage.
  delete trim.master;
  const report=await studio(piece,{album:session,out:output,place,trim,
    levels:live?[-20.4,-23.4,-25.2,-27.1]:[-21.3,-23.2,-24.1,-24.8],
    sends:live?[.52,.68,.14,.48]:[.54,.69,.17,.49]});
  assert.ok(Math.abs(report.check.integratedLUFS+20)<.45);
  writeFileSync(output+piece.title+'.events.json',JSON.stringify({...piece,amp:undefined,trace},null,2));
  return report;
}
if(import.meta.main){
  const args=process.argv.slice(2);
  if(!args.length||args.includes('take'))await print(take());
  if(!args.length||args.includes('common'))await print(common());
}
