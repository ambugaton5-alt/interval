// From the checkout root: node dev/design/navigation-contents/preview.cjs [--check] [--desk] [--dark]
// Chrome and Playwright only. The dev server ignores dev/ and uses a fresh local origin.
const {chromium}=require('playwright');
const {spawn}=require('node:child_process');
const {once}=require('node:events');
const fs=require('node:fs');
const path=require('node:path');

const assert=require('node:assert/strict');
const places=['jam','fretboard','library','practice','stand'];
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
async function visit(w,h,theme,first,walk=false){
  const p=await open(w,h,theme,first);
  const capture=async tag=>p.screenshot({path:path.join(out,w+'-'+theme+'-'+first+'-'+tag+'.png')});
  const openIndex=async()=>{await p.click('.open-contents');await p.waitForSelector('dialog.contents[open]')};
  const read=async (kind,id)=>{
    const m=await p.evaluate(()=>{
      const rect=e=>e.getBoundingClientRect(),main=rect(document.querySelector('#iv-main'));
      const hit=e=>{const b=rect(e);return b.width>=43.99&&b.height>=43.99&&b.left>=0&&b.right<=innerWidth+.1&&b.bottom<=innerHeight+.1&&b.top>=0&&e.contains(document.elementFromPoint(b.x+b.width/2,b.y+b.height/2))};
      const links=[...document.querySelectorAll('.iv-nav a')];
      for(const a of links){
        const note=a.querySelector('small');
        if(note.offsetWidth && rect(note).right+3>rect(a.querySelector('.mini')).left)throw Error('Caption meets image at '+innerWidth);
      }
      return {room:[main.width,main.height],current:links.filter(a=>a.getAttribute('aria-current')==='page').map(a=>a.dataset.k),
        count:links.length,misses:links.filter(e=>!hit(e)).map(e=>e.dataset.k)};
    });
    measurements.push({w,h,theme,kind,id,...m});
    if(kind!=='original'&&(m.count!==5||m.current.join()!=='nav-'+id||m.misses.length))console.log('check',JSON.stringify(measurements.at(-1)));
  };
  for(const kind of ['original','margin','contents']){
    await mode(p,kind);await capture(kind);
    if(kind==='contents'){
      await openIndex();await capture('open');
      await p.keyboard.press('Escape');await p.waitForSelector('dialog.contents',{state:'hidden'});
      assert.equal(await p.evaluate(()=>document.activeElement.matches('.open-contents')),true);
      await openIndex();
    }
    await read(kind,first);
    if(kind==='contents')await p.click('.contents header button');
  }
  if(walk)for(const kind of ['contents','margin']){
    await mode(p,kind);
    for(const id of places){
      if(kind==='contents')await openIndex();
      const slug='a[data-k=nav-'+id+']';
      if(w<900)await p.tap(slug);else await p.click(slug);
      await p.waitForSelector(slug+'[aria-current=page]',{state:'attached'});
      await p.waitForSelector('.iv-place:not([hidden]) '+ready[id]);
      if(kind==='contents')await openIndex();
      await read(kind,id);
      if(kind==='contents')await p.keyboard.press('Escape');
    }
  }
  console.log(w,theme,first,'ok');await p.context().close();
}
(async()=>{
  const [start]=await once(server.stdout,'data');
  base=start.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0];
  browser=await chromium.launch({channel:'chrome',headless:arg('check')||arg('sheets'),args:['--mute-audio']});

  if(!arg('check')){
    const p=await open(...(arg('desk')?[1366,768]:[412,749]),arg('dark')?'dark':'light','stand');
    console.log('Alt+1 Contents, Alt+2 Margin, Alt+0 Original. Close window to exit.');
    await once(p,'close');
    return;
  }
  fs.mkdirSync(out,{recursive:true});
  await visit(412,749,'dark','jam');
  await visit(412,749,'light','stand',true);
  await visit(1366,768,'light','stand',true);
  await visit(808,325,'dark','jam');
  await visit(320,568,'light','library');
  await visit(375,667,'light','fretboard');
  fs.writeFileSync(path.join(out,'checks.json'),JSON.stringify({errors,measurements},null,2));
  assert.deepEqual(errors,[]);
  assert.equal(measurements.filter(m=>m.kind!=='original'&&(m.count!==5||m.current.join()!=='nav-'+m.id||m.misses.length)).length,0);
  console.log(measurements.length,'observations');
})().catch(e=>{console.error(e);process.exitCode=1}).finally(async()=>{await browser?.close();server.kill()});
