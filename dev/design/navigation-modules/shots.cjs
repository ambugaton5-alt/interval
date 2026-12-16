// node shots.cjs  (needs playwright; uses installed Chrome)
const {chromium}=require('playwright');const path=require('path');const http=require('http');const fs=require('fs');
const root=__dirname;const out=path.join(root,'samples');
const types={'.html':'text/html','.woff2':'font/woff2','.png':'image/png','.webp':'image/webp','.txt':'text/plain'};
const srv=http.createServer((q,r)=>{const f=path.join(root,decodeURIComponent(q.url.split('?')[0].split('#')[0])==='/'?'index.html':decodeURIComponent(q.url.split('?')[0]));fs.readFile(f,(e,d)=>{if(e){r.writeHead(404);r.end();return}r.writeHead(200,{'content-type':types[path.extname(f)]||'application/octet-stream'});r.end(d)})}).listen(41747);
(async()=>{
 const b=await chromium.launch({channel:'chrome'});const errs=[];
 for(const theme of ['day','night']){
  const c=await b.newContext({viewport:{width:1366,height:900},deviceScaleFactor:2});const p=await c.newPage();
  p.on('pageerror',e=>errs.push(e.message));
  await p.goto('http://localhost:41747/'+(theme==='night'?'#night':''));await p.waitForTimeout(900);
  const ph=p.locator('.frame').first();
  const snap=async n=>{await p.waitForTimeout(450);await ph.screenshot({path:path.join(out,`${theme}-${n}.png`)})};
  const go=async id=>{await p.click(`.frame .places [data-go=${id}]`);};
  for(const w of ['bottom','top']){
   await p.click(`[data-where=${w}]`);
   for(const id of ['stand','fretboard','library','practice','jam']){await go(id);await snap(`${w}-${id}`);}
   await go('library');await p.click('.frame .item >> nth=3');await snap(`${w}-reading`);
   await go('jam');await p.click('#ctl .band');await p.waitForTimeout(1500);await snap(`${w}-jam-playing`);
   await go('fretboard');await snap(`${w}-fretboard-playing`);
   await go('stand');await snap(`${w}-stand-playing`);
   await p.click('#ctl .band');
   await go('jam');await p.click('.frame [data-sheet=key]');await snap(`${w}-jam-keysheet`);await p.click('.frame .scrim',{position:{x:30,y:30}});
  }
  await p.click('[data-where=bottom]');
  const m=await p.evaluate(()=>({ox:document.documentElement.scrollWidth,meter:document.querySelector('.meter').textContent,budget:document.getElementById('budget').innerText}));
  console.log(theme,JSON.stringify(m));
  await c.close();
  const c2=await b.newContext({viewport:{width:412,height:749},deviceScaleFactor:2});const p2=await c2.newPage();p2.on('pageerror',e=>errs.push(e.message));
  await p2.goto('http://localhost:41747/'+(theme==='night'?'#night':''));await p2.waitForTimeout(900);
  console.log('412 overflow',await p2.evaluate(()=>document.documentElement.scrollWidth));
  await p2.screenshot({path:path.join(out,`${theme}-page-412.png`),fullPage:true});await c2.close();
 }
 await b.close();srv.close();console.log(errs.length?'errors: '+errs.join(' | '):'no page errors');
})().catch(e=>{console.error(e);srv.close();process.exit(1)});
