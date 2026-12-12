// node --test dev/tests/jam_handoff.cjs (Playwright and Chrome)
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const { spawn } = require('node:child_process');
const { once } = require('node:events');
let browser, server, base;
before(async () => {
  server = spawn(process.execPath, ['dev/tools/serve.mjs','0'], { windowsHide:true });
  const [msg] = await once(server.stdout,'data');
  base = msg.toString().match(/http:\/\/127.0.0.1:\d+\//)[0];
  browser = await chromium.launch({ channel:'chrome', args:['--autoplay-policy=no-user-gesture-required'] });
});
after(async () => { await browser?.close(); server?.kill(); });
const key = k => '[data-k="' + k + '"]';
const ready = p => p.waitForFunction(() => window.IVJam?.snapshot()?.song);
async function fresh(t) {
  const context = await browser.newContext({ viewport:{width:1366,height:768}, permissions:[] });
  t.after(() => context.close());
  const p = await context.newPage();
  p.setDefaultTimeout(20000);
  const errors = [];
  p.on('pageerror', e => errors.push(e.message));
  t.after(() => assert.deepEqual(errors,[]));
  await p.addInitScript(() => {
    localStorage.setItem('interval.tour.v1','done');
    Object.defineProperty(navigator, 'mediaDevices', {value:undefined});
  });
  await p.goto(base + '#/jam', {waitUntil:'domcontentloaded'});
  await ready(p);
  return p;
}
async function seed(p, multi) {
  return p.evaluate(multi => {
    const j = document.querySelector('.iv-jam').__jam, B = IntervalBand;
    const song = structuredClone(j.song());
    song.title = 'December verse';
    song.tags = ['night','draft'];
    song.edited = true;
    song.sections[0].chords = ['I','V','vi','IV'].map(x => [B.chordOf(x)]);
    song.sections[0].bars = 4;
    if (multi) song.sections.push({...structuredClone(song.sections[0]), id:'chorus', name:'Chorus'});
    B.saveSong(B.songId,song);
    j.selectSection(multi ? 1 : 0);
    j.seek(2);
    B.setPlayer('bass',{vol:0.23});
    B.setRig('british_crunch');
    B.setPrefs({room:0.14});
    B.setArc('swell');
    return IntervalStore.exportText();
  },multi);
}
const state = p => p.evaluate(() => {
  const j = document.querySelector('.iv-jam').__jam, B = IntervalBand;
  return {snap:IVJam.snapshot(), chord:j.pos.chord, start:j.startAt, players:B.prefs.players,room:B.prefs.room};
});
async function circle(p) {
  await p.evaluate(() => location.hash = '#/fretboard/keys');
  await p.click('[data-cf-lock="1"]');
  for (const pc of [0,5,7,0]) await p.click('[data-cf-ch="' + pc + '"]');
  await p.click('[data-cf-send-jam]');
  await p.waitForSelector(key('receipt-undo'));
}
async function reject(p, store) {
  await p.evaluate(store => {
    const put = Storage.prototype.setItem;
    Storage.prototype.setItem = function(k,v) {
      if (k === store) throw new DOMException('test','QuotaExceededError');
      return put.call(this,k,v);
    };
    window.allowWrites = () => Storage.prototype.setItem = put;
  },store);
}
async function reload(p) {
  await p.reload({waitUntil:'domcontentloaded'});
  await ready(p);
}
test('rig save keeps the name and tweak on rejection, retries, restores and undoes', async t => {
  const p = await fresh(t);
  const store = 'iv.userRigs.v1';
  await p.evaluate(() => document.querySelector('.iv-jam').__jam.openTray('band'));
  await p.waitForSelector(key('rig-save'));
  await p.evaluate(() => IntervalBand.tweakRig('post.eq9.4',2));
  await reject(p,store);
  await p.click(key('rig-save'));
  const name = p.locator(key('rig-save-name'));
  await name.fill('Evening loop');
  await name.press('Enter');
  assert.equal(await name.isVisible(),true);
  assert.equal(await name.inputValue(),'Evening loop');
  assert.equal(await p.evaluate(() => IntervalBand.getRigState().post.eq9[4]),2);
  assert.ok(await p.locator(key('rig-save-error')).isVisible());
  await p.click(key('rig-tweak-toggle'));
  assert.equal(await name.inputValue(),'Evening loop','a rack repaint must retain the failed draft');
  assert.ok(await p.locator(key('rig-save-error')).isVisible());
  await p.evaluate(() => allowWrites());
  await p.click(key('rig-save-confirm'));
  await name.waitFor({state:'hidden'});
  await reload(p);
  const read = () => p.evaluate(k => IntervalStore.getJSON(k)?.user_evening_loop?.post.eq9[4],store);
  assert.equal(await read(),2);
  const backup = await p.evaluate(() => IntervalStore.exportAll());
  assert.ok(backup.keys[store]);
  const restore = async b => {
    assert.equal(await p.evaluate(b => IntervalStore.stage(IntervalStore.read(JSON.stringify(b)).backup),b),true);
    await reload(p);
  };
  const old = structuredClone(backup);
  delete old.keys[store];
  await restore(old);
  assert.equal(await read(),2);
  await p.evaluate(k => localStorage.removeItem(k),store);
  await restore(backup);
  assert.equal(await read(),2);
  assert.equal(await p.evaluate(() => IntervalStore.undo()),true);
  await reload(p);
  assert.equal(await read(),undefined);
});
test('keep and recover a Circle sketch across sessions without a microphone', async t => {
  const p = await fresh(t);
  await seed(p,true);
  const original = await state(p);
  await circle(p);
  assert.match(await p.innerText(key('jam-preview')),/C – F – G – C/);
  await p.click(key('jam-audition'));
  await p.waitForFunction(() => IntervalBand.previewing === 'handoff');
  await p.click(key('jam-audition'));
  assert.equal(await p.evaluate(() => IntervalBand.playing), false);
  await reject(p,'interval.band.v1');
  await p.click(key('jam-keep'));
  assert.deepEqual(await state(p),original);
  await p.evaluate(() => allowWrites());
  await p.click(key('jam-keep'));
  const kept = await state(p);
  assert.notEqual(kept.snap.songId,original.snap.songId);
  assert.deepEqual(kept.snap.song.sections[0].chords.map(x=>x[0].root),[0,5,7,0]);
  await reload(p);
  assert.deepEqual(await state(p),kept);
  await p.evaluate(() => {
    const audio = document.querySelector('.iv-jam').__jam.api.audio;
    const play = audio.audition.bind(audio);
    window.chordPitches = [];
    audio.audition = (notes, options) => {
      window.chordPitches.push([...new Set(notes.map(n => n % 12))].sort((a,b) => a-b));
      return play(notes,options);
    };
  });
  await p.click('[data-k="jam-mode:write"]');
  await p.click(key('jam-bar-1'));
  await p.click(key('ivs-qual-min'));
  assert.equal((await state(p)).snap.song.sections[0].chords[1][0].q,'min');
  assert.deepEqual(await p.evaluate(() => chordPitches.slice(-2)), [[0,5,9],[0,5,8]]);
  const variation = await state(p);
  await reload(p);
  assert.deepEqual(await state(p),variation);
  await p.click(key('jam-undo'));
  await reload(p);
  assert.deepEqual(await state(p),original);
  const next = await p.context().newPage();
  await next.goto(base+'#/jam',{waitUntil:'domcontentloaded'});
  await ready(next);
  await next.evaluate(id => document.querySelector('.iv-jam').__jam.openSong(id),kept.snap.songId);
  assert.deepEqual((await state(next)).snap.song,variation.snap.song);
});
test('chord loops use the selected section, current band and exact changes through preview, Apply and Undo', async t => {
  const p = await fresh(t);
  await seed(p,true);
  const before = await state(p);
  await p.click(key('ivs-song'));
  await p.click(key('ivtb-more-filters'));
  await p.click(key('ivtb-mood-dreamy'));
  await p.waitForSelector('[data-k*="synthwave-dreamwave"]');
  await p.click(key('ivtb-job-swap'));
  await p.click(key('ivtb-swap-chords'));
  const loop = key('ivtb-swapitem-chords-lushpair');
  await p.waitForSelector(loop);
  assert.match(await p.innerText(loop), /Dreamy.*2 chords/);
  await p.click(key('ivtb-mood-two-chords'));
  const rows = await p.locator('[data-k^="ivtb-swapitem-chords-"]').allInnerTexts();
  assert.ok(rows.length > 2 && rows.every(row => row.includes('2 chords')));
  await p.fill(key('ivj-tl-q'),'dreamy two chords');
  const hear = key('ivtb-hear-chords-lushpair');
  await p.click(hear);
  await p.waitForFunction(()=>IntervalBand.previewing==='chords:lushpair');
  const preview = await p.evaluate(()=>IntervalBand.current().song);
  assert.equal(preview.sections.length,1);
  assert.equal(preview.sections[0].name,'Chorus');
  assert.equal(preview.sections[0].bars,4);
  assert.equal(preview.band.bass.vol,0.23);
  assert.equal(preview.room,0.14);
  assert.equal(preview.rigId,'british_crunch');
  assert.equal(preview.tempo,before.snap.tempo);
  assert.equal(await p.innerText(hear),'Stop');
  await p.click(hear);
  await p.waitForFunction(()=>!IntervalBand.playing);
  assert.deepEqual((await state(p)).snap.song,before.snap.song);
  await p.click(loop);
  await p.click(key('ivtb-diff-apply'));
  const after = await state(p);
  assert.deepEqual(after.snap.song.sections[0],before.snap.song.sections[0]);
  assert.deepEqual(after.snap.song.sections[1].chords,preview.sections[0].chords);
  await p.click(key('receipt-undo'));
  assert.deepEqual((await state(p)).snap.song,before.snap.song);
});
// Hold the band at its asynchronous loading boundary. A stop must invalidate
// the outstanding request before the player leaves the selection.
async function delayedPreviews(p) {
  await p.evaluate(() => {
    const B = IntervalBand;
    let active;
    window.loads = [];
    window.started = [];
    B.previewTrack = spec => new Promise(resolve => {
      const request = active = {};
      loads.push(() => {
        if (request === active) started.push(spec.id);
        resolve(request === active);
      });
    });
    B.stop = () => { active = null; };
  });
}
test('Cancel stops a chord preview even before the first bar loads', async t => {
  const p = await fresh(t);
  await seed(p,true);
  const original = await state(p);
  await delayedPreviews(p);
  await p.click(key('ivs-song'));
  await p.click(key('ivtb-job-swap'));
  await p.click(key('ivtb-swap-chords'));
  await p.fill(key('ivj-tl-q'),'minordescent3');
  await p.click(key('ivtb-swapitem-chords-minordescent3'));
  const hear = key('ivtb-hear-chords-minordescent3');
  await p.click(hear);
  await p.click(key('ivtb-diff-cancel'));
  assert.deepEqual(await p.evaluate(() => { loads[0](); return started; }),[]);
  assert.equal(await p.getAttribute(hear,'aria-pressed'),'false');
  assert.deepEqual(await state(p),original);
});
test('switching parts or closing the track sheet cancels loading beat, band and strum previews', async t => {
  const p = await fresh(t);
  await seed(p,true);
  const original = await state(p);
  await delayedPreviews(p);
  await p.click(key('ivs-song'));
  await p.click(key('ivtb-job-swap'));
  for (const kind of ['beat','band','strum']) {
    await p.click(key('ivtb-swap-'+kind));
    const hear = p.locator('.ivtb-cardwrap [data-k^="ivtb-hear-"]').first();
    await hear.click();
    assert.equal(await hear.getAttribute('aria-pressed'),'true',kind);
  }
  // Finish the loads inside the gap between dismissal and the queued close event.
  assert.deepEqual(await p.evaluate(() => {
    document.querySelector('[data-k="ivj-track-close"]').click();
    loads.forEach(f => f());
    return {count:loads.length, started};
  }),{count:3, started:[]});
  await p.waitForSelector(key('ivtb-job-swap'), {state:'hidden'});
  assert.deepEqual(await state(p),original);
});
test('restarting the same track ignores a late completion and restoring a version cancels its replacement', async t => {
  const p = await fresh(t);
  await seed(p,true);
  const original = await state(p);
  await delayedPreviews(p);
  await p.click(key('ivs-song'));
  await p.click(key('ivtb-save-ver'));
  await p.waitForSelector('[data-k^="ivtb-ver-ver-"]');
  const hear = p.locator('[data-k^="ivtb-hear-v2-"]').first();
  await hear.click();
  assert.equal(await hear.getAttribute('aria-pressed'),'true');
  await hear.click();
  await hear.click();
  await p.evaluate(() => loads[0]());
  assert.equal(await hear.getAttribute('aria-pressed'),'true');
  await p.click('[data-k^="ivtb-ver-ver-"]');
  assert.deepEqual(await p.evaluate(() => { loads[1](); return started; }),[]);
  assert.deepEqual(await state(p),original);
});
test('phone chord swaps show whole cycles and preserve split bars across the catalogue', async t => {
  const p = await fresh(t);
  await p.setViewportSize({width:390,height:844});
  await seed(p,true);
  await p.click(key('ivs-song'));
  await p.click(key('ivtb-job-swap'));
  await p.click(key('ivtb-swap-chords'));
  await p.fill(key('ivj-tl-q'),'minordescent3');
  const row = key('ivtb-swapitem-chords-minordescent3');
  await p.waitForSelector(row);
  const result = await p.evaluate(()=>{
    const j=document.querySelector('.iv-jam').__jam, B=IntervalBand;
    const song=structuredClone(j.song()), bad=[];
    for (const p of B.library) {
      const plan=j.sectionChanges(song,B.ivForm(p),true);
      if (!plan.bars || plan.bars>32 || plan.bars%p.bars.length ||
          plan.chords.some((bar,i)=>JSON.stringify(bar)!==JSON.stringify(p.bars[i%p.bars.length]))) bad.push(p.id);
    }
    const card=document.querySelector('.ivtb-cardwrap.is-loop');
    const hear=card.querySelector('.ivtb-act').getBoundingClientRect();
    return {bad,count:B.library.length,hit:Math.min(hear.height,hear.width),overflow:card.scrollWidth-card.clientWidth};
  });
  assert.ok(result.count>=169);
  assert.deepEqual(result.bad,[]);
  assert.ok(result.hit>=44 && result.overflow<=1,JSON.stringify(result));
  await p.click(row);
  assert.match(await p.innerText(key('ivtb-diff')),/4 → 3 bars/);
  await p.click(key('ivtb-diff-apply'));
  assert.equal((await state(p)).snap.song.sections[1].bars,3);
  await p.click(key('receipt-undo'));
  assert.equal((await state(p)).snap.song.sections[1].bars,4);
});
test('failed version retains exact draft, retry and backup restore', async t => {
  const p = await fresh(t);
  await seed(p,true);
  const original = await state(p);
  await p.click(key('ivs-song'));
  await p.evaluate(() => {
    const api = document.querySelector('.iv-jam').__jam.api;
    window.notices = [];
    const announce = api.announce.bind(api);
    api.announce = text => { notices.push(text); announce(text); };
  });
  await reject(p,'interval.trackBrowser.v1');
  await p.click(key('ivtb-save-ver'));
  await p.waitForSelector(key('ivtb-save-error'));
  assert.equal(await p.evaluate(() => notices.some(s => /^Saved/.test(s))),false);
  assert.equal(await p.locator(key('ivtb-save-ver-now')).count(),0);
  assert.equal(await p.evaluate(() => IntervalStore.getJSON('interval.trackBrowser.v1')?.versions?.length || 0),0);
  await p.evaluate(() => { allowWrites(); IntervalBand.setPlayer('bass',{vol:0.89}); });
  await p.click(key('ivtb-retry-save'));
  await p.waitForSelector('[data-k^="ivtb-ver-ver-"]');
  await reload(p);
  const backup = await p.evaluate(() => IntervalStore.exportText());
  await p.evaluate(() => localStorage.clear());
  await reload(p);
  assert.equal(await p.evaluate(b => IntervalStore.stage(IntervalStore.read(b).backup),backup),true);
  await reload(p);
  await p.click(key('ivs-song'));
  await p.click(key('ivtb-qtab-versions'));
  await p.click('[data-k^="ivtb-ver-ver-"]');
  await reload(p);
  assert.deepEqual(await state(p),original);
  const history = await p.evaluate(async () => {
    const jam = document.querySelector('.iv-jam').__jam;
    await jam.ensureTrackBrowser();
    const V = IntervalTrackBrowser;
    const first = V.readStore().versions[0];
    for (let i=2;i<=16;i++) V.saveVersionSnapshot(jam,'Version '+i);
    const last = V.saveVersionSnapshot(jam,'Version 17');
    return [last.evicted?.id === first.id, V.readStore().versions.length, V.readStore().versions.at(-1).name];
  });
  assert.deepEqual(history,[true,16,'Version 2']);
});
test('Library and deep links leave no changes when interrupted, two B03 reveals give no credit', async t => {
  const p = await fresh(t);
  await seed(p,true);
  const original = await state(p);
  await p.evaluate(() => location.hash = '#/jam/vamp-dorian?key=D&scale=dorian&from=library');
  await p.waitForSelector(key('jam-preview'));
  await p.click(key('receipt-undo'));
  assert.deepEqual(await state(p),original);
  await p.evaluate(() => location.hash = '#/jam?key=G&tempo=124&meter=3/4&bars=I%20IV%20V%20I');
  await p.waitForSelector(key('jam-preview'));
  await p.evaluate(() => {
    const q = k => document.querySelector('[data-k="'+k+'"]').click();
    q('jam-audition');
    q('jam-discard');
  });
  await p.waitForFunction(() => !IntervalBand.isLoading() && !IntervalBand.playing);
  await reload(p);
  assert.deepEqual(await state(p),original);
  await p.evaluate(() => location.hash = '#/library/B03');
  const check = p.locator('details.iv-check summary').first();
  await check.click();
  await p.waitForFunction(() => IVSRS.read().items['reading:B03']?.revealCount === 1);
  await check.click();
  await check.click();
  await p.waitForFunction(() => IVSRS.read().items['reading:B03']?.revealCount === 2);
  assert.equal(await p.evaluate(() => IVSRS.read().items['reading:B03'].right),0);
});
for (const control of ['receipt-undo','jam-undo']) {
  test('Circle → ' + control + ' → reload preserves selected song, section, bar and mix', async t => {
    const p = await fresh(t);
    await seed(p,control === 'jam-undo');
    const original = await state(p);
    await circle(p);
    const stored = await p.evaluate(() => IntervalStore.getJSON('interval.band.v1'));
    assert.deepEqual(stored.songs[original.snap.songId], original.snap.song, 'pending handoff wrote the original');
    await p.click(key(control));
    await reload(p);
    assert.deepEqual(await state(p),original);
  });
}
