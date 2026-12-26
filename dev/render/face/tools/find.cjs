'use strict';
// Start serve.mjs first. The comparison page uses the last one-neck before this job.
// Its Find already understood explicit chord sequences in both directions.
const { chromium } = require(process.env.PLAYWRIGHT || 'playwright');
const { execFileSync } = require('node:child_process');
const assert = require('node:assert/strict');
const base = '97a2038bd2351233768183107917061d19853d4f';
const url = 'http://127.0.0.1:' + (process.env.PORT || 41760) + '/stage.html?flat&mute';
const errors = [];
async function load(browser, before) {
  const page = await browser.newPage({ viewport: { width: 1720, height: 900 } });
  page.on('pageerror', e => errors.push(e.message));
  if (before) for (const file of ['find.js', 'stage.js', 'ideas.js']) {
    const body = execFileSync('git', ['show', base + ':dev/render/face/' + file], { cwd: __dirname, encoding: 'utf8' });
    await page.route('**/face/' + file, route => route.fulfill({ contentType: 'text/javascript', body }));
  }
  await page.goto(url + '&day');
  await page.waitForFunction(() => window.stage?.band.ready() && stage.library && stage.catalogue && stage.glossary);
  return page;
}
const first = (page, queries) => page.evaluate(qs => qs.map(q => {
  const hit = stage.search(q)[0];
  return hit ? [hit.name, hit.kind] : null;
}), queries);

// A player's question and the specific page expected at the top. These names
// stand independently of the registry, its spelling lists and its ordering.
const wants = new Map();
function expect(kind, name, ...queries) {
  for (const q of queries) {
    assert(!wants.has(q), q);
    wants.set(q, [name, kind]);
  }
}
const picture = (...args) => expect('Picture', ...args), rhythm = (...args) => expect('Rhythm', ...args);
picture('C to Am', 'C to Am', 'C → Am', 'c→am', 'C -> Am', ' C   to   Am? ');
picture('Am to C', 'Am to C', 'Am→C');
expect('Lesson', 'Chord progressions and harmonic function', 'why does V pull home', 'Why V pulls home?', 'why V resolves', 'Why does V7 resolve to I?');
picture('One chord to the next', 'voice leading', 'voice-leading', 'voice leads', 'shared note', 'common tones', 'what is voice leading?');
picture('Five boxes', 'pentatonic', 'pentatonic scales', 'CAGED', 'caged', 'CAGED system', 'caged shapes', 'five boxes', 'pentatonic box', 'box shapes', 'box 1', 'scale shape'); picture('Out of the box', 'position', 'hand position', 'out of the box');
picture('One sound, several places', 'unisons', 'octave', 'same pitch', 'pitch class');
picture('Why the shape bends', 'B string shift', 'G–B shift', 'B-string kink');
expect('Tool', 'Mode ruler', 'dorian', 'Dorian minor', 'lydian', 'modes', 'mixolydian mode', 'Phrygian', 'locrian', 'mode ruler', 'slide rule', 'scale ruler');
expect('Tool', 'Circle of Fifths', 'circle of fifths', 'key signatures', 'circle of fourths', 'cycle of fifths', 'fifths compass', 'wheel');
picture('Relative and parallel minor', 'relative minor', 'parallel keys', 'natural minor scale', 'Aeolian');
picture('Modulation', 'key change', 'modulate');
picture('Secondary dominant', 'V7/V', 'five of five', 'tonicisation', 'tonicization', 'secondary dominants');
picture('Borrowed chord', 'modal mixture', 'borrowed chords', 'modal interchange');
picture('Four cadences', 'cadence', 'perfect cadence', 'plagal', 'interrupted cadence', 'half close', 'amen cadence', 'authentic cadence');
picture('Guide tones', 'ii V I', '2 5 1', 'ii-V-I', 'two-five-one', 'guide tone line');
picture('Tritone substitution', 'tritone sub');
picture('Tritone', 'diminished fifth', 'augmented fourth');
picture('Falling bass lines', 'lament bass', 'Andalusian cadence');
picture('Pedal point', 'pedal bass', 'pedal note');
picture('Diminished scale', 'octatonic');
picture('Song form', 'song structure', 'AABA', 'verse');
picture('Why some notes agree', 'harmonic series');
picture('Aiming at a note', 'target note', 'chromatic approach', 'enclosure');
picture('Suspended chord', 'sus4');
picture('Diminished seventh', 'dim7');
picture('Altered chord', 'Hendrix chord');
picture('Half-diminished, on its way', 'm7b5', 'half diminished chord');
picture('A line inside one chord', 'line cliche', 'seventh chords');
picture('Dominant seventh', 'dominant 7th');
picture('Backdoor progression', 'back door');
picture('Doo-wop, line by line', 'doo-wop');
rhythm('Quarter note', 'crotchet');
rhythm('Eighth note', 'quavers');
rhythm('Sixteenth note', 'sixteenths');
rhythm('Polyrhythm', 'hemiola', 'three against two');
rhythm('Compound metre', '6/8', '12/8');
rhythm('Odd metre', '7/8', 'odd time signature');
rhythm('Syncopation', 'syncopated');
rhythm('Shuffle', 'shuffle feel');
rhythm('Old faithful', 'island strum', 'ghost strum');
rhythm('Double kick', 'double bass pedal');
rhythm('3-3-2', 'tresillo');
rhythm('Groove', 'in the pocket');
expect('Lesson', 'Play your first barre chord', 'barre chords', 'Barre chord', 'barre chord');
expect('Lesson', 'Play your first two chords', 'Open chord', 'open chord', 'open chords');
expect('Lesson', 'Name the notes on the two low strings', 'Fretboard');
expect('Lesson', 'Improvise your first phrase', 'Improvisation');
expect('Tool', 'Tuner', 'Tuning');
expect('Tool', 'Metronome', 'Metronome', 'metronome', 'metrenome');
expect('Tool', 'Mode ruler', 'mode slide rule', 'mode rule');
expect('Tool', 'Circle of Fifths', 'fifths');
picture('Dominant seventh', 'V7');
picture('Four cadences', 'V7 to I');
picture('One note, two homes', 'Home notes');
picture('One sound, several places', 'Octaves');
picture('The four-chord loop', 'I V vi IV', 'vi IV I V');
picture('Doo-wop, line by line', 'I vi IV V');
expect('Word', 'Interval', 'Intervals', 'intervals');
expect('Word', 'Alternate tuning', 'Alternate tunings');
expect('Picture', 'Reading the changes', 'La Folia', 'Romanesca');
expect('Lesson', 'Read the neck, a chord box and TAB', 'read tab');
expect('Lesson', 'Play your first two chords', 'first chords');
expect('Tool', 'Tuner', 'tune', 'tuner');
expect('Chord', 'Fmaj7', 'Fmaj7');
expect('Key, on the neck', 'D Dorian', 'D Dorian');
expect('Its chords, under the neck', 'B♭ major', 'chords in Bb');
expect('Play over it', 'D Dorian, funk', 'D Dorian funk');

