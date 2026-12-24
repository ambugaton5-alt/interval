'use strict';
// node tools/time.cjs   how long the card takes for bare paper and for clay, one light path a pixel
const { open } = require('./chrome.cjs'), nap = ms => new Promise(r => setTimeout(r, ms));
(async () => { const c = await open('http://127.0.0.1:41760/engine.html?mute&only&' + (process.argv[2] || ''), { w: 3440, h: 1440 }); for (let i = 0; i < 100 && !await c.eval('!!document.body.dataset.ready&&!!face.cur').catch(() => 0); i++) await nap(100); await nap(300);
  console.log(await c.eval(`(async()=>{face.state.hold=true;await new Promise(r=>setTimeout(r,300));const o={};const T=face.test;for(const k of ['clay','one','glow','glows'])for(const n of [1,4,16])o[k+n]=(await T(k,n)).ms;return JSON.stringify(o)})()`)); console.log(c.log.join('\n')); await c.close(); })();
