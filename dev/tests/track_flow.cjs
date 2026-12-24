// Run with Playwright on NODE_PATH. Add --sources for an isolated authored browser script.
const {test,before,after} = require('node:test');
const assert = require('node:assert/strict');
const {readFileSync} = require('node:fs');
const {spawn} = require('node:child_process');
const {once} = require('node:events');
const {chromium} = require('playwright');

let server, browser, base;
before(async()=>{
  server = spawn(process.execPath,['dev/tools/serve.mjs','0'],{windowsHide:true});
  base = (await once(server.stdout,'data'))[0].toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0];
  browser = await chromium.launch({channel:'chrome',args:['--mute-audio','--disable-webgl']});
});
after(async()=>{await browser?.close();server?.kill();});
const key = (p,id)=>p.locator('[data-k="'+id+'"]:visible').first();
const focused = (p,id)=>p.waitForFunction(id=>document.activeElement?.dataset.k===id,id);
async function open(t,width=375,height=667) {
  const p = await browser.newPage({viewport:{width,height},hasTouch:width<900,serviceWorkers:'block',permissions:[]});
  p.setDefaultTimeout(20000);
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  t.after(async()=>{await p.close(); assert.deepEqual(errors,[]);});
  await p.route('**/*',r=>{
    if (!r.request().url().startsWith(base)) return r.abort();
    if (process.argv.includes('--sources') && r.request().url().startsWith(base+'track-browser.js')) {
      const read = ext=>readFileSync('dev/src/band/track-browser.'+ext,'utf8');
      return r.fulfill({body:read('js').replace('/*@@CSS@@*/',()=>read('css')),contentType:'text/javascript'});
    }
    return r.continue();
  });
  await p.addInitScript(dark=>{
    if(location.protocol!=='http:')return;
    localStorage.setItem('interval.tour.v1','done');
    if (dark) localStorage.setItem('interval.prefs.v1',JSON.stringify({theme:'dark'}));
  },width===320 || width===808);
  await p.goto(base+'#/jam',{waitUntil:'domcontentloaded'});
  await key(p,'ivs-song').click();
  await key(p,'ivtb-job-whole').waitFor();
  await p.evaluate(()=>document.fonts.ready);
  await p.locator('dialog.ivj-sheet-track').evaluate(el=>Promise.allSettled(
    el.getAnimations({subtree:true}).filter(a=>Number.isFinite(a.effect.getComputedTiming().endTime)).map(a=>a.finished)));
  return p;
}

