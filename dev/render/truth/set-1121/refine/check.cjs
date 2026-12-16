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
    await p.evaluate(()=>Promise.all(Object.values(photos).map(src=>{
      const img=new Image();img.src=src;return img.decode();
    })));
    await p.screenshot({path:path.join(require('node:os').tmpdir(),'iv1121-wide.png')});
    await p.click('#start');
    async function traced(){
      await p.waitForFunction(()=>window.traceError||window.lastBoard1121?.traceReport.done);
      assert.equal(await p.evaluate(()=>window.traceError),undefined);
      assert.equal(await p.evaluate(()=>window.lastBoard1121.traceReport.spp),96);
    }
    await traced();
    await p.locator('input[name=theme]+span').last().click();
    for(const button of await p.locator('#keys button').all()){
      await button.click();
      await traced();
      assert.equal(await button.getAttribute('aria-pressed'),'true');
    }
    for(const opt of await p.locator('input[name=sample]+span').all()){
      await opt.click();await traced();
      assert.equal(await p.locator('#stage canvas:visible').count(),1);
      assert.equal(await p.evaluate(()=>window.lastBoard1121.faces[0].k.label),'B♭');
    }
    await p.locator('#stage').click({position:{x:100,y:180}});
    await traced();
    assert.equal(await p.evaluate(()=>window.lastBoard1121.faces[0].k.label),'C');
    for(const width of [1366,390]){
      await p.setViewportSize({width,height:830});
      for(const group of ['board','mode','theme','time']){
        for(const el of await p.locator('input[name='+group+']+span').all()){
          await el.click();
          await p.evaluate(()=>Promise.all([...document.images].map(i=>i.decode())));
          assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),width);
        }
      }
    }
    await p.screenshot({path:path.join(require('node:os').tmpdir(),'iv1121-narrow.png'),fullPage:true});
    await p.addInitScript(()=>{
      const getContext=HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext=function(type,...args){
        return type==='webgl2'?null:getContext.call(this,type,...args);
      };
    });
    await p.reload();
    await p.click('#start');
    assert(await p.locator('#still').isVisible());
    assert.match(await p.innerText('#message'),/unavailable/);
    assert.deepEqual(errors,[]);
    console.log('Offline review, local trace and fallback passed.');
  }finally{await browser.close()}
}
check().catch(e=>{console.error(e);process.exitCode=1});
