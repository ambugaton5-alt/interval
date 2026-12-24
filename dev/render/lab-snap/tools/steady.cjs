'use strict';
// node tools/steady.cjs [query] [seconds]   keeps changing the picture and watches for a lost graphics card, errors in the shaders, and any single step that takes too long. PORT env
const { open } = require('./chrome.cjs'), nap = ms => new Promise(r => setTimeout(r, ms));
(async () => { const [qs = '', len = 35] = process.argv.slice(2), c = await open(`http://127.0.0.1:${process.env.PORT || 41765}/engine.html?mute&only&root=7&chord=0,4,7,10&${qs}`, { w: 3440, h: 1440 });
  for (let i = 0; i < 200 && !await c.eval('!!document.body.dataset.ready&&!!face.cur').catch(() => 0); i++) await nap(100);
  await c.eval(`window.S={lost:'',worst:0,n:0,sum:0,go:true};face.dev.lost.then(i=>S.lost=i.reason+' '+i.message);(async()=>{while(S.go&&!S.lost){const t=performance.now();await face.dev.queue.onSubmittedWorkDone();const d=performance.now()-t;S.worst=Math.max(S.worst,d);S.sum+=d;S.n++;await new Promise(r=>setTimeout(r,4))}})();0`);
  const t = Date.now(); let k = 0; while (Date.now() - t < len * 1000) { await c.eval(`face.force(${JSON.stringify(k % 2 ? [[(k % 6) * 32 + 3, .9]] : [])}.map(x=>x));face.wake()`).catch(() => {}); k++; await nap(400); }
  const s = await c.eval('S.go=false,JSON.stringify({lost:S.lost,worst:Math.round(S.worst),mean:Math.round(S.sum/S.n),n:S.n,paths:face.cur.shown})'); console.log(qs || 'night', s, c.log.slice(0, 6).join('\n').slice(0, 800)); await c.close(); })().catch(e => { console.log('failed', e.message); process.exit(1); });
