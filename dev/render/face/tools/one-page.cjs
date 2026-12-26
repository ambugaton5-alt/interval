'use strict';
// Start serve.mjs first. The data checks live in atlas/. Here the route has
// to work from the button on the paper, with the neck and the song intact.
const assert = require('node:assert/strict');
const { chromium } = require(process.env.PW || process.env.PLAYWRIGHT || 'playwright');
const url = 'http://127.0.0.1:' + (process.env.PORT || 41760) + '/stage.html?flat&mute';
const read = id => '#idea .atlas-read button[data-read="' + id + '"]';
const back = '#idea [data-k=atlas-back]';
const next = '#idea .atlas-next button[data-page]';
const leaf = '#idea .leaf';
const identity = p => p.evaluate(() => [stage.ex?.id, stage.state.tonic, stage.state.scale,
  stage.song?.id, stage.ui.panel?.id ?? null, stage.ex?.view]);
const layout = p => p.evaluate(() => ['win1', 'win2'].map(id => {
  const r = document.getElementById(id).getBoundingClientRect();
  return [r.left, r.top, r.width, r.height];
}));
const neck = p => p.evaluate(() => stage.scene.notes.map(n => [n.s, n.f, n.midi, n.role]));
const top = p => p.locator(leaf).evaluate(el => el.scrollTop);

async function circle(p) {
  await p.evaluate(() => stage.showIdea('circle', { tonic: 'D', scale: 'dorian', view: 'notes' }));
  const [, , , song] = await identity(p);
  assert.ok(song);
  assert.deepEqual(await identity(p), ['circle', 'D', 'dorian', song, null, 'notes']);
  const windows = await layout(p);
  assert.ok(windows.every(([x, y, w, h]) => x >= 0 && y >= 0 && w > 0 && h > 0));
  assert.ok(await p.locator('#pic .hit').count(), 'the Circle has no pressable seats');
  assert.match(await p.locator('#idea .atlas > .read').innerText(), /twelve keys/i);
  const notes = await neck(p);
  assert.deepEqual([...new Set(notes.map(n => n[2] % 12))].sort((a, b) => a - b), [0, 2, 4, 5, 7, 9, 11]);
}

async function openReading(p) {
  await p.click(read('E07'));
  assert.equal(await p.locator('#idea h1').innerText(), 'Circle of fifths', 'wrong lesson');
  await p.locator('#idea article #s-reading-the-map').waitFor();
}

async function reading(p) {
  const start = await identity(p), windows = await layout(p), notes = await neck(p);
  await p.locator(read('E07')).scrollIntoViewIfNeeded();
  const at = await top(p);
  await openReading(p);
  assert.deepEqual(await identity(p), start);
  assert.deepEqual(await layout(p), windows);
  assert.deepEqual(await neck(p), notes);
  assert.ok(await p.locator('#pic .hit').count());
  await p.click(back);
  assert.equal(await p.locator('#idea article').count(), 0);
  assert.equal(await top(p), at, 'Back lost the Read button');

  // This reading, unlike E07, has a playable figure on the guitar.
  await p.click(read('LX-FIFTHS'));
  const fig = p.locator('#idea article [data-kind=neck] button[data-g]').first();
  await fig.scrollIntoViewIfNeeded();
  const position = await top(p);
  await fig.click();
  await p.locator('#idea [data-k=atlas-give]').waitFor();
  assert.notDeepEqual(await neck(p), notes, 'the figure did not borrow the neck');
  assert.ok(await p.locator('#idea article').isVisible());
  await p.click('#idea [data-k=atlas-give]');
  assert.deepEqual(await identity(p), start);
  assert.deepEqual(await layout(p), windows);
  assert.deepEqual(await neck(p), notes, 'the figure left its marks on the neck');
  assert.ok(await fig.isVisible());
  assert.equal(await top(p), position, 'lost the figure in the lesson');
  await p.click(back);
  assert.deepEqual(await identity(p), start);
}

async function follow(p) {
  const to = await p.locator(next).evaluateAll(buttons => buttons.map(b => {
    const id = b.dataset.page, item = stage.shelves().rows.find(r => r.id === id);
    return { id, target: item.picture?.id ?? item.id, reason: b.querySelector('span.q')?.innerText };
  }));
  assert.ok(to.length && to.length <= 3, 'wrong number of suggestions');
  assert.equal(new Set(to.map(x => x.id)).size, to.length);
  assert.ok(to[0].reason?.trim(), 'the leading suggestion needs a reason');
  const from = await identity(p);
  const target = to.find(x => x.target !== from[0]) || to[0];
  await p.locator(next).nth(to.indexOf(target)).click();
  const after = await identity(p);
  assert.equal(after[0], target.target, 'wrong next page');
  assert.equal(after[1], from[1], 'following the link moved the key');
  assert.equal(after[3], from[3], 'following the link changed the song');
  assert.equal(after[4], null, 'an idea opened in a panel');
}

