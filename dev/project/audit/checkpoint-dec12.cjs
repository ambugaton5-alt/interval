// Read-only checkpoint survey. Run at the checkout root with Node Playwright.
// Only a disposable Chrome context and the named, new output folder are written.
const {chromium}=require('playwright');
const fs=require('node:fs');
const {join}=require('node:path');
const {spawn}=require('node:child_process');
const {once}=require('node:events');
const assert=require('node:assert/strict');
const {createHash}=require('node:crypto');
const out=process.argv[2];
assert(out,'Pass a fresh output folder');
fs.mkdirSync(out);
const hash=path=>createHash('sha256').update(fs.readFileSync(path)).digest('hex');
const manifest=()=>Object.fromEntries(fs.readdirSync('.').filter(f=>/\.(?:js|html|css|json)$/.test(f)).map(f=>[f,hash(f)]));
const report={build:manifest(),views:[],errors:[]};
async function survey(browser,base,width,height,theme){
  const context=await browser.newContext({viewport:{width,height},permissions:[],hasTouch:width<600,isMobile:width<600});
  const p=await context.newPage();
  p.on('pageerror',e=>report.errors.push(e.message));
  await p.addInitScript(theme=>{
    localStorage.setItem('interval.tour.v1','done');
    localStorage.setItem('interval.prefs.v1',JSON.stringify({theme}));
    Object.defineProperty(navigator,'mediaDevices',{value:undefined});
  },theme);
  for(const route of ['stand','practice','library','library/B03','fretboard','fretboard/modes','jam']){
    await p.goto(base+'index.html#/'+route,{waitUntil:'domcontentloaded'});
    await p.waitForFunction(place=>document.querySelector('.iv-place:not([hidden])')?.dataset.place===place,
      route.split('/')[0]);
    await p.evaluate(()=>document.fonts.ready);
    await p.waitForTimeout(1300);
    const metrics=await p.evaluate(()=>{
      const el=document.querySelector('.iv-place:not([hidden])');
      const main=document.querySelector('.iv-main').getBoundingClientRect();
      const buttons=[...el.querySelectorAll('button,a[href],[role=button],input,select,textarea')];
      const hits=buttons.filter(b=>{
        const r=b.getBoundingClientRect();
        if(!r.width||!r.height||r.top<main.top||r.bottom>main.bottom||r.left<0||r.right>innerWidth)return false;
        const top=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);
        return top && b.contains(top);
      });
      const labels=hits.map(b=>[b.getAttribute('aria-label')||b.innerText||b.title||b.getAttribute('data-k')||'?',Math.round(b.getBoundingClientRect().width),Math.round(b.getBoundingClientRect().height)]);
      return {hash:location.hash,theme:document.documentElement.style.colorScheme,
        overflow:document.documentElement.scrollWidth-innerWidth,
        text:el.innerText.replace(/\s+/g,' ').slice(0,240),
        controls:labels.length,short:labels.filter(([,w,h])=>w<44||h<44),labels:labels.map(l=>l[0]).slice(0,14)};
    });
    report.views.push({width,height,route,...metrics});
    console.log(width,route,metrics.hash,metrics.controls,metrics.short.length,metrics.overflow);
    await p.screenshot({path:join(out,width+'-'+route.replace('/','-')+'.png')});
  }
  if(width===390){
    const key=k=>p.locator('[data-k="'+k+'"]');
    for(const k of ['ivs-song','ivtb-job-swap','ivtb-swap-chords'])await key(k).click();
    await key('ivj-tl-q').fill('Brooding');
    const option=key('ivtb-swapitem-chords-minordescent3');
    await option.waitFor();
    report.search={term:'Brooding',option:await option.innerText(),matches:await p.locator('.ivtb-cardwrap.is-loop:visible').count()};
  }
  await context.close();
}
(async()=>{
  const server=spawn(process.execPath,['dev/tools/serve.mjs','0'],{windowsHide:true});
  let browser;
  try{
    const [line]=await once(server.stdout,'data');
    const base=line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0];
    browser=await chromium.launch({channel:'chrome',args:['--mute-audio','--enable-unsafe-swiftshader']});
    report.chrome=browser.version();
    await survey(browser,base,390,844,'light');
    await survey(browser,base,1366,768,'dark');
    report.changed=Object.entries(manifest()).filter(([k,v])=>v!==report.build[k]).map(([k])=>k);
    fs.writeFileSync(join(out,'survey.json'),JSON.stringify(report,null,2)+'\n');
    assert.deepEqual(report.errors,[]);
    assert.deepEqual(report.changed,[]);
  }finally{await browser?.close();server.kill();}
})().catch(e=>{console.error(e);process.exitCode=1;});
