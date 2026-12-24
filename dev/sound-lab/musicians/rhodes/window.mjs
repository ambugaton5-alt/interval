import assert from 'node:assert/strict';
import {mkdirSync,writeFileSync} from 'node:fs';
import {measure} from '../../../tools/loudness.mjs';
import {input,inputHashes,rate,lu,normalize,sha} from '../../pressure/common.mjs';
import {bank,render,stage} from './stage.mjs';

const base='dev/sound-lab/out/musicians/',out=base+'214/rhodes/';
const score=JSON.parse(input(base+'neosoul-theme.json'));
const old=input(base+'neosoul-theme-keys.wav');
const frames=(old.length-44)/4;
assert.equal(old.readUInt32LE(24),rate);
assert.equal(old.readUInt16LE(34),16);
assert.equal(old.readUInt16LE(22),2);
assert.equal(old.toString('ascii',36,40),'data');
const pcm=b=>[0,1].map(c=>Float32Array.from({length:frames},(_,i)=>b.readInt16LE(44+i*4+2*c)/32768));
const notes=score.events.filter(e=>e.inst==='keys'&&e.k==='on').map(({n,t,v})=>{
  const off=score.events.find(e=>e.inst==='keys'&&e.k==='off'&&e.t0===t&&e.n===n);
  assert.ok(off);
  return {n,t,d:off.t-t,v};
});
assert.equal(notes.length,153);
assert.equal(score.song.tempo,86);
assert.equal(score.song.sections[0].bars,12);
// A few brief pedal catches in each bar. Change the pedal early on ii–V,
// and at the borrowed minor third. Let the held C cross on its own finger.
// Units are sixteenths from each bar. Keep the second chorus more open.
const catches=[
  [[5,6.31],[10,13.66]],[[5,7.79],[12,14.37]],
  [[5,6.29],[10,14.67]],[[4,6.32],[8,10.78]],
  [[5,6.24],[13,15.7]],[[8,11.94]],
  [[5,6.37],[14,15.72]],[[8,10.45]],
  [[5,6.29],[10,14.42]],[[6,7.75],[12,13.18]],
  [[4,6.17],[12,13.3]],[[1,5.78],[12,15.47]]
];
const tick=slot=>256+Math.round(rate*60/score.song.tempo*slot/4);
const pedals=[];
for(let i=0;i<24;i++){
  for(const [a,b] of catches[i%12]){
    if(i>=12&&i<20&&a<8)continue;
    pedals.push({start:tick(i*16+a),end:tick(i*16+b)});
  }
}
const {rows,mono}=render(notes,pedals,frames);
const before=lu(pcm(old));
const keys=normalize(stage(mono),before);
function encode(stem){
  const wav=Buffer.alloc(old.length);
  old.copy(wav,0,0,44);
  for(let c=0;c<2;c++)for(let i=0;i<frames;i++){
    const sample=stem[c][i];
    assert.ok(Number.isFinite(sample)&&Math.abs(sample)<.999);
    wav.writeInt16LE(Math.round(sample*32767),44+i*4+c*2);
  }
  assert.ok(wav.subarray(44,44+256*4).every(x=>x===0));
  return wav;
}
const wav=encode(keys),check=measure(pcm(wav),rate);
const original={},dominant={};
let missing=0;
for(const row of rows){
  const {n,v,recording:r}=row;
  const zones=bank.zones.filter(z=>n>=z.lo&&n<=z.hi);
  const distance=z=>Math.max(0,z.vlo-v,v-z.vhi);
  let z=zones.find(z=>z.vlo<=v&&v<z.vhi);
  if(!z){
    missing++;
    z=zones.reduce((a,b)=>distance(a)<=distance(b)?a:b);
  }
  original[z.vlo]=(original[z.vlo]||0)+1;
  const band=r.blend>.5?r.hi:r.lo;
  dominant[band]=(dominant[band]||0)+1;
}
const summary={frames,notes:notes.length,before,after:check.integratedLUFS,
  peak:check.truePeakDBTP,monoDelta:check.monoDeltaLU,channels:keys.map(x=>lu([x])),
  original,missing,dominant,pedalHolds:rows.filter(r=>r.damp>r.keyUp).length,
  minCorrelation:Math.min(...rows.map(r=>r.recording.correlation)),sha:sha(wav)};
assert.ok(Math.abs(before-summary.after)<.01&&summary.peak<-1&&Math.abs(summary.monoDelta)<.25);
assert.ok(Math.abs(summary.channels[0]-summary.channels[1])<.35);
assert.deepEqual(original,{.335:153});
assert.ok(Object.keys(dominant).length>=4);
assert.ok(rows.some(r=>r.n===60&&r.keyUp-r.start>4*rate));
assert.ok(rows.every((r,i)=>r.start===256+Math.round(notes[i].t*rate)&&r.n===notes[i].n));
mkdirSync(out,{recursive:true});
writeFileSync(out+'keys.wav',wav);
writeFileSync(out+'log.json',JSON.stringify({summary,inputHashes,pedals,rows},null,2));
if(process.argv.includes('--monitor')){
  const rhythm=pcm(input(base+'neosoul-theme-rhythm.wav'));
  const mix=keys.map((x,c)=>x.map((v,i)=>i<256?0:v+rhythm[c][i]));
  writeFileSync(out+'monitor.wav',encode(mix));
}
console.log(summary);
