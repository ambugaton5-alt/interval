// Disposable browser. IV_HOME_SOURCE=1 previews the unbuilt guide on the last compiled app.
const {test, before, after} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {once} = require('node:events');
const {spawn} = require('node:child_process');
const {chromium} = require('playwright');

let server, base, browser;
before(async () => {
  server = spawn(process.execPath, ['dev/tools/serve.mjs', '0'], {windowsHide:true});
  base = (await once(server.stdout, 'data'))[0].toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0];
  browser = await chromium.launch({channel:'chrome',args:['--mute-audio']});
});
after(async () => { await browser?.close(); server?.kill(); });

const guide = 'dialog.ivt-guide[open]';
const key = id => '[data-k="guide-'+id+'"]';
const click = (p,id) => p.locator(key(id)+':visible').tap();
const shot = async (p,id) => {
  if (!process.env.IV_SHOTS) return;
  await p.screenshot({path:path.join(process.env.IV_SHOTS,p.viewportSize().width+'-'+id+'.png'),animations:'disabled'});
};
async function open(t, reducedMotion='reduce') {
  const p = await browser.newPage({viewport:{width:390,height:844},hasTouch:true,reducedMotion,serviceWorkers:'block'});
  const errors = [];
  p.on('pageerror',e => errors.push(e.stack));
  t.after(async () => { await p.close(); assert.deepEqual(errors,[]); });
  p.setDefaultTimeout(8500);
  if (process.env.IV_HOME_SOURCE) await p.route(/\/tour\.js(?:\?|$)/, route => route.fulfill({
    contentType:'text/javascript',body:fs.readFileSync(path.join(__dirname,'../src/tour/tour.js'),'utf8')
  }));
  await p.goto(base+'#/stand',{waitUntil:'domcontentloaded'});
  await p.locator('[data-k=stand-guide]').waitFor();
  await p.evaluate(() => {
    window.beforeGuide = JSON.stringify(interval.context.get());
    window.heard = [];
    addEventListener('ivl-notes',e => { if(e.detail.src==='score') heard.push(e.detail.midis); });
  });
  await p.locator('[data-k=stand-guide]').tap();
  await p.locator(guide).waitFor();
  await p.evaluate(() => document.fonts.ready);
  return p;
}

const cue = (p,selector) => p.locator(selector+'[data-ivt-target]:visible');
const aim = (p,k) => cue(p,'[data-k="'+k+'"]');
async function hit(p,k) {
  const el = aim(p,k);
  await el.waitFor();
  assert.equal(await el.evaluate(e=>!e.closest('.ivt-strip,.ivt-guide')),true);
  await el.tap();
}
async function ended(p) {
  await p.locator('.ivt-strip,dialog.ivt-guide,[data-ivt-target],.ivt-guided').first().waitFor({state:'detached'});
}

test('the native Exchange browser changes section and leaves a space for bass without replacing a song', async t => {
  const p=await open(t,'no-preference');
  assert.equal(await p.evaluate(()=>interval.audio.isPlaying()),false);
  await click(p,'jam');
  await aim(p,'ivtb-exchange').waitFor();
  const before=await p.evaluate(()=>IVJam.snapshot());
  assert.equal(await p.locator('dialog.ivj-sheet-track[open] .ivt-strip').count(),1);
  await hit(p,'ivtb-exchange');
  await hit(p,'ivtb-hear-v2-late-lunch');
  await p.waitForFunction(()=>IntervalBand.previewing==='v2:late-lunch' && IntervalBand.current()?.song.sections[0].name==='Head');
  await hit(p,'ivtb-notes-v2-late-lunch');
  await hit(p,'ivtb-sec-v2-late-lunch');
  await p.waitForFunction(()=>IntervalBand.current()?.song.sections[0].name==='Bridge');
  await shot(p,'bridge');
  await hit(p,'ivtb-role-v2-late-lunch-own-bass');
  await p.waitForFunction(()=>IntervalBand.current()?.song.band.bass.on===false);
  await aim(p,'ivtb-hear-v2-late-lunch').waitFor();
  await click(p,'back');
  await p.waitForFunction(()=>!IntervalBand.previewing);
  assert.deepEqual(await p.evaluate(()=>IVJam.snapshot()),before);
  assert.equal(await p.evaluate(()=>document.activeElement.dataset.k),'guide-jam');
  await click(p,'neck');
  await hit(p,'at-hear');
  await p.waitForFunction(()=>interval.audio.current()?.owner==='Shapes' && heard.length>1);
  await hit(p,'at-tab-2');
  await hit(p,'at-hear');
  await shot(p,'position');
  await click(p,'end');
  await ended(p);
  assert.deepEqual(await p.evaluate(()=>[location.hash,interval.audio.isPlaying()]),['#/fretboard/shapes',false]);
});

