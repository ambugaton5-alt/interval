// Print every take through the packed browser graph. Keep reusable float
// stems keyed to that exact player, before the common listening trim.
import {readFileSync,writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {pathToFileURL} from 'node:url';
import {createRequire} from 'node:module';
import assert from 'node:assert/strict';
import {loudness} from '../../tools/loudness.mjs';
import {amplified,out,pack} from '../song/package.mjs';
import {offline} from '../live/offline.mjs';
import {bars,sections} from './score.mjs';
import {voicings} from './rig.mjs';
if(!amplified)throw Error('Use --amplified');
const html=out+'signal.html',bar=115200,frames=bar*bars.length,preroll=4096;
const digest=file=>createHash('sha256').update(readFileSync(file)).digest('hex');
pack(1,html);
const version=digest(html)+digest('dev/sound-lab/live/offline.mjs');
const {chromium}=createRequire(import.meta.url)('playwright');
const browser=await chromium.launch({channel:'chrome',args:['--mute-audio']});
try{
  const page=await browser.newPage({offline:true,serviceWorkers:'block'});
  page.on('pageerror',console.error);
  page.on('console',m=>console.log(m.text().slice(0,180)));
  await page.goto(pathToFileURL(html).href);
  const report={version,browser:browser.version(),stems:{}};
  async function render(key,rigKey,levels={},count=0){
    const size=frames+bar*count;
    const raw=await offline(page,size+preroll,[],levels,{once:true,rigKey,preroll,impulse:levels.guitar===0});
    const pcm=raw.map(x=>x.subarray(preroll));
    for(const x of pcm){
      for(const [i,b] of bars.entries())for(const [start,end] of b.stops)
        assert.ok(x.subarray((i+count+start/4)*bar,(i+count+end/4)*bar).every(v=>v===0),'Sound in rest '+key+' '+(i+1));
    }
    const file=out+key+'.f32';
    writeFileSync(file,Buffer.concat(pcm.map(x=>Buffer.from(x.buffer,x.byteOffset,x.byteLength))));
    const lu=p=>loudness(p,48000).integratedLUFS;
    const sectionLU=sections.map(s=>lu(pcm.map(x=>x.subarray((s.first+count)*bar,(s.last+count)*bar))));
    report.stems[key]={hash:digest(file),lufs:lu(pcm),sectionLU};
    console.log(key,lu(pcm),sectionLU.map(x=>x.toFixed(1)));
  }
  for(const key of Object.keys(voicings()))await render(key,key,{bass:0,kit:0});
  await render('kit','clean',{bass:0,guitar:0});
  await render('bass','clean',{kit:0,guitar:0});
  // Separate proof that adding the three post-room stems reproduces
  // the full mix. It exercises the original faders and nonlinear path.
  await render('trio','crunch');
  await page.evaluate(()=>{
    const beats=4*bank.bars.length;
    const notes=bank.commands.map(e=>({...e,beat:e.beat+4*(1+Math.floor(e.beat/beats))}));
    const hats=notes.filter(e=>e.lane==='H');
    for(let i=0;i<8;i++){
      const h=hats[(i*2)%hats.length];
      notes.push({...h,beat:i,key:bank.commands.length+i,id:'count'+i,
        gain:h.gain*(i===0?1.15:i<4?.93:.7),alternatives:[]});
    }
    bank.bars.unshift({name:'Count',stops:[]});
    bank.commands=notes.sort((a,b)=>a.beat-b.beat);
  });
  await render('backing','clean',{guitar:0},1);
  assert.equal(digest(html)+digest('dev/sound-lab/live/offline.mjs'),version);
  writeFileSync(out+'prints.json',JSON.stringify(report,null,2));
}finally{await browser.close();}
