// node dev/sound-lab/expression/compare.mjs [--piano] [--baseline] [0 1 2 3 4]
// Run after studio renders. --piano additionally rebuilds the isolated
// piano using local samples and the studio encoder. No files are written.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {decodeWav,loudness} from '../../tools/loudness.mjs';
import {sha} from '../pressure/common.mjs';
import {eq} from '../pressure/amp.mjs';
import {record} from '../grand/recording.mjs';
import {hammers} from '../pianist/hammer.mjs';
import {titles} from '../pianist/book.mjs';

const args=new Set(process.argv.slice(2));
const piano=args.delete('--piano'),baseline=args.delete('--baseline');
const indices=args.size?[...args].map(Number):[0,1,2,3,4];
assert.ok(indices.every(i=>Number.isInteger(i)&&i>=0&&i<5),'Expected take numbers 0–4');
const rows=[];
const fixed=n=>Number(n.toFixed(2));

// Four-bar blocks begin at bar one. Exclude the appended tag and release
// from all phrase measurements, but keep them for whole-track loudness.
function arc(channels,bars,width) {
  const power=Array.from({length:bars},(_,j)=>{
    const a=Math.round(j*width),b=Math.round((j+1)*width);
    assert.ok(b<=channels[0].length);
    let sum=0;
    for(const ch of channels)for(let n=a;n<b;n++)sum+=ch[n]*ch[n];
    return sum/((b-a)*channels.length);
  });
  const peaks=[],levels=[];
  for(let j=0;j<bars;j+=4){
    const block=power.slice(j,j+4);
    peaks.push(block.indexOf(Math.max(...block))+1);
    levels.push(fixed(10*Math.log10(block.reduce((x,y)=>x+y)/4)));
  }
  return {peaks:peaks.join(' '),levels:levels.join(' ')};
}

function read(folder,i) {
  const path='dev/sound-lab/out/'+folder+'/';
  const {score,log,trim,result}=JSON.parse(readFileSync(path+i+'.json'));
  const {frames,tempo,rate,drums,events}=score;
  const bytes=readFileSync(path+titles[i]+'.wav');
  assert.equal(sha(bytes),result.master.sha,'Score and WAV disagree');
  const wav=decodeWav(bytes);
  assert.equal(wav.rate,rate);
  assert.equal(wav.channels.length,2);
  assert.equal(wav.channels[0].length,frames);
  const lu=loudness(wav.channels,rate).integratedLUFS;
  assert.ok(Math.abs(lu-result.master.integratedLUFS)<.02,'Master loudness mismatch');
  const bars=[16,16,16,24,20][i],width=rate*60/tempo*(i===1?3:4);
  const keys=new Map(log.map(e=>[e.id,e]));
  assert.equal(keys.size,log.length);
  const strikes=events.filter(e=>e.role==='piano');
  assert.equal(strikes.length,log.length);
  for(const note of strikes)for(const k of ['n','frame','endFrame','v'])
    assert.equal(keys.get(note.id)?.[k],note[k],'Score and strike log disagree at '+note.id);
  const notes=log.filter(e=>e.frame<Math.round(width*bars));
  const v=notes.map(e=>e.v).sort((a,b)=>a-b);
  const mix=arc(wav.channels,bars,width);
  const row={title:titles[i],folder,LUFS:fixed(lu),
    'velocity 10/50/90':[.1,.5,.9].map(q=>fixed(v[Math.round(q*(v.length-1))])).join('/'),
    'layer ≥.79':notes.filter(e=>e.source.layer>=.79).length+'/'+v.length,
    'mix peak bars':mix.peaks,'mix dBFS':mix.levels};
  if(piano){
    const take=record(score,hammers(score));
    assert.deepEqual(take.log,log,'Studio performance changed');
    const keys=take.pcm.map(ch=>eq(ch,['hp',i?54:36,.76],['peak',323,.95,-1.3],['high',4700,.72,-.8])
      .map(x=>x*trim.piano*trim.master));
    const isolated=arc(keys,bars,width);
    row['piano peak bars']=isolated.peaks;
    row['piano dBFS']=isolated.levels;
  }
  rows.push(row);
  return {lu,bed:{frames,tempo,rate,drums,events:events.filter(e=>e.role!=='piano')}};
}

for(const i of indices){
  const before=read('pianist',i);
  if(baseline)continue;
  const after=read('expression',i);
  assert.deepEqual(after.bed,before.bed,titles[i]+' backing score changed');
  assert.ok(Math.abs(before.lu-after.lu)<.2,titles[i]+' differs by 0.2 LU or more');
}
console.log('Loudest bar (1–4) and stereo RMS dBFS for each four-bar block. Peak positions are descriptive.');
console.table(rows);
if(!baseline)console.log(indices.length+' matched backing scores and WAV pairs within 0.2 LU.');
