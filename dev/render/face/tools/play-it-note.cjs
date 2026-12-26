'use strict';
// Start serve.mjs first. Play it borrows the new band while a different song waits behind it.
const assert = require('node:assert/strict');
const { chromium } = require(process.env.PW || 'playwright');

async function check(p) {
  const errors = [], song = 'v2:four-chords-g', text = 'Bass is clear on the change.';
  p.on('pageerror', e => errors.push(e.message));
  p.setDefaultTimeout(120000);
  const dialog = p.locator('dialog#say-it');
  const button = k => p.locator('#idea [data-k="' + k + '"]');
  const key = k => p.keyboard.press(k);
  const shelf = () => p.evaluate(() => {
    // The waiting song's form is built lazily. Compare its contents from the start.
    const { mine, drafts, over, recent, rounds, revisions, favs } = {
      ...JSON.parse(localStorage.getItem('interval-stage')), ...JSON.parse(localStorage.getItem('interval-stage:place'))
    };
    return JSON.stringify({ mine, drafts, over, recent, rounds, revisions, favs, song:stage.song.id, form:stage.whole() });
  });
  // Inspect the live transport at N, independently of the note writer and the idle song's player.
  await p.addInitScript(() => {
    window.addEventListener('keydown', e => {
      if (e.key !== 'n' || window.mark || stage.ex?.id !== 'improvise') return;
      const band = stage.band.ours, raw = band.raw(), pos = raw.position(), { doc } = band.forms();
      const mark = window.mark = {
        seed:doc.seed, style:doc.style, key:doc.key, bass:Math.round(8 * 10 ** ((doc.fader.bass || 0) / 20)),
        tempo:pos.seg.bpm, bar:band.where().bar + 1, performanceBar:pos.bar, time:raw.ctx.currentTime,
        playing:band.playing(), stopped:false, waiting:stage.song.title
      };
      window.unwatch = band.on(() => { if (!band.playing()) mark.stopped = true; });
    }, true);
  });
  await p.goto('http://127.0.0.1:' + (process.env.PORT || 41760) + '/stage.html?flat&song=' + song);
  await p.waitForFunction(id => window.stage?.library && stage.glossary && stage.catalogue &&
    stage.band.ready() && stage.song?.id === id, song);
  await p.evaluate(() => stage.showIdea('ruler', { tonic:'D', scale:'dorian' }));
  const before = await shelf();
  for (const k of ['play-it', 'change-it', 'pace-it', 'go-it']) await button(k).click();
  await p.waitForFunction(() => {
    const w = stage.band.ours.where();
    return w?.bar === 2 && w.beat === 0 && !w.counting;
  });
  await key('n');
  await dialog.locator('input').waitFor();
  await p.keyboard.type(text);
  await p.waitForFunction(() => stage.band.ours.where()?.bar + 1 > window.mark.bar);
  await key('Enter');
  await dialog.waitFor({ state:'hidden' });
  const { mark, advanced, notes } = await p.evaluate(() => {
    window.unwatch();
    const b = stage.band.ours;
    return { mark:window.mark, advanced:b.playing() && b.raw().ctx.currentTime > window.mark.time,
      notes:Object.keys(localStorage).filter(k => k.startsWith('interval-note:')).map(k => JSON.parse(localStorage[k])) };
  });
  assert.ok(mark.playing && !mark.stopped && advanced, 'exercise stopped while noting the change');
  assert.ok([3, 4].includes(mark.bar));
  assert.deepEqual([mark.key, mark.style, mark.tempo, mark.seed], ['D dorian', 'funk', 84, 11]);
  assert.ok(await shelf() === before, 'taking a note changed the waiting song or saved music');
  assert.equal(notes.length, 1);
  const [n] = notes;
  assert.equal(n.text, text);
  assert.deepEqual([n.id, n.page, n.band, n.playing, n.bar, n.performanceBar],
    ['improvise', 'Play it', 'new', true, mark.bar, mark.performanceBar]);
  assert.deepEqual([n.tonic, n.scale, n.seed, n.tempo, n.style, n.levels.bass],
    ['D', 'dorian', mark.seed, mark.tempo, mark.style, mark.bass]);
  assert.ok(n.form === null && n.title && n.title !== mark.waiting, 'the waiting song replaced Play it');
  assert.deepEqual([n.practice.change, n.practice.faster, n.practice.doc.key, n.practice.doc.seed],
    [true, true, mark.key, mark.seed]);
  await button('back-it').click();
  assert.equal(await p.evaluate(() => stage.ex?.id), 'ruler');
  await key('n');
  await dialog.locator('[data-k=notes]').click();
  await dialog.getByText(text).click();
  await dialog.waitFor({ state:'hidden' });
  await p.waitForFunction(() => stage.ex?.id === 'improvise' && stage.ex.busy && stage.band.ours.playing() &&
    stage.band.ours.where()?.counting === false);
  const back = await p.evaluate(() => {
    const b = stage.band.ours, seg = b.raw().segs[0], doc = b.forms().doc;
    return [seg.bars.findIndex(bar => bar.at === seg.start), doc.key, doc.seed, doc.style, seg.bpm];
  });
  assert.deepEqual(back, [mark.performanceBar, mark.key, mark.seed, mark.style, mark.tempo]);
  await button('go-it').click();
  for (const k of ['change-it', 'pace-it']) assert.equal(await button(k).getAttribute('aria-pressed'), 'true');
  assert.ok(await shelf() === before, 'recalling Play it changed the waiting song or saved music');
  assert.deepEqual(errors, []);
  console.log('Play it resumed at bar', mark.bar, 'tempo', mark.tempo, 'seed', mark.seed, 'bass', mark.bass);
}

(async () => {
  const browser = await chromium.launch({executablePath:process.env.CHROME,
    args:['--disable-gpu', '--autoplay-policy=no-user-gesture-required', '--mute-audio']});
  try { await check(await browser.newPage({viewport:{width:3440,height:1440}, reducedMotion:'reduce'})); }
  finally { await browser.close(); }
})().catch(e => { console.error(e); process.exitCode = 1; });
