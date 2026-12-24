// Run after the master is printed. Offline Chrome and disposable profiles.
import {readFileSync,writeFileSync} from 'node:fs';
import {createRequire} from 'node:module';
import {createHash} from 'node:crypto';
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
import {decodeWav,measure} from '../../tools/loudness.mjs';
import {offline} from '../live/offline.mjs';
import {acoustic,html,base,out} from '../song/package.mjs';
if(!acoustic)throw Error('Use --acoustic');
const results=JSON.parse(readFileSync(out+'results.json'));
for(const [path,hash] of Object.entries(results.inputs))
  assert.equal(createHash('sha256').update(readFileSync(path)).digest('hex'),hash,path);
const {chromium}=createRequire(import.meta.url)('playwright');
const browser=await chromium.launch({channel:'chrome',args:['--mute-audio']});
const errors=[],report={browser:browser.version()};
async function open(width,height,fallback=false){
  const p=await browser.newPage({viewport:{width,height},isMobile:width<800,hasTouch:true,offline:true,serviceWorkers:'block'});
  if(fallback)await p.addInitScript(()=>Object.defineProperty(AudioContext.prototype,'audioWorklet',{get(){}}));
  p.setDefaultTimeout(18000);
  p.on('pageerror',e=>errors.push(e.message));
  p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,160));});
  p.on('request',r=>{if(/^https?:/.test(r.url()))errors.push('Unexpected request');});
  await p.goto(pathToFileURL(html).href);
  assert.equal(await p.locator('.cell').count(),36);
  assert.equal(await p.locator('#tab .note').count(),6);
  assert.ok(await p.evaluate(()=>document.body.scrollWidth<=innerWidth));
  await p.screenshot({path:out+'player-'+width+'.png',fullPage:true});
  return p;
}
async function live(width,height,fallback){
  const p=await open(width,height,fallback);
  const tap=id=>p.tap('#'+id);
  await p.evaluate(()=>{play();play();});
  await tap('trade');
  await p.fill('#bpm','104');
  await tap('play');
  await p.waitForFunction(()=>running&&!by('pending').textContent);
  assert.equal(await p.evaluate(()=>ready),!fallback);
  assert.ok(await p.evaluate(()=>active.trade && active.last===4));
  await p.evaluate(()=>{
    for(const id of ['lead','guitar','volume','click']){
      const a=ctx.createAnalyser();
      graph[id].connect(a);
      window[id+'Peak']=()=>{
        const x=new Float32Array(a.fftSize);
        a.getFloatTimeDomainData(x);
        return Math.max(...x.map(Math.abs));
      };
    }
  });
  await p.waitForFunction(()=>leadPeak()>.005&&guitarPeak()>.001&&volumePeak()>.005);
  await p.waitForFunction(()=>by('cue').textContent==='Your turn');
  await p.waitForFunction(()=>leadPeak()<.000001 && guitarPeak()>.003 && here===0 && by('notes').querySelector('.on'));
  await p.screenshot({path:out+'trade-'+width+'.png',fullPage:true});
  await tap('turn');
  await p.waitForFunction(()=>here===8&&!active.trade);
  await p.selectOption('#variant','1');
  // Read the complete tab in the same browser frame as its bar and chord.
  const readTurn=async chord=>(await p.waitForFunction(name=>
    here===9&&by('chord').textContent===name&&!by('pending').textContent&&
    [...by('notes').children].map(x=>x.textContent),chord)).jsonValue();
  assert.deepEqual(await readTurn('F'),['8','5']);
  await p.selectOption('#variant','0');
  await p.locator('.cell').nth(9).tap();
  assert.deepEqual(await readTurn('Fm'),['8','9']);
  await tap('practice');
  await tap('steel');
  await p.waitForFunction(()=>leadPeak()===0&&guitarPeak()>.003&&graph.bass.gain.value<.0001);
  await tap('steel');
  assert.ok(await p.evaluate(()=>pressed('muteLead')&&!pressed('muteBass')));
  await tap('practice');
  await tap('click');
  await p.waitForFunction(()=>clickPeak()>.005);
  await p.fill('#volume','0');
  await p.waitForFunction(()=>volumePeak()<.00001);
  await tap('click');
  await p.fill('#volume','78');
  await tap('study');
  await p.fill('#bpm','68');
  await p.waitForFunction(()=>active.last===12&&active.bpm===68);
  await tap('play');
  await p.waitForFunction(()=>!running&&ctx.state==='suspended');
  await p.selectOption('#loop','0');
  await p.evaluate(()=>{startBar=35;});
  await tap('play');
  await p.waitForFunction(()=>running&&here===35);
  await p.waitForFunction(()=>!running&&by('pending').textContent==='Song finished.');
  await p.close();
  report[width]={height,fallback};
  console.log('Live pass',width);
}

async function print(){
  const p=await open(1280,900);
  const reference=decodeWav(readFileSync(base+'.wav'));
  const fresh=await offline(p,results.master.frames,[],{},{once:true});
  let diff=0;
  for(let c=0;c<2;c++)for(let i=0;i<fresh[c].length;i++)
    diff=Math.max(diff,Math.abs(fresh[c][i]-reference.channels[c][i]));
  assert.ok(diff<1e-6);report.diff=diff;
  const n=Math.round(2*48000*240/76),range={first:20,last:28};
  const stems=[];
  for(const id of ['lead','guitar','kit','bass','click']){
    const pcm=await offline(p,n,[],{lead:0,guitar:0,kit:0,bass:0,[id]:1},range);
    stems.push(pcm);
    const m=measure(pcm,48000);
    assert.ok(m.integratedLUFS!=null&&m.integratedLUFS> -55);
    report[id]=m.integratedLUFS;
  }
  const full=await offline(p,n,[],{},range);
  const peaks=[];
  for(let mask=1;mask<32;mask++){
    const sum=[0,1].map(c=>Float32Array.from({length:n},(_,i)=>{
      let v=0;
      for(let j=0;j<5;j++)if(mask&(1<<j))v+=stems[j][c][i];
      return v;
    }));
    if(mask===15)for(let c=0;c<2;c++)assert.ok(sum[c].every((x,i)=>Math.abs(x-full[c][i])<1e-6));
    peaks.push(measure(sum,48000).truePeakDBTP);
  }
  report.maxMix=Math.max(...peaks);
  assert.ok(report.maxMix< -1);
  for(const volume of [0,.4,.8]){
    const take=await offline(p,48000,[],{volume},range);
    for(let c=0;c<2;c++)assert.ok(take[c].every((v,i)=>Math.abs(v-volume*full[c][i])<1e-6));
  }
  await p.close();
  console.log('Print pass',report);
}
try{
  await Promise.all([live(320,660,true),live(390,844,false),print()]);
  assert.deepEqual(errors,[]);
  writeFileSync(out+'browser.json',JSON.stringify(report,null,2));
}finally{if(errors.length)console.log(errors);await browser.close();}
