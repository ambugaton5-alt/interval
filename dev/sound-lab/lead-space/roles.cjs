const {test,before,after} = require('node:test');
const assert = require('node:assert/strict');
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
async function open(t,width=375,height=667) {
  const p = await browser.newPage({viewport:{width,height},hasTouch:width<900,serviceWorkers:'block',permissions:[]});
  p.setDefaultTimeout(20000);
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  t.after(async()=>{await p.close(); assert.deepEqual(errors,[]);});
  await p.route('**/*',r=>{
    if (!r.request().url().startsWith(base)) return r.abort();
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

  assert.equal(names.length,5);
  assert.ok(await sheet.evaluate(el=>el.scrollWidth-el.clientWidth<=1));
  const row=sheet.locator('[data-track-id="v2:green-line"]');
  const buttons=row.locator('.ivtb-roles button');
  assert.deepEqual(await buttons.allTextContents(),['Lead','Rhythm guitar','Bass']);
  for(const b of await buttons.all()){
    assert.ok(await b.isVisible());
    const box=await b.boundingBox();
    assert.ok(box.height>=44 && box.x>=0 && box.x+box.width<=width);
  }
  const action=id=>key(p,'ivtb-role-v2-green-line-'+id);
  assert.equal(await action('melody').getAttribute('aria-pressed'),'true');
  const hear=key(p,'ivtb-hear-v2-green-line');
  const preview=()=>p.waitForFunction(()=>IntervalBand.previewing==='v2:green-line');
  await hear.click();
  await preview();
  await action('own-guitar').click();
  await preview();
  assert.equal(await action('own-guitar').getAttribute('aria-pressed'),'true');
  await hear.click();
  await action('own-bass').click();
  assert.equal(await action('own-bass').getAttribute('aria-pressed'),'true');
  const load=async id=>{
    await key(p,'ivj-pre-v2-green-line').click();
    await p.waitForFunction(id=>IVJam.snapshot()?.song?.trackV2Id==='v2:green-line'&&IVJam.snapshot().song.playerRole===id,id);
    const flags=await p.evaluate(()=>{
      const s=IVJam.snapshot().song;
      const a=IntervalBand.mods.arranger.arrange(s,{ending:true});
      return ['gtr','bass'].map(k=>a.events.some(e=>e.inst===k && (e.k==='on'||e.k==='pluck')));
    });
    assert.deepEqual(flags,[id!=='own-guitar',id!=='own-bass']);
  };
  await load('own-bass');
  await key(p,'ivs-song').click();
  await action('melody').click();
  await load('melody');
});