async function check(browser) {
  const old = await load(browser, true), page = await load(browser, false);
  assert.deepEqual(await first(old, ['voice leading', 'dorian', 'pentatonic', 'caged', 'C → Am', 'Am to C']), [
    ['Voice leading', 'Look-up'], ['Dorian and Mixolydian', 'Lesson'], ['Pentatonic alone', 'On the neck'],
    ['Follow the light', 'Exercise'], ['C to Am', 'Picture'], ['Am to C', 'Picture']
  ], 'the baseline must really load');
  const hits = await first(page, [...wants.keys()]);
  assert(wants.size >= 60);
  for (const [i, [q, wanted]] of [...wants].entries()) assert.deepEqual(hits[i], wanted, q);
  console.log(wants.size, 'player queries led with their expected page');
  // These glossary phrases now also have a picture. Capitalisation must
  // never decide whether the player gets the lesson. Check BOTH destinations.
  for (const [q, name] of [['barre chord','Inside a chord'],['barre chords','Inside a chord'],
    ['open chord','Inside a chord'],['open chords','Inside a chord'],['intervals','Two ways to count']]) {
    for (const spelling of [q, q[0].toUpperCase() + q.slice(1)]) {
      const hits = await page.evaluate(t => stage.search(t).map(x => [x.name, x.kind]), spelling);
      assert.deepEqual(hits[0], wants.get(q), spelling);
      assert.deepEqual(hits.find(x => x[1] === 'Picture'), [name,'Picture'], spelling);
    }
  }

  // Keep every query from the old comparison, including near misses. Give each
  // exact title and glossary name an independent destination instead of
  // treating its (often incidental) old first match as the right answer.
  const catalogue = await page.evaluate(async () => {
    const { ALL, CHANGES } = await import('/dev/render/face/ideas.js');
    const pages = [...ALL, ...CHANGES].map(({ id, name, terms, subject }) => ({ id, name, terms,
      kind: ['ruler', 'circle'].includes(id) ? 'Tool' : subject === 'Rhythm' ? 'Rhythm' : 'Picture' }));
    return { pages, names: Object.entries(stage.glossary.t).map(([id, x]) => [x.n, id]),
      aliases: stage.glossary.a.map(([q, id]) => [q, id]),
      readings: stage.library.readings.map(r => [r.title, r.kind === 'reference' ? 'Look-up' : 'Lesson']) };
  });
  const { pages, names, aliases, readings } = catalogue;
  const targets = new Map(readings.map(row => [row[0], row]));
  for (const [q] of names) targets.set(q, [q, 'Word']);
  const shared = {
    'voice-leading': 'moves', 'common-tone': 'moves', 'line-cliche': 'moves', 'dominant-seventh': 'moves',
    'diminished-seventh': 'moves', tonicisation: 'secondary', 'parallel-key': 'minors', 'relative-key': 'minors',
    cadence: 'cadences', resolution: 'cadences', 'strumming-pattern': 'r:old-faithful', tempo: 'r:tempo',
    subdivision: 'r:subdivision', 'dotted-note': 'r:dotted-note', polyrhythm: 'r:polyrhythm',
    pentatonic: 'boxes', 'scale-shape': 'boxes', caged: 'boxes', 'target-note': 'target', melody: 'line', 'whole-tone': 'build'
  };
  const terms = new Set(pages.flatMap(p => p.terms));
  for (const id of terms) {
    const options = pages.filter(p => p.terms.includes(id));
    const p = options.length === 1 ? options[0] : options.find(x => x.id === shared[id]);
    assert(p, 'Choose a destination for ' + id);
    for (const [q, term] of [...names, ...aliases, [id, id]]) if (term === id) targets.set(q, [p.name, p.kind]);
  }
  for (const { name, kind } of pages) targets.set(name, [name, kind]);
  for (const [q, wanted] of wants) targets.set(q, wanted);
  const kept = await old.evaluate(async () => {
    const { ALIAS } = await import('/dev/render/face/find.js'), { ALL } = await import('/dev/render/face/ideas.js');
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
  const queries = [...new Set([...kept, ...targets.keys()])];
  const [before, after] = await Promise.all([first(old, kept), first(page, queries)]);
  let same = 0;
  for (const [i, q] of queries.entries()) {
    assert.deepEqual(after[i], targets.get(q) || before[i], q);
    if (JSON.stringify(after[i]) === JSON.stringify(before[i])) same++;
  }
  console.log(queries.length, 'queries checked overall,', same, 'of', kept.length, 'old queries unchanged from', base.slice(0, 7));

  for (const [q, name] of [['circle of fifths', 'Circle of Fifths'], ['key signatures', 'Circle of Fifths'],
    ['dorian', 'Mode ruler'], ['mode ruler', 'Mode ruler']]) {
    const results = await page.evaluate(q => stage.search(q).map(x => x.name + ' / ' + x.kind), q);
    assert.deepEqual(results.filter(s => s.startsWith(name + ' / ') && /\/( Tool| Picture)$/.test(s)), [name + ' / Tool'], q);
    assert.equal(new Set(results).size, results.length, q);
  }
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
  // Follow real Enter actions, then check where Escape returns. B05C remains
  // beside the new reverse-direction picture, with its written example intact.
  await page.keyboard.press('/');
  const box = page.locator('#panel .find');
  for (const [q, id, heading] of [['C → Am', 'moves', 'C to Am'], ['Am to C', 'moves', 'Am to C'],
    ['voice leading', 'moves'], ['dorian', 'ruler'], ['caged', 'boxes'], ['pentatonic', 'boxes'],
    ['circle of fourths', 'circle'], ['tonicization', 'secondary']]) {
    await box.fill(q);
    assert.equal(await page.locator('#panel .first > span:first-child').innerText(), wants.get(q)[0], q);
    await box.press('Enter');
    await page.waitForFunction(id => stage.ex?.id === id, id);
    if (q === 'dorian') assert.equal(await page.evaluate(() => stage.state.scale), 'dorian');
    if (heading) assert.equal(await page.locator('#idea h1').innerText(), heading);
    await page.keyboard.press('Escape');
    assert.equal(await box.inputValue(), q, 'Find lost ' + q);
  }
  for (const [q, id, text] of [['Am to C', 'B05C', 'Am to C · one finger moves'],
    ['why does V pull home', 'E08', 'B rises to C and F falls to E']]) {
    await box.fill(q);
    if (id === 'B05C') await page.locator('#panel .list button').filter({ hasText: 'Play C and G' }).click();
    else await box.press('Enter');
    await page.locator('#idea article').getByText(text, { exact: false }).first().waitFor();
    assert.equal(await page.locator('#idea h1').innerText(), id === 'E08' ? 'Chord progressions and harmonic function' : 'Play C and G');
    if (id === 'E08') assert.ok(await page.locator('#idea .leaf').evaluate(el => el.scrollTop > 0));
    await page.keyboard.press('Escape');
    assert.equal(await box.inputValue(), q);
  }
  await page.keyboard.press('Escape');
  console.log('Enter, both chord directions, B05C and E08 explanations, and return to Find passed.');
  // Separately verify the two calls for the Stage handoff without changing Stage.
  await page.evaluate(() => stage.showIdea('moves', { tonic: 'C' }));
  assert.equal(await page.locator('#idea h1').innerText(), 'C to Am');
  await page.keyboard.press('Escape');
  await page.evaluate(() => stage.open({ id: 'reading', r: stage.library.readings.find(x => x.id === 'E08'), at: 'tonic-predominant-dominant' }));
  await page.locator('#s-tonic-predominant-dominant').waitFor();
  assert.ok(await page.locator('#panel .body').evaluate(el => el.scrollTop > 0));
  assert.deepEqual(errors, []);
}
(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM, args: ['--mute-audio'] });
  try { await check(browser); } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
