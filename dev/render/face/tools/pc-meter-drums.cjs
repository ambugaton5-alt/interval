// The new band writes in ticks. The chart's beat can be a quarter or a
// dotted quarter while the rhythm exercise counts some metres in eighths.
const assert = require('node:assert/strict');
require('./pc-browser.cjs')(async p => {
  const results = [];
  for (const [meter, beats] of [['6/8',2],['7/8',3.5],['9/8',3],['12/8',4],['15/8',5]]) {
    const written = await p.evaluate(async ([meter,beats]) => {
      if (stage.ex) stage.closeIdea();
      stage.open(null);
      const f = stage.band.loop({tonic:'C',scale:'major',meter,tempo:111,bars:['I','V'],title:'Test',name:'Part',style:'rock'});
      f.meter = meter; f.next = {};
      f.sections[0].bars = 2;
      f.sections[0].chords = f.sections[0].chords.slice(0,2);
      stage.openSong({id:'drums-'+meter,title:'Test',form:f,key:f.key,tempo:111});
      const [bars] = await stage.band.ours.drumScore(f,111);
      return bars.flatMap((list,i)=>list.map(h=>h.lane+' '+Math.round((h.beat+i*beats)*1680))).sort();
    },[meter,beats]);
    await p.locator('[data-k=srhythm]').click();
    await p.waitForFunction(()=>stage.ex?.id==='song-rhythm');
    const actual = await p.evaluate(() => {
      const plan = IntervalGroove.plan(stage.ex.forNote().doc);
      const ticks = s=>Math.round(s*plan.bpm/60*1680);
      return {length:ticks(plan.length),hits:plan.events.filter(e=>e.inst==='drums').map(e=>e.p+' '+ticks(e.t)).sort()};
    });
    assert.equal(actual.length,2*beats*1680,meter+' length');
    assert.ok(written.length);
    assert.deepEqual(actual.hits,written,meter+' drum attacks');
    results.push(meter);
  }
  console.log('New band · drum positions and durations match',results.join(', '));
});
