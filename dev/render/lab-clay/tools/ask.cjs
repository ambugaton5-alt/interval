'use strict';
// node tools/ask.cjs "<query>" "<script returning a value>" [wait: light paths a pixel]   runs a line inside the page
const { open } = require('./chrome.cjs'), nap = ms => new Promise(r => setTimeout(r, ms));
(async () => { const [qs, js, n = 0] = process.argv.slice(2), c = await open('http://127.0.0.1:41760/engine.html?mute&only&' + qs, { w: 3440, h: 1440 }); for (let i = 0; i < 100 && !await c.eval('!!document.body.dataset.ready&&!!face.cur').catch(() => 0); i++) await nap(100);
  const t = Date.now(); while (await c.eval('face.cur.c') < +n && Date.now() - t < 90000) await nap(200); console.log(JSON.stringify(await c.eval(js))); if (c.log.length) console.log(c.log.slice(0, 6).join('\n')); await c.close(); })();
