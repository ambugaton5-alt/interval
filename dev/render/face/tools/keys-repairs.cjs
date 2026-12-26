'use strict';
// Start serve.mjs on PORT, then run node tools/keys-repairs.cjs. The tests use fresh, audible-app profiles with Chromium's output muted.
const { chromium } = require(process.env.PW || 'playwright');
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const url = 'http://127.0.0.1:' + (process.env.PORT || 41760) + '/stage.html?flat&day';
let browser;
before(async () => { browser = await chromium.launch({ args: ['--mute-audio'] }); });
after(async () => { await browser?.close(); });

async function fresh(t) {
  const p = await browser.newPage({ viewport: { width: 1720, height: 900 }, reducedMotion: 'reduce' });
  const errors = [];
  p.on('pageerror', e => errors.push(e.message));
  t.after(async () => { await p.close(); assert.deepEqual(errors, []); });
  await p.goto(url);
  await p.waitForFunction(() => window.stage?.catalogue && stage.band.ready() && stage.library);
  await press(p, 'play');
  return p;
}
async function press(p, ...keys) {
  for (const key of keys) await p.locator('[data-k="' + key + '"]:visible').first().click();
}
const shot = async (p, name) => {
  if (!process.env.SHOTS) return;
  await p.screenshot({ path: process.env.SHOTS + '/' + name + '.jpg', quality: 86 });
};
const current = p => p.evaluate(() => {
  const { song, state, band } = stage;
  return { id: song.id, tonic: state.tonic, scale: state.scale, key: song.key,
    chords: song.events.map(e => e.name).join(' '), playing: !!(stage.going() || band.playing()) };
});
async function reopen(p, id) {
  await p.reload();
  await p.waitForFunction(id => window.stage?.band.ready() && stage.song?.id === id, id);
  return current(p);
}
async function loop(p, name, id) {
  await press(p, 'song', 'tprogressions');
  const row = p.locator('button.loop').filter({ has: p.getByText(name, { exact: true }) });
  const preview = (await row.locator('.names').textContent()).replace(/\s+/g, ' ').trim();
  if (id === 'axis') await shot(p, 'progression-preview');
  await row.click();
  await p.waitForFunction(id => stage.song.id === 'pr:' + id, id);
  await press(p, 'close');
  return preview;
}
async function submit(p, name) {
  await p.getByPlaceholder('Its name').fill(name);
  await press(p, 'begin');
  await p.waitForFunction(title => stage.song.title === title && stage.song.id.startsWith('me:'), name);
  return current(p);
}

test('K1 · Selecting a row keeps the temporary key on the neck', async t => {
  const p = await fresh(t);
  await press(p, 'key', 'oD', 'done');
  assert.equal((await current(p)).key.tonic, 'G');
  const preview = await loop(p, 'Four-chord pop loop', 'axis');
  assert.equal(preview, 'D A Bm G');
  await shot(p, 'progression-open');
  assert.equal((await current(p)).chords, preview);
  await press(p, 'key', 'oBb', 'done');
  const modal = await loop(p, 'Dorian vamp', 'dorianvamp');
  const vamp = await current(p);
  assert.equal(vamp.tonic, 'Bb');
  assert.equal(vamp.scale, 'dorian');
  assert.equal(vamp.chords, modal + ' ' + modal);  // The two-bar vamp fills four bars.
  assert.deepEqual(await reopen(p, vamp.id), vamp);
});

test('K2 · A progression opened after moving the whole song retains its key on reload', async t => {
  const p = await fresh(t);
  await press(p, 'key', 'oD', 'move');
  const preview = await loop(p, 'Epic minor loop', 'epic');
  const opened = await current(p);
  assert.equal(opened.tonic, 'D');
  assert.equal(opened.scale, 'minor');
  assert.equal(opened.playing, false);
  assert.equal(opened.chords, preview);
  await shot(p, 'progression-minor');
  const again = await reopen(p, opened.id);
  await shot(p, 'progression-reload');
  assert.deepEqual(again, opened);
});

test('K3 · Keep the selected neck scale through writing and reload', async t => {
  const p = await fresh(t);
  const modes = ['major', 'minor', 'dorian', 'phrygian', 'lydian', 'mixolydian', 'locrian',
    'harmonicMinor', 'melodicMinor', 'phrygianDominant', 'harmonicMajor', 'majorPentatonic', 'minorPentatonic', 'blues'];
  const lost = [];
  for (const mode of modes) {
    await press(p, 'key', 'oD', 'o' + mode, 'done', 'song', 'tnew');
    await p.getByLabel('Chords', { exact: true }).last().fill('Dm7 G7 Dm7');
    const song = await submit(p, 'Writing in D ' + mode);
    if (song.tonic !== 'D' || song.scale !== mode || song.key.scale !== mode) lost.push([mode, song.key.scale, song.scale]);
    if (mode === 'blues') {
      await shot(p, 'written-blues');
      assert.deepEqual(await reopen(p, song.id), song);
      await press(p, 'change', 'split', 'change');
      assert.equal((await current(p)).key.scale, song.key.scale);
    }
  }
  assert.deepEqual(lost, []);
});

test('W1 · Start from retains the time, style, slash bass and split bar', async t => {
  const p = await fresh(t);
  const variants = { '3/4': 'ballad', '6/8': 'ballad', '4/4': 'pop', '12/8': 'gospel', '5/8': 'math58', '7/8': 'prog' };
  const read = () => p.evaluate(() => {
    const { meter, style, sections } = stage.whole();
    return { meter, style, sections: sections.map(s => [s.name, s.bars, s.chords]), beats: stage.song.events.map(e => e.beats) };
  });
  const time = p.getByLabel('Time', { exact: true });
  const lost = [];
  for (const [meter, style] of Object.entries(variants)) {
    await press(p, 'song', 'tnew');
    await p.getByLabel('Chords', { exact: true }).last().fill('Call: G D/F#\nReply: Em,C');
    await p.getByLabel('Style', { exact: true }).selectOption(style);
    await time.selectOption(meter);
    const source = await submit(p, 'Call ' + meter);
    assert.equal(source.chords, 'G D/F♯ Em C');
    const expected = await read();
    assert.equal(expected.meter, meter);
    assert.equal(expected.style, style);
    await press(p, 'song', 'tnew', 'fromopen');
    const seen = await time.inputValue();
    if (meter === '3/4') await shot(p, 'start-from');
    const copy = await submit(p, 'Reply ' + meter);
    if (seen !== meter || (await read()).meter !== meter) { lost.push([meter, seen, (await read()).meter]); continue; }
    assert.deepEqual(await read(), expected);
    assert.deepEqual(await reopen(p, copy.id), copy);
    assert.deepEqual(await read(), expected);
    await press(p, 'song', 'tnew', 'fromopen');
    assert.equal(await time.inputValue(), meter);
    await press(p, 'close');
  }
  assert.deepEqual(lost, []);
});