for(const [w,h] of [[375,667],[320,600],[808,325],[1366,768]])test('Track sheet '+w,async t=>{
  const p=await open(t,w,h);
  const sheet=p.locator('dialog.ivj-sheet-track');
  const stats=await sheet.evaluate(el=>{
    const q=el.querySelector('[data-k=ivj-tl-q]').getBoundingClientRect();
    const all=[...el.querySelectorAll('button,a[href],input,select,textarea,summary,[role=button],[role=radio],[role=tab],[role=switch],[tabindex="0"]')];
    const unfit=all.filter(b=>b.closest('.ivtb-cardwrap') && b.offsetWidth && (b.offsetWidth<44||b.offsetHeight<44));
    const first=el.querySelector('[data-k^=ivtb-hear-]');
    const r=first.getBoundingClientRect();
    const ready=r.bottom<=innerHeight && first.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2));
    return {controls:all.length,search:q.bottom,hear:r.bottom,ready,overflow:el.scrollWidth-el.clientWidth,unfit:unfit.map(b=>b.dataset.k)};
  });
  t.diagnostic(JSON.stringify(stats));
  assert.ok(stats.controls<105 && stats.overflow<=1);
  assert.deepEqual(stats.unfit,[]);
  assert.ok(await sheet.evaluate(el=>{
    const head=el.querySelector('.iv-sheet-head');
    const menu=el.querySelector('.ivj-songmenu');
    return getComputedStyle(menu).zIndex==='auto' || Number(getComputedStyle(menu).zIndex)<Number(getComputedStyle(head).zIndex);
  }), 'Current song controls scroll beneath the sticky title');
  assert.ok(stats.search<=h && stats.ready);
  const actions=key(p,'ivtb-track-actions');
  assert.ok((await actions.boundingBox()).height>=44);
  assert.equal(await key(p,'ivs-rename').count(),0);
  await actions.press('Enter');
  for (const id of ['ivs-rename','ivs-midi','ivs-wav','ivs-edit','ivs-new-loop','ivs-new-blank']) {
    assert.ok(await key(p,id).isVisible(),id);
  }
  await key(p,'ivtb-qtab-start').click();
  await key(p,'ivs-rename').click();
  await key(p,'ivs-title').press('Escape');
  await focused(p,'ivs-rename');
  await actions.press('Space');
  await focused(p,'ivtb-track-actions');
  assert.equal(await key(p,'ivs-rename').count(),0);
  assert.equal(await sheet.locator('[data-track-id]').count(),8);
  if(w===1366) assert.ok(await sheet.locator('[data-track-id]').first().evaluate(el=>
    Math.abs(el.offsetWidth-el.parentElement.clientWidth)<=1));
  if (w < 680) await key(p,'ivtb-more-filters').click();
  await key(p,'ivtb-genres').click();
  const genres=sheet.locator('.ivtb-genres');
  assert.equal(await genres.locator('button').count(),11);
  assert.ok(await genres.evaluate(el=>el.scrollWidth<=el.clientWidth+1 &&
    [...el.children].every(b=>b.offsetHeight>=44 && b.scrollWidth<=b.clientWidth+1)));
  await key(p,'ivj-tl-g-metal').click();
  await focused(p,'ivj-tl-g-metal');
  assert.match(await key(p,'ivtb-match-count').innerText(),/^\d+ matches$/);
  await key(p,'ivtb-clear-all').click();
  await focused(p,'ivj-tl-q');
  await key(p,'ivtb-genres').click();
  await key(p,'ivj-pre-v2-prog-78').waitFor();
  await key(p,'ivtb-qtab-start').press('ArrowRight');
  await focused(p,'ivtb-qtab-recents');
  await p.keyboard.press('Enter');
  await focused(p,'ivtb-qtab-recents');
  assert.equal(await key(p,'ivtb-qtab-recents').getAttribute('aria-pressed'),'true');
  await key(p,'ivtb-next').press('Enter');
  await focused(p,'ivtb-page');
  assert.match(await key(p,'ivtb-page').innerText(),/^9–/);
  await p.keyboard.press('PageUp');
  await focused(p,'ivtb-page');
  assert.match(await key(p,'ivtb-page').innerText(),/^1–/);
  if (w!==375) return;
  for (const archive of [false,true]) {
    if (archive) await key(p,'ivtb-archive').click();
    const ids=new Set();
    while(true) {
      const rows=await sheet.locator('[data-track-id]').evaluateAll(nodes=>nodes.map(n=>n.dataset.trackId));
      for(const id of rows){assert.ok(!ids.has(id));ids.add(id);}
      if(await key(p,'ivtb-next').isDisabled()) break;
      await key(p,'ivtb-next').click();
    }
    const expected=await p.evaluate(all=>[
      ...Object.keys(IntervalBand.songs).map(id=>'song:'+id),
      ...IntervalBand.tracksV2().tracks.filter(tr=>all||!tr.archive).map(tr=>tr.id)
    ],archive);
    assert.deepEqual([...ids].sort(),expected.sort());
  }
  await key(p,'ivtb-archive').click();
  const search=key(p,'ivj-tl-q');
  await search.pressSequentially('two chords');
  await focused(p,'ivj-tl-q');
  assert.equal(await search.inputValue(),'two chords');
  const count = await sheet.locator('[data-track-id]').count();
  const total = await key(p,'ivtb-page').isVisible() ? Number((await key(p,'ivtb-page').innerText()).split(' of ')[1]) : count;
  assert.equal(await key(p,'ivtb-match-count').innerText(),total === 1 ? '1 match' : total + ' matches');
  assert.ok((await key(p,'ivtb-clear-all').boundingBox()).height>=44);
  await key(p,'ivtb-job-swap').click();
  await key(p,'ivtb-swap-chords').click();
  const row='ivtb-swapitem-chords-lushpair';
  await key(p,row).click();
  await focused(p,'ivtb-diff-apply');
  await key(p,'ivtb-diff-cancel').click();
  await focused(p,row);
  assert.equal(await search.inputValue(),'two chords');
});

