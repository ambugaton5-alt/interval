// Visual and geometry checks. Evidence goes into a fresh temp folder by default.
const { chromium } = require('playwright');
const { spawn } = require('node:child_process');
const { once } = require('node:events');
const fs = require('node:fs');
const { join } = require('node:path');
const assert = require('node:assert/strict');
const out = fs.mkdtempSync(join(require('node:os').tmpdir(),'interval-cohesion-'));
console.log(out);
const shots = process.argv.includes('--shots');
const report = [];
const server = spawn(process.execPath,['dev/tools/serve.mjs','0'],{windowsHide:true});
let browser;
(async()=>{
  const [msg]=await once(server.stdout,'data');
  const base=msg.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0];
  browser=await chromium.launch({channel:'chrome',args:['--mute-audio']});
  const errors=[];
  for (const [width,height,theme] of [[375,667,'light'],[1366,768,'dark'],[412,749,'dark'],[3440,1440,'light'],[808,325,'light'],[360,640,'light']]) {
    const page=await browser.newPage({viewport:{width,height},hasTouch:width<900,permissions:[]});
    page.on('pageerror',e=>errors.push(String(e)));
    page.setDefaultTimeout(7000);
    await page.addInitScript(theme=>{
      localStorage.setItem('interval.tour.v1','done');
      localStorage.setItem('interval.prefs.v1',JSON.stringify({theme}));
      Object.defineProperty(navigator,'mediaDevices',{value:undefined});
    },theme);
    await page.goto(base+'#/stand',{waitUntil:'domcontentloaded'});
    if (width>=900) await page.evaluate(()=>IntervalQuality.set('visual','high'));
    const routes={'stand':'.iv-daily','practice':'.iv-daily','practice/today':'.iv-pr-notes',
      'practice/find-note?level=2&today=1':'[data-k="pr-done"]','practice/find-note?level=3&today=1':'[data-k="pr-done"]',
      'library':'button','fretboard':'[data-tool]','jam':'.iv-jam'};
    for(const [route,selector] of Object.entries(routes)) {
      const place=route.split('/')[0];
      await page.evaluate(route=>location.hash='#/'+route,route);
      await page.locator('.iv-place[data-place="'+place+'"]:not([hidden]) '+selector+':visible').first().waitFor();
      await page.evaluate(()=>document.fonts.ready);
      await page.waitForTimeout(550);
      const metrics=await page.evaluate(()=>{
        const root=document.querySelector('.iv-place:not([hidden])');
        const scroller=document.querySelector('#iv-main').getBoundingClientRect();
        const rects=[...root.querySelectorAll('.iv-pr-note,[data-k="pr-done"],.iv-daily li button,.iv-daily-action')].map(x=>x.getBoundingClientRect());
        const text=root.querySelector('.iv-daily-meta')?.textContent;
        const card=[...root.querySelectorAll('.iv-sth-now,.iv-pr5-spot,.iv-s3-key,.ivj-trackbar,.iv-ln-card,.udf-readout,.udf-boxcard')].find(el=>el.offsetWidth);
        const main=document.querySelector('#iv-main');
        return {text,overflow:Math.max(main.scrollWidth-main.clientWidth,document.documentElement.scrollWidth-document.documentElement.clientWidth),count:rects.length,
          card:card?.className,face:!!card && getComputedStyle(card).backgroundImage.includes('linear-gradient'),
          spare:rects.length?Math.floor(scroller.bottom-Math.max(...rects.map(r=>r.bottom))):null,
          shortest:rects.length?Math.min(...rects.map(r=>r.height)):null};
      });
      const file=width+'-'+route.replace(/[^a-z0-9]+/g,'-')+'.png';
      report.push({route,width,height,theme,...metrics,file});
      if(shots) await page.screenshot({path:join(out,file)});
      if(width>=900 && place===route) {
        const standard=await page.evaluate(()=>{
          IntervalQuality.set('visual','standard');
          const card=document.querySelector('.iv-place:not([hidden]) :is(.iv-sth-now,.iv-pr5-spot,.iv-s3-key,.ivj-trackbar,.iv-ln-card,.udf-readout,.udf-boxcard)');
          return {tier:document.documentElement.dataset.qVisual,face:card && getComputedStyle(card).getPropertyValue('--fo-face')};
        });
        assert.equal(standard.tier,'standard');
        assert.ok(!standard.face);
        await page.evaluate(()=>IntervalQuality.set('visual','high'));
        assert.ok(metrics.face, 'Missing High paper on '+place+' at '+width);
      }
      if(metrics.overflow>1 || metrics.spare<0) console.log(width,route,metrics);
    }
    await page.close();
  }
  assert.deepEqual(errors,[]);
  assert.deepEqual(report.filter(m=>m.overflow>1 || m.spare<0),[], 'all measured controls fit');
  console.log(report.length,'views');
})().catch(e=>{console.error(e);process.exitCode=1}).finally(async()=>{
  fs.writeFileSync(join(out,'report.json'),JSON.stringify(report,null,2));
  await browser?.close();
  server.kill();
});
