const {chromium}=require('playwright');
const {pathToFileURL}=require('node:url');
const path=require('node:path'),assert=require('node:assert/strict');
(async()=>{
  const browser=await chromium.launch({channel:'chrome',args:['--mute-audio']});
  try{
    for(const width of [320,390,1000]){
      const page=await browser.newPage({viewport:{width,height:800},hasTouch:true});
      await page.goto(pathToFileURL(path.join(__dirname,'Satin.html')).href);
      const read=()=>page.locator('img').evaluate(async el=>{await el.decode();return el.src.slice(-100)});
      const day=await read();
      assert.equal(await page.locator('#play').innerText(),'Strum E');
      assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
      if(width===390)await page.screenshot({path:path.join(__dirname,'Satin.png')});
      await page.locator('#large').tap();
      const normal=await read();
      assert.notEqual(normal,day);
      assert.equal(await page.locator('img').evaluate(el=>el.clientWidth),180);
      await page.locator('#room').tap();
      assert.notEqual(await read(),normal);
      await page.locator('#large').tap();
      assert.notEqual(await read(),day);
      await page.locator('#neck').tap();
      assert.equal(await page.locator('#play').innerText(),'Pluck B');
      await read();
      await page.locator('#chart').tap();
      assert.equal(await page.locator('#play').innerText(),'Strum E');
      await page.locator('#speed').tap();
      await page.waitForFunction(()=>document.querySelector('input').valueAsNumber>15);
      await page.locator('#play').tap();
      await page.locator('#reset').tap();
      assert.equal(await page.locator('input').inputValue(),'0');
      await page.locator('#plate').tap();
      await page.waitForFunction(()=>document.querySelector('input').valueAsNumber>20);
      console.log('Replay',width,'pass');
      await page.close();
    }
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
