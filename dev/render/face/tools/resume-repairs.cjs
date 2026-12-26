'use strict';
// Start serve.mjs on PORT. Reload with the ordinary storage path and browser output muted.
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { chromium } = require(process.env.PW || 'playwright');
const url = 'http://127.0.0.1:' + (process.env.PORT || 41760) + '/stage.html?flat&day';
let browser;
before(async () => { browser = await chromium.launch({ args: ['--mute-audio'] }); });
after(async () => { await browser?.close(); });
const ready = p => p.waitForFunction(() => window.stage?.library && stage.glossary && stage.catalogue && stage.band.ready());
async function open(t, width = 1720, record) {
  const p = await browser.newPage({ viewport: { width, height: width === 1720 ? 900 : 1360 }, reducedMotion: 'reduce' });
  const errors = [];
  p.on('pageerror', error => errors.push(error.message));
  t.after(async () => { await p.close(); assert.deepEqual(errors, []); });
  if (record) await p.addInitScript(v => localStorage.setItem('interval-resume', v), record);
  await p.goto(url);
  await ready(p);
  return p;
}
async function press(p, ...keys) {
  for (const k of keys) await p.locator('[data-k="' + k + '"]:visible').first().click();
}
async function snapshot(p) {
  return p.evaluate(() => ({
    id: stage.ex.id, key: [stage.state.tonic, stage.state.scale],
    selected: [...document.querySelectorAll('#idea [aria-pressed=true]')].map(b => b.dataset.k),
    text: document.querySelector('#idea .ask')?.textContent,
    notes: stage.scene.notes.map(n => [n.name, n.s, n.f, n.midi, n.role])
  }));
}
async function quiet(p) {
  assert.equal(await p.evaluate(() => !!(stage.going() || stage.ex?.busy || stage.atlas.playing || stage.band.playing() || stage.player.playing())), false);
}
async function restored(p, id) {
  await p.waitForFunction(id => window.stage?.ex?.id === id, id);
  await quiet(p);
  return snapshot(p);
}
async function shot(p, name) {
  if (process.env.SHOTS) await p.screenshot({ path: process.env.SHOTS + '/' + name + '.jpg', quality: 86 });
}
for (const [id, ...keys] of [
  ['distance', 'iSoundtrue'], ['harmony', 'iComparetrue'], ['build', 'iString5'],
  ['line', 'iHearfalse'], ['chord', 'iAdd3', 'iAdd7']
]) test('B2 · Reload ' + id, async t => {
  const p = await open(t);
  await press(p, 'see' + id);
  const original = await snapshot(p);
  await press(p, ...keys);
  if (id === 'harmony') await p.waitForFunction(() => !stage.ex.busy);
  const chosen = await snapshot(p);
  assert.notDeepEqual(chosen, original);
  await shot(p, id + '-chosen');
  await p.reload();
  const back = await restored(p, id);
  await shot(p, id + '-back');
  assert.deepEqual(back.selected, chosen.selected);
  assert.equal(back.text, chosen.text);
  if (id !== 'line' && id !== 'harmony') assert.deepEqual(back.notes, chosen.notes);
  if (id === 'harmony') assert.ok(back.notes.some(n => n[0] === 'G♯'));
});

test('B3 · A saved note distinguishes VI and vi', async t => {
  const p = await open(t, 3440);
  await press(p, 'seeharmony');
  for (const [major, name] of [[true, 'Raised third'], [false, 'Minor sixth chord']]) {
    await press(p, 'iCompare' + major);
    await p.keyboard.press('n');
    const input = p.getByPlaceholder('Write a note');
    await input.fill(name);
    await input.press('Enter');
  }
  for (const [major, name] of [[true, 'Raised third'], [false, 'Minor sixth chord']]) {
    await press(p, 'return-song');
    await p.keyboard.press('n');
    await press(p, 'notes');
    await p.getByText(name, { exact: false }).first().click();
    const back = await restored(p, 'harmony');
    await shot(p, major ? 'saved-VI' : 'saved-vi');
    assert.ok(back.selected.includes('iCompare' + major), name);
    assert.ok(back.notes.some(n => n[0] === (major ? 'G♯' : 'G')), name);
    assert.match(back.text, major ? /major chord/ : /minor/);
  }
});

test('B2 · Invalid selections keep their original bytes', async t => {
  const raw = JSON.stringify({ v: 1, page: { v: 1, id: 'harmony', top: 0, tonic: 'C', scale: 'major', compare: 'true' } });
  const p = await open(t, 1720, raw);
  const failures = await p.evaluate(async () => {
    const { restoreView } = await import('/dev/render/face/atlas/view.js');
    const decode = v => restoreView(v, { atlas: stage.shelves(), clean: stage.model.clean });
    const valid = { v: 1, tonic: 'C', scale: 'major', top: 0 };
    const side = { root: 0, notes: [48, 52, 55], roll: false, style: 'any', caption: 'Before' };
    const comparison = { sides: [side, side], drive: false, selected: false, focus: 1, caption: 'Add a note' };
    const cases = [
      ['harmony', { compare: 1 }], ['distance', { together: [] }], ['line', { backing: 1 }], ['build', { string: 0 }],
      ['chord', { comparison: null }], ['chord', { comparison: { ...comparison, focus: 8 } }],
      ['chord', { comparison: { ...comparison, sides: [side, { ...side, notes: [48, 147] }] } }],
      ['chord', { comparison: { ...comparison, sides: [side, { ...side, extra: 1 }] } }]
    ];
    return cases.filter(([id, fields]) => !decode({ ...valid, id }) || decode({ ...valid, id, ...fields }));
  });
  assert.deepEqual(failures, []);
  await press(p, 'seebuild', 'iString5');
  assert.equal(await p.evaluate(() => localStorage['interval-resume']), raw);
});