test('Preview holds focus, song and filters through Stop and dismissal',async t=>{
  const p=await open(t);
  const snap=()=>p.evaluate(()=>IVJam.snapshot());
  const before=await snap();
  await key(p,'ivtb-more-filters').click();
  await key(p,'ivtb-mood-dreamy').click();
  const id='ivtb-hear-v2-synthwave-dreamwave';
  await key(p,id).press('Enter');
  await p.waitForFunction(()=>IntervalBand.previewing==='v2:synthwave-dreamwave');
  await focused(p,id);
  await p.keyboard.press('Enter');
  await p.waitForFunction(()=>!IntervalBand.previewing);
  await focused(p,id);
  await p.keyboard.press('Escape');
  await focused(p,'ivs-song');
  assert.deepEqual(await snap(),before);
  await key(p,'ivs-song').click();
  assert.equal(await key(p,'ivj-tl-q').inputValue(),'Dreamy');
  await key(p,id).waitFor();
  await key(p,id).click();
  await p.waitForFunction(()=>IntervalBand.previewing==='v2:synthwave-dreamwave');
  await key(p,'ivj-tl-q').fill('No such track');
  await p.waitForFunction(()=>!IntervalBand.previewing);
  await focused(p,'ivj-tl-q');
  assert.deepEqual(await snap(),before);
});

test('Landscape audition, rename, MIDI export and saved version recovery',async t=>{
  const p=await open(t,808,325);
  const snapshot=()=>p.evaluate(()=>IVJam.snapshot());
  const before=await snapshot();
  const sheet=p.locator('dialog.ivj-sheet-track');
  const reach=loc=>loc.evaluate(b=>{
    const r=b.getBoundingClientRect();
    return {bottom:Math.round(r.bottom),hit:r.top>=0 && r.bottom<=innerHeight &&
      b.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))};
  });
  const search=key(p,'ivj-tl-q'), hear=key(p,'ivtb-hear-v2-two-chord-warmup');
  const entry=await reach(search);
  const audition=performance.now();
  await search.fill('two chords');
  const preview=await reach(hear);
  await hear.click();
  await p.waitForFunction(()=>IntervalBand.previewing==='v2:two-chord-warmup');
  const auditionMs=Math.round(performance.now()-audition);
  await hear.click();
  await p.waitForFunction(()=>!IntervalBand.previewing);
  assert.deepEqual(await snapshot(),before);
  await key(p,'ivtb-save-ver').click();
  const saved=sheet.locator('[data-k^=ivtb-ver-ver-]').first();
  await saved.waitFor();
  await key(p,'ivtb-track-actions').click();
  await key(p,'ivs-rename').click();
  await key(p,'ivs-title').fill('Test arrangement');
  await key(p,'ivs-title').press('Enter');
  await focused(p,'ivs-rename');
  assert.equal((await snapshot()).song.title,'Test arrangement');
  const [file]=await Promise.all([p.waitForEvent('download'),key(p,'ivs-midi').click()]);
  assert.equal(readFileSync(await file.path()).subarray(0,4).toString(),'MThd');
  assert.equal((await snapshot()).songId,before.songId);
  await p.evaluate(()=>IntervalBand.settled());
  await p.reload({waitUntil:'domcontentloaded'});
  await key(p,'ivs-song').click();
  await key(p,'ivtb-qtab-versions').waitFor();
  const returning=performance.now();
  await key(p,'ivtb-qtab-versions').click();
  const restore=await reach(saved);
  await saved.click();
  await sheet.waitFor({state:'hidden'});
  await p.evaluate(()=>IntervalBand.settled());
  const restoreMs=Math.round(performance.now()-returning);
  t.diagnostic(JSON.stringify({entry,preview,restore,auditionMs,restoreMs}));
  assert.deepEqual((await snapshot()).song,before.song);
  assert.ok(entry.hit && preview.hit && restore.hit);
  await focused(p,'ivs-song');
});

