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
  const silent = async () => assert.equal(await p.evaluate(() =>
    !!(stage.going() || stage.band.busy() || stage.player.playing() || stage.atlas.playing)),false,'reopen quietly');
  for (const [button,id,win,tempo] of [['shard','bars',{a:2,z:6},67],['snote','line',{a:1,z:5},69]]) {
    await p.evaluate(win=>stage.loopBars(1,2,win),win);
    await p.waitForFunction(()=>stage.band.playing());
    await p.evaluate(tempo=>{stage.halt();stage.change({pos:1,tempo,box:1})},tempo);
    const passage = await view();
    await p.locator('[data-k='+button+']').first().click({timeout:5000});
    await p.waitForFunction(id=>stage.ex?.id===id,id);
    if (process.env.PLANT==='view') await p.evaluate(()=>stage.ui.back.state={...stage.ui.back.state,tempo:111});
    await p.reload(); await settled();
    assert.deepEqual(await p.evaluate(()=>stage.visit?.passage),{section:0,a:1,b:2,win},id+' restores exact beats');
    assert.deepEqual(await view(),passage,id+' restores the neck behind the exercise');
    assert.equal(await p.evaluate(()=>!!stage.ex),false);
    await silent();
    await p.evaluate(()=>stage.leave());
    assert.deepEqual(await view(),saved,id+' keeps the original song');
  }
  await p.evaluate(()=>stage.showIdea('circle',{tonic:'D',scale:'dorian'}));
  await p.reload(); await settled();
  await p.waitForFunction(()=>stage.ex?.id==='circle',null,{timeout:5000});
  assert.deepEqual(await p.evaluate(()=>[stage.state.tonic,stage.state.scale]),['D','dorian'],'preserve the atlas page');
  await silent();
  const url = p.url();
  await p.goto(url+'&song=v2:blues-shuffle'); await settled();
  assert.equal((await view())[0],'v2:blues-shuffle','an explicit song wins');
  console.log('Reopen · stopped song, loop, exact beats from Hard bars and One Note, original view, quiet atlas and direct link');
});
