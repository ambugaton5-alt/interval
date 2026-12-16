'use strict';
const {chromium}=require('playwright');
const {serve}=require('./desktop.cjs');
const {profile}=require('../../truth/set-1121/jam/preview.cjs');

async function load(page,url,theme){
  await page.addInitScript(profile,{theme,tier:'high'});
  await page.goto(url+'index.html#/fretboard/shapes?box=all');
  await page.waitForFunction(()=>window.porcelain?.ready||window.porcelain?.error,null,{timeout:60000});
  await page.evaluate(async()=>{
    if(window.porcelain.error)throw Error(String(window.porcelain.error));
    await document.fonts.ready;
  });
}

async function open(browser,url,{theme='light',viewport=null,deviceScaleFactor=1}={}){
  // A real window follows the display's own scaling. QA can fix both dimensions and DPR.
  const context=await browser.newContext({serviceWorkers:'block',viewport,...(viewport?{deviceScaleFactor}:{})});
  try{
    const page=await context.newPage();
    await load(page,url,theme);
    return {page,context};
  }catch(error){
    await context.close();
    throw error;
  }
}

async function preview(){
  const check=process.argv.includes('--check'),theme=process.argv.includes('--night')?'dark':'light';
  console.log('Building Interval for this session...');
  const server=await serve({check});
  let context;
  try{
    const start=server.url+'ready.html';
    // Empty userDataDir gives this app window its own temporary Chrome profile.
    context=await chromium.launchPersistentContext('',{
      channel:'chrome',headless:check,serviceWorkers:'block',viewport:check?{width:1440,height:810}:null,
      ignoreDefaultArgs:['about:blank'],
      args:['--app='+start,'--no-first-run','--no-default-browser-check',check?'--mute-audio':'--start-maximized']
    });
    const page=context.pages()[0]||await context.waitForEvent('page',{timeout:30000});
    await page.waitForURL(start,{timeout:30000});
    console.log('Preparing the traced Neck. The first shader compile can take a few seconds.');
    await load(page,server.url,theme);
    if(check)await page.waitForFunction(()=>porcelain.spp===256&&porcelain.ready);
    if(check)await page.evaluate(()=>{
      if(!matchMedia('(display-mode: standalone)').matches)throw Error('Expected standalone app mode');
      if(!document.querySelector('script[src^="porcelain-pc.js"]'))throw Error('Missing desktop script');
    });
    console.log('Porcelain Neck ready',theme,'· Alt+M compares the standard board · Alt+L reverses the light');
    if(!check&&!page.isClosed())await page.waitForEvent('close',{timeout:0});
  }finally{
    try{await context?.close()}finally{server.close()}
  }
}

module.exports={open,serve};
if(require.main===module)preview().catch(error=>{console.error(error);process.exitCode=1});
