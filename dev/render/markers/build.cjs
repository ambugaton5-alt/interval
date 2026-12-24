'use strict';
// node build.cjs   puts the pictures into one page, concepts.html. The bench's own server must be running (node bench/serve.mjs).
const { open } = require('./bench/tools/chrome.cjs'), fs = require('fs'), path = require('path');
(async () => { const c = await open('http://127.0.0.1:41761/studio.html?blank', { w: 400, h: 300 }); let h = fs.readFileSync(path.join(__dirname, 'concepts.src.html'), 'utf8').replace('{{BODY}}', () => fs.readFileSync(path.join(__dirname, 'concepts.body.html'), 'utf8'));
  for (const [all, name, crop, wide] of [...h.matchAll(/\{\{img:([\w.-]+)(?::([\d,]+))?(?:@(\d+))?\}\}/g)]) { const [x, y, w, k] = (crop || '0,0,0,0').split(',').map(Number);
    const u = await c.eval(`(async()=>{const b=await createImageBitmap(await (await fetch('/out/${name}.png')).blob()),x=${x},y=${y},w=${w}||b.width,h=${k}||b.height,s=Math.min(1,${+wide || 2400}/w),v=new OffscreenCanvas(Math.round(w*s),Math.round(h*s)),g=v.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(b,x,y,w,h,0,0,v.width,v.height);const r=new FileReader();r.readAsDataURL(await v.convertToBlob({type:'image/jpeg',quality:.88}));await new Promise(k=>r.onload=k);return r.result})()`); h = h.replace(all, () => u); }
  await c.close(); fs.writeFileSync(path.join(__dirname, 'concepts.html'), h); console.log((h.length / 1e6).toFixed(1) + ' MB'); })();
