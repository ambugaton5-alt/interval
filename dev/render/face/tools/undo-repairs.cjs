'use strict';
// Start serve.mjs first. PORT=41760 PW=path/to/playwright node tools/undo-repairs.cjs
// Optional SHOTS directory captures the two edit targets and desktop controls.
const { chromium } = require(process.env.PW || 'playwright'), assert = require('node:assert/strict'), path = require('node:path');
const url = 'http://127.0.0.1:' + (process.env.PORT || 41760) + '/stage.html?flat&day';
const errors = [];
async function trial(b, name, action, width = 1720) {
  if (process.env.CASE && !new RegExp(process.env.CASE).test(name)) return;
  const p = await b.newPage({ viewport: { width, height: width === 3440 ? 1360 : 900 }, reducedMotion: 'reduce' });
  p.setDefaultTimeout(8000);
  p.on('pageerror', e => errors.push(name + ' · ' + e.message));
  const key = k => p.locator('[data-k="' + k + '"]:visible').first();
  const pick = async (...keys) => { for (const k of keys) await key(k).click(); };
  const ready = () => p.waitForFunction(() => window.stage?.library && stage.song && stage.band.ready(), null, { timeout: 40000 });
  const write = async (title, chords) => {
    await pick('song', 'tnew');
    await p.getByPlaceholder('Its name').fill(title);
    await p.getByLabel('Chords', { exact: true }).last().fill(chords);
    await pick('begin');
    await p.waitForFunction(t => stage.song.title === t, title);
  };
  const state = () => p.evaluate(() => ({
    title: stage.song.title, chart: stage.song.sections.map(s => [s.name, ...s.bars.map(bar => bar.map(c => c.name).join(','))]),
    tempo: stage.state.tempo, neck: stage.scene.title, at: stage.state.pos, selected: stage.ui.edit, section: stage.ui.section
  }));
  const snap = async id => { if (process.env.SHOTS) await p.screenshot({ path: path.join(process.env.SHOTS, id + '-' + width + '.jpg'), quality: 88 }); };
  try {
    await p.goto(url); await ready(); await pick('play');
    await action({ p, key, pick, write, state, ready, snap });
    console.log('OK', name);
  } catch (e) { errors.push(name + ' · ' + e.message); }
  finally { await p.close(); }
}
(async () => {
  const b = await chromium.launch({ args: ['--mute-audio', '--autoplay-policy=no-user-gesture-required'] });
  try {
    const chart = 'Head: G C D\nTail: Am Bm Em';
    await trial(b, 'Nine edits, Undo, Redo and selection', async ({ p, write, pick, state }) => {
      await write('Two parts', chart); await pick('change');
      const original = await state(), misplaced = [];
      for (const k of ['q5.maj', 'split', 'addbar', 'nobar', 'newsec', 'again', 'later', 'nosec', 'namesec']) {
        await pick('sec0', 'b0.0', k);
        if (k === 'namesec') {
          const i = p.getByLabel('Name of this section'); await i.fill('Verse'); await i.press('Enter');
        }
        const changed = await state();
        assert.notDeepEqual(changed.chart, original.chart, k);
        await p.keyboard.press('Control+z'); const undo = await state();
        assert.deepEqual(undo.chart, original.chart, k);
        if (undo.selected !== 0 || undo.section !== 0) misplaced.push(k);
        await p.keyboard.press('Control+y'); assert.deepEqual(await state(), changed, k + ' redo');
        await p.keyboard.press('Control+z'); assert.deepEqual(await state(), undo, k + ' undo twice');
      }
      assert.deepEqual(misplaced, []);
    });
    await trial(b, 'The next edit lands where shown and survives reload', async ({ p, write, pick, state, ready, snap }) => {
      await write('Where to edit', chart); await pick('change', 'again');
      await p.keyboard.press('Control+z'); await snap('after-undo');
      await pick('q5.maj'); await snap('after-next-chord');
      await p.reload(); await ready(); await p.waitForFunction(() => stage.song.title === 'Where to edit');
      assert.deepEqual((await state()).chart, [['Head', 'C', 'C', 'D'], ['Tail', 'Am', 'Bm', 'Em']]);
    });
    await trial(b, 'A new song starts with independent history', async ({ p, write, pick, state }) => {
      await write('Alpha', chart); await pick('fast', 'fast', 'change', 'q2.min', 'change');
      await write('Beta', 'Am Bm Em');
      const before = await state();
      for (const k of ['Control+z', 'Control+z', 'Control+y']) { await p.keyboard.press(k); assert.deepEqual(await state(), before); }
    });
    for (const section of [true, false]) await trial(b, 'Escape cancels and Enter saves the ' + (section ? 'section' : 'song') + ' name', async ({ p, write, pick, state, ready }) => {
      await write('Keep', chart); await pick(...(section ? ['change'] : ['song', 'tsongs']));
      const name = async () => section ? (await state()).chart[0][0] : (await state()).title;
      for (const [save, text] of [[false, 'Unwanted'], [true, 'Saved']]) {
        await pick(section ? 'namesec' : 'rename');
        const i = p.locator('input.name_'); await i.fill(text); await i.press(save ? 'Enter' : 'Escape');
        assert.equal(await name(), save ? text : section ? 'Head' : 'Keep');
      }
      await p.reload(); await ready(); await p.waitForFunction(() => stage.song.id.startsWith('me:'));
      assert.equal(await name(), 'Saved');
    });
    await trial(b, 'Renaming is a separate step from replacing a chord', async ({ p, key, pick, write, state }) => {
      await write('Original', chart);
      await pick('change', 'q5.maj', 'change', 'song', 'tsongs', 'rename');
      const i = p.locator('input.name_');
      await i.fill('New title'); await i.press('Enter'); await pick('close');
      for (const [k, title] of [['Control+z', 'Original'], ['Control+y', 'New title']]) {
        await p.keyboard.press(k);
        assert.equal((await state()).chart[0][1], 'C');
        assert.equal(await key('song').innerText(), title);
        assert.equal(await p.evaluate(() => JSON.parse(localStorage['interval-stage']).mine[0].form.title), title);
      }
    });
    await trial(b, 'Reset during a lesson preserves the original draft', async ({ p, pick, state }) => {
      await pick('change', 'q5.maj', 'change');
      const read = () => p.evaluate(() => JSON.parse(localStorage['interval-stage']).drafts[stage.song.id]?.form);
      const original = await read();
      assert.ok(original);
      await p.evaluate(() => stage.visitSong(stage.song.raw, 'Test lesson', false));
      await pick('change', 'q2.min', 'aswritten');
      assert.deepEqual(await read(), original);
      await p.evaluate(() => stage.leave());
      assert.equal((await state()).chart[0][1], 'C');
      await p.keyboard.press('Control+z');
      assert.equal((await state()).chart[0][1], 'Em');
    });
    for (const width of [1720, 3440]) await trial(b, 'One step and whole-song reset at ' + width, async ({ p, key, pick, state, snap }) => {
      const before = await state();
      await pick('change', 'q5.maj', 'b1.0', 'q2.min');
      const both = await state(); await snap('two-edits');
      assert.equal(await key('undo').count(), 1);
      await pick('undo'); await snap('one-left');
      assert.deepEqual((await state()).chart[0].slice(1, 3), ['C', 'C']);
      await p.keyboard.press('Control+Shift+z'); assert.deepEqual((await state()).chart, both.chart);
      const drafted = () => p.evaluate(() => !!JSON.parse(localStorage['interval-stage']).drafts?.[stage.song.id]);
      await pick('aswritten'); assert.deepEqual((await state()).chart, before.chart);
      assert.equal(await drafted(), false);
      await p.keyboard.press('Control+z'); assert.deepEqual((await state()).chart, both.chart);
      assert.equal(await drafted(), true);
      await p.keyboard.press('Control+y'); assert.deepEqual((await state()).chart, before.chart);
      assert.equal(await drafted(), false);
    }, width);
    await trial(b, 'The loop follows the selected section, then releases', async ({ p, write, pick, state }) => {
      await write('Loop', 'Head: G C\nTail: D');
      await p.evaluate(() => stage.change({ tempo: 220 }));
      await pick('sec1', 'loop');
      assert.equal((await state()).at, 2);
      const play = p.locator('[data-k=play]').last(); await play.click();
      const section = s => p.waitForFunction(i => stage.band.playing() && stage.band.where()?.section === i, s, { timeout: 30000 });
      await section(1);
      const heard = await p.evaluate(async () => {
        const seen = new Set();
        for (let i = 0; i < 32; i++) {
          const at = stage.band.where(); if (at && !at.counting) seen.add(at.section);
          await new Promise(r => setTimeout(r, 50));
        }
        return [...seen];
      });
      assert.deepEqual(heard, [1]);
      await pick('sec0'); await section(0);
      await pick('loop'); await section(1);
      assert.equal(await p.evaluate(() => stage.song.only), false); await play.click();
    });
  } finally { await b.close(); }
  for (const e of errors) console.error(e);
  if (errors.length) process.exitCode = 1;
})().catch(e => { console.error(e); process.exitCode = 1; });
