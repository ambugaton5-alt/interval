// From checkout root with Playwright on NODE_PATH. No device input or persistent profile.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const { once } = require('node:events');
const { chromium } = require('playwright');
const { readFileSync } = require('node:fs');

test('Jam chart, playback and recovery in a fresh phone profile', { timeout: 150000 }, async t => {
  const server = spawn(process.execPath, ['dev/tools/serve.mjs','0'], { windowsHide:true });
  t.after(() => server.kill());
  const base = (await once(server.stdout,'data'))[0].toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0];
  const browser = await chromium.launch({ channel:'chrome', args:['--mute-audio','--disable-webgl'] });
  t.after(() => browser.close());
  const page = await browser.newPage({ viewport:{ width:375, height:667 }, serviceWorkers:'block' });
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.addInitScript(() => {
    localStorage.setItem('interval.tour.v1','done');
    localStorage.setItem('interval.prefs.v1', JSON.stringify({ volume:0 }));
  });
  await page.goto(base+'#/jam',{waitUntil:'domcontentloaded'});
  await page.waitForFunction(() => window.IVJam?.snapshot()?.song);
  const key = id => page.locator('[data-k="'+id+'"]:visible').first();
  await key('ivs-song').click();
  await key('ivtb-track-actions').click();
  await key('ivs-rename').click();
  const title = page.locator('dialog[open] [data-k=ivs-title]');
  await title.fill('Testing 123');
  await title.press('Enter');
  await page.waitForFunction(() => IVJam.snapshot().song.title === 'Testing 123');
  await page.waitForFunction(() => document.activeElement?.dataset.k === 'ivs-rename');
  assert.match(await key('ivtb-track-actions').innerText(), /Testing 123/);
  await page.keyboard.press('Escape');
  await page.waitForFunction(() => !document.querySelector('dialog[open]'));
  const result = await page.evaluate(async () => {
    const B = IntervalBand, j = document.querySelector('.iv-jam').__jam, theory = B.mods.theory;
    await Promise.all([B.ensureTracksV2(), B.mods.styles.ensureTurns()]);
    const tracks = (await (await fetch('tracks-v2.json')).json()).tracks;
    let changes = 0, checks = 0;
    function check(token, numeral, key) {
      const ctx = { tonic:B.ivTonic(key.tonic), scale:key.mode };
      const actual = j.readChord(token, numeral, ctx);
      const src = B.chordOf(token), expected = theory.chordPcs(src,key);
      if (String(actual.tones.map(t => t.pc)) !== String(expected)) throw Error(token+' tones in '+key.tonic);
      const notes = j.auditionChord(actual);
      const pcs = new Set(notes.map(m => m % 12));
      if (src.bass != null) {
        const bass = theory.mod12(theory.tonicPc(key)+src.bass);
        if (Math.min(...notes)%12 !== bass) throw Error(token+' bass');
        expected.push(bass);
      }
      if (!expected.every(pc => pcs.has(pc)) || pcs.size !== new Set(expected).size) throw Error(token+' pitches in '+key.tonic);
      checks++;
    }
    for (const track of tracks) {
      const s = B.buildTrackV2Song(track);
      for (const section of s.sections) {
        const form = B.ivForm({roman:B.sectionTokens(section).join(' '), mode:s.key.mode});
        form.full.forEach((token,i) => { check(token,form.bars[i],s.key); changes++; });
      }
    }
    for (const tonic of theory.TONICS) {
      for (const token of ['Vsus4','V','Iadd9','I','V/7','I5','ii7','Imaj9','V7#9'])
        check(token, B.ivNumeral(token,'major'), {tonic,mode:'major'});
    }
    j.editSong(s => {
      s.room = 0.17;
      s.sections[0].bars = 4;
      s.sections[0].chords = [['I'],['Vsus4','V'],['Iadd9'],['I']].map(bar => bar.map(B.chordOf));
    });
    const s = B.buildSong(j.song(), {});
    if (s.room !== 0.17) throw Error('Space overwritten');
    const labels = [...document.querySelectorAll('.iv-jam-rail .iv-jam-bar-n')].map(x=>x.textContent);
    for (const loop of [true,false]) {
      const probe = Object.create(B.transport);
      probe.opts = {from:0,loop,jump:j.cells()[2]};
      probe.cycle = 0;
      probe.build(s);
      if (Math.abs(probe.offsetSec - probe.arr.barSec*1.5)>1e-6) throw Error('Wrong half-bar');
      probe.cycle = 1;
      probe.build(s);
      if (probe.offsetSec !== 0) throw Error('Skipped the start of a repeat');
    }
    return {changes,checks,tracks:tracks.length,labels};
  });
  t.diagnostic(JSON.stringify(result));
  assert.ok(result.changes > 2000);
  assert.deepEqual(result.labels, ['1','2a','2b','3','4']);
  // Exercise the live gesture as well as the isolated arranger. The first
  // pass starts at the second half, without another count-in.
  await page.locator('.iv-dock.is-jam .iv-jam-play').click();
  await page.waitForFunction(() => IntervalBand.songPlaying);
  await key('jam-bar-2').click();
  await page.waitForFunction(() => IntervalBand.transport.opts?.jump?.half === 1);
  const output = await page.evaluate(() => {
    const B = IntervalBand, T = B.transport;
    const data = { bar:T.offsetSec / T.arr.barSec, count:T.opts.countIn, mute:T.outputGate.gain.value };
    B.setVolume(0.4);
    data.restored = [T.outputGate.gain.value, B.current().song.master, T.volume];
    B.setVolume(0);
    return data;
  });
  assert.ok(Math.abs(output.bar - 1.5) < 0.00001);
  assert.equal(output.count, 0);
  assert.equal(output.mute, 0);
  assert.deepEqual(output.restored,[1,1.6,0.4]);
  await page.locator('.iv-dock.is-jam .iv-jam-play').click();
  await page.waitForFunction(() => !IntervalBand.playing);
  await page.evaluate(() => {
    const j = document.querySelector('.iv-jam').__jam;
    window.restoreStorage = Storage.prototype.setItem;
    Storage.prototype.setItem = function(k,v) {
      if (k === 'interval.band.v1') throw new DOMException('refused','QuotaExceededError');
      return restoreStorage.call(this,k,v);
    };
    j.editSong(s => s.title='Still here');
  });
  const [download] = await Promise.all([page.waitForEvent('download'), key('jam-draft').click()]);
  const text = readFileSync(await download.path(),'utf8');
  assert.equal(await page.evaluate(str => IntervalStore.read(str).ok, text), true);
  const lib = JSON.parse(JSON.parse(text).keys['interval.band.v1']);
  assert.equal(lib.songs[lib.songId].title,'Still here draft');
  assert.ok(Object.values(lib.songs).some(s => s.title === 'Testing 123'));
  await page.evaluate(() => { Storage.prototype.setItem = restoreStorage; });
  await key('jam-retry').click();
  await key('jam-retry').waitFor({state:'detached'});
  assert.equal(await page.evaluate(() => IntervalStore.getJSON('interval.band.v1').songs[IntervalBand.songId].title),'Still here');
  await page.evaluate(() => {
    window.micCalls = 0;
    Object.defineProperty(navigator, 'mediaDevices', {value:{getUserMedia:async()=>{window.micCalls++; throw Error('no automatic input');}}});
    location.hash = '#/practice/land?level=2';
  });
  await page.waitForURL('**/#/fretboard/common');
  await page.locator('.iv-place-fretboard:visible .iv-ln-neck .udf-board:visible').first().waitFor();
  assert.equal(await page.evaluate(() => micCalls),0);
  assert.equal(await page.locator('[data-k=jam-wait-toggle]').count(),0);
  assert.deepEqual(errors,[]);
});
