import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { renderBassTrack } from '../session-players/players/bassist.mjs';
import { renderVirtualGuitar } from '../session-players/virtual-guitar.mjs';
import { mixSessionStems,loadStudioRoomIR } from '../session-players/mixer.mjs';
import { writeWav16Stereo } from '../session-players/render-session.mjs';
import { decodeWav,measure } from '../../tools/loudness.mjs';
import { kitTake } from './performance.mjs';
import { generate } from './director.mjs';
import { withAnswers,silenceReturns } from './answers.mjs';

export function checkSound({integratedLUFS:lu,truePeakDBTP:peak,monoChangeLU:mono,stems}){
  const {drums,bass,guitar}=stems;
  if(!(Math.abs(lu+16)<=0.2&&Number.isFinite(peak)&&peak<=-1&&Number.isFinite(mono)&&Math.abs(mono)<=1))
    throw Error('Master outside loudness, peak or mono limits');
  if(!(Math.abs(drums.lufs-bass.lufs-1.7)<2&&Math.abs(drums.lufs-guitar.lufs-2.6)<2))
    throw Error('Stem balance outside D desk trims');
}

// A healthy integrated number can hide a dropout or an overplayed fill.
// These limits apply to this continuous shuffle only, never to stop time.
export function checkBars(levels,bars=[]){
  const active=levels.filter((_,i)=>!bars[i]?.answer);
  if(levels.length!==25||active.some(lu=>!Number.isFinite(lu)||Math.abs(lu+16)>5))
    throw Error('Missing or outlying bar in the shuffle');
  const mean=start=>{
    const xs=levels.slice(start,start+12).filter((_,i)=>!bars[start+i]?.answer);
    return xs.reduce((a,b)=>a+b,0)/xs.length;
  };
  const lift=mean(12)-mean(0);
  if(lift<0||lift>2.5) throw Error('Unexpected chorus dynamics');
  return {lift,quietest:Math.min(...active),loudest:Math.max(...active),silentBars:25-active.length};
}

export function verify(bytes,chart){
  const {channels,rate}=decodeWav(bytes);
  if(rate!==48000||channels.length!==2||channels[0].length!==Math.ceil(chart.durationSec*rate))
    throw Error('Wrong format or truncated master');
  const {integratedLUFS,truePeakDBTP,monoDeltaLU}=measure(channels,rate);
  const levels=chart.bars.map(b=>{
    const segment=channels.map(c=>c.subarray(Math.round(b.tStart*rate),Math.round(b.tEnd*rate)));
    if(b.answer){
      if(segment.some(c=>c.some(x=>x!==0))) throw Error('Signal in answer bar '+(b.barIdx+1));
      return null;
    }
    return measure(segment,rate).integratedLUFS;
  });
  return {integratedLUFS,truePeakDBTP,monoChangeLU:monoDeltaLU,...checkBars(levels,chart.bars)};
}

async function print(options){
  const s=withAnswers(generate(options),options.gap);
  const {chart,report,pattern,trials}=s;
  const name=['Shuffle',chart.key.tonic,chart.tempo,chart.seed].join('-')+
    (s.gap?'-'+s.gap.play+'x'+s.gap.rest:'');
  console.log(name,report,pattern);
  const drums=kitTake(s),bass=renderBassTrack(s.bass,chart);
  const guitar=await renderVirtualGuitar({events:s.guitar.events,seconds:chart.durationSec,seed:chart.seed});
  if(guitar.stats.totalNotes!==s.guitar.events.length||guitar.stats.ampEngine!=='nam_clean')
    throw Error('Incomplete guitar render');
  const roomIR=loadStudioRoomIR();
  if(!roomIR) throw Error('Studio room unavailable');
  const {master,stemMetrics,mixMetrics}=mixSessionStems({drums,bass,guitar,roomIR,gains:{drums:1.12}});
  if(![master.L,master.R].every(x=>x.every(Number.isFinite))) throw Error('Nonfinite master');
  const root=path.resolve(import.meta.dirname,'../out/stage1a/music');
  fs.mkdirSync(root,{recursive:true});
  const folder=fs.mkdtempSync(path.join(root,name+'-'));
  const pending=path.join(folder,'pending.wav');
  if(s.gap){
    const channels=[master.L,master.R];
    silenceReturns(channels,chart,48000);
    const gain=10**((-16-measure(channels,48000).integratedLUFS)/20);
    for(const c of channels) for(let i=0;i<c.length;i++) c[i]*=gain;
  }
  writeWav16Stereo(pending,master.L,master.R,48000);
  const sound={...verify(fs.readFileSync(pending),chart),stems:stemMetrics};
  console.log(sound);
  checkSound(sound);
  const bars=chart.bars.map(b=>({t:b.tStart,chord:b.chords[0].symbol,section:b.sectionName,
    phrase:b.phrase,part:b.part,answer:!!b.answer}));
  fs.writeFileSync(path.join(folder,'score.json'),JSON.stringify({track:chart.id,tonic:chart.key.tonic,
    tempo:chart.tempo,seed:chart.seed,gap:s.gap,pattern,report,trials,sound,mixMetrics,kit:drums.kitName,
    voice:guitar.stats,bars,drums:drums.events,bass:s.bass.notes,guitar:s.guitar.events},null,2));
  const file=path.join(folder,name+'.wav');
  fs.renameSync(pending,file);
  console.log(file);
}

if(process.argv[1]&&fileURLToPath(import.meta.url)===path.resolve(process.argv[1])){
  const [tonic,tempo='114',seed='1968',answer]=process.argv.slice(2);
  if(answer&&!/^\d+x\d+$/.test(answer)) throw Error('Expected play x rest, e.g. 2x2');
  const [play,rest]=answer?answer.split('x').map(Number):[];
  await print({tonic,tempo:Number(tempo),seed:Number(seed),gap:answer?{play,rest}:null});
}
