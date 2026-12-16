// Record the real viewport at print exposures. No drawing or tweening in the viewer.
const {chromium}=require('playwright'),path=require('node:path'),assert=require('node:assert/strict');
const {root,serve}=require('../../truth/set-1121/jam/build.cjs');
const {profile}=require('../../truth/set-1121/jam/preview.cjs');
const out=path.resolve(process.argv[2]||path.join(__dirname,'polished'));
async function inspect(browser,url,theme,tier){
  const p=await browser.newPage({serviceWorkers:'block',isMobile:true,hasTouch:true,viewport:{width:412,height:749},deviceScaleFactor:2});
  const issues=[];
  p.on('pageerror',e=>issues.push(e.message));
  await p.addInitScript(profile,{phone:true,tier,theme});
  const b=p.locator('.udf-board:visible').first();
  const show=async route=>{
    await p.goto(url+'index.html#/fretboard/'+route);
    await b.locator('.fo-cards').waitFor();
    await p.waitForFunction(()=>window.afterlightStats?.state==='ready' && !!document.querySelector('.udf-board[data-porcelain]'));
    await p.evaluate(()=>document.fonts.ready.then(()=>true));
    await b.scrollIntoViewIfNeeded();
    await p.waitForTimeout(1000);
  };
  const shot=async name=>b.screenshot({path:path.join(out,[tier,theme,name].join('-')+'.png')});
  try{
    await show('explain?demo=D05&step=2');
    await b.evaluate(b=>{if(!b.hasAttribute('data-study'))throw Error('No automatic light')});
    await shot('study');
    await p.evaluate(()=>{document.querySelector('.iv').dataset.studyLight='off'});
    await p.waitForTimeout(600);
    assert(!await b.evaluate(b=>b.hasAttribute('data-study')));
    await shot('even');
    await p.evaluate(()=>{document.querySelector('.iv').dataset.studyLight='auto'});
    await show('shapes?box=all');
    await p.evaluate(()=>IntervalFretboardState.set({octaves:false}));
    await p.waitForTimeout(700);
    const tick=ms=>p.evaluate(async ms=>{
      Object.defineProperty(document.timeline,'currentTime',{configurable:true,value:ms});
      for(let i=0;i<6;i++)await new Promise(requestAnimationFrame);
    },ms);
    await tick(1000);
    await p.evaluate(()=>IntervalFretboardState.set({octaves:true}));
    await tick(1000);
    await shot(0);
    let i=0;
    for(const t of [1084,1167,1251,1334]){await tick(t);await shot(++i)}
    assert(await b.locator('.fb-octave-arc').count()>0);
    await p.evaluate(()=>IntervalFretboardState.set({octaves:false}));
    await tick(1334);
    for(const t of [1417,1501,1584]){await tick(t);await shot(++i)}
    assert.deepEqual(issues,[]);
    console.log(theme,tier,'study and eight print exposures');
  }finally{await p.close()}
}
(async()=>{
  const s=await serve(root);
  let browser;
  try{
    browser=await chromium.launch({channel:'chrome',args:['--mute-audio','--enable-unsafe-swiftshader']});
    for(const tier of ['standard','high'])for(const theme of ['light','dark'])await inspect(browser,s.url,theme,tier);
  }finally{await browser?.close();s.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
