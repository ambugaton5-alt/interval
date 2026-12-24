// Practice, the saved chart and a named version must agree on the band.
// Use a disposable origin and the actual Jam controls, including a refused write.
const {test} = require('node:test');
const assert = require('node:assert/strict');
const {once} = require('node:events');
const {spawn} = require('node:child_process');
const path = require('node:path');
const {chromium} = require('playwright');

const key = name => '[data-k="' + name + '"]';
const version = '[data-k^="ivtb-ver-ver-"]';
const snapshot = p => p.evaluate(() => IVJam.snapshot());
const savedSongs = p => p.evaluate(() => IntervalStore.getJSON('interval.band.v1').songs);
async function reload(p) {
  await p.evaluate(() => IntervalBand.settled());
  await p.reload({waitUntil:'domcontentloaded'});
  await p.waitForSelector(key('jam-response'));
}
async function refuseKeep(p) {
  await p.evaluate(() => {
    const put = Storage.prototype.setItem;
    Storage.prototype.setItem = function (k, v) {
      if (k === 'interval.band.v1') throw new DOMException('test','QuotaExceededError');
      return put.call(this,k,v);
    };
    window.allowKeep = () => Storage.prototype.setItem = put;
  });
  await p.click(key('jam-keep'));
  await p.getByText('Couldn’t save this song',{exact:true}).first().waitFor();
  await p.evaluate(() => allowKeep());
}

test('Practice keeps Trade through a rejected write, reload, version recall and Undo', async t => {
  const server = spawn(process.execPath,['dev/tools/serve.mjs','0'],{
    cwd:path.resolve(__dirname,'../..'),windowsHide:true
  });
  t.after(() => server.kill());
  const base = (await once(server.stdout,'data'))[0].toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0];
  const browser = await chromium.launch({channel:'chrome',args:['--mute-audio','--disable-webgl']});
  t.after(() => browser.close());
  const p = await browser.newPage({serviceWorkers:'block',viewport:{width:390,height:844},hasTouch:true});
  const errors = [];
  p.on('pageerror', e => errors.push(e.message));
  t.after(() => assert.deepEqual(errors,[]));
  await p.addInitScript(() => localStorage.setItem('interval.tour.v1','done'));
  await p.goto(base+'#/jam');

  const tap = name => p.click(key(name));
  const pressed = async name => assert.equal(await p.getAttribute(key(name),'aria-pressed'),'true',name);
  await tap('jam-mode:write');
  await tap('jam-spice:1');
  await tap('jam-mode:play');
  await tap('jam-response');
  await tap('response-responsive');
  await tap('response-variation-2');
  await tap('response-done');
  const before = await snapshot(p);
  const originals = await savedSongs(p);
  assert.equal(before.spice,1);

  await p.evaluate(() => location.hash='/library/practice?step=repeat');
  await tap('study-band');
  await p.waitForSelector('.is-band');
  await tap('jam-response');
  await pressed('response-guide-on');
  await tap('response-trade');
  await tap('response-turn-4');
  await tap('response-space-2');
  await tap('response-done');
  await refuseKeep(p);
  assert.deepEqual(await savedSongs(p),originals);
  assert.deepEqual(await snapshot(p),before,'a failed save must leave the original setup active');
  await tap('jam-response');
  await pressed('response-trade');
  await pressed('response-turn-4');
  await tap('response-done');
  await tap('jam-keep');
  await p.waitForSelector('.is-band',{state:'detached'});
  const kept = await snapshot(p);
  assert.notEqual(kept.songId,before.songId);
  assert.equal(kept.spice,0);
  assert.equal(kept.song.spice,undefined,'As written is not a permanent harmony override');
  assert.equal(kept.response?.v,1);
  assert.equal(kept.response.study,true);
  assert.equal(kept.response.choice.mode,'trade');
  assert.equal(kept.response.choice.turn,4);
  assert.equal(kept.response.choice.space,2);
  assert.equal(kept.response.choice.revision,undefined);
  assert.equal(kept.response.button,undefined);

  await reload(p);
  assert.deepEqual((await snapshot(p)).response,kept.response);
  assert.equal(await p.evaluate(() => !!IntervalBand.playing),false);
  // Recovered controls must work on first Play without opening the sheet.
  await tap('jam-play');
  await p.waitForFunction(() => {
    const turn = IntervalBand.position()?.mark?.response;
    return turn?.mode==='trade' && turn.span===4 && turn.turn==='Keys' &&
      document.querySelector('[data-k="jam-response"]').textContent.includes('Keys');
  }, null, {timeout:45000});
  await tap('jam-play');
  await tap('jam-mode:write');
  await tap('jam-spice:1');
  assert.equal((await snapshot(p)).spice,1);
  await tap('jam-mode:play');
  await tap('jam-undo');
  assert.equal((await snapshot(p)).spice,0);

  await tap('ivs-song');
  await tap('ivtb-save-ver');
  await p.waitForSelector(version);
  await reload(p);
  await tap('jam-response');
  await tap('response-turn-2');
  await tap('response-space-0');
  await tap('response-steady');
  await tap('response-guide-on');
  await tap('response-done');
  const altered = (await snapshot(p)).response;
  assert.equal(altered.choice.guide,true);
  await tap('ivs-song');
  await tap('ivtb-qtab-versions');
  await p.click(version);
  await p.waitForSelector('[data-sheet="ivj-track"]',{state:'hidden'});
  assert.deepEqual((await snapshot(p)).response,kept.response);
  await tap('jam-response');
  await tap('response-variation-0');
  await pressed('response-turn-4');
  await pressed('response-space-2');
  await tap('response-done');

  await tap('jam-undo');
  assert.deepEqual((await snapshot(p)).response,altered);
  await tap('jam-undo');
  const restored = await snapshot(p);
  assert.equal(restored.songId,before.songId);
  assert.deepEqual(restored.song,before.song);
  assert.equal(restored.spice,1);
  assert.equal(restored.response.choice.mode,'responsive');
  assert.equal(restored.response.choice.variation,2);
  const after = await savedSongs(p);
  for (const [id,song] of Object.entries(originals)) assert.deepEqual(after[id],song);
  assert.ok(after[kept.songId],'Undo keeps the new song available');
});
