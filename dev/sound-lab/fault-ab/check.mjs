import {open,load} from '../voices/render.mjs';
import {out,files} from './render.mjs';
import assert from 'node:assert/strict';
import {readFileSync as read} from 'node:fs';
import {sha} from '../pressure/common.mjs';

const results=JSON.parse(read(out+'results.json'));
const quick=JSON.parse(read(out+'quick.json'));
assert.equal(results.error,0);
for(const name of [...files,'00 Quick comparison']){
  const report=results.files[name]??quick;
  for(const ext of ['mp3','wav'])assert.equal(sha(read(out+name+'.'+ext)),report[ext]);
  assert.ok(report.check.truePeakDBTP< -1);
  if(report!==quick){
    assert.equal(report.check.frames,3388032);
    assert.ok(Math.abs(report.check.integratedLUFS+20)<.01);
  }
}
for(const side of ['left','right']){
  const stats=results.stats[side];
  assert.equal(stats.octave.hits,13);
  assert.ok(stats.octave.first>42.8*48000&&stats.octave.last<50.36*48000);
  for(const band of [122,2930,3970])assert.ok(stats[band].activeSeconds>0&&stats[band].activeSeconds<30);
}
const browser=await open();
try{
  const p=await load(browser,out+'The Seventh Fault.html');
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  await p.waitForSelector('#play:enabled');
  const stats=await p.evaluate(()=>buffers.map(b=>[b.length,b.numberOfChannels,b.sampleRate]));
  console.log(stats);
  for(const row of stats)assert.deepEqual(row,[3388032,2,48000]);
  for(const width of [320,390,1024]){
    await p.setViewportSize({width,height:800});
    assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
    await p.screenshot({path:out+width+'.png',fullPage:true});
  }
  await p.click('#play');
  await p.waitForFunction(()=>current()>2.14);
  await p.evaluate(()=>{window.firstNode=nodes[0]});
  for(const [id,n] of [['after',1],['band',3],['before',2],['pair',0]]){
    await p.click('#'+id);
    await p.waitForFunction(n=>gains.every((g,j)=>g.gain.value===(n===j?1:0)),n);
    assert.ok(await p.evaluate(()=>firstNode===nodes[0]&&nodes.length===4));
  }
  await p.click('#mono');
  assert.equal(await p.evaluate(()=>fold.channelCount),1);
  await p.click('nav button:nth-child(4)');
  await p.click('#loop');
  await p.evaluate(()=>jump(51.13));
  await p.waitForFunction(()=>current()>42.65&&current()<43);
  await p.click('#loop');
  await p.keyboard.press('b');
  await p.keyboard.press('g');
  assert.equal(await p.evaluate(()=>index),3);
  await p.click('#play');
  assert.equal(await p.evaluate(()=>nodes.length),0);
  await p.evaluate(()=>jump(limit-.2));
  await p.click('#play');
  await p.waitForFunction(()=>nodes.length===0&&position===0);
  assert.deepEqual(errors,[]);
  console.log('Offline playback, A/B, parts, fold, cue loop, shortcuts, pause and end passed');
}finally{await browser.close()}
