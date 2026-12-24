// Build the two sets of synchronized session voices. Only this script needs
// Node, the decoded sample banks and the offline NAM/room/mix chain.
import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { Worker,isMainThread,workerData,parentPort } from 'node:worker_threads';
import { generate } from './director.mjs';
import { kitTake } from './performance.mjs';
import { renderVirtualGuitar } from '../session-players/virtual-guitar.mjs';
import { renderBassTrack } from '../session-players/players/bassist.mjs';
import { loadStudioRoomIR,mixSessionStems } from '../session-players/mixer.mjs';
import { writeWav16Stereo } from '../session-players/render-session.mjs';
import { measure } from '../../tools/loudness.mjs';
import { checkBars,checkSound } from './play-shuffle.mjs';
import { compress,voiceBytes } from './voice-files.mjs';

const sr=48000,parts=['drums','bass','guitar'];
const variant=process.argv.includes('--long-v')?'longv':'quickchange';
const track=variant==='longv'?'v2:long-v-blues':'v2:blues-shuffle';
const root=path.resolve(import.meta.dirname,'../out/stage1a');
const tonics=['C','Db','D','Eb','E','F','F#','G','Ab','A','Bb','B'];
async function prepare({folder,space,tonic}){
  const s=generate({tonic,variant}),{chart}=s;
  if(space){
    // Leave the strong strokes and the turnaround intact. No simulated
    // user input, only the arrangement options a busy bar can call on.
    s.guitar.events=s.guitar.events.filter(e=>!e.up);
    s.bass.notes=s.bass.notes.filter(e=>e.art==='norm');
    for(const e of s.drums.events){
      if(chart.bars[e.barIdx].isTransitionBar&&e.beatInBar>1.5&&'STMF'.includes(e.lane)) e.liveScale=0.68;
    }
  }
  const drums=kitTake(s),bass=renderBassTrack(s.bass,chart);
  const guitar=await renderVirtualGuitar({events:s.guitar.events,seconds:chart.durationSec,seed:chart.seed});
  const roomIR=loadStudioRoomIR();
  if(!roomIR||guitar.stats.totalNotes!==s.guitar.events.length||guitar.stats.ampEngine!=='nam_clean')
    throw Error('Incomplete session voices');
  const {stems,master,stemMetrics}=mixSessionStems({drums,bass,guitar,roomIR,gains:{drums:1.12}});
  const levels=chart.bars.map(b=>measure([master.L,master.R].map(c=>c.subarray(
    Math.round(b.tStart*sr),Math.round(b.tEnd*sr))),sr).integratedLUFS);
  const sound={...master.metrics,monoChangeLU:master.monoChangeLU,stems:stemMetrics};
  checkSound(sound);
  const dynamics=checkBars(levels);
  // The master compressor and tape are nonlinear. Share their correction
  // across the active voices by short-term power, with one weight for L/R.
  // Unity faders then reconstruct the approved mix to PCM rounding error.
  const tracks=parts.map(k=>stems[k]),power=[0,0,0];
  let error=0;
  for(let i=0;i<master.L.length;i++){
    let total=0;
    for(let k=0;k<3;k++){
      const {L,R}=tracks[k];
      power[k]=0.997*power[k]+L[i]**2+R[i]**2+1e-15;
      total+=power[k];
    }
    for(const side of ['L','R']){
      const target=master[side][i];
      const delta=target-tracks[0][side][i]-tracks[1][side][i]-tracks[2][side][i];
      let sum=0;
      for(let k=0;k<3;k++){
        const sample=tracks[k][side][i]+=delta*power[k]/total;
        if(!(Math.abs(sample)<1)) throw Error('Invalid stem sample');
        sum+=Math.round(sample*32767)/32767;
      }
      error=Math.max(error,Math.abs(target-sum));
    }
  }
  if(!(error<0.00005)) throw Error('Master reconstruction drift');
  const files=parts.map((p,i)=>{
    const name=(space?'space-':'full-')+p+'.wav';
    const file=path.join(folder,name);
    writeWav16Stereo(file,tracks[i].L,tracks[i].R,sr);
    const bytes=fs.readFileSync(file);
    return {name,size:bytes.length,sha256:createHash('sha256').update(bytes).digest('hex')};
  });
  const onsets=[s.drums.events,s.bass.notes,s.guitar.events].map(events=>
    events.map(e=>Math.round(e.t*sr)).sort((a,b)=>a-b));
  return {files,onsets,frames:master.L.length,attacks:[drums.events.length,bass.notes.length,guitar.stats.totalNotes],
    peak:master.metrics.truePeakDBTP,lu:master.metrics.integratedLUFS,mono:master.monoChangeLU,dynamics,error};
}

