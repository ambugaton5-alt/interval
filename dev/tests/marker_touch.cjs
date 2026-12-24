// Live phone input and framing with disposable storage and muted output.
// node dev/tests/marker_touch.cjs [--flat]
const assert = require('node:assert/strict');
const {chromium} = require('playwright');
const {root, serve} = require('../render/truth/set-1121/jam/build.cjs');
const {phoneSize, profile} = require('../render/truth/set-1121/jam/preview.cjs');
const flat = process.argv.includes('--flat');

async function neck(page, url) {
  await page.goto(url + '#/fretboard');
  const board = page.locator('.iv-at-neck .udf-board:visible').first();
  await board.waitFor();
  if (!flat) await board.locator('.fo-cards').waitFor();
  await page.waitForFunction(() => window.IntervalTouch && !document.querySelector('.iv-at-neck .udf-board').__udf.moving);
  await page.evaluate(async () => {
    await Promise.all([document.fonts.ready, IntervalFolio.lit]);
    window.firstFinish = window.IntervalFolioLit;
  });
  async function play(fret) {
    const cell = board.locator('.udf-cell[data-s="0"][data-f="' + fret + '"]');
    await cell.tap();
  }
  // An empty cell temporarily gets a real piece. Its lettering, press
  // and material stay together, even as the light cools.
  await play(2);
  const visit = board.locator('.fw-visit[data-lit="1"]' + (flat ? '' : '.fo-lit'));
  await visit.waitFor({state:'attached', timeout:6000});
  const sample = async () => visit.evaluate(el => {
    const face = el.querySelector('.fw-visit-in'), c = getComputedStyle(face);
    return [el.textContent, el.dataset.s, el.dataset.f, c.opacity, c.transform,
      face.getAnimations({subtree:true}).length, face.getBBox().width];
  });
  const early = await sample();
  assert.deepEqual(early.slice(0,6), ['F♯','0','2','1','none',0]);
  assert(early[6] > 15);
  await board.locator('.fw-visit.is-leaving').waitFor({state:'attached'});
  assert.deepEqual(await sample(), early);
  await visit.waitFor({state:'detached'});
  assert.equal(await board.locator('.fw-visit').count(), 0);
  assert(await page.evaluate(() => !!IntervalFolio.afterlight && firstFinish === window.IntervalFolioLit));
  // Calling the visitor without any sound cannot turn the lamp on.
  assert.equal(await board.evaluate(async b => {
    const v = window.__fwTouch.visit(b.__udf.scroller, 0, 2, 42);
    await new Promise(resolve => setTimeout(resolve, 160));
    v.remove();
    return v.dataset.lit;
  }), '0');
  await play(3);
  const key = page.locator('.iv-at > .iv-at-key:visible');
  assert.equal(await key.count(),0);
  assert.equal(await board.locator('.r-unison,.r-octave').count(),0);
  await page.locator('[data-k="at-nb-show"]:visible').tap();
  await page.locator('[data-k="at-nb-show:ov-matches"]:visible').tap();
  await play(3);
  await key.waitFor();
  assert.deepEqual(await key.locator('li').allTextContents(), ['Same pitch, G2', 'G in another octave']);
  assert.equal(await key.locator('.is-same .mk-ring').count(), 2);
  assert.equal(await key.locator('.is-octave .mk-ring').count(), 1);
  assert(await key.evaluate(k => k.getBoundingClientRect().bottom <= k.closest('.iv-main').getBoundingClientRect().bottom));
  assert(await board.locator('.r-unison').count());
  assert(await board.locator('.r-octave').count());
  await page.keyboard.press('Escape');
  await key.waitFor({state:'hidden'});
  assert(await page.evaluate(() => !!IntervalFolio.afterlight && firstFinish === window.IntervalFolioLit));
}

async function jam(page, url) {
  await page.goto(url + '#/jam');
  const board = page.locator('.iv-jam-neck .udf-board:visible').first();
  await board.waitFor();
  for (const [width,height] of [[412,749], [320,655], [375,667], [808,325]]) {
    await page.setViewportSize({width,height});
    const scroll = [];
    for (const mode of ['play','write','play']) {
      await page.locator('[data-k="jam-mode:' + mode + '"]:visible').first().tap();
      // Give the stage's ResizeObserver and its queued camera request a frame each.
      await page.evaluate(() => new Promise(done => requestAnimationFrame(() => requestAnimationFrame(done))));
      await page.waitForFunction(() => {
        const j = document.querySelector('.iv-jam').__jam;
        return j.boardFitted && j.board.scroller.clientWidth === j._boardWidth && !j.board.moving;
      });
      const bounds = await board.evaluate(b => {
        const s = b.__udf.scroller, windowRect = s.getBoundingClientRect();
        const pieces = [...s.querySelectorAll('.udf-n:not(.m-was,.k-ghost) .udf-n-shape')];
        const cut = pieces.filter(el => {
          const r = el.getBoundingClientRect();
          return r.left < windowRect.left - 1 || r.right > windowRect.right + 1;
        });
        return { count:pieces.length, cut:cut.map(el => el.parentElement.dataset.id), x:s.scrollLeft };
      });
      assert(bounds.count > 2);
      assert.deepEqual(bounds.cut, [], width + ' ' + mode + ' must show the complete grip');
      scroll.push(bounds.x);
    }
    if (width <= 520) assert.deepEqual(scroll, [scroll[0],scroll[0],scroll[0]]);
    else assert.equal(scroll[0],scroll[2]);
    console.log('Jam', width, 'Play / Write / Play', scroll);
  }
}

(async () => {
  const server = await serve(root);
  let browser;
  try {
    browser = await chromium.launch({channel:'chrome', args:['--mute-audio',flat?'--disable-webgl':'--enable-unsafe-swiftshader']});
    const page = await browser.newPage({...phoneSize,serviceWorkers:'block'});
    const errors=[];
    page.on('pageerror', e => {console.error(e.message);errors.push(e.message)});
    await page.addInitScript(profile,{theme:flat?'light':'dark',phone:true});
    await neck(page,server.url+'index.html');
    await jam(page,server.url+'index.html');
    assert.deepEqual(errors,[]);
    console.log('Touch, visit, ring key and framing passed',flat?'flat':'lit');
  } finally {
    await browser?.close();
    server.close();
  }
})().catch(error => {console.error(error);process.exitCode=1});
