const assert = require('node:assert/strict');
require('./pc-browser.cjs')(async p => {
  await p.waitForFunction(()=>stage.library && stage.catalogue);
  await p.evaluate(()=>{
    stage.go('play');
    stage.over.begin('D','dorian','funk');
  });
  await p.waitForFunction(()=>stage.band.isNew() && stage.band.playing(),null,{timeout:60000});
  const expected = await p.evaluate(async ()=>{
    const [bars] = await stage.band.ours.drumScore(stage.whole(),stage.state.tempo);
    return bars.slice(0,4).flatMap((bar,i)=>bar.filter(h=>h.lane==='K').map(h=>i*4+h.beat));
  });
  await p.locator('[data-k=srhythm]').click();
  await p.waitForFunction(()=>stage.ex?.id==='song-rhythm',null,{timeout:8000});
  const drawn = await p.evaluate(()=>{
    const m = stage.ex.shape(), kicks = m.lanes.filter(l=>l.voice==='drums.K');
    return kicks.flatMap(l=>l.slots.filter(s=>s.hit && !s.hit.miss).map(s=>s.x*m.beats));
  });
  if(process.env.PLANT==='kick') drawn.pop();
  assert.ok(expected.length>0);
  assert.equal(drawn.length,expected.length,'every written kick appears');
  assert.ok(drawn.every((b,i)=>Math.abs(expected[i]-b)<.13),'kick on the wrong subdivision');
  console.log('Scale track ·',drawn.length,'kick strokes match the Rhythm picture');
});
