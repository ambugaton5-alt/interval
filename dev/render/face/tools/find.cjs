'use strict';
// Start serve.mjs first. Use a fresh page for each search engine. Only find.js differs.
const { chromium } = require(process.env.PLAYWRIGHT || 'playwright');
const { execFileSync } = require('node:child_process');
const assert = require('node:assert/strict');
const base = execFileSync('git', ['show', '85aa612:dev/render/face/find.js'], { cwd: __dirname, encoding: 'utf8' });
const url = 'http://127.0.0.1:' + (process.env.PORT || 41760) + '/stage.html?flat&mute';
const errors = [];
async function load(browser, before) {
  const page = await browser.newPage({ viewport: { width: 1720, height: 900 } });
  page.on('pageerror', e => errors.push(e.message));
  if (before) await page.route('**/face/find.js', route => route.fulfill({ contentType: 'text/javascript', body: base }));
  await page.goto(url + '&day');
  await page.waitForFunction(() => window.stage?.band.ready() && stage.library && stage.catalogue && stage.glossary);
  return page;
}
const first = (page, queries) => page.evaluate(qs => qs.map(q => {
  const hit = stage.search(q)[0];
  return hit ? [hit.name, hit.kind] : null;
}), queries);
async function check(browser) {
  const old = await load(browser, true), page = await load(browser, false);
  const picture = ['Two stay and one moves', 'Picture'], why = ['Chord progressions and harmonic function', 'Lesson'];
  const moves = ['C to Am', 'C → Am', 'c→am', 'C -> Am', ' C   to   Am? '];
  const back = ['Am to C', 'Am→C'];
  const pull = ['why does V pull home', 'Why V pulls home?', 'why V resolves', 'Why does V7 resolve to I?'];
  const queries = [...moves, ...back, ...pull];
  assert.deepEqual(await first(old, [moves[0], moves[1], pull[0]]),
    [['Circle of Fifths', 'Tool'], null, ['Circle of fifths', 'Look-up']], 'check the baseline really loaded');
  const hits = await first(page, queries);
  const wanted = [...moves.map(() => picture), ...back.map(() => ['Play C and G', 'Lesson']), ...pull.map(() => why)];
  for (const q of [moves[0], moves[1], back[0], pull[0]])
    console.log(q, '→', hits[queries.indexOf(q)]?.join(' / ') || 'nothing');
  assert.deepEqual(hits, wanted);

  // The old engine still decides these. Include near misses and queries tied to existing checks.
  const kept = await old.evaluate(async () => {
    const { ALIAS } = await import('./find.js'), { ALL } = await import('./ideas.js');
    return [...new Set([
      'C becomes Am', 'two stay', 'Am I in C?', 'C to A', 'C to Am7', 'C/G to Am', 'C → Am → F',
      'why does IV pull home', 'why does V pull home in jazz', 'dominant', 'V7', 'V7 to I', 'ii V I', '2 5 1',
      'D Dorian funk', 'E Phrygian dominant metal', 'blues in e', 'f# lydian', 'F#m7b5', 'F♯m7♭5', 'D/F#',
      'djent', 'one flat finger', 'campanella', 'doo-wop', 'Fmaj7', 'tuner', 'dorian', 'chords in Bb', 'metrenome',
      'change chords faster', 'sad', 'read tab', 'barre chords', 'solo', 'first chords', 'seventh chords',
      'strumming', 'fretboard', 'routine', ...Object.keys(ALIAS), ...ALL.map(i => i.name),
      ...stage.menu.ITEMS.map(i => i.name), ...stage.library.readings.map(r => r.title),
      ...Object.values(stage.glossary.t).map(w => w.n), ...stage.list.map(s => s.title),
      ...stage.catalogue.progressions.flatMap(p => [p.name, p.roman]),
      ...'C Db D Eb E F F# G Ab A Bb B'.split(' ').flatMap(root => ['', 'm', '7', 'm7', 'maj7', 'm7b5'].map(q => root + q))
    ].filter(Boolean))];
  });
  const before = await first(old, kept), after = await first(page, kept);
  for (const [i, q] of kept.entries()) assert.deepEqual(after[i], before[i], q);
  console.log(queries.length, 'queries answered,', kept.length, 'first results unchanged from 85aa612');

  if (process.env.SHOTS) {
    for (const [p, tag] of [[old, 'before'], [page, 'after']]) {
      await p.keyboard.press('/');
      for (const [q, name] of [['C to Am', 'move'], ['why does V pull home', 'home']]) {
        await p.locator('#panel .find').fill(q);
        await p.evaluate(() => document.fonts.ready);
        await p.locator('#panel').screenshot({ path: process.env.SHOTS + '/' + name + '-' + tag + '.png', animations: 'disabled' });
      }
      await p.keyboard.press('Escape');
    }
  }
  // Follow the real Enter path, including the text loaded after the panel opens.
  for (const [q, id, text] of [['C → Am', 'moves'], ['Am to C', 'B05C', 'Am to C · one finger moves'],
    ['why does V pull home', 'E08', 'B rises to C and F falls to E']]) {
    await page.keyboard.press('/');
    await page.locator('#panel .find').fill(q);
    assert.equal(await page.locator('#panel .first > span:first-child').innerText(), wanted[queries.indexOf(q)][0]);
    await page.keyboard.press('Enter');
    if (text) await page.locator('#panel article').getByText(text, { exact: false }).first().waitFor();
    assert.equal(await page.evaluate(() => stage.ex?.id || stage.ui.panel?.r?.id), id);
    if (id === 'moves') console.log('Picture heading from Find:', await page.locator('#idea h1').innerText());
    await page.keyboard.press('Escape');
  }
  console.log('Enter opened moves, B05C and E08. Both explanations present.');
  // Separately verify the two calls for the Stage handoff without changing Stage.
  await page.evaluate(() => stage.showIdea('moves', { tonic: 'C' }));
  assert.equal(await page.locator('#idea h1').innerText(), 'C to Am');
  await page.keyboard.press('Escape');
  await page.evaluate(() => stage.open({ id: 'reading', r: stage.library.readings.find(x => x.id === 'E08'), at: 'tonic-predominant-dominant' }));
  await page.locator('#s-tonic-predominant-dominant').waitFor();
  assert.ok(await page.locator('#panel .body').evaluate(el => el.scrollTop > 0));
  assert.deepEqual(errors, []);
  console.log('Direct calls opened C to Am and scrolled E08 to its section. No page errors.');
}
(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM, args: ['--mute-audio'] });
  try { await check(browser); } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
