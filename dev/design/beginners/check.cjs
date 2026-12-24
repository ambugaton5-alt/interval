'use strict';
const {chromium}=require('playwright');
const {preview}=require('./phone/preview.cjs');
const path=require('node:path'),{pathToFileURL}=require('node:url'),fs=require('node:fs'),assert=require('node:assert/strict');
const file=path.join(__dirname,'Interval-Beginners.html');
const fixture=pathToFileURL(file).href;
const screens=[[320,700],[360,760],[390,844],[808,325],[1366,768]];
async function run(){
 const b=await chromium.launch({channel:'chrome',args:['--mute-audio','--disable-gpu']});
 const errors=[],traffic=[],bad=[];
 try{
  const p=await b.newPage({hasTouch:true,offline:true});
  p.setDefaultTimeout(4400);p.on('pageerror',e=>errors.push(e.message));p.on('request',r=>{if(/^http/.test(r.url()))traffic.push(r.url())});
  await p.goto(fixture);
  await p.evaluate(()=>document.fonts.ready.then(()=>true));
  const routes=await p.evaluate(()=>[
   ...['uke','guitar'].flatMap(i=>sessions[i].flatMap((_,s)=>phases.map((_,phase)=>route(i,s,phase)))),
   'songs',...catalogue.map(s=>'s/'+s.id+'/listen'),...slugs.map(id=>'s/'+id+'/jam')]);
  assert.equal(routes.length,60);
  await p.evaluate(()=>{
   window.__hits=[];
   const pl=Pick.play;
   Pick.play=(...args)=>{const ok=pl(...args);if(!ok)throw Error('note '+args);__hits.push(args.slice(0,3));return ok};
  });
  for(const [width,height] of screens){
   await p.setViewportSize({width,height});
   const failures=await p.evaluate(routes=>{
    let broken=[];
    for(const url of routes){
      history.replaceState(null,'','#'+url);draw();
      if(!document.querySelector('h1')||current!==url||document.body.scrollWidth>innerWidth)broken.push([url,innerWidth,document.body.scrollWidth]);
      for(const el of document.querySelectorAll('button,.neck,.tempo')){
       const r=el.getBoundingClientRect();
       if(r.width>0&&(r.left< -1||r.right>innerWidth+1||el.scrollWidth>el.clientWidth+3))broken.push([url,innerWidth,el.className,el.textContent.slice(0,36),r.left,r.right,el.clientWidth,el.scrollWidth]);
      }
      if(mode!=='songs'&&seq.length){
       for(const ch of seq){
        if(ch.frets.length!==instruments[toolKey].open.length||!ch.frets.some(x=>x>=0))broken.push(['shape',url]);
        const expected={Am:'0,4,9',B:'3,6,11',C:'0,4,7',Cm:'0,3,7',D:'2,6,9',Em:'4,7,11',F:'0,5,9',G:'2,7,11'};
        const notes=ch.frets.flatMap((f,j)=>f<0?[]:[(instruments[toolKey].midi[j]+f)%12]);
        if([...new Set(notes)].sort((a,b)=>a-b).join(',')!==expected[ch.name])broken.push(['pitches',url,ch.name,notes]);
        for(let a=0;a<ch.frets.length;a++){
         const f=ch.frets[a];if(f<0)continue;
         const bank=IntervalDemoBank[toolKey==='triad'?'guitar':toolKey];
         for(const capo of toolKey==='uke'?[0,1]:[0])if(!bank[a+(toolKey==='triad'?3:0)]?.[f+capo])broken.push(['sample',url,a,f]);
        }
       }
      }
    }
    return broken;
   },routes);
   bad.push(...failures);
  }
  console.log('views',routes.length*screens.length,'layout, chord & sample issues',bad.length,bad.slice(0,7));
  const at=async url=>{await p.goto(fixture+'#'+url);await p.waitForFunction(x=>current===x,url)};
  const btn=k=>'[data-do="'+k+'"]',tap=async k=>p.tap(btn(k));
  await p.setViewportSize({width:390,height:844});await at('r/uke/0/2');
  await tap('one');await p.waitForFunction(()=>__hits.length>=2);
  assert.deepEqual(await p.evaluate(()=>__hits.splice(0)),[['uke',2,0],['uke',2,1]]);
  await tap('one');await tap('loop');await p.waitForSelector('.wire.lit');
  await tap('more');assert.equal(await p.inputValue('#tempo'),'64');
  await tap('guide');assert.equal(await p.getAttribute(btn('click'),'aria-pressed'),'true');
  await tap('loop');assert.equal(await p.locator('.lit').count(),0);
  await tap('timer');await p.waitForFunction(()=>document.querySelector('#clock').textContent==='4:59');
  await tap('timer');await tap('reset');
  await p.tap('.compact');await p.tap('.parts button:nth-child(4)');await p.waitForFunction(()=>n===3);
  await p.tap('.steps button:nth-child(4)');await tap('capo');await tap('bookmark');
  await p.tap('.order button:first-child');assert.deepEqual(await p.evaluate(()=>__hits.splice(0).slice(-4)),[['uke',0,3],['uke',1,1],['uke',2,1],['uke',3,1]]);
  await p.goto('about:blank');await p.goto(fixture);await p.waitForSelector('.bookmark.saved');assert(p.url().endsWith('#r/uke/3/3'));
  await p.tap('.switch button:last-child');await p.tap('.steps button:first-child');await p.tap('[data-string="5"]');await p.waitForSelector('.tunings .active');
  await p.tap('nav button:last-child');
  await p.fill('#search','Am G C');assert.equal(await p.locator('.song').count(),2);
  await p.selectOption('#filter','uke');assert.deepEqual(await p.locator('.song b').allTextContents(),['Riptide']);
  await p.selectOption('#filter','any');await p.fill('#search','C → Cm');assert.deepEqual(await p.locator('.song b').allTextContents(),['Creep']);
  await p.fill('#search','minor');assert.equal(await p.locator('.song').count(),1);await p.tap('.song');
  await p.waitForFunction(()=>current==='s/creep/listen');
  await p.evaluate(()=>{const pl=Pick.play;window.__notes=[];Pick.play=(...args)=>{__notes.push(args.slice(0,3));return pl(...args)}});
  await tap('one');await p.waitForFunction(()=>__notes.length===2);assert.deepEqual(await p.evaluate(()=>__notes),[['guitar',4,5],['guitar',4,4]]);
  await tap('one');await p.waitForFunction(()=>__notes.length===8);
  assert.deepEqual(await p.evaluate(()=>__notes.slice(2)),[['guitar',3,5],['guitar',4,5],['guitar',5,3],['guitar',3,5],['guitar',4,4],['guitar',5,3]]);
  await p.tap('.duo button:last-child');await p.waitForFunction(()=>current==='s/creep/jam');await tap('loop');await p.waitForSelector('.lit');
  await p.tap('.back');await p.waitForFunction(()=>current==='songs');assert.equal(await p.locator('.lit').count(),0);
  assert.deepEqual(traffic,[]);
  console.log('Touch, isolated strings, loop, tuner, capo, click, timer, bookmark and search passed without network.');
  const q=await b.newPage();q.on('pageerror',e=>errors.push(e.message));
  const requests=[];
  await q.route('**/*',r=>{if(r.request().url()==='http://localhost:8765/')return r.fulfill({contentType:'text/html',body:fs.readFileSync(file)});
   requests.push(r.request().url());return r.fulfill({contentType:'text/html',body:'Simulated offline video'})});
  await q.goto('http://localhost:8765/#s/creep/listen');
  assert.equal(await q.locator('iframe').count(),0);assert.equal(requests.length,0);
  await q.click(btn('loop'));await q.waitForSelector('.lit');await q.click(btn('video'));await q.waitForSelector('iframe');
  assert.equal(await q.evaluate(()=>loop),false);assert(requests.some(s=>s.includes('youtube-nocookie.com/embed/XFkzRNyygfk?start=12')));
  await q.keyboard.press('Escape');await q.waitForSelector('iframe',{state:'detached'});
  console.log('Explicit video opt-in, mutual stop, close passed with intercepted player request.');
  const local=await preview({address:'127.0.0.1'},0,60000);
  try{
   const mobile=await b.newPage({viewport:{width:375,height:740},hasTouch:true,isMobile:true,deviceScaleFactor:2});
   mobile.on('pageerror',e=>errors.push(e.message));mobile.setDefaultTimeout(12000);
   await mobile.goto(local.url,{waitUntil:'domcontentloaded'});
   await mobile.getByText('Major to minor in Creep').tap();
   await mobile.tap(btn('one'));await mobile.waitForSelector('.wire.lit');
   assert.equal(await mobile.evaluate(()=>focusOnly&&current==='s/creep/listen'&&document.documentElement.scrollWidth===375),true);
   await mobile.close();
   console.log('Phone preview served over loopback. Mobile tap started the isolated comparison.');
  }finally{local.stop()}
  assert.deepEqual(errors,[]);assert.equal(bad.length,0);
  if(process.argv.includes('--screenshots')){
   const shots=path.join(__dirname,'screens');
   fs.mkdirSync(shots,{recursive:true});
   for(const [width,height,id,name] of [[390,844,'r/uke/0/2','ukulele'],[375,810,'s/creep/listen','creep'],[1366,840,'r/guitar/3/3','guitar']]){
    const view=await b.newPage({viewport:{width,height},offline:true,deviceScaleFactor:width<500?2:1});
    await view.goto(fixture+'#'+id);
    await view.evaluate(()=>document.fonts.ready.then(()=>true));
    await view.screenshot({path:path.join(shots,name+'.jpg'),quality:92,fullPage:true,animations:'disabled'});
    await view.close();
   }
  }
 }finally{await b.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1})
