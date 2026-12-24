import {readFileSync,writeFileSync} from 'node:fs';
import {loudness,measure,measureWav} from '../tools/loudness.mjs';
import {scores,sha} from './session.mjs';

const path = 'dev/sound-lab/out/';
const read = name => readFileSync(path+name);
const {sessions,inputs,browser} = JSON.parse(read('sessions.json'));
const charts = await scores();
for (const [file,hash] of Object.entries(inputs))
  if (sha(readFileSync(file)) !== hash) throw Error('Re-render after change in '+file);

// Initial fader positions in integrated stereo LUFS before common gain.
// Preserve dynamics within each part. One trim per session covers every
// combination of mutes, so the solo button never changes an instrument's gain.
const targets = {
  'motown-soul': {drums:-20,bass:-22,gtr:-22},
  'funk-pocket': {drums:-20,bass:-21},
  'modern-pop': {drums:-20,bass:-23,gtr:-21},
  'soul-68': {drums:-22,bass:-23,gtr:-20}
};
function sum(parts,frames) {
  return [0,1].map(c=>{
    const y = new Float32Array(frames);
    for (const channels of parts) {
      const x = channels[c] ?? channels[0];
      for (let i=0;i<frames;i++) y[i] += x[i];
    }
    return y;
  });
}

function wav(channels,rate) {
  const n = channels[0].length;
  const b = Buffer.alloc(44+6*n);
  b.write('RIFF'); b.writeUInt32LE(b.length-8,4); b.write('WAVEfmt ',8);
  b.writeUInt32LE(16,16); b.writeUInt16LE(1,20); b.writeUInt16LE(2,22);
  b.writeUInt32LE(rate,24); b.writeUInt32LE(6*rate,28); b.writeUInt16LE(6,32);
  b.writeUInt16LE(24,34); b.write('data',36); b.writeUInt32LE(n*6,40);
  let seed = 12345;
  const rand = () => ((seed = (Math.imul(1664525,seed)+1013904223)>>>0) / 4294967296);
  for (let i=0,p=44;i<n;i++) for (const x of channels) {
    b.writeIntLE(Math.round(x[i]*8388608 + rand()-rand()),p,3);
    p+=3;
  }
  return b;
}

const player = [], measurements = [];
for (const {id,title,hint,frames,rate,marks,meter,bpm,stems,trace,seed,sourceHash,eventHash} of sessions) {
  const chart = charts.find(c=>c.id===id);
  if (chart?.eventHash !== eventHash || chart.sourceHash !== sourceHash) throw Error('Re-render '+id);
  const parts = {}, levels = {}, subsets = {};
  const keys = Object.keys(stems);
  for (const role of keys) {
    const {count,file,hash} = stems[role], buf = read(file);
    if (sha(buf)!==hash || buf.length!==frames*count*4) throw Error('Invalid stem '+file);
    const ch = Array.from({length:count},(_,i)=>new Float32Array(buf.buffer,buf.byteOffset+4*i*frames,frames).slice());
    const level = loudness([ch[0],ch[1] ?? ch[0]],rate).integratedLUFS;
    if (level == null || level < -60) throw Error('Silent '+file);
    const db = targets[id][role]-level;
    levels[role] = {level,db};
    parts[role] = ch.map(x=>x.map(y=>y*10**(db/20)));
  }
  let limit = -Infinity;
  for (let mask=1; mask < 2**keys.length; mask++) {
    const roles = keys.filter((_,k)=>mask & (1<<k));
    const channels = sum(roles.map(role=>parts[role]),frames);
    // Include the periodic join for intersample peaks.
    const wrapped = channels.map(x=>{
      const y = new Float32Array(frames+96);
      y.set(x.subarray(-48)); y.set(x,48); y.set(x.subarray(0,48),frames+48);
      return y;
    });
    const peak = measure(wrapped,rate).truePeakDBTP;
    if (!Number.isFinite(peak)) throw Error('Empty subset');
    subsets[roles.join('+')] = peak;
    limit = Math.max(limit,peak);
  }
  const trim = Math.min(-1.5-limit,-21-loudness(sum(Object.values(parts),frames),rate).integratedLUFS);
  const data = {};
  for (const [role,channels] of Object.entries(parts)) {
    const bytes = Buffer.alloc(frames*channels.length*2);
    let p = 0;
    for (const x of channels) for (let j=0;j<x.length;j++) {
      x[j] *= 10**(trim/20);
      bytes.writeInt16LE(Math.round(x[j]*32768),p);
      p+=2;
    }
    data[role]=bytes.toString('base64');
  }
  const mix = wav(sum(Object.values(parts),frames),rate);
  const stats = measureWav(mix);
  if (stats.truePeakDBTP > -1.4 || stats.integratedLUFS == null) throw Error('Invalid output');
  console.log(id,stats.integratedLUFS.toFixed(2),'LUFS',stats.truePeakDBTP.toFixed(2),'dBTP');
  writeFileSync(path+id+'.wav',mix);
  measurements.push({id,seed,sourceHash,eventHash,kit:trace.kit,hits:trace.hits,
    bass:trace.bass.length,guitar:trace.gtr?.length ?? 0,levels,trim,preTrimPeaks:subsets,
    worstDBTP:limit+trim,stats,wavHash:sha(mix)});
  player.push({title,hint,frames,rate,marks,meter,bpm,data});
}
writeFileSync(path+'measurements.json',JSON.stringify({browser,measurements},null,2)+'\n');
writeFileSync(path+'audio.json',JSON.stringify(player));
