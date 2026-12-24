// Exchange is a collection of ordinary tracks. Audition through the real
// transport so changing a section or a key cannot quietly turn into Stop.
const test = require('node:test');
const assert = require('node:assert/strict');
const {spawn} = require('node:child_process');
const {once} = require('node:events');
const path = require('node:path');
const {chromium} = require('playwright');

test('Exchange filters the catalogue and auditions the key, section and band you load', async t=>{
  const server=spawn(process.execPath,['dev/tools/serve.mjs','0'],{
    cwd:process.env.IV_CANDIDATE || path.resolve(__dirname,'../..'),windowsHide:true
  });
  t.after(()=>server.kill());
  const base=(await once(server.stdout,'data'))[0].toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0];
  const browser=await chromium.launch({channel:'chrome',args:['--mute-audio','--disable-webgl']});
  t.after(()=>browser.close());
  const p=await browser.newPage({viewport:{width:320,height:600},hasTouch:true,serviceWorkers:'block'});
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  await p.route('**/*',r=>r.request().url().startsWith(base)?r.continue():r.abort());
  await p.addInitScript(()=>localStorage.setItem('interval.tour.v1','done'));
  await p.goto(base+'#/jam',{waitUntil:'domcontentloaded'});
  const control=k=>p.locator('[data-k="'+k+'"]:visible').first();
  const sheet=p.locator('dialog.ivj-sheet-track');
  const cards=sheet.locator('[data-track-id]');
  const snapshot=()=>p.evaluate(()=>IVJam.snapshot());
  const exchange=control('ivtb-exchange');
  await control('ivs-song').click();
  await exchange.waitFor();
  await p.evaluate(()=>document.fonts.ready);
  const before=await snapshot();
  const tracks=await p.evaluate(()=>IntervalBand.tracksV2().tracks.filter(t=>t.tags?.includes('exchange')));
  assert.ok(tracks.length>1);
  await exchange.tap();
  assert.equal(await exchange.getAttribute('aria-pressed'),'true');
  assert.equal(await exchange.locator('span').innerText(),String(tracks.length));
  for(const [width,height] of [[320,600],[808,325],[1366,768],[375,667]]){
    await p.setViewportSize({width,height});
    assert.ok(await exchange.evaluate(b=>b.offsetHeight>=44 && b.scrollWidth<=b.clientWidth+1));
    assert.ok(await sheet.evaluate(el=>el.scrollWidth<=el.clientWidth+1));
    const button=await sheet.locator('.ivtb-cardwrap .ivtb-act').first().boundingBox();
    assert.ok(button.height>=44 && button.y+button.height<=height);
  }
  const seen=[];
  while(true){
    seen.push(...await cards.evaluateAll(rows=>rows.map(r=>r.dataset.trackId)));
    const next=control('ivtb-next');
    if(!await next.count() || await next.isDisabled()) break;
    await next.click();
  }
  assert.deepEqual(seen,tracks.map(t=>t.id));

  const search=control('ivj-tl-q');
  await search.fill('Late Lunch');
  assert.equal(await cards.count(),1);
  assert.equal(await control('ivtb-match-count').innerText(),'1 match');
  await control('ivtb-keep-key').tap();
  assert.ok((await cards.innerText()).includes(before.song.key.tonic+' '+before.song.key.mode));
  await control('ivtb-keep-key').tap();

  const track=tracks.find(t=>t.altPreviewSection!=null && t.key.tonic!==before.song.key.tonic &&
    !t.keyPolicy.allowedModes.includes(before.song.key.mode));
  assert.ok(track,'Example with a bridge and its own mode');
  await search.fill(track.title);
  const id=track.id.replace(':','-');
  const expectPlaying=async(section,tonic,role)=>{
    await p.waitForFunction(({id,section,tonic,role})=>{
      const B=IntervalBand, song=B.current()?.song;
      return B.previewing===id && song?.sections[0].name===section && song.key.tonic===tonic &&
        (!role || song.playerRole===role) && B.position()?.mark?.response?.mode==='responsive';
    },{id:track.id,section:track.sections[section].name,tonic,role});
    assert.equal(await control('ivtb-hear-'+id).innerText(),'Stop');
  };
  await control('ivtb-notes-'+id).tap();
  await control('ivtb-hear-'+id).tap();
  await expectPlaying(track.previewSection,track.key.tonic);
  await control('ivtb-sec-'+id).tap();
  await expectPlaying(track.altPreviewSection,track.key.tonic);
  await control('ivtb-keep-key').tap();
  await expectPlaying(track.altPreviewSection,before.song.key.tonic);
  const audition=await p.evaluate(()=>IntervalBand.current().song);
  assert.equal(audition.key.mode,track.key.mode);
  const card=sheet.locator('[data-track-id="'+track.id+'"]');
  assert.ok((await card.innerText()).includes(audition.key.tonic+' '+audition.key.mode));
  assert.equal(await card.locator('.ivtb-invite').innerText(),audition.invitation);
  const role=track.playerRole.options.find(r=>r.mutePart && r.mutePart!=='keys' && track.parts[r.mutePart].on);
  assert.ok(role);
  await control('ivtb-role-'+id+'-'+role.id).tap();
  await expectPlaying(track.altPreviewSection,before.song.key.tonic,role.id);
  const preview=await p.evaluate(()=>IntervalBand.current().song);
  assert.equal(preview.band[role.mutePart].on,false);
  await control('ivtb-clear-all').tap();
  await p.waitForFunction(()=>!IntervalBand.previewing);
  assert.equal(await exchange.getAttribute('aria-pressed'),'false');
  assert.deepEqual(await snapshot(),before);

  await search.fill(track.title);
  await control('ivj-pre-'+id).tap();
  await sheet.waitFor({state:'hidden'});
  const loaded=await snapshot();
  assert.equal(loaded.song.trackV2Id,track.id);
  assert.deepEqual(loaded.song.key,preview.key);
  assert.deepEqual(loaded.song.band,preview.band);
  assert.equal(loaded.response.choice.mode,'responsive');
  assert.deepEqual(errors,[]);
});
