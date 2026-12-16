// Serve the local generated app and keep the session separate from player data.
const {chromium}=require('playwright');
const {root,serve}=require('../../truth/set-1121/jam/build.cjs');
const {profile,phoneSize}=require('../../truth/set-1121/jam/preview.cjs');
const assert=require('node:assert/strict');
const arg=name=>process.argv.includes('--'+name);
async function open(){
  const test=arg('check'),phone=arg('phone'),flat=arg('flat'),night=arg('night');
  const server=await serve(process.env.INK_DIR||root);
  let browser;
  try{
    browser=await chromium.launch({channel:'chrome',headless:test,args:[
      ...(test?['--mute-audio']:[]),...(flat?['--disable-webgl']:test?['--enable-unsafe-swiftshader']:[])]});
    const ctx=await browser.newContext({serviceWorkers:'block',
      ...(phone?phoneSize:{viewport:test?{width:1366,height:768}:null})});
    const p=await ctx.newPage(), errors=[];
    p.on('pageerror',e=>errors.push(e.message));
    await p.addInitScript(profile,{theme:night?'dark':'light',phone,tier:'high'});
    await p.goto(server.url+'index.html#/fretboard/shapes?box=all',{waitUntil:'domcontentloaded'});
    const board=p.locator('.iv-at-neck .udf-board:visible').first();
    await board.locator('.udf-n').first().waitFor({state:'attached'});
    await p.waitForFunction(()=>!!window.IntervalFretboardState);
    await p.evaluate(()=>IntervalFretboardState.set({triadsInBox:true}));
    if(test){
      const ties=board.locator(flat?'.fb-triad-tie':'.fb-triad-tie[data-sheet-ink]');
      await ties.first().waitFor({state:'attached'});
      assert.equal(await ties.count(),23);
      await p.goto(server.url+'index.html#/fretboard/explain?demo=D04&step=3');
      await p.locator('.udf-ribbon-bar').first().waitFor({state:'attached'});
      assert.deepEqual(errors,[]);
      console.log('Triads and the neighbouring fingering passed');
    }else{
      console.log('Local session. Close the preview tab to finish.');
      await p.waitForEvent('close',{timeout:0});
    }
  }finally{await browser?.close();server.close()}
}
open().catch(e=>{console.error(e);process.exitCode=1});
