'use strict';
// node tools/ink.cjs <name> [query]   printed notes sounding beside a lit piece
const { open } = require('./chrome.cjs'), path = require('path'), nap = ms => new Promise(r => setTimeout(r, ms));
(async () => { const [name, qs = ''] = process.argv.slice(2), c = await open(`http://127.0.0.1:41760/engine.html?mute&only&root=7&chord=0,4,7,10&${qs}`, { w: 3440, h: 1440 }); for (let i = 0; i < 300 && !await c.eval('!!document.body.dataset.ready&&!!face.cur').catch(() => 0); i++) await nap(100);
  const l = await c.eval(`face.cur.all.map((p,i)=>[i,.6,p.s*32+p.f]).filter(x=>[2*32+2,3*32+2,1*32+3,3*32+4,4*32+3,4*32+5].includes(x[2])).map(x=>x.slice(0,2))`); for (let i = 0; i < 300 && !await c.eval(`face.cur.shown>=60&&${JSON.stringify(l)}.every(([i])=>!face.cur.glows[i]||face.cur.glows[i].have>=192)`); i++) { await c.eval(`face.force(${JSON.stringify(l)})`); await nap(200); }
  await nap(300); await c.shot(path.join(__dirname, `../out/${name}.png`)); await c.close(); })();
