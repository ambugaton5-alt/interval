// Local-only preview. No access to app state or external data.
const {chromium}=require('playwright');
const http=require('node:http'),fs=require('node:fs'),path=require('node:path');
const {once}=require('node:events'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'../../..'),out=path.join(__dirname,'samples');
const types={js:'text/javascript',html:'text/html',css:'text/css',png:'image/png',woff2:'font/woff2',webp:'image/webp',mp3:'audio/mpeg',json:'application/json'};
const server=http.createServer((req,res)=>{
  const name=req.url.split('?')[0].slice(1)||'index.html';
  const local=['edition.css','index.html','guitar.js','issue.js','swallows.png'].includes(name);
  if(!local&&!/^(fonts\/folio-[a-z0-9-]+\.woff2|paper\/folio\/(sheet-day|card-grain)\.webp|inst\/nylon-hd(\.json|-[456]\.mp3))$/.test(name)){
    res.writeHead(404);res.end();return;
  }
  const file=path.join(local?__dirname:root,name);
  res.setHeader('Content-Type',types[name.split('.').at(-1)]+'; charset=utf-8');
  fs.createReadStream(file).on('error',()=>{res.statusCode=404;res.end()}).pipe(res);
});
let browser;
const messages=[],report=[];
const check=process.argv.includes('--check');
(async()=>{
  server.listen(0,'127.0.0.1');await once(server,'listening');
  const url='http://127.0.0.1:'+server.address().port+'/';
  if(check)fs.mkdirSync(out,{recursive:true});
  browser=await chromium.launch({channel:'chrome',headless:check,args:check?['--mute-audio']:[]});
  for(const [width,height] of check?[[412,749],[1366,820],[320,568],[390,844],[768,1024],[834,590],[1024,768],[1920,1080]]:[[1366,844]]){
    const mobile=width<500;
    const p=await browser.newPage({viewport:{width,height},deviceScaleFactor:mobile?2:1,hasTouch:mobile,isMobile:mobile,serviceWorkers:'block'});
    p.on('pageerror',e=>messages.push(e.message));
    p.on('response',r=>{if(!r.ok()&&!r.url().endsWith('favicon.ico'))messages.push(r.url())});
    if(!check){
      await p.goto(url);console.log('Close the window to finish.');await once(p,'close');return;
    }
    const click=async s=>mobile?p.tap(s):p.click(s);
    const shot=tag=>p.screenshot({path:path.join(out,width+'-'+tag+'.png'),fullPage:true});
    for(const kind of ['engraved','colour']){
      await p.goto(url+(kind==='colour'?'?colour':'')+'#stand');
      for(const pg of ['stand','library','fretboard','practice','jam']){
        if(pg!=='stand')await click('nav a[href="#'+pg+'"]');
        await p.waitForSelector('body[data-page='+pg+']');
        await p.evaluate(async()=>{await document.fonts.ready;await Promise.all([...document.images].map(img=>img.decode()))});
        await p.mouse.move(0,0);if(mobile)await p.waitForTimeout(245);
        const result=await p.evaluate(()=>{
          const nav=[...document.querySelectorAll('nav a, button.bar, button.play, .answers button')];
          const problems=nav.filter(a=>{a.scrollIntoView({block:'nearest'});const r=a.getBoundingClientRect();return r.width<43.99||r.height<43.99||!a.contains(document.elementFromPoint(r.left+r.width/2,r.top+r.height/2))});
          scrollTo(0,0);
          const elements=[...document.querySelectorAll('header,nav,.intro,footer,.scoretitle,.systems')];
          return {current:document.querySelector('nav [aria-current=page]')?.hash,hit:problems.map(a=>a.textContent),overflow:elements.filter(e=>e.scrollWidth>e.clientWidth+7).map(e=>e.className||e.tagName),doc:document.documentElement.scrollWidth,height:document.body.scrollHeight};
        });
        const row={width,kind,pg,...result};report.push(row);
        if(result.doc>width||result.hit.length||result.overflow.length||result.current!=='#'+pg)console.log(JSON.stringify(row));
        if([412,1366].includes(width)||pg==='stand'&&width===320)await shot(kind+'-'+pg);
        if(pg==='jam'&&width===412&&kind==='colour'){
          await p.selectOption('#speed','120');await click('.play');await p.waitForSelector('.bar[data-i="2"].on');await p.waitForTimeout(530);
          assert.equal(await p.locator('#present').textContent(),'Fm');await shot('loop');await click('.play');
        }
        if(width===412&&kind==='engraved'){
          if(pg==='stand'){
            await click('.play');
            await p.waitForFunction(()=>guitar.peak()>.0001,null,{timeout:21000});
            console.log('Graph peak',await p.evaluate(()=>guitar.peak()));
            await p.keyboard.press('Escape');assert.equal(await p.locator('.bar.on').count(),0);
            await p.selectOption('#speed','120');
            await click('.play');await p.waitForSelector('.bar[data-i="2"].on');
            await shot('sound');await click('.play');
            await p.selectOption('#speed','80');
          }
          if(pg==='fretboard'){
            assert.equal(await p.locator('.neck g:has(rect) text').textContent(),'F');
            await click('.bar[data-i="0"]');
            assert.equal(await p.locator('.neck g:has(rect) text').textContent(),'C');
            await click('.bar[data-i="1"]');
            assert.match(await p.locator('.necklabel').textContent(),/Bar 2/);
          }
          if(pg==='practice'){
            await click('.play');await p.waitForFunction(()=>playing);
            await click('[data-answer="'+await p.evaluate(()=>Number(variant))+'"]');
            assert.equal(await p.locator('.bar').count(),4);
          }
          if(pg==='jam'){
            await click('.play');await p.waitForSelector('.ticks .hit');await click('.play');
            await click('[data-answer="1"]');assert.equal(await p.locator('.bar[data-i="2"] .pitch').textContent(),'A');
            await click('[data-answer="0"]');assert.equal(await p.locator('.bar[data-i="2"] .pitch').textContent(),'A♭');
          }
        }
      }
      await click('#edition');
      await p.waitForSelector(kind==='engraved'?'body.colour':'body.engraved');
      assert.equal(await p.locator('body').getAttribute('data-page'),'jam');
    }
    await p.context().close();console.log(width,'done');
  }
  fs.writeFileSync(path.join(out,'checks.json'),JSON.stringify({report,messages},null,2));
  assert.deepEqual(messages,[]);
  assert(!report.some(r=>r.doc>r.width||r.hit.length||r.overflow.length||r.current!=='#'+r.pg));
  console.log(report.length,'page checks passed');
})().catch(e=>{console.error(e);process.exitCode=1}).finally(async()=>{await browser?.close();server.close()});
