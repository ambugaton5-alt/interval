'use strict';
// node tools/steps.cjs [query] [seconds]   the longest single steps the graphics card was given, and what was being traced then. Windows resets the card if one takes about 2 s. PORT env
const { open } = require('./chrome.cjs'), nap = ms => new Promise(r => setTimeout(r, ms));
(async () => { const [qs = '', len = 10] = process.argv.slice(2), c = await open(`http://127.0.0.1:${process.env.PORT || 41765}/engine.html?mute&only&root=7&chord=0,4,7,10&${qs}`, { w: 3440, h: 1440 });
  for (let i = 0; i < 400 && !await c.eval('!!window.face&&!!face.dev').catch(() => 0); i++) await nap(25);
  await c.eval(`window.S=[];window.lost='';window.t0=performance.now();face.dev.lost.then(i=>lost=i.reason+' '+i.message);{const q=face.dev.queue,s=q.submit.bind(q);let free=0;q.submit=l=>{const t=performance.now(),b=face.next||face.cur;const w=[b&&b.shown,b&&b.n,b&&b.c];s(l);q.onSubmittedWorkDone().then(()=>{const e=performance.now();S.push([Math.round(e-Math.max(t,free)),Math.round(t-t0),...w]);free=e})}};0`);
  await nap(len * 1000); const r = await c.eval('JSON.stringify({lost,n:S.length,over100:S.filter(x=>x[0]>100).length,top:S.sort((a,b)=>b[0]-a[0]).slice(0,8),shown:face.cur&&face.cur.shown})');
  console.log(process.env.PORT || 41765, qs || 'night', r, c.log.slice(0, 3).join(' ').slice(0, 400)); await c.close(); })().catch(e => { console.log('failed', e.message); process.exit(1); });
