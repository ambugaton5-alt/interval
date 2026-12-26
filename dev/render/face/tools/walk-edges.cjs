// The left edge of Old faithful and the pale swatches in the scale key.
const {chromium} = require(process.env.PW || 'playwright');
const assert = require('node:assert/strict'), states = require('./walk-states.cjs');
(async()=>{
  const b = await chromium.launch();
  try {
    const p = await b.newPage({viewport:{width:3440,height:1440},reducedMotion:'reduce'});
    await p.goto('http://127.0.0.1:'+(process.env.PORT||41760)+'/stage.html?flat&mute&song=v2:four-chords-g&day');
    await p.waitForFunction(()=>window.stage?.library && stage.glossary && stage.band.ready());
    await p.evaluate(()=>stage.go('play'));
    const check = async (fn, fault) => {
      assert(await p.evaluate(fn));
      const tag = await p.addStyleTag({content:fault});
      assert(!await p.evaluate(fn), 'missed '+fault);
      await tag.evaluate(e=>e.remove());
      assert(await p.evaluate(fn));
    };
    await states[0].run(p);
    await check(()=>{
      const swatches = [...document.querySelectorAll('.legend path')].filter(e=>e.getBoundingClientRect().width);
      return !!swatches.length && swatches.every(e=>getComputedStyle(e).stroke !== 'none');
    }, '.legend path {stroke:none!important}');
    await states.find(s=>s.id==='faithful').run(p);
    for (const night of [true,false]) {
      await p.evaluate(night=>stage.change({night}),night);
      await check(()=>{
        const e = document.querySelector('.pick_'), r = e.getBoundingClientRect();
        return r.width>0 && r.left>=0 && r.right<=innerWidth;
      }, '.pick_ {transform:translateX(-500px)!important}');
    }
    console.log('Day legend and both idle picks visible. Missing outline and displaced picks caught.');
  } finally {await b.close();}
})();
