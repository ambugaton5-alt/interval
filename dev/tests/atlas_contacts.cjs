// Real menu choices and printed geometry. Use INK_DIR for a frozen app.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const { serve, root } = require('../render/truth/set-1121/jam/build.cjs');

test('Atlas uses the physical pentatonic even with colour marks and labels off', async t => {
  const server = await serve(process.env.INK_DIR || root);
  t.after(() => server.close());
  const browser = await chromium.launch({ channel: 'chrome', args: ['--mute-audio','--disable-webgl'] });
  t.after(() => browser.close());
  const p = await browser.newPage({ viewport: { width: 390, height: 844 }, serviceWorkers: 'block', hasTouch: true });
  const errors = [];
  p.on('pageerror', error => errors.push(error.message));
  p.setDefaultTimeout(15000);
  await p.addInitScript(() => localStorage.setItem('interval.tour.v1','done'));
  const board = p.locator('.iv-at .udf-board:visible').first();
  const option = k => p.locator('[data-k="at-nb-' + k + '"]').first();
  const tap = async k => {
    await option(k.split(':')[0]).tap();
    await option(k).tap();
  };
  const open = async scale => {
    await p.goto(server.url + 'index.html?check=' + scale + '#/fretboard/shapes?sys=caged&box=all&key=C&scale=' + scale + '&show=scale&seams=none',{waitUntil:'domcontentloaded'});
    await board.waitFor();
    await p.waitForFunction(() => window.IntervalFretboardState && document.querySelector('.iv-at .udf-board')?.__udf);
  };
  await open('major');
  await tap('boxes:fb-sys-rect');
  const groups = () => board.evaluate(b => {
    const { geometry:g } = b.__udf;
    const drawn = [...b.querySelectorAll('.udf-l-notes .udf-n:not(.m-was)')];
    const result = {};
    for (const type of ['rect','stack']) {
      result[type] = [...b.querySelectorAll('.fb-rs-' + type)].map(poly => {
        const points = [...poly.points];
        return points.map(({ x, y }, i) => {
          // Remove the painted margin to recover each cell centre.
          const cx = x + (i < points.length / 2 ? 11 : -11);
          const cy = y - (type === 'rect' ? Math.sign(g.lane(1)-g.lane(0)) * (i === 1 || i === 2 ? 9 : -9) : 0);
          const n = drawn.find(node => Math.abs(node.__xy.x - cx) < 0.15 && Math.abs(node.__xy.y - cy) < 0.15)?.__n;
          return n && [n.s,n.f,n.midi];
        });
      });
    }
    return result;
  });
  await board.locator('.fb-rs-stack').first().waitFor();
  const full = await groups();
  for (const [type, rows, span] of [['rect',2,3],['stack',3,2]]) {
    assert.ok(full[type].length);
    for (const poly of full[type]) {
      assert.equal(poly.length, rows * 2);
      assert.ok(poly.every(c => c && [0,2,4,7,9].includes(c[2] % 12)), JSON.stringify(poly));
      for (let i=0; i<rows; i++) {
        assert.equal(poly[i][0], poly[0][0] + i);
        assert.equal(poly[i][2], poly[0][2] + 5*i);
        assert.equal(poly.at(-i-1)[1] - poly[i][1], span);
      }
    }
  }
  await tap('boxes:fb-rect-colour');
  await board.locator('.fb-colour-note').first().waitFor();
  assert.deepEqual(await groups(), full);
  await tap('labels:none');
  assert.deepEqual(await groups(), full);
  assert.match(await option('show:ov-shear').textContent(), /Where the B string shifts/);
  await tap('show:ov-shear');
  await board.locator('.fb-warp-sheared').first().waitFor();
  assert.deepEqual(await groups(), full);

  await open('locrian');
  assert.equal(await option('show:penta').count(), 0);
  assert.equal(await option('show:spenta').count(), 0);
  assert.equal(await option('boxes:fb-sys-rect').count(), 0);
  assert.equal(await board.locator('.fb-rs-stack,.fb-rs-rect,.fb-colour-note').count(), 0);
  const pcs = await board.evaluate(b => [...new Set(b.__udf.scene.notes.map(n => n.midi % 12))].sort((a,b)=>a-b));
  assert.deepEqual(pcs, [0,1,3,5,6,8,10]);
  await p.evaluate(()=>interval.api.context.set({instrument:'ukulele',tuning:'ukuleleHighG'}));
  await p.waitForFunction(()=>document.querySelector('[data-k="at-nb-show:ov-shear"]')?.textContent.includes('Where the E string shifts'));
  await p.evaluate(()=>interval.api.context.set({instrument:'bass',tuning:'bassStandard'}));
  await p.waitForFunction(()=>!document.querySelector('[data-k="at-nb-show:ov-shear"]'));
  assert.equal(await board.locator('.fb-warp-sheared').count(),0);
  assert.deepEqual(errors, []);
});
