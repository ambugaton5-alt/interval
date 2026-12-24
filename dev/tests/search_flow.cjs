// B7 · exact spellings, the seven audit queries and keyboard-only recovery.
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const { once } = require('node:events');
const { chromium } = require('playwright');
let browser, server, base;
before(async () => {
  server = spawn(process.execPath, ['dev/tools/serve.mjs', '0'], { windowsHide: true });
  base = (await once(server.stdout,'data'))[0].toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0];
  browser = await chromium.launch({channel:'chrome',args:['--mute-audio','--disable-webgl']});
});
after(async () => { await browser?.close(); server?.kill(); });
const key = (p,k) => p.locator('[data-k="'+k+'"]:visible').first();
const chords = [['Am','Am'],['A minor','Am'],['C♯','C#'],['Db','Db']];
const tasks = [['buzzing','Buzzing strings'],['tune','Tune by ear'],['change chords','Compare chords']];
const destinations = [['Practice','Practice'],['practise','Practice'],['routine','Practice'],['Tools','Tools']];
const chordHref = sym => '#/library/chords/' + encodeURIComponent(sym);
async function page(t, route) {
  const c = await browser.newContext({viewport:{width:375,height:667},hasTouch:true,serviceWorkers:'block'});
  const errors = [];
  t.after(async () => { await c.close(); assert.deepEqual(errors, []); });
  await c.route('**/*', r => r.request().url().startsWith(base) ? r.continue() : r.abort());
  const p = await c.newPage();
  p.on('pageerror',e => errors.push(e.message));
  p.setDefaultTimeout(15000);
  await p.goto(base+'#/'+route, {waitUntil:'domcontentloaded'});
  return p;
}
test('a long Find list leaves room to see and touch its scope controls',async t=>{
  const p=await page(t,'stand');
  await key(p,'find').click();
  await key(p,'find-input').fill('A minor');
  const best=p.locator('#iv-find-list [aria-selected=true]');
  await best.waitFor();
  for(const [width,height] of [[375,667],[320,600],[808,325],[1366,768]]) {
    await p.setViewportSize({width,height});
    await p.evaluate(async()=>{await document.fonts.ready;await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))});
    const result=await p.evaluate(()=>{
      const scopes=document.querySelector('.iv-find-scopes');
      const row=scopes.getBoundingClientRect();
      const items=[...scopes.children];
      return items.length>1 && items.every(el=>{
        const b=el.getBoundingClientRect();
        return b.height>=44 && b.top>=row.top && b.bottom<=row.bottom;
      }) && [items[0],document.querySelector('#iv-find-list [aria-selected=true]')].every(el=>{
        const b=el.getBoundingClientRect();
        return el.contains(document.elementFromPoint(b.x+b.width/2,b.y+b.height/2));
      });
    });
    assert.ok(result,'scopes and first result at '+width);
  }
});
test('Find puts chord lookup before an explicit key change and keeps the query', async t => {
  const p = await page(t,'stand');
  // A failed reading download must not suppress the independent Terms index.
  await p.route('**/content-text.json*', route => route.abort());
  await key(p,'find').click();
  const original = await p.evaluate(() => interval.snapshot().context);
  const input = key(p,'find-input');
  const selected = p.locator('#iv-find-list [aria-selected=true] strong');
  for (const [q, title] of tasks.concat(destinations)) {
    await input.fill(q);
    assert.equal(await selected.innerText(), title);
  }
  await p.waitForFunction(() => window.ivTermsReady?.());
  await input.fill('tritone substitution');
  await p.locator('#iv-find-list').getByText('Tritone substitution',{exact:true}).first().waitFor();
  for (const [q, sym] of chords) {
    await input.fill(q);
    assert.equal(await selected.innerText(), sym.replace('#','♯').replace('b','♭'));
    await input.press('ArrowDown');
    assert.match(await selected.innerText(), /^Make .+ the key$/);
    await input.press('ArrowUp');
    await input.press('Enter');
    await p.waitForURL(base+chordHref(sym));
    await key(p,'ch-hear').waitFor();
    assert.deepEqual(await p.evaluate(() => interval.snapshot().context), original);
    await key(p,'find').click();
    assert.equal(await input.inputValue(), q);
  }
  await input.fill('d dorian');
  assert.match(await selected.innerText(), /^Make .+ the key$/);
  await key(p,'find-scope-chords').click();
  await input.fill('buzzing');
  await key(p,'find-reset').click();
  assert.equal(await input.inputValue(),'buzzing');
  assert.equal(await selected.innerText(),'Buzzing strings');
});
test('Find from Tools opens grips, reference and comparison, returns to the same query and tunes without the microphone', async t => {
  const p = await page(t,'practice');
  await key(p,'cmp-both').waitFor();
  const input = key(p,'find-input');
  const selected = p.locator('#iv-find-list [aria-selected=true] strong');
  await p.evaluate(() => {
    window.micCalls = 0;
    navigator.mediaDevices.getUserMedia = async () => {
      window.micCalls++;
      throw new Error('Unexpected microphone request');
    };
  });
  await key(p,'tool-tune').click();
  await p.getByRole('button',{name:'Close tuner'}).click();
  await p.waitForFunction(() => !history.state?.ivSheet);
  assert.equal(await p.locator(':focus').getAttribute('data-k'),'tool-tune');
  await key(p,'find').click();
  await input.fill('tune');
  await input.press('Enter');
  await p.getByRole('button',{name:'Close tuner'}).click();
  await p.waitForFunction(() => !history.state?.ivSheet);
  assert.equal(await p.evaluate(() => window.micCalls),0);
  await key(p,'find').click();
  for (const [q,title,href] of [
    ...chords.map(([q,sym]) => [q,sym.replace('#','♯').replace('b','♭'),chordHref(sym)]),
    ['buzzing','Buzzing strings','#/library/B01'],['change chords','Compare chords','#/practice/compare'],
    ['Practice','Practice','#/library/practice']
  ]) {
    await input.fill(q);
    assert.equal(await selected.innerText(),title);
    const first = await input.getAttribute('aria-activedescendant');
    await input.press('ArrowDown');
    assert.notEqual(await input.getAttribute('aria-activedescendant'),first);
    await input.press('ArrowUp');
    assert.equal(await input.getAttribute('aria-activedescendant'),first);
    assert.equal(await p.locator(':focus').getAttribute('data-k'),'find-input');
    await input.press('Enter');
    await p.waitForURL(base+href);
    await key(p,href.includes('/chords/')?'ch-hear':href.includes('/library/B01')?'lib-back':href==='#/library/practice'?'study-loop':'cmp-both').waitFor();
    if(href.includes('/library/B01'))assert.match(await p.locator('.iv-prose').innerText(), /closer to the fret wire/);
    await p.goBack();
    await p.waitForURL(base+'#/practice');
    await key(p,'find').click();
    assert.equal(await input.inputValue(),q);
  }
  await input.fill('zznosuchtool');
  await key(p,'find-reset').click();
  assert.equal(await input.inputValue(),'');
  assert.equal(await p.locator(':focus').getAttribute('data-k'),'find-input');
});
test('Library searches alternate spellings without matching partial words and flushes edits before Enter', async t => {
  const p = await page(t,'library');
  const input = key(p,'lib-q');
  await input.waitFor();
  await p.evaluate(() => window.ivContentText());
  const groups = [];
  for (const [q, sym] of chords) {
    await input.fill(q);
    await input.press('ArrowDown');
    assert.equal(await p.locator(':focus').getAttribute('href'),chordHref(sym));
    groups.push(await p.locator('.iv-lx-results .iv-lx-card:not([data-term])').evaluateAll(xs=>xs.map(a=>a.hash).sort()));
    await p.keyboard.press('ArrowUp');
  }
  assert.ok(groups[0].includes('#/library/B04') && groups[0].length < 120);
  assert.ok(groups[2].length > 0);
  assert.deepEqual(groups[0],groups[1]);
  assert.deepEqual(groups[2],groups[3]);
  for (const [q,id] of [['buzzing','lib-q-buzz'], ['change chords','lib-B04'], ['tune','lib-q-tune'],
    ['practice','lib-q-routine'], ['practise','lib-q-routine'], ['routine','lib-q-routine']]) {
    await input.fill(q);
    await input.press('ArrowDown');
    assert.equal(await p.locator(':focus').getAttribute('data-k'),id);
    if(id==='lib-q-buzz')assert.equal(await p.locator(':focus').getAttribute('href'),'#/library/B01');
    if(id==='lib-q-routine')assert.equal(await p.locator(':focus').getAttribute('href'),'#/library/practice');
  }
  await input.fill('Db');
  await input.press('Enter');
  await p.waitForURL(base+chordHref('Db'));
  await key(p,'ch-hear').waitFor();
  await p.goBack();
  assert.equal(await input.inputValue(),'Db');
});
test('Change on beat 1 names its nearby control and Contents stays out of the reading', async t => {
  const p = await page(t,'library/B04');
  await key(p,'lib-toc').click();
  await key(p,'lib-toc-change-on-beat-1').click();
  await p.waitForFunction(()=>document.activeElement.id==='s-change-on-beat-1');
  const play=key(p,'tool-pl-B04-EmandAm-play');
  assert.equal(await play.innerText(),'Play along');
  assert.doesNotMatch(await p.locator('.iv-prose').innerText(),/Press Start|Make the change|counts the clean changes/);
  await p.evaluate(()=>document.fonts.ready);
  for(const [width,height] of [[412,749],[360,640],[808,325],[1366,768]]){
    await p.setViewportSize({width,height});
    const prompt=p.locator('.iv-prose p').filter({hasText:'Press Play along'});
    await prompt.evaluate(el=>el.scrollIntoView({block:'start',behavior:'instant'}));
    const main=await p.locator('#iv-main').boundingBox(), toc=await key(p,'lib-toc').boundingBox(), button=await play.boundingBox();
    assert.ok(toc.y+toc.height<=main.y+1 && toc.x+toc.width<=width, 'Contents stays in the header at '+width);
    assert.ok(button.y>=main.y && button.y+button.height<=main.y+main.height+1, 'Play along in reach at '+width);
  }
  await play.click();
  await p.waitForFunction(()=>document.querySelector('[data-k=tool-pl-B04-EmandAm-play]').innerText.includes('Stop'));
  await play.click();
  await p.waitForFunction(()=>document.querySelector('[data-k=tool-pl-B04-EmandAm-play]').innerText==='Play along');
});
test('the first Fm grip and its interval labels clear phone navigation',async t=>{
  const p=await page(t,'library/chords/Fm');
  const chart=p.locator('.ivc-fam .ivc-chart').first();
  await chart.waitFor();
  await p.evaluate(()=>document.fonts.ready);
  for(const [width,height] of [[375,667],[412,749],[360,640]]){
    await p.setViewportSize({width,height});
    const main=await p.locator('#iv-main').boundingBox(), box=await chart.boundingBox();
    assert.ok(box.y>=main.y && box.y+box.height<=main.y+main.height+1,'Complete grip at '+width);
    // Hear it, Roll and the label choice stay on one line: a second line is what pushed the grip under the navigation.
    const keys=await p.locator('[data-k=ch-hear],[data-k=ch-roll],.ivc-labseg').evaluateAll(xs=>xs.map(x=>Math.round(x.getBoundingClientRect().top)));
    assert.equal(new Set(keys).size,1,'One line of keys at '+width);
    const labels=await chart.locator('svg text').evaluateAll((xs,b)=>xs.every(x=>{const r=x.getBoundingClientRect();return r.bottom<=b}),main.y+main.height+1);
    assert.ok(labels,'Interval labels above the navigation at '+width);
  }
});
test('Terms filters aliases and letter groups, even on a direct filtered visit', async t => {
  const p = await page(t,'library/terms?q=buzzing');
  const input = key(p,'lib-q');
  const terms = p.locator('.iv-s3-azlist .iv-terms-row:visible');
  await terms.first().waitFor();
  assert.equal(await input.inputValue(),'buzzing');
  const rows = {};
  for (const [q] of chords.concat(tasks)) {
    await input.fill(q);
    await input.press('ArrowDown');
    rows[q] = await terms.evaluateAll(xs => xs.map(x => x.dataset.id));
    assert.ok(rows[q].length, q);
    assert.equal(await p.locator(':focus').getAttribute('data-term'),rows[q][0]);
    await p.keyboard.press('ArrowUp');
  }
  assert.deepEqual(rows.Am,rows['A minor']);
  assert.ok(rows.Am.includes('minor-chord') && !rows.Am.includes('accent'));
  assert.deepEqual(rows['C♯'],rows.Db);
  assert.ok(rows.Db.includes('tritone-substitution'));
  assert.ok(rows.buzzing.includes('action') && rows.tune.includes('tuning') && rows['change chords'].includes('bar'));
  await input.fill('zzxyznosuchterm');
  await key(p,'terms-everywhere').click();
  await p.waitForURL(base+'#/library?tab=reference&q=zzxyznosuchterm');
  await p.waitForFunction(() => window.ivContentTextReady?.());
  await key(p,'lib-clr').click();
  assert.equal(await input.inputValue(),'');
});
