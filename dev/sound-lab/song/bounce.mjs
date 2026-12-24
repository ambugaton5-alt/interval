import {createHash} from 'node:crypto';
import {readFileSync,writeFileSync} from 'node:fs';
import {createRequire} from 'node:module';
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
import {loudness,measureWav} from '../../tools/loudness.mjs';
import {offline} from '../live/offline.mjs';
import {out,base,html,pack,acoustic} from './package.mjs';
import {wav} from './wave.mjs';
const rate=48000,bar=4*rate*60/(acoustic?76:100),frames=Math.round((acoustic?36:48)*bar);
const hash=file=>createHash('sha256').update(readFileSync(file)).digest('hex');
const {chromium}=createRequire(import.meta.url)('playwright');
const browser=await chromium.launch({channel:'chrome',args:['--mute-audio']});
let raw,sections;
try{
  pack(1);
  const page=await browser.newPage({offline:true,serviceWorkers:'block'});
  page.on('pageerror',err=>console.error(err));
  page.on('console',msg=>console.log(msg.text().slice(0,240)));
  await page.goto(pathToFileURL(html).href);
  sections=await page.evaluate(()=>bank.sections);
  raw=await offline(page,frames,[],{},{once:true});
}finally{await browser.close();}
const trim=10**((-21-loudness(raw,rate).integratedLUFS)/20);
const mix=raw.map(x=>x.map(v=>v*trim));
for(const s of sections)s.lufs=loudness(mix.map(x=>x.subarray(s.first*bar,s.last*bar)),rate).integratedLUFS;
const file=wav(mix),master=measureWav(file);
console.log({trim,sections,master});
assert.ok(master.truePeakDBTP< -1 && Math.abs(master.monoDeltaLU)<1);
assert.ok(master.channels.every(c=>Math.abs(c.dc)<.001));
writeFileSync(base+'.wav',file);
pack(trim);
const inputs=Object.fromEntries([out+'bank.json',base+'.wav',html,...(acoustic?['dev/sound-lab/acoustic/page.html','dev/sound-lab/acoustic/app.js']:['rig/riffsmith-clean.json','rig/nam-engine.wasm']),
  ...['clock.mjs','graph.mjs','processor.js'].map(f=>'dev/sound-lab/live/'+f)].map(f=>[f,hash(f)]));
writeFileSync(out+'results.json',JSON.stringify({trim,master,sections,inputs},null,2));
console.log(inputs);
