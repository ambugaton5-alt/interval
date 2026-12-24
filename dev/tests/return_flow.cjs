const {test,before,after}=require('node:test');
const assert=require('node:assert/strict');
const {spawn}=require('node:child_process');
const {once}=require('node:events');
const {chromium}=require('playwright');
let browser,server,base;
before(async()=>{
  server=spawn(process.execPath,['dev/tools/serve.mjs','0'],{windowsHide:true,cwd:process.env.INK_DIR || process.cwd()});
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
async function enter(p,hash) {
  await p.goto(base+'#/stand');
  await key(p,'stand-home').waitFor();
  await p.evaluate(h=>location.hash=h, hash);
}
async function restored(p,k) {
  await p.waitForFunction(k=>{
    const el=document.activeElement;
    if(el.dataset.k!==k)return false;
    const r=el.getBoundingClientRect();
    return el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2));
  },k);
  assert.ok(await key(p,k).evaluate(el=>el.matches(':focus-visible,[data-iv-return]')));
}
async function previousHome(p) {
  await p.goBack();
  await key(p,'stand-home').waitFor();
  assert.equal(p.url(),base+'#/stand');
}
async function reachable(p,k) {
  const hit = await key(p,k).evaluate(el=>{
    const r=el.getBoundingClientRect();
    return r.width>=44 && r.height>=44 && [4,r.width/2,r.width-4].every(x=>
      [4,r.height/2,r.height-4].every(y=>el.contains(document.elementFromPoint(r.x+x,r.y+y))));
  });
  assert.ok(hit,k+' at '+p.viewportSize().width);
}
const b03Comparison = p => p.locator('.iv-reader a[href="#/practice/compare?root=E&from=maj&to=min"]').first();
test('B03 → Compare → swap → same reading link → Home',async t=>{
  const p=await fresh(t,375,667);
  await enter(p,'#/library/B03');
  const link=b03Comparison(p);
  const title=await p.locator('.iv-article-head h1').first().innerText();
  await link.scrollIntoViewIfNeeded();
  await link.focus();
  const start=await link.boundingBox();
  await p.keyboard.press('Enter');
  assert.equal(await key(p,'pr-back').innerText(),'Lesson');
  assert.equal(await key(p,'pr-back').getAttribute('aria-label'),'Lesson · Back to '+title);
  assert.equal(await key(p,'cmp-a').innerText(),'E');
  await key(p,'cmp-swap').click();
  assert.equal(await key(p,'cmp-a').innerText(),'Em');
  await key(p,'pr-back').click();
  await p.waitForFunction(()=>document.activeElement.hasAttribute('data-iv-return'));
  assert.ok(await link.evaluate(el=>el===document.activeElement));
  assert.ok(Math.abs((await link.boundingBox()).y-start.y)<5);
  await previousHome(p);
});
test('Ctrl-click keeps a copied comparison independent of same-visit Back',async t=>{
  const p=await fresh(t,1366,768);
  await enter(p,'#/library/B03');
  const link=b03Comparison(p);
  const [tab]=await Promise.all([p.context().waitForEvent('page'),link.click({modifiers:['Control']})]);
  await tab.bringToFront();
  await tab.waitForURL('**/#/practice/compare?root=E&from=maj&to=min');
  await key(tab,'cmp-both').waitFor();
  assert.equal(await key(tab,'pr-back').count(),0);
  await tab.close();
  assert.equal(p.url(),base+'#/library/B03');
  await link.click();
  await key(p,'pr-back').waitFor();
  await p.goBack();
  await p.waitForFunction(()=>document.activeElement.hasAttribute('data-iv-return'));
  assert.ok(await link.evaluate(el=>el===document.activeElement));
  await previousHome(p);
});

