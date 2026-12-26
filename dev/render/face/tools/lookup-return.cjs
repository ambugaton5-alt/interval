'use strict';
const assert = require('node:assert/strict');
require('./pc-browser.cjs')(async (p, ready) => {
  if (process.env.PLANT === 'chord') {
    await p.route('**/stage.js', async route => {
      const response = await route.fetch(), source = await response.text();
      const body = source.replace('s.pos !== pos && song?.events[pos]', 'false');
      assert.notEqual(body, source);
      await route.fulfill({ response, body });
    });
    await p.reload();
    await ready();
  }
  const esc = () => p.keyboard.press('Escape');
  const song = () => p.evaluate(() => {
    const { song, state, ui } = stage;
    return [song.id, ui.section, state.pos, state.tonic, state.scale, state.tempo, state.tab, state.show, state.box, ui.strip, song.only];
  });
  const silent = () => p.evaluate(() => !stage.going() && !stage.band.busy() && !stage.player.playing());
  const lookup = () => p.evaluate(() => {
    stage.open({ id: 'library' });
    stage.open({ id: 'reading', r: stage.library.readings.find(r => r.id === 'E07') });
  });
  await p.waitForFunction(() => stage.library && stage.glossary && stage.catalogue);
  await p.evaluate(() => {
    stage.go('play');
    stage.openSong(stage.list.find(s => s.id === 'v2:four-chords-g'));
    stage.ui.count = false;
    stage.change({ tempo: 74, box: 1 });
    stage.start(1);
  });
  await p.waitForFunction(() => stage.band.where()?.bar === 1 && stage.state.pos === 1);
  await p.keyboard.press('/');
  const input = p.locator('#panel input.find');
  await input.fill('Am7');
  await input.press('Enter');
  await p.waitForFunction(() => stage.ui.panel?.id === 'chord');
  await p.waitForFunction(() => stage.band.where()?.bar === 2 && stage.state.pos === 2);
  await esc();
  assert.equal(await input.inputValue(), 'Am7');
  await esc();
  const title = await p.evaluate(() => stage.scene.title);
  assert.match(title, /^G /, 'the borrowed chord left the neck behind the band');
  assert.deepEqual(await p.evaluate(() => [stage.state.deg, stage.state.pos, stage.state.box, stage.going()]), [0, 2, 1, 'song']);

  await p.evaluate(() => { stage.halt(); return stage.loopBars(1, 2); });
  await p.waitForFunction(() => stage.visit && stage.band.where()?.bar === 0);
  const loop = await song();
  assert.equal(loop[5], 74);
  for (const playing of [true, false]) {
    if (!playing) await p.evaluate(() => stage.halt());
    await lookup();
    await p.waitForFunction(() => stage.ex?.id === 'circle' && !stage.band.playing());
    await esc();
    if (playing) await p.waitForFunction(() => stage.band.where()?.bar === 0, null, { timeout: 5000 });
    await esc();
    assert.deepEqual(await song(), loop, 'lesson changed the original loop');
    assert.equal(await silent(), !playing, 'lesson changed the playing state');
  }

  // A second example inside a lesson must give the first loop back.
  await p.evaluate(() => stage.visitSong({ ...stage.list[0], id: 'les:temp' }, 'lesson example', false));
  await esc();
  assert.deepEqual(await song(), loop);
  assert.ok(await silent());
  await esc();
  assert.equal((await song())[0], 'v2:four-chords-g');

  await p.evaluate(() => { stage.holdOne(7); stage.ex.touch(4, 8); });
  const [left, right, y] = await p.evaluate(() => {
    const { pic } = stage.M.idea;
    const point = beat => {
      for (let x = pic.x; x < pic.x + pic.w; ++x) if (stage.ex.beatAt(x) >= beat) return x;
    };
    return [point(2.3), point(9.5), pic.y + pic.h / 2];
  });
  await p.mouse.move(left, y);
  await p.mouse.down();
  await p.mouse.move(right, y, { steps: 4 });
  await p.mouse.up();
  await p.evaluate(() => stage.ex.play());
  await p.waitForFunction(() => stage.ex.busy && stage.rhythm.at);
  for (const playing of [true, false]) {
    if (!playing) await p.evaluate(() => stage.halt());
    await p.keyboard.press('/');
    await input.waitFor();
    await esc();
    if (playing) await p.waitForFunction(() => stage.ex?.busy && stage.rhythm.at, null, { timeout: 5000 });
    assert.deepEqual(await p.evaluate(() => [stage.ex.id, stage.ex.win, stage.ex.busy, stage.scene.notes[0].s, stage.scene.notes[0].f]),
      ['line', { a: 2, z: 10 }, playing, 4, 8]);
  }
  console.log('PASS chord follow, lesson return, nested song loops, One Note beats and fret, playing and stopped');
});
