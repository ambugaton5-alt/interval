'use strict';
// node tools/strum.cjs <name> [query] [times "0.02,0.17,1,3,off"] [port]   a G7 strummed across six strings, with the levels real notes had: pictures at the sizes of the player's own screen
const { open } = require('./chrome.cjs'), fs = require('fs'), path = require('path'), nap = ms => new Promise(r => setTimeout(r, ms));
const GRIP = [[0, 3], [1, 5], [2, 3], [3, 4], [4, 3], [5, 3]], ENV = JSON.parse(fs.readFileSync(path.join(__dirname, '../../markers/bench/out/envelopes.json'), 'utf8'));
const OWN = ['guitar 0:3', 'guitar 1:3', 'guitar 2:5', 'guitar 3:5', 'guitar 4:8', 'guitar 5:12'];
(async () => { const [name, qs = '', when = '.17,1,3,off', port = 41760] = process.argv.slice(2), { light } = await import('../../markers/bench/light.js');
  const c = await open(`http://127.0.0.1:${port}/engine.html?mute&only&root=7&chord=0,4,7,10&${qs}`, { w: 3440, h: 1440 }); for (let i = 0; i < 200 && !await c.eval('!!document.body.dataset.ready&&!!face.cur').catch(() => 0); i++) await nap(100);
  for (let i = 0; i < 900 && !await c.eval(`face.cur.shown>=${process.env.PATHS || 700}&&face.cur.glows.every(j=>j.have>=300)`); i++) await nap(200); await c.eval('face.state.hold=true'); const P = await c.eval('face.cur.pieces.map((p,i)=>[p.s,p.f,i])');
  for (const t of when.split(',')) { const lv = t === 'off' ? [] : GRIP.map(([s, f], i) => { const at = P.find(p => p[0] === s && p[1] === f), u = +t - i * .028; if (!at || u < 0) return null; const e = ENV[OWN[i]][Math.round(u * 200)] || 0; return [at[2], process.env.OLD ? e ** .62 : light(e, u)]; }).filter(Boolean);
    await c.eval(`face.force(${JSON.stringify(lv)})`); await nap(500); await c.shot(path.join(__dirname, `../out/${name}-${t}.png`)); console.log(t, lv.map(x => x[1].toFixed(2)).join(' ')); }
  await c.close(); })();
