// Local Chrome check. No real audio input or output devices required.
import {createRequire} from 'node:module';
import {existsSync} from 'node:fs';
import assert from 'node:assert/strict';
import {serve} from './serve.mjs';
const {chromium}=createRequire(import.meta.url)('playwright');
const {server,url}=await serve();
let browser;
try{
  browser=await chromium.launch({channel:'chrome',args:['--mute-audio']});
  const page=await browser.newPage({viewport:{width:1200,height:950}});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('response',r=>{if(!r.ok())errors.push(r.url());});
  await page.addInitScript(()=>{
    // Generate the test stream on the rehearsal's own hardware clock.
    // Two separately throttled contexts can repeat or skip input blocks.
    const Context=window.AudioContext;
    window.AudioContext=class extends Context{
      constructor(...args){super(...args);window.generator=this;}
    };
    // Meter only the reply bus, separately from the demo guitar.
    const connect=AudioNode.prototype.connect;
    AudioNode.prototype.connect=function(target,...args){
      if(target===this.context.destination&&this instanceof GainNode){
        const meter=this.context.createAnalyser();
        connect.call(this,meter);
        window.meterPeak=()=>{
          const x=new Float32Array(meter.fftSize);
          meter.getFloatTimeDomainData(x);
          return Math.max(...x.map(Math.abs));
        };
      }
      return connect.call(this,target,...args);
    };
    window.requests=0;
    navigator.mediaDevices.getUserMedia=async()=>{
      window.requests++;
      if(window.requests===1)throw new DOMException('Test denial','NotAllowedError');
      const ctx=window.generator;
      await ctx.resume();
      const dest=ctx.createMediaStreamDestination();
      const data=new Float32Array(await (await fetch(window.testTake?'/demo/take-dry.f32':'/demo/stone-dry.f32')).arrayBuffer());
      const b=ctx.createBuffer(1,data.length,48000);
      b.copyToChannel(data,0);
      window.pick=()=>{
        const src=ctx.createBufferSource();
        src.buffer=b;src.connect(dest);src.start(ctx.currentTime+.26);
      };
      window.pick();
      window.track=dest.stream.getAudioTracks()[0];
      return dest.stream;
    };
  });
  await page.goto(url);
  const click=id=>page.locator('#'+id).click({timeout:8500});
  const read=id=>page.locator('#'+id).innerText();
  const wait=async(id,value)=>{
    try{
      await page.waitForFunction(([id,value])=>document.getElementById(id).textContent===value,[id,value],{timeout:18000});
    }catch(err){
      console.error('Expected',id,value,await page.locator('.board,.caption').allTextContents(),errors);
      throw err;
    }
  };
  const sounding=()=>page.waitForFunction(()=>window.meterPeak?.()>.004,null,{timeout:2500});
  assert.deepEqual(errors,[]);
  await page.locator('#start:enabled').waitFor();
  assert.equal(await page.inputValue('#timing'),'original');
  assert.ok(await page.locator('#group').isHidden());
  assert.equal(await page.inputValue('#group'),'');
  const titles=(await page.locator('#titles').textContent()).split(' · ');
  assert.equal(new Set(titles).size,11);
  for(const title of ['Orchard Road','Side Door','The Seventh Fault'])assert.ok(titles.includes(title));
  if(existsSync('dev/sound-lab/out/anticipation/turn-amp.f32')){
    const out='dev/sound-lab/out/anticipation/';
    for(const width of [320,390,1200]){
      await page.setViewportSize({width,height:920});
      await page.evaluate(()=>document.fonts.ready);
      assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
      await page.screenshot({path:out+'rehearsal-'+width+'.png',fullPage:true});
    }
    await click('original');
    await wait('state','Band playing');
    await wait('state','Listening');
    await wait('count','9 attacks');
    assert.equal(await read('title'),'Room to Breathe');
    await click('follow');
    await wait('count','8 attacks');
    await sounding();
    await wait('count','10 attacks');
    assert.equal(await page.locator('#state').textContent(),'Listening');
    await wait('state','Band playing');
    assert.match(await read('facts'),/4\/4.*120 bpm/);
    await sounding();
    assert.equal(await read('count'),'36 attacks');
    assert.ok(await page.locator('#bass').isHidden());
    await click('together');
    await wait('bass-count','1 bass entry');
    assert.equal(await page.locator('#state').textContent(),'Listening');
    assert.equal(await page.inputValue('#timing'),'original');
    await wait('state','Band playing');
    await sounding();
    assert.match(await read('facts'),/4\/4.*120 bpm/);
    assert.equal(await read('count'),'36 attacks');
    assert.equal(await read('bass-count'),'3 bass entries');
    await page.screenshot({path:out+'answer.png'});
    await page.setViewportSize({width:320,height:844});
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
    await click('carry');
    assert.match(await read('theme'),/notes in 4\/4/);
    await click('forget');
    assert.equal(await page.evaluate(()=>window.requests),0);
    assert.ok(await page.locator('#bass').isHidden());
    await click('reprise');
    await wait('state','Band playing');await sounding();
    assert.equal(await read('count'),'36 attacks');
    assert.equal(await read('bass-count'),'3 bass entries');
    await click('stop');
    console.log('Eleven pieces, four comparisons, early bass, tempo, theme and 320/390/1200 px widths passed.');
  }
  if(existsSync('dev/sound-lab/out/harmony/take-amp.f32')){
    const {lineup}=await import('../personality/band.mjs');
    for(const [id,title,n] of [['ensemble','Trade places',5],['ensemble-low','Low Light',5],['ensemble-high','High Wire',5],
      ['pocket','Keep time',5],['turning','The Turn',5],['support','Close to Home',5],['open','Left Open',0]]){
      await click(id);await wait('state','Band playing');await sounding();
      assert.equal(await read('title'),title);
      assert.equal(await read('count'),'34 attacks');
      if(n)assert.equal(await read('bass-count'),n+' bass entries');
      else assert.ok(await page.locator('#bass').isHidden());
      if(id==='ensemble'){
        assert.match(await read('caption'),/bass leads/);
        await page.waitForTimeout(5500);
        await sounding();
        assert.equal(await page.locator('#state').textContent(),'Band playing');
        await wait('state','Take complete');
      }
      if(id.startsWith('ensemble-')){
        assert.equal(await read('caption'),lineup(id.slice(9)).description);
        assert.equal(await page.inputValue('#group'),'');
        await page.waitForTimeout(3800);
        await sounding();
        assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
      }
      if(id==='turning')await page.screenshot({path:'dev/sound-lab/out/harmony/held.png',fullPage:true});
      await click('stop');
      await page.waitForTimeout(100);
      assert.equal(await page.evaluate(()=>window.meterPeak()),0);
    }
    assert.equal(await page.evaluate(()=>window.requests),0);
    console.log('Held note, two bass interpretations, exposed line and interruption passed.');
  }
  await click('stone');await wait('state','Band playing');await sounding();
  assert.equal(await read('title'),'Split Stone');
  assert.match(await read('facts'),/\+3 st.*7\/8.*119 bpm/);
  assert.ok(await page.locator('#remember').isDisabled());
  await click('carry');
  assert.match(await read('theme'),/Split Stone.*7 notes in 7\/8/);
  await click('stop');
  await page.waitForTimeout(160);
  assert.equal(await page.evaluate(()=>window.meterPeak()),0);
  await page.setViewportSize({width:390,height:844});
  for(const value of ['9','17','113','137']){
    await page.selectOption('#scene',value);
    await click('develop');await wait('state','With theme');await sounding();
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
    await click('stop');
  }
  await page.selectOption('#scene','all');
  await click('plain');await wait('state','As written');await sounding();
  await wait('facts','Bars 5–8  ·  4/4  ·  112 bpm');
  await sounding();await click('stop');
  console.log('Theme, four returns, full-form scheduling and cancellation passed.');
  await click('stranger');await wait('state','Band playing');
  assert.equal(await read('title'),'Open improvisation');
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  await click('remember');await click('stop');await click('stranger');
  await wait('state','Take complete');
  assert.equal(await read('title'),'My phrase 1');
  await click('forget');
  assert.doesNotMatch(await read('saved'),/My phrase/);
  assert.ok(await page.locator('#develop').isDisabled());
  assert.equal(await page.evaluate(()=>window.requests),0);
  console.log('Studio takes, output, stop, phone layout, teaching, recall and clear passed.');
  await click('start');
  await wait('state','Stopped');
  assert.match(await read('caption'),/Microphone access is off/);
  await click('arc');await wait('state','Band playing');await click('carry');
  assert.match(await read('theme'),/Arc Lamp/);
  await click('start');await wait('state','Band playing');await sounding();
  for(let turn=0;turn<2;turn++){
    assert.doesNotMatch(await read('caption'),/earlier ending/);
    await wait('state','Your turn');
    await page.evaluate(()=>window.pick());
    await wait('state','Band playing');
    await sounding();
  }
  assert.match(await read('caption'),/bass brings your earlier ending/);
  await page.evaluate(()=>window.pick());
  await wait('state','Listening');
  await page.waitForTimeout(160);
  assert.equal(await page.evaluate(()=>window.meterPeak()),0);
  await click('stop');
  assert.equal(await page.evaluate(()=>window.track.readyState),'ended');
  await click('forget');
  await page.selectOption('#timing','cue');
  await click('start');await wait('count','14 attacks');
  await page.waitForTimeout(2200);
  assert.equal(await read('count'),'14 attacks');
  assert.equal(await page.locator('#state').textContent(),'Listening');
  await click('cue');await wait('state','Band playing');await sounding();
  assert.match(await read('facts'),/7\/8.*119 bpm/);
  await page.evaluate(()=>window.pick());
  await wait('state','Listening');await click('stop');
  assert.equal(await page.evaluate(()=>window.track.readyState),'ended');
  await page.selectOption('#timing','follow');
  await click('start');await wait('state','Band playing');await sounding();
  await click('stop');
  assert.equal(await page.evaluate(()=>window.track.readyState),'ended');
  assert.equal(await page.locator('#cue').isDisabled(),true);
  await page.selectOption('#timing','together');
  assert.match(await read('caption'),/let the last one ring/);
  await click('start');await wait('count','14 attacks');
  assert.ok(await page.locator('#timing').isDisabled());
  await wait('state','Band playing');await sounding();
  assert.equal(await read('title'),'Split Stone');
  assert.ok(await page.locator('#bass').isHidden());
  await click('stop');
  assert.equal(await page.evaluate(()=>window.track.readyState),'ended');
  assert.ok(await page.locator('#timing').isEnabled());
  console.log('Wait for cue, pickup, automatic follow, playing together and input release passed.');
  for(const timing of ['harmony','pocket','ensemble']){
    await page.selectOption('#timing',timing);
    await click('start');await wait('state','Band playing');await sounding();
    assert.equal(await read('title'),'Split Stone');
    await page.evaluate(()=>window.pick());await wait('state','Listening');
    await click('stop');
    assert.equal(await page.evaluate(()=>window.track.readyState),'ended');
  }
  if(existsSync('dev/sound-lab/out/harmony/take-dry.f32')){
    const {lineup}=await import('../personality/band.mjs');
    await page.setViewportSize({width:320,height:844});
    await page.selectOption('#group','high');
    await page.fill('#tempo','108');await page.locator('#tempo').blur();
    await page.selectOption('#style','soul');
    await page.evaluate(()=>{window.testTake=true;});
    await click('start');await wait('state','Band playing');
    assert.ok(await page.locator('#group').isDisabled());
    assert.equal(await read('caption'),lineup('high').description);
    assert.match(await read('facts'),/High Wire/);
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
    await page.waitForTimeout(2400);await sounding();
    await page.evaluate(()=>window.pick());await wait('state','Listening');
    await click('stop');
    assert.ok(await page.locator('#group').isEnabled());
    assert.equal(await page.evaluate(()=>window.track.readyState),'ended');
    console.log('Same-take quartet choices and live High Wire interruption passed.');
  }
  assert.deepEqual(errors,[]);
  console.log('Denied input, synthetic MediaStream, interruption and track release passed.');
}finally{
  await browser?.close();
  server.close();
}
