const assert = require('node:assert/strict');
require('./pc-browser.cjs')(async page => {
  const cases = await page.evaluate(async () => {
    const over = await import('/dev/render/face/over.js'), band = stage.band;
    const track = { ...over.make({ tonic:'C',scale:'major',style:'rock' }), meter:'7/8', text:'| C Dm | G |', bpm:100 };
    const app = band.loop({ tonic:'C',scale:'major',tempo:100,meter:'7/8',bars:['I,ii','V'],title:'Part',name:'Split',style:'rock' });
    const chart = over.toPage(track,{id:'test',read:()=>true,title:'Passage'});
    const rows = [];
    for (const form of [track, {...app,meter:'7/8',next:{}}]) {
      if (!await band.play(form,{win:{a:5,z:8},countIn:true})) throw Error(band.reason());
      const start = performance.now(), seen = [], count = new Set(), next = [];
      while (performance.now()-start<6500 && seen.length<5) {
        const w = band.where();
        if (w?.counting) count.add(w.beat);
        else if (w) {
          const id = [w.bar,w.seg,w.beat,w.beats].join('.');
          if (seen.at(-1)!==id) {
            seen.push(id);
            const n = band.next();
            next.push([n?.bar,n?.seg]);
          }
        }
        await new Promise(r=>setTimeout(r,12));
      }
      band.stop();
      rows.push({seen,count:[...count],next});
    }
    return { rows, beats:chart.beats, pulse:chart.pulse };
  });
  assert.deepEqual([cases.beats,cases.pulse],[7,.5]);
  for (const row of cases.rows) {
    assert.deepEqual(row.count,[0,1,2,3,4,5,6]);
    assert.deepEqual(row.seen,['0.1.5.7','0.1.6.7','1.0.0.7','0.1.5.7','0.1.6.7']);
    assert.deepEqual(row.next,[[1,0],[1,0],[0,1],[1,0],[1,0]]);
  }
  console.log('New band, scale and app song in 7/8 · count seven and repeat beats six, seven, one');
});
