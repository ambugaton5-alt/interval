const { chromium } = require('playwright');
const { pathToFileURL } = require('node:url');
const path = require('node:path');
const assert = require('node:assert/strict');

(async () => {
 const browser=await chromium.launch({channel:'chrome',headless:true,args:['--mute-audio']});
 try {
  const page=await browser.newPage({viewport:{width:1600,height:960}});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('console',m=>{if(m.type()==='error') errors.push(m.text())});
  await page.goto(pathToFileURL(path.join(__dirname,'build','Interval Studio.html')).href);
  await page.evaluate(()=>document.fonts.ready);
  const capture=async name=>{
   await page.mouse.move(0,0);
   await page.evaluate(()=>Promise.all([...document.images].map(e=>e.decode())));
   await page.screenshot({path:path.join(__dirname,'build',name+'.png'),animations:'disabled'});
  };
  for(const [i,name] of ['Alder','Regent','Strata'].entries()){
   await page.keyboard.press(String(i+1));
   await capture(name+' - Interval');
  }
  const click=s=>page.locator(s).first().click({timeout:4000});
  const read=async s=>page.locator(s).first().innerText();
  const checkLayout=async (width,height)=>{
    await page.setViewportSize({width,height});
    const issues=await page.evaluate(()=>{
      const results=[];
      const $=s=>document.querySelector(s);
      const rect=s=>$(s).getBoundingClientRect();
      if(document.documentElement.scrollWidth>innerWidth+1||document.documentElement.scrollHeight>innerHeight+1)results.push('page overflow');
      for(const el of document.querySelectorAll('.rail button,.model,.frame,.song,.modules,#score,.strip,.session,.utilities')){
        if(el.scrollWidth>el.clientWidth+1) results.push(el.className+' overflows by '+(el.scrollWidth-el.clientWidth));
      }
      const plate=rect('#plate');
      const gap=plate.left+plate.width*.195-rect('#prev').right;
      if(gap<0)results.push('amp covered by '+(-gap));
      for(const el of document.querySelectorAll('.knob,.lever')){
        const r=el.getBoundingClientRect();
        if(!el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)))results.push('control obstructed');
      }
      return results;
    });
    console.log(width,height,issues);
    if(issues.length) errors.push(...issues);
  };
  for (const size of [[3440,1440],[1920,1080],[1440,900],[1366,768],[1280,720],[1024,768]]){
    await checkLayout(...size);
    if(size[0]===3440)await capture('Strata - Ultrawide');
  }
  await page.setViewportSize({width:1600,height:960});
  await click('#next');
  await click('#theme');
  await capture('Alder - Day');
  await click('#theme');
  await click('#prev');
  await click('.lever');
  assert.equal(await read('#mode'),'Band only');
  assert.equal(await page.locator('#plate').getAttribute('data-state'),'5');
  await click('.lever');
  assert.equal(await read('#mode'),'Reference mix');
  await click('[data-model="1"]');
  await click('[data-switch=STANDBY]');
  assert.equal(await read('#mode'),'Band only');
  await click('[data-switch=POWER]');
  assert.equal(await page.locator('#plate').getAttribute('data-state'),'4');
  await click('[data-switch=POWER]');
  await page.keyboard.press('1');
  const dial=page.locator('#dial0');
  const value=()=>dial.getAttribute('aria-valuenow');
  const original=await value();
  const r=await dial.boundingBox();
  await page.mouse.move(r.x+r.width/2,r.y+r.height/2);
  await page.mouse.down();
  await page.mouse.move(r.x+r.width/2,r.y-65);
  await page.mouse.up();
  assert.notEqual(await value(),original);
  const adjusted=await value();
  await page.keyboard.press('2');
  await page.keyboard.press('1');
  assert.equal(await value(),adjusted);
  await click('#match');
  assert.equal(await value(),original);
  await click('#play');
  await page.waitForFunction(()=>RigAudio.playing && RigAudio.rms>0,{},{timeout:5000});
  await click('[data-slot=drums]');
  assert.equal(await page.locator('.pattern b').count(),64);
  await click('[data-slot=mixer]');
  await click('.info [data-source="2"]');
  assert.equal(await read('#mode'),'Band only');
  await click('.info [data-source="0"]');
  await page.locator('.info input[data-mix="0"]').press('ArrowLeft');
  assert.equal(await read('#mix output'),'-0.5 dB');
  await click('#match');
  assert.equal(await read('#mix output'),'0.0 dB');
  await click('[data-slot=arranger]');
  await click('.info [data-jump="2"]');
  assert(await page.evaluate(()=>RigAudio.time>=4.8 && RigAudio.time<6));
  await click('[data-slot=rig]');
  await click('#loop');
  await page.evaluate(()=>{RigAudio.seek(9.45)});
  await page.waitForFunction(()=>!RigAudio.playing && RigAudio.time===0,{},{timeout:4000});
  await click('#focus');await page.keyboard.press('Escape');
  for(const name of ['library','chords','song','settings','tools','source','home','about']){
    await click('[data-view="'+name+'"]');
    assert(await page.locator('dialog').isVisible());
    await click('#close');
  }
  await click('[data-view="library"]');
  await click('dialog [data-model="2"]');
  assert.equal(await page.locator('#plate').getAttribute('data-state'),'2');
  assert(!await page.locator('dialog').isVisible());
  console.log(errors);
  assert.deepEqual(errors,[]);
 } finally {await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