async function walk(p) {
  const a = await identity(p);
  await follow(p);
  const b = await identity(p);
  await follow(p);
  await p.click(back);
  assert.deepEqual(await identity(p), b, 'Back skipped a step');
  await p.click(back);
  assert.deepEqual(await identity(p), a, 'Back lost the starting view');
  await p.keyboard.press('Escape');
}

async function pinWord(p) {
  const pin = p.locator('#idea [data-k=pin]');
  await pin.click();
  assert.equal(await pin.getAttribute('aria-pressed'), 'true');
  await pin.click();
  assert.equal(await pin.getAttribute('aria-pressed'), 'false');
}

async function bare(p, term, definition) {
  await p.evaluate(w => stage.goTo('#/library/terms/' + w), term);
  assert.equal((await identity(p))[0], 'word:' + term);
  assert.match(await p.locator('#idea .atlas > .read').innerText(), definition);
  await pinWord(p);
  assert.ok(await p.locator('#win2').isVisible());
  for (const id of ['#win1', '#pic']) assert.ok(await p.locator(id).isHidden(), 'empty picture ' + id);
  await p.keyboard.press('Escape');
}

async function words(p) {
  await p.evaluate(() => stage.open({ id: 'word', w: 'dorian' }));
  assert.equal((await identity(p))[0], 'ruler');
  assert.match(await p.locator('#idea .atlas > .read').innerText(), /raised 6th/i);
  await p.keyboard.press('Escape');
  for (const [name, term] of [['hertz','frequency'], ['A440','frequency'], ['octaves','octave']]) {
    await p.evaluate(name => stage.goTo('#/terms/' + name), name);
    assert.equal(await p.evaluate(() => stage.ex.o.term), term, 'alternate word address');
    await p.keyboard.press('Escape');
  }
  await p.evaluate(() => stage.goTo('#/library/terms/frequency'));
  assert.equal((await identity(p))[0], 'pitch');
  assert.equal(await p.evaluate(() => stage.ex.o.term), 'frequency');
  for (const id of ['#win1', '#win2', '#pic']) assert.ok(await p.locator(id).isVisible(), id);
  const definition = p.locator('#idea .atlas > .read');
  assert.ok(await definition.isHidden());
  await p.click('#idea [data-move=show]');
  assert.ok(await definition.isVisible());
  assert.match(await definition.innerText(), /440 Hz/);
  await pinWord(p);
  await p.keyboard.press('Escape');
  await bare(p, 'blue-note', /note bent/);

  await p.evaluate(() => stage.showIdea('modulation', { tonic: 'D' }));
  assert.ok((await neck(p)).length, 'Modulation needs a note to start on');
  await p.locator('#idea [data-move=guess]').click();
  assert.deepEqual(await neck(p), [], 'the guess gives away the pitch');
  await p.locator('#idea').getByRole('button', { name: 'Show me', exact: true }).click();
  await p.locator('#idea').getByRole('button', { name: 'Tonicisation', exact: true }).first().click();
  assert.deepEqual((await identity(p)).slice(0, 2), ['secondary', 'D']);
  assert.equal(await p.evaluate(() => stage.ui.panel), null);
  assert.ok(await p.locator('#idea .atlas .heard_').count(), 'missing Where to hear it');
  await p.click(back);
  assert.deepEqual((await identity(p)).slice(0, 2), ['modulation', 'D']);
  await p.keyboard.press('Escape');
}

async function lessons(p) {
  await p.evaluate(() => stage.go('library'));
  await p.click('[data-k=tlessons]');
  await p.fill('#panel input.find', 'circle');
  const link = p.locator('#panel .shelves').getByText('Circle of fifths', { exact: true }).first();
  await link.scrollIntoViewIfNeeded();
  const shelf = () => p.evaluate(() => [stage.ui.panel?.id, stage.ui.books,
    document.querySelector('#panel input.find')?.value, document.querySelector('#panel .body')?.scrollTop]);
  const before = await shelf();
  await link.click();
  await p.locator('#idea article #s-reading-the-map').waitFor();
  assert.equal((await identity(p))[0], 'circle');
  await p.keyboard.press('Escape');
  assert.deepEqual(await shelf(), before, 'lost the Lessons search');
  await p.keyboard.press('Escape');

  // Keep the direct reader used by the other tools working as well.
  await p.evaluate(() => stage.open({ id: 'reading', r: stage.library.readings.find(r => r.id === 'E07') }));
  await p.locator('#panel article #s-reading-the-map').waitFor();
  await p.keyboard.press('Escape');
}