test('a term is one Back step, with the word and the lens visit restored through Jam',async t=>{
  const p=await fresh(t,375,667);
  await enter(p,'#/library/B06');
  const word=p.locator('.iv-reader [data-term=note-name]').first();
  await word.scrollIntoViewIfNeeded();
  const y=(await word.boundingBox()).y;
  await word.press('Enter');
  await key(p,'term-ho-see').waitFor();
  await p.goBack();
  await p.waitForFunction(()=>document.activeElement.dataset.term==='note-name');
  assert.equal(p.url(),base+'#/library/B06');
  await word.press('Enter');
  await key(p,'term-ho-see').click();
  await reachable(p,'fb-back');
  await key(p,'at-positions').click();
  await key(p,'at-position').selectOption({index:5});
  await key(p,'at-hold-note').click();
  await key(p,'at-position').selectOption({index:9});
  const note=()=>key(p,'at-position').evaluate(e=>e.selectedOptions[0].textContent);
  const selected=await note();
  await key(p,'at-ho-jam').tap();
  await key(p,'jam-play').waitFor();
  for (const [width,height] of [[375,667],[808,325],[1366,768],[320,600]]) {
    await p.setViewportSize({width,height});
    await p.evaluate(async()=>{await document.fonts.ready;await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))});
    await reachable(p,'jam-origin');
    assert.match(await key(p,'jam-origin').getAttribute('aria-label'),/Back to Fretboard/);
  }
  await key(p,'jam-origin').tap();
  await restored(p,'at-ho-jam');
  assert.equal(await note(),selected);
  assert.equal(await key(p,'at-compare').isEnabled(),true);
  assert.equal(await p.evaluate(()=>interval.audio.isPlaying()),false);
  for (const [width,height] of [[320,600],[808,325],[375,667]]) {
    await p.setViewportSize({width,height});
    await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
    const last=key(p,'fb-lens:keys');
    await reachable(p,'fb-lens:keys');
    await reachable(p,'fb-back');
    if (width===808) {
      const tab=await last.boundingBox();
      assert.ok(tab.x+tab.width <= (await key(p,'ctx-chip').boundingBox()).x);
    }
  }
  await key(p,'fb-back').click();
  await restored(p,'term-ho-see');
  await p.keyboard.press('Escape');
  await p.waitForFunction(()=>document.activeElement.dataset.term==='note-name'&&!history.state?.ivTerm);
  assert.ok(Math.abs((await word.boundingBox()).y-y)<5);
  await previousHome(p);
});

test('Read in a definition leads back to its exact card, even after rebuilding the reader',async t=>{
  const p=await fresh(t,375,667);
  await enter(p,'#/library/B06');
  const word=p.locator('.iv-reader [data-term=note-name]').first();
  await word.tap();
  await key(p,'term-ho-read').tap();
  await p.waitForURL('**/#/library/B11R'); // guitar-specific reading
  await p.locator('.iv-article-head').filter({hasText:'Name the notes on the two low strings'}).waitFor();
  assert.equal(await key(p,'lib-back').innerText(),'Term');
  await key(p,'lib-back').tap();
  await restored(p,'term-ho-read');
  // A late reader scroll repositions the card after the link regains focus.
  // Its centre must still be tappable inside the card's scrollable area.
  await p.evaluate(async()=>{
    document.getElementById('iv-main').dispatchEvent(new Event('scroll'));
    await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
  });
  await restored(p,'term-ho-read');
  await p.goBack();
  await p.waitForFunction(()=>document.activeElement.dataset.term==='note-name');
  await previousHome(p);
});

test('all four keyed definitions keep the open song, its bar and the shared key intact',async t=>{
  const p=await fresh(t,375,667);
  await enter(p,'#/jam');
  await key(p,'jam-bar-2').tap();
  const current=()=>p.evaluate(async()=>{
    await IntervalBand.settled();
    const jam=document.querySelector('.iv-jam').__jam;
    return [interval.context.get(),jam.selection(),jam.song(),JSON.parse(localStorage.getItem('interval.band.v1')).songs[IntervalBand.songId]];
  });
  const before=await current();
  await key(p,'nav-library').tap();
  await key(p,'lib-tab:terms').tap();
  for (const term of ['natural-minor','minor-pentatonic','major-pentatonic','blues-scale']) {
    const major=term==='major-pentatonic';
    await p.locator('.iv-place-library [data-term="'+term+'"]').first().tap();
    await key(p,'term-ho-see').tap();
    await key(p,'at-positions').waitFor();
    assert.deepEqual(await current(),before,term);
    assert.match(await key(p,'at-example').innerText(),major?/C major/i:/A (natural )?minor/i);
    await key(p,'at-ho-jam').tap();
    const preview=key(p,'jam-preview');
    await preview.waitFor();
    assert.deepEqual(await preview.locator('li strong').allTextContents(),major?['C','F','C','F']:['Am','Dm','Am','Dm']);
    if (term==='natural-minor') {
      await key(p,'jam-play').tap();
      await p.waitForFunction(()=>!!IntervalBand.previewing);
      await p.keyboard.press('Escape');
    } else if (term==='major-pentatonic') await p.goBack();
    else await key(p,'jam-return').tap();
    await restored(p,'at-ho-jam');
    assert.ok(!await p.evaluate(()=>IntervalBand.previewing));
    if (term==='natural-minor') {
      await p.goForward();
      await preview.waitFor();
      assert.ok(!await p.evaluate(()=>IntervalBand.previewing || interval.audio.isPlaying()));
      await key(p,'jam-discard').tap();
      await preview.waitFor({state:'hidden'});
      await p.goBack();
      await restored(p,'at-ho-jam');
      await p.goForward();
      await key(p,'jam-origin').waitFor();
      assert.equal(await preview.count(),0);
      await key(p,'jam-origin').tap();
      await restored(p,'at-ho-jam');
    }
    assert.deepEqual(await current(),before,term);
    if (term==='blues-scale') {
      await key(p,'at-own-key').tap();
      await key(p,'at-example').waitFor({state:'hidden'});
      assert.match(await key(p,'at-box-all').getAttribute('title'),/C major/i);
    }
    await key(p,'fb-back').tap();
    await restored(p,'term-ho-see');
    await key(p,'term-x').click();
    await p.waitForFunction(id=>document.activeElement.dataset.term===id&&!history.state?.ivTerm,term);
  }
  await p.goBack();
  await p.waitForURL('**/#/library');
  await p.goBack();
  await restored(p,'jam-bar-2');
  assert.deepEqual(await current(),before);
});

