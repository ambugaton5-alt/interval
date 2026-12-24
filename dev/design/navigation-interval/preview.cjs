// From the checkout root: node dev/design/navigation-interval/preview.cjs [--check] [--desk] [--dark]
// Chrome and Playwright only. The dev server ignores dev/ and uses a fresh local origin.
const {chromium}=require('playwright');
const {spawn}=require('node:child_process');
const {once}=require('node:events');
const fs=require('node:fs');
const path=require('node:path');
const {pathToFileURL}=require('node:url');
const assert=require('node:assert/strict');
const modes=['string','signs','neck','folio'];
const root=path.resolve(__dirname,'../../..');
const arg=k=>process.argv.includes('--'+k);
const server=spawn(process.execPath,['dev/tools/serve.mjs','0'],{windowsHide:true,cwd:root});
const css=fs.readFileSync(path.join(__dirname,'study.css'),'utf8');
const out=path.join(__dirname,'samples');
const ready={stand:'.iv-sth-now',practice:'.iv-pr5-drill',fretboard:'.iv-at-neck',library:'.iv-s3-key',jam:'.iv-jam-neck svg.udf-neck'};
const errors=[],measurements=[];
let browser,base;
const nav='.iv-rail nav.iv-nav';
async function open(w,h,theme,route){
  const mobile=w<900;
  const context=await browser.newContext({viewport:{width:w,height:h},deviceScaleFactor:mobile?2:1,hasTouch:mobile,isMobile:mobile,permissions:[],serviceWorkers:'block'});
  const p=await context.newPage();
  p.setDefaultTimeout(8500);
  p.on('pageerror',e=>errors.push(e.message));
  await p.addInitScript(theme=>{
    localStorage.setItem('interval.prefs.v1',JSON.stringify({theme}));
    localStorage.setItem('interval.tour.v1','done');
    Object.defineProperty(navigator,'mediaDevices',{value:undefined});
  },theme);
  await p.addInitScript({path:path.join(__dirname,'study.js')});
  await p.addInitScript(style=>{
    const install=()=>{const x=document.createElement('style');x.textContent=style;document.head.append(x)};
    addEventListener('DOMContentLoaded',install,{once:true});
  },css);
  await p.goto(base+'#/'+route,{waitUntil:'domcontentloaded'});
  await p.waitForSelector(ready[route]);
  await p.evaluate(()=>document.fonts.ready);
  await p.waitForTimeout(550);
  return p;
}
async function mode(p,value) {
  await p.evaluate(v=>window.navStudy(v),value);
  await p.waitForTimeout(320);
}
async function check(p,mode,theme,place) {
  const v=await p.evaluate(()=>{
    const rect=el=>el.getBoundingClientRect();
    const main=rect(document.querySelector('#iv-main'));
    const box=rect(document.querySelector('.iv-rail'));
    const nav=document.querySelector('.iv-rail nav.iv-nav');
    const rects=Array.from(nav.querySelectorAll('a'),a=>{
      const r=rect(a),label=rect(a.querySelector('.iv-navitem-t'));
      const hit=document.elementFromPoint((r.left+r.right)/2,(r.top+r.bottom)/2)?.closest('a')===a;
      const cue=label.width>2 || rect(a.querySelector('.study-symbol')).width>2 || rect(a.querySelector('.iv-ico')).width>2;
      return {w:r.width,h:r.height,x:r.left,y:r.top,r:r.right,b:r.bottom,hit,cue,inside:label.width<2 || label.left>=r.left-1 && label.right<=r.right+1};
    });
    const round=x=>Math.round(x*10)/10;
    return {w:innerWidth,h:innerHeight,active:nav.querySelector('[aria-current=page]')?.dataset.k,
      current:nav.querySelectorAll('[aria-current=page]').length,
      rail:[box.width,box.height].map(round),main:[main.width,main.height].map(round),
      minW:round(Math.min(...rects.map(a=>a.w))),minH:round(Math.min(...rects.map(a=>a.h))),
      failures:rects.filter(a=>a.w<44 || a.h<44 || a.x<-.1 || a.r>innerWidth+.1 || a.y<-.1 || a.b>innerHeight+.1 || !a.hit || !a.cue || !a.inside),
      count:rects.length,overlap:Math.min(box.right,main.right)-Math.max(box.left,main.left)>.1 && Math.min(box.bottom,main.bottom)-Math.max(box.top,main.top)>.1};
  });
  const row={mode,theme,place,...v};
  measurements.push(row);
  if(mode!=='current' && (v.active!=='nav-'+place || v.current!==1 || v.count!==5 || v.failures.length || v.overlap))console.error(JSON.stringify(row));
}
async function capture(w,h,theme,place,full,walk=false){
  const p=await open(w,h,theme,place);
  for(const view of ['current',...modes]){
    await mode(p,view);
    await check(p,view,theme,place);
    const stem=[w,theme,place,view].join('-');
    if(full)await p.screenshot({path:path.join(out,stem+'.png')});
    if(w===412)await p.locator('.iv-rail').screenshot({path:path.join(out,stem+'-nav.png')});
  }
  if(walk){
    for(const view of modes){
      await mode(p,view);
      for(const name of ['library','fretboard','practice','jam','stand']){
        const slug='[data-k=nav-'+name+']';
        if(w<900)await p.tap(slug);else await p.click(slug);
        await p.waitForSelector(slug+'[aria-current=page]');
        await p.waitForSelector('.iv-place:not([hidden]) '+ready[name]);
        await p.waitForTimeout(160);
        await check(p,view,theme,name);
      }
    }
  }
  await p.context().close();
  console.log(w,theme,place,'done');
}
async function sheets(){
  const p=await browser.newPage({viewport:{width:460,height:940},deviceScaleFactor:2});
  const file=pathToFileURL(path.join(__dirname,'review.html')).href;
  for(const s of ['day','night']){
    await p.goto(file+'?sheet'+(s==='night'?'&night':''));
    await p.evaluate(async()=>{await document.fonts.ready;await Promise.all(Array.from(document.images,x=>x.decode()))});
    await p.locator('article').screenshot({path:path.join(out,s+'.png')});
  }
  await p.goto(file);
  for(const width of [375,1366]){
    await p.setViewportSize({width,height:790});
    for(const s of ['day','night']){
      await p.click('[data-set='+s+']');
      for(const layout of [412,1366]){
        await p.click('[data-layout="'+layout+'"]');
        for(const v of ['current',...modes]){
          await p.click('[data-view='+v+']');
          const result=await p.evaluate(async()=>{
            const img=document.querySelector('#preview');
            await img.decode();
            return [img.naturalWidth,document.documentElement.scrollWidth<=innerWidth];
          });
          assert.deepEqual(result,[layout===412?824:1366,true]);
        }
      }
    }
  }
  console.log('Two sheets rendered, 40 review choices passed');
  await p.close();
}
(async()=>{
  const [start]=await once(server.stdout,'data');
  base=start.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0];
  browser=await chromium.launch({channel:'chrome',headless:arg('check')||arg('sheets'),args:['--mute-audio']});
  if(arg('sheets')) return await sheets();
  if(!arg('check')){
    const p=await open(...(arg('desk')?[1366,768]:[412,749]),arg('dark')?'dark':'light','stand');
    console.log('Alt+1 One string, Alt+2 In print, Alt+3 Inlays, Alt+4 Songbooks, Alt+0 current. Close the window to finish.');
    await once(p,'close');
    return;
  }
  fs.mkdirSync(out,{recursive:true});
  await capture(412,749,'light','stand',true,true);
  await capture(412,749,'dark','jam',true);
  await capture(1366,768,'light','stand',true,true);
  await capture(1366,768,'dark','jam',true);
  await capture(808,325,'light','jam',true);
  await capture(375,667,'dark','practice',false);
  await capture(360,640,'light','stand',false);
  await capture(320,568,'light','library',false);
  await capture(3440,1440,'dark','stand',false);
  fs.writeFileSync(path.join(out,'checks.json'),JSON.stringify({errors,measurements},null,2));
  assert.deepEqual(errors,[]);
  const bad=measurements.filter(v=>v.mode!=='current' && (v.current!==1 || v.active!=='nav-'+v.place || v.count!==5 || v.failures.length || v.overlap));
  console.log(measurements.length,'views,',bad.length,'failed');
  assert.equal(bad.length,0);
  await sheets();
})().catch(e=>{console.error(e);process.exitCode=1}).finally(async()=>{await browser?.close();server.kill()});
