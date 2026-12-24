// Run at checkout root with Playwright on NODE_PATH. Local observation, no profile reuse.
const {chromium}=require('playwright'),{spawn}=require('node:child_process'),{once}=require('node:events');
const {readFileSync}=require('node:fs'),{createHash}=require('node:crypto');
const print=(...a)=>console.log(...a.map(x=>typeof x==='string'?x:JSON.stringify(x)));
const key=k=>'[data-k="'+k+'"]:visible';
async function walk(){
  const server=spawn(process.execPath,['dev/tools/serve.mjs','0'],{windowsHide:true});
  let browser;
  try{
    let base=(await once(server.stdout,'data'))[0].toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0];
    browser=await chromium.launch({channel:'chrome',args:['--mute-audio']});
    print(browser.version(),createHash('sha256').update(readFileSync('index.html')).digest('hex'));
    async function fresh(width,height,first=false,route=''){
      const page=await browser.newPage({viewport:{width,height},permissions:[],hasTouch:width<960});
      page.setDefaultTimeout(8000);
      page.setDefaultNavigationTimeout(30000);
      page.on('pageerror',e=>print('ERROR',e.message));
      if(!first)await page.addInitScript(()=>{localStorage.setItem('interval.tour.v1','done');Object.defineProperty(navigator,'mediaDevices',{value:undefined})});
      await page.goto(base+route,{waitUntil:'domcontentloaded'});
      await page.locator('.iv-nav').waitFor();
      await page.evaluate(()=>document.fonts.ready);
      await page.waitForTimeout(first?1500:550);
      return page;
    }
    const click=async(p,k)=>{await p.locator(key(k)).first().click();await p.waitForTimeout(550)};
    async function state(p,title,detail=false){
      print(title,await p.evaluate(detail=>{
        const $=s=>document.querySelector(s),m=$('.iv-main'),a=document.activeElement;
        const txt=n=>n?.innerText?.trim().replace(/\s+/g,' '),box=n=>n?.getBoundingClientRect();
        const dim=n=>[box(n).width,box(n).height].map(Math.round).join('x');
        const btns=n=>[...n.querySelectorAll('a,button,summary,input')].filter(e=>e.getClientRects().length&&box(e).width)
          .map(e=>[e.dataset.k||e.getAttribute('href')||e.id, (txt(e)||e.getAttribute('aria-label')||e.title).slice(0,32),dim(e)].join(' '));
        const modal=$('dialog[open],.ivt-card');
        return {url:location.hash,place:$('.iv').dataset.place,title:txt($('.iv-title')),main:dim(m),scroll:[m.scrollTop,m.scrollHeight],focus:a.dataset.k||a.id||a.tagName,
          headings:[...m.querySelectorAll('h1,h2,h3')].filter(e=>e.getClientRects().length).slice(0,12).map(txt),
          nav:detail?btns($('.iv-rail')):undefined,bar:detail?btns($('.iv-bar')):undefined,
          dock:btns($('.iv-dock')),text:txt(modal||m)?.slice(0,detail?600:155),
          controls:detail?btns(modal||m).slice(0,42):undefined};
      },detail));
    }
    let p;
    if(process.argv.includes('--tasks')){
      p=await fresh(375,667);
      const go=k=>click(p,k);
      await go('nav-practice');await go('pr-mode-seg:courses');
      const courses=async()=>print('Course search',await p.evaluate(()=>[document.querySelector('.iv-pr5-courses').getBoundingClientRect().height, document.querySelector('[data-k=pr-find]').value, document.querySelector('.iv-x3-find-none').innerText,document.querySelector('.iv-pr5-courses').textContent.slice(0,100)]));
      await courses();await p.locator(key('pr-find')).fill('Instant Landmarks');await courses();
      await go('nav-fretboard');await p.waitForTimeout(3000);await go('nav-stand');
      print('Lead neck',await p.evaluate(()=>{const n=document.querySelector('.iv-sth-minineck');return [n?.namespaceURI,n?.getBoundingClientRect().height,n instanceof SVGElement]}));
      await go('nav-library');await go('lib-B03');await p.locator(key('lib-back')).waitFor();
      print('B03 links',await p.locator('.iv-main a:visible').evaluateAll(a=>a.filter(b=>b.hash&&!b.hash.startsWith('#/library')).map(b=>[b.innerText,b.hash]).slice(0,14)));
      await go('settings');await p.goBack();await p.waitForTimeout(600);await state(p,'Back from sheet');
      await p.locator('.iv-main a[href^="#/practice/changes"]:visible').first().click();
      await p.waitForTimeout(1300);await state(p,'B03 drill',true);
      await p.goBack();await p.waitForTimeout(800);await state(p,'B03 Back');
      await go('nav-stand');await state(p,'After detour');
      await p.close();return;
    }
    if(process.argv.includes('--menus')){
      p=await fresh(375,667);
      const go=k=>click(p,k);
      const esc=async()=>{await p.keyboard.press('Escape');await p.waitForTimeout(420)};
      const modal=async k=>{
        await go(k);await state(p,k,true);await esc();
        print('Escape',k,await p.evaluate(()=>[document.activeElement.dataset.k||document.activeElement.tagName,document.querySelectorAll('dialog[open]').length]));
      }
      await modal('ctx-chip');await modal('pulse-chip');await modal('settings');
      await go('find');
      for(const q of ['home','stand','pins','today','circle','keys','chords','play your first two chords','backing track','courses','metronome','tuning','note finder']){
        await p.locator('dialog[open] input:visible').first().fill(q);await p.waitForTimeout(350);
        print('find',q,(await p.locator('dialog[open]').last().innerText()).replace(/\s+/g,' ').slice(0,240));
      }
      await esc();print('Find after Escape',await p.evaluate(()=>[!!document.querySelector('.iv-find[open]'),document.querySelector('.iv-find input')?.value]));
      if(await p.locator('.iv-find[open]').count())await esc();
      await go('nav-fretboard');await go('fb-lens:keys');await state(p,'Harmony',true);
      await go('fb-lens:chords');await state(p,'FB Chords',true);
      await go('nav-library');await go('lib-tab:chords');await state(p,'Lib Chords',true);
      await go('lib-tab:reference');await state(p,'Reference',true);
      await go('lib-tab:terms');await state(p,'Terms',true);
      await go('nav-jam');await go('ivs-song');await state(p,'Songs',true);await esc();
      await p.close();return;
    }
    if(process.argv.includes('--links')){
      p=await fresh(412,749,true,'#/library/B03');
      await state(p,'B03 direct',true);
      await click(p,'nav-stand');await state(p,'direct Home');
      await p.goBack();await p.waitForTimeout(650);await state(p,'Back');
      await click(p,'find');await p.locator('dialog[open] input:visible').first().fill('Note Finder');await p.waitForTimeout(800);await p.keyboard.press('Enter');await p.waitForTimeout(1200);
      await state(p,'From Find');await p.goBack();await p.waitForTimeout(650);await state(p,'Back again');
      await p.evaluate(()=>location.hash='#/misspelled');await p.waitForTimeout(650);await state(p,'Unknown');
      await click(p,'nav-jam');print('Home target',await p.locator(key('nav-stand')).getAttribute('href'));
      await p.evaluate(()=>location.hash='#/library/%');await p.waitForTimeout(650);await state(p,'Incomplete escape');
      await p.close();return;
    }
    if(process.argv.includes('--paths')){
      p=await fresh(375,667);
      const go=async k=>click(p,k), home=()=>go('nav-stand');
      const read=async name=>state(p,name,true);
      const scroll=async y=>{await p.locator('.iv-main').evaluate((m,y)=>m.scrollTop=y,y);await p.waitForTimeout(550)};
      await scroll(260);await go('nav-library');await p.locator(key('lib-go-guitar-path')).waitFor();
      print('Start here top and main bottom',await p.evaluate(()=>[document.querySelector('[data-k=lib-go-guitar-path]').getBoundingClientRect().top,document.querySelector('.iv-main').getBoundingClientRect().bottom]));
      await home();await state(p,'Home after leaving lower down');
      await home();await state(p,'Home again');
      await go('stand-today');await p.locator(key('pr-note-11')).waitFor();await p.waitForTimeout(3000);await read('Daily');
      await home();await read('After starting');
      await go('nav-library');await go('lib-B03');await p.locator(key('lib-back')).waitFor();await scroll(680);
      await p.waitForTimeout(3100);await read('Reading');
      await home();await read('After reading');
      await go('nav-library');await state(p,'Back to reading');
      await go('nav-library');await state(p,'Second Library tap');
      await go('nav-jam');await go('jam-mode:write');await read('Write');
      await go('jam-mode:play');await go('jam-play');await p.waitForTimeout(3000);await state(p,'Band');
      await home();await read('Away');
      if(await p.locator(key('dock-go')).count())await go('dock-go');
      await state(p,'After checking for Return');
      await p.close();return;
    }
    p=await fresh(375,667,true);await state(p,'First launch',true);await p.close();
    for(const [w,h] of [[375,667],[412,749],[808,325],[1366,768]]){
      p=await fresh(w,h);await state(p,w+' root',w===375);
      const shot=async name=>{if(process.env.IV_AUDIT_SCREENSHOTS)await p.screenshot({path:require('node:path').join(process.env.IV_AUDIT_SCREENSHOTS,w+'-'+name+'.png')})};
      await shot('root');
      for(const name of ['fretboard','library','practice','jam','stand']){
        await click(p,'nav-'+name);await state(p,w+' '+name,w===375||w===1366&&name==='jam');
        await shot(name);
      }
      await p.close();
    }
  }finally{await browser?.close();server.kill()}
}
walk().catch(e=>{console.error(e);process.exitCode=1});
