'use strict';
// node tools/look.cjs <name> [query] [paths] [w,h] [js to run before each picture;;another]   pictures of the engine alone, one per piece of js. PORT env
const { open } = require('./chrome.cjs'), path = require('path'), nap = ms => new Promise(r => setTimeout(r, ms));
(async () => { const [name, qs = '', paths = '150', size = '3440,1440', js = ''] = process.argv.slice(2), [w, h] = size.split(',').map(Number), t0 = Date.now();
  const c = await open(`http://127.0.0.1:${process.env.PORT || 41765}/${process.env.PAGE?'?mute&':'engine.html?mute&only&root=7&chord=0,4,7,10&'}${qs}`, { w, h }); let up = false; for (let i = 0; i < 300 && !(up = await c.eval(process.env.PAGE?'!!window.page&&!!window.face?.cur?.shown&&face.paper===1':'!!document.body.dataset.ready&&!!face.cur&&face.paper===1').catch(() => 0)); i++) await nap(100);
  if (!up) { console.log('never ready', await c.eval('document.body.dataset.error||""').catch(() => ''), c.log.slice(0, 12).join('\n')); await c.close(); process.exit(2); }
  await c.eval("face.dev.lost.then(i=>console.error('LOST CARD '+i.reason+' '+i.message));0");
  for (let i = 0; i < 600 && !await c.eval(`face.cur.shown>=${paths}`); i++) await nap(150); const all = js.split(';;'); for (let i = 0; i < all.length; i++) { if (all[i]) await c.eval(all[i]); await nap(350); await c.shot(path.join(__dirname, `../out/${name}${all.length > 1 ? '-' + i : ''}.png`)); }
  if (c.log.some(l => l.includes('LOST CARD'))) { console.log('the graphics card was reset'); await c.close(); process.exit(2); }
  console.log(((Date.now() - t0) / 1000).toFixed(1) + ' s, paths ' + await c.eval('face.cur.shown') + ', ' + await c.eval('face.ppm.toFixed(1)') + ' px/mm', c.log.slice(0, 12).join('\n').slice(0, 3000)); await c.close(); })();
