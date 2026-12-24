'use strict';
// node tools/spill.cjs [query]   how much each sounding piece brightens the pieces nearest to it, on screen
const { open } = require('./chrome.cjs'), { png, lin } = require('./read.cjs'), path = require('path'), nap = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const c = await open('http://127.0.0.1:41760/engine.html?mute&only&root=7&chord=0,4,7,10&' + (process.argv[2] || ''), { w: 3440, h: 1440 }); for (let i = 0; i < 100 && !await c.eval('!!document.body.dataset.ready&&!!face.cur').catch(() => 0); i++) await nap(100);
  for (let i = 0; i < 500 && !await c.eval('face.cur.shown>=200&&face.cur.glows.every(j=>j.have>=48)'); i++) await nap(200); await c.eval('face.state.hold=true');
  const P = await c.eval('face.cur.pieces.map((p,i)=>({i,l:p.label,g:p.role,s:p.s,f:p.f,p:p.p,px:p.px}))'), ppm = await c.eval('face.ppm'), f = path.join(__dirname, '../out/spill.png');
  const shot = async lv => { await c.eval(`face.force(${JSON.stringify(lv)})`); await nap(400); await c.shot(f); return png(f); };
  // the side of the neighbour that faces the light, 3 to 3.9 mm from its middle
  const side = (m, a, b) => { const t = Math.atan2(a.p[1] - b.p[1], a.p[0] - b.p[0]), s = [0, 0, 0]; let n = 0; for (let r = 3; r <= 3.9; r += .1) for (let u = -.5; u <= .5; u += .05) { const x = Math.round(b.px[0] + r * ppm * Math.cos(t + u)), y = Math.round(b.px[1] + r * ppm * Math.sin(t + u)), o = (y * m.w + x) * m.n; for (let k = 0; k < 3; k++) s[k] += m.p[o + k]; n++; } return s.map(v => v / n); };
  const Y = c => .2126 * lin(c[0]) + .7152 * lin(c[1]) + .0722 * lin(c[2]), quiet = await shot([]);
  for (const g of ['root', 'tone', 'colour', 'home']) { const a = P.filter(p => p.g === g && p.f > 2 && p.f < 10)[0]; if (!a) continue; const m = await shot([[a.i, 1]]); const near = P.filter(p => p !== a).map(p => ({ ...p, d: Math.hypot(p.p[0] - a.p[0], p.p[1] - a.p[1]) })).sort((x, y) => x.d - y.d).slice(0, 3);
    console.log(`${a.l} string ${6 - a.s} fret ${a.f} sounding:`, near.map(b => { const q = side(quiet, a, b), n = side(m, a, b); return `${b.l} ${b.d.toFixed(0)} mm  ${q.map(Math.round)} -> ${n.map(Math.round)}  (+${((Y(n) / Y(q) - 1) * 100).toFixed(1)}%)`; }).join(' | ')); }
  if (c.log.length) console.log(c.log.slice(0, 3).join('\n')); await c.close();
})();
