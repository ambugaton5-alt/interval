// Settings keeps the category, action and exit reachable after filtering or a repaint.
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const { spawn } = require('node:child_process');
const { once } = require('node:events');
let server, browser, base;

before(async () => {
  server = spawn(process.execPath,['dev/tools/serve.mjs','0'],{windowsHide:true});
  base = (await once(server.stdout,'data'))[0].toString().match(/http:\/\/127.0.0.1:\d+\//)[0];
  browser = await chromium.launch({channel:'chrome',args:['--mute-audio','--disable-webgl']});
});
after(async () => { await browser?.close(); server?.kill(); });

async function open(t, width, height, prefs = {}) {
  const c = await browser.newContext({ viewport:{width,height},serviceWorkers:'block', hasTouch:width<900 });
  t.after(() => c.close());
  const p = await c.newPage();
  const errors = [];
  p.on('pageerror',e => errors.push(e.message));
  t.after(() => assert.deepEqual(errors,[]));
  p.setDefaultTimeout(20000);
  await p.route('**/*', r => r.request().url().startsWith(base) ? r.continue() : r.abort());
  await p.addInitScript(prefs => {
    if (location.protocol !== 'http:') return;
    localStorage.setItem('interval.tour.v1','done');
    if (!localStorage.getItem('interval.prefs.v1'))
      localStorage.setItem('interval.prefs.v1', JSON.stringify({motion:'reduce', ...prefs}));
  }, prefs);
  const k = id => p.locator('[data-k="'+id+'"]');
  await p.goto(base+'#/stand',{waitUntil:'domcontentloaded'});
  const trigger = p.locator('[data-k=settings]:visible,[data-k=settings-rail]:visible');
  await trigger.waitFor();
  const initial = await p.evaluate(() => localStorage.getItem('interval.prefs.v1'));
  await trigger.click();
  await k('set-close').waitFor();
  return {p,k,trigger,initial};
}

async function header(p) {
  const metrics = await p.evaluate(() => {
    const rect = el => el.getBoundingClientRect();
    const title = rect(document.querySelector('#set-t'));
    return [...document.querySelectorAll('[data-k=set-close], [data-k=set-search], .iv-set-tab')].map(el => {
      const {left, top, width, height, right} = rect(el);
      const hit = document.elementFromPoint(left+width/2,top+height/2);
      return {key:el.dataset.k, width, height, reachable:el.contains(hit), fits:left>=0 && right<=innerWidth+1 && el.scrollWidth<=el.clientWidth+1,
        aligned:el.dataset.k!=='set-close' || (left>title.right && Math.abs(top+height/2-title.top-title.height/2)<3)};
    });
  });
  assert.equal(metrics.length,7);
  for (const m of metrics) assert.ok(m.width>=44 && m.height>=44 && m.aligned && m.fits && m.reachable,JSON.stringify(m));
}

for (const [width,height] of [[320,600],[375,667],[808,325],[1366,768]]) {
  test('Settings header and keyboard navigation at '+width, async t => {
    const {p,k,trigger,initial} = await open(t,width,height);
    await header(p);
    for (const cat of ['playing','data','about','sound','look']) {
      await k('set-cat-'+cat).press('Enter');
      await p.waitForFunction(cat => {
        const pane = document.querySelector('.iv-set-pane').getBoundingClientRect();
        const sec = document.querySelector('#set-sec-'+cat).getBoundingClientRect();
        return sec.top>=pane.top-1 && sec.top<pane.top+22;
      },cat);
      const selected = p.locator('.iv-set-tab[aria-current=location]');
      assert.equal(await selected.getAttribute('data-cat'),cat);
      if (cat === 'playing') {
        // Test before a locator action can scroll the missing choice into view.
        assert.equal(await k('set-listen-src:midi').count(),0);
        {
          const visible = await k('set-listen-src').evaluate(el=>{
            const rect = el.getBoundingClientRect();
            const pane = el.closest('.iv-set-pane').getBoundingClientRect();
            return rect.top >= pane.top && rect.bottom <= pane.bottom &&
              el.contains(document.elementFromPoint(rect.x+rect.width/2,rect.y+rect.height/2));
          });
          assert.ok(visible,'Audio device menu visible at '+width);
        }
      }
      await header(p);
    }
    await k('set-close').press('Enter');
    await k('set-close').waitFor({state:'hidden'});
    assert.equal(await p.evaluate(()=>localStorage.getItem('interval.prefs.v1')),initial);
    assert.ok(await trigger.evaluate(b => b===document.activeElement));
  });
}

test('Settings search goes to the setting and keeps an unfinished restore while changing volume',async t=>{
  const {p,k,initial} = await open(t,375,667,{sound:false,volume:0.65});
  const search = k('set-search');
  for (const [term,id] of [['input source','set-listen-src'],['reduced effects','set-motion:reduce'],['text size','set-scale:normal'],['backup','data-backup']]) {
    await search.fill(term);
    assert.ok(await k(id).evaluate(el=>{
      const r=el.getBoundingClientRect();
      return el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2));
    }),term);
  }
  await search.fill('zzzz');
  await p.locator('.iv-set-empty').waitFor();
  await search.press('Escape');
  assert.equal(await search.inputValue(),'');
  assert.equal(await p.evaluate(()=>localStorage.getItem('interval.prefs.v1')),initial);
  await k('set-cat-data').click();
  await k('data-device').uncheck();
  await k('data-restore').locator('summary').click();
  await k('data-paste').fill('{"partial":true}');
  await k('set-cat-sound').click();
  const mute = k('set-vol-mute');
  assert.equal(await mute.innerText(),'Unmute');
  await mute.click();
  assert.equal(await mute.innerText(),'Mute');
  await k('set-vol').press('Home');
  assert.equal(await mute.innerText(),'Unmute');
  await mute.press('Enter');
  assert.ok(await k('set-vol').evaluate(el=>Number(el.value)>0));
  await k('set-cat-data').click();
  assert.equal(await k('data-device').isChecked(),false);
  assert.equal(await k('data-paste').inputValue(),'{"partial":true}');
  await k('set-cat-look').click();
  const before = await p.evaluate(()=>[interval.context.get(),localStorage.getItem('interval.practice.v3')]);
  await k('set-theme:dark').click();
  await k('set-scale:room').click();
  await header(p);
  await p.setViewportSize({width:320,height:600});
  await header(p);
  await k('set-scale:normal').click();
  assert.equal(await k('set-theme:dark').getAttribute('aria-checked'),'true');
  assert.deepEqual(await p.evaluate(()=>[interval.context.get(),localStorage.getItem('interval.practice.v3')]),before);
  await p.reload({waitUntil:'domcontentloaded'});
  await k('settings').click();
  assert.equal(await k('set-theme:dark').getAttribute('aria-checked'),'true');
  assert.equal(await k('set-scale:normal').getAttribute('aria-checked'),'true');
});

