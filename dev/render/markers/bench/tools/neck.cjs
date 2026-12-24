'use strict';
// node tools/neck.cjs name "query" t,t,t   the whole neck, one picture for each moment after a strum (or "off" for silent). W, H, N as in shot.cjs
const { open } = require('./chrome.cjs'), path = require('path'), nap = ms => new Promise(r => setTimeout(r, ms));
(async () => { const [, , name, qs, ts] = process.argv, c = await open('http://127.0.0.1:41761/studio.html?' + qs, { w: +(process.env.W || 3440), h: +(process.env.H || 1440) }), N = +(process.env.N || 384), t0 = Date.now(); let got = '';
  for (let i = 0; i < 5200; i++) { got = await c.eval('document.body.dataset.ready?face.cur.shown+" "+Math.min(...face.cur.glows.map(j=>j.have)):""').catch(() => ''); const [a, b] = got.split(' ').map(Number); if (a >= N && b >= +(process.env.G || 192)) break; await nap(100); }
  await c.eval('face.state.hold=true'); for (const t of ts.split(',')) { await c.eval(t === 'off' ? 'face.force([])' : `strum(${t})`); await nap(500); await c.shot(path.join(__dirname, '../out', `${name}-${t}.png`)); } console.log(name, 'paths', got, ((Date.now() - t0) / 1000).toFixed(0) + ' s', c.log.filter(l => /error|EXC/i.test(l)).slice(0, 2).join(' ')); await c.close(); })();
