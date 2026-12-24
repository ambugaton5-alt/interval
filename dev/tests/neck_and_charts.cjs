// node --test dev/tests/neck_and_charts.cjs (Playwright, Chrome)
// The neck leads its page, one setting keeps one name, a link goes somewhere
// else, chart numbers sit on their dots, and Play leaves the Jam neck still.
// Set INK_DIR to test a frozen build.
'use strict';
const {test,before,after} = require('node:test');
const assert = require('node:assert/strict');
const {spawn} = require('node:child_process');
const {once} = require('node:events');
const {join} = require('node:path');
const {chromium} = require('playwright');

const wide = {width:3440,height:1360}, half = {width:1720,height:1360}, laptop = {width:1366,height:768}, phone = {width:412,height:749};
const key = k => `[data-k="${k}"]`;
let server, url, browser;
before(async () => {
  server = spawn(process.execPath, ['dev/tools/serve.mjs','0'],
    {cwd:process.env.INK_DIR || join(__dirname,'../..'), windowsHide:true});
  const [line] = await once(server.stdout,'data');
  url = line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0];
  browser = await chromium.launch({channel:'chrome',args:['--mute-audio','--enable-unsafe-swiftshader']});
});
after(async () => { await browser?.close(); server?.kill(); });

// Pages stay open to the end: headless Chrome can stop painting the next one when a context closes.
async function open(viewport, hash, ready) {
  const context = await browser.newContext({viewport,serviceWorkers:'block'});
  await context.addInitScript(() => localStorage.setItem('interval.tour.v1','done'));
  const page = await context.newPage();
  page.faults = [];
  page.on('pageerror',e => page.faults.push(e.message));
  await page.goto(url+hash);
  await page.locator(ready).first().waitFor();
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(600);
  return page;
}

for (const viewport of [wide,half,laptop,phone])
  test(`${viewport.width}x${viewport.height}: the neck comes before its list of notes, with Play in reach`, async () => {
    const page = await open(viewport,'#/fretboard',key('at-hear'));
    const at = await page.evaluate(() => {
      const box = s => [...document.querySelectorAll(s)].find(e => e.getClientRects().length).getBoundingClientRect();
      const play = box('[data-k="at-hear"]'), x = play.x+play.width/2;
      return {neck:box('.udf-board[data-orient]').bottom, list:box('[data-k="at-positions"]').top, play:play.bottom, height:innerHeight,
        clear:[play.top+3,play.bottom-3].every(y => !!document.elementFromPoint(x,y)?.closest('[data-k="at-hear"]'))};
    });
    assert.ok(at.list >= at.neck, JSON.stringify(at));
    assert.ok(at.play <= at.height && at.clear, 'Play is cut off or covered: '+JSON.stringify(at));
    await page.locator(key('at-positions')).click();
    // One press opens the list. A press that a redraw swallowed would never show it.
    await page.locator(key('at-position')).waitFor({state:'visible',timeout:5000});
    assert.deepEqual(page.faults,[]);
  });

test('the list of notes stays open, or closed, when the neck redraws in the same moment', async () => {
  const page = await open(laptop,'#/fretboard',key('at-rev-chord'));
  for (const [strip,isOpen] of [['chord',true],['scale',false]]) {
    await page.evaluate(k => {
      const list = document.querySelector('[data-k="at-positions"]');
      list.click();
      document.querySelector(k).click();
      if (list.isConnected) throw Error('the neck did not redraw');
    }, key('at-rev-'+strip));
    await page.waitForTimeout(250);
    assert.equal(await page.locator('.iv-at-positions').evaluate(e => e.open),isOpen,strip);
    assert.equal(await page.locator(key('at-position')).count(),isOpen ? 1 : 0,strip);
  }
  assert.deepEqual(page.faults,[]);
});

test('a key over the neck and its menu row share one name', async () => {
  const page = await open(laptop,'#/fretboard',key('at-rev-roles'));
  const row = async k => (await page.locator(key(k)+' .iv-menu-t').textContent()).trim();
  const chosen = {};
  for (const [strip,menu] of [['root','root'],['chord','chord'],['penta','penta'],['roles','roles'],['scale','scale']]) {
    const button = page.locator(key('at-rev-'+strip)), name = (await button.textContent()).trim();
    await button.click();
    await page.waitForFunction(k => document.querySelector(k)?.getAttribute('aria-pressed') === 'true', key('at-rev-'+strip));
    chosen[strip] = name;
    assert.equal(await page.locator(key('at-nb-show')+' .iv-mbtn-v').textContent(), name);
    assert.equal(await page.locator(key('at-nb-show:'+menu)).getAttribute('aria-checked'), 'true', name);
    assert.equal(await row('at-nb-show:'+menu), name);
  }
  assert.deepEqual(chosen,{root:'Roots',chord:'Chord',penta:'Penta',roles:'All roles',scale:'Scale'});
  for (const [strip,menu] of [['at-q-rect','at-nb-boxes:fb-sys-rect'],['at-q-warp','at-nb-show:ov-shear']]) {
    const name = (await page.locator(key(strip)).textContent()).trim();
    assert.equal(name, await row(menu));
    await page.locator(key(strip)).click();
    await page.waitForFunction(k => document.querySelector(k)?.getAttribute('aria-checked') === 'true', key(menu));
  }
  assert.deepEqual(page.faults,[]);
});

