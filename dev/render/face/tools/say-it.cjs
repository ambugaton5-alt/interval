'use strict';
// Start serve.mjs first. Use an empty browser profile and the real audio clock.
const { chromium } = require(process.env.PW || 'playwright');
const assert = require('node:assert/strict');
const address = 'http://127.0.0.1:' + (process.env.PORT || 41760) + '/stage.html?flat&song=v2:four-chords-g';

async function check(p) {
  const errors = [];
  p.on('pageerror', e => errors.push(e.message));
  const ready = () => p.waitForFunction(() => window.stage?.library && stage.glossary && stage.catalogue && stage.band.ready());
  const key = k => p.keyboard.press(k), pick = k => p.click('[data-k="' + k + '"]');
  const dialog = p.locator('dialog#say-it'), input = dialog.locator('input');
  const enter = async () => {
    await key('n');
    await input.waitFor();
    assert.ok(await input.evaluate(i => i === document.activeElement && i.value === ''));
  };
  const close = () => dialog.waitFor({ state:'hidden' });
  const save = async text => { await p.keyboard.type(text); await key('Enter'); await close(); };
  const recall = async text => {
    await enter();
    await pick('notes');
    await p.getByText(text).click();
    await close();
  };
  const songs = () => p.evaluate(() => {
    // The shelf's current selection is written separately by keep.js.
    const {mine, drafts, over, recent, song, key} = {...JSON.parse(localStorage.getItem('interval-stage')),
      ...JSON.parse(localStorage.getItem('interval-stage:place'))};
    return JSON.stringify({mine, drafts, over, recent, song, key});
  });
  const notes = async () => {
    const entries = await p.evaluate(() => Object.entries(localStorage).filter(([k]) => k.startsWith('interval-note:')));
    return entries.map(([k,v]) => {
      assert.match(k, /^interval-note:[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i);
      const n = JSON.parse(v);
      assert.equal(n.v,1);
      return n;
    }).sort((a,b) => a.time.localeCompare(b.time));
  };
  const playing = () => p.waitForFunction(() => stage.band.playing() && stage.band.where()?.counting === false,
    null, {timeout:120000});
  // Register before the application consumes the shortcut on window.
  await p.addInitScript(() => {
    window.addEventListener('keydown', e => {
      if (!window.markNext || e.key !== 'n') return;
      window.markNext = false;
      const b = stage.band.raw();
      if (stage.ex?.kind === 'drill') {
        const {seed, style, band} = b.transport.song;
        window.mark = {seed, style, bass:Math.round(band.bass.vol*10), bar:stage.band.where().bar};
        return;
      }
      window.mark = {at:Date.now(), where:stage.band.where(), bar:b.position().bar, time:b.ctx.currentTime,
        tempo:stage.state.tempo, seed:stage.song.form.seed, title:stage.song.title, book:stage.band.ours.forms().face.learned};
    }, true);
  });
  await p.goto(address);
  await ready();

  await key('/');
  await p.keyboard.type('new');
  const find = p.locator('#panel input.find');
  assert.equal(await find.inputValue(), 'new', 'N belongs to the search box');
  assert.ok(!await dialog.isVisible());
  await find.fill('');
  await p.keyboard.type('E phrygian prog metal');
  await key('Enter');
  await playing();
  if (!await p.isVisible('[data-k=qbass]')) await key('b');
  await pick('qbass');
  await key('Escape');
  const before = await songs();
  // Wait for a repeated chart bar so returning to its first occurrence will fail.
  await p.waitForFunction(() => {
    const w = stage.band.where();
    return w?.bar > 0 && w.beat === 0 && stage.band.ours.raw().position()?.bar >= stage.song.events.length &&
      !stage.band.ours.moment()?.waiting;
  }, null, {timeout:60000});
  await p.evaluate(() => {
    const b = stage.band.raw(), a = b.ctx.createAnalyser(), samples = new Float32Array(a.fftSize);
    b.out.connect(a);
    let peak = 0, stopped = false;
    const off = stage.band.on(() => { if (!stage.band.playing()) stopped = true; });
    const timer = setInterval(() => {
      a.getFloatTimeDomainData(samples);
      for (const x of samples) peak = Math.max(peak, Math.abs(x));
    }, 50);
    window.audioResult = () => {
      clearInterval(timer); off(); b.out.disconnect(a);
      return {stopped, peak, time:b.ctx.currentTime, playing:stage.band.playing()};
    };
    window.markNext = true;
  });
  await enter();
  const mark = await p.evaluate(() => ({...window.mark, through:Date.now()}));
  const sentence = 'Bass is high / near the end.';
  await p.keyboard.type('Bass is high / ');
  await p.waitForFunction(i => stage.band.where()?.bar !== i && stage.band.playing(), mark.where.bar);
  await save('near the end.');
  const audio = await p.evaluate(() => window.audioResult());
  assert.ok(audio.playing && !audio.stopped && audio.time > mark.time && audio.peak > .01, JSON.stringify(audio));
  const first = await notes();
  assert.equal(first.length, 1);
  const [n] = first;
  assert.equal(n.text, sentence);
  assert.ok(Date.parse(n.time) >= mark.at && Date.parse(n.time) <= mark.through, 'time belongs to N');
  assert.ok(n.page && n.address === p.url() && n.fps > 0 && n.playing);
  assert.deepEqual([n.title, n.style, n.tonic, n.scale, n.tempo, n.seed],
    [mark.title, 'lowriff', 'E', 'phrygian', mark.tempo, mark.seed]);
  assert.deepEqual([n.section,n.bar,n.performanceBar], [mark.where.section+1,mark.where.bar+1,mark.bar]);
  assert.deepEqual([n.band,n.book,n.levels.bass], ['new',mark.book,7]);
  assert.ok(await songs() === before, 'taking a note changed the saved music');
  console.log('Playing through N and Enter, bar', n.bar, 'performance bar', n.performanceBar+1,
    'bass', n.levels.bass, 'peak', audio.peak.toFixed(3));

  // Change the saved mix, then mark a different song with the first band.
  await key('b'); await pick('lbass'); await key('Escape');
  await p.evaluate(() => { stage.halt(); stage.openSong(stage.list.find(s => s.id === 'v2:four-chords-g')); stage.start(0); });
  await playing();
  const original = await p.evaluate(() => {
    const {band,seed,style} = stage.whole();
    return [seed,style,Math.round(band.bass.vol*10)];
  });
  const second = 'The drums are clear.';
  await enter(); await save(second);
  const [kept,old] = await notes();
  assert.deepEqual(kept,n);
  assert.deepEqual([old.text,old.band,old.seed,old.style,old.levels.bass], [second,'original',...original]);
  await p.evaluate(() => stage.halt());

  // Both shortcuts must write every sentence as plain text in the same order.
  await p.evaluate(() => navigator.clipboard.writeText('cleared'));
  await enter(); await pick('copy-notes');
  await p.waitForFunction(s => navigator.clipboard.readText().then(t => t.includes(s)), second);
  const copy = await p.evaluate(() => navigator.clipboard.readText());
  assert.ok(copy.startsWith(sentence) && copy.indexOf(second) > copy.indexOf(sentence));
  for (const field of [n.time,n.address,n.page,n.title,n.style,n.tonic+' '+n.scale,n.tempo+' bpm',
    'seed '+n.seed,'bar '+n.bar,'bass 7',n.fps+' fps','new band','original band']) assert.ok(copy.includes(field),field);
  assert.ok(!copy.includes('"form":') && !copy.includes('"sections":'));
  await close();
  await p.evaluate(() => navigator.clipboard.writeText('cleared'));
  await key('Shift+n');
  await p.waitForFunction(t => navigator.clipboard.readText().then(x => x === t), copy);
  await close();

  await p.reload(); await ready();
  await pick('song'); await pick('copy');
  await p.waitForFunction(() => stage.song.id.startsWith('me:'));
  await key('Escape');
  const home = await p.evaluate(() => stage.song.id), shelf = await songs();
  await recall(sentence); await playing();
  const back = await p.evaluate(() => {
    const b = stage.band.raw(), seg = b.segs[0];
    return [!!stage.visit, stage.band.isNew(), stage.song.form.seed, stage.state.tempo,
      stage.song.form.fader.bass, seg.bars.findIndex(bar => bar.at === seg.start)];
  });
  assert.deepEqual(back,[true,true,n.seed,n.tempo,n.form.fader.bass,n.performanceBar]);
  await key('Escape');
  assert.ok(await p.evaluate(id => !stage.visit && stage.song.id === id, home));
  assert.ok(await songs() === shelf, 'return rewrote a saved song or track');
  // Change the default band since the note. The visit must use the original one.
  await p.evaluate(() => stage.keep({newband:true}));
  await recall(second); await playing();
  assert.ok(await p.evaluate(() => stage.visit && !stage.band.isNew()));
  await key('Escape');
  assert.ok(await songs() === shelf);
  console.log('Both bands, two copy paths and return to a personal song after reload');

  const idea = 'The brighter side is hard to read.';
  await p.goto(address+'#/fretboard/ruler?key=A&mode=mixolydian');
  await p.waitForFunction(() => stage.ex?.id === 'ruler');
  await enter(); await save(idea);
  const all = await notes();
  assert.equal(all.length,3);
  assert.deepEqual([all[2].idea.id,all[2].address,all[2].text],['ruler',p.url(),idea]);
  await key('Escape');
  await recall(idea);
  await p.waitForFunction(() => stage.ex?.id === 'ruler');
  assert.deepEqual(await p.evaluate(() => [stage.state.tonic,stage.state.scale]),['A','mixolydian']);

  // Plant two browser failures. Nothing may be lost, overwritten or reported as saved.
  await p.evaluate(() => {
    const put = Storage.prototype.setItem;
    Storage.prototype.setItem = function(k,v) {
      if (k.startsWith('interval-note:')) throw new DOMException('Disk full','QuotaExceededError');
      return put.call(this,k,v);
    };
    navigator.clipboard.writeText = async () => { throw new DOMException('Denied','NotAllowedError'); };
  });
  await enter();
  const draft = 'Still here.';
  await input.fill(draft);
  await key('Enter');
  assert.ok(await dialog.isVisible() && await input.inputValue() === draft);
  assert.match(await dialog.locator('[role=status]').innerText(), /save/i);
  await key('Escape'); await close();
  await key('Shift+n');
  const fallback = dialog.locator('textarea');
  await fallback.waitFor();
  assert.ok((await fallback.inputValue()).startsWith(copy) && (await fallback.inputValue()).includes(idea));
  assert.ok(await fallback.evaluate(a => a.selectionStart === 0 && a.selectionEnd === a.value.length));
  assert.deepEqual(await notes(),all);
  assert.deepEqual(errors,[]);
  console.log('Mode ruler, full disk and refused clipboard');

  // Reload without the injected failures. The drill's first two backing
  // bars are bars three and four on the neck, unrelated to the open song.
  await p.reload(); await ready();
  await p.evaluate(() => stage.go('play'));
  const waiting = await songs();
  await p.evaluate(() => { stage.startDrill('finger'); stage.ex.loopPair(2); });
  await playing();
  await p.evaluate(() => { window.markNext = true; });
  const exercise = 'This pair is tricky.';
  await enter(); await save(exercise);
  const live = await p.evaluate(() => window.mark), d = (await notes()).at(-1);
  assert.deepEqual([d.text,d.drill.id,d.title,d.tonic,d.scale,d.tempo,d.bar,d.band,d.playing,d.form],
    [exercise,'finger','Three frets, six chords','A','major',96,3+live.bar%2,'original',true,null]);
  assert.deepEqual([d.seed,d.style,d.levels.bass],[live.seed,live.style,live.bass]);
  assert.ok(await p.evaluate(() => stage.band.playing()));
  await key('Escape');
  await recall(exercise);
  assert.deepEqual(await p.evaluate(() => [stage.ex.id,stage.ex.i,stage.state.leg,stage.ex.pair,
    stage.band.playing(),!!stage.visit]), ['finger',d.bar-1,d.bar-1,2,false,false]);
  assert.ok(await p.isVisible('.drill .barr.now [data-k=b'+(d.bar-1)+']'));
  await key('Escape');
  assert.equal(await songs(),waiting);
  assert.deepEqual(errors,[]);
  console.log('Exercise backing, seed and paired bar without visiting the waiting song');
}

(async () => {
  const browser = await chromium.launch({ executablePath:process.env.CHROMIUM,
    args:['--mute-audio','--autoplay-policy=no-user-gesture-required'] });
  try {
    await check(await browser.newPage({ viewport:{width:1720,height:960}, permissions:['clipboard-read','clipboard-write'] }));
  } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exitCode = 1; });
