'use strict';
// node tools/look.cjs <out.png> [query] [seconds] [force "16:1,3:.5"] [w] [h]   opens the page muted, waits for the light to settle, saves what it shows
const { open } = require('./chrome.cjs'), nap = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const [out, qs = '', sec = '20', force = '', w = '3440', h = '1440'] = process.argv.slice(2), c = await open(`http://127.0.0.1:41760/${process.env.PAGE || ""}?mute&${qs}`, { w: +w, h: +h });
  for (let i = 0; i < 100; i++) { if (await c.eval('!!window.face').catch(() => false)) break; await nap(100); }
  if (force) await c.eval(`face.force(${JSON.stringify(force.split(',').map(s => s.split(':').map(Number)))})`).catch(e => console.log(e.message));
  const t0 = Date.now(); let s;
  for (;;) {
    await nap(process.env.HOLD ? 5 : 400);
    s = await c.eval('window.face?.cur?({n:face.cur.n,c:face.cur.c,shown:face.cur.shown,glow:face.cur.glows.filter(j=>j.have>=48).length,lift:face.cur.lifts.filter(j=>j.have).length,trace:face.stat.trace,show:face.stat.show,cost:face.cost,compile:face.compileMs,cpu:face.stat.cpu,Mp:face.stat.paths/1e6,settled:face.settled,f:face.stat.frames.slice(-50).sort((a,b)=>a-b)[25]}):null').catch(e => ({ e: e.message }));
    if (process.env.HOLD && s && s.shown >= +process.env.HOLD) { await c.eval('face.state.hold=true'); await nap(300); break; }
    if (!s || s.settled || Date.now() - t0 > sec * 1000) break;
  }
  console.log(JSON.stringify(s)); await c.shot(out); if (process.env.CLIP) for (const [i, r] of process.env.CLIP.split(' ').entries()) { const [x, y, width, height] = r.split(',').map(Number); await c.shot(out.replace('.png', '-' + i + '.png'), { x, y, width, height }); } console.log(c.log.slice(0, 12).join('\n')); await c.close();
})();
