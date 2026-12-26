const assert = require('node:assert/strict');
require('./pc-browser.cjs')(async (p,ready) => {
  async function settled() {
    await ready();
    await p.waitForFunction(() => stage.library && stage.words && stage.catalogue);
    await p.evaluate(() => new Promise(done => requestAnimationFrame(() => requestAnimationFrame(() => done()))));
  }
  await settled();
  const view = () => p.evaluate(() => [stage.song.id,stage.state.pos,stage.state.tempo,stage.state.box,stage.state.tonic,stage.ui.section,!!stage.song.only,!!stage.going()]);
  await p.evaluate(() => {
    stage.open(null);
    stage.openSong(stage.list.find(x => x.id === 'v2:four-chords-g'));
    stage.song.only = true;
    stage.change({tempo:74,box:1,pos:2});
  });
  const saved = await view();
  await p.reload(); await settled();
  assert.deepEqual(await view(),saved, 'restore a stopped song and the neck');
  await p.evaluate(()=>stage.loopBars(1,2));
  await p.waitForFunction(()=>stage.band.playing());
  await p.evaluate(()=>{stage.halt();stage.change({pos:1,tempo:67})});
  const loop = await view();
  assert.match(loop[0],/^bars:/);
  await p.reload(); await settled();
  assert.deepEqual(await view(),loop,'rebuild the selected bars silently');
  await p.evaluate(()=>stage.leave());
  assert.deepEqual(await view(),saved, 'leave the passage for the original view');
  const url = p.url();
  await p.goto(url+'&song=v2:blues-shuffle'); await settled();
  assert.equal((await view())[0],'v2:blues-shuffle','an explicit song wins');
  console.log('Reopen · stopped song, loop, original view and direct link');
});
