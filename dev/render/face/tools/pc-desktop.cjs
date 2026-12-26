const assert = require('node:assert/strict');
const browser = require('./pc-browser.cjs');
browser(async p => {
  await p.waitForFunction(()=>stage.library && stage.words && stage.catalogue);
  await p.evaluate(()=>{
    stage.go('play');
    stage.openSong(stage.list.find(t=>t.id==='v2:four-chords-g'));
    stage.change({tempo:74});
  });
  const click = k => p.locator('[data-k="'+k+'"]').first().click({timeout:6000});
  await click('select-beats');
  await p.selectOption('[data-k=first-beat]','6');
  await p.selectOption('[data-k=last-beat]','10');
  await browser.shots(p,'loop');
  await click('play-beats');
  await p.waitForFunction(()=>stage.band.playing());
  await p.evaluate(()=>stage.halt());
  await click('shard');
  await p.waitForFunction(()=>stage.ex?.id==='bars');
  assert.equal(await p.evaluate(()=>stage.ex.called()),'Bars 2 and 3');
  await browser.shots(p,'hard');
  console.log('Loop beats · bars 2 and 3 to Hard bars at 74 bpm');
});
