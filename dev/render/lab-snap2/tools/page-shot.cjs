'use strict';
// node tools/page-shot.cjs <out.png> [query] [w,h] [js to run first]   the whole page with its controls
const { open } = require('./chrome.cjs'), nap = ms => new Promise(r => setTimeout(r, ms));
(async () => { const [out, qs = '', size = '3440,1440', js = ''] = process.argv.slice(2), [w, h] = size.split(',').map(Number), c = await open(`http://127.0.0.1:41760/?mute&${qs}`, { w, h }); for (let i = 0; i < 300 && !await c.eval('!!window.face?.cur').catch(() => 0); i++) await nap(100); if (js) await c.eval(js); for (let i = 0; i < 200 && !await c.eval('face.cur.shown>=100'); i++) await nap(200); await nap(500); await c.shot(out); console.log(c.log.slice(0, 5).join('\n')); await c.close(); })();
