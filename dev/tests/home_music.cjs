// Home starts with music. Disposable Chrome, no request leaves the machine.
// IV_HOME_SOURCE=1 runs dev/src/stand over the assembled site before regeneration.
// IV_SHOTS=<folder> saves both arrangements for a new and a returning player.
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { once } = require('node:events');
const { spawn } = require('node:child_process');
const { chromium } = require('playwright');

const read = f => fs.readFileSync(path.join(__dirname, '../src', f), 'utf8');
const ORDER = "['play', 'strings']";
const standSource = lead => read('stand/stand.js')
  .replace('`/*@@CSS@@*/`', () => JSON.stringify(read('stand/stand.css'))).replace(ORDER, () => lead || ORDER);
const songs = JSON.parse(read('library/songs.json'));
const [songA, songB] = [...songs.filter(s => s.chords), ...songs];
const songHref = s => '#/library/play-along?song=' + s.id;
const key = name => '[data-k="' + name + '"]';
const STAND = 'interval.stand.v1';

let server, browser, base, hasSongPage;
before(async () => {
  server = spawn(process.execPath, ['dev/tools/serve.mjs', '0'], { windowsHide: true });
  base = (await once(server.stdout, 'data'))[0].toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0];
  hasSongPage = (await (await fetch(base)).text()).includes('play-along.js?v=');
  browser = await chromium.launch({ channel: 'chrome', args: ['--mute-audio'] });
});
after(async () => { await browser?.close(); server?.kill(); });

async function open(t, { width = 1366, height = 768, theme = 'light', saved = {}, hash = '#/stand', lead = '' } = {}) {
  const context = await browser.newContext({ viewport: { width, height }, hasTouch: width < 900, permissions: [], serviceWorkers: 'block', reducedMotion: 'reduce' });
  const errors = [], outside = [];
  await context.route('**/*', route => {
    const url = route.request().url();
    if (!url.startsWith(base)) { outside.push(url); return route.abort(); }
    if ((process.env.IV_HOME_SOURCE || lead) && /\/stand\.js(?:\?|$)/.test(url))
      return route.fulfill({ contentType: 'text/javascript', body: standSource(lead) });
    return route.continue();
  });
  await context.addInitScript(({ theme, saved }) => {
    window.notes = [];
    addEventListener('ivl-notes', e => window.notes.push(e.detail));
    if (sessionStorage.getItem('seeded')) return;
    sessionStorage.setItem('seeded', '1');
    localStorage.setItem('interval.prefs.v1', JSON.stringify({ theme }));
    for (const [k, v] of Object.entries(saved)) localStorage.setItem(k, typeof v === 'string' ? v : JSON.stringify(v));
  }, { theme, saved });
  const p = await context.newPage();
  p.on('pageerror', e => { t.diagnostic(e.stack); errors.push(e.message); });
  t.after(async () => { await context.close(); assert.deepEqual(errors, []); assert.deepEqual(outside, []); });
  p.setDefaultTimeout(12000);
  await p.goto(base + hash, { waitUntil: 'domcontentloaded' });
  await p.waitForSelector(hash === '#/stand' ? key('stand-guide') : key('nav-stand'));
  await p.evaluate(() => document.fonts.ready);
  return p;
}
const goHome = async p => { await p.evaluate(() => { location.hash = '#/stand'; }); await p.waitForSelector(key('stand-guide') + ':visible'); };
const stand = p => p.evaluate(k => IntervalStore.getJSON(k), STAND);
const text = async (p, k) => (await p.locator(key(k)).innerText()).split('\n').map(x => x.trim()).filter(Boolean);
const silent = async p => assert.deepEqual(await p.evaluate(() => [window.notes.length, interval.audio.isPlaying(), !!document.querySelector('iframe')]), [0, false, false]);
const choices = p => p.locator('.iv-sth-play a').evaluateAll(links => links.map(a => a.getAttribute('href')));

// The player page is another file. Until the site holds it, stand in for its root (data-k and data-title are the contract).
async function openSong(p, song) {
  const hash = song ? songHref(song) : '#/library/play-along';
  await p.evaluate(h => { location.hash = h; }, hash);
  if (hasSongPage) return p.waitForSelector('.iv-place-library ' + key('play-along') + (song ? '[data-title]' : ':not([data-title])'));
  await p.waitForTimeout(150);
  await p.evaluate(title => {
    document.querySelector('.iv-place-library [data-k="play-along"]')?.remove();
    const root = Object.assign(document.createElement('section'), { textContent: 'Play along' });
    root.dataset.k = 'play-along';
    if (title) root.dataset.title = title;
    document.querySelector('.iv-place-library').append(root);
  }, song?.title);
}
const dwell = async (p, href) => {
  await p.waitForFunction(([k, href]) => IntervalStore.getJSON(k)?.lately?.[0]?.href === href, [STAND, href], { timeout: 6000, polling: 100 });
};