test('Back through a nested definition retains the related term and the sentence',async t=>{
  const p=await fresh(t,320,600);
  await enter(p,'#/library/E03');
  const word=p.locator('.iv-reader [data-term=octave]').first();
  await word.tap();
  const card=key(p,'term-card');
  await card.locator('[data-term]').first().tap();
  const term=await card.getAttribute('data-card-term');
  await key(p,'term-back').waitFor();
  await p.goBack();
  await p.waitForFunction(()=>document.activeElement.dataset.term==='octave');
  await p.goForward();
  await p.waitForFunction(id=>document.querySelector('.iv-term-card.is-in')?.dataset.cardTerm===id,term);
  await key(p,'term-back').tap();
  assert.equal(await card.getAttribute('data-card-term'),'octave');
  await key(p,'term-x').tap();
  await p.waitForFunction(()=>document.activeElement.dataset.term==='octave'&&!history.state?.ivTerm);
  await previousHome(p);
});

test('Home pin returns to its own button and preserves the selected fretboard tool',async t=>{
  const p=await fresh(t,375,667);
  await enter(p,'#/fretboard/common');
  await key(p,'stand-pin-here').tap();
  await key(p,'nav-stand').click();
  await p.waitForURL('**/#/stand');
  const pin=p.locator('.iv-sth-pins [data-pin]:not([data-pin=""]):visible').first();
  const id=await pin.getAttribute('data-pin');
  await pin.press('Enter');
  await p.waitForURL('**/#/fretboard/common*');
  assert.equal(await key(p,'fb-back').innerText(),'Home');
  await key(p,'fb-back').click();
  await p.waitForFunction(id=>document.activeElement.dataset.pin===id,id);
  assert.equal(p.url(),base+'#/stand');
  await p.goBack();
  await p.waitForURL('**/#/fretboard/common*');
  await p.locator('.iv-ln-neck:visible').first().waitFor();
  assert.equal(await key(p,'fb-back').count(),0);
  await previousHome(p);
});

