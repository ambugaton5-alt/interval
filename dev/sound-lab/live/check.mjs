import {createRequire} from 'node:module';
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {readFileSync,writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {decodeWav,measure} from '../../tools/loudness.mjs';
import {html,out} from './package.mjs';
import {offline} from './offline.mjs';
const {chromium}=createRequire(import.meta.url)('playwright');
const browser=await chromium.launch({channel:'chrome',args:['--mute-audio']});
const errors=[];
const report={browser:browser.version()};
const sha=file=>createHash('sha256').update(readFileSync(file)).digest('hex');
const evidence=JSON.parse(readFileSync(out+'results.json'));
assert.equal(evidence.sha256,sha(out+'Interval-Pocket.wav'));
assert.equal(evidence.bank,sha(out+'bank.json'));
assert.equal(evidence.clock,sha('dev/sound-lab/live/clock.mjs'));
async function open(width,height,fallback=false) {
  const mobile=width<800;
  const page=await browser.newPage({viewport:{width,height},isMobile:mobile,hasTouch:mobile,
    serviceWorkers:'block',offline:true});
  page.setDefaultTimeout(8000);
  if(fallback)await page.addInitScript(()=>Object.defineProperty(AudioContext.prototype,'audioWorklet',{get(){}}));
  page.on('pageerror',e=>errors.push(e.message));
  page.on('console',msg=>{if(msg.type()==='error') errors.push(msg.text().slice(0,200));});
  page.on('request',r=>{if(/^https?:/.test(r.url()))errors.push('Unexpected network URL');});
  await page.goto(pathToFileURL(html).href);
  assert.equal(await page.locator('.cell').count(),16);
  assert.ok(await page.evaluate(()=>document.body.scrollWidth<=innerWidth));
  return page;
}
async function live(width,height,name,fallback=false){
  const page=await open(width,height,fallback);
  const press=id=>width<800?page.tap(id):page.click(id);
  await page.selectOption('#loop','3');
  assert.equal(await page.textContent('#position'),'Bar 9 of 16');
  await press('#play');
  await page.waitForFunction(()=>running && graph && by('pending').textContent==='');
  assert.equal(await page.evaluate(()=>ready),!fallback);
  await page.evaluate(()=>{
    window.meter=ctx.createAnalyser();
    graph.volume.connect(meter);
    window.level=()=>{
      const x=new Float32Array(meter.fftSize);
      meter.getFloatTimeDomainData(x);
      return Math.max(...x.map(Math.abs));
    };
  });
  await page.waitForFunction(()=>level()>.025);
  await page.screenshot({path:out+name+'.png',fullPage:true});
  await page.fill('#bpm','76');
  await page.fill('#bpm','121');
  await page.selectOption('#loop','4');
  await page.waitForFunction(()=>active.first===12 && active.bpm===121 && !by('pending').textContent);
  await press('#muteKit');await press('#muteBass');
  await page.waitForFunction(()=>level()<.00004);
  await press('#click');
  await page.waitForFunction(()=>level()>.012);
  await page.fill('#volume','0');
  await page.waitForFunction(()=>level()<.00001);
  await press('#muteBass');await press('#muteKit');
  await page.fill('#bass','55');
  await page.fill('#volume','80');
  await page.waitForFunction(()=>level()>.04 && Math.abs(graph.bass.gain.value-.55)<.01);
  await press('#click');
  await page.selectOption('#loop','2');
  await press('#play');
  await page.waitForFunction(()=>!running && ctx.state==='suspended');
  await press('#play');
  await page.waitForFunction(()=>running && active.first===4 && !by('pending').textContent);
  assert.equal(await page.textContent('#position'),'Bar 5 of 16');
  await press('#play');
  report[name]={width,height,fallback};
  await page.close();
}
async function verify(){
  const page=await open(1280,900);
  await page.screenshot({path:out+'desktop.png',fullPage:true});
  const wav=decodeWav(readFileSync(out+'Interval-Pocket.wav'));
  const frames=evidence.performance.frame;
  const mixed=await offline(page,frames);
  let delta=0;
  for(const c of [0,1])for(let i=0;i<frames;i++)delta=Math.max(delta,Math.abs(mixed[c][i]-wav.channels[c][i]));
  console.log('Max absolute difference to phone WAV',delta);
  assert.ok(delta<.000047);
  report.delta=delta;
  for(const [name,levels] of [['bass',{kit:0}],['drums',{bass:0}],['clickMix',{click:1}]]){
    const stereo=await offline(page,frames,[],levels);
    const m=measure(stereo,wav.rate);
    assert.ok(m.truePeakDBTP < -1 && m.integratedLUFS>-40);
    report[name]={peak:m.truePeakDBTP,loudness:m.integratedLUFS};
  }
  for(const volume of [0,.4,.8]){
    const part=await offline(page,48000,[],{volume});
    for(const c of [0,1])assert.ok(part[c].every((x,i)=>Math.abs(x-mixed[c][i]*volume)<1e-6));
  }
  await page.close();
}
try{
  await Promise.all([live(390,844,'mobile'),live(320,650,'narrow',true),verify()]);
  assert.deepEqual(errors,[]);
  console.log(report);
  writeFileSync(out+'browser.json',JSON.stringify(report,null,2));
}finally{
  if(errors.length)console.error(errors);
  await browser.close();
}
