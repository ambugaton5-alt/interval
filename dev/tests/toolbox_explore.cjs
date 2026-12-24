// Disposable Chrome. TOOLBOX_SOURCES=1 checks authored tools before a shared build.
const {test,before,after} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {once} = require('node:events');
const {spawn} = require('node:child_process');
const {chromium} = require('playwright');

const root = path.resolve(__dirname, '../..');
const retired = '[data-cf-recall],[data-cf-quiz],[data-act="recall"],[data-qans],[data-k="at-testme"],[data-k="atf-practice"],.iv-lab-predict,details.iv-check,[data-k=lf-reveal],[data-k=lf-practise],.iv-ln-predict,.iv-ln-choices,[data-k=demo-try],[data-k^=ln-ex-]';
let server, base, browser;
before(async () => {
  server = spawn(process.execPath, ['dev/tools/serve.mjs','0'], {cwd:process.env.INK_DIR || root, windowsHide:true});
  base = (await once(server.stdout,'data'))[0].toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0];
  browser = await chromium.launch({channel:'chrome',args:['--mute-audio','--disable-webgl']});
});
after(async () => {await browser?.close();server?.kill()});

async function open(t, route, width = 390) {
  const page = await browser.newPage({viewport:{width,height:780},hasTouch:width<600,serviceWorkers:'block'});
  const errors = [];
  page.on('pageerror',e=>errors.push(e.message));
  page.setDefaultTimeout(10000);
  await page.route('**/*',r=>r.request().url().startsWith(base)?r.continue():r.abort());
  if (process.env.TOOLBOX_SOURCES === '1') {
    const read = f => fs.readFileSync(path.join(root,'dev/src/lenses',f),'utf8');
    const body = ['_bundle-head.js', ...read('ORDER.txt').trim().split(/\r?\n/)].map(read).join('\n');
    await page.route(/\/lenses\.js(?:\?|$)/, r=>r.fulfill({contentType:'application/javascript',body}));
    await page.route(/\/circle\.js(?:\?|$)/, r=>r.fulfill({contentType:'application/javascript',path:path.join(root,'dev/src/fretboard/circle.js')}));
  }
  await page.addInitScript(()=>{
    localStorage.setItem('interval.tour.v1','done');
    localStorage.setItem('interval.modes.v1',JSON.stringify({v:2,view:'relative',recallOn:true}));
    localStorage.setItem('interval.srs.v1',JSON.stringify({items:{'circle:cw-enter':{seen:2}}}));
    window.srsWrites = 0;
    const write = Storage.prototype.setItem;
    Storage.prototype.setItem = function(k,v) {
      if(k==='interval.srs.v1') window.srsWrites++;
      return write.call(this,k,v);
    };
  });
  await page.goto(base+'#/'+route,{waitUntil:'domcontentloaded'});
  t.after(async () => {
    assert.deepEqual(errors,[]);
    const scope = process.env.TOOLBOX_SOURCES === '1' ? page.locator('.iv-cf,.ivsr,.iv-tool,.iv-fig,.iv-lab') : page;
    assert.equal(await scope.locator(retired).count(),0);
    assert.equal(await page.evaluate(()=>window.srsWrites),0);
    assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('interval.srs.v1')).items['circle:cw-enter'].seen),2);
  });
  t.after(() => page.close());
  return page;
}
test('Circle keeps the guide, one-note change, and progression sketch',async t=>{
  const p = await open(t,'fretboard/keys');
  const circle = p.locator('.iv-cf:visible').first();
  await circle.locator('[data-cf-more] summary').click();
  assert.equal(await circle.locator(retired).count(),0);
  await circle.locator('[data-cf-guide]').click();
  assert.match(await circle.locator('[data-cf-guide-note]').textContent(),/tritone substitute/);
  await circle.locator('[data-cf-step="1"]').click();
  assert.match(await circle.locator('.iv-cf-diff').textContent(),/replaces/);
  await circle.locator('[data-cf-lock="1"]').click();
  await circle.locator('[data-cf-ch]').first().click();
  await circle.locator('[data-cf-sk-idx]').first().waitFor();
  await circle.locator('[data-cf-clear-sk]').click();
  assert.equal(await circle.locator('[data-cf-sk-idx]').count(),0);
});
test('Modes keeps names, note filtering, drone, and vamps with old preferences',async t=>{
  const p=await open(t,'fretboard/modes',1366);
  const modes=p.locator('.ivsr.is-tool:visible').first();
  await modes.locator('.ivsr-lk').first().waitFor();
  assert.doesNotMatch(await modes.locator('.ivsr-gut').textContent(),/\?\?\?|Name this row/);
  await modes.locator('[data-view="parallel"]').click();
  await modes.locator('[data-act="filter"]').click();
  await modes.locator('[data-fpc]').first().click();
  assert.equal(await modes.locator('[data-fpc][aria-pressed="true"]').count(),1);
  await modes.locator('[data-act="drone"]').waitFor();
  await modes.locator('[data-vamp]').first().waitFor();
});
test('A named shape opens directly with labels and audio', async t=>{
  const p=await open(t,'fretboard/shapes?sys=caged&box=E');
  const atlas=p.locator('.iv-tool.iv-at:visible').first();
  await atlas.locator('[data-k="at-hear"]').first().waitFor();
  assert.equal(await atlas.locator('a[href^="#/practice/shapes"]').count(),0);
  assert.doesNotMatch(await atlas.textContent(),/Test me|Start six reps|Shape memory/i);
  await atlas.locator('[data-k="at-nb-boxes"]').first().click();
  await p.getByText('A box at random',{exact:true}).first().waitFor();
});
for (const [id,selector,reference] of [
  ['LX-HOME','[data-lab="home-pulls"]','C♯ is the seventh'],
  ['LX-ODDMETER','[data-lab="odd-seven"]','Seven even pulses'],
  ['LX-MODES','.ivsr.is-embed','green marks stay'],
]) test(id+' gives the comparison on entry',async t=>{
  const p=await open(t,'library/'+id);
  const lab=p.locator(selector).filter({hasText:reference}).first();
  await lab.scrollIntoViewIfNeeded();
  await lab.locator('.iv-lab-reference').waitFor();
  assert.doesNotMatch(await lab.textContent(),/Predict first|guessed|Tap and decide|Sort them before/);
});
for (const [id,lens,answer] of [['B06','interval','string 3, fret 5'],['B09','same','string 3, fret 4']]) {
  test(id+' gives physical positions on entry', async t=>{
    const p=await open(t,'library/'+id);
    const figure=p.locator('.iv-ln-fig[data-lens="'+lens+'"]').filter({hasText:answer}).first();
    await figure.scrollIntoViewIfNeeded();
    await figure.locator('.udf-scroller').waitFor();
    assert.match(await figure.locator('.iv-ln-fig-lead').textContent(),new RegExp(answer));
    if(id==='B09') await p.locator('.iv-prose p').filter({hasText:'string 6 at fret 19'}).first().waitFor();
    await figure.locator('[data-k="lf-open"]').waitFor();
    assert.doesNotMatch(await figure.textContent(),/Before you look|Predict first|guessed/);
  });
}
test('Example views can be selected directly, including the G to C comparison', async t=>{
  const p=await open(t,'fretboard/explain?demo=D02');
  const demo=p.locator('.iv-ln-demo:visible').first();
  await demo.locator('[data-k="demo-view:2"]').click();
  assert.match(await demo.locator('.iv-ln-say').textContent(),/C4 at fret 1/);
  assert.equal(await demo.locator('[data-k="demo-hear"]').isEnabled(),true);
  await demo.locator('[data-k="demo-view:0"]').click();
  assert.match(await demo.locator('.iv-ln-say').textContent(),/Open D/);
});
test('All eight examples open on a phone with named, independent views',async t=>{
  const p=await open(t,'fretboard/explain?demo=D01');
  const demo=p.locator('.iv-ln-demo:visible').first();
  const titles=['D string','D to G','G string','Frets 2–5','C major triad','C major','G major','Melody'];
  for(const [i,title] of titles.entries()){
    if(i)await p.evaluate(n=>location.hash='#/fretboard/explain?demo=D0'+n,i+1);
    await demo.getByRole('radio',{name:title,exact:true}).waitFor();
    const views=demo.locator('[data-k^="demo-view:"]');
    assert.ok(await views.count()>=3);
    for(let j=(await views.count())-1;j>=0;j--){
      await views.nth(j).click();
      assert.equal(await views.nth(j).getAttribute('aria-checked'),'true');
      assert.doesNotMatch(await demo.textContent(),/Your turn|Decide first|Next time|In the exercise|Answer first/);
    }
  }
});
test('Modes plays a B3 unison on two distinct strings',async t=>{
  const p=await open(t,'fretboard/modes',1366);
  const modes=p.locator('.ivsr.is-tool:visible').first();
  await modes.locator('[data-tab="neck"]').click();
  const board=modes.locator('.ivsr-neck .udf-scroller');
  await board.waitFor();
  const nib=await board.evaluate(b=>{
    window.notes=[];
    addEventListener('ivl-notes',e=>notes.push(e.detail.midis[0]));
    window.contacts=[];
    if(!window.IntervalNib)return false;
    const receive=IntervalNib.events;
    IntervalNib.events=(t,list,pos)=>{
      if(pos?.board===b)for(const e of list)if(e.k==='pluck')contacts.push([pos.s,pos.f]);
      receive(t,list,pos);
    };
    return true;
  });
  if(process.env.TOOLBOX_SOURCES !== '1') assert.equal(nib,true,'Fine nib active');
  for(const [i,[s,f]] of [[3,4],[4,0]].entries()){
    const cell=board.locator('.udf-cell[data-s="'+s+'"][data-f="'+f+'"]').first();
    const box=await cell.boundingBox();
    await p.mouse.click(box.x+box.width/2,box.y+box.height/2);
    await p.waitForFunction(([i,nib])=>notes.length>i&&(!nib||contacts.length>i),[i,nib]);
  }
  assert.deepEqual(await p.evaluate(()=>notes),[59,59]);
  if(nib)assert.deepEqual(await p.evaluate(()=>contacts),[[3,4],[4,0]]);
});
