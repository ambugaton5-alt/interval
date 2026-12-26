'use strict';
const assert = require('node:assert/strict');
const { readFile } = require('node:fs/promises');
const { chart } = require('./check.cjs');

// Each tab edits a different cell of the chart it actually opened. A backup
// from before either edit should give us three distinct charts per source.
module.exports = async function windows(browser, url) {
  const old = {
    v: 1, title: 'Window check', key: { tonic: 'C', mode: 'major' },
    meter: '4/4', tempo: 110, style: 'pop', band: { drums: { on: true } },
    sections: [{ id: 's', name: 'Split', bars: 3, chords: [
      [{ root: 0, q: 'maj' }], [{ root: 2, q: 'min', bass: 5 }, { root: 5, q: 'maj' }], [{ root: 7, q: 'maj' }]
    ] }], extension: { unknown: [true, '♭', 42] }
  };
  const legacy = JSON.stringify({ songs: { seed: old } }, null, 2);
  const context = await browser.newContext({
    viewport: { width: 1720, height: 900 },
    storageState: { cookies: [], origins: [{ origin: new URL(url).origin, localStorage: [{ name: 'interval.band.v1', value: legacy }] }] }
  });
  const errors = [], draftId = 'my:seed', bytes = JSON.stringify;
  context.on('page', p => p.on('pageerror', e => errors.push(e.message)));
  const read = async () => {
    const disk = (await context.storageState()).origins.find(o => o.origin === new URL(url).origin).localStorage;
    assert.equal(disk.find(x => x.name === 'interval.band.v1')?.value, legacy, 'original band bytes');
    return JSON.parse(disk.find(x => x.name === 'interval-stage').value);
  };
  const open = async () => {
    const p = await context.newPage();
    const at = new URL(url);
    at.searchParams.set('song', draftId);
    await p.goto(at.href);
    await p.waitForFunction(id => window.stage?.band.ready() && stage.song?.id === id, draftId);
    return p;
  };
  const press = (p, k) => p.locator(`[data-k="${k}"]`).first().click();
  const yours = p => p.getByRole('heading', { name: 'Yours', exact: true }).locator('..').locator('ul.list button');
  const select = async (p, title) => {
    await p.evaluate(() => stage.open({ id: 'songs' }));
    await yours(p).getByText(title, { exact: true }).click();
    await p.evaluate(() => stage.open(null));
  };
  const edited = (form, bar, cell, root, q) => {
    const result = structuredClone(form);
    result.sections[0].chords[bar][cell] = { root, q };
    return result;
  };
  try {
    if (process.env.DROP_TAKE === '1') await context.route('**/keep.js', async route => {
      const response = await route.fetch(), source = await response.text();
      const body = source.replace('old?.form && !same(was, old.form)', 'false');
      assert.notEqual(body, source, 'could not plant missing take');
      await route.fulfill({ response, body });
    });
    const a = await open();
    await press(a, 'song'); await press(a, 'copy');
    await a.waitForFunction(() => stage.song.id.startsWith('me:'));
    const copyId = await a.evaluate(() => stage.song.id);
    const copy = { ...old, title: old.title + ' copy' };
    await select(a, old.title);
    await press(a, 'change'); await press(a, 'b2.0'); await press(a, 'q7.7');
    const draft = edited(old, 2, 0, 7, '7');
    await press(a, 'settings');
    const [download] = await Promise.all([a.waitForEvent('download'), press(a, 'backup')]);
    const buffer = await readFile(await download.path()), backup = JSON.parse(buffer).data;
    assert.equal(bytes(backup.mine[0].form), bytes(copy));
    assert.equal(bytes(backup.drafts[draftId].form), bytes(draft));

    const b = await open(), sources = [[copyId, copy], [draftId, draft]];
    const active = (s, id) => id === draftId ? s.drafts[id] : s.mine.find(x => 'me:' + x.id === id);
    const first = form => edited(form, 0, 0, 0, 'maj7'), second = form => edited(form, 1, 1, 5, 'maj7');
    function check(s, id, form, restored) {
      assert.equal(bytes(active(s, id).form), bytes(second(form)), id + ' kept the later edit');
      const takes = s.mine.filter(x => x.takeOf === id).sort((a, b) => a.take - b.take);
      assert.deepEqual(takes.map(t => t.take), restored ? [2, 3] : [2], id + ' take numbers');
      assert.equal(bytes(takes[0].form), bytes(first(form)), id + ' rescued the displaced edit');
      if (restored) assert.equal(bytes(takes[1].form), bytes(form), id + ' recovered the original');
    }
    for (const [id, form] of sources) {
      for (const p of [a, b]) {
        await select(p, form.title);
        assert.equal(await p.evaluate(() => stage.song.id), id);
        assert.equal(await p.evaluate(() => JSON.stringify(stage.whole())), bytes(form));
        await press(p, 'change');
      }
      await press(b, 'b1.1');
      await b.evaluate(written => {
        window.seenEdit = false;
        addEventListener('storage', function saw(e) {
          if (e.key !== 'interval-stage' || !e.newValue?.includes(written)) return;
          window.seenEdit = true;
          removeEventListener('storage', saw);
        });
      }, bytes(first(form)));
      await press(a, 'q0.maj7');
      await b.waitForFunction(() => window.seenEdit);
      assert.equal(bytes(active(await read(), id).form), bytes(first(form)));
      // The shelf knows A's change. B's open editor and unrelated volume edit must leave it intact.
      await b.evaluate(() => stage.change({ volume: .32 }));
      assert.equal(bytes(active(await read(), id).form), bytes(first(form)));
      assert.equal(await b.evaluate(() => JSON.stringify(stage.whole())), bytes(form));
      await press(b, 'q5.maj7');
      check(await read(), id, form, false);
    }

    let restored;
    for (const p of [b, a]) {
      await press(p, 'settings');
      const [chooser] = await Promise.all([p.waitForEvent('filechooser'), press(p, 'restore')]);
      await chooser.setFiles({ name: download.suggestedFilename(), mimeType: 'application/json', buffer });
      await p.locator('#caption').filter({ hasText: 'Brought back' }).waitFor();
      const shelf = await read();
      for (const [id, form] of sources) check(shelf, id, form, true);
      const saved = bytes([shelf.mine, shelf.drafts, shelf.revisions]);
      if (restored) assert.equal(saved, restored, 'second restore leaves all chart records unchanged');
      restored = saved;
    }
    await Promise.all([a.close(), b.close()]);
    const closed = await read();
    assert.equal(bytes([closed.mine, closed.drafts, closed.revisions]), restored);
    assert.equal(closed.mine.length, 5);
    assert.deepEqual(Object.keys(closed.drafts), [draftId]);
    const expected = new Map(closed.mine.map(x => ['me:' + x.id, x.form]));
    expected.set(draftId, closed.drafts[draftId].form);
    assert.equal(expected.size, 6, 'six distinct IDs');
    const fresh = await open();
    await press(fresh, 'song');
    const rows = yours(fresh);
    assert.equal(await rows.count(), 6);
    for (let i = 0; i < 6; i++) {
      await rows.nth(i).click();
      const [id, data, events] = await fresh.evaluate(() => [stage.song.id, JSON.stringify(stage.whole()),
        stage.song.events.map(e => [e.section, e.bar, e.i, e.name])]);
      assert(expected.has(id), 'unopened shelf row ' + id);
      assert.equal(data, bytes(expected.get(id)), 'reopened ' + id);
      assert.deepEqual(events, chart(expected.get(id)));
      expected.delete(id);
    }
    assert.equal(expected.size, 0);
    const final = await read();
    assert.equal(bytes([final.mine, final.drafts, final.revisions]), restored);
    assert.deepEqual(errors, []);
    console.log('Two windows · saved copy and draft · two restores · all six versions reopened byte-for-byte');
  } finally { await context.close(); }
};
