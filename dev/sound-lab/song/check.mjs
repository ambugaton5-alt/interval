// Offline file, disposable muted contexts only. Run after bounce.mjs.
import {createRequire} from 'node:module';
import {pathToFileURL} from 'node:url';
import {createHash} from 'node:crypto';
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import assert from 'node:assert/strict';
import {offline} from '../live/offline.mjs';
import {decodeWav,loudness,measure} from '../../tools/loudness.mjs';
import {html as original,out as folder,base,pack,electric} from './package.mjs';
const evidence=JSON.parse(readFileSync(folder+'results.json'));
// Rebuild the previous player against its frozen bank and reference mix,
// leaving all original HTML, measurements and screenshots alone.
const regression=process.argv.includes('--regression');
const out=regression?(electric?'dev/sound-lab/out/05/regression/':'dev/sound-lab/out/04/regression/'):folder;
const html=regression?out+(electric?'Northbound.html':'Second-Wind.html'):original;
if(regression){
  mkdirSync(out,{recursive:true});
  pack(evidence.trim,html);
}
const preview=process.argv.includes('--preview');
if(preview)pack(evidence.trim,html);
else for(const [file,hash] of Object.entries(evidence.inputs)){
  if(regression && file.startsWith('dev/sound-lab/live/'))continue;
  assert.equal(createHash('sha256').update(readFileSync(file)).digest('hex'),hash,file);
}
const {chromium}=createRequire(import.meta.url)('playwright');
const browser=await chromium.launch({channel:'chrome',args:['--mute-audio']});
const errors=[],report={browser:browser.version()};
async function open(width,height,fallback=false){
  const mobile=width<800;
  const page=await browser.newPage({viewport:{width,height},hasTouch:mobile,isMobile:mobile,
    offline:true,serviceWorkers:'block'});
  if(fallback)await page.addInitScript(()=>Object.defineProperty(AudioContext.prototype,'audioWorklet',{get(){}}));
  page.on('request',r=>{if(/^https?:/.test(r.url()))errors.push('Unexpected network');});
  page.on('pageerror',e=>errors.push(e.message));
  page.on('console',m=>{if(m.type()==='error'||m.type()==='warning')console.log(m.text().slice(0,160));
    if(m.type()==='error')errors.push(m.text().slice(0,100));});
  await page.goto(pathToFileURL(html).href);
  assert.equal(await page.locator('.cell').count(),48);
  assert.ok(await page.evaluate(()=>document.body.scrollWidth<=innerWidth));
  page.setDefaultTimeout(12000);
  return page;
}
async function live(w,h,fallback){
  const page=await open(w,h,fallback);
  const tap=id=>page.tap('#'+id);
  const name=fallback?'fallback':'phone';
  await page.screenshot({path:out+name+'-start.png',fullPage:true});
  await page.evaluate(()=>{play();play();});
  assert.ok(await page.evaluate(()=>!graph&&!running&&!loading));
  if(electric){
    assert.equal(await page.locator('#neck b').count(),6);
    assert.deepEqual(await page.evaluate(()=>editable.map(i=>i+1)),[16,30,40,45]);
    for(const [bar,mask] of [[16,1],[30,3],[40,7],[45,15],[30,13]]){
      await tap('edit'+bar);
      assert.equal(await page.evaluate(()=>settings().edits),mask);
      assert.equal(await page.inputValue('#variant'),mask===15?'1':'mixed');
    }
    await page.selectOption('#variant','0');
    assert.equal(await page.evaluate(()=>settings().edits),0);
    await page.selectOption('#loop','5');
    await page.locator('.cell').nth(29).tap();
    assert.equal(await page.textContent('#chord'),'Gm6');
    assert.equal(await page.textContent('#neck'),'××5756');
    await page.locator('#edit30').press('Space');
    assert.equal(await page.textContent('#neck'),'××5757');
    assert.equal(await page.textContent('#chord'),'G6');
  }
  await tap('turn');
  await page.selectOption('#variant','1');
  assert.equal(await page.textContent('#position'),'Bar 43 of 48');
  await tap('play');
  await page.waitForFunction(()=>running && !by('pending').textContent);
  assert.equal(await page.evaluate(()=>ready),!fallback);
  assert.ok((await page.textContent('#amp')).includes(fallback?'Clean impulse':'RiffSmith Clean'));
  await page.evaluate(()=>{
    window.meter=ctx.createAnalyser();
    graph.volume.connect(meter);
    window.peak=()=>{
      const x=new Float32Array(meter.fftSize);
      meter.getFloatTimeDomainData(x);
      return Math.max(...x.map(Math.abs));
    };
  });
  await page.waitForFunction(()=>peak()>.02);
  if(electric){
    await tap('edit40');
    await page.locator('.cell').nth(44).tap();
    await page.waitForFunction(()=>here===44 && active.edits===11 && by('chord').textContent==='G6');
    assert.equal(await page.textContent('#neck'),'××5757');
    await tap('edit45');
    await page.waitForFunction(()=>active.edits===3);
    await page.locator('.cell').nth(44).tap();
    await page.waitForFunction(()=>here===44 && by('chord').textContent==='Gm6');
    assert.equal(await page.textContent('#neck'),'××5756');
  }
  await page.screenshot({path:out+name+'.png',fullPage:true});
  await page.fill('#bpm','76');await page.fill('#bpm','121');
  await page.selectOption('#variant','0');
  await page.waitForFunction(()=>active.bpm===121 && active.variant===0 && !by('pending').textContent);
  await page.selectOption('#loop','4');
  await page.waitForFunction(()=>active.first===20 && here===20);
  await tap('muteBass');await tap('muteKit');
  await page.waitForFunction(()=>peak()>.012 && graph.bass.gain.value<.001 && graph.kit.gain.value<.001);
  await tap('muteGuitar');
  await page.waitForFunction(()=>peak()<.00005);
  await tap('click');await page.waitForFunction(()=>peak()>.01);
  await page.fill('#volume','0');await page.waitForFunction(()=>peak()<.00001 && graph.volume.gain.value<.001);
  await tap('muteBass');await tap('muteKit');await tap('muteGuitar');await tap('click');
  await page.fill('#volume','78');
  await page.fill('#guitar','55');
  await page.waitForFunction(()=>peak()>.02 && Math.abs(graph.guitar.gain.value-.55)<.01);
  await page.locator('.cell').nth(27).tap();
  await page.waitForFunction(()=>here===27);
  await page.selectOption('#loop','7');
  await tap('play');
  await page.waitForFunction(()=>!running && ctx.state==='suspended');
  await page.locator('.cell').nth(47).tap();
  await tap('play');
  await page.waitForFunction(()=>running && here===47 && !by('pending').textContent);
  await page.waitForFunction(()=>here===40);
  await tap('play');
  await page.selectOption('#loop','0');
  await page.evaluate(()=>{startBar=47;});
  await tap('play');
  await page.waitForFunction(()=>!running && by('pending').textContent==='Song finished.');
  report[name]={width:w,height:h,fallback};
  console.log('Live pass',name);
  await page.close();
}
async function print(){
  const page=await open(1280,880);
  await page.screenshot({path:out+'desktop.png',fullPage:true});
  const samples=48000*2.4,frames=evidence.master.frames;
  if(!preview){
    const wav=decodeWav(readFileSync(base+'.wav'));
    const mix=await offline(page,frames,[],{},{once:true});
    let diff=0;
    for(let c=0;c<2;c++)for(let i=0;i<frames;i++)diff=Math.max(diff,Math.abs(mix[c][i]-wav.channels[c][i]));
    console.log('WAV difference',diff);
    assert.ok(diff<.000001);
    report.diff=diff;
  }
  // Compare every fader combination at a dense entry, then verify monitor
  // linearity at zero, 40 and 80 percent and the measured impulse fallback.
  const range={first:20,last:28};
  const n=samples*4;
  const stems=[];
  for(const role of ['bass','kit','guitar','click']){
    const levels={bass:0,guitar:0,kit:0,[role]:1};
    const x=await offline(page,n,[],levels,range);
    stems.push(x);
    const level=loudness(x,48000).integratedLUFS;
    console.log(electric?'Chorus':'Lift',role,level);
    assert.ok(level!==null&&level> -55);
    report[role]=level;
  }
  const full=await offline(page,n,[],{},range);
  const combinations=[];
  for(let mask=1;mask<16;mask++){
    const sum=[0,1].map(c=>Float32Array.from({length:n},(_,i)=>{
      let v=0;
      for(let j=0;j<4;j++)if(mask&(1<<j))v+=stems[j][c][i];
      return v;
    }));
    if(mask===7)for(let c=0;c<2;c++)assert.ok(sum[c].every((x,i)=>Math.abs(x-full[c][i])<1e-6));
    const m=measure(sum,48000);
    assert.ok(m.truePeakDBTP< -1);
    combinations.push(m.truePeakDBTP);
  }
  report.combinations=combinations;
  for(const volume of [0,.4,.8]){
    const part=await offline(page,48000,[],{volume},range);
    for(const c of [0,1])assert.ok(part[c].every((x,i)=>Math.abs(x-full[c][i]*volume)<1e-6));
  }
  const impulse=await offline(page,n,[],{bass:0,kit:0},{...range,impulse:true});
  report.impulse=measure(impulse,48000);
  console.log('Clean impulse',report.impulse.integratedLUFS);
  assert.ok(report.impulse.integratedLUFS!==null && report.impulse.truePeakDBTP< -1);
  await page.close();
}
try{
  await Promise.all([live(390,844,false),live(320,650,true),print()]);
  assert.deepEqual(errors,[]);
  if(!preview)writeFileSync(out+'browser.json',JSON.stringify(report,null,2));
  console.log('Browser checks passed');
}finally{
  if(errors.length)console.log(errors);
  await browser.close();
}
