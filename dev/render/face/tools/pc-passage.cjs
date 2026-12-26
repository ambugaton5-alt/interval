const assert = require('node:assert/strict');
require('./pc-browser.cjs')(async (p,ready)=>{
  const click = k => p.locator('[data-k="'+k+'"]').first().click({timeout:5000});
  const test = async () => {
    await p.waitForFunction(()=> stage.library && stage.words && stage.catalogue);
    await p.evaluate(()=>{
      stage.go('play');
      stage.openSong(stage.list.find(x=>x.id==='v2:four-chords-g'));
      stage.change({tempo:74});
    });
    await click('select-beats');
    await p.selectOption('[data-k=first-beat]','6');
    await p.selectOption('[data-k=last-beat]','10');
    await click('play-beats');
    await p.waitForFunction(()=>stage.band.playing());
    await p.evaluate(()=>stage.halt());
    const coordinates=()=>p.evaluate(()=>stage.visit.passage);
    const selection={section:0,a:1,b:2,win:{a:2,z:6}};
    assert.deepEqual(await coordinates(),selection);
    await click('snote');
    assert.deepEqual(await p.evaluate(()=>[stage.ex.id,stage.ex.win]),['line',selection.win]);
    await p.keyboard.press('Escape');
    await click('shard');
    await p.waitForFunction(()=>stage.ex?.id==='bars');
    const played=await p.evaluate(()=>{
      const {ease,plan,step}=stage.ex;
      return [step,ease.win,ease.bpm,plan(1).length/plan(1).secPerBeat];
    });
    assert.deepEqual(played.slice(0,3),['play',selection.win,74]);
    assert.ok(Math.abs(played[3]-4)<1e-6);
    await p.keyboard.press('Escape');
    await p.reload();await ready();
    await p.waitForFunction(()=>stage.visit?.passage);
    assert.deepEqual(await coordinates(),selection);
    assert.equal(await p.evaluate(()=>!!stage.going()),false);
    await p.keyboard.press('Escape');
    assert.equal(await p.evaluate(()=>stage.song.id),'v2:four-chords-g');
  };
  await test();
  console.log('Passage · picked beats 7–10 at 74 bpm, One Note, Hard bars, silent reload, parent');
});
