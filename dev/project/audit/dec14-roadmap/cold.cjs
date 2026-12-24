// Compare a stable set of requested local files with budget_bytes.py.txt. Raw file sizes, not transfer or timing.
const fs=require('node:fs'), {once}=require('node:events'), {spawn}=require('node:child_process'), {chromium}=require('playwright');
const hash=()=>require('node:crypto').createHash('sha256').update(fs.readFileSync('index.html')).digest('hex').slice(0,16);
const server=spawn(process.execPath,['dev/tools/serve.mjs','0'],{windowsHide:true});
const evidence={start:hash(),sizes:[],starts:[]};
let browser;
(async()=>{
  const base=(await once(server.stdout,'data'))[0].toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0];
  browser=await chromium.launch({channel:'chrome',args:['--mute-audio','--disable-webgl']});
  async function fresh(tour,dark){
    const c=await browser.newContext({viewport:{width:375,height:667},hasTouch:true,permissions:[],serviceWorkers:'block'});
    const p=await c.newPage();p.setDefaultTimeout(20000);
    await p.route('**/*',r=>r.request().url().startsWith(base)?r.continue():r.abort());
    await p.addInitScript(({tour,dark})=>{
      if(!tour)localStorage.setItem('interval.tour.v1','done');
      localStorage.setItem('interval.prefs.v1',JSON.stringify({theme:dark?'dark':'light'}));
      Object.defineProperty(navigator,'mediaDevices',{value:undefined});
    },{tour,dark});
    return p;
  }
  for(const dark of [false,true])for(const [route,ready] of [['stand','stand-today'],['library','lib-go-guitar-path'],['fretboard','fb-lens:shapes'],['practice','pr-find'],['jam','jam-play']]){
    const p=await fresh(false,dark), files=new Set();
    p.on('request',r=>{if(r.url().startsWith(base))files.add(decodeURIComponent(new URL(r.url()).pathname.slice(1))||'index.html')});
    await p.goto(base+'#/'+route,{waitUntil:'domcontentloaded'});
    await p.waitForSelector('[data-k="'+ready+'"]');await p.waitForTimeout(1800);
    const rows=[...files].map(f=>[f,fs.existsSync(f)?fs.statSync(f).size:0]);
    const size=audio=>rows.filter(([f])=>f.endsWith('.mp3')===audio).reduce((n,[f,b])=>n+b,0);
    evidence.sizes.push({route,dark,raw:size(false),audio:size(true),rows});
    console.log(route,dark,size(false),size(true));await p.context().close();
  }
  for(const instrument of ['guitar','ukulele','bass','banjo'])for(let i=0;i<3;i++){
    const p=await fresh(true,false);
    await p.goto(base,{waitUntil:'domcontentloaded'});
    const tap=k=>p.locator('[data-k="'+k+'"]:visible').first().click();
    await tap('tour-inst-'+instrument);await p.waitForSelector('[data-k=tour-show]');
    const pick=p.locator('.is-finale .ivt-choice').nth(i);
    const choice=await pick.innerText();await pick.click();await p.waitForTimeout(850);
    const dest=new URL(p.url()).hash;
    await tap('nav-stand');await p.waitForSelector('[data-k=stand-today]');
    const set=await p.evaluate(()=>IVHost.daily.todaySet().rows.map(x=>[x.ex,x.lv]));
    evidence.starts.push({instrument,choice,dest,set});console.log(instrument,i,dest);await p.context().close();
  }
})().finally(async()=>{
  evidence.end=hash();
  fs.writeFileSync(process.argv[2]||'dev/project/audit/dec14-roadmap/cold.json',JSON.stringify(evidence,null,2));
  await browser?.close();server.kill();
});