test('Show opens on the setting in use, and the chord key names the chord', async () => {
  for (const viewport of [wide,laptop]) {
    const page = await open(viewport,'#/fretboard',key('at-rev-root'));
    for (const strip of ['root','chord','penta']) {
      await page.locator(key('at-rev-'+strip)).click();
      await page.locator(key('at-nb-show')).click();
      await page.waitForFunction(() => document.activeElement.closest('.iv-menu'));
      const seen = await page.evaluate(() => {
        const row = document.querySelector('details[open] .iv-menu .is-on'), menu = row.closest('.iv-menu').getBoundingClientRect(), r = row.getBoundingClientRect();
        return {row:r.top >= menu.top-1 && r.bottom <= menu.bottom+1, menu:menu.top >= 0 && menu.bottom <= innerHeight, focus:document.activeElement === row};
      });
      assert.deepEqual(seen,{row:true,menu:true,focus:true},viewport.width+' '+strip);
      await page.keyboard.press('Escape');
    }
    // "With chord" is one of Show's settings, so the key beside it says only which chord
    await page.locator(key('at-rev-chord')).click();
    assert.match(await page.locator(key('at-chord-toggle')).textContent(),/^Chord · C$/);
    await page.locator(key('at-chord-toggle')).click();
    assert.equal((await page.locator(key('at-chord-toggle')).textContent()).trim(),'Chord');
    assert.deepEqual(page.faults,[]);
  }
});

test('the key and instrument leave the five places their room', async () => {
  for (const width of [1366,1500,1720]) {
    const page = await open({width,height:768},'#/practice',key('nav-jam'));
    for (const held of [
      {instrument:'ukulele',tuning:'ukuleleHighG'}, {instrument:'bass',tuning:'bassStandard'}, {instrument:'banjo',tuning:'banjoOpenG'},
      {instrument:'guitar',tuning:'dadgad',capo:2,tonic:{letter:0,acc:1},scale:'harmonicMinor'},
    ]) {
      const gap = await page.evaluate(async held => {
        interval.context.set(held);
        await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
        return document.querySelector('.iv-ctxchip-mark').getBoundingClientRect().left - document.querySelector('[data-k="nav-jam"] .iv-navitem-t').getBoundingClientRect().right;
      },held);
      assert.ok(gap >= 8,width+' '+held.instrument+' '+gap);
    }
  }
});

test('no Fretboard page ends with a link to itself', async () => {
  const page = await open(laptop,'#/fretboard','.iv-handoff a');
  for (const place of ['','/boxes','/chords','/intervals','/harmony','/common']) {
    await page.evaluate(hash => { location.hash = hash; }, '#/fretboard'+place);
    await page.waitForTimeout(1200);
    const links = await page.evaluate(() => [...document.querySelectorAll('.iv-handoff a')].filter(a => a.getClientRects().length)
      .map(a => [a.textContent.trim(), a.getAttribute('href'), a.getAttribute('href') === location.hash]));
    for (const [name,href,self] of links) assert.ok(!self, `${place || '/neck'}: ${name} ${href}`);
  }
  assert.deepEqual(page.faults,[]);
});

for (const viewport of [wide,laptop,phone])
  test(`${viewport.width}x${viewport.height}: finger numbers sit in the middle of their dots`, async () => {
    const page = await open(viewport,'#/fretboard/chords','.fw-chartstrip.is-single .fw-c-fg');
    const off = await page.locator('.fw-chartstrip.is-single .fw-c-fg').evaluateAll(all => all.map(e => {
      const a = e.getBoundingClientRect(), b = e.parentNode.querySelector('.udf-n-shape').getBoundingClientRect();
      return [a.x+a.width/2-b.x-b.width/2, a.y+a.height/2-b.y-b.height/2];
    }));
    assert.ok(off.length);
    for (const [x,y] of off) assert.ok(Math.abs(x)<=.75 && Math.abs(y)<=.5, JSON.stringify(off));
    assert.deepEqual(page.faults,[]);
  });

for (const viewport of [wide,laptop])
  test(`${viewport.width}x${viewport.height}: the Jam neck holds still when the band starts`, async () => {
    const page = await open(viewport,'#/jam?fit=1','.iv-jam-neck .udf-board');
    await page.waitForTimeout(2500);
    const top = () => page.evaluate(() => document.querySelector('.iv-jam-neck').getBoundingClientRect().top);
    const before = await top();
    await page.locator(key('jam-play')).first().click();
    await page.waitForFunction(() => window.IntervalBand?.playing && document.querySelector('.ivj-beat')?.childElementCount,null,{timeout:40000});
    await page.waitForTimeout(1500);
    assert.ok(Math.abs(await top()-before) < .5, before+' to '+await top());
    await page.evaluate(() => window.IntervalBand.stop());
    assert.deepEqual(page.faults,[]);
  });
