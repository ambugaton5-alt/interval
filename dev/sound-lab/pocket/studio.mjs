import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {follow} from '../recognition/follow.mjs';
import {Rehearsal} from '../recognition/session.mjs';
import {rehearsalBook} from '../human/book.mjs';
import {studio} from '../human/studio.mjs';
import {pan} from '../dialogue/studio.mjs';
import {eq} from '../pressure/amp.mjs';
import {sha} from '../pressure/common.mjs';
import {quartet} from './quartet.mjs';

const album='Interval Sessions 14.1',out='dev/sound-lab/out/pocket/';
function speaker(bpm,presence=-1.4){
  return ([guitar,grand,bass,kit])=>{
    const clean=eq(guitar[0],['hp',76,.71],['peak',2850,1.1,presence]);
    const piano=grand.map((x,c)=>eq(x,['hp',91,.71],['high',4300,.71,-1.1]).map(v=>v*(c?1.06:.94)));
    return [pan(clean,-.12,[.75,.5],bpm),piano,bass,kit];
  };
}

async function time(){
  const base='dev/sound-lab/out/harmony/';
  function read(kind){
    const bytes=readFileSync(base+'take-'+kind+'.f32');
    return new Float32Array(bytes.buffer,bytes.byteOffset,bytes.byteLength/4);
  }
  const dry=read('dry'),amp=read('amp');
  const session=new Rehearsal(rehearsalBook(),{timing:'pocket',style:'soul',bpm:108});
  const {actions,log}=follow(dry,session);
  const answer=actions.at(-1);
  assert.equal(answer.type,'reply');
  assert.ok(actions.slice(0,-1).every(a=>a.type==='groove'));
  assert.ok(Math.abs(answer.at-14)<.025);
  const events=actions.flatMap(a=>a.events.map(e=>({...e,b:a.at+e.b*60/a.bpm,d:e.d*60/a.bpm})));
  const title='The Turn - Keep Time';
  const piece={id:'time',title,bpm:60,bars:1,meter:answer.end,events,amp};
  // Same guitar, room, desk and gain as the earlier phone mix.
  const ref=JSON.parse(readFileSync(base+'The Turn.events.json'));
  assert.equal(sha(dry),ref.dry);
  assert.equal(sha(amp),ref.amp);
  const {trim}=JSON.parse(readFileSync(base+'The Turn.json'));
  const report=await studio(piece,{album,out,place:speaker(120),trim,levels:[-20.4,-23.4,-25.2,-27.1],sends:[.52,.68,.14,.48]});
  assert.ok(Math.abs(report.check.integratedLUFS+20)<.5);
  writeFileSync(out+title+'.events.json',JSON.stringify({dry:sha(dry),amp:sha(amp),log,actions},null,2));
}

async function full(){
  const piece=quartet();
  await studio(piece,{album,out,place:speaker(piece.bpm,-2.5),levels:[-20.9,-23.6,-24.2,-24.9],sends:[.51,.65,.14,.5]});
  writeFileSync(out+piece.title+'.events.json',JSON.stringify(piece,null,2));
}

const args=process.argv.slice(2);
if(!args.length||args.includes('time'))await time();
if(!args.length||args.includes('full'))await full();
