// From checkout root with Playwright on NODE_PATH. No shared storage, permissions or external traffic.
const fs = require('node:fs'), path = require('node:path'), {once} = require('node:events');
const {spawn} = require('node:child_process'), {createHash} = require('node:crypto');
const {chromium} = require('playwright');
const out = process.argv[2] || fs.mkdtempSync(path.join(require('node:os').tmpdir(),'interval-review-'));
fs.mkdirSync(out,{recursive:true});
const digest = s => createHash('sha256').update(s).digest('hex').slice(0,16);
function build(){
  return Object.fromEntries(fs.readdirSync('.').filter(f=>/\.(html|js|css|json|webmanifest)$/.test(f)).sort()
    .map(f=>[f,digest(fs.readFileSync(f))]));
}
const report={start:build(),screens:[],errors:[],returns:[]};
let server,browser;
function inspect(name){
  const dialogs = [...document.querySelectorAll('dialog[open]')];
  const root = dialogs.at(-1) || document.body;
  const box = el=>el.getBoundingClientRect(), label = el => el.dataset.k || el.id || el.tagName;
  const tidy = s=>String(s||'').replace(/\s+/g,' ').trim().slice(0,98);
  const controls = [];
  const all = root.querySelectorAll('button,a[href],input,select,textarea,summary,[role=button],[role=radio],[role=tab],[role=switch],[tabindex="0"]');
  for(const el of all){
    let {width:w,height:h,left:x,top:y}=box(el);
    if(!w||!h||!el.checkVisibility({visibilityProperty:true,opacityProperty:true})||el.closest('[inert]'))continue;
    const cx=x+w/2,cy=y+h/2,center=cx>=0&&cx<innerWidth&&cy>=0&&cy<innerHeight;
    const top=center?document.elementFromPoint(cx,cy):null;
    const text=tidy(el.innerText), title=tidy(el.title), aria=tidy(el.getAttribute('aria-label'));
    const linked=tidy((el.getAttribute('aria-labelledby')||'').split(/\s+/).map(k=>document.getElementById(k)?.innerText).join(' ')||el.labels?.[0]?.innerText);
    const icon=el.querySelector('.iv-ico svg,svg');
    const glyph=icon&&!icon.closest('.udf-neck')?icon.innerHTML.slice(0,1500):null;
    controls.push({id:label(el),role:el.getAttribute('role')||el.localName,text,title,aria,linked,
      glyph,iconOnly:!!glyph&&!text,emptyIcon:!!el.querySelector('.iv-ico:empty'),disabled:el.disabled||el.ariaDisabled==='true',
      x:Math.round(x),y:Math.round(y),w:+w.toFixed(1),h:+h.toFixed(1),center,hit:top?el.contains(top):false,
      block:top&&!el.contains(top)?label(top):'',tab:el.tabIndex,pressed:el.getAttribute('aria-pressed')});
  }
  return {name,w:innerWidth,h:innerHeight,route:location.hash,focus:label(document.activeElement),modal:dialogs.length,
    width:document.documentElement.scrollWidth,main:document.querySelector('.iv-main')?.scrollWidth,
    headings:[...root.querySelectorAll('h1,h2,h3')].filter(el=>box(el).width).slice(0,6).map(el=>tidy(el.innerText)),controls};
}
async function scan(w,h,dark,base){
  const c=await browser.newContext({viewport:{width:w,height:h},hasTouch:w<900,serviceWorkers:'block',permissions:[],reducedMotion:'reduce'});
  const p=await c.newPage();
  p.setDefaultTimeout(12000);
  p.on('pageerror',e=>report.errors.push([w,p.url().split('#')[1],e.message]));
  await p.route('**/*',r=>r.request().url().startsWith(base)?r.continue():r.abort());
  await p.addInitScript(d=>{
    Object.defineProperty(navigator,'mediaDevices',{value:undefined});
    localStorage.setItem('interval.tour.v1','done');
    localStorage.setItem('interval.prefs.v1',JSON.stringify({theme:d?'dark':'light',volume:0}));
  },dark);
  await p.goto(base+'#/stand',{waitUntil:'domcontentloaded'});
  const key=k=>p.locator('[data-k="'+k+'"]:visible').first();
  const click=k=>key(k).click();
  const pause=()=>p.waitForTimeout(420);
  const focus=()=>p.evaluate(()=>document.activeElement.dataset.k||document.activeElement.id||document.activeElement.tagName);
  const capture=async n=>{
    await pause();await p.evaluate(()=>document.fonts.ready);
    const s=await p.evaluate(inspect,n);s.dark=dark;
    for(let el of s.controls)if(el.glyph)el.glyph=digest(el.glyph);
    report.screens.push(s);
    if(w===375||w===1366)await p.screenshot({path:path.join(out,w+'-'+n+'.png')});
    console.log(w,n,s.controls.length);
  };
  async function route(id,ready,n){
    await p.evaluate(r=>location.hash='#/'+r,id);
    await key(ready).waitFor();
    await capture(n);
  }
  try{
    await key('stand-today').waitFor();
    await capture('Home');
    for(const [k,n] of [['ctx-chip','Key'],['pulse-chip','Pulse'],['tuner','Tuner'],[await key('settings-rail').count()?'settings-rail':'settings','Settings'],['find','Search']]){
      if(!await key(k).count()){report.errors.push([w,'unavailable',k]);continue}
      await click(k);
      if(k==='find')await key('find-input').fill('Note Finder');
      await capture(n);
      const before=await focus();
      if(k==='find'){
        await p.keyboard.press('Enter');await key('pr-note-11').waitFor();await pause();
        const after=await focus();await p.keyboard.press('Tab');
        report.returns.push({w,k,before,after,tab:await focus()});
      }else{
        await p.keyboard.press('Escape');await pause();
        report.returns.push({w,k,before,after:await focus()});
      }
    }
    for(const args of [['practice','pr-find','Practice'],['practice/today','pr-note-11','Daily'],['practice/land?level=2','jam-go','Targets'],
      ['library','lib-go-guitar-path','Library'],['library/B00','lib-back','B00'],['library/B03','lib-back','B03'],['library/E07','lib-back','E07'],
      ['fretboard','fb-lens:shapes','Board'],['fretboard/keys','fb-lens:shapes','Circle'],['jam','jam-play','Jam']]){
      try{
        await route(...args);
        const extras = {Practice:[['pr-mode-seg:courses','Courses']],Library:[['lib-tab:reference','Reference'],['lib-tab:chords','Chords'],['lib-tab:terms','Terms']],Board:[['fb-lens:boxes','Boxes'],['fb-lens:intervals','Intervals']]}[args[2]]||[];
        for(const [id,title] of extras){await click(id);await capture(title)}
        if(extras.length)await click(extras.length===1?'pr-mode-seg:drills':extras.length===2?'fb-lens:shapes':'lib-tab:lessons');
      }catch(e){report.errors.push([w,args[0],e.message.slice(0,110)])}
    }
    await click('jam-mode:write');await capture('Write');
    await click('jam-tray:arrangement');await capture('Section');
    await click('jam-tray:drums');await capture('Drums');
    await click('jam-tray:band');await capture('Band');
    await click('ivs-song');await key('ivs-rename').waitFor();await capture('Tracks');
  }finally{await c.close()}
}
(async()=>{
  server=spawn(process.execPath,['dev/tools/serve.mjs','0'],{windowsHide:true});
  const base=(await once(server.stdout,'data'))[0].toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0];
  browser=await chromium.launch({channel:'chrome',args:['--mute-audio','--disable-webgl']});report.chrome=browser.version();
  for(const [w,h,d] of [[375,667,false],[1366,768,false],[320,600,true],[808,325,true]]){
    try{await scan(w,h,d,base)}catch(e){report.errors.push([w,e.message.slice(0,160)])}
  }
})().finally(async()=>{
  report.end=build();
  fs.writeFileSync(path.join(out,'controls.json'),JSON.stringify(report));
  console.log(out,report.errors);
  await browser?.close();server?.kill();
});
