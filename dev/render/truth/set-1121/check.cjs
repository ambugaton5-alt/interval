// Check the standalone review in Chrome. Run from the checkout root.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const path=require('node:path');
const url=file=>require('node:url').pathToFileURL(path.resolve(__dirname,file)).href;

async function check(){
  const browser=await chromium.launch({channel:'chrome',args:['--mute-audio']});
  try{
    const p=await browser.newPage({viewport:{width:1366,height:940}});
    const errors=[];
    p.on('pageerror',e=>errors.push(e.message));
    p.on('request',r=>{if(/^http/.test(r.url()))errors.push(r.url())});
    await p.goto(url('compare.html'));
    await p.click('#start');
    async function traced(){
      await p.waitForFunction(()=>window.traceError||window.lastBoard1121?.traceReport.done);
      assert.equal(await p.evaluate(()=>window.traceError),undefined);
      assert.equal(await p.evaluate(()=>window.lastBoard1121.traceReport.spp),96);
    }
    await traced();
    await p.locator('input[name=room]+span').last().click();
    for(const button of await p.locator('#keys button').all()){
      await button.click();
      await traced();
      assert.equal(await button.getAttribute('aria-pressed'),'true');
    }
    for(const width of [1366,390]){
      await p.setViewportSize({width,height:830});
      for(const group of ['board','theme','time']){
        for(const el of await p.locator('input[name='+group+']+span').all()){
          await el.click();
          await p.evaluate(()=>Promise.all([...document.images].map(i=>i.decode())));
          assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),width);
        }
      }
    }
    await p.goto(url('../../../design/marker-concepts/mixed/compare.html')+'#mix');
    assert.equal(await p.locator('#recipe').textContent(),'Mix 1121');
    await p.locator('#first').click();
    await p.locator('#target').click();
    assert.equal(await p.locator('#recipe').textContent(),'Mix 1121');
    assert.deepEqual(errors,[]);
    console.log('Offline review, local trace and 1121 preset passed.');
  }finally{await browser.close()}
}
check().catch(e=>{console.error(e);process.exitCode=1});
