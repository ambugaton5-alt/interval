// Ordinary beginner questions, typed into Find and into the Library's own search: the page that answers each is near
// the top of both. Chords and keys asked for by name keep their exact answers.
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const { once } = require('node:events');
const { chromium } = require('playwright');

const QUESTIONS = {
  'bar chord':'B13', 'barre chord':'B13', 'what is a mode':'LX-MODES FS03', 'why does C sound sad':'B08 E03 FS06',
  'why does minor sound sad':'B08 E03 FS06', 'pentatonic':'LX-PENTA FS02 FS04', 'circle of fifths':'E07',
  'how to change chords faster':'B04 FS05', 'change chords':'B04', 'capo':'E33 E05', '7th chord':'B13S E03 FS06',
  'power chord':'B12', 'strumming patterns':'B05 B05F', 'how to strum':'B05 E15', 'how to read tabs':'B02R', 'tab':'B02R',
  'fingerpicking':'B09F', 'major scale':'B07', 'blues scale':'E27 E02', '12 bar blues':'B13B E27', 'how to solo':'B14 E29',
  'triads':'N06 FS05', 'inversions':'N06 E03.first-inversion.1', 'intervals':'E01', 'notes on the fretboard':'B11R E05',
  'learn the fretboard':'E05 FS02 B11R', 'chord progression':'E08', 'hammer on':'B14L', 'bend':'B14B',
  'open chords':'B03 B05C B05A', 'easy songs':'B05S B09S', 'first chords':'B03', 'F chord':'B13', 'palm mute':'HV02',
  'caged':'LX-CAGED N05', 'arpeggio':'N15', 'drop d':'HV07', 'practice routine':'FS01', 'buzzing':'B01',
  'major vs minor':'B08 E03 FS06', 'sus chord':'FS06 E03', 'voice leading':'E09', 'shell voicing':'FS06 N09',
  'relative minor':'E31', 'fingers hurt':'B01', 'diminished chord':'FS06 E03', 'improvise':'B14', 'minor chord':'B08',
};
// Where Find leads with something other than the page: the term, chord or tool the question names.
const LEADS = {
  'barre chord':'Barre chord', 'what is a mode':'Mode', 'change chords':'Compare chords', 'capo':'Capo', '7th chord':'Seventh chord',
  'strumming patterns':'Strumming pattern', 'tab':'TAB', 'major scale':'Major scale', 'blues scale':'Blues scale', 'triads':'Triad',
  'inversions':'Chord inversion', 'chord progression':'Chord progression', 'hammer on':'Hammer-on', 'bend':'Bend', 'open chords':'Open chord',
  'F chord':'F', 'caged':'CAGED', 'arpeggio':'Arpeggio', 'drop d':'Drop D', 'buzzing':'Buzzing strings', 'sus chord':'Suspended chord (sus)',
  'voice leading':'Voice leading', 'shell voicing':'Shell voicing', 'relative minor':'Relative major and minor',
  'diminished chord':'Diminished chord', 'improvise':'Improvise', 'minor chord':'Minor chord',
};
// Find's first row, whatever instrument is in hand. A small "a" before "chord" is the article, and 7 is said "seventh".
const FIRST = {
  'what is a major chord':'Major chord', 'what’s a major chord':'Major chord', 'how do i play a major chord':'Major chord',
  'what is a minor chord':'Minor chord', 'how to play a minor chord':'Minor chord', 'what is an A chord':'A',
  'what notes are in a C chord':'C', 'minor 7':'Minor seventh chord', 'major 7 chord':'Major seventh chord', '7 chords':'Seventh chord',
  'dark mode':'Settings', 'where do i start':'Quick guide', 'i am a beginner':'Quick guide', 'getting started':'Quick guide',
};
const BEGIN = ['where do i start','i am a beginner','getting started','beginner','first lesson'];
// typed, chord it opens, key it offers
const EXACT = [['Am','Am','A natural minor'], ['A minor','Am','A natural minor'], ['C♯','C%23','C♯ major'], ['Db','Db','D♭ major'],
  ['Am7','Am7',null], ['C','C','C major'], ['G7','G7',null], ['c major','C','C major']];

