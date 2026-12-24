// Run with node --test dev/tests/navigation.cjs. All profiles are disposable.
const {test,before,after} = require('node:test');
const assert = require('node:assert/strict');
const {chromium} = require('playwright');
const {spawn} = require('node:child_process');
const {once} = require('node:events');
let server, browser, base;
before(async()=>{
  server=spawn(process.execPath,['dev/tools/serve.mjs','0'],{windowsHide:true});
  base=(await once(server.stdout,'data'))[0].toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0];
  browser=await chromium.launch({channel:'chrome',args:['--mute-audio']});
});
after(async()=>{await browser?.close();server?.kill()});
const key=k=>'[data-k="'+k+'"]';
async function fresh(t,width=412,height=749,route=''){
  const p=await browser.newPage({viewport:{width,height},hasTouch:width<900,permissions:[],serviceWorkers:'block'});
  p.setDefaultTimeout(9000);
  p.setDefaultNavigationTimeout(35000);
  const errors=[];
  p.on('pageerror',e=>{console.error(e);errors.push(e.message)});
  t.after(async()=>{await p.close();assert.deepEqual(errors,[])});
  await p.addInitScript(dark=>{
    if(dark)localStorage.setItem('interval.prefs.v1',JSON.stringify({theme:'dark'}));
    Object.defineProperty(navigator,'mediaDevices',{value:undefined});
  },width===375);
  await p.goto(base+route,{waitUntil:'domcontentloaded'});
  await p.waitForSelector(key('nav-stand'));
  await p.evaluate(()=>document.fonts.ready);
  return p;
}
async function tap(p,k){
  await p.locator(key(k)+':visible').first().click();
}
async function shot(p,name){
  if(!process.env.IV_SHOTS)return;
  await p.waitForTimeout(500);
  await p.screenshot({path:require('node:path').join(process.env.IV_SHOTS,p.viewportSize().width+'-'+name+'.png')});
}
test('keyless events leave focus and Find alone, and keyboard shortcuts still work',async t=>{
  const p=await fresh(t);
  const input=p.locator(key('find-input'));
  const keyless=()=>p.evaluate(()=>{
    const target=document.activeElement;
    const accepted=target.dispatchEvent(new Event('keydown',{bubbles:true,cancelable:true}));
    return accepted && target===document.activeElement;
  });
  assert.ok(await keyless());
  assert.equal(await input.isVisible(),false);
  await tap(p,'nav-library');
  await tap(p,'lib-tab:lessons');
  await p.waitForSelector(key('lib-B03'));
  for(const shortcut of ['/','Control+k','Meta+k']){
    await p.keyboard.press(shortcut);
    await input.waitFor();
    await input.focus();
    assert.ok(await keyless());
    await input.fill('C');
    await p.keyboard.press('/');
    assert.equal(await input.inputValue(),'C/');
    // Empty the search so Escape reaches the dialog instead of clearing the field.
    await input.fill('');
    await p.keyboard.press('Escape');
    await input.waitFor({state:'hidden'});
    assert.ok(p.url().includes('#/library'));
  }
});
test('Jam follows the player across tools, Stop, return, example and tuner',async t=>{
  const p=await fresh(t,412,749,'#/jam');
  const live=()=>p.evaluate(()=>!!(interval.audio.current()?.carryJam && interval.audio.isPlaying()));
  const play=async()=>{await tap(p,'jam-play');await p.waitForFunction(()=>interval.audio.current()?.carryJam,null,{timeout:25000})};
  await play();
  for(const place of ['fretboard','library','practice','stand']){
    await tap(p,'nav-'+place);
    await p.waitForSelector(key('away-chord'));
    if(place==='fretboard'){
      await p.waitForSelector('.iv-place-fretboard .udf-board:visible');
      await p.waitForFunction(()=>document.querySelector('[data-k=away-chord]').textContent!=='Count-in');
      await shot(p,'away');
      await p.locator('.iv-at-neck .udf-board:visible .udf-cell[data-s="0"][data-f="2"]').first().tap();
      assert.ok(await live(),'single note did not interrupt the band');
    }
    if(place==='library'){await tap(p,'lib-tab:lessons');await tap(p,'lib-B03');}
    if(place==='practice')await p.waitForSelector(key('cmp-both'));
    if(place==='stand')await shot(p,'home-playing');
    assert.ok(await live(),place);
  }
  await tap(p,'dock-go');
  await p.waitForURL('**/#/jam');
  assert.ok(await live());
  await tap(p,'nav-library');
  await tap(p,'dock-stop');
  assert.ok(!await live());
  await tap(p,'nav-jam');await play();
  await tap(p,'nav-stand');await tap(p,'tuner');
  await p.waitForFunction(()=>!interval.audio.isPlaying());
  await p.keyboard.press('Escape');
  await tap(p,'nav-jam');await play();await tap(p,'nav-library');
  await p.evaluate(()=>interval.audio.playScore([{at:0,midis:[60],len:1}],{owner:'Example',place:'library'}));
  assert.ok(!await live());
  await tap(p,'nav-stand');
  assert.ok(!await live());
  await tap(p,'nav-jam');await play();
  await p.evaluate(()=>location.hash='/practice/find-note?level=1');
  await p.waitForURL('**/#/fretboard/shapes');
  await p.waitForSelector('.iv-place-fretboard .udf-board:visible');
  assert.ok(await live(),'a bookmarked note lookup leaves the band playing');
  await tap(p,'nav-practice');
  await tap(p,'cmp-both');
  await p.waitForFunction(()=>interval.audio.current()?.owner==='Compare chords');
  assert.ok(!await live(),'explicit comparison playback takes over');
});
test('Home alias, scroll, unknown path, menus, named guide return and tool search',async t=>{
  const p=await fresh(t,375,667,'#/home');
  await p.waitForSelector(key('stand-guide'));
  assert.match(await p.innerText(key('nav-stand')),/Home/);
  await shot(p,'home');
  await p.locator('.iv-main').evaluate(m=>m.scrollTop=260);
  await tap(p,'nav-library');await p.waitForSelector(key('ref-chip-all'));
  await shot(p,'library');
  assert.ok((await p.locator(key('ref-chip-all')).boundingBox()).y<540);
  await tap(p,'lib-tab:lessons');
  await tap(p,'lib-studies');
  await p.waitForSelector(key('lib-bts-BTS-CREEP'));
  await tap(p,'lib-studies');
  await tap(p,'nav-stand');
  await p.waitForSelector('.iv[data-place=stand]');
  assert.equal(await p.locator('.iv-main').evaluate(m=>m.scrollTop),0);
  for(const bad of ['#/misspelled','#/library/%']){
    await p.evaluate(bad=>location.hash=bad,bad);
    await p.waitForURL('**/#/stand');
    await tap(p,'receipt-close');
    await p.locator('.iv-receipt').waitFor({state:'hidden'});
  }
  await tap(p,'nav-practice');
  await p.waitForSelector(key('cmp-both'));
  await shot(p,'tools');
  assert.match(await p.innerText(key('nav-practice')),/Tools/);
  assert.equal(await p.locator('.iv-tool-list [data-k^="tool-"]').count(),11);
  assert.equal(await p.locator('.iv-pr5-drill,.iv-pr5-course').count(),0);
  for(const [query,title,hash] of [['home','Home','#/stand'],['tools','Tools','#/practice'],['note map','Note map','#/fretboard/shapes']]){
    await tap(p,'find');
    await p.fill(key('find-input'),query);
    assert.equal(await p.innerText('#iv-find-list [aria-selected=true] strong'),title);
    await p.keyboard.press('Enter');
    await p.waitForURL(base+hash);
  }
  await tap(p,'nav-library');
  await tap(p,'lib-tab:lessons');
  await tap(p,'lib-B03');
  await p.locator('.iv-main a[href^="#/practice/compare?root=E"]:visible').first().click();
  await p.waitForSelector(key('cmp-both'));
  assert.equal(new URL(p.url()).hash,'#/practice/compare?root=E&from=maj&to=min');
  await shot(p,'compare');
  const labelBox=await p.locator(key('pr-back')+' .iv-btn-t').first().boundingBox();
  assert.ok(labelBox.width>10,'visible Lesson return');
  await tap(p,'stand-pin-here');
  await tap(p,'find');
  await p.fill(key('find-input'),'pins');
  await p.keyboard.press('Enter');
  await p.waitForSelector('#iv-sth-pins');
  await p.waitForFunction(()=>document.activeElement.id==='iv-sth-pins');
  await tap(p,'nav-practice');
  await p.waitForSelector(key('cmp-both'));
  const back=p.locator(key('pr-back')+':visible').first();
  assert.equal(await back.getAttribute('href'),'#/library/B03');
  assert.match(await back.getAttribute('aria-label'),/Play your first two chords/);
  await back.click();
  await p.waitForSelector(key('lib-back'));
  await p.waitForTimeout(400);
  assert.ok(await p.locator('.iv-main').evaluate(m=>m.scrollTop>100));
});
test('The chosen comparison survives Home, Back and a place switch',async t=>{
  const p=await fresh(t,412,749,'#/practice');
  await tap(p,'cmp-swap');
  const hash='#/practice/compare?root=F&from=min&to=maj';
  await p.waitForURL(base+hash);
  await p.waitForFunction(hash=>IntervalStore.getJSON('interval.stand.v1')?.checkpoint?.href===hash,hash);
  const samePair=async()=>{
    await p.waitForURL(base+hash);
    await p.waitForSelector(key('cmp-both'));
    assert.equal(await p.innerText(key('cmp-a')),'Fm');
    assert.equal(await p.innerText(key('cmp-b')),'F');
  };
  await tap(p,'nav-stand');
  await p.waitForSelector(key('stand-guide'));
  assert.match(await p.locator(key('stand-resume')).innerText(),/Fm → F/);
  await p.goBack();
  await samePair();
  await tap(p,'nav-stand');
  await tap(p,'stand-resume');
  await samePair();
  await tap(p,'nav-library');
  await p.waitForSelector(key('ref-chip-all'));
  await tap(p,'nav-practice');
  await samePair();
  await tap(p,'nav-practice');
  await p.waitForURL(base+'#/practice');
  await p.waitForSelector(key('cmp-both'));
});
test('Comparison controls fit on arrival and each direct tool remains reachable',async t=>{
  const p=await fresh(t,412,749,'#/practice');
  await p.waitForSelector(key('cmp-both'));
  const expected={
    neck:'#/fretboard/shapes',book:'#/library/chords',intervals:'#/fretboard/intervals',
    keys:'#/fretboard/keys',modes:'#/fretboard/modes',changes:'#/fretboard/common',
    pulse:null,tuner:null,tune:null,jam:'#/jam?fit=1',improvise:'#/jam?improvise=1'
  };
  for(const [w,h] of [[412,749],[375,667],[320,600],[808,325],[1366,768]]) {
    await p.setViewportSize({width:w,height:h});
    await p.evaluate(async()=>{
      document.querySelector('.iv-main').scrollTop=0;
      await document.fonts.ready;
      await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
    });
    const report=await p.locator('.iv-tools').evaluate(root=>{
      const main=root.closest('.iv-main'), box=main.getBoundingClientRect();
      const bad=[], tools={};
      for(const el of root.querySelectorAll('.iv-cmp-pick summary,.iv-cmp-pick>button,.iv-cmp-sounds .iv-btn,.iv-cmp-voices button,.iv-cmp-links a,.iv-tool-list :is(a,button)')){
        const r=el.getBoundingClientRect(), id=el.dataset.k;
        if(id==='cmp-return' && !r.width)continue;
        if(id?.startsWith('tool-'))tools[id.slice(5)]=el.getAttribute('href');
        if(r.left<box.left-1 || r.right>box.right+1 || r.height<44 || el.scrollWidth>el.clientWidth+2)
          bad.push(id||el.textContent);
        if(el.closest('.iv-cmp-pick,.iv-cmp-sounds') && (r.top<box.top-1 || r.bottom>box.bottom+1 ||
           !el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)))) bad.push('covered '+id);
      }
      if(main.scrollTop>0 || main.scrollWidth>main.clientWidth+1)bad.push('unexpected scroll');
      return {bad,tools};
    });
    assert.deepEqual(report.tools,expected);
    assert.deepEqual(report.bad,[],'controls at '+w+' '+report.bad.join(', '));
    for (const k of ['tool-jam','tool-improvise']) {
      await p.locator(key(k)).scrollIntoViewIfNeeded();
      await p.locator(key(k)).click({trial:true});
    }
  }
});
test('Tools keyboard selection, reference lookup, history and directory search',async t=>{
  const p=await fresh(t,375,667,'#/practice');
  await tap(p,'cmp-from');
  await p.waitForSelector(key('cmp-from:maj')+':focus');
  await p.keyboard.press('End');
  assert.equal(await p.locator(':focus').getAttribute('data-k'),'cmp-from:aug');
  await p.keyboard.press('Enter');
  const hash='#/practice/compare?root=F&from=aug&to=min';
  await p.waitForURL(base+hash);
  await p.waitForFunction(hash=>IntervalStore.getJSON('interval.stand.v1')?.checkpoint?.href===hash,hash);
  assert.equal(await p.locator(':focus').getAttribute('data-k'),'cmp-from');
  await tap(p,'tool-intervals');
  await p.waitForURL(base+'#/fretboard/intervals');
  await p.goBack();
  await p.waitForURL(base+hash);
  await tap(p,'find');
  await tap(p,'find-scope-practice');
  const input=p.locator(key('find-input'));
  await input.fill('zznosuchtool');
  await p.waitForSelector(key('find-reset'));
  await input.fill('interval');
  assert.equal(await p.innerText('#iv-find-list [aria-selected=true] strong'),'Intervals');
  await input.press('Enter');
  await p.waitForURL(base+'#/fretboard/intervals');
  await p.goBack();
  await p.waitForURL(base+hash);
  assert.equal(await p.innerText(key('cmp-a')),'Faug');
});
for(const [w,h] of [[320,600],[412,749],[808,325],[1366,768]]){
  test('Reachable navigation at '+w,async t=>{
    const p=await fresh(t,w,h);
    await p.waitForSelector(key('stand-guide'));
    for(const [place,ready] of [['stand','stand-guide'],['library','ref-chip-all'],['practice','cmp-both'],['fretboard','fb-lens:shapes'],['jam','jam-play']]){
      if(place!=='stand')await tap(p,'nav-'+place);
      await p.waitForSelector(key(ready));
      await p.waitForTimeout(300);
      await shot(p,place);
      const report=await p.evaluate(()=>{
        const box=n=>n.getBoundingClientRect();
        const visible=n=>box(n).width&&getComputedStyle(n).visibility!=='hidden';
        const inside=n=>visible(n)&&box(n).left>=-1&&box(n).right<=innerWidth+1&&box(n).bottom<=innerHeight+1;
        return {settings:[...document.querySelectorAll('[data-k=settings],[data-k=settings-rail]')].filter(visible).length,
          outside:[...document.querySelectorAll('.iv-nav a,.iv-bar-tools>button,.iv-itabs button')].filter(n=>visible(n)&&!inside(n)).map(n=>n.dataset.k),
          main:box(document.querySelector('.iv-main')).height,overflow:document.documentElement.scrollWidth-innerWidth};
      });
      console.log(w,place,report);
      assert.equal(report.settings,1);
      assert.deepEqual(report.outside,[]);
      assert.ok(report.overflow<=1);
    }
  });
}
