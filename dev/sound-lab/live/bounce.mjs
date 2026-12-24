import {readFileSync,writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import {decode} from './decode.mjs';
import {createBand} from './clock.mjs';
import {measure,measureWav,loudness} from '../../tools/loudness.mjs';
import {createRequire} from 'node:module';
import {pathToFileURL} from 'node:url';
import {html,pack} from './package.mjs';
import {offline} from './offline.mjs';

const out='dev/sound-lab/out/02/';
const bank=decode(JSON.parse(readFileSync(out+'bank.json')));
const {rate,bpm,bars,commands,beats}=bank;
const length=Math.round(rate*60*beats*bars.length/bpm);
const stamp=x=>createHash('sha256').update(x).digest('hex');

// Print the downbeat after the pickup as a natural ending for the phone file.
// The first 16 bars must match a fresh live pass before dither.
const end=beats*bars.length;
const coda=commands.filter(e=>e.beat===0 && e.lane!=='H')
  .map(e=>({...e,beat:end,...(e.lane==='bass'?{duration:1.375}:{})}));
const band=createBand({...bank,bars:bars.concat({name:'Em7'}),commands:commands.concat(coda)},rate);
band.start({first:0,last:bars.length+1,bpm,revision:1});
const frames=length+Math.round(rate*1.5);
const stems=Array.from({length:3},()=>new Float32Array(frames));
const [bass,left,right]=stems;
band.render(...stems.map(x=>x.subarray(0,length)));
const performance={...band.status};
assert.equal(performance.bass,100);
assert.equal(performance.drums,232);
assert.equal(performance.overruns,0);
band.render(...stems.map(x=>x.subarray(length)));

const {chromium}=createRequire(import.meta.url)('playwright');
const browser=await chromium.launch({channel:'chrome',args:['--mute-audio']});
let raw;
try {
  pack(1);
  const page=await browser.newPage({serviceWorkers:'block'});
  page.on('pageerror',e=>console.error(e));
  await page.goto(pathToFileURL(html).href);
  raw=await offline(page,frames,coda);
}finally{await browser.close();}
const trim=10**((-21-loudness(raw.map(x=>x.subarray(0,length)),rate).integratedLUFS)/20);
const mix=raw.map(x=>x.map((v,i)=>v*trim*Math.min(1,(frames-1-i)/(.05*rate))));
const soloBass=measure([bass,bass],rate);
const soloKit=measure([left,right],rate);
const sections=Array.from({length:4},(_,i)=>
  loudness(mix.map(x=>x.subarray(i*length/4,(i+1)*length/4)),rate).integratedLUFS);

function wave16(channels) {
  const buf=Buffer.alloc(44+4*frames);
  buf.write('RIFF');buf.writeUInt32LE(buf.length-8,4);buf.write('WAVEfmt ',8);
  buf.writeUInt32LE(16,16);buf.writeUInt16LE(1,20);buf.writeUInt16LE(2,22);
  buf.writeUInt32LE(rate,24);buf.writeUInt32LE(rate*4,28);
  buf.writeUInt16LE(4,32);buf.writeUInt16LE(16,34);
  buf.write('data',36);buf.writeUInt32LE(frames*4,40);
  let seed=457;
  const uniform=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  for(let i=0;i<frames;i++) for(let c=0;c<2;c++) {
    const value=channels[c][i];
    if(!Number.isFinite(value) || Math.abs(value)>=1) throw Error('Invalid PCM at '+i);
    buf.writeInt16LE(Math.round(value*32768+uniform()-uniform()),44+i*4+c*2);
  }
  return buf;
}
const file=wave16(mix);
const master=measureWav(file);
assert.ok(master.truePeakDBTP < -1 && Math.abs(master.monoDeltaLU)<1);
for(const x of [soloBass,soloKit,master]){
  assert.ok(x.channels.every(c=>Math.abs(c.dc)<.001));
}
const report={trim,performance,sections,master,soloBass,soloKit,sha256:stamp(file),
  bank:stamp(readFileSync(out+'bank.json')),clock:stamp(readFileSync('dev/sound-lab/live/clock.mjs'))};
writeFileSync(out+'Interval-Pocket.wav',file);
pack(trim);
writeFileSync(out+'results.json',JSON.stringify(report,null,2));
console.log({trim,sections,master,sha256:report.sha256});