async function survey(p) {
  const result = await p.evaluate(async () => {
    const { ALL } = await import('/dev/render/face/ideas.js'), drills = await import('/dev/render/face/drills.js');
    const atlas = stage.shelves(), words = Object.entries(stage.glossary.t);
    const errors = [], readings = new Set(), exercises = new Set();
    const all = selector => [...document.querySelectorAll(selector)];
    function inspect(id, target) {
      const root = document.querySelector('#idea .leaf');
      if (stage.ex?.id !== target || stage.ui.panel || !root) {
        errors.push([id, 'expected', target, 'got', stage.ex?.id, stage.ui.panel?.id]);
        return;
      }
      if (root.querySelectorAll('.atlas-next button').length > 3) errors.push([id, 'too many links']);
      for (const b of root.querySelectorAll('.atlas-read button')) readings.add(b.dataset.read);
      for (const h of root.querySelectorAll('.atlas section h3')) if (h.textContent === 'Practice') {
        for (const b of h.parentElement.querySelectorAll('button')) exercises.add(b.textContent);
      }
    }
    stage.go('library');
    document.querySelector('[data-k=tpictures]').click();
    const pictures = new Map(all('#panel .card_').map(b => [b.dataset.k, b]));
    for (const { id } of ALL) {
      const button = pictures.get('see' + id);
      if (!button?.isConnected) errors.push([id, 'picture missing from Library']);
      button?.click();
      inspect(id, id);
      stage.closeIdea();
    }
    document.querySelector('[data-k=twords]').click();
    const buttons = new Map(all('#panel .shelves button').map(b => [b.textContent, b]));
    for (const [id, word] of words) {
      const row = atlas.forWord(id);
      const button = buttons.get(word.n);
      if (!button?.isConnected) errors.push([id, 'word missing from Library']);
      button?.click();
      inspect(id, row.picture?.id || 'word:' + id);
      const definition = document.querySelector('#idea .atlas > p.read')?.textContent.trim();
      const family = stage.state.inst.replace(/\d/, '');
      if (!definition || definition !== (word.S?.[family] || word.s).replace(/<[^>]+>/g, '').trim()) {
        errors.push([id, 'wrong definition']);
      }
      stage.closeIdea();
    }
    stage.open(null);
    for (const r of stage.library.readings) if (!readings.has(r.id)) errors.push([r.id, 'no Read button']);
    const ear = ['Where does it end?', 'Which step is it?', 'How far apart?', 'What is in the chord?'];
    for (const name of [...drills.list.map(x => x.name), 'Follow the light', ...ear]) {
      if (!exercises.has(name)) errors.push([name, 'no Practice button']);
    }
    return { words: words.length, pictures: ALL.length, readings: readings.size, exercises: exercises.size, errors };
  });
  assert.deepEqual(result.errors, []);
  console.log('From Library rows through to Read and Practice', result);
}

async function check(browser, fault) {
  const p = await browser.newPage({ viewport: { width: 1720, height: 900 } });
  const errors = [];
  p.on('pageerror', e => errors.push(e.message));
  let changed = false;
  // Preserve the original bare Frequency contract in a clean profile
  // with the new registration removed. Also check a real bare word above.
  if (fault === 'registration') await p.route('**/ideas.js', async route => {
    const response = await route.fetch(), source = await response.text();
    const body = source.replace('distanceEntry, pitchEntry,', 'distanceEntry,');
    changed = source !== body;
    await route.fulfill({ response, body });
  });
  else if (fault) await p.route('**/atlas/column.js', async route => {
    const response = await route.fetch(), source = await response.text();
    const body = fault === 'lesson'
      ? source.replace('P.read(r)', 'P.read(row.readings.find(other => other !== r) || r)')
      : source.replace('P.walk(to)', 'P.walk(row)');
    changed = source !== body;
    await route.fulfill({ response, body });
  });
  await p.goto(url);
  await p.waitForFunction(() => window.stage?.glossary && stage.library && stage.catalogue && stage.band.ready());
  await p.evaluate(() => Promise.all([document.fonts.ready, stage.passages()]).then(() => true));
  await circle(p);
  if (fault === 'registration') {
    assert.ok(changed, 'pitch registration was not removed');
    await bare(p, 'frequency', /440 Hz/);
    console.log('Bare Frequency fallback, pin and hidden picture passed');
  } else if (fault) {
    assert.ok(changed, 'the planted change did not apply');
    if (fault === 'lesson') await assert.rejects(openReading(p), /wrong lesson/);
    else await assert.rejects(follow(p), /wrong next page/);
    console.log('Caught misdirected', fault);
  } else {
    await reading(p);
    await walk(p);
    await words(p);
    await lessons(p);
    await survey(p);
    console.log('Circle, readings, borrowed figure, two links and Back, Words, Lessons and direct reader passed');
  }
  assert.deepEqual(errors, []);
  await p.close();
}

(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM || process.env.CHROME, args: ['--mute-audio'] });
  try {
    for (const fault of [null, 'registration', 'lesson', 'suggestion']) await check(browser, fault);
  } finally {
    await browser.close();
  }
})().catch(e => { console.error(e); process.exitCode = 1; });
