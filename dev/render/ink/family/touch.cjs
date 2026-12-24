// Start cold on a Standard phone. The first touch keeps the original
// finish without a navigation, texture upload or extra canvas.
const {chromium}=require('playwright');
const {root,serve}=require('../../truth/set-1121/jam/build.cjs');
const {profile}=require('../../truth/set-1121/jam/preview.cjs');
const assert=require('node:assert/strict');
(async()=>{
  const server=await serve(process.env.INK_DIR||root);
  const browser=await chromium.launch({channel:'chrome',args:['--mute-audio','--enable-unsafe-swiftshader']});
  try{
    const p=await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:2,isMobile:true,hasTouch:true,serviceWorkers:'block'});
    const errors=[];
    p.on('pageerror',e=>errors.push(e.message));
    p.on('console',m=>{if(/interval lit|GL_INVALID/.test(m.text())){console.log(m.text());if(!m.text().endsWith(' on'))errors.push(m.text())}});
    await p.addInitScript(profile,{phone:true,theme:'dark',tier:'standard'});
    await p.goto(server.url+'index.html#/fretboard/shapes?box=all',{waitUntil:'domcontentloaded'});
    const b=p.locator('.iv-at-neck .udf-board:visible').first();
    await b.locator('canvas.fo-cards').waitFor({timeout:12000});
    await p.evaluate(()=>document.fonts.ready.then(()=>true));
    console.log(await b.evaluate(b=>[document.documentElement.dataset.qVisual,!!window.IntervalFolio.afterlight,b.querySelectorAll('.fo-lit').length]));
    await b.locator('[data-glaze]').first().waitFor({state:'attached',timeout:10000});
    assert(await b.evaluate(b=>{b.initial=b.__udf;b.count=b.querySelectorAll('canvas').length;return !!window.IntervalFolio.afterlight && b.querySelector('.fo-lit')!=null}));
    await p.touchscreen.tap(3,4);
    await p.waitForFunction(()=>window.afterlightStats?.state==='ready',{},{timeout:12000});
    await b.locator('[data-glaze]').first().waitFor({state:'attached',timeout:10000});
    assert(await b.evaluate(b=>b.initial===b.__udf && b.count===b.querySelectorAll('canvas').length && afterlightStats.uploads.length===1 && typeof window.IntervalStudio.section==='function'));
    assert.deepEqual(errors,[]);
    console.log('Standard keeps Afterlight on first touch');
  } finally {await browser.close();server.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
