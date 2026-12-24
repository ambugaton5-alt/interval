// Smoke check the generated offline studio player with no real input.
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {pathToFileURL} from 'node:url';
import {resolve} from 'node:path';
const {chromium}=createRequire(import.meta.url)('playwright');
const out='dev/sound-lab/out/harmony/';
const browser=await chromium.launch({channel:'chrome',args:['--mute-audio']});
try{
  const page=await browser.newPage(),errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url());});
  await page.goto(pathToFileURL(resolve(out+'One Note, Three Ways.html')).href);
  await page.locator('#play:enabled').waitFor({timeout:9000});
  const mix=i=>page.locator('[data-mix="'+i+'"]').click();
  const seek=async()=>Number(await page.inputValue('#seek'));
  for(const width of [320,390,1152]){
    await page.setViewportSize({width,height:820});
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
    await page.screenshot({path:out+'player-'+width+'.png',fullPage:true});
  }
  await page.click('#note');
  await page.waitForFunction(()=>+document.querySelector('#seek').value>11.35);
  const t=await seek();
  for(const i of [0,1,2]){
    await mix(i);
    assert.ok(await seek()>=t);
    assert.equal(await page.textContent('#play'),'Pause');
  }
  await page.click('#loop');
  await page.locator('#seek').focus();
  await page.keyboard.press('End');
  await page.click('#loop');
  await page.waitForTimeout(150);
  assert.ok(await seek()>11&&await seek()<13);
  await page.waitForTimeout(8300);
  assert.ok(await seek()>11&&await seek()<14);
  await page.click('#play');
  const paused=await seek();
  await page.waitForTimeout(90);
  assert.equal(await seek(),paused);
  await mix(3);
  await page.click('#build');await page.waitForTimeout(150);
  assert.ok(await seek()>5&&await seek()<6);
  await page.click('#play');
  assert.equal(await page.getAttribute('#save','download'),'Room to Breathe - Reprise.mp3');
  assert.deepEqual(errors,[]);
  console.log('Four offline mixes, switch in place, pause, loop wrap, reprise, credits link and three widths passed.');
}finally{await browser.close();}
