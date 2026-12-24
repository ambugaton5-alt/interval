// Run once from the first listening round. Never modify or reshuffle that round.
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import { createHash,randomInt } from 'node:crypto';
import { Worker,isMainThread,parentPort,workerData } from 'node:worker_threads';
import { measure,measureWav } from '../../tools/loudness.mjs';
import { renderDrumTrack } from '../session-players/players/drummer.mjs';
import { renderBassTrack } from '../session-players/players/bassist.mjs';
import { renderVirtualGuitar } from '../session-players/virtual-guitar.mjs';
import { mixSessionStems,loadStudioRoomIR } from '../session-players/mixer.mjs';
import { writeWav16Stereo } from '../session-players/render-session.mjs';
import { out,listen } from './browser.mjs';
import { score } from './score.mjs';
import { kitTake,guitarTake } from './performance.mjs';
import { pack } from './pack.mjs';

const base=JSON.parse(fs.readFileSync(path.join(out,'assignment.json')));
const {frames,sr}=base;
const hash=(...arrays)=>{
  const h=createHash('sha256');
  for(const a of arrays) h.update(a);
  return h.digest('hex');
};

async function print(source,file){
  const s=score();
  const {chart}=s;
  const drums=source==='kit' ? kitTake(s) : renderDrumTrack(s.drums,chart);
  const bass=renderBassTrack(s.bass,chart);
  const guitar=source==='guitar' ? await guitarTake(s) :
    await renderVirtualGuitar({events:s.guitar.events,seconds:chart.durationSec,seed:chart.seed});
  const inputs={
    drums:hash(drums.shellsL,drums.shellsR,drums.cymL,drums.cymR),
    trigger:hash(drums.kickTrig), bass:hash(bass.mono), guitar:hash(guitar.L,guitar.R)
  };
  const roomIR=loadStudioRoomIR();
  assert(roomIR);
  const mix=mixSessionStems({drums,bass,guitar,roomIR,
    gains:source==='kit' ? {drums:1.12} : {}});
  // Exactly the first round's trim, final 20 ms taper and stereo level match.
  const channels=[mix.master.L,mix.master.R].map(x=>{
    const y=Float64Array.from(x.subarray(0,frames));
    assert(y.every(Number.isFinite));
    for(let i=0;i<960;i++) y[frames-1-i]*=i/960;
    return y;
  });
  const gain=10**((-16-measure(channels,sr).integratedLUFS)/20);
  const [l,r]=channels.map(x=>x.map(v=>v*gain));
  writeWav16Stereo(file,l,r,sr);
  const bytes=fs.readFileSync(file);
  const {integratedLUFS:lu,truePeakDBTP:peak}=measureWav(bytes);
  assert(Math.abs(lu+16)<0.025 && peak<=-1);
  return {source,inputs,sha256:hash(bytes),lu,peak,mono:mix.master.monoChangeLU,
    guitar:guitar.stats,kit:drums.kitName};
}

function render(source,file){
  return new Promise((resolve,reject)=>{
    const worker=new Worker(new URL(import.meta.url),{workerData:{source,file}});
    worker.once('message',resolve);
    worker.once('error',reject);
    worker.once('exit',code=>{if(code) reject(Error('Render stopped: '+code))});
  });
}

if(!isMainThread){
  parentPort.postMessage(await print(workerData.source,workerData.file));
}else{
  const folder=path.join(out,'round2');
  const original=fs.readFileSync(path.join(listen,'A.wav'));
  assert.equal(base.assignment.A.source,'Session trio');
  assert.equal(hash(original),base.assignment.A.sha256);
  assert(!fs.existsSync(folder),'Keep the assigned round intact. Use pack.mjs --round2 for player updates.');
  const work=fs.mkdtempSync(path.join(out,'proof-'));
  const dest=path.join(work,'listen');
  fs.mkdirSync(dest);
  const letters=[...'DEF'];
  for(let i=letters.length-1;i>0;i--){
    const j=randomInt(i+1);
    [letters[i],letters[j]]=[letters[j],letters[i]];
  }
  const file=i=>path.join(dest,letters[i]+'.wav');
  const rows=await Promise.all(['control','kit','guitar'].map((name,i)=>render(name,file(i))));
  const [control,kit,guitar]=rows;
  assert(fs.readFileSync(file(0)).equals(original),'First-round control changed');
  assert.equal(new Set(rows.map(x=>x.sha256)).size,3);
  for(const row of rows){
    assert.equal(row.inputs.bass,control.inputs.bass);
    assert.equal(row.inputs.trigger,control.inputs.trigger);
    assert.equal(row.inputs.guitar===control.inputs.guitar,row!==guitar);
    assert.equal(row.inputs.drums===control.inputs.drums,row!==kit);
  }
  const assignment=Object.fromEntries(rows.map((row,i)=>[letters[i],row]).sort(([a],[b])=>a.localeCompare(b)));
  fs.writeFileSync(path.join(work,'assignment.json'),JSON.stringify({assignment,frames,sr},null,2));
  fs.renameSync(work,folder);
  pack(true);
  console.log('Control reproduced byte for byte. Bass, ducking and unchanged instrument hashes match.');
  console.log('Guitar contacts',guitar.guitar.totalNotes,'mutes',guitar.guitar['lead-pm'],'slides',guitar.guitar.slides);
  console.log('Worst mono change (LU)',Math.max(...rows.map(x=>Math.abs(x.mono))));
}