function render(folder,space,tonic){
  return new Promise((resolve,reject)=>{
    const worker=new Worker(new URL(import.meta.url),{workerData:{space,folder,tonic},argv:process.argv.slice(2)});
    worker.once('error',reject);
    worker.once('message',resolve);
    worker.once('exit',code=>{if(code) reject(Error('Voice render stopped: '+code))});
  });
}
function complete(file,index){
  try{
    const m=JSON.parse(fs.readFileSync(file));
    return m.version===1&&m.pc===index&&m.tonic===tonics[index]&&m.sr===sr&&m.tempo===114&&
      m.track===track&&/^voices-[a-zA-Z0-9_-]+$/.test(m.folder)&&m.renders.length===2&&
      m.renders.every((r,i)=>r.frames===2699116&&r.files.length===3&&r.files.every((f,k)=>{
        if(f.name!==(i?'space-':'full-')+parts[k]+'.wav'||f.size!==44+4*r.frames||
           !r.onsets?.[k]?.length||r.onsets[k].length!==r.attacks[k]) return false;
        return voiceBytes(path.join(root,m.folder),f).length===f.size;
      }));
  }catch(err){
    if(err.code==='ENOENT'||err.code?.startsWith('Z_')||err.message.startsWith('Voice checksum')||
       err instanceof SyntaxError||err instanceof TypeError) return false;
    throw err;
  }
}
async function build(tonic){
  const index=tonics.indexOf(tonic);
  if(index<0) throw Error('Unknown key '+tonic);
  const file=path.join(root,variant==='longv'?'longv-'+index+'.json':index===9?'desktop.json':'desktop-'+index+'.json');
  if(process.argv.includes('--missing')&&complete(file,index)){
    if(process.argv.includes('--pack')) console.log(tonic,compress(file));
    return;
  }
  const folder=fs.mkdtempSync(path.join(root,'voices-'));
  const renders=[];
  for(const space of [false,true]){
    const take=await render(folder,space,tonic);
    console.log(tonic,space?'space':'full',take.lu,take.peak,take.dynamics.lift);
    renders.push(take);
  }
  const manifest={version:1,tonic,pc:index,folder:path.basename(folder),sr,tempo:114,track,renders};
  const tmp=path.join(folder,'ready.json');
  fs.writeFileSync(tmp,JSON.stringify(manifest,null,2),{flush:true});
  fs.renameSync(tmp,file);
  if(process.argv.includes('--pack')) console.log(tonic,compress(file));
  console.log('Ready',tonic,manifest.folder);
}

if(!isMainThread) parentPort.postMessage(await prepare(workerData));
else {
  fs.mkdirSync(root,{recursive:true});
  const queue=process.argv.includes('--all')?['A','E','Bb','C','G',...tonics.filter(k=>!['A','E','Bb','C','G'].includes(k))]:
    [process.argv.slice(2).find(arg=>!arg.startsWith('--'))||'A'];
  await Promise.all(Array.from({length:Math.min(queue.length,5)},async()=>{
    while(queue.length){
      const key=queue.shift();
      try{await build(key)}
      catch(e){console.error('Rejected',key,e);process.exitCode=1}
    }
  }));
}
