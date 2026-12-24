import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import { randomInt, createHash } from 'node:crypto';
import { decodeWav, measure } from '../../tools/loudness.mjs';
import { ensureDecodedBanks } from '../session-players/decode-banks.mjs';
import { renderDrumTrack } from '../session-players/players/drummer.mjs';
import { renderBassTrack } from '../session-players/players/bassist.mjs';
import { renderVirtualGuitar } from '../session-players/virtual-guitar.mjs';
import { mixSessionStems, loadStudioRoomIR } from '../session-players/mixer.mjs';
import { writeWav16Stereo } from '../session-players/render-session.mjs';
import { eq } from '../pressure/amp.mjs';
import { appPrint, listen, out, root } from './browser.mjs';
import { score } from './score.mjs';
import { pack } from './pack.mjs';

process.chdir(root);
fs.mkdirSync(out,{recursive:true});
process.env.TEMP=process.env.TMP=out;
const key=path.join(out,'assignment.json');
assert(!fs.existsSync(key),'A blind round exists. Preserve the entire round before rerendering.');
await ensureDecodedBanks();
const {chart,drums:dp,bass:bp,guitar:gp}=score();
const sr=48000, frames=Math.round(12*chart.barSec*sr);
const {info,bytes}=await appPrint();
assert.equal(info.engine,'v2');
assert.equal(info.bars,24);
assert(info.amped && info.attacks.drums && info.attacks.bass && info.attacks.gtr);
assert.equal(info.tempo,114);
assert.equal(info.key,'A');
assert.deepEqual(info.changes.split(' ').map(r=>({I7:'A7',IV7:'D7',V7:'E7'})[r]),
  chart.bars.map(b=>b.chords[0].symbol));
const app=decodeWav(bytes);
assert.equal(app.rate,sr);
assert.equal(app.channels.length,2);

const drums=renderDrumTrack(dp,chart);
const bass=renderBassTrack(bp,chart);
const guitar=await renderVirtualGuitar({events:gp.events,seconds:chart.durationSec,seed:chart.seed});
assert(guitar.stats.totalNotes>0 && guitar.stats.diRms>0 && drums.events.length && bass.notes.length);
console.log('Trio',drums.events.length,bass.notes.length,guitar.stats);
const roomIR=loadStudioRoomIR();
const trio=mixSessionStems({drums,bass,guitar,roomIR});
// Preserve the exact performances. Trim both direct cymbals and their room send.
// Unstack the finger rig and desk presence peaks. Restore low-mid note body.
const softer=x=>x.map(v=>v*10**(-4.5/20));
const warm=eq(bass.mono,['peak',145,0.85,1.8],['peak',980,0.8,-3.6],['high',2300,0.71,-1.4]);
const remix=mixSessionStems({
  drums:{...drums,cymL:softer(drums.cymL),cymR:softer(drums.cymR)},
  bass:{...bass,mono:warm},guitar,roomIR
});

function candidate(name,channels,skip=0) {
  const audio=channels.map(x=>{
    assert(x.length>=frames+skip);
    const y=Float64Array.from(x.subarray(skip,skip+frames));
    assert(y.every(Number.isFinite));
    for(let i=0;i<960;i++) y[frames-1-i]*=i/960;
    return y;
  });
  const m=measure(audio,sr);
  assert(Number.isFinite(m.integratedLUFS) && Number.isFinite(m.truePeakDBTP));
  return {name,audio,lu:m.integratedLUFS,peak:m.truePeakDBTP};
}
const versions=[
  candidate('Band v2',app.channels,256), // export pre-roll in 05-transport-io.js
  candidate('Session trio',[trio.master.L,trio.master.R]),
  candidate('Session remix',[remix.master.L,remix.master.R])
];
const target=Math.min(-16,...versions.map(v=>v.lu-v.peak-1.2));
for(let i=2;i>0;i--){
  const j=randomInt(i+1);
  [versions[i],versions[j]]=[versions[j],versions[i]];
}
const assignment={}, hashes=new Set();
fs.mkdirSync(listen,{recursive:true});
for(const [i,v] of versions.entries()){
  const letter='ABC'[i], file=path.join(listen,letter+'.wav');
  const gain=10**((target-v.lu)/20);
  const [l,r]=v.audio.map(ch=>ch.map(x=>x*gain));
  writeWav16Stereo(file,l,r,sr);
  const data=fs.readFileSync(file);
  const {channels,rate}=decodeWav(data);
  const m=measure(channels,rate);
  assert(Math.abs(m.integratedLUFS-target)<0.025 && m.truePeakDBTP<=-1);
  const sha256=createHash('sha256').update(data).digest('hex');
  hashes.add(sha256);
  assignment[letter]={source:v.name,sha256,lu:m.integratedLUFS,peak:m.truePeakDBTP};
}
assert.equal(hashes.size,3);
fs.writeFileSync(key,JSON.stringify({assignment,info,frames,sr},null,2),{flag:'wx'});
pack();
console.log('Matched',target.toFixed(2),'LUFS,',frames,'frames each. Player:',listen);
