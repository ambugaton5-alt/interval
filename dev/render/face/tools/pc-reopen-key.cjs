const assert = require('node:assert/strict');
require('./pc-browser.cjs')(async (p,ready) => {
  async function settled() {
    await ready();
    await p.waitForFunction(() => stage.library && stage.words && stage.catalogue);
    await p.evaluate(() => new Promise(done => requestAnimationFrame(() => requestAnimationFrame(() => done()))));
  }
  const snapshot = () => p.evaluate(() => ({
    id:stage.song.id, key:stage.song.key, notes:stage.song.events.map(e=>e.symbol),
    tonic:stage.state.tonic, tempo:stage.state.tempo, pos:stage.state.pos, passage:stage.visit?.passage,
    playing:!!(stage.going() || stage.band.busy())
  }));
  await settled();
  for (const scale of [true,false]) {
    await p.evaluate(scale=>{
      stage.go('play');
      if (scale) stage.over.begin('C','major','rock');
      else stage.openSong(stage.list.find(x=>x.id==='v2:four-chords-g'));
    },scale);
    if (scale) await p.waitForFunction(()=>stage.band.playing());
    await p.evaluate(()=>stage.halt());
    const parent = await snapshot();
    await p.evaluate(()=>stage.loopBars(0,1,{a:2,z:6}));
    await p.waitForFunction(()=>stage.band.playing());
    await p.evaluate(()=>stage.halt());
    await p.keyboard.press('k');
    await p.getByRole('option',{name:'D',exact:true}).click({timeout:5000});
    if (!scale) await p.locator('[data-k=move]').click({timeout:5000});
    await p.keyboard.press('Escape');
    await p.evaluate(()=>stage.change({tempo:74,pos:1}));
    const loop = await snapshot();
    assert.equal(loop.key.tonic,'D');
    assert.deepEqual(loop.passage,{section:0,a:0,b:1,win:{a:2,z:6}});
    await p.reload(); await settled();
    assert.deepEqual(await snapshot(),loop,(scale?'scale':'song')+' passage reopens quietly in D');
    if (scale) {
      await p.keyboard.press('Escape');
      assert.deepEqual(await snapshot(),parent,'leaving restores the original key, chords and tempo');
    } else {
      // The saved position must still match a real chord after transposing.
      await p.evaluate(()=>stage.song.events[stage.state.pos].symbol='stale');
      await p.reload(); await settled();
      assert.deepEqual(await snapshot(),parent,'stale chord falls back to the original song');
    }
  }
  console.log('Reopen · transposed scale and song passages, exact beats, chords, tempo, original keys and stale chord fallback');
});
