'use strict';
const {chromium}=require('playwright');
const {pathToFileURL}=require('node:url');
const assert=require('node:assert/strict');
const path=require('node:path');
(async()=>{
  const b=await chromium.launch({channel:'chrome',args:['--mute-audio']});
  try{
    const p=await b.newPage({viewport:{width:992,height:840}});
    const errors=[];
    p.on('pageerror',e=>errors.push(e.message));
    await p.goto(pathToFileURL(path.join(__dirname,'Chart-material.html')).href);
    const check=async()=>assert.ok(await p.evaluate(async()=>{
      await Promise.all([...document.images].map(i=>i.decode()));
      return document.documentElement.scrollWidth<=innerWidth;
    }));
    for(const room of ['dark','light']){
      await p.click('[data-room='+room+']');
      await check();
      for(const tier of ['standard','high']){
        await p.click('[data-tier='+tier+']');
        for(const ms of [0,120,1400]){
          await p.click('[data-time="'+ms+'"]');
          await check();
          assert.equal(await p.locator('output').textContent(),ms+' ms');
        }
      }
    }
    await p.click('#size');
    await check();
    for(const width of [320,390]){
      await p.setViewportSize({width,height:810});
      for(const shot of ['rail','jam','markers','phone']){
        await p.click('[data-shot='+shot+']');
        assert.ok(await p.locator(shot==='phone'?'#phone':'#context').isVisible());
        await check();
      }
      await p.click('[data-view=old]');
      assert.ok(await p.locator('#old').isVisible());
      await p.click('[data-view=ink]');
      await p.click('#play');
      await p.waitForFunction(()=>document.querySelector('output').textContent==='0 ms'&&document.querySelector('#play').textContent==='Strum');
      assert.ok(await p.locator('#current').isVisible());
      await check();
    }
    assert.deepEqual(errors,[]);
    console.log('Review passed at 320, 390 and 992 pixels');
  }finally{await b.close()}
})();
