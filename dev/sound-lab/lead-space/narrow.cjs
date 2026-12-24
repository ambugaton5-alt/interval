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
test('Narrow track filters and first audition', async t=>{
  const p=await open(t,320,600);
  const box=()=>p.evaluate(()=>{
    const chips=document.querySelector('.ivtb-browse');
    const rows=[chips,...chips.querySelectorAll('button'),document.querySelector('[data-k^=ivtb-hear-]')];
    return rows.map(el=>[el.tagName==='BUTTON'?el.textContent:'Collection',...[el.offsetWidth,el.scrollWidth,el.offsetHeight,el.getBoundingClientRect().bottom].map(Math.round)]);
  });
  const m=await box();
  t.diagnostic(JSON.stringify(m));
  assert.equal(m[0][3],44);
  assert.ok(m.at(-1).at(-1)<=600);
  assert.ok(m.slice(1).every(([k,w,sw,h])=>h>=44&&w>=44&&w>=sw));
});
