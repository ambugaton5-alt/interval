'use strict';
// node tools/speed.cjs [query]   how soon a new board shows, is clean, is ready to light up, and is finished
const { open } = require('./chrome.cjs'), nap = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const [qs = '', w = '3440', h = '1440'] = process.argv.slice(2), c = await open(`http://127.0.0.1:41760/engine.html?mute&only&${qs}`, { w: +w, h: +h }); for (let i = 0; i < 200; i++) { if (await c.eval('document.body.dataset.ready').catch(() => false)) break; await nap(100); }
  await nap(1500); const r = await c.eval(`(async()=>{const out=[],nap=()=>new Promise(r=>requestAnimationFrame(r));for(const o of [{root:9,chord:'0,3,7'},{root:5,chord:'0,4,7,11'},{root:7,labels:'degrees'}]){const m=make(o),t=performance.now(),e={pieces:0};const f0=face.stat.frames.length;face.set(...m);e.make=performance.now()-t;let b=face.next||face.cur;e.pieces=b.pieces.length;while(face.cur!==b)await nap();e.first=performance.now()-t;while(b.shown<24)await nap();e.clean=performance.now()-t;while(!b.glows.every(j=>j.have>=face.FIRST))await nap();e.lights=performance.now()-t;while(b.c<128)await nap();e.fine=performance.now()-t;while(!face.settled&&performance.now()-t<60000)await nap();e.done=performance.now()-t;for(const k in e)e[k]=Math.round(e[k]);out.push(e)}return out})()`);
  console.table(r); console.log(await c.eval('JSON.stringify({cost:face.cost,trace:face.stat.trace,show:face.stat.show})')); console.log(c.log.join('\n')); await c.close();
})();
