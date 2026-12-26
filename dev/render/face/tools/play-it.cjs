'use strict';
// PORT=41857 CHROME=/usr/bin/chromium node tools/play-it.cjs
const assert=require('node:assert/strict');
const {chromium}=require(process.env.PW||'playwright');
const path=require('node:path');
const port=process.env.PORT||41857;
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME||undefined,args:['--disable-gpu','--autoplay-policy=no-user-gesture-required','--mute-audio']});
 try {
  const errors=[], p=await browser.newPage({viewport:{width:3440,height:1440},reducedMotion:'reduce'});
  p.setDefaultTimeout(300000);
  p.on('pageerror',e=>{errors.push(e.message); console.error(e.message.slice(0,200));});
  p.on('console',m=>{if(m.text().includes('band could')||m.text().includes('No new band'))console.log(m.text().slice(0,180));});
  await p.goto('http://127.0.0.1:'+port+'/stage.html?flat',{waitUntil:'domcontentloaded'});
  await p.waitForFunction(()=>window.stage?.library && stage.glossary && stage.catalogue && stage.band.ready());
  const snap=label=>process.env.SHOTS?p.screenshot({path:path.join(process.env.SHOTS,label+'.png')}):null;
  const button=k=>p.locator('#idea [data-k="'+k+'"]');
  const click=k=>button(k).click(), read=()=>p.evaluate(()=>({scale:stage.state.scale,id:stage.ex?.id,
    notes:stage.scene.notes.map(n=>[n.name,n.s,n.f,!!n.waits]), busy:stage.ex?.busy,
    text:document.querySelector('#idea').innerText, song:stage.song?.id}));
  await p.evaluate(()=>stage.showIdea('ruler',{tonic:'D',scale:'dorian'}));
  assert.equal(await button('play-it').count(),1,'no way out of the reading');
  const saved=()=>p.evaluate(()=>{
    const {songs,over,rounds}=JSON.parse(localStorage.getItem('interval-stage')||'{}');
    return JSON.stringify({songs,over,rounds,form:stage.song?.form});
  });
  const old=await read(),before=await saved();
  await snap('ruler');
  await click('play-it');
  const ready=await read();
  assert.deepEqual(ready.notes,[['D',3,7,false],['F',4,6,false],['B',5,7,false]]);
  assert.match(ready.text,/sixth/);
  await snap('ready');
  await p.keyboard.press('Control+z');
  await p.keyboard.press('3');
  assert.deepEqual((await read()).notes,ready.notes);
  await p.keyboard.press('/');
  await p.keyboard.press('Escape');
  assert.equal((await read()).id,'improvise');
  await click('go-it');
  await click('go-it');
  assert.ok(!(await read()).busy,'stop during load');
  if (!process.env.VAMP) await click('change-it');
  await click('pace-it');
  await click('go-it');
  await p.waitForFunction(()=>stage.band.ours.playing()&&!stage.band.ours.where()?.counting);
  console.log('playing',await p.evaluate(()=>stage.band.ours.where()));
  if (!process.env.VAMP) {
    await p.waitForFunction(()=>stage.band.ours.where()?.name==='G7');
    assert.match((await read()).text,/Land on B/);
  }
  await p.waitForFunction(()=>stage.scene.notes.filter(n=>n.waits).length===2);
  assert.equal(await p.evaluate(()=>[...stage.board.cur.pens.values()].some(n=>n.goal)),false,'ink appeared without me');
  const point=await p.evaluate(()=>stage.board.where(5,7));
  await p.mouse.click(point.x,point.y);
  await p.waitForFunction(()=>[...stage.board.cur.pens.values()].some(n=>n.goal===1));
  console.log('band did not fill the ink, a press did');
  await snap('wait');
  await p.waitForFunction(()=>stage.band.ours.moment()?.alone && !stage.scene.notes.length);
  assert.doesNotMatch((await read()).text,/fret|Dm7|G7|sixth/i);
  await snap('alone');
  await p.waitForFunction(()=>stage.scene.notes.length===3 && stage.band.ours.where()?.bar<4);
  console.log('the band returned');
  await click('back-it');
  assert.equal(await saved(),before,'temporary music leaked into the shelf');
  assert.deepEqual(await read(),old,'back to the same idea');
  assert.equal(await p.evaluate(()=>stage.band.ours.playing()),false);
  await p.setViewportSize({width:1500,height:800});
  for(const scale of ['major','minor','lydian','mixolydian','phrygian','locrian','harmonicMinor','melodicMinor','phrygianDominant','lydianDominant','mixolydianFlat6','majorPentatonic','minorPentatonic']){
    await p.evaluate(scale=>stage.showIdea(scale.endsWith('Pentatonic')?'boxes':'ruler',{tonic:'A',scale,seen:true}),scale);
    await click('play-it');
    assert.ok(await p.evaluate(()=>{const el=document.querySelector('#idea');return el.scrollWidth<=el.clientWidth+1;}),'overflow '+scale);
    const a=await read(); assert.equal(a.scale,scale); assert.equal(a.notes.length,3);
    await p.keyboard.press('Escape'); assert.notEqual((await read()).id,'improvise');
  }
  assert.deepEqual(errors,[]); console.log('PASS');
 } finally {await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
