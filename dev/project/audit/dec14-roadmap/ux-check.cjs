// Run from the checkout root. Omit the output directory for a disposable review.
const {chromium}=require('playwright');
const {createHash}=require('node:crypto');
const {spawn}=require('node:child_process');
const {once}=require('node:events');
const {join}=require('node:path');
const {tmpdir}=require('node:os');
const fs=require('node:fs');
const assert=require('node:assert/strict');
const output=process.argv[2] || fs.mkdtempSync(join(tmpdir(),'interval-ux-'));
const hash=()=>createHash('sha256').update(fs.readFileSync('index.html')).digest('hex');
async function inspect(browser,base,theme) {
  const p=await browser.newPage({viewport:{width:375,height:667},hasTouch:true,serviceWorkers:'block'});
  await p.route('**/*',r=>r.request().url().startsWith(base)?r.continue():r.abort());
  await p.addInitScript(theme=>{
    if(location.protocol!=='http:')return;
    localStorage.setItem('interval.tour.v1','done');
    localStorage.setItem('interval.prefs.v1',JSON.stringify({theme,motion:'reduce'}));
  },theme);
  const key=k=>p.locator('[data-k="'+k+'"]:visible').first();
  const issues=[];
  p.on('pageerror',e=>issues.push(e.message));
  async function frame(name) {
    await p.evaluate(async()=>{
      await document.fonts.ready;
      await new Promise(res=>requestAnimationFrame(()=>requestAnimationFrame(res)));
      await Promise.allSettled(document.getAnimations().filter(a=>a.effect?.getTiming().iterations===1).map(a=>a.finished));
    });
    await p.screenshot({path:join(output,name+'-'+theme+'.png'),animations:'disabled'});
    assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  }
  await p.goto(base+'#/library/B04');
  await key('tool-pl-B04-EmandAm-jam').tap();
  await key('jam-return').waitFor();
  for(const [width,height] of [[375,667],[808,325],[320,600],[1366,768]]) {
    await p.setViewportSize({width,height});
    await frame('preview-'+width);
    for(const k of ['jam-play','jam-return','jam-keep','jam-discard']) {
      const ok=await key(k).evaluate(el=>{
        const r=el.getBoundingClientRect();
        return r.height>=44 && r.width>=44 && el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2));
      });
      assert.ok(ok,theme+' '+width+' '+k);
    }
    assert.equal(await p.locator('.iv-ctxchip:visible,.iv-pulsechip:visible,.iv-jam-rail:visible').count(),0);
  }
  await p.setViewportSize({width:375,height:667});
  await key('jam-discard').tap();
  await key('ivs-song').tap();
  await key('ivtb-job-whole').waitFor();
  await frame('tracks');
  await p.keyboard.press('Escape');
  await p.locator('dialog.ivj-sheet-track').waitFor({state:'hidden'});
  await key('settings').tap();
  await key('set-cat-playing').tap();
  await p.waitForFunction(()=>Math.abs(document.querySelector('#set-sec-playing').getBoundingClientRect().top-
    document.querySelector('.iv-set-pane').getBoundingClientRect().top)<22);
  await frame('input');
  await key('set-close').tap();
  await p.waitForFunction(()=>!history.state?.ivSheet);
  await p.evaluate(()=>location.hash='#/library/E33?s=the-chords');
  await key('key-chord-0-0').waitFor();
  await frame('chart');
  assert.ok(await p.locator('.iv-key-chart').evaluate(el=>el.scrollWidth<=el.clientWidth+1));
  if(theme==='light'){
    const destinations=await p.locator('.iv-key-chart td a').evaluateAll(ls=>
      [...new Map(ls.map(l=>[l.hash,l.textContent]))]);
    assert.equal(destinations.length,40);
    for(const [hash,expected] of destinations){
      await p.evaluate(hash=>location.hash=hash,hash);
      await p.waitForFunction(name=>document.querySelector('.ivc-page h1')?.textContent===name,expected);
    }
    console.log('Checked all 40 distinct chart headings.');
  }
  assert.deepEqual(issues,[]);
  await p.close();
}
(async()=>{
  fs.mkdirSync(output,{recursive:true});
  const start=hash();
  console.log(output,start);
  const server=spawn(process.execPath,['dev/tools/serve.mjs','0'],{windowsHide:true});
  let browser;
  try {
    const base=(await once(server.stdout,'data'))[0].toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0];
    browser=await chromium.launch({channel:'chrome',args:['--mute-audio','--disable-webgl']});
    for(const theme of ['light','dark'])await inspect(browser,base,theme);
    assert.equal(hash(),start);
    console.log('Both rooms passed.');
  }finally{await browser?.close();server.kill()}
})().catch(e=>{console.error(e);process.exitCode=1});
