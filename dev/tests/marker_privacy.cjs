// Exercise the real question transitions in one disposable, muted application.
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
  const board = p.locator('.iv-place-practice .udf-board:visible').first();
  const scroller = board.locator('.udf-scroller');
  async function gutter(concealed) {
    const strings = await board.locator('.udf-sname').evaluateAll(nodes =>
      nodes.map(n=>[n.textContent,n.getAttribute('aria-label')]));
    const values = concealed ? ['6','5','4','3','2','1'] : ['E','A','D','G','B','E'];
    assert.deepEqual(strings.map(([s])=>s),values);
    for (const [s,label] of strings) {
      assert.ok(label.startsWith(s+' '));
      if (concealed) assert.doesNotMatch(label,/[A-G]/);
    }
  }
  async function guarded() {
    // Let the sheet printer consume this scene, including after a reveal.
    await p.evaluate(() => new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))));
    const state = await board.evaluate(b => ({
      question:!!b.__udf.scene.question && b.hasAttribute('data-question') &&
        b.querySelector('.udf-neck').hasAttribute('data-question'),
      study:b.matches('[data-study]') || !!b.querySelector('[data-study-cue]') || !!b.__udf.scene.study,
      leak:!!b.querySelector('.is-sounding,.fw-visit,[data-fw-hit],.pc-porcelain'),
      blocked:__fwTouch.hiddenByGame(b.__udf.scroller)
    }));
    if (!state.question || state.study || state.leak || !state.blocked) errors.push([p.url(),state]);
  }
  await p.goto(base+'index.html#/fretboard/common?key=F&scale=major');
  await button('lc-to:minor').click();
  if (!phone) await p.waitForSelector('.iv-ln .udf-board .pc-porcelain',{timeout:45000});
  await button('ln-hear-tie').click();
  await p.waitForFunction(() => document.querySelector('.iv-ln .udf-board')?.__udf.scene.notes.filter(n=>n.sounding).length===6);
  await p.evaluate(() => {location.hash='#/practice/find-note?level=1'});
  await button('pr-showme').waitFor();
  const mark = board.locator('.udf-n');
  async function finder() {
    await mark.first().waitFor({state:'attached'});
    assert.equal(await mark.count(),1);
    assert.equal(await mark.textContent(),'?');
    assert.equal(await mark.getAttribute('aria-label'),null);
    assert.equal(await p.locator('.iv-pr-note:visible').count(),12);
    assert.equal(await p.locator('.iv-pr-note.is-right,.iv-pr-fb:visible').count(),0);
    await gutter(true);
    await guarded();
  }
  await finder();
  await p.setViewportSize(phone ? {width:808,height:325} : {width:1120,height:720});
  await scroller.press('Home');
  await board.locator('.udf-sr').filter({hasText:/String \d+, open$/}).waitFor({state:'attached'});
  await p.evaluate(()=>interval.context.setPrefs({theme:'dark'}));
  await p.waitForSelector('.iv[data-theme="dark"]');
  await p.setViewportSize(viewport);
  await finder();
  await button('pr-showme').click();
  await button('pr-next').waitFor();
  await board.locator('.udf-n:not([data-label="?"])').waitFor({state:'attached'});
  assert.equal(await mark.textContent(), await p.locator('.iv-pr-note.is-right').textContent());
  await gutter(false);
  const onNext = await button('pr-next').evaluate(el=>{
    el.click();
    return [...document.querySelectorAll('.iv-pr-finder .udf-n')].map(n=>n.textContent);
  });
  assert.deepEqual(onNext,['?'],'previous answer stayed in the live region on Next');
  await finder();

  // Common tones hands off to What stays. The triad is public, its shared notes are hidden.
  await p.evaluate(()=>{location.hash='#/practice/land?level=4'});
  await button('ln-support:0').click();
  assert.equal(await board.evaluate(b=>!!b.__udf.scene.question),false);
  assert.ok(await mark.count()>3,'Full support still shows the study notes');
  await button('ln-support:3').click();
  await button('reveal').waitFor();
  await guarded();
  await gutter(false);
  assert.equal(await mark.count(),3);
  assert.equal(await board.locator('.k-target,.r-held').count(),0);
  await button('reveal').click();
  await board.locator('.k-target').first().waitFor({state:'attached'});
  assert.equal(await board.evaluate(b=>!!b.__udf.scene.question),false);

  // The guided drill's second variation uses the same marker labels as Fretboard.
  await p.evaluate(()=>{location.hash='#/practice/lens.P01.3?fresh=1'});
  await button('ln-support:3').click();
  await guarded();
  await scroller.press('Enter');
  assert.match(await mark.getAttribute('aria-label'),/^String \d+, (open|fret \d+)$/);
  await button('check').click();
  await button('vary').click();
  await p.locator('.iv-ln-choices').waitFor();
  assert.equal(await mark.count(),1);
  assert.equal(await board.evaluate(b=>b.__udf.scene.labelMode),'both');
  assert.equal(await mark.textContent(),'?');
  await guarded();
  const title = await mark.getAttribute('aria-label');
  assert.match(title,/^String \d+, (open|fret \d+)$/);
  assert.equal(await scroller.getAttribute('aria-label'),'Name the marked note. '+title+'.');
  await gutter(true);
  await scroller.press('ArrowRight');
  await scroller.press('ArrowLeft');
  await board.locator('.udf-sr').filter({hasText:/^String \d+, (open|fret \d+)$/}).waitFor({state:'attached'});
  await p.locator('.iv-ln-choices button').first().click();
  assert.equal(await mark.textContent(),'?');
  await button('check').click();
  assert.notEqual(await mark.textContent(),'?');
  assert.match(await mark.getAttribute('aria-label'),/[A-G][♯♭]?\d/);
  await gutter(false);
  await button('ln-support:0').click();
  await guarded();
  assert.equal(await board.locator('.k-target').textContent(),'?');
  assert.equal(await board.locator('.k-target').getAttribute('aria-label'),title);
  await gutter(true);
  assert.ok(await mark.count()>1,'Full support hides only the target');
  assert.deepEqual(errors,[]);
  await p.close();
  console.log(viewport.width+'px, F to Note Finder, What stays, guided naming and reveal passed');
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
