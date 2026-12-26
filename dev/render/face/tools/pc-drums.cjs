const assert = require('node:assert/strict');
require('./pc-browser.cjs')(async p => {
  const checks = await p.evaluate(async () => {
    const { band } = stage;
    const over = await import('/dev/render/face/over.js');
    const track = { ...over.make({ tonic:'C', scale:'major', style:'funk' }), text:'| C Dm | G |', bpm:105 };
    const form = band.loop({tonic:'C',scale:'major',tempo:105,meter:'4/4',bars:['I,ii','V'],title:'Split',name:'Verse',style:'funk'});
    const app = { ...form, next:{}, sections:[...form.sections, { ...form.sections[0], id:'test2', name:'Bridge' }] };
    const results = [];
    for (const f of [track, app]) {
      const cold = await band.ours.drumScore(f,105);
      if (!await band.play(f, {tempo:105})) throw Error(band.reason());
      const b = band.ours.raw(), seg = b.segs[0];
      const hits = (await b.ask('events',{options:{only:['drums']}})).events;
      const doc = await band.ours.drumScore(f,105);
      const rows = doc.flat();
      const expected = rows.map((_,ci)=>{
        const bar=seg.bars.find(m=>m.ci===ci);
        return hits.filter(h=>h.t>=bar.at && h.t<bar.at+bar.len).map(h=>[h.t-bar.at,h.lane].join(':')).sort();
      });
      const serial = list => list.map(row=>row.map(h=>[Math.round(h.beat*1680),h.lane].join(':')).sort());
      results.push({total:hits.length, got:serial(rows), expected, cold:serial(cold.flat()), hot:doc.map(s=>s.length), playing:band.playing() && seg===b.segs[0]});
      band.stop();
    }
    const muted = await band.ours.drumScore({...track, quiet:{drums:true}},105);
    return {results,muted:muted.flat(2).length};
  });
  assert.equal(checks.muted,0);
  for (const [i,r] of checks.results.entries()) {
    assert.ok(r.playing && r.total>0 && r.got.flat().length>0);
    assert.deepEqual(r.got,r.expected);
    assert.deepEqual(r.cold,r.expected);
    assert.equal(r.hot.length,i+1);
    console.log('New band ·',r.got.flat().length,'drum hits across',r.hot.length,'sections, every beat and lane matched');
  }
});
