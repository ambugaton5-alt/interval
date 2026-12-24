'use strict';
// node tools/sheet.cjs <out.png> <x,y,w,h> <paths> <force> <query> [query ...]   the same crop under several settings, two across, in the order given
const { open } = require('./chrome.cjs'), { png } = require('./read.cjs'), exr = require('./exr.cjs'), nap = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const [out, clip, paths, force, ...qs] = process.argv.slice(2), [x, y, width, height] = clip.split(',').map(Number), cols = +process.env.COLS || 2, got = [];
  for (const q of qs) {
    const c = await open(`http://127.0.0.1:41760/engine.html?mute&only&full=${paths}&${q}`, { w: 3440, h: 1440 }); for (let i = 0; i < 100 && !await c.eval('!!document.body.dataset.ready&&!!face.cur').catch(() => 0); i++) await nap(100); if (force) await c.eval(`face.force(${JSON.stringify(force.split(',').map(s => s.split(':').map(Number)))})`);
    for (let i = 0; i < 400 && !await c.eval(`face.cur.c>=${paths}&&face.cur.shown>=${paths}&&(face.state.forced||[]).every(([i])=>!face.cur.glows[i]||face.cur.glows[i].have>=48)`); i++) await nap(150); const f = out.replace('.png', '-t.png'); await c.shot(f, { x, y, width, height }); got.push(png(f)); if (c.log.length) console.log(q, c.log[0].slice(0, 300)); await c.close();
  }
  const rows = Math.ceil(got.length / cols), W = cols * width + (cols - 1) * 8, H = rows * height + (rows - 1) * 8, p = new Uint8Array(W * H * 3).fill(128); got.forEach((g, i) => { const X = i % cols * (width + 8), Y = Math.floor(i / cols) * (height + 8); for (let v = 0; v < g.h; v++) for (let u = 0; u < g.w; u++) for (let k = 0; k < 3; k++) p[((Y + v) * W + X + u) * 3 + k] = g.p[(v * g.w + u) * g.n + k]; }); exr.png(out, W, H, p);
})();
