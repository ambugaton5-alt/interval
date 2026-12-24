// Test the app itself with a disposable browser profile. Pass --html <built index.html>
// to check an isolated build against the same local assets, --capture for review images.
const assert=require('node:assert/strict');
const {spawn}=require('node:child_process');
const {once}=require('node:events');
const path=require('node:path');
const {chromium}=require('playwright');
(async()=>{
  const html=process.argv.indexOf('--html');
  const server=spawn(process.execPath,['dev/tools/serve.mjs','0'],{cwd:path.resolve(__dirname,'../../..'),windowsHide:true});
  let browser;
  try{
    const base=(await once(server.stdout,'data'))[0].toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0];
    browser=await chromium.launch({channel:'chrome',args:['--mute-audio']});
    const p=await browser.newPage({viewport:{width:1440,height:900},serviceWorkers:'block',permissions:[]});
    const errors=[];
    p.on('pageerror',e=>errors.push(e.message));
    await p.route('**/*',r=>r.request().url().startsWith(base)?r.continue():r.abort());
    if(html!==-1)await p.route(u=>u.href===base,r=>r.fulfill({path:path.resolve(process.argv[html+1]),contentType:'text/html'}));
    await p.goto(base+'#/jam',{waitUntil:'domcontentloaded'});
    const play=p.locator('[data-k=jam-play]:visible').first();
    await play.waitFor();
    await p.evaluate(()=>document.fonts.ready);
    const verify=async phase=>{
      const state=await p.waitForFunction(phase=>{
        const t=window.IntervalBand?.position();
        const active=document.querySelector('.ivj-count-cell.is-now');
        const label=document.querySelector('.ivj-count-space');
        const ink=document.querySelector('.ivj-beatbar .is-now');
        if(!active||!t||!label||t.counting!==(phase==='count-in'))return false;
        if(!t.counting&&(t.beat!==1||!ink||!ink.clientWidth||Number(ink.dataset.count)!==t.beat+1))return false;
        if(!t.counting&&phase==='desktop'&&t.bar!==1)return false;
        const prefix=t.counting?'Count-in':'Bar '+(t.bar+1);
        const title=prefix+', beat '+(t.beat+1)+' of '+t.beats;
        if(label.getAttribute('aria-label')!==title||Number(active.textContent)!==t.beat+1)return false;
        return {title,cell:active.clientWidth,space:label.clientWidth,overflow:label.scrollWidth-label.clientWidth,ink:ink?.clientWidth};
      },phase,{timeout:26000});
      const result=await state.jsonValue();
      console.log(phase,result);
      if(phase!=='phone')assert(result.cell>0&&result.space>0);
      assert(result.overflow<=1);
    };
    const capture=async name=>{
      if(process.argv.includes('--capture'))await p.screenshot({path:path.join(__dirname,name+'.png')});
    };
    await play.click();await p.mouse.move(0,0);
    await verify('count-in');
    await verify('desktop');await capture('JamCount');
    await p.setViewportSize({width:390,height:844});
    await p.locator('.ivj-pair').first().waitFor();
    await verify('phone');await capture('JamPhone');
    await play.click();
    await p.locator('.ivj-count-space').waitFor({state:'detached'});
    assert.deepEqual(errors,[]);
    console.log('Jam · count-in, transport and chord agree with band, desktop and phone, counter removed on Stop');
  }finally{
    server.kill();
    await browser?.close();
  }
})().catch(e=>{console.error(e);process.exitCode=1});
