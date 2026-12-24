'use strict';
// SOFT=1 node tools/compile.cjs ["query"]   does the engine start? Prints what the browser complains about. About ten seconds.
const { open } = require('./chrome.cjs'), nap = ms => new Promise(r => setTimeout(r, ms));
(async () => { const c = await open('', { w: 320, h: 200 }); c.log.length = 0; await c.send('Page.navigate', { url: `http://127.0.0.1:${process.env.PORT || 41765}/engine.html?mute&only&root=7&chord=0,4,7,10&from=2&to=4&n=4&${process.argv[2] || ''}` }); let up = false;
  for (let i = 0; i < 150 && !up; i++) { up = await c.eval('!!window.face?.cur&&!!document.body.dataset.ready').catch(() => false); await nap(150); } if (up) { await nap(2500); up = !c.log.some(l => /error|EXCEPTION/i.test(l)); } console.log(up ? 'starts and draws' : 'FAULTY', c.log.slice(0, 6).join('\n').slice(0, 1500)); await c.close(); process.exitCode = up ? 0 : 1; })().catch(e => { console.log('failed ' + e.message.slice(0, 600)); process.exit(1); });
