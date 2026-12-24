// Run against the actual double-clickable output. No audible playback.
import {createRequire} from 'node:module';
import {pathToFileURL} from 'node:url';
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {decodeWav} from '../tools/loudness.mjs';
import {sha} from './session.mjs';

const {chromium} = createRequire(import.meta.url)('playwright');
const out='dev/sound-lab/out/';
const records=JSON.parse(readFileSync(out+'measurements.json')).measurements;
assert.equal(records.length,4);
const browser=await chromium.launch({channel:'chrome',args:['--mute-audio']});
try {
  const page=await browser.newPage({viewport:{width:1250,height:900},serviceWorkers:'block'});
  const errors=[];
  page.on('pageerror',err=>errors.push(err.message));
  page.on('request',r=>{if(!r.url().startsWith('file:')) errors.push(r.url());});
  await page.goto(pathToFileURL(out+'Interval-Sessions.html').href);
  assert.equal(await page.locator('nav button').count(),4);
  await page.screenshot({path:out+'desktop.png',fullPage:true});
  await page.click('#play');
  await page.waitForFunction(()=>running && position()>4800);
  // Passively observe the master. Chrome's destination remains muted.
  await page.evaluate(()=>{
    window.meter=ctx.createAnalyser();
    meter.fftSize=1024;
    master.connect(meter);
    window.readLevel=()=>{
      const y=new Float32Array(meter.fftSize);
      meter.getFloatTimeDomainData(y);
      return y.reduce((p,x)=>Math.max(p,Math.abs(x)),0);
    };
  });
  const level=on=>page.waitForFunction(on?()=>readLevel()>.003:()=>readLevel()<.00001,null,{timeout:4000});
  await level(true);
  const fader = (sel,x) => page.locator(sel).evaluate((el,n)=>{
    el.value=n;
    el.dispatchEvent(new Event('input'));
  },x);
  await fader('#master',0);
  await level(false);
  await fader('#master',80);
  for (const [i,m] of records.entries()) {
    await page.locator('nav button').nth(i).click();
    await level(true);
    assert.equal(await page.locator('.track').count(),m.guitar ? 3:2);
    assert.equal(await page.locator('#bars button').count(),8);
    assert.ok(m.worstDBTP <= -1.4 && m.stats.truePeakDBTP <= -1.4 && Math.abs(m.stats.monoDeltaLU)<1);
    const wav=readFileSync(out+m.id+'.wav');
    assert.equal(sha(wav),m.wavHash);
    const {channels,rate}=decodeWav(wav);
    assert.equal(rate,48000);
    const data=await page.evaluate(async()=>{
      const left=new Float32Array(song.frames),right=new Float32Array(song.frames);
      for(const t of tracks) for(let i=0;i<song.frames;i++){
        left[i]+=t.audio[0][i];
        right[i]+=(t.audio[1]??t.audio[0])[i];
      }
      const file=new Blob([left,right]);
      return new Promise(resolve=>{
        const r=new FileReader();
        r.onload=()=>resolve(r.result.split(',')[1]);
        r.readAsDataURL(file);
      });
    });
    const bytes=Buffer.from(data,'base64');
    const floats=new Float32Array(bytes.buffer,bytes.byteOffset,bytes.length/4);
    assert.equal(floats.length,2*channels[0].length);
    let error=0;
    for(const [c,ch] of channels.entries()) for(let j=0;j<ch.length;j++)
      error=Math.max(error,Math.abs(ch[j]-floats[c*ch.length+j]));
    assert.ok(error<.000047,'Player and WAV diverged');
    await page.getByRole('button',{name:'Solo Finger bass'}).click();
    assert.deepEqual(await page.evaluate(()=>tracks.map(t=>t.level)),m.guitar?[0,1,0]:[0,1]);
    await fader('.track:nth-child(2) input',0);
    await level(false);
    await page.click('#reset');
    await level(true);
    await page.getByRole('button',{name:'Mute Drums'}).click();
    assert.equal(await page.evaluate(()=>tracks[0].level),0);
    await page.locator('#bars button').nth(7).click();
    assert.equal(await page.locator('#bars button[aria-current=true] span').textContent(),'08');
    await fader('#seek',9960);
    await page.waitForFunction(()=>position()<song.frames*.1);
    await page.click('#play');
    const paused=await page.evaluate(()=>position());
    await level(false);
    assert.equal(await page.evaluate(()=>position()),paused);
    await page.click('#restart');
    assert.equal(await page.evaluate(()=>position()),0);
    await page.click('#play');
    await level(true);
    console.log(m.id,'WAV / audio / solo / faders / pause / seek / wrap ok, maximum delta',error);
  }
  await page.click('#play');
  await page.locator('nav button').first().click();
  for(const width of [390,320]){
    await page.setViewportSize({width,height:844});
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth &&
      Array.from(document.querySelectorAll('button')).every(el=>el.scrollWidth<=el.clientWidth+1)));
    await page.screenshot({path:out+'mobile-'+width+'.png',fullPage:true});
  }
  assert.deepEqual(errors,[]);
  assert.equal(await page.locator('#issue').textContent(),'');
} finally {await browser.close();}
