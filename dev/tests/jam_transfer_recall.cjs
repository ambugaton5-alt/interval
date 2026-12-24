// The saved performance, the restored copy and the track sheet should
// agree even after the original copy's last chord has changed.
const {test} = require('node:test');
const assert = require('node:assert/strict');
const {once} = require('node:events');
const {spawn} = require('node:child_process');
const path = require('node:path');
const {chromium} = require('playwright');

const key = name => '[data-k="' + name + '"]';
const version = '[data-k^="ivtb-ver-ver-"]';
const snapshot = p => p.evaluate(()=>IVJam.snapshot());
const notes = p => p.evaluate(()=>window.chordTaps.at(-1));
const last = song => song.sections[0].chords[3][0];
const printed = p => p.locator('.ivj-pair [data-bar="3"] figure').evaluate(f =>
  f.dataset.midis.split(',').filter(Boolean).map(Number));

test('Clear Morning • edited chord, restored Trade copy and saved preview agree after reload',async t=>{
  const server = spawn(process.execPath,['dev/tools/serve.mjs','0'],{
    cwd:path.resolve(__dirname,'../..'),windowsHide:true
  });
  t.after(()=>server.kill());
  const base=(await once(server.stdout,'data'))[0].toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0];
  const browser=await chromium.launch({channel:'chrome',args:['--mute-audio','--disable-webgl']});
  t.after(()=>browser.close());
  const p=await browser.newPage({serviceWorkers:'block',viewport:{width:390,height:844},hasTouch:true});
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  t.after(()=>assert.deepEqual(errors,[]));
  await p.addInitScript(()=>localStorage.setItem('interval.tour.v1','done'));
  const tap=name=>p.click(key(name));

  await p.goto(base+'#/library/practice?step=transfer&ending=major');
  await tap('study-band');
  await tap('jam-keep');
  await p.waitForSelector('.is-band',{state:'detached'});
  const kept=await snapshot(p);
  assert.equal(kept.tempo,92);
  assert.equal(last(kept.song).q,'maj');
  assert.equal(kept.response.choice.mode,'steady');

  // The saved version has a different response from the initial Keep.
  await tap('jam-response');
  await tap('response-trade');
  await tap('response-turn-4');
  await tap('response-done');
  const trade=(await snapshot(p)).response;
  assert.equal(trade.choice.mode,'trade');
  assert.equal(trade.choice.turn,4);
  await tap('ivs-song');
  await tap('ivtb-save-ver');
  await p.waitForSelector(version);
  await p.keyboard.press('Escape');

  // Observe actual chord commands, forwarding each to the unchanged player.
  await p.evaluate(()=>{
    const audio=interval.api.audio, audition=audio.audition;
    window.chordTaps=[];
    audio.audition=function (pitches,...args) {
      window.chordTaps.push([...pitches]);
      return audition.call(this,pitches,...args);
    };
  });
  await tap('jam-bar-3');
  const playF=await notes(p), printF=await printed(p);
  await tap('jam-mode:write');
  await tap('jam-bar-3');
  const writeF=await notes(p);
  await tap('ivs-qual-min');
  const writeFm=await notes(p);
  await tap('jam-mode:play');
  await tap('jam-bar-3');
  const playFm=await notes(p), printFm=await printed(p);
  assert.equal(await p.evaluate(()=>window.chordTaps.length),4);
  const edited=await snapshot(p);
  assert.equal(edited.songId,kept.songId);
  assert.equal(last(edited.song).q,'min');

  await tap('ivs-song');
  await tap('ivtb-qtab-versions');
  await p.click(version);
  await p.waitForSelector('[data-sheet="ivj-track"]',{state:'hidden'});
  const restored=await snapshot(p);
  assert.notEqual(restored.songId,edited.songId);
  assert.equal(last(restored.song).q,'maj');
  assert.deepEqual(restored.response,trade);

  await p.evaluate(()=>IntervalBand.settled());
  await p.reload({waitUntil:'domcontentloaded'});
  await p.waitForSelector(key('jam-response'));
  const cold=await snapshot(p);
  assert.equal(cold.songId,restored.songId);
  assert.equal(await p.evaluate(()=>!!IntervalBand.playing),false);
  const saved=await p.evaluate(()=>IntervalStore.getJSON('interval.band.v1').songs);
  assert.deepEqual(saved[edited.songId],edited.song);
  assert.equal(last(saved[restored.songId]).q,'maj');

  // The unfiltered shelf only guarantees its first two personal songs.
  async function openYours() {
    await tap('ivs-song');
    const yours=p.locator(key('ivj-tl-g-yours'));
    if (!await yours.isVisible()) await tap('ivtb-more-filters');
    if (await yours.getAttribute('aria-pressed')!=='true') await yours.click();
  }
  // Load the other song first. Hear must audition the saved version's
  // response even while the selected song still has its original guide.
  await openYours();
  await tap('ivj-pre-song-'+edited.songId);
  await p.waitForSelector('[data-sheet="ivj-track"]',{state:'hidden'});
  const current=await snapshot(p);
  assert.equal(current.songId,edited.songId);
  await openYours();
  const hear='ivtb-hear-song-'+restored.songId;
  await tap(hear);
  await p.waitForFunction(id=>IntervalBand.previewing==='song:'+id && IntervalBand.position()?.mark,
    restored.songId,{timeout:45000});
  const preview=await p.evaluate(()=>{
    const turn=IntervalBand.position().mark.response;
    const song=IntervalBand.current().song;
    return [song.tempo,song.sections[0].chords[3][0].q,turn?.mode,turn?.span,turn?.turn];
  });
  await tap(hear);
  await p.waitForFunction(()=>!IntervalBand.playing);
  assert.deepEqual(await snapshot(p),current);

  const f=[53,57,60,65], fm=[53,56,60,65];
  assert.deepEqual({printF,writeF,playF,printFm,writeFm,playFm,
      stored:saved[restored.songId].jamResponse,reloaded:cold.response,preview},
    {printF:f,writeF:f,playF:f,printFm:fm,writeFm:fm,playFm:fm,
      stored:trade,reloaded:trade,preview:[92,'maj','trade',4,'Keys']});
});
