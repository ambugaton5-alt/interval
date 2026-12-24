const {test,before,after} = require('node:test');
const assert = require('node:assert/strict');
const {readFileSync} = require('node:fs');
const {spawn} = require('node:child_process');
const {once} = require('node:events');
const {chromium} = require('playwright');

let server, browser, base;
before(async()=>{
  server = spawn(process.execPath,['dev/tools/serve.mjs','0'],{cwd:process.env.IV_ROOT||'.',windowsHide:true});
  base = (await once(server.stdout,'data'))[0].toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0];
  browser = await chromium.launch({channel:'chrome',args:['--mute-audio','--disable-webgl']});
});
after(async()=>{await browser?.close();server?.kill();});
const key = (p,id)=>p.locator('[data-k="'+id+'"]:visible').first();
const focused = (p,id)=>p.waitForFunction(id=>document.activeElement?.dataset.k===id,id);
async function open(t,width=375,height=667) {
  const p = await browser.newPage({viewport:{width,height},hasTouch:width<900,serviceWorkers:'block',permissions:[]});
  p.setDefaultTimeout(20000);
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  t.after(async()=>{await p.close(); assert.deepEqual(errors,[]);});
  await p.route('**/*',r=>{
    if (!r.request().url().startsWith(base)) return r.abort();
    if (process.argv.includes('--sources') && r.request().url().startsWith(base+'track-browser.js')) {
      const read = ext=>readFileSync('dev/src/band/track-browser.'+ext,'utf8');
      return r.fulfill({body:read('js').replace('/*@@CSS@@*/',()=>read('css')),contentType:'text/javascript'});
    }
    return r.continue();
  });
  await p.addInitScript(dark=>{
    if(location.protocol!=='http:')return;
    localStorage.setItem('interval.tour.v1','done');
    if (dark) localStorage.setItem('interval.prefs.v1',JSON.stringify({theme:'dark'}));
  },width===320 || width===808);
  await p.goto(base+'#/jam',{waitUntil:'domcontentloaded'});
  await key(p,'ivs-song').click();
  await key(p,'ivtb-job-whole').waitFor();
  await p.evaluate(()=>document.fonts.ready);
  await p.locator('dialog.ivj-sheet-track').evaluate(el=>Promise.allSettled(
    el.getAnimations({subtree:true}).filter(a=>Number.isFinite(a.effect.getComputedTiming().endTime)).map(a=>a.finished)));
  return p;
}
for(const width of [320,390,1366])test('Jam beginner filter, preview and load at '+width, async t=>{
  const p=await open(t,width,width===320?600:800);
  const chip=key(p,'ivj-tl-g-beginner');
  await chip.click();
  const sheet=p.locator('dialog.ivj-sheet-track');
  const cards=sheet.locator('[data-track-id]');
  const names=await cards.evaluateAll(rows=>rows.map(x=>x.getAttribute('data-track-id')));
  console.log(width,names);
  assert.equal(names.length,5);
  assert.ok(await sheet.evaluate(el=>el.scrollWidth-el.clientWidth<=1));
  await key(p,'ivtb-hear-v2-green-line').click();
  await p.waitForFunction(()=>IntervalBand.previewing==='v2:green-line');
  await key(p,'ivtb-hear-v2-green-line').click();
  await key(p,'ivj-pre-v2-long-shadows').click();
  await p.waitForFunction(()=>IVJam.snapshot()?.song?.trackV2Id==='v2:long-shadows');
  await key(p,'ivs-song').click();
  await key(p,'ivj-pre-v2-long-shadows').waitFor();
});
