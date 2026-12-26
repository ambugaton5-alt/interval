const assert = require('node:assert/strict');
require('./pc-browser.cjs')(async page => {
  const starts = await page.evaluate(async () => {
    const over = await import('/dev/render/face/over.js'), band = stage.band;
    const track = {...over.make({tonic:'C',scale:'major',style:'funk'}),text:'| C Dm | G |'};
    const app = band.loop({tonic:'C',scale:'major',tempo:75,meter:'4/4',bars:['I,ii','V'],title:'Split',name:'Part',style:'funk'});
    const rows = [];
    for (const form of [track, {...app,next:{}}]) {
      if (!await band.play(form, {section:0,bar:0,seg:1})) throw Error(band.reason());
      const s = band.ours.raw().segs[0];
      rows.push([s.start,s.bars[0].chords.map(x=>x.sym)]);
      band.stop();
    }
    return rows;
  });
  console.log(starts);
  for (const [at, chords] of starts) {
    assert.deepEqual(chords,['C','Dm']);
    assert.equal(at,3360);
  }
});