for (const [width, height, theme] of [[3440, 1360, 'light'], [1366, 768, 'dark'], [808, 325, 'light'], [412, 749, 'dark'], [320, 600, 'light']]) {
  test('A first visit opens on Play, whole and silent, at ' + width, async t => {
    const p = await open(t, { width, height, theme });
    await p.waitForSelector('.iv-st-fact');
    assert.deepEqual(await choices(p), ['#/jam', '#/library/play-along', '#/library/practice']);
    assert.deepEqual(await text(p, 'stand-jam'), ['JAM', 'Play with the band', 'Drums, bass and chords in your key']);
    assert.deepEqual(await text(p, 'stand-song'), ['RECORDINGS', 'Play along with a song']);
    assert.deepEqual(await text(p, 'stand-practice'), ['PRACTICE · 10 MIN', 'Major to minor']);
    // The setup sheet stays complete, directly after Play.
    assert.equal(await p.locator('.iv-sth-sec.is-play + .iv-sth-now .iv-sth-string').count(), 6);
    for (const k of ['tuner', 'key', 'tempo', 'save']) assert.equal(await p.locator('.iv-sth-now ' + key('stand-clip-' + k)).count(), 1);
    assert.deepEqual(await p.locator('.iv-sth-shortcuts a').allTextContents(), ['Chord book', 'Compare chords', 'Note map', 'Circle of Fifths', 'Musical terms']);
    const fit = await p.evaluate(() => {
      const main = document.getElementById('iv-main'), zoom = main.getBoundingClientRect().width / main.offsetWidth;
      return { side: main.scrollWidth - main.clientWidth, small: [...document.querySelectorAll('.iv-sth :is(a,button)')].filter(n => {
        const r = n.getBoundingClientRect();
        return Math.min(r.width, r.height) < 43.5 * zoom || r.left < -.1 || r.right > innerWidth + .1;
      }).map(n => n.textContent), clipped: [...document.querySelectorAll('.iv-sth-play :is(strong,small)')].filter(n => n.scrollWidth > n.clientWidth + 1).map(n => n.textContent) };
    });
    assert.deepEqual(fit, { side: 0, small: [], clipped: [] });
    // The Jam sheet is the largest thing in Play, and it comes first.
    const area = await p.locator('.iv-sth-play a').evaluateAll(links => links.map(a => { const r = a.getBoundingClientRect(); return r.width * r.height; }));
    assert.ok(area[0] > 1.5 * area[1] && area[0] > 1.5 * area[2], JSON.stringify(area));
    await silent(p);
  });
}

test('The last track keeps its title, follows the shared key and tempo, and opens Jam without a sound', async t => {
  const p = await open(t, { hash: '#/jam' });
  await p.waitForSelector(key('jam-play'));
  await p.evaluate(() => interval.context.set({ tonic: { letter: 5, acc: 0 }, scale: 'major', tempo: 77 }));
  const title = await p.evaluate(() => { const B = IntervalBand; B.saveSong(B.songId, { ...B.songs[B.songId], title: 'Bridge in A' }); return B.songs[B.songId].title; });
  await dwell(p, '#/jam');
  await goHome(p);
  assert.deepEqual(await text(p, 'stand-jam'), ['RETURN TO JAM', title, 'A major · 77 bpm']);
  await p.evaluate(() => interval.context.set({ tonic: { letter: 1, acc: 0 }, tempo: 90 }));
  assert.deepEqual(await text(p, 'stand-jam'), ['RETURN TO JAM', title, 'D major · 90 bpm']);
  assert.equal(await p.locator('.iv-sth').getByText(title).count(), 1, 'the track is named once');
  assert.equal(await p.locator(key('stand-resume')).count(), 0);
  // A lead sheet needs the keyboard too.
  await p.locator(key('stand-jam')).focus();
  await p.keyboard.press('Tab'); await p.keyboard.press('Shift+Tab');
  assert.notEqual(await p.locator(key('stand-jam')).evaluate(n => getComputedStyle(n).outlineStyle), 'none');
  await p.keyboard.press('Enter');
  await p.waitForURL(base + '#/jam');
  await p.waitForSelector(key('jam-play') + ':visible');
  assert.deepEqual(await p.evaluate(() => { const s = IVJam.snapshot(); return [s.song.title, s.ctx.tonic, s.tempo]; }), [title, { letter: 1, acc: 0 }, 90]);
  await silent(p);
});

