import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {print} from '../ensemble/studio.mjs';
import {sha} from '../pressure/common.mjs';
import {leadSheet,interpret} from './score.mjs';
import {lineup} from './band.mjs';

export const folder='dev/sound-lab/out/personality/',session='Interval Sessions 16';
const desk=JSON.parse(readFileSync('dev/sound-lab/out/ensemble/Common Ground.json')).trim;
delete desk.master;
const score=leadSheet();

export async function render(id){
  const players=lineup(id);
  const performance=interpret(score,players);
  const report=await print(performance,{folder,session,desk});
  const name=performance.piece.title;
  const saved=JSON.parse(readFileSync(folder+name+'.json'));
  const {master,...applied}=saved.trim;
  assert.deepEqual(applied,desk);
  const chart=sha(JSON.stringify(score));
  const seats=Object.fromEntries(['guitar','bass','drums','piano'].map(k=>[k,players[k]]));
  writeFileSync(folder+name+'.players.json',JSON.stringify({chart,seats,desk,master},null,2));
  return report;
}
if(import.meta.main){
  const args=process.argv.slice(2);
  const reports=[];
  for(const id of args.length?args:['low','high'])reports.push(await render(id));
  if(reports.length===2){
    const [a,b]=reports.map(r=>r.check);
    assert.equal(a.frames,b.frames);
    assert.ok(Math.abs(a.integratedLUFS-b.integratedLUFS)<.15);
  }
}
