// Read the local app through the project test server. New, muted Chrome profiles only.
// From checkout root, with playwright on NODE_PATH, run node dev/project/audit/dec14-review/check.cjs
const fs=require('node:fs'), path=require('node:path'), {once}=require('node:events'), {spawn}=require('node:child_process'),{chromium}=require('playwright');
const dir=process.argv[2] || fs.mkdtempSync(path.join(require('node:os').tmpdir(),'iv-review-'));
fs.mkdirSync(dir,{recursive:true}); console.log(dir);
const log=(name,v)=>{console.log(name,JSON.stringify(v).slice(0,700));fs.writeFileSync(path.join(dir,name+'.json'),JSON.stringify(v,null,2)+'\n')};
const batches=process.argv.slice(3);
let b,base,sv,err=[];
const k=x=>'[data-k="'+x+'"]', vis=(p,x)=>p.locator(k(x)+':visible').first(), click=(p,x)=>vis(p,x).click(), wait=(p,t=430)=>p.waitForTimeout(t);
const shot=async(p,n)=>{await p.evaluate(()=>document.fonts.ready);await wait(p);await p.screenshot({path:path.join(dir,n+'.png')})};
const body=async p=>(await p.locator('body').innerText()).replace(/\n+/g,' | ');
async function fresh(route,w=375,h=667,tour=false,audio=false,dark=false){
  const ctx=await b.newContext({viewport:{width:w,height:h},hasTouch:w<920,permissions:[],serviceWorkers:'block'});
  const p=await ctx.newPage();
  p.on('close',()=>ctx.close().catch(()=>{}));
  p.setDefaultTimeout(32000);p.on('pageerror',e=>err.push([p.url().split('#')[1],e.message]));
  await p.route('**/*',r=>r.request().url().startsWith(base)?r.continue():r.abort());
  await p.addInitScript(({tour,audio,dark})=>{
    if(!tour)localStorage.setItem('interval.tour.v1','done');
    if(dark)localStorage.setItem('interval.prefs.v1',JSON.stringify({theme:'dark'}));
    Object.defineProperty(navigator,'mediaDevices',{value:undefined});
    if(audio){
      const raw=AudioNode.prototype.connect;
      window.taps=[];
      AudioNode.prototype.connect=function(...args){
        const dest=args[0];
        if(dest instanceof AudioDestinationNode && this.context instanceof AudioContext){
          const an=this.context.createAnalyser(); an.fftSize=2048;
          raw.call(this,an,args[1]||0,0); const val={node:this.constructor.name,peak:0};
          taps.push(val); const a=new Float32Array(an.fftSize);
          setInterval(()=>{an.getFloatTimeDomainData(a);for(const v of a)val.peak=Math.max(val.peak,Math.abs(v))},18);
        }
        return raw.apply(this,args);
      }
    }
  },{tour,audio,dark});
  await p.goto(base+route,{waitUntil:'domcontentloaded'});await vis(p,'nav-stand').waitFor();return p;
}
async function recall(){
  let p=await fresh('#/library/E07',412,749);
  const tg=p.locator('summary').filter({hasText:/Predict first/}).first();
  await tg.waitFor();await tg.scrollIntoViewIfNeeded();await shot(p,'circle-before');
  const rows=[];
  for(let i=0;i<4;i++){
    if(i){await tg.click();await wait(p,280)}
    rows.push(await p.evaluate(()=>IVSRS.read().items['reading:E07']||null));if(i===1)await shot(p,'circle-after')
  }
  log('recall',rows);await p.close();
}
async function volume(){
  const p=await fresh('#/jam',412,749,false,true);
  const settings=async()=>{await click(p,'settings');await click(p,'set-cat-sound');await vis(p,'set-vol-pct').waitFor()};
  await vis(p,'jam-play').waitFor();await settings();await click(p,'set-vol-mute');await shot(p,'mute');
  await p.keyboard.press('Escape');
  const watch=async()=>{await click(p,'jam-play');await wait(p,6800);
    const v=await p.evaluate(()=>({saved:JSON.parse(localStorage.getItem('interval.prefs.v1')).volume,playing:interval.audio.isPlaying(),master:IntervalBand.current()?.song?.master,taps}));
    if(v.playing)await click(p,'jam-play');return v};
  let a=await watch();await p.reload({waitUntil:'domcontentloaded'});await vis(p,'jam-play').waitFor();
  await settings();await shot(p,'mute-reload');const label=await vis(p,'set-vol-pct').innerText();await p.keyboard.press('Escape');
  let z=await watch();log('volume',{a,label,z});await p.close();
}
async function starts(){
  let data=[];
  for(const ins of ['guitar','ukulele','bass','banjo'])for(let i=0;i<3;i++){
    const p=await fresh('',375,667,true);await click(p,'tour-inst-'+ins);await vis(p,'tour-show').waitFor();
    if(!i&&ins==='guitar')await shot(p,'choose');
    const pick=p.locator('.is-finale .ivt-choice').nth(i);
    const name=await pick.innerText();await pick.click();await wait(p,910);
    if(!i)await shot(p,'start-'+ins);
    let row={ins,i,name,route:p.url().split('#')[1],content:(await body(p)).slice(0,300)};
    await click(p,'nav-stand');await vis(p,'stand-today').waitFor();
    row.plan=await p.evaluate(()=>IVHost.daily.todaySet().rows.map(x=>[x.ex,x.lv]));
    await click(p,'stand-today');await wait(p,850);row.round=(await body(p)).slice(0,360);
    console.log(ins,i,row.route,JSON.stringify(row.plan),row.round.slice(0,115));
    if(!i)await shot(p,'round-'+ins);
    data.push(row);await p.close()
  }
  log('starts',data);
}
async function survey(){
  let rows=[];
  for(const [w,h] of [[375,667],[1366,768],[320,600]]){
    const p=await fresh('#/stand',w,h,false,false,w===320);
    for(const [id,ready] of [['stand','stand-today'],['library','lib-go-guitar-path'],['library/B03','lib-back'],['practice','pr-find'],['practice/find-note?level=1','pr-note-11'],['fretboard','fb-lens:shapes'],['jam','jam-play']]){
      const name=id.split('?')[0].replace('/','-');
      await p.evaluate(r=>location.hash='#/'+r,id);await vis(p,ready).waitFor();await wait(p,550);await shot(p,name+'-'+w);
      const src=await p.evaluate(()=>{
        const root=document.querySelector('.iv-main'),all=q=>[...root.querySelectorAll(q)].filter(e=>e.offsetWidth&&getComputedStyle(e).visibility==='visible');
        const box=e=>e.getBoundingClientRect(), inView=e=>box(e).y>=box(root).y-1&&box(e).bottom<=box(root).bottom+1&&box(e).left>=-1&&box(e).right<=innerWidth+1;
        const els=all('button,a[href],input,select,[role=button],[role=radio]').filter(inView);
        const label=e=>e.dataset.k||e.ariaLabel||e.title||e.innerText?.slice(0,35)||e.className;
        const size=n=>els.filter(e=>Math.min(box(e).width,box(e).height)<n-.1).map(e=>[label(e),Math.round(box(e).width),Math.round(box(e).height)]);
        return {headings:all('h1,h2,h3,[role=heading]').map(e=>e.innerText).slice(0,10),focus:label(document.activeElement),visible:els.length,small:size(44),tiny:size(24),width:root.scrollWidth,main:root.clientWidth};
      });
      rows.push({id,w,...src,excerpt:(await body(p)).slice(0,1250)});
      console.log(w,id,src.headings.slice(0,3),src.visible,src.small.length,src.tiny.length);
      if(name==='library-B03'&&w===375){await p.locator('.iv-main').evaluate(m=>m.scrollTop=200);await shot(p,'chords')}
    }
    await p.close()
  }
  log('survey',rows)
}
async function versions(){
  const p=await fresh('#/jam',412,749);
  const ready=async p=>p.waitForFunction(()=>window.IVJam?.snapshot()?.song);
  await ready(p);
  await p.evaluate(()=>{
    const B=IntervalBand, s=structuredClone(IVJam.snapshot().song);
    for(const id of ['a','b'])B.saveSong(id,{...s,title:'Song '+id.toUpperCase(),edited:true});
    document.querySelector('.iv-jam').__jam.openSong('a')
  });
  const state=()=>p.evaluate(()=>{
    const b=IntervalBand,s=JSON.parse(IntervalStore.exportAll().keys['interval.band.v1']).songs;
    return {selected:b.songId,view:b.songs[b.songId].title,undo:document.querySelector('.iv-jam').__jam.songUndo.length,stored:[s.a.title,s.b.title]};
  });
  const q=await p.context().newPage();await q.goto(base+'#/jam',{waitUntil:'domcontentloaded'});await ready(q);
  let before=await state();
  await p.evaluate(()=>document.querySelector('.iv-jam').__jam.editSong(s=>s.title='Edited A','Renamed Edited A'));
  await wait(p);let edit=await state();
  await q.evaluate(()=>document.querySelector('.iv-jam').__jam.openSong('b'));
  await wait(p,850);let switched=await state();
  await p.bringToFront();await wait(p);
  const btn=vis(p,'jam-undo'),ui=await btn.count()&&await btn.isEnabled();
  if(ui)await btn.click();else await p.evaluate(()=>document.querySelector('.iv-jam').__jam.undoSong());
  await wait(p,800);log('undo',{before,edit,switched,ui,after:await state()});await q.close();
  await p.evaluate(()=>{
    const j=document.querySelector('.iv-jam').__jam; j.openSong('a');
    const orig=Storage.prototype.setItem;
    Storage.prototype.setItem=function(k,v){if(k==='interval.band.v1')throw new DOMException('refused','QuotaExceededError');return orig.call(this,k,v)};
    j.editSong(s=>s.title='New title','Renamed New title');
  });
  await wait(p,550);let refused=await state();await shot(p,'refused');
  await p.evaluate(()=>IntervalBand.setPlayer('gtr',{on:false}));
  log('save',{refused,after:await state()});await p.close();
}
async function pitch(){
  const p=await fresh('#/jam',412,749);
  await p.waitForFunction(()=>window.IVJam?.snapshot()?.song);
  await p.evaluate(()=>{
    const j=document.querySelector('.iv-jam').__jam;
    window.traces=[];j.api.audio.audition=(m,o)=>traces.push(m);
    j.editSong(s=>{s.sections[0].chords=['I','Vsus4','V','Iadd9'].map(x=>[IntervalBand.chordOf(x)]);s.sections[0].bars=4});
  });
  await click(p,'jam-mode:write');
  for(let i of [1,2,3,0]){await click(p,'jam-bar-'+i);await wait(p);if(i===1)await shot(p,'suspension')}
  log('audition',await p.evaluate(()=>({traces,tokens:IntervalBand.sectionTokens(IVJam.snapshot().song.sections[0]),key:interval.context.get().tonic})));
  await p.close();
}
async function controls(){
  const p=await fresh('#/stand',375,667);
  await vis(p,'stand-today').waitFor();let logbook={};
  await click(p,'tuner');await wait(p,650);await shot(p,'tuner');logbook.tuner=(await body(p)).slice(-900);await p.keyboard.press('Escape');
  const foc=()=>p.evaluate(()=>[document.activeElement.dataset.k,document.activeElement.tagName,document.activeElement.ariaLabel]);
  await wait(p);logbook.tunerClose=await foc();
  await click(p,'find');await vis(p,'find-input').fill('Note Finder');await wait(p);
  await p.keyboard.press('Enter');await vis(p,'pr-note-11').waitFor();await wait(p);
  logbook.findEnter=await foc();await p.keyboard.press('Tab');logbook.firstTab=await foc();
  await click(p,'nav-jam');await vis(p,'jam-play').waitFor();await click(p,'jam-mode:write');await wait(p);await shot(p,'write');
  logbook.write=(await body(p)).slice(0,950);
  await click(p,'nav-fretboard');await vis(p,'fb-lens:shapes').waitFor();await wait(p);
  logbook.board=(await p.locator('.iv-main').ariaSnapshot()).slice(0,2600);
  await click(p,'nav-library');await vis(p,'lib-go-guitar-path').waitFor();
  await p.evaluate(()=>location.hash='#/library/B00');await vis(p,'lib-back').waitFor();await wait(p);
  logbook.lesson=(await body(p)).slice(0,2400);log('controls',logbook);await p.close();
}
async function narrow(){
  const result=[];
  for(let [w,h] of [[320,600],[360,640],[375,667],[412,749]]){
    let p=await fresh('#/practice/today',w,h,false,false,w===320);
    await vis(p,'pr-note-11').waitFor();await shot(p,'daily-'+w);
    const check=async()=>p.evaluate(()=>{
      const r=document.querySelector('.iv-main'),box=r.getBoundingClientRect();
      const ls=[...document.querySelectorAll('.iv-pr-note')].map(el=>{
        const b=el.getBoundingClientRect(),c=document.elementFromPoint(b.x+b.width/2,b.y+b.height/2);
        return [el.dataset.k,Math.round(b.top),Math.round(b.bottom),c?.closest('button')===el,b.bottom<=box.bottom+1]
      });
      return {start:r.scrollTop,end:box.bottom,visible:ls.filter(x=>x[4]).length,hit:ls.filter(x=>x[3]).length,last:ls.at(-1)};
    });
    const first=await check();
    await vis(p,'pr-note-0').scrollIntoViewIfNeeded();await wait(p,500);
    result.push({w,h,first,scrolled:await check()});await p.close()
  }
  log('narrow',result)
}
async function waitInput(){
  const p=await fresh('#/practice/land?level=2',390,760);
  await vis(p,'jam-wait-toggle').waitFor();
  const on=await vis(p,'jam-wait-toggle').getAttribute('aria-pressed');
  if(on!=='true')await click(p,'jam-wait-toggle');
  let info=await p.evaluate(()=>{
    window.micCalls=0;
    if(window.IVListen){
      const prior=IVListen.state;
      IVListen.start=()=>{window.micCalls++;return false};
      return prior;
    }return 'absent'
  });
  await shot(p,'wait');const shown=await body(p);
  await click(p,'jam-go');await wait(p,500);
  log('wait-input',{info,calls:await p.evaluate(()=>window.micCalls),shown:shown.slice(0,1000)});await p.close()
}
(async()=>{
  sv=spawn(process.execPath,['dev/tools/serve.mjs','0'],{windowsHide:true});
  base=(await once(sv.stdout,'data'))[0].toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0];
  b=await chromium.launch({channel:'chrome',args:['--mute-audio']});
  console.log(b.version());
  for(const test of [recall,volume,starts,survey,versions,pitch,controls,narrow,waitInput])if(!batches.length||batches.includes(test.name)){
    try{await test()}catch(e){console.error(test.name,e);process.exitCode=1}
  }
  log('errors',err)
})().finally(async()=>{await b?.close();sv?.kill()});

