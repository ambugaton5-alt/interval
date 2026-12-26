'use strict';
// Start serve.mjs first. Verify what a player can see, including ancestor
// clipping. A box that fits the viewport can still be under the transport.
const assert = require('node:assert/strict');
const { chromium } = require(process.env.PW || 'playwright');
const tracks = require('./walk-states.cjs').slice(0,5);
function measureLine() {
  const e = document.querySelector('.strip>.why');
  if (!e?.textContent.trim() || !e.checkVisibility({opacityProperty:true,visibilityProperty:true})) return 'missing';
  const r = document.createRange(); r.selectNodeContents(e);
  for (const b of r.getClientRects()) {
    if (!b.width) continue;
    for (const x of [b.left+1,b.right-1]) for (const y of [b.top+3,b.bottom-3]) {
      if (!e.contains(document.elementFromPoint(x,y))) return 'covered or clipped';
    }
  }
  const g = document.createElement('canvas').getContext('2d'), s = getComputedStyle(e);
  g.font = s.fontWeight+' '+s.fontSize+' '+s.fontFamily;
  return g.measureText('H').actualBoundingBoxAscent < 18 ? 'too small' : 'visible';
}
(async()=>{
  const b = await chromium.launch({args:['--mute-audio']});
  const results = [];
  try {
    const p = await b.newPage({viewport:{width:3440,height:1440},reducedMotion:'reduce'});
    await p.goto('http://127.0.0.1:'+(process.env.PORT||41760)+'/stage.html?mute&flat&song=v2:four-chords-g');
    await p.waitForFunction(()=>window.stage?.library && stage.glossary && stage.band.ready());
    await p.evaluate(()=>stage.go('play'));
    for (const track of tracks) {
      await track.run(p);
      for (const night of [true,false]) {
        await p.evaluate(night=>stage.change({night}),night);
        await p.evaluate(()=>document.fonts.ready.then(()=>{}));
        results.push([track.id,night,await p.evaluate(measureLine)]);
      }
    }
    for (const css of ['visibility:hidden','clip-path:inset(100%)','font-size:10px']) {
      const fault = await p.addStyleTag({content:'.strip>.why{'+css+'!important}'});
      assert.notEqual(await p.evaluate(measureLine),'visible',css);
      await fault.evaluate(e=>e.remove());
    }
    console.table(results);
    assert(results.every(r=>r[2]==='visible'), 'Unreadable track explanation');
  } finally { await b.close(); }
})();