test('Choose, cancel and reset one preference without touching a draft, progress or mute',async t=>{
  const {p,k,trigger} = await open(t,320,600,{theme:'dark',sound:false,volume:0.55,text:'large'});
  await k('stand-clip-tempo').waitFor();
  await p.evaluate(()=>{
    interval.context.set({instrument:'ukulele',tuning:'ukuleleHighG',hand:'left',capo:2});
    const progress={x:{},today:{q:[{ex:"changes",lv:1,done:true}]}};
    localStorage.setItem('interval.practice.v3',JSON.stringify(progress));
    const {songId:id,songs}=IntervalBand.prefs;
    localStorage.setItem('iv.songDraft.v1.scope',JSON.stringify({
      version:1,id,song:{...songs[id],title:'Unfinished study'},base:JSON.stringify(songs[id]),at:Date.now(),revision:'c10'
    }));
  });
  const snapshot=()=>p.evaluate(()=>({
    context:interval.context.get(), prefs:JSON.parse(localStorage.getItem('interval.prefs.v1')),
    draft:localStorage.getItem('iv.songDraft.v1.scope'), progress:JSON.parse(localStorage.getItem('interval.practice.v3')).today.q,
  }));
  const before=await snapshot();
  assert.equal(before.context.instrument,'ukulele');
  await k('set-cat-data').click();
  await k('data-restore').locator('summary').click();
  await k('data-paste').fill('{"partial":true}');
  await k('set-search').fill('reset');
  const reset=k('set-reset');
  assert.ok(await reset.evaluate(el=>{
    const r=el.getBoundingClientRect();
    return el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2));
  }));
  await reset.press('Enter');
  assert.deepEqual(await snapshot(),before);
  const choice=k('set-reset-choice');
  await choice.selectOption('spacing');
  assert.match(await p.locator('#set-reset-scope').innerText(),/Compressed/);
  for(const id of ['set-reset-choice','set-reset-confirm','set-reset-cancel']) {
    assert.ok(await k(id).evaluate(el=>{
      const r=el.getBoundingClientRect(), pane=el.closest('.iv-set-pane').getBoundingClientRect();
      return r.top>=pane.top && r.bottom<=pane.bottom && r.height>=44 && r.right<=pane.right &&
        el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2));
    }),id+' reachable before scrolling');
  }
  await k('set-reset-cancel').press('Enter');
  assert.ok(await reset.evaluate(el=>document.activeElement===el));
  assert.deepEqual(await snapshot(),before);
  await reset.press('Enter');
  await choice.selectOption('theme');
  const confirm=k('set-reset-confirm');
  assert.match(await confirm.getAttribute('aria-label'),/theme/i);
  await confirm.press('Enter');
  // Let deferred disclosure and paint events land before reading the receipt.
  await p.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))));
  assert.match(await k('set-reset-status').innerText(),/auto/i);
  assert.equal(await k('data-paste').inputValue(),'{"partial":true}');
  const after={...before,prefs:{...before.prefs,theme:'auto'}};
  assert.deepEqual(await snapshot(),after);
  await p.reload({waitUntil:'domcontentloaded'});
  await k('stand-clip-tempo').waitFor();
  await trigger.click();
  assert.equal(await k('set-theme:auto').getAttribute('aria-checked'),'true');
  assert.equal(await k('set-vol-mute').innerText(),'Unmute');
  assert.deepEqual(await snapshot(),after);
});