test('Jam → neck → browser Back lands on the chosen bar without playing or changing the song',async t=>{
  const p=await fresh(t,375,667);
  await enter(p,'#/jam');
  await key(p,'jam-bar-2').tap();
  const snapshot=()=>p.evaluate(()=>[IntervalBand.songId,IVJam.snapshot().song,document.querySelector('.iv-jam').__jam.selection()]);
  const before=await snapshot();
  await key(p,'nav-fretboard').click();
  await key(p,'at-positions').waitFor();
  await p.goBack();
  await restored(p,'jam-bar-2');
  assert.deepEqual(await snapshot(),before);
  assert.equal(await p.evaluate(()=>interval.audio.isPlaying()),false);
  await previousHome(p);
});
test('all major-key cells retain spelling and a two-step return selects the right chord',async t=>{
  const p=await fresh(t,320,600);
  await enter(p,'#/library/E33?s=the-chords');
  const cell='key-chord-6-5';
  await key(p,cell).waitFor();
  const links=p.locator('.iv-key-chart td a');
  const cells=await links.evaluateAll(ls=>ls.map(l=>[l.innerText,decodeURIComponent(l.hash),l.tabIndex]));
  assert.equal(cells.length,84);
  for(const [name,path] of cells)assert.equal(path,'#/library/chords/'+name.replaceAll('♯','#').replaceAll('♭','b'));
  assert.equal(cells.filter(c=>!c[2]).length,1);
  await key(p,'key-chord-6-0').focus();
  await p.keyboard.press('End');
  assert.equal(await p.evaluate(()=>document.activeElement.innerText),'E♯dim');
  await p.keyboard.press('ArrowLeft');
  assert.equal(await p.evaluate(()=>document.activeElement.innerText),'D♯m');
  await p.keyboard.press('Enter');
  // D♯ minor has no direct comparison. Never substitute E♭ minor or a default F pair.
  await key(p,'ch-common').waitFor();
  assert.equal(await key(p,'ch-compare').count(),0);
  await key(p,'ch-common').click();
  assert.equal(await key(p,'fb-back').innerText(),'Chord');
  assert.match(p.url(),/fretboard\/common/);
  await key(p,'fb-back').click();
  await restored(p,'ch-common');
  await key(p,'ch-origin').click();
  await restored(p,cell);
  assert.equal(await p.locator('.iv-key-chart td a[tabindex="0"]').count(),1);
  await previousHome(p);
});
test('Chord book preserves supported roots and qualities without substituting unsupported grips',async t=>{
  const p=await fresh(t,375,667);
  await enter(p,'#/library/chords/F%23m');
  await key(p,'ch-compare').click();
  assert.equal(await key(p,'cmp-a').innerText(),'F♯m');
  assert.equal(await key(p,'cmp-b').innerText(),'F♯');
  await key(p,'cmp-swap').click();
  await key(p,'pr-back').click();
  await restored(p,'ch-compare');
  await previousHome(p);
  for(const [symbol,root,from] of [['C','C','maj'],['Bbdim','Bb','dim'],['Aaug','A','aug'],['Dbsus2','Db','sus2'],['Gsus4','G','sus4'],['C/E'],['B7']]){
    await p.evaluate(x=>location.hash='#/library/chords/'+encodeURIComponent(x),symbol);
    await key(p,'ch-common').waitFor();
    if(root){
      const url=await key(p,'ch-compare').getAttribute('href');
      const q=new URLSearchParams(url.split('?')[1]);
      assert.equal(q.get('root'),root);
      assert.equal(q.get('from'),from);
    }else assert.equal(await key(p,'ch-compare').count(),0);
    assert.equal(await p.locator('.ivc-page a[href^="#/practice/"]:not([href^="#/practice/compare"])').count(),0);
    await previousHome(p);
  }
});
test('Find and Contents use a single Back step apiece',async t=>{
  const p=await fresh(t,375,667);
  await enter(p,'#/library/E33');
  await key(p,'key-chord-11-0').scrollIntoViewIfNeeded();
  await key(p,'lib-toc').click();
  await key(p,'lib-toc-the-chords').click();
  await p.waitForFunction(()=>location.hash.endsWith('?s=the-chords')&&!history.state?.ivSheet);
  assert.equal(await p.evaluate(()=>document.activeElement.id),'s-the-chords');
  await key(p,'find').click();
  await key(p,'find-input').fill('Note map');
  await p.locator('#iv-find-list').getByText('Note map',{exact:true}).first().waitFor();
  await p.keyboard.press('Enter');
  await key(p,'at-positions').waitFor();
  assert.match(p.url(),/fretboard\/shapes/);
  await p.goBack();
  await key(p,'key-chord-0-0').waitFor();
  assert.equal(p.url(),base+'#/library/E33?s=the-chords');
  assert.equal(await p.evaluate(()=>!!history.state?.ivSheet),false);
  await previousHome(p);
});
test('lesson Jam preview shows the actual progression, stops on return and leaves song intact',async t=>{
  const p=await fresh(t,375,667), link='tool-pl-B04-EmandAm-jam';
  // Jam initializes the first saved track lazily. Start with an existing song.
  await p.goto(base+'#/jam');
  await key(p,'jam-play').waitFor();
  await key(p,'nav-stand').click();
  await key(p,'stand-home').waitFor();
  await p.evaluate(()=>location.hash='#/library/B04');
  const saved=()=>p.evaluate(()=>JSON.stringify(IntervalBand.songs[IntervalBand.songId]));
  const before=await saved();
  await key(p,link).tap();
  const panel=key(p,'jam-preview');
  assert.match(await panel.innerText(),/E minor · 72 bpm · 4\/4/);
  assert.deepEqual(await panel.locator('li strong').allTextContents(),['Em','Am','Em','Am']);
  assert.equal(await p.locator('.iv-jam-rail:visible,.ivj-toprow:visible,[data-k=jam-audition]:visible').count(),0);
  await key(p,'jam-play').tap();
  await p.waitForFunction(()=>document.querySelector('[data-k=jam-play]')?.innerText==='Stop preview');
  await p.setViewportSize({width:808,height:325});
  await key(p,'jam-return').tap();
  await restored(p,link);
  assert.equal(await saved(),before);
  assert.ok(!await p.evaluate(()=>IntervalBand.previewing));
  await previousHome(p);
});
