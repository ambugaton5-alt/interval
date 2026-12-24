// node dev/design/navigation-score/shots.cjs   (needs Playwright on NODE_PATH and the installed Chrome)
// Serves this folder on a loopback port, then captures each study phone at 412 × 749, day and night,
// at rest and with the band playing away from Jam, plus the whole page at phone and desk widths.
const {chromium}=require('playwright');
const http=require('node:http'),fs=require('node:fs'),path=require('node:path');
const dir=__dirname,out=path.join(dir,'samples');
const types={'.html':'text/html','.woff2':'font/woff2','.webp':'image/webp','.png':'image/png'};
const srv=http.createServer((q,r)=>{const f=path.join(dir,decodeURIComponent(q.url.split('?')[0].split('#')[0]).replace(/^\/$/,'/index.html'));
 if(!f.startsWith(dir)||!fs.existsSync(f)){r.writeHead(404);return r.end();}r.writeHead(200,{'content-type':types[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r);});
(async()=>{
 await new Promise(r=>srv.listen(0,'127.0.0.1',r));const url=`http://127.0.0.1:${srv.address().port}/`;
 fs.mkdirSync(out,{recursive:true});
 const b=await chromium.launch({channel:'chrome'});const errs=[];
 for(const night of [false,true]){
  const p=await b.newPage({viewport:{width:1280,height:900},deviceScaleFactor:1});
  p.on('pageerror',e=>errs.push(String(e)));
  await p.goto(url+(night?'#night':''));await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(400);
  const t=night?'night':'day';
  for(const c of ['cap','deck','isl']){
   const host=p.locator(`[data-phone=${c}]`);await host.scrollIntoViewIfNeeded();
   await host.locator('.frame').screenshot({path:path.join(out,`${c}-${t}-stand.png`)});
   await host.locator('[data-go=jam]').first().click();await p.waitForTimeout(700);
   await host.locator('.frame').screenshot({path:path.join(out,`${c}-${t}-jam.png`)});
   await host.locator('[data-act=play]').first().click();await p.waitForTimeout(2100);
   await host.locator('.frame').screenshot({path:path.join(out,`${c}-${t}-jam-playing.png`)});
   console.log(c,t,await p.evaluate(c=>document.querySelector(`.ctl[data-for=${c}]`).textContent,c));
   if(c==='isl'){await host.locator('[data-act=open]').click();await p.waitForTimeout(700);await host.locator('.frame').screenshot({path:path.join(out,`${c}-${t}-open.png`)});}
   if(c==='cap'){await host.locator('.p.on').click();await p.waitForTimeout(700);await host.locator('.frame').screenshot({path:path.join(out,`${c}-${t}-open.png`)});}
   await host.locator('[data-go=stand]').first().click();await p.waitForTimeout(900);
   await host.locator('.frame').screenshot({path:path.join(out,`${c}-${t}-away-playing.png`)});
   await p.evaluate(c=>document.querySelector(`.ctl[data-for=${c}] .band`).click(),c);await p.waitForTimeout(600);
   if(c==='cap'){await host.locator('[data-act=sheet]').click();await p.waitForTimeout(500);await host.locator('.frame').screenshot({path:path.join(out,`${c}-${t}-sheet.png`)});await host.locator('[data-act=close]').click();}
  }
  await p.close();
 }
 for(const [w,h,n] of [[412,749,'page-412'],[1366,768,'page-1366']]){
  const p=await b.newPage({viewport:{width:w,height:h},deviceScaleFactor:w<500?2:1});p.on('pageerror',e=>errs.push(String(e)));
  await p.goto(url);await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(400);
  await p.screenshot({path:path.join(out,n+'.png'),fullPage:true});await p.close();
 }
 await b.close();srv.close();
 console.log(errs.length?'PAGE ERRORS:\n'+errs.join('\n'):'no page errors');
})().catch(e=>{console.error(e);process.exit(1)});
