'use strict';
// Run serve.mjs first. Mute Chromium, so reload follows an ordinary visit.
const assert = require('node:assert/strict');
const { chromium } = require(process.env.PW || 'playwright');
const url = 'http://127.0.0.1:' + (process.env.PORT || 41760) + '/stage.html?flat&day';

async function snapshot(p) {
  return p.evaluate(() => {
    const e = stage.ex, read = s => document.querySelector('#idea ' + s)?.textContent;
    const fret = p => [p.s, p.f], route = r => r && [r.kind, ...r.notes.map(fret)];
    return {
      name: read('h1'), lead: read('.read'), status: read('.told'), step: e.step,
      notes: stage.scene.notes.map(fret), line: e.line?.map(fret),
      out: route(e.pair?.out), back: route(e.pair?.back)
    };
  });
}
async function reload(p, id) {
  const old = await snapshot(p);
  await p.reload();
  await p.waitForFunction(id => window.stage?.ex?.id === id, id);
  assert.equal(await p.evaluate(() => !!(stage.going() || stage.band.busy() || stage.band.playing() ||
    stage.player.playing() || stage.atlas.playing)), false, 'unexpected sound');
  assert.deepEqual(await snapshot(p), old, 'changed the example during reload');
}

(async () => {
  const browser = await chromium.launch({ args: ['--mute-audio'] });
  try {
    const p = await browser.newPage({ viewport: { width: 1720, height: 900 }, reducedMotion: 'reduce' });
    const errors = [];
    p.on('pageerror', e => errors.push(e.message));
    const click = k => p.click('[data-k="' + k + '"]');
    await p.goto(url);
    for (const k of ['seedoors', 'd5notes', 'd7notes', 'dopen']) await click(k);
    await reload(p, 'doors');
    const first = await p.evaluate(() => {
      const e = stage.ex, start = e.pair.out.notes[1];
      const q = e.map.routes.map(r => r.notes[1]).find(q => q.s !== start.s || q.f !== start.f);
      e.touch(q.s, q.f, false);
      return [q.s, q.f];
    });
    await reload(p, 'doors');
    await click('dshow');
    assert.deepEqual((await snapshot(p)).out[2], first, 'lost the first crossing');
    await click('dswap');
    await reload(p, 'doors');
    await click('dmemory');
    await reload(p, 'doors');
    await p.evaluate(() => stage.open({ id: 'word', w: 'dominant' }));
    const old = await snapshot(p);
    await p.locator('#idea button.card_').first().click();
    assert.notEqual((await snapshot(p)).name, old.name);
    await reload(p, 'moves');
    assert.deepEqual(errors, []);
    console.log('Question, first crossing, swapped route, Memory and changed Dominant all returned silently');
  } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exitCode = 1; });
