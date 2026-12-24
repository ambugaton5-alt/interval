// Read-only walk of the shell for the 13 Dec home/navigation audit.
// Run from the checkout root: NODE_PATH=<playwright> node dev/project/audit/claude-dec13-home/walk.cjs
const {chromium}=require('playwright'),{spawn}=require('node:child_process'),{once}=require('node:events');
const fs=require('node:fs'),path=require('node:path');
const OUT=path.join(__dirname,'shots');const log=[];
const print=(...a)=>{const s=a.map(x=>typeof x==='string'?x:JSON.stringify(x)).join(' ');console.log(s);log.push(s)};
const key=k=>'[data-k="'+k+'"]:visible';
(async()=>{
  const server=spawn(process.execPath,['dev/tools/serve.mjs','41790'],{windowsHide:true});
  await new Promise(r=>setTimeout(r,800));
  const base='http://127.0.0.1:41790/';
  const browser=await chromium.launch({channel:'chrome',args:['--mute-audio']});
  try{
    async function fresh(w,h,{first=false,route='',seed=null}={}){
      const ctx=await browser.newContext({viewport:{width:w,height:h},hasTouch:w<960,isMobile:w<960,deviceScaleFactor:1,serviceWorkers:'block'});
      const p=await ctx.newPage();p.setDefaultTimeout(9000);
      p.on('pageerror',e=>print('PAGEERROR',w,e.message));
      await p.addInitScript(({first,seed})=>{if(!first)localStorage.setItem('interval.tour.v1','done');if(seed)for(const[k,v]of Object.entries(seed))localStorage.setItem(k,v)},{first,seed});
      await p.goto(base+route,{waitUntil:'domcontentloaded'});
      await p.locator('.iv-nav').waitFor({state:'attached'});
      await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(first?1800:1200);
      return p;
    }
    const shot=async(p,name)=>{await p.screenshot({path:path.join(OUT,name+'.png')});};
    async function measure(p,label){
      const m=await p.evaluate(()=>{
        const q=s=>document.querySelector(s),R=n=>{if(!n||!n.getClientRects().length)return null;const b=n.getBoundingClientRect();return [Math.round(b.x),Math.round(b.y),Math.round(b.width),Math.round(b.height)]};
        const vis=n=>n&&n.getClientRects().length&&getComputedStyle(n).visibility!=='hidden';
        const main=q('.iv-main');const place=q('.iv').dataset.place;
        const sec=q(`.iv-place[data-place="${place}"]`)||main;
        const ctrls=[...sec.querySelectorAll('a,button,summary,input,select,[role=tab],[role=radio]')].filter(vis);
        const inView=ctrls.filter(e=>{const b=e.getBoundingClientRect();return b.bottom>0&&b.top<innerHeight});
        return {hash:location.hash,place,title:q('.iv-title')?.innerText,
          bar:R(q('.iv-bar')),rail:R(q('.iv-rail')),nav:R(q('.iv-nav')),dock:R(q('.iv-dock')),localnav:R(q('.iv-localnav')),
          navItems:[...document.querySelectorAll('.iv-nav .iv-navitem')].filter(vis).map(e=>e.innerText.trim()),
          barTools:[...document.querySelectorAll('.iv-bar-tools > *')].filter(vis).map(e=>e.dataset.k||e.className.split(' ')[0]),
          mainScroll:[main.clientHeight,main.scrollHeight],controls:ctrls.length,controlsInView:inView.length,
          headings:[...sec.querySelectorAll('h1,h2,h3')].filter(vis).slice(0,14).map(e=>e.innerText.trim().slice(0,50)),
          firstText:(sec.innerText||'').replace(/\s+/g,' ').slice(0,260)};
      });print(label,m);return m;
    }
    const click=async(p,k)=>{await p.locator(key(k)).first().click();await p.waitForTimeout(900)};
    const places=['stand','fretboard','library','practice','jam'];

    // 1. First launch
    let p=await fresh(412,749,{first:true});await shot(p,'00-first-launch');await measure(p,'first-launch');
    // try to step through first-run card
    for(let i=0;i<3;i++){const b=p.locator('.ivt-card button:visible, dialog[open] button:visible').first();if(await b.count()){await shot(p,'00-first-launch-'+(i+1));await b.click().catch(()=>{});await p.waitForTimeout(900);}}
    await shot(p,'00-first-launch-after');await measure(p,'after-first-run');
    await p.context().close();

    // 2. Phone upright, every place, plus full-page scroll captures
    p=await fresh(412,749);
    for(const id of places){await click(p,'nav-'+id);await shot(p,`10-phone-${id}`);await measure(p,'phone '+id);
      const [ch,sh]=await p.evaluate(()=>{const m=document.querySelector('.iv-main');return [m.clientHeight,m.scrollHeight]});
      for(let y=ch,i=1;y<sh&&i<6;y+=ch-80,i++){await p.evaluate(y=>document.querySelector('.iv-main').scrollTop=y,y);await p.waitForTimeout(350);await shot(p,`10-phone-${id}-s${i}`)}
      await p.evaluate(()=>document.querySelector('.iv-main').scrollTop=0);}
    // shell sheets
    await click(p,'nav-stand');
    for(const k of ['ctx-chip','tuner','find','settings']){const l=p.locator(key(k)).first();if(await l.count()){await l.click();await p.waitForTimeout(1000);await shot(p,`20-phone-sheet-${k}`);
      print('sheet',k,await p.evaluate(()=>{const d=[...document.querySelectorAll('dialog[open],.iv-sheet[open],[role=dialog]')].filter(n=>n.getClientRects().length);return d.map(n=>(n.innerText||'').replace(/\s+/g,' ').slice(0,400))}));
      await p.keyboard.press('Escape');await p.waitForTimeout(600);}}
    // sub-views: library reading, fretboard tabs, practice exercise, jam
    await click(p,'nav-library');const lb=p.locator(key('lib-B03'));if(await lb.count()){await lb.click();await p.waitForTimeout(1500);await shot(p,'30-phone-reading');await measure(p,'reading');}
    await click(p,'nav-practice');await shot(p,'31-phone-practice-again');
    const ex=p.locator('.iv-place-practice a:visible, .iv-place-practice button:visible').nth(4);
    await click(p,'nav-stand');await shot(p,'32-phone-stand-after-use');await measure(p,'stand after use');
    // Jam playing, then away
    await click(p,'nav-jam');const play=p.locator(key('jam-play'));if(await play.count()){await play.click();await p.waitForTimeout(2500);await shot(p,'33-phone-jam-playing');await measure(p,'jam playing');
      await click(p,'nav-fretboard');await shot(p,'34-phone-fretboard-while-playing');await measure(p,'fretboard while playing');
      await click(p,'nav-stand');await shot(p,'35-phone-stand-while-playing');}
    await p.context().close();

    // 3. Landscape phone and desktop
    for(const [w,h,tag] of [[808,325,'land'],[1366,768,'desk']]){
      p=await fresh(w,h);
      for(const id of places){await click(p,'nav-'+id);await shot(p,`40-${tag}-${id}`);await measure(p,tag+' '+id);}
      await p.context().close();
    }
  }finally{fs.writeFileSync(path.join(__dirname,'walk-log.txt'),log.join('\n'));await browser.close();server.kill();}
})().catch(e=>{console.error(e);process.exitCode=1});