test('the real Compare score leads into the loop in Practice and an optional band preview', async t=>{
  const p=await open(t);
  await click(p,'compare');
  await hit(p,'cmp-both');
  await p.waitForFunction(()=>heard.length===2 && !interval.audio.isPlaying());
  assert.deepEqual(await p.evaluate(()=>heard),[[53,57,60,65],[53,56,60,65]]);
  await hit(p,'cmp-voice-1');
  await p.waitForFunction(()=>heard.length===4);
  assert.deepEqual(await p.evaluate(()=>heard.slice(2)),[[57],[56]]);
  await hit(p,'cmp-practice');
  await hit(p,'study-loop');
  await p.waitForFunction(()=>interval.audio.current()?.owner==='Major to minor');
  await hit(p,'study-repeat');
  await hit(p,'study-band');
  await ended(p);
  await p.waitForFunction(()=>IntervalBand.previewing==='practice' && IntervalBand.position()?.counting);
  assert.match(await p.evaluate(()=>location.hash),/^#\/library\/practice/);
});

test('Circle waits for the first phrase, follows the selected study and stops a play-along', async t=>{
  const p=await open(t);
  // Both rows play in full at 96 bpm before the next control is offered.
  p.setDefaultTimeout(20000);
  await click(p,'circle');
  await cue(p,'[data-cf-practice]').tap();
  await cue(p,'[data-cf-play="listen"]').tap();
  await p.waitForFunction(()=>interval.audio.current()?.owner==='Circle practice');
  await shot(p,'wheel');
  await cue(p,'[data-cf-study]').selectOption('1');
  await cue(p,'[data-cf-play="listen"]').tap();
  await cue(p,'[data-cf-play="along"]').tap();
  await p.waitForFunction(()=>interval.audio.current()?.owner==='Circle practice');
  await p.keyboard.press('Escape');
  await ended(p);
  assert.equal(await p.evaluate(()=>interval.audio.isPlaying()),false);
  assert.ok(await p.evaluate(()=>JSON.stringify(interval.context.get())===beforeGuide));
});

test('a muted player or another transport is never overridden across reset and reopen', async t=>{
  const p=await open(t);
  await p.evaluate(()=>interval.context.setPrefs({sound:false}));
  await click(p,'compare');
  await aim(p,'cmp-both').waitFor();
  assert.match(await p.locator('.ivt-tip').innerText(),/off/);
  await click(p,'back');
  await p.evaluate(()=>{
    interval.context.setPrefs({sound:true});
    window.stopped = 0;
    interval.audio.adopt({owner:'Existing Jam',label:'Keep playing',tempo:86,carryJam:true},()=>stopped++);
  });
  await click(p,'jam');
  assert.match(await p.locator('.ivt-status').innerText(),/Stop/);
  await p.evaluate(()=>IVTour.reset());
  await ended(p);
  await p.evaluate(()=>{IVTour.start(); IVTour.start();});
  assert.equal(await p.locator(guide).count(),1);
  await p.keyboard.press('Escape');
  await ended(p);
  assert.deepEqual(await p.evaluate(()=>[stopped,heard.length,interval.audio.current().owner]),[0,0,'Existing Jam']);
});

test('tour controls fit narrow, sideways and wide screens and honour reduced motion', async t => {
  const p=await open(t);
  for (const [width,height] of [[390,844],[320,600],[808,325],[1366,768]]) {
    await p.setViewportSize({width,height});
    await p.evaluate(w=>interval.context.setPrefs({theme:w===808?'dark':'light',text:w===320?'large':'normal'}),width);
    for(const id of ['cover','map','jam','neck','compare','circle']) {
      if (id!=='cover') await click(p,id);
      const modal=id==='cover'||id==='map';
      if (!modal) await p.locator('[data-ivt-target]:visible').waitFor();
      await shot(p,id);
      const errors=await p.locator(modal?guide:'.ivt-strip').evaluate(d=>{
        const bad=[...d.querySelectorAll('button,a')].filter(el=>{
          const r=el.getBoundingClientRect();
          return r.left<-.1 || r.right>innerWidth+.1 || r.height<43.9 || r.width<43.9;
        }).map(el=>el.outerHTML.slice(0,90));
        if(d.scrollWidth>d.clientWidth) bad.push('overflow');
        if(d.getBoundingClientRect().bottom>innerHeight+1) bad.push('below screen');
        if(d.getAnimations({subtree:true}).some(a=>a.animationName?.startsWith('ivt-'))) bad.push('motion');
        return bad;
      });
      assert.deepEqual(errors,[],width+' '+id+' '+errors.join(' '));
      if(id==='map') assert.equal(await p.locator('.ivt-directory a').count(),5);
      if(id!=='cover') await click(p,'back');
    }
  }
});

test('Next tool follows unvisited paths, and leaving by navigation ends the guide',async t=>{
  const p=await open(t);
  await click(p,'jam');
  for (const id of ['jam','neck','compare','circle']) {
    await p.locator('.ivt-strip[data-path="'+id+'"]').waitFor();
    await p.locator('[data-ivt-target]:visible').waitFor();
    await click(p,'next');
  }
  await ended(p);
  await p.evaluate(()=>IVTour.start());
  await click(p,'neck');
  await aim(p,'at-hear').waitFor();
  await p.evaluate(()=>interval.api.navigate('#/stand'));
  await ended(p);
});