test('A song is remembered by its page title. The list of songs is not a reading', async t => {
  const p = await open(t);
  await openSong(p, null);
  const list = await p.evaluate(() => IVStand.here());
  assert.deepEqual([list.title, list.sub, list.href], ['Play along', 'Songs', '#/library/play-along']);
  assert.equal(await p.evaluate(() => IVStand.checkpoint()), undefined);
  await p.waitForTimeout(2900);
  const none = await stand(p);
  assert.deepEqual([none?.lately || [], none?.checkpoint || null], [[], null]);

  await openSong(p, songA);
  const here = await p.evaluate(() => IVStand.here());
  assert.deepEqual([here.title, here.sub, here.href, here.place], [songA.title, 'Play along', songHref(songA), 'library']);
  await dwell(p, songHref(songA));
  const saved = await stand(p);
  assert.equal(saved.checkpoint.title, songA.title);
  await p.evaluate(() => IVStand.pin(IVStand.here()));
  await goHome(p);
  assert.deepEqual(await text(p, 'stand-song'), ['PLAY ALONG', songA.title]);
  assert.equal(await p.locator(key('stand-song')).getAttribute('href'), songHref(songA));
  assert.equal(await p.locator('.iv-sth-sec.is-pins').getByText(songA.title, { exact: true }).count(), 1);
  for (const twice of ['.is-recent', key('stand-resume')]) assert.equal(await p.locator('.iv-sth ' + twice).count(), 0, twice);

  // A second song takes the place in Play. The first is a pin, and two songs are two pins.
  await openSong(p, songB);
  assert.equal(await p.evaluate(() => IVStand.isPinned(IVStand.here())), false);
  await dwell(p, songHref(songB));
  await p.evaluate(id => IVStand.unpin(id), await p.evaluate(() => IVStand.pins()[0].id));
  await goHome(p);
  assert.deepEqual(await text(p, 'stand-song'), ['PLAY ALONG', songB.title]);
  assert.deepEqual(await p.locator('.iv-sth-sec.is-recent .iv-st-key strong').allTextContents(), [songA.title]);
  await silent(p);
});

test('The last track and song outlast a run of reading, and nothing is listed twice', async t => {
  const at = Date.now() - 1000;
  const p = await open(t, { width: 412, height: 749 });
  const readings = await p.evaluate(() => interval.api.content.readings.slice(0, 8).map(r => [r.id, r.title]));
  await p.evaluate(({ at, readings, song }) => {
    IVStand.checkpoint({ href: '#/jam', place: 'jam', title: 'Slow change', sub: 'E minor', tempo: 63, at });
    IVStand.checkpoint({ href: '#/library/practice?step=transfer', place: 'library', title: 'Major to minor', sub: 'Practice · 10 min', at });
    IVStand.checkpoint({ href: song.href, place: 'library', title: song.title, sub: 'Play along', at });
    for (const [id, title] of readings) IVStand.checkpoint({ href: '#/library/' + id, place: 'library', title, sub: 'Lesson', at });
  }, { at, readings, song: { href: songHref(songA), title: songA.title } });
  assert.deepEqual((await stand(p)).lately.map(x => x.title), [...readings.slice(2).reverse().map(x => x[1]), songA.title, 'Slow change']);
  assert.deepEqual(await text(p, 'stand-jam'), ['RETURN TO JAM', 'Slow change', 'E minor · 63 bpm']);
  assert.deepEqual(await text(p, 'stand-song'), ['PLAY ALONG', songA.title]);
  assert.match(await p.locator(key('stand-resume')).innerText(), new RegExp('Continue reading\\s+' + readings[7][1].replace(/[^\w ]/g, '.'), 'i'));
  const shown = await p.locator('.iv-sth :is(.iv-sth-last, .iv-sth-lead, .is-recent .iv-st-key) strong').allTextContents();
  assert.equal(new Set(shown).size, shown.length, shown.join(' | '));
});