test('Track results share chord spellings and keep Tab within one row',async t=>{
  const p=await open(t);
  const search=key(p,'ivj-tl-q');
  const rows=p.locator('dialog.ivj-sheet-track [data-track-id]');
  const results=async query=>{
    await search.fill(query);
    return rows.evaluateAll(rs=>rs.map(row=>row.dataset.trackId));
  };
  const names=await results('A minor');
  assert.ok(names.includes('v2:synthwave-outrun'));
  assert.ok(!names.includes('v2:synthwave-dreamwave'));
  assert.deepEqual(await results('Am'),names);
  const original=await p.evaluate(()=>IVJam.snapshot());
  await search.press('Enter');
  const ids=names.map(id=>'ivtb-hear-'+id.replace(/:/g,'-'));
  await focused(p,ids[0]);
  await p.keyboard.press('ArrowDown');
  await focused(p,ids[1]);
  assert.deepEqual(await rows.evaluateAll(rs=>rs.filter(r=>r.querySelector('button[tabindex="0"]')).map(r=>r.dataset.trackId)),[names[1]]);
  await p.keyboard.press('Home');
  await focused(p,ids[0]);
  await p.keyboard.press('ArrowUp');
  await focused(p,'ivj-tl-q');
  assert.deepEqual(await p.evaluate(()=>IVJam.snapshot()),original);
  assert.deepEqual(await results('C♯'),await results('Db'));
  for(const task of ['buzzing','tune','change chords']) {
    const matches=await results(task);
    t.diagnostic(task+' matches '+matches.length);
    if (task==='tune') assert.ok(!matches.includes('v2:italo-synthpop'),'chiptune is not a tuner');
    if (!matches.length) {
      await search.press('Enter');
      await focused(p,'ivtb-clear-all');
      await p.keyboard.press('Enter');
      await focused(p,'ivj-tl-q');
      assert.equal(await search.inputValue(),'');
    }
  }
  await key(p,'ivtb-track-actions').click();
  await key(p,'ivs-rename').click();
  await key(p,'ivs-title').fill('D♭ blues');
  await key(p,'ivs-title').press('Enter');
  await focused(p,'ivs-rename');
  const sharp=await results('C♯');
  assert.ok(sharp.includes('song:'+original.songId));
  assert.deepEqual(await results('Db'),sharp);
});

test('A failed version export reports the download request and preserves the draft after cancellation',async t=>{
  const p=await open(t);
  await p.evaluate(()=>{
    const setItem=Storage.prototype.setItem;
    Storage.prototype.setItem=function(k,v){
      if (k==='interval.trackBrowser.v1') throw new DOMException('test','QuotaExceededError');
      return setItem.call(this,k,v);
    };
  });
  await key(p,'ivtb-save-ver').click();
  const exp=key(p,'ivtb-export-draft'), status=key(p,'ivtb-export-status');
  const [download]=await Promise.all([p.waitForEvent('download'),exp.click()]);
  assert.equal(JSON.parse(readFileSync(await download.path(),'utf8')).kind,'jam-version-draft');
  assert.match(await status.innerText(),/^Download started/);
  for(const [result,expected] of [['cancelled',/^Save cancelled/],['failed',/^Save failed/],['confirmed',/^Draft file saved/]]) {
    await p.evaluate(result=>{window.IntervalNativeSave=async()=>result;},result);
    await exp.click();
    assert.match(await status.innerText(),expected);
    assert.ok(await key(p,'ivtb-retry-save').isEnabled());
  }
});
