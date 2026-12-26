'use strict';
// With serve.mjs running. PLANT=beat shifts both endpoints but leaves the length alone.
const assert = require('node:assert/strict');
const { chromium } = require(process.env.PW || 'playwright');

(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROME, args: ['--mute-audio'] });
  try {
    const page = await browser.newPage({ viewport: { width: 1720, height: 900 } });
    const errors = [];
    page.on('pageerror', err => errors.push(err.message));
    const open = async () => {
      await page.goto(`http://127.0.0.1:${process.env.PORT || 41760}/stage.html?flat&mute`);
      await page.waitForFunction(() => window.stage?.library && stage.catalogue);
      assert(await page.evaluate(() => stage.band.open()));
    };
    const click = k => page.locator(`[data-k="${k}"]`).click();
    const view = () => page.evaluate(() => {
      const ex = stage.ex;
      return { song: stage.song.title, step: ex.step, first: ex.first, size: ex.size,
        win: ex.sight().w, bpm: ex.ease.bpm, plan: ex.plan(1).view, seconds: ex.plan(1).secPerBeat };
    });
    const reopen = async () => {
      await page.evaluate(() => stage.go('practice'));
      await click('spot0');
      await page.waitForFunction(() => stage.ex?.id === 'bars');
    };

    await open();
    await page.evaluate(() => {
      stage.openSong(stage.list.find(t => t.title === 'Four Chords in G'));
      stage.songBars({ at: 2, size: 2 });
    });
    await click('stplay');
    await click('bsmaller');
    if (!process.argv.includes('--full-speed')) await click('bslower');
    const expected = await view();
    assert.equal(expected.win.z - expected.win.a, 4);
    assert.equal(expected.step, 'play');
    await click('iplay');
    await page.waitForFunction(() => stage.rhythm.at?.plan.round >= 0);
    assert.deepEqual(await page.evaluate(() => stage.rhythm.at.plan.view), expected.plan);
    await click('iplay');
    const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('interval-stage'))?.spots?.[0]);
    assert(saved, 'Stopping during the first pass should save this passage');
    assert.deepEqual(saved.win, expected.win);
    if (process.env.PLANT === 'beat') await page.evaluate(s => {
      const offset = s.win.z === 16 ? -1 : 1;
      stage.keep({ spots: [{ ...s, win: { a: s.win.a + offset, z: s.win.z + offset } }] });
    }, saved);

    await open();
    await page.evaluate(() => stage.openSong(stage.list.find(t => t.title === 'Porch Light')));
    await reopen();
    assert.deepEqual(await view(), expected, 'Same beats, Play, tempo and sounding plan after reload');
    if (process.env.SHOTS) for (const [width, height] of [[3440, 1440], [1720, 900]]) {
      await page.setViewportSize({ width, height });
      await page.waitForTimeout(500);
      await page.screenshot({ path: `${process.env.SHOTS}/bars-${width}x${height}.png` });
    }
    await click('bback');
    const full = { a: 8, z: 16 };
    assert.deepEqual((await view()).win, full, 'Put it back restores the two bars');
    for (const win of [undefined, { a: -1, z: 3 }, { a: 8, z: 8 }, { a: 9.5, z: 13.5 }]) {
      await page.evaluate(({ s, win }) => {
        stage.closeIdea();
        delete s.win;
        if (win) s.win = win;
        stage.keep({ spots: [s] });
      }, { s: saved, win });
      await reopen();
      const old = await view();
      assert.deepEqual(old.win, full);
      assert.equal(old.bpm, expected.bpm);
      assert.equal(old.step, 'play');
    }
    // A practice tempo may be above the current tempo of the same song.
    await page.evaluate(s => {
      stage.closeIdea();
      stage.change({ tempo: 60 });
      stage.keep({ spots: [{ ...s, full: 160, bpm: 128 }] });
    }, saved);
    await reopen();
    const faster = await view();
    assert.equal(faster.bpm, 128);
    assert.equal(faster.plan.bpm, 128);
    assert.deepEqual(faster.win, expected.win);
    assert.deepEqual(errors, []);
    console.log(`${expected.song}, bars 3 and 4, Play at ${expected.bpm} bpm, beats [${saved.win.a}, ${saved.win.z}) restored. Put it back, old save, three invalid windows and a changed song tempo passed.`);
  } finally {
    await browser.close();
  }
})().catch(err => { console.error(err); process.exitCode = 1; });
