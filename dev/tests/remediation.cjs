const {test,before,after}=require('node:test');
const assert=require('node:assert/strict');
const {spawn}=require('node:child_process');
const {once}=require('node:events');
const {chromium}=require('playwright');
let browser,server,base;
before(async()=>{
  server=spawn(process.execPath,['dev/tools/serve.mjs','0'],{windowsHide:true});
  base=(await once(server.stdout,'data'))[0].toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0];
  browser=await chromium.launch({channel:'chrome',args:['--mute-audio','--disable-webgl']});
});
after(async()=>{await browser?.close();server?.kill()});
async function fresh(t,width,height,serviceWorkers='block'){
  const c=await browser.newContext({viewport:{width,height},hasTouch:true,serviceWorkers});
  t.after(()=>c.close());
  await c.route('**/*',r=>r.request().url().startsWith(base)?r.continue():r.abort());
  await c.addInitScript(()=>{if(location.protocol==='http:')localStorage.setItem('interval.tour.v1','done')});
  c.setDefaultTimeout(25000);
  const errors=[];
  c.on('page',p=>p.on('pageerror',e=>errors.push(e.message)));
  t.after(()=>assert.deepEqual(errors,[]));
  return c.newPage();
}
const key=(p,k)=>p.locator('[data-k="'+k+'"]:visible').first();
test('download, reject a different file, verify without restoring',async t=>{
  const p=await fresh(t,375,667);
  await p.goto(base+'#/jam',{waitUntil:'domcontentloaded'});
  await key(p,'jam-play').waitFor();
  assert.ok(await p.evaluate(()=>{
    const s=interval.snapshot();
    return Object.isFrozen(s.context) && Object.isFrozen(s.preferences) && s.context!==interval.context.get() &&
      s.tempo.bpm===IntervalRhythm.tempo().bpm && s.song.id===IntervalBand.songId;
  }));
  await p.evaluate(()=>interval.api.openSettings('data'));
  await key(p,'data-device').uncheck();
  const [download]=await Promise.all([p.waitForEvent('download'),key(p,'data-backup').click()]);
  assert.match(await key(p,'data-said').innerText(),/Download started/);
  const input=p.locator('[data-k="data-verify-in"]');
  await input.setInputFiles({name:'wrong.json',mimeType:'application/json',buffer:Buffer.from('{}')});
  await p.waitForFunction(()=>document.querySelector('[data-k="data-said"]').textContent.includes('Nothing was restored'));
  assert.ok(!await p.evaluate(()=>IntervalStore.lastBackup()));
  await input.setInputFiles(await download.path());
  await p.waitForFunction(()=>IntervalStore.lastBackup());
  assert.match(await key(p,'data-status').innerText(),/Last verified backup/);
});
test('a disconnected installation identifies evicted files and missing band packs',async t=>{
  const p=await fresh(t,375,667,'allow');
  await p.goto(base+'?sw=1#/jam',{waitUntil:'domcontentloaded'});
  await p.waitForFunction(()=>navigator.serviceWorker.controller,null,{timeout:60000});
  const before=await p.evaluate(()=>IntervalOffline.inventory());
  assert.ok(before.missing.some(f=>f.startsWith('inst/')),JSON.stringify(before));
  assert.ok(!before.missing.includes('./manifest.webmanifest'));
  await p.evaluate(async()=>{
    const {shellCache}=await IntervalOffline.status();
    if(!await (await caches.open(shellCache)).delete('./manifest.webmanifest'))throw Error('missing manifest');
  });
  await p.context().setOffline(true);
  await p.reload({waitUntil:'domcontentloaded'});
  await key(p,'jam-play').waitFor();
  const after=await p.evaluate(()=>IntervalOffline.inventory());
  assert.ok(after.missing.includes('./manifest.webmanifest'),JSON.stringify(after));
});
async function hit(button) {
  await button.waitFor();
  await button.scrollIntoViewIfNeeded();
  const result=await button.evaluate(b=>{
    const {x,y,width:w,height:h}=b.getBoundingClientRect();
    return {name:b.dataset.k||b.dataset.l,x,y,w,h,hit:[[w/2,h/2],[8,8],[w-8,8],[8,h-8],[w-8,h-8]]
      .map(([dx,dy])=>b.contains(document.elementFromPoint(x+dx,y+dy)))};
  });
  assert.ok(result.w>=44 && result.h>=44 && result.hit.every(Boolean),JSON.stringify(result));
}
for (const [w,h] of [[375,667],[320,600],[808,325],[1366,768]]) test('Touch and keyboard '+w,async t=>{
  const p=await fresh(t,w,h);
  await p.goto(base+'#/library/terms',{waitUntil:'domcontentloaded'});
  const jump=key(p,'terms-jump');
  for(const L of ['A','M','Z','#']){
    await jump.click();
    const choices=p.locator('.iv-s3-letters button');
    assert.ok(await choices.count()>=20);
    const letter=L==='Z'?choices.nth((await choices.count())-2):p.locator('.iv-s3-letters [data-l="'+L+'"]');
    const actual=await letter.getAttribute('data-l');
    await letter.scrollIntoViewIfNeeded();
    await hit(letter);
    if(L==='M') await letter.press('Enter'); else await letter.tap();
    assert.equal(await p.evaluate(()=>document.activeElement.parentElement.dataset.l),actual);
  }
  await p.goto(base+'#/fretboard/shapes?box=all',{waitUntil:'domcontentloaded'});
  await key(p,'at-box-all').click();
  const nearest=key(p,'at-box-nearest');
  assert.match(await nearest.getAttribute('aria-label'),/Focus nearest/);
  await nearest.press('Enter');
  const next=key(p,'at-box-next');
  await next.waitFor();
  if(await next.isEnabled()) await next.click();
  assert.notEqual(await next.getAttribute('aria-label'),await key(p,'at-box-prev').getAttribute('aria-label'));
  await hit(key(p,'at-hear'));
  await key(p,'at-positions').press('Enter');
  const select=key(p,'at-position');
  await select.waitFor();
  assert.match(await select.locator('option').first().textContent(),/String 1, .+, degree/);
  await key(p,'at-play-note').press('Enter');
  await key(p,'at-hold-note').press('Enter');
  await select.press('ArrowDown');
  await key(p,'at-compare').press('Enter');
  assert.match(await p.locator('.iv-at-positions [role="status"]').textContent(),/ then String/);
  await key(p,'at-compare').press('Escape');
  assert.ok(await key(p,'at-positions').evaluate(el=>document.activeElement===el));
  await p.evaluate(()=>location.hash='#/jam');
  await key(p,'jam-play').waitFor();
  for (const id of ['jam-tempo-top-prev','jam-tempo-top-next','jam-repeat','jam-play']) await hit(key(p,id));
});
test('B03 shows the shared pitches and plays either chord without a reveal or review write',async t=>{
  const p=await fresh(t,375,667);
  await p.goto(base+'#/library/B03',{waitUntil:'domcontentloaded'});
  const em=key(p,'listen-em');
  await em.waitFor();
  const rect=await em.boundingBox();
  assert.ok(rect.y+rect.height<=667,JSON.stringify(rect));
  await p.locator('.iv-prose p').filter({hasText:'Em and Am share a single note name'}).waitFor();
  await p.locator('.iv-prose p').filter({hasText:'String 4 carries E3 and string 1 carries E4'}).waitFor();
  assert.equal(await p.locator('details.iv-check,[data-tool="practice"]').count(),0);
  await p.evaluate(()=>{
    const audio=interval.audio, play=audio.playScore;
    window.voicings=[];
    audio.playScore=function(notes,options){
      if(options.owner==='Example') voicings.push(notes.map(n=>n.midi));
      return play.call(this,notes,options);
    };
  });
  await key(p,'listen-am').click();
  await em.click();
  const am=[45,52,57,60,64],e=[40,47,52,55,59,64];
  assert.deepEqual(await p.evaluate(()=>voicings),[am.concat(am),e.concat(e)]);
  assert.deepEqual(await p.evaluate(()=>['interval.srs.v1','interval.practice.v3'].map(k=>localStorage.getItem(k))),[null,null]);
});
test('a closed editor leaves its pending song recoverable while another tab holds the lock',async t=>{
  const a=await fresh(t,375,667),b=await a.context().newPage();
  for (const p of [a,b]) {
    await p.goto(base+'#/jam',{waitUntil:'domcontentloaded'});
    await p.waitForFunction(()=>window.IntervalBand?.songId);
    await p.evaluate(()=>IntervalBand.settled());
  }
  await a.evaluate(()=>new Promise(done=>navigator.locks.request('interval.band.v1',
    ()=>new Promise(release=>{window.releaseCommit=release;done()}))));
  const id=await b.evaluate(()=>{
    const B=IntervalBand;
    B.saveSong(B.songId,{...B.songs[B.songId],title:'Interrupted take',edited:true});
    return B.songId;
  });
  await b.close();
  await a.evaluate(()=>releaseCommit());
  await a.reload({waitUntil:'domcontentloaded'});
  await key(a,'jam-retry').waitFor();
  assert.equal(await a.evaluate(()=>IntervalBand.unsavedSong.song.title),'Interrupted take');
  assert.notEqual(await a.evaluate(id=>IntervalBand.songs[id].title,id),'Interrupted take');
  await key(a,'jam-retry').click();
  await a.waitForFunction(()=>Object.values(IntervalBand.songs).some(s=>s.title==='Interrupted take copy'));
});
test('Find handles musical spelling, tasks, return and no results',async t=>{
  const p=await fresh(t,375,667);
  await p.goto(base+'#/stand',{waitUntil:'domcontentloaded'});
  await key(p,'find').click();
  const input=key(p,'find-input');
  for(const [q,title] of [['Am','Am'],['A minor','Am'],['C♯','C♯'],['Db','D♭'],
    ['buzzing','Buzzing strings'],['tune','Tune by ear'],['change chords','Compare chords']]){
    await input.fill(q);
    await p.locator('#iv-find-list').getByText(title,{exact:true}).first().waitFor();
  }
  await input.press('ArrowDown');
  await input.press('ArrowUp');
  assert.equal(await p.locator('#iv-find-list [aria-selected="true"] strong').innerText(),'Compare chords');
  await input.press('Enter');
  await p.waitForURL('**/practice/compare');
  await key(p,'cmp-both').waitFor();
  assert.match(await p.locator('.iv-cmp-summary').innerText(),/falls to/);
  await key(p,'find').click();
  assert.equal(await input.inputValue(),'change chords');
  await input.fill('xxzoopl');
  await key(p,'find-reset').click();
  assert.equal(await input.inputValue(),'');
});
test('two browser editors keep competing versions across a restart',async t=>{
  const a=await fresh(t,375,667),b=await a.context().newPage();
  for(const p of [a,b]){
    await p.goto(base+'#/jam',{waitUntil:'domcontentloaded'});
    await p.waitForFunction(()=>window.IntervalBand?.songId);
    await p.evaluate(()=>IntervalBand.settled());
  }
  const write=(p,title)=>p.evaluate(async title=>{
    const B=IntervalBand;
    B.saveSong(B.songId,{...B.songs[B.songId],title,edited:true});
    await B.settled();
  },title);
  await write(a,'First');
  await write(b,'Second');
  assert.ok(await b.evaluate(()=>IntervalBand.unsavedSong?.recoverable));
  await b.close();
  await a.reload({waitUntil:'domcontentloaded'});
  await key(a,'jam-retry').click();
  await a.waitForFunction(()=>Object.values(IntervalBand.songs).some(s=>s.title==='Second copy'));
  assert.ok(await a.evaluate(()=>Object.values(IntervalBand.songs).some(s=>s.title==='First')));
});