let browser, server, base;
before(async () => {
  server = spawn(process.execPath, ['dev/tools/serve.mjs', '0'], { windowsHide: true });
  base = (await once(server.stdout,'data'))[0].toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0];
  browser = await chromium.launch({channel:'chrome',args:['--mute-audio','--disable-webgl']});
});
after(async () => { await browser?.close(); server?.kill(); });

async function open(t, instrument) {
  const c = await browser.newContext({viewport:{width:1366,height:768},serviceWorkers:'block'});
  const errors = [];
  t.after(async () => { await c.close(); assert.deepEqual(errors, []); });
  await c.route('**/*', r => r.request().url().startsWith(base) ? r.continue() : r.abort());
  const p = await c.newPage();
  p.on('pageerror', e => errors.push(e.message));
  p.setDefaultTimeout(15000);
  await p.goto(base+'#/library?tab=reference', {waitUntil:'domcontentloaded'});
  await p.waitForSelector('[data-k="lib-q"]');
  await p.evaluate(() => Promise.all([window.ivContentText(), window.ivTermsLoad()]));
  if (instrument) await p.evaluate(([instrument, tuning]) => interval.context.set({instrument, tuning}), instrument);
  return p;
}
// Every reading in the Library's results, in order, with what surrounds them.
async function shelf(p, q) {
  await p.fill('[data-k="lib-q"]', q);
  await p.waitForFunction(q => document.querySelector('.iv-s3-status').textContent.includes('“'+q+'”'), q);
  return p.evaluate(() => ({
    status: document.querySelector('.iv-s3-status').textContent,
    chord: document.querySelector('.iv-lx-results .iv-s3-cont')?.hash,
    pages: [...document.querySelectorAll('.iv-lx-results :is(.iv-s3-cont, .iv-lx-card)')].map(a => a.hash.replace('#/library/',''))
      .filter(id => !/^#|^(terms|chords)\/|^practice/.test(id)),
  }));
}
async function find(p, q) {
  await p.locator('[data-k="find-input"]:visible').fill(q);
  return p.evaluate(() => {
    let group = '';
    const rows = [];
    for (const li of document.querySelectorAll('#iv-find-list > li')) {
      if (li.matches('.iv-find-group')) group = li.textContent;
      else if (li.matches('[role=option]')) rows.push({group, title: li.querySelector('strong').textContent});
    }
    return rows;
  });
}

test('every expected page is still in the Library', async t => {
  const p = await open(t);
  const ids = new Set(await p.evaluate(() => interval.api.content.readings.map(r => r.id)));
  for (const [q, want] of Object.entries(QUESTIONS)) for (const id of want.split(' ')) assert.ok(ids.has(id), id+' for '+q);
});

test('beginner questions find their page near the top of both searches', async t => {
  const p = await open(t), missed = [];
  for (const [q, want] of Object.entries(QUESTIONS)) {
    const at = (await shelf(p, q)).pages.findIndex(id => want.split(' ').includes(id));
    if (at < 0 || at > 2) missed.push(`Library · ${q}: ${at + 1}`);
  }
  await p.fill('[data-k="lib-q"]', '');
  await p.locator('[data-k="find"]:visible').first().click();
  const titles = new Map(await p.evaluate(() => interval.api.content.readings.map(r => [r.id, r.title])));
  for (const [q, want] of Object.entries(QUESTIONS)) {
    const at = (await find(p, q)).findIndex(row => want.split(' ').some(id => titles.get(id) === row.title));
    if (at < 0 || at > 7) missed.push(`Find · ${q}: ${at + 1}`);
    const {title} = (await find(p, q))[0];
    if (title !== LEADS[q] && !want.split(' ').some(id => titles.get(id) === title)) missed.push(`Find · ${q} leads with ${title}`);
  }
  assert.deepEqual(missed, []);
});

test('a chord or key asked for by name keeps its exact answer', async t => {
  const p = await open(t);
  for (const [q, chord] of EXACT) assert.equal((await shelf(p, q)).chord, '#/library/chords/'+chord, q);
  assert.deepEqual((await shelf(p, 'C')).pages, [], 'one letter is a chord, not a word');
  await p.fill('[data-k="lib-q"]', '');
  await p.locator('[data-k="find"]:visible').first().click();
  for (const [q, chord, key] of EXACT) {
    const rows = await find(p, q);
    assert.deepEqual(rows[0], {group:'Best match', title:decodeURIComponent(chord).replace('#','♯').replace(/b$/,'♭')}, q);
    if (key) assert.deepEqual(rows[1], {group:'Key', title:`Make ${key} the key`}, q);
    assert.ok(!rows.some(row => row.group === 'Closest'), q);
  }
  const plain = await find(p, 'what is a chord');
  assert.equal(plain[0].title, 'Chord', 'a question about chords names none');
});

test('half the words count only when too few pages have them all', async t => {
  const p = await open(t);
  assert.match((await shelf(p, 'power chord')).status, /^\d+ results for/);
  const thin = await shelf(p, 'gypsy jazz arpeggio');
  assert.match(thin.status, /^No exact match/);
  assert.ok(thin.pages.length && thin.pages.length <= 8);
  await p.fill('[data-k="lib-q"]', '');
  await p.locator('[data-k="find"]:visible').first().click();
  assert.ok(!(await find(p, 'power chord')).some(row => row.group === 'Closest'));
  assert.ok((await find(p, 'how to play faster')).some(row => row.group === 'Closest'));
  assert.deepEqual(await find(p, 'qqqq'), []);
});

for (const instrument of [null, ['ukulele','ukuleleHighG'], ['bass','bassStandard'], ['banjo','banjoOpenG']]) {
  const family = instrument?.[0] || 'guitar';
  test(`${family} pages come before other instruments' pages`, async t => {
    const p = await open(t, instrument);
    const written = new Map(await p.evaluate(() => interval.api.content.readings.map(r => [r.id, r.instrument])));
    for (const q of ['change chords','hammer on','G7','first chords','major scale','12 bar blues']) {
      const pages = (await shelf(p, q)).pages.map(id => written.get(id));
      const other = pages.findIndex(i => i && i !== family), own = pages.lastIndexOf(family);
      assert.ok(other < 0 || own < other, `${q}: ${pages.map(i => i || 'any').join(' ')}`);
    }
    // a beginner gets the start of the guide
    const start = await p.evaluate(() => ivMyPaths(window.__ivPathsAll)[0].items.slice(0,2));
    for (const q of BEGIN) assert.deepEqual((await shelf(p, q)).pages.slice(0,2), start, q);
    assert.deepEqual((await shelf(p, 'guitar for beginners')).pages.slice(0,2), ['B00','B01']);
    // named in the question, another instrument's pages are what was asked for
    const asked = family === 'ukulele' ? 'bass' : 'ukulele';
    assert.equal(written.get((await shelf(p, `first ${asked} notes`)).pages[0]), asked);
    await p.fill('[data-k="lib-q"]', '');
    await p.locator('[data-k="find"]:visible').first().click();
    for (const [q, title] of Object.entries(FIRST)) assert.equal((await find(p, q))[0].title, title, q);
    const lessons = await p.evaluate(ids => ids.map(id => interval.api.content.readings.find(r => r.id === id).title), start);
    assert.deepEqual((await find(p, 'first lesson')).slice(0,2).map(row => row.title), lessons);
  });
}

test('each Practice study is found by its name', async t => {
  const p = await open(t), studies = await p.evaluate(() => IVTools.studies.map(({title, href}) => ({title, href})));
  assert.deepEqual(studies, [
    {title:'Major to minor', href:'#/library/practice'}, {title:'Quick change', href:'#/library/practice?step=shuffle'},
    {title:'Five frets', href:'#/library/practice?step=position'}, {title:'Parallel modes', href:'#/library/practice?step=modes'},
    {title:'One note', href:'#/library/practice?step=one'}, {title:'Follow the light', href:'#/library/practice?step=caged'},
  ]);
  for (const {title, href} of studies) {
    await shelf(p, title.toLowerCase());
    assert.equal(await p.evaluate(() => document.querySelector('.iv-lx-results .iv-s3-cont').hash), href);
  }
  await p.fill('[data-k="lib-q"]', '');
  await p.locator('[data-k="find"]:visible').first().click();
  for (const {title} of studies) assert.equal((await find(p, title.toLowerCase()))[0].title, title);
  const practice = await find(p, 'practice');
  // Find lists five rows to a group.
  assert.deepEqual(practice.filter(row => row.group === 'Practice').map(row => row.title), studies.slice(0, 5).map(s => s.title));
});
