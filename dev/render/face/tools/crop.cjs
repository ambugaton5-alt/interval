'use strict';
// node tools/crop.cjs out.png x,y,w,h scale "label=file" ...   the same part of several pictures, stacked, with labels
const { open } = require('./chrome.cjs'), fs = require('fs'), path = require('path');
(async () => { const [out, box, k, ...items] = process.argv.slice(2), [x, y, w, h] = box.split(',').map(Number), s = +k, cols = +(process.env.COLS || 1), rows = items.map(i => { const [l, ...f] = i.split('='); return [l, 'data:image/png;base64,' + fs.readFileSync(f.join('=')).toString('base64')]; });
  const c = await open(null, { w: Math.round(w * s) * cols, h: Math.ceil(rows.length / cols) * (Math.round(h * s) + 26) });
  await c.eval(`(async()=>{document.body.style.cssText='margin:0;background:#111;color:#ccc;font:15px sans-serif;display:grid;grid-template-columns:repeat(${cols},${w * s}px)';for(const [l,u] of ${JSON.stringify(rows)}){const i=new Image();i.src=u;await i.decode();const d=document.createElement('div'),t=document.createElement('div'),v=document.createElement('canvas');t.textContent=l;t.style.cssText='height:26px;line-height:26px;padding-left:8px';v.width=${w * s};v.height=${h * s};v.style.display='block';const g=v.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(i,${x},${y},${w},${h},0,0,${w * s},${h * s});d.append(t,v);document.body.append(d)}})()`);
  await c.shot(out); await c.close(); })();
