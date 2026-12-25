'use strict';
// Start serve.mjs first. Mute the browser, so the app takes its normal startup path.
const assert = require('node:assert/strict');
const { chromium } = require(process.env.PW || process.env.PLAYWRIGHT || 'playwright');
const url = 'http://127.0.0.1:' + (process.env.PORT || 41760) + '/stage.html?flat';
const key = 'interval-resume', song = 'v2:blues-shuffle', other = 'v2:four-chords-g';
const raw = p => p.evaluate(k => localStorage.getItem(k), key);
const ready = async p => {
  await p.waitForFunction(() => window.stage?.library && stage.glossary && stage.catalogue && stage.band.ready());
  await p.evaluate(() => new Promise(done => requestAnimationFrame(() => requestAnimationFrame(() => done()))));
};
const silent = async p => assert.equal(await p.evaluate(() =>
  !!(stage.going() || stage.band.busy() || stage.band.playing() || stage.player.playing() || stage.atlas.playing)), false, 'unexpected sound');
async function play(p, id) {
  assert.deepEqual(await p.evaluate(() => [stage.ui.place, stage.ui.panel?.id, stage.ex?.id, stage.song?.id]),
    ['play', undefined, undefined, id], 'wrong Play destination');
  await silent(p);
}
async function circle(p) {
  await p.waitForFunction(() => stage.ex?.id === 'circle');
  assert.deepEqual(await p.evaluate(() => [stage.state.tonic, stage.state.scale, stage.ui.panel?.id]), ['D', 'dorian', undefined]);
  assert.equal(await p.locator('#idea [data-k=cichords]').getAttribute('aria-pressed'), 'true', 'lost view');
  assert.equal(await p.evaluate(() => stage.song.id), song, 'lost song');
  await silent(p);
}