test('A settings change preserves newer preferences and instrument from another tab',async t=>{
  const {p,k}=await open(t,375,667,{theme:'light'});
  const other=await p.context().newPage();
  await other.route('**/*',r=>r.request().url().startsWith(base)?r.continue():r.abort());
  await other.goto(base+'#/stand',{waitUntil:'domcontentloaded'});
  await other.waitForSelector('[data-k=stand-clip-tempo]');
  const updated=await other.evaluate(()=>{
    interval.context.set({instrument:'bass',tuning:'bassStandard'});
    interval.context.setPrefs({volume:0});
    return localStorage.getItem('interval.context.v1');
  });
  await k('set-theme:dark').click();
  assert.equal(await p.evaluate(()=>localStorage.getItem('interval.context.v1')),updated);
  assert.equal(await p.evaluate(()=>JSON.parse(localStorage.getItem('interval.prefs.v1')).volume),0);
  await p.evaluate(()=>interval.context.set({capo:3}));
  assert.equal(await p.evaluate(()=>JSON.parse(localStorage.getItem('interval.prefs.v1')).volume),0);
});

test('Blocked storage refuses a scoped reset and keeps it available for retry',async t=>{
  const {p,k}=await open(t,808,325,{theme:'dark'});
  await k('set-search').fill('reset');
  await k('set-reset').click();
  await k('set-reset-choice').selectOption('theme');
  await p.evaluate(()=>{
    const set=Storage.prototype.setItem;
    Storage.prototype.setItem=function(key,value){
      if(key==='interval.prefs.v1') {
        Storage.prototype.setItem=set;
        throw new DOMException('Full','QuotaExceededError');
      }
      return set.call(this,key,value);
    };
  });
  await k('set-reset-confirm').click();
  assert.match(await k('set-reset-status').innerText(),/storage/i);
  assert.equal(await p.evaluate(()=>interval.context.prefs().theme),'dark');
  assert.equal(await p.evaluate(()=>JSON.parse(localStorage.getItem('interval.prefs.v1')).theme),'dark');
  assert.ok(await k('set-reset-confirm').isVisible());
  await k('set-reset-confirm').click();
  assert.match(await k('set-reset-status').innerText(),/Auto/);
  assert.equal(await p.evaluate(()=>JSON.parse(localStorage.getItem('interval.prefs.v1')).theme),'auto');
});
