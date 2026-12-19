// Check retired question links and stale note state in one disposable, muted application.
// --sources substitutes the lens bundle while another lane owns root generation.
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {chromium} = require('playwright');
const {root, serve} = require('../render/truth/set-1121/jam/build.cjs');

async function check(browser, base, phone) {
  const viewport = phone ? {width:360,height:720} : {width:1366,height:768};
  const p = await browser.newPage({viewport, isMobile:phone, hasTouch:phone,
    reducedMotion:phone?'reduce':'no-preference', serviceWorkers:'block'});
  p.setDefaultTimeout(15000);
  const errors = [];
  p.on('pageerror', e => errors.push(e.message));
  await p.addInitScript(() => {
    localStorage.setItem('interval.tour.v1','done');
    localStorage.setItem('interval.quality.visual','high');
    localStorage.setItem('interval.prefs.v1', JSON.stringify({labels:'both',theme:'light',sound:true}));
  });
  if (process.argv.includes('--sources')) {
    const read = file => fs.readFileSync(path.join(root,'dev/src/lenses',file),'utf8');
    const body = ['_bundle-head.js',...read('ORDER.txt').trim().split(/\r?\n/)].map(read).join('\n');
    await p.route(/\/lenses\.js(?:\?|$)/, route => route.fulfill({contentType:'application/javascript',body}));
  }
  const button = k => p.locator('[data-k="'+k+'"]:visible').first();
  const board = p.locator('.iv-place-fretboard .udf-board:visible').first();
  const scroller = board.locator('.udf-scroller');
  async function follow(old, current) {
    await p.evaluate(hash=>{ location.hash=hash; },old);
    await p.waitForURL(url=>url.hash===current);
  }
  async function directNotes() {
    await board.locator('.udf-n').first().waitFor({state:'attached'});
    const state = await board.evaluate(b => ({
      question:!!b.__udf.scene.question || b.matches('[data-question]') || !!b.querySelector('[data-question]'),
      hidden:[...b.querySelectorAll('.udf-n')].some(n=>n.textContent==='?' || !n.getAttribute('aria-label')),
      sounding:b.__udf.scene.notes.some(n=>n.sounding) || !!b.querySelector('.is-sounding'),
      strings:[...b.querySelectorAll('.udf-sname')].map(n=>n.textContent),
      notes:b.querySelectorAll('.udf-n').length
    }));
    assert.ok(state.notes>1);
    assert.deepEqual(state.strings,['E','A','D','G','B','E']);
    assert.equal(state.question,false);
    assert.equal(state.hidden,false);
    assert.equal(state.sounding,false);
    assert.equal(await button('pr-showme').count(),0);
  }
  await p.goto(base+'index.html#/fretboard/common?key=F&scale=major');
  await button('lc-to:minor').click();
  if (!phone) await p.waitForSelector('.iv-ln .udf-board .pc-porcelain',{timeout:45000});
  await button('ln-hear-tie').click();
  await p.waitForFunction(() => document.querySelector('.iv-ln .udf-board')?.__udf.scene.notes.filter(n=>n.sounding).length===6);
  // Note Finder and What stays now lead straight to playable references.
  await follow('#/practice/find-note?level=1','#/fretboard/shapes');
  await directNotes();
  await p.setViewportSize(phone ? {width:808,height:325} : {width:1120,height:720});
  await scroller.press('Home');
  await board.locator('.udf-sr').filter({hasText:/string, open: [A-G]/i}).waitFor({state:'attached'});
  await p.evaluate(()=>interval.context.setPrefs({theme:'dark'}));
  await p.waitForSelector('.iv[data-theme="dark"]');
  await p.setViewportSize(viewport);
  await directNotes();
  await follow('#/practice/land?level=4','#/fretboard/common');
  await button('ln-hear-tie').waitFor();
  await directNotes();
  await follow('#/practice/lens.P01.3?fresh=1','#/practice');
  await button('cmp-both').waitFor();
  assert.equal(await p.locator('[data-question]:visible,.iv-ln-choices:visible,.iv-pr-note:visible').count(),0);
  assert.deepEqual(errors,[]);
  await p.close();
  console.log(viewport.width+'px, legacy links to Note map, Common tones and Tools passed');
}

(async()=>{
  const server=await serve(process.env.INK_DIR || root);
  try {
    for (const phone of [true,false]) {
      const browser=await chromium.launch({channel:'chrome',args:['--mute-audio',phone?'--disable-webgl':'--enable-unsafe-swiftshader']});
      try { await check(browser,server.url,phone); } finally { await browser.close(); }
    }
  } finally { server.close(); }
})().catch(e=>{console.error(e);process.exitCode=1});
