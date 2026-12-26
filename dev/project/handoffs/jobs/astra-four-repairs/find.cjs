// Empty browser. Exercise the real transport, a Word row and a shared picture.
const { chromium } = require(process.env.PW || 'playwright');
const assert = require('node:assert/strict');
const path = require('node:path');
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME, args: ['--mute-audio', '--autoplay-policy=no-user-gesture-required'] });
  try {
    const p = await b.newPage({ viewport: { width: 1720, height: 900 }, reducedMotion: 'reduce' });
    const errors = [];
    p.on('pageerror', e => errors.push(e.message));
    if (process.env.PLANT) await p.route('**/stage.js', async r => {
      const response = await r.fetch(), code = await response.text();
      const body = code.replace('if (resumeSong &&', 'if (false && resumeSong &&');
      assert.notEqual(body, code);
      await r.fulfill({ response, body });
    });
    await p.goto('http://127.0.0.1:' + (process.env.PORT || 41760) + '/stage.html?flat&day&mute');
    await p.waitForFunction(() => window.stage?.words && stage.library && stage.catalogue && stage.band.ready());
    await p.evaluate(() => {
      stage.openSong(stage.list.find(x => x.id === 'v2:four-chords-g'));
      stage.ui.count = false;
      stage.change({ tempo: 64 });
      stage.start(2);
    });
    await p.waitForFunction(() => stage.band.playing() && stage.band.where()?.bar === 2);
    await p.keyboard.press('/');
    const search = p.locator('#panel input.find');
    for (const [query, width, height] of [['legato',1720,900], ['tonicization',3440,1440]]) {
      await p.setViewportSize({width, height});
      await search.fill(query);
      if (query === 'legato') await p.locator('#panel .first').click();
      else await search.press('Enter');
      assert.equal(await p.evaluate(() => stage.ui.panel?.id), 'find', query + ' left Find');
      assert.ok(await p.evaluate(() => stage.band.playing() && !stage.ex), 'lookup stopped playback');
      const def = p.locator('#panel [data-definition]');
      assert.ok(await def.evaluate(n => {
        const first = stage.words.t[n.dataset.definition].s.replace(/<[^>]+>/g, '').split(/(?<=[.!?])\s/)[0];
        return n.textContent === first;
      }), 'Print one sentence');

    }
    await p.waitForFunction(() => stage.band.where()?.bar === 3, null, {timeout:8000});
    await p.locator('[data-k="full-word"]').click();
    assert.ok(await p.evaluate(() => stage.ex && !stage.band.playing()));
    assert.ok(await p.evaluate(() => document.querySelector('#idea .leaf').innerText.includes(
      stage.words.t[stage.ex.o.term].s.replace(/<[^>]+>/g, ''))), 'Full definition');
    await p.keyboard.press('Escape');
    await p.waitForFunction(() => stage.band.playing() && stage.band.where()?.bar === 3, null, {timeout:6000})
      .catch(() => assert.fail('Esc did not resume bar 4'));
    assert.equal(await search.inputValue(), 'tonicization');
    assert.equal(await p.evaluate(() => stage.state.tempo), 64);
    await p.evaluate(() => stage.halt());
    await search.fill('legato');
    await search.press('Enter');
    await p.keyboard.press('Escape');
    assert.equal(await p.evaluate(() => stage.going()), null);
    if (process.env.SHOTS) {
      await p.evaluate(() => stage.start(0));
      await p.waitForFunction(() => stage.band.playing());
      for (const [width,height] of [[1720,900],[3440,1440]]) {
        await p.setViewportSize({width,height});
        await search.fill('legato');
        await search.press('Enter');
        await p.locator('#panel [data-definition]').waitFor();
        await p.screenshot({path:path.join(process.env.SHOTS, 'find-' + width + '.png')});
      }
    }
    assert.deepEqual(errors, []);
    console.log('PASS Find · Word and shared picture · playing through bars 3–4 · Esc resumed bar 4 at 64 bpm · stopped stayed stopped');
  } finally { await b.close(); }
})().catch(e => { console.error(e.message); process.exitCode = 1; });
