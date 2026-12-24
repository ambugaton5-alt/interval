// Open two real routes in temporary storage with no service worker.
const {chromium}=require('playwright');
const {openTrial}=require('./build.cjs');
const {profile,chart,phoneSize,route}=require('../truth/set-1121/jam/preview.cjs');
const {measure}=require('../../tests/fretboard_ink.cjs');
const {crossing}=require('./crossing.cjs');
const assert=require('node:assert/strict');
const arg=name=>process.argv.includes('--'+name);

async function open(){
  const test=arg('check'), phone=arg('phone'), flat=arg('flat');
  const server=await openTrial();
  let browser;
  try{
    browser=await chromium.launch({channel:'chrome',headless:test,
      args:[...(test?['--mute-audio','--enable-unsafe-swiftshader']:[]),...(flat?['--disable-webgl']:[])]});
    const ctx=await browser.newContext({serviceWorkers:'block',
      ...(phone?phoneSize:{viewport:test?{width:1366,height:768}:null})});
    const errors=[];
    ctx.on('page',p=>p.on('pageerror',e=>errors.push(e.message)));
    const prefs={theme:arg('night')?'dark':'light',phone};
    const shapes=await ctx.newPage();
    await shapes.addInitScript(profile,prefs);
    await shapes.goto(server.url+'index.html#/fretboard/shapes?box=all&calliper=1',{waitUntil:'domcontentloaded'});
    const scroller=shapes.locator('.iv-at-neck .udf-board:visible .udf-scroller').first();
    await scroller.locator('.udf-n').first().waitFor({state:'attached'});
    await shapes.waitForFunction(()=>window.IVFbCalliper && window.IntervalFretboardState);
    await shapes.evaluate(()=>document.fonts.ready.then(()=>true));
    await shapes.evaluate(()=>IntervalFretboardState.set({octaves:true}));
    assert(await scroller.evaluate(measure));
    await shapes.evaluateHandle(crossingFn=>{
      window.addEventListener('keydown',e=>{
        if(e.code==='KeyC' && e.altKey && !e.repeat){
          e.preventDefault();
          crossingFn();
        }
      });
    },await shapes.evaluateHandle('('+crossing.toString()+')'));
    const jam=await ctx.newPage();
    await jam.addInitScript(profile,prefs);
    await jam.goto(server.url+route(true),{waitUntil:'domcontentloaded'});
    await chart(jam);
    await jam.click('[data-k="jam-mode:write"]');
    await jam.click('[data-k="jam-bar-1"]');
    await jam.waitForSelector('[data-k="ivs-qual-min"]');
    if(test){
      await jam.click('[data-k="ivs-qual-min"]');
      await jam.waitForSelector('.iv-jam-neck .udf-n[data-label="A♭"]');
    }
    await shapes.bringToFront();
    if(test){
      await scroller.locator('.fb-calliper-arc').waitFor({state:'attached'});
      if(!flat)await scroller.locator('.fb-octave-arc[data-sheet-ink]').first().waitFor({state:'attached'});
      await shapes.keyboard.press('Alt+c');
      await scroller.locator('.ink-crossing').waitFor({state:'attached'});
      await scroller.locator('.ink-crossing').waitFor({state:'detached'});
      assert.deepEqual(errors,[]);
      console.log('Shapes, slow crossing, Jam Write and minor change passed');
    }else{
      console.log('Shapes with Octaves and Calliper. Alt+C runs the slow crossing.');
      console.log('Switch to Jam Write and choose minor on the selected F. Close both tabs to finish.');
      await Promise.all([shapes,jam].map(p=>p.isClosed()?null:p.waitForEvent('close',{timeout:0})));
    }
  }finally{
    await browser?.close();
    server.close();
  }
}
open().catch(e=>{console.error(e);process.exitCode=1});