test('Saved Home data from before Play keeps its pins, checkpoint and notes', async t => {
  const jam = { href: '#/jam', place: 'jam', title: 'Night bus', sub: 'E minor', tempo: 72, at: 1700000000000 };
  const reading = { href: '#/library/B04', place: 'library', title: 'Change chords on the beat', sub: 'Technique', at: 1700000001000 };
  const practice = '#/library/practice?step=transfer';
  const old = { v: 2, pins: [{ ...reading, id: 'kept' }], lately: [jam, reading], checkpoint: { ...jam, today: undefined },
    cues: { jam: { t: 'Verse in E minor, bridge up a fourth', at: 1700000000000 } }, drafts: {}, week: { mon: 12 } };
  const p = await open(t, { saved: { [STAND]: old } });
  await p.waitForSelector('.iv-st-fact');
  assert.deepEqual(await text(p, 'stand-jam'), ['RETURN TO JAM', 'Night bus', 'E minor · 72 bpm']);
  assert.equal(await p.locator('.iv-sth-play ' + key('stand-lead-cue')).innerText(), old.cues.jam.t);
  assert.equal(await p.locator(key('stand-lead-cue')).count(), 1);
  assert.equal(await p.locator(key('stand-resume')).count(), 0);
  const saved = await stand(p);
  for (const k of ['pins', 'lately', 'checkpoint', 'cues', 'week']) assert.deepEqual(saved[k], JSON.parse(JSON.stringify(old[k])), k);
  // Practice still returns to the step it was left on.
  await p.evaluate(href => IVStand.checkpoint({ href, place: 'library', title: 'Major to minor', sub: 'Practice · 10 min', at: Date.now() }), practice);
  assert.deepEqual(await choices(p), ['#/jam', '#/library/play-along', practice]);
  assert.equal(await p.locator('.iv-sth').getByText('Major to minor').count(), 1);
});

for (const [width, height] of [[3440, 1360], [1366, 768]]) test('A returning player sees every Quick access link without scrolling at ' + width, async t => {
  const p = await open(t, { width, height });
  const readings = await p.evaluate(() => interval.api.content.readings.slice(0, 5).map(r => [r.id, r.title]));
  await p.evaluate(({ readings, song }) => {
    IVStand.checkpoint({ href: '#/jam', place: 'jam', title: 'Slow change', sub: 'E minor', tempo: 63, at: Date.now() });
    IVStand.checkpoint({ href: song.href, place: 'library', title: song.title, sub: 'Play along', at: Date.now() });
    for (const [id, title] of readings) IVStand.checkpoint({ href: '#/library/' + id, place: 'library', title, sub: 'Lesson', at: Date.now() });
  }, { readings, song: { href: songHref(songA), title: songA.title } });
  await p.waitForSelector(key('stand-resume'));
  const seen = await p.evaluate(() => {
    const floor = document.getElementById('iv-main').getBoundingClientRect().bottom;
    return [...document.querySelectorAll('.iv-sth-shortcuts a, .iv-sth-col.is-lead > *')].map(n => floor - n.getBoundingClientRect().bottom);
  });
  assert.equal(seen.length, 7);
  assert.ok(Math.min(...seen) >= 0, JSON.stringify(seen));
});

test('One constant swaps Play and the strings', async t => {
  assert.equal(read('stand/stand.js').split(ORDER).length, 2);
  const p = await open(t, { lead: "['strings', 'play']" });
  assert.deepEqual(await p.locator('.iv-sth-col.is-lead > *').evaluateAll(parts => parts.map(x => x.getAttribute('aria-labelledby') || x.getAttribute('aria-label'))),
    ['Current setup', 'iv-sth-play']);
});

test('Pictures of both arrangements', { skip: !process.env.IV_SHOTS }, async t => {
  const seed = await open(t, { hash: '#/jam' });
  await seed.waitForSelector(key('jam-play'));
  await seed.evaluate(() => interval.context.set({ tonic: { letter: 4, acc: 0 }, scale: 'major', tempo: 84 }));
  await dwell(seed, '#/jam');
  await openSong(seed, songA); await dwell(seed, songHref(songA));
  for (const id of ['B03', 'B04', 'E15']) { await seed.evaluate(id => { location.hash = '#/library/' + id; }, id); await dwell(seed, '#/library/' + id); }
  const saved = await seed.evaluate(() => Object.fromEntries(Object.entries(localStorage).filter(([k]) => k.startsWith('interval.') && k !== 'interval.prefs.v1')));
  for (const who of ['new', 'returning']) for (const theme of ['light', 'dark'])
    for (const [order, width, height] of [['A', 3440, 1360], ['B', 3440, 1360], ['A', 1366, 768], ['A', 412, 749], ['A', 808, 325]]) {
      const p = await open(t, { width, height, theme, saved: who === 'new' ? {} : saved, lead: order === 'B' ? "['strings', 'play']" : '' });
      await p.waitForSelector('.iv-st-fact');
      await p.waitForTimeout(500);
      await p.screenshot({ path: path.join(process.env.IV_SHOTS, ['home', order, width, who, theme === 'dark' ? 'night' : 'day'].join('-') + '.png') });
    }
});
