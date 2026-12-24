// A live comparison with one disposable profile. Omit --check to play.
'use strict';
const {chromium}=require('playwright');
const {serve}=require('../truth/set-1121/jam/build.cjs');
const {site,open,viewport}=require('./capture.cjs');
const assert=require('node:assert/strict');
const {randomInt}=require('node:crypto');
async function preview(){
  const blind=process.argv.includes('--blind'),check=process.argv.includes('--check');
  const theme=process.argv.includes('--night')?'dark':'light';
  const finishes=['control','satin','soft'];
  if(blind)for(let j=2;j>0;j--){
    const k=randomInt(j+1);
    [finishes[j],finishes[k]]=[finishes[k],finishes[j]];
  }
  const server=await serve(site);
  let browser;
  try{
    browser=await chromium.launch({channel:'chrome',headless:check,args:check?['--mute-audio']:[]});
    const context=await browser.newContext({viewport:check?viewport:null,serviceWorkers:'block'});
    const pages=[];
    for(const f of finishes){
      const trial=await open(browser,server.url,theme,f,{clean:true,context});
      pages.push(trial);
      assert.equal(trial.layout.glazed,84);
    }
    await pages[0].page.bringToFront();
    console.log('Three tabs, left to right.',blind?'Close the browser for the key.':finishes.join(', '));
    if(check){
      for(const c of pages){
        await c.page.bringToFront();
        await c.b.locator('.udf-n[data-id="3:9"]').evaluate(el=>{
          const r=el.getBoundingClientRect();
          if(!r.width||!r.height)throw Error('Missing E');
        });
        await c.close();
      }
    }else{
      console.log('Use Ctrl+1, Ctrl+2 and Ctrl+3. Stop playback before switching tabs.');
      await new Promise(resolve=>browser.once('disconnected',resolve));
      if(blind)console.log('From left to right',finishes.join(', '));
    }
  }finally{await browser?.close();server.close()}
}
preview().catch(e=>{console.error(e);process.exitCode=1});
