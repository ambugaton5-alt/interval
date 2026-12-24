// From the checkout root: node dev/design/navigation-glide/preview.cjs [--check] [--desk] [--dark]
// Chrome and Playwright only. The dev server ignores dev/ and uses a fresh local origin.
const {chromium}=require('playwright');
const {spawn}=require('node:child_process');
const {once}=require('node:events');
const fs=require('node:fs');
const path=require('node:path');

const assert=require('node:assert/strict');
const routes=['fretboard','library','stand','practice','jam'];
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
async function checkStudy(w,h,theme,route,walk){
  const p=await open(w,h,theme,route);
  const shot=async title=>p.screenshot({path:path.join(out,[w,theme,title].join('-')+'.png')});
  const link=id=>'[data-k=nav-'+id+']';
  const go=async id=>{
    if(w<900)await p.tap(link(id));else await p.click(link(id));
    await p.waitForSelector(link(id)+'[aria-current=page]');
    await p.waitForSelector('.iv-place:not([hidden]) '+ready[id]);
    await p.waitForTimeout(370);
    await check(p,'glide',theme,id);
  };
  await check(p,'glide',theme,route);
  await shot(route);
  if(walk){
    for(const id of ['library','fretboard','practice','jam','stand']){
      await go(id);
      if(id==='jam')await shot(id);
    }
    const center=async id=>{
      const b=await p.locator(link(id)).boundingBox();
      return [b.x+b.width/2,b.y+b.height/2];
    };
    const start=await center('stand'),dest=await center('jam');
    await p.mouse.move(...start);await p.mouse.down();
    await p.mouse.move(...dest,{steps:6});
    await p.waitForTimeout(395);
    await shot('peek');
    assert.equal(await p.locator('.glance.open').getAttribute('data-place'),'jam');
    assert.equal(await p.locator(nav+' .is-on').getAttribute('data-k'),'nav-stand');
    await p.mouse.up();
    await p.waitForSelector(link('jam')+'[aria-current=page]');
    await p.waitForTimeout(460);
    await p.mouse.move(...dest);await p.mouse.down();await p.mouse.move(...start);
    await p.mouse.move(w/2,h/2);await p.mouse.up();
    assert.equal(await p.locator(nav+' .is-on').getAttribute('data-k'),'nav-jam');
    await p.focus(link('jam'));await p.keyboard.press('ArrowLeft');
    assert.equal(await p.locator('.glance.open').getAttribute('data-place'),'practice');
    await p.keyboard.press('Escape');
    assert.equal(await p.locator('.glance.open').count(),0);
    await p.keyboard.press('Enter');
    await p.waitForSelector(link('practice')+'[aria-current=page]');
    await p.goBack();await p.waitForSelector(link('jam')+'[aria-current=page]');
    await p.emulateMedia({reducedMotion:'reduce'});
    await go('stand');
    assert.equal(await p.locator('.lens').evaluate(n=>n.getAnimations().length),0);
  }
  console.log(w,theme,'done');
  await p.context().close();
}
// Sample the browser's own animations at a fixed cadence, independent of capture speed.
async function motion(){
  const sharp=require('sharp');
  const p=await open(412,749,'light','jam');
  await p.tap('[data-k=nav-stand]');
  await p.waitForSelector('.iv-sth-now');await p.waitForTimeout(780);
  const client=await p.context().newCDPSession(p);
  const touch=(type,x)=>client.send('Input.dispatchTouchEvent',{type,touchPoints:x?[{x,y:708}]:[]});
  const frames=[],delay=[];
  const clip={x:0,y:542,width:412,height:207};
  const frame=async ms=>{
    const bytes=await p.screenshot({clip});
    frames.push(await sharp(bytes).resize(620,312).removeAlpha().raw().toBuffer());
    delay.push(ms);
  };
  await p.evaluate(()=>{
    const rail=document.querySelector('.iv-rail');
    window.pauseStudy=()=>{
      window.moving=rail.getAnimations({subtree:true}).filter(a=>a.playState==='running');
      for(const a of moving){a.pause();a.currentTime=0}
    };
    window.addEventListener('pointermove',()=>{void rail.offsetHeight;pauseStudy()});
  });
  const tween=async x=>{
    await touch('touchMove',x);
    await p.waitForFunction(id=>document.querySelector('.glance.open')?.dataset.place===id,x===282?'practice':'jam');
    for(let i=0;i<=7;i++){
      await p.evaluate(i=>{for(const a of moving)a.currentTime=i*30},i);
      if(!i){
        const left=await p.locator('.lens').evaluate(el=>el.getBoundingClientRect().x);
        assert.ok(Math.abs(left-(x===282?168:243))<5,'Transition should start from the previous selection at '+left);
      }
      await frame(i===7?720:30);
    }
    await p.evaluate(()=>{for(const a of moving)a.finish()});
  };
  await frame(950);
  await touch('touchStart',206);
  await p.waitForTimeout(420);
  await frame(520);
  await tween(282);
  assert.equal(await p.locator('.glance .copy span').evaluate(el=>el.scrollWidth<=el.clientWidth),true);
  await tween(357);
  await p.screenshot({path:path.join(out,'touch.png')});
  assert.equal(await p.locator('.glance.open').getAttribute('data-place'),'jam');
  assert.equal(await p.locator(nav+' .is-on').getAttribute('data-k'),'nav-stand');
  assert.match(await p.locator('.glance strong').textContent(),/Four-chord/);
  await p.evaluate(()=>{for(const a of moving)a.finish()});
  await touch('touchEnd');
  await p.waitForSelector('[data-k=nav-jam][aria-current=page]');
  await p.waitForTimeout(510);
  await frame(1650);
  await p.context().close();
  const gif=path.join(out,'gesture.gif');
  await sharp(Buffer.concat(frames),{raw:{width:620,height:312*frames.length,channels:3,pageHeight:312}})
    .gif({loop:0,delay,effort:5,dither:.34,keepDuplicateFrames:true}).toFile(gif);
  const {pages}=await sharp(gif,{animated:true}).metadata();
  assert.equal(pages,frames.length);
  console.log(pages,'gesture frames checked');
}
(async()=>{
  const [start]=await once(server.stdout,'data');
  base=start.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0];
  browser=await chromium.launch({channel:'chrome',headless:arg('check')||arg('sheets'),args:['--mute-audio']});

  if(!arg('check')){
    const p=await open(...(arg('desk')?[1366,768]:[412,749]),arg('dark')?'dark':'light','stand');
    console.log('Tap to open, hold and slide to preview, move away to cancel. Close the window to finish.');
    await once(p,'close');
    return;
  }
  fs.mkdirSync(out,{recursive:true});
  await motion();
  await checkStudy(412,749,'light','stand',true);
  await checkStudy(1366,768,'dark','jam',true);
  await checkStudy(412,749,'dark','jam',false);
  await checkStudy(1366,768,'light','stand',false);
  await checkStudy(808,325,'light','jam',true);
  await checkStudy(320,568,'light','library',false);
  await checkStudy(375,667,'dark','practice',false);
  await checkStudy(360,640,'light','practice',false);
  await checkStudy(3440,1440,'dark','stand',false);
  fs.writeFileSync(path.join(out,'checks.json'),JSON.stringify({errors,measurements},null,2));
  assert.deepEqual(errors,[]);
  const bad=measurements.filter(v=>v.mode!=='current' && (v.current!==1 || v.active!=='nav-'+v.place || v.count!==5 || v.failures.length || v.overlap));
  console.log(measurements.length,'views,',bad.length,'failed');
  assert.equal(bad.length,0);

})().catch(e=>{console.error(e);process.exitCode=1}).finally(async()=>{await browser?.close();server.kill()});
