'use strict';
// node tools/soft.cjs W H SECONDS [query]   the real engine on Chrome's software renderer, no graphics card: does it start, and how fast does it trace
const { open } = require('./chrome.cjs'), nap = ms => new Promise(r => setTimeout(r, ms));
(async () => { const [W = 860, H = 360, S = 40, Q = ''] = process.argv.slice(2), c = await open('', { w: +W, h: +H });
  await c.send('Page.navigate', { url: `http://127.0.0.1:${process.env.PORT || 41765}/engine.html?mute&only&root=7&chord=0,4,7,10&${Q}` }); await nap(1500);

  const t = Date.now(); let last = ''; while (Date.now() - t < S * 1000) { const s = await c.eval(`(()=>{try{const f=window.face;return f?JSON.stringify({shown:f.cur?.shown,ready:!!f.cur,glows:f.cur?.glows?.map(j=>j.have).filter(Boolean).length,settled:f.settled,trace:+f.stat.trace.toFixed(0),show:+f.stat.show.toFixed(0),compile:+f.compileMs.toFixed(0),frames:f.stat.frames.length}):'no engine yet'}catch(e){return String(e)}})()`).catch(e => 'busy ' + e.message.slice(0, 80)); if (s !== last) console.log(((Date.now() - t) / 1000).toFixed(1).padStart(6), last = s); await nap(4000); }
  await c.shot('out/soft.png').catch(e => console.log('no picture', e.message)); console.log(c.log.slice(0, 8).join('\n').slice(0, 1200)); await c.close(); })().catch(e => { console.log('failed', e.message.slice(0, 300)); process.exit(1); });
