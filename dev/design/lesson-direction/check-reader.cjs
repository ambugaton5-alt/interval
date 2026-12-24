const {chromium}=require('playwright'),assert=require('node:assert/strict');
const path=require('node:path'),{pathToFileURL}=require('node:url');
(async()=>{
  const b=await chromium.launch({channel:'chrome',args:['--mute-audio']});
  try{
    const p=await b.newPage({offline:true,hasTouch:true});
    const errors=[];p.on('pageerror',e=>errors.push(e.message));
    await p.goto(pathToFileURL(path.join(__dirname,'Interval.html')).href);
    p.setDefaultTimeout(5000);
    for(const width of [320,1366,390]){
      await p.setViewportSize({width,height:width===320?600:844});
      assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),width);
      console.log(width,'fits');
    }
    for(const id of ['both','lower','upper','home','away','c','d']){
      const o=p.locator('[data-id='+id+']');
      await o.tap();
      const s=o.locator('xpath=ancestor::article');
      const btn=s.locator('.play').first();
      await btn.tap();
      await p.waitForFunction(()=>!player.paused&&player.currentTime>.28);
      assert.ok(await s.locator('i').count());
      assert.ok(await s.locator('img').evaluate(e=>e.naturalWidth>0));
      if(['both','home','d'].includes(id))await p.screenshot({path:path.join(__dirname,'proof','offline-'+id+'.png')});
      console.log(id,await p.evaluate(()=>player.duration));
      if(id==='both'){
        await p.waitForFunction(()=>player.ended);
        await p.waitForSelector('i',{state:'detached'});
      }else await btn.tap();
      if(['c','d'].includes(id)){
        const band=s.locator('.band');
        await band.tap();
        await p.waitForFunction(()=>!player.paused&&player.duration>18&&player.currentTime>.18);
        await p.evaluate(()=>player.currentTime=10.55);
        await p.waitForSelector('.active');
        assert.equal(await p.locator('.active').evaluate(e=>e.firstChild.textContent),id==='c'?'G7':'A7');
        await p.waitForFunction(()=>player.currentTime>11.45);
        assert.equal(await p.locator('.active').evaluate(e=>e.firstChild.textContent),id.toUpperCase());
        await band.tap();
        assert.equal(await p.locator('.active').count(),0);
      }
    }
    assert.deepEqual(errors,[]);
  }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