(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM || process.env.CHROME, args: ['--mute-audio'] });
  const errors = [];
  async function visit(storageState, suffix = '', plant) {
    const p = await browser.newPage({ storageState, viewport: { width: 1720, height: 900 } });
    p.on('pageerror', e => errors.push(e.message));
    if (plant) await p.route('**/stage.js', async route => {
      const source = await route.fetch();
      await route.fulfill({ response: source, body: plant + '\n' + await source.text() });
    });
    await p.goto(url + suffix);
    await ready(p);
    return p;
  }
  try {
    const p = await visit();
    const all = await visit();
    const failures = await all.evaluate(async () => {
      const mismatches = [];
      stage.go('play');
      for (const row of stage.shelves().rows) {
        if (row.id === 'r:mine') {
          stage.go('library');
          document.querySelector('#panel [data-k="seer:mine"]').click();
        } else {
          stage.showIdea(row.picture?.id || row.id, { ...row.picture?.o, term: row.word, tonic: 'D', scale: 'dorian' });
        }
        await Promise.resolve();
        const saved = JSON.parse(localStorage.getItem('interval-resume'))?.page;
        if (!saved || saved.id !== (row.picture?.id || row.id) || saved.tonic !== stage.state.tonic ||
            saved.scale !== stage.state.scale || row.picture?.o?.to && saved.to !== row.picture.o.to)
          mismatches.push([row.id, saved?.id, saved?.scale, stage.ex?.selection]);
      }
      return mismatches;
    });
    assert.deepEqual(failures, [], 'not every home can be saved');
    await all.close();
    await p.locator('#panel [data-k=tpictures][aria-selected=true]').waitFor();
    assert.equal(await p.evaluate(() => stage.ui.panel.id), 'library');
    await silent(p);
    await p.evaluate(id => {
      stage.go('play');
      stage.openSong(stage.list.find(t => t.id === id));
      stage.keep({ ideas: { seam: { due: Date.now() - 86400000 }, ruler: { due: Date.now() + 86400000 } } });
      stage.showIdea('circle', { tonic: 'D', scale: 'dorian', view: 'notes' });
    }, song);
    await p.click('#idea [data-k=cimnotes]');
    await p.click('#idea [data-k=cichords]');
    await circle(p);
    await p.reload();
    await ready(p);
    await circle(p);
    const record = JSON.parse(await raw(p));
    assert.ok(record.v === 1 && record.page);
    assert.equal(record.page.how, 'notes');
    const saved = await p.context().storageState();
    const book = await visit(saved);
    await book.locator('#idea [data-read=E07]').click();
    await book.waitForSelector('#idea article #s-reading-the-map');
    const at = await book.locator('#idea .leaf').evaluate(n => n.scrollTop = 185);
    await book.reload();
    await ready(book);
    await book.waitForSelector('#idea article #s-reading-the-map');
    assert.equal(await book.locator('#idea .leaf').evaluate(n => n.scrollTop), at);
    await silent(book);
    await book.keyboard.press('Escape');
    await circle(book);
    await book.close();
    const due = p.locator('#idea [data-k=second]'), back = p.locator('#idea [data-k=return-song]');
    assert.equal(await due.count(), 1);
    assert.match(await due.innerText(), /Why the shape bends/i);
    assert.ok((await back.innerText()).includes(await p.evaluate(() => stage.song.title)));
    await back.click();
    await play(p, song);
    await p.reload();
    await ready(p);
    await play(p, song);
    assert.equal(JSON.parse(await raw(p)).page, null);
    await p.close();

    const review = await visit(saved);
    await review.click('#idea [data-k=second]');
    assert.equal(await review.evaluate(() => stage.ex.id), 'seam');
    await silent(review);
    await review.close();
    for (const [suffix, id] of [['&mute', song], ['&song=' + encodeURIComponent(other), other]]) {
      const linked = await visit(saved, suffix);
      await play(linked, id);
      await linked.close();
    }
    const link = await visit(saved, '#/fretboard/ruler?key=A&mode=mixolydian');
    await link.waitForFunction(() => stage.ex?.id === 'ruler');
    assert.deepEqual(await link.evaluate(() => [stage.state.tonic, stage.state.scale]), ['A', 'mixolydian']);
    await silent(link);
    await link.close();

    // Cold failures and a good tab whose disk changes underneath it.
    for (const value of ['{bad', ' {"v":0,"page":null} ', ' {"v":2,"page":null} ', '{"v":1,"page":7}']) {
      const fixture = structuredClone(saved);
      fixture.origins[0].localStorage.find(x => x.name === key).value = value;
      const cold = await visit(fixture);
      assert.equal(await cold.evaluate(() => !!stage.ex), false);
      await silent(cold);
      assert.equal(await raw(cold), value);
      await cold.evaluate(() => { stage.go('play'); stage.showIdea('circle'); });
      await cold.click('#idea [data-k=cichords]');
      await cold.reload();
      await ready(cold);
      assert.equal(await raw(cold), value, 'overwrote unreadable or incompatible data');
      await cold.close();
    }
    const live = await visit(saved);
    await circle(live);
    await live.evaluate(k => localStorage.setItem(k, ' {torn'), key);
    await live.click('#idea [data-k=cistrings]');
    await live.reload();
    await ready(live);
    assert.equal(await raw(live), ' {torn', 'overwrote damage after startup');
    await live.close();

    // Corrupt one saved choice at the module boundary. The very same page
    // assertions must reject it for that reason, even when startup succeeds.
    for (const [why, mutation] of [
      ['view', `localStorage['interval-resume'] = localStorage['interval-resume'].replace('"chords"', '"strings"');`],
      ['song', `for (const k of ['interval-resume','interval-stage','interval-stage:place']) if (localStorage[k]) localStorage[k] = localStorage[k].replaceAll('${song}', '${other}');`]
    ]) {
      const bad = await visit(saved, '', mutation);
      await assert.rejects(circle(bad), { code: 'ERR_ASSERTION', message: new RegExp('^lost ' + why) });
      await bad.close();
    }
    assert.deepEqual(errors, []);
    console.log('All homes, first visit, reading offset, quiet return, another look, Play, addresses, mute, damaged shelves and both planted faults passed');
  } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exitCode = 1; });
