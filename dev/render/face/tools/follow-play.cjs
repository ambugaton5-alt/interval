'use strict';
// Start serve.mjs. Use the real player clock and collect what reaches both windows.
// Run without other browser walks so a slow frame cannot skip an entire chord.
const assert = require('node:assert/strict');
const { chromium } = require(process.env.PW || 'playwright');
const url = 'http://127.0.0.1:' + (process.env.PORT || 41760) + '/stage.html?flat&day';
const move = k => '#idea [data-move=' + k + ']';
const pressed = i => '#pic .hit[data-index="' + i + '"]';
const mark = () => stage.board.cur.scene.loose.find(n => n.solid)?.f;
async function returned(p, id) {
  await p.reload();
  await p.waitForFunction(id => window.stage?.ex?.id === id && stage.band.ready(), id);
  assert.equal(await p.evaluate(() => !!(stage.atlas.playing || stage.going() ||
    stage.player.playing() || stage.band.playing() || stage.band.busy())), false, id + ' resumed with sound');
}
async function trace(p, button, expected) {
  await p.evaluate(() => {
    window.line = [];
    function read() {
      const i = stage.board.cur.scene.loose.find(n => n.solid)?.f;
      const pitch = [...new Set(stage.scene.notes.map(n => n.midi))];
      if (stage.ex.busy && line.at(-1)?.[0] !== i) line.push([i, ...pitch]);
      window.follow = requestAnimationFrame(read);
    }
    read();
  });
  await p.click(button);
  await p.waitForFunction(() => line.length && !stage.ex.busy);
  const notes = await p.evaluate(() => { cancelAnimationFrame(follow); return line; });
  // The selection can remain through count-in, before the first attack.
  if (notes[0][0] !== expected[0][0]) notes.shift();
  assert.deepEqual(notes, expected);
}
(async () => {
  const browser = await chromium.launch({ args: ['--mute-audio'] });
  const errors = [];
  try {
    const p = await browser.newPage({ viewport: { width: 1720, height: 900 }, reducedMotion: 'reduce' });
    p.on('pageerror', e => errors.push(e.message));
    await p.goto(url);
    await p.waitForFunction(() => window.stage?.library && stage.words && stage.band.ready());
    const open = id => p.evaluate(id => stage.showIdea(id, { tonic: 'G' }), id);
    await open('modulation');
    await p.locator(pressed(0)).press('Enter');
    await p.waitForFunction(() => !stage.ex.busy);
    assert.equal(await p.evaluate(mark), 0);
    await p.click(move('hear'));
    await p.waitForFunction(() => stage.board.cur.scene.loose.some(n => n.solid && n.f === 5));
    await p.click(move('hear'));
    assert.equal(await p.evaluate(mark), 0, 'Stop lost the chosen G');
    await trace(p, move('hear'), [[2,59],[5,60],[8,59],[11,59],[15,61],[19,62],[23,61],[27,62]]);
    assert.equal(await p.evaluate(mark), 0, 'the last chord replaced the chosen G');
    await p.click(move('hear'));
    await p.waitForFunction(() => stage.board.cur.scene.loose.some(n => n.solid && n.f === 5));
    await returned(p, 'modulation');
    assert.equal(await p.evaluate(mark), 0, 'reload kept the passing C');
    console.log('Modulation in G, both resolutions, Stop, ending and reload during C');
    await open('counterpoint');
    await trace(p, '#idea [data-k=iPlaylow]', [[5,55],[6,57],[7,59],[8,57],[9,55]]);
    await returned(p, 'counterpoint');
    assert.equal(await p.getAttribute('#idea [data-k=iPlaylow]', 'aria-pressed'), 'true');
    assert.equal(await p.evaluate(mark), 5);
    await open('borrowed');
    await p.locator(pressed(1)).press('Enter');
    await returned(p, 'borrowed');
    assert.equal(await p.evaluate(mark), 1);
    await open('r:tempo');
    await p.click('#idea [data-k="isp+"]');
    await p.click(move('guess'));
    await returned(p, 'r:tempo');
    assert.equal(await p.innerText('#idea .speed_ .num'), '64');
    assert.match(await p.innerText('#idea .read.ask'), /64 beats per minute, how/);
    await p.click(move('show'));
    assert.match(await p.innerText('#idea .read.ask'), /about 0\.94 seconds/);
    assert.deepEqual(errors, []);
    console.log('Counterpoint low line, selected E and a 64 bpm question returned silently');
  } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exitCode = 1; });
