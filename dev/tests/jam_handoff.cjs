// node --test dev/tests/jam_handoff.cjs (Playwright and Chrome)
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const { spawn } = require('node:child_process');
const { once } = require('node:events');
let browser, server, base;
// Optional cold-start measurements. Run the recover test alone with
// IV_RECOVERY=normal, linking, traced (let the first PC scene finish) or fallback.
const measure = process.env.IV_RECOVERY;
before(async () => {
  server = spawn(process.execPath, ['dev/tools/serve.mjs','0'], { windowsHide:true });
  const [msg] = await once(server.stdout,'data');
  base = msg.toString().match(/http:\/\/127.0.0.1:\d+\//)[0];
  const args = ['--mute-audio','--autoplay-policy=no-user-gesture-required'];
  if (measure === 'fallback') args.push('--disable-webgl');
  browser = await chromium.launch({ channel:'chrome', args });
});
after(async () => { await browser?.close(); server?.kill(); });
const key = k => '[data-k="' + k + '"]';
const ready = p => p.waitForFunction(() => window.IVJam?.snapshot()?.song);
async function fresh(t) {
  const context = await browser.newContext({ viewport:{width:1366,height:768}, permissions:[] });
  t.after(() => context.close());
  const p = await context.newPage();
  p.setDefaultTimeout(20000);
  if (measure) await p.addInitScript(mode => {
    let last = performance.now(), analyser, gate;
    const stats = window.recoveryStats = {firstScript:Math.round(last),maxFrameGap:0};
    if (mode === 'linking') {
      const gl = WebGL2RenderingContext.prototype, source = gl.shaderSource;
      gl.shaderSource = function(shader,code) {
        if (code.includes('marchSteps')) stats.traceStarted = Math.round(performance.now());
        return source.call(this,shader,code);
      };
    }
    const samples = new Float32Array(2048);
    document.addEventListener('click',e=>{
      const k = e.target.closest('[data-k]')?.dataset.k;
      stats.firstClick ??= Math.round(performance.now());
      if (k === 'jam-audition') stats.audition ??= performance.now();
    },true);
    function frame(now) {
      stats.maxFrameGap = Math.max(stats.maxFrameGap,Math.round(now-last));
      last = now;
      if (stats.audition && !stats.output) {
        const t = window.IntervalBand?.transport;
        if (t?.outputGate && t.outputGate !== gate) {
          gate = t.outputGate;
          analyser = t.ctx.createAnalyser();
          gate.connect(analyser);
        }
        if (analyser) {
          analyser.getFloatTimeDomainData(samples);
          if (samples.some(x=>Math.abs(x)>0.0001)) {
            stats.output = Math.round(performance.now()-stats.audition);
            gate.disconnect(analyser);
          }
        }
      }
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  },measure);
  const errors = [];
  p.on('pageerror', e => errors.push(e.message));
  t.after(() => assert.deepEqual(errors,[]));
  await p.addInitScript(() => {
    localStorage.setItem('interval.tour.v1','done');
    Object.defineProperty(navigator, 'mediaDevices', {value:undefined});
  });
  await p.goto(base + '#/jam', {waitUntil:'domcontentloaded'});
  await ready(p);
  return p;
}
async function seed(p, multi) {
  return p.evaluate(multi => {
    const j = document.querySelector('.iv-jam').__jam, B = IntervalBand;
    const song = structuredClone(j.song());
    song.title = 'December verse';
    song.tags = ['night','draft'];
    song.edited = true;
    song.sections[0].chords = ['I','V','vi','IV'].map(x => [B.chordOf(x)]);
    song.sections[0].bars = 4;
    if (multi) song.sections.push({...structuredClone(song.sections[0]), id:'chorus', name:'Chorus'});
    B.saveSong(B.songId,song);
    j.selectSection(multi ? 1 : 0);
    j.seek(2);
    B.setPlayer('bass',{vol:0.23});
    B.setRig('british_crunch');
    B.setPrefs({room:0.14});
    B.setArc('swell');
    return IntervalStore.exportText();
  },multi);
}
const state = p => p.evaluate(() => {
  const j = document.querySelector('.iv-jam').__jam, B = IntervalBand;
  return {snap:IVJam.snapshot(), chord:j.pos.chord, start:j.startAt, players:B.prefs.players,room:B.prefs.room};
});
async function circle(p) {
  await p.evaluate(() => location.hash = '#/fretboard/keys');
  await p.click('[data-cf-lock="1"]');
  for (const pc of [0,5,7,0]) await p.click('[data-cf-ch="' + pc + '"]');
  await p.click('[data-cf-send-jam]');
  await p.waitForSelector(key('receipt-undo'));
}
async function reject(p, store) {
  await p.evaluate(store => {
    const put = Storage.prototype.setItem;
    Storage.prototype.setItem = function(k,v) {
      if (k === store) throw new DOMException('test','QuotaExceededError');
      return put.call(this,k,v);
    };
    window.allowWrites = () => Storage.prototype.setItem = put;
  },store);
}
async function reload(p) {
  await p.evaluate(()=>IntervalBand.settled());
  if (measure) console.log(measure,await p.evaluate(()=>({
    ...recoveryStats,elapsed:Math.round(performance.now()),mode:window.porcelain?.mode,
    link:window.porcelain?.traceLinkMs
  })));
  await p.reload({waitUntil:'domcontentloaded',timeout:45000});
  await ready(p);
}
test('rig save keeps the name and tweak on rejection, retries, restores and undoes', async t => {
  const p = await fresh(t);
  const store = 'iv.userRigs.v1';
  await p.evaluate(() => document.querySelector('.iv-jam').__jam.openTray('band'));
  await p.waitForSelector(key('rig-save'));
  await p.evaluate(() => IntervalBand.tweakRig('post.eq9.4',2));
  await reject(p,store);
  await p.click(key('rig-save'));
  const name = p.locator(key('rig-save-name'));
  await name.fill('Evening loop');
  await name.press('Enter');
  assert.equal(await name.isVisible(),true);
  assert.equal(await name.inputValue(),'Evening loop');
  assert.equal(await p.evaluate(() => IntervalBand.getRigState().post.eq9[4]),2);
  assert.ok(await p.locator(key('rig-save-error')).isVisible());
  await p.click(key('rig-tweak-toggle'));
  assert.equal(await name.inputValue(),'Evening loop','a rack repaint must retain the failed draft');
  assert.ok(await p.locator(key('rig-save-error')).isVisible());
  await p.evaluate(() => allowWrites());
  await p.click(key('rig-save-confirm'));
  await name.waitFor({state:'hidden'});
  await reload(p);
  const read = () => p.evaluate(k => IntervalStore.getJSON(k)?.user_evening_loop?.post.eq9[4],store);
  assert.equal(await read(),2);
  const backup = await p.evaluate(() => IntervalStore.exportAll());
  assert.ok(backup.keys[store]);
  const restore = async b => {
    assert.equal(await p.evaluate(b => IntervalStore.stage(IntervalStore.read(JSON.stringify(b)).backup),b),true);
    await reload(p);
  };
  const old = structuredClone(backup);
  delete old.keys[store];
  await restore(old);
  assert.equal(await read(),2);
  await p.evaluate(k => localStorage.removeItem(k),store);
  await restore(backup);
  assert.equal(await read(),2);
  assert.equal(await p.evaluate(() => IntervalStore.undo()),true);
  await reload(p);
  assert.equal(await read(),undefined);
});
const heavy = '#/jam?band=lib:heavy&key=E&from=library';
async function originalSong(p) {
  return p.evaluate(async()=>{
    const b=IntervalBand;
    await b.settled();
    // Match the persisted shape across reloads (an unset fill is omitted by JSON).
    return {id:b.songId,song:JSON.parse(JSON.stringify(b.songs[b.songId])),disk:IntervalStore.getJSON('interval.band.v1').songs[b.songId],
      mix:b.prefs.players,room:b.prefs.room,ctx:IVJam.snapshot().ctx};
  });
}
async function suggest(p,link=heavy) {
  await p.evaluate(link=>location.hash=link,link);
  await p.waitForFunction(()=>location.hash==='#/jam');
}
test('Library preset leaves the playing C song alone through Discard, Stop and Back', async t=>{
  const p=await fresh(t);
  await seed(p,false);
  const before=await originalSong(p);
  assert.equal(before.disk.key.tonic,'C');
  await p.click(key('jam-play'));
  await p.waitForFunction(()=>IntervalBand.playing);
  await p.evaluate(()=>{
    window.liveSong=IntervalBand.transport.song;
    document.querySelector('[data-k=jam-play]').focus();
  });
  await suggest(p);
  assert.deepEqual(await originalSong(p),before);
  assert.equal(await p.evaluate(()=>IntervalBand.playing && IntervalBand.transport.song===liveSong),true);
  assert.equal(await p.evaluate(()=>document.activeElement.dataset.k),'jam-play');
  await p.click(key('jam-discard'));
  assert.equal(await p.evaluate(()=>IntervalBand.playing && IntervalBand.transport.song===liveSong),true);
  await suggest(p);
  await p.click(key('jam-play'));
  await p.waitForFunction(()=>!IntervalBand.playing);
  assert.deepEqual(await originalSong(p),before);
  await p.goBack();
  await p.waitForSelector(key('jam-preview'),{state:'detached'});
  await reload(p);
  assert.deepEqual(await originalSong(p),before);
});
test('Library preset saves a separate E minor loop only on Keep and restores C on Undo',async t=>{
  const p=await fresh(t);
  await seed(p,false);
  const before=await originalSong(p),cursor=(await state(p)).snap.selection;
  await suggest(p);
  assert.deepEqual(await originalSong(p),before);
  await p.click(key('jam-audition'));
  await p.waitForFunction(()=>IntervalBand.previewing==='handoff');
  assert.equal(await p.evaluate(()=>IntervalBand.current().song.key.tonic),'E');
  await p.click(key('jam-audition'));
  assert.deepEqual((await state(p)).snap.selection,cursor);
  await reject(p,'interval.band.v1');
  await p.click(key('jam-keep'));
  await p.getByText('Couldn’t save this song',{exact:true}).first().waitFor();
  assert.deepEqual(await originalSong(p),before);
  await p.evaluate(()=>allowWrites());
  await p.click(key('jam-keep'));
  await p.waitForSelector(key('jam-preview'),{state:'detached'});
  await reload(p);
  const kept=await originalSong(p);
  assert.notEqual(kept.id,before.id);
  assert.equal(kept.song.key.tonic,'E');
  assert.equal(kept.song.key.mode,'minor');
  assert.match(kept.song.title,/Metal/);
  const saved=id=>p.evaluate(id=>IntervalStore.getJSON('interval.band.v1').songs[id],id);
  assert.deepEqual(await saved(before.id),before.disk);
  await p.evaluate(()=>document.querySelector('.iv-jam').__jam.undoAny());
  assert.deepEqual((await state(p)).snap.selection,cursor);
  await reload(p);
  assert.deepEqual(await originalSong(p),before);
  assert.deepEqual(await saved(kept.id),kept.disk);
});
test('Home pins at the same Jam address survive a failed write and reopen independently',async t=>{
  const p=await fresh(t);
  await seed(p,false);
  await p.waitForFunction(()=>window.IVStand);
  const before=await originalSong(p);
  const button=p.locator('.iv-place:not([hidden]) .iv-st-pinbtn:visible').first();
  await button.click();
  const first=await p.evaluate(()=>IVStand.pins()[0]);
  assert.equal(first.jam.songId,before.id);
  const id=await p.evaluate(async()=>{
    const b=IntervalBand,j=document.querySelector('.iv-jam').__jam;
    const id=await b.commitPreview({...j.song(),title:'Second verse',tempo:126});
    j.openSong(id);
    j.api.context.set({instrument:'ukulele',tuning:'ukuleleHighG',capo:2,hand:'left'});
    b.setPlayer('bass',{vol:0.48});
    j.seek(1);
    await b.settled();
    return id;
  });
  assert.equal(await button.getAttribute('aria-pressed'),'false');
  await reject(p,'interval.stand.v1');
  await button.click();
  assert.equal(await button.getAttribute('aria-pressed'),'false');
  assert.deepEqual(await p.evaluate(()=>IVStand.pins().map(x=>x.id)),[first.id]);
  await p.evaluate(()=>allowWrites());
  await button.click();
  await reload(p);
  await p.waitForFunction(()=>window.IVStand);
  const pins=await p.evaluate(()=>IVStand.pins());
  assert.deepEqual(pins.map(x=>x.jam.songId),[before.id,id]);
  assert.equal(pins[0].id,first.id);
  assert.notEqual(pins[0].ctx.instrument,pins[1].ctx.instrument);
  assert.notEqual(pins[0].jam.selection.chord,pins[1].jam.selection.chord);
  assert.notEqual(pins[0].tempo,pins[1].tempo);
  assert.notEqual(pins[0].jam.mix.players.bass.vol,pins[1].jam.mix.players.bass.vol);
  assert.equal(await p.evaluate(()=>{
    const backup=IntervalStore.exportAll();
    IVStand.unpin(IVStand.pins()[0].id);
    return IntervalStore.stage(backup);
  }),true);
  await reload(p);
  await p.waitForFunction(()=>window.IVStand?.pins().length===2);
  for(const pin of pins){
    await p.evaluate(()=>location.hash='#/stand');
    await p.locator('.iv-sth-pins [data-pin="'+pin.id+'"]').click();
    await p.waitForFunction(id=>IntervalBand.songId===id,pin.jam.songId);
    assert.equal(await button.getAttribute('aria-pressed'),'true');
    const restored=await p.evaluate(()=>IVStand.here());
    assert.deepEqual(restored.ctx,pin.ctx);
    assert.equal(restored.tempo,pin.tempo);
    assert.deepEqual(restored.jam.selection,pin.jam.selection);
    assert.deepEqual(restored.jam.mix,pin.jam.mix);
    assert.equal(await p.evaluate(()=>IntervalBand.playing),false);
  }
  await button.click();
  await reload(p);
  await p.waitForFunction(()=>window.IVStand);
  assert.deepEqual(await p.evaluate(()=>IVStand.pins().map(x=>x.id)),[first.id]);
});

test('Legacy template cannot finish Keep after Discard or revive playback after leaving',async t=>{
  const p=await fresh(t);
  await seed(p,false);
  const before=await originalSong(p);
  const ids=await p.evaluate(()=>Object.keys(IntervalBand.songs));
  const template=await p.evaluate(()=>IntervalBand.TEMPLATES[0].id);
  await suggest(p,'#/jam?band=tpl:'+template+'&key=E&from=library');
  await p.waitForSelector(key('jam-preview'));
  assert.deepEqual(await originalSong(p),before);
  await p.evaluate(()=>new Promise(ready=>{
    window.writer=navigator.locks.request('interval.band.v1',()=>new Promise(release=>{
      window.releaseWrite=release;
      ready();
    }));
  }));
  await p.click(key('jam-keep'));
  await p.waitForSelector(key('jam-keep')+'[aria-busy=true]');
  await p.click(key('jam-discard'));
  await p.evaluate(async()=>{
    releaseWrite();
    await writer;
    await navigator.locks.request('interval.band.v1',()=>{});
  });
  await suggest(p);
  await p.click(key('jam-audition'));
  await p.evaluate(()=>location.hash='#/stand');
  await p.waitForFunction(()=>!IntervalBand.isLoading() && !IntervalBand.playing);
  await p.evaluate(()=>location.hash='#/jam');
  await reload(p);
  assert.deepEqual(await originalSong(p),before);
  assert.deepEqual(await p.evaluate(()=>Object.keys(IntervalBand.songs)),ids);
});
test('Home pins retain a previous-format Jam snapshot across a second tab and offline restart',async t=>{
  const p=await fresh(t);
  await seed(p,false);
  await p.waitForFunction(()=>window.IVStand);
  const old=await p.evaluate(()=>{
    const pin={...IVStand.here(),id:'older',at:1700000000000};
    IntervalStore.setJSON('interval.stand.v1',{v:2,pins:[pin]});
    return pin.jam.songId;
  });
  await reload(p);
  await p.waitForFunction(()=>window.IVStand?.pins().length===1);
  const q=await p.context().newPage();
  await q.goto(base+'#/jam');
  await q.waitForFunction(()=>window.IVJam?.snapshot()?.song && window.IVStand);
  const second=await q.evaluate(async()=>{
    const b=IntervalBand,j=document.querySelector('.iv-jam').__jam;
    const id=await b.commitPreview({...j.song(),title:'Another song'});
    j.openSong(id);
    await b.settled();
    IVStand.pin(IVStand.here());
    IVStand.pin(IVStand.here());
    return id;
  });
  await p.waitForFunction(()=>IVStand.pins().length===2);
  const pins=await p.evaluate(()=>IVStand.pins());
  assert.deepEqual(pins.map(x=>x.jam.songId),[old,second]);
  assert.equal(pins[0].id,'older');
  await q.close();
  // Block external requests. Only this disposable local app is available.
  await p.route('**/*',route=>route.request().url().startsWith(base)?route.continue():route.abort());
  await reload(p);
  await p.waitForFunction(()=>window.IVStand);
  assert.deepEqual(await p.evaluate(()=>IVStand.pins().map(x=>x.jam.songId)),[old,second]);
});

test('Library presets in the published readings preview their own chart on a phone',async t=>{
  const p=await fresh(t);
  await p.setViewportSize({width:360,height:800});
  await seed(p,false);
  const before=await originalSong(p);
  const source=require('node:fs').readFileSync('content-text.json','utf8').replaceAll('&amp;','&');
  const links=new Set(source.match(/#\/jam\?band=lib:[\w&=-]+/g));
  assert(links.size>=10,`only ${links.size} Library links found`);
  for(const link of links){
    await suggest(p,link).catch(e=>{throw Error(link+': '+e.message.split('\n')[0])});
    const view=await p.evaluate(()=>{
      const draft=document.querySelector('.iv-jam').__jam.pending;
      const buttons=[...document.querySelectorAll('[data-k=jam-preview] button')];
      return {tonic:draft?.song.key.tonic,band:draft?.params.band,
        accessible:buttons.filter(b=>{
          const r=b.getBoundingClientRect();
          return r.width && r.left>=0 && r.right<=innerWidth;
        }).length};
    });
    const q=new URLSearchParams(link.split('?')[1]);
    assert.equal(view.band,q.get('band'),link);
    assert.equal(view.tonic,q.get('key'),link);
    assert.equal(view.accessible,3,link);
    await p.click(key('jam-discard'));
  }
  assert.deepEqual(await originalSong(p),before);
  console.log('Checked Library links',links.size);
});

test('keep and recover a Circle sketch across sessions without a microphone', async t => {
  const p = await fresh(t);
  if (measure === 'linking') await p.waitForFunction(()=>recoveryStats.traceStarted);
  if (measure === 'traced') await p.waitForFunction(()=>{
    const t = window.porcelain;
    if (t?.error || t?.traceError) throw Error(t.error || t.traceError);
    return t?.mode==='path-traced' && t.spp>=8;
  },null,{timeout:90000});
  await seed(p,true);
  const original = await state(p);
  await circle(p);
  assert.match(await p.innerText(key('jam-preview')),/C – F – G – C/);
  await p.click(key('jam-audition'));
  await p.waitForFunction(() => IntervalBand.previewing === 'handoff');
  if (measure) await p.waitForFunction(()=>recoveryStats.output>0);
  await p.click(key('jam-audition'));
  assert.equal(await p.evaluate(() => IntervalBand.playing), false);
  await reject(p,'interval.band.v1');
  await p.click(key('jam-keep'));
  await p.getByText('Couldn’t save this song',{exact:true}).first().waitFor();
  assert.deepEqual(await state(p),original);
  await p.evaluate(() => allowWrites());
  await p.click(key('jam-keep'));
  await p.waitForSelector(key('jam-keep'),{state:'detached'});
  const kept = await state(p);
  assert.notEqual(kept.snap.songId,original.snap.songId);
  assert.deepEqual(kept.snap.song.sections[0].chords.map(x=>x[0].root),[0,5,7,0]);
  await reload(p);
  assert.deepEqual(await state(p),kept);
  await p.evaluate(() => {
    const audio = document.querySelector('.iv-jam').__jam.api.audio;
    const play = audio.audition.bind(audio);
    window.chordPitches = [];
    audio.audition = (notes, options) => {
      window.chordPitches.push([...new Set(notes.map(n => n % 12))].sort((a,b) => a-b));
      return play(notes,options);
    };
  });
  await p.click('[data-k="jam-mode:write"]');
  await p.click(key('jam-bar-1'));
  await p.click(key('ivs-qual-min'));
  assert.equal((await state(p)).snap.song.sections[0].chords[1][0].q,'min');
  assert.deepEqual(await p.evaluate(() => chordPitches.slice(-2)), [[0,5,9],[0,5,8]]);
  const variation = await state(p);
  await reload(p);
  assert.deepEqual(await state(p),variation);
  await p.click(key('jam-undo'));
  await reload(p);
  assert.deepEqual(await state(p),original);
  const next = await p.context().newPage();
  await next.goto(base+'#/jam',{waitUntil:'domcontentloaded'});
  await ready(next);
  await next.evaluate(id => document.querySelector('.iv-jam').__jam.openSong(id),kept.snap.songId);
  assert.deepEqual((await state(next)).snap.song,variation.snap.song);
});
test('a third change leaves a slash-bass preview, active song and older saved original intact', async t => {
  const p = await fresh(t);
  await seed(p,true);
  const before = await state(p);
  await p.evaluate(() => location.hash = '#/jam?bars=' + encodeURIComponent('I V/7,vi'));
  await p.waitForSelector(key('jam-preview'));
  const preview = () => p.evaluate(() => document.querySelector('.iv-jam').__jam.pending.song);
  const draft = await preview();
  assert.deepEqual(draft.sections[0].chords[1].map(c => [c.root,c.bass ?? null]), [[7,11],[9,null]]);
  await p.evaluate(() => location.hash = '#/jam?bars=' + encodeURIComponent('I V/7,vi,IV,ii,V'));
  await p.getByText(/Section 1, bar 2 has more/).first().waitFor();
  assert.deepEqual(await preview(), draft);
  const invalid = structuredClone(before.snap);
  invalid.song.sections[1].chords[2] = [...draft.sections[0].chords.flat(), ...draft.sections[0].chords[1]];
  assert.deepEqual(await p.evaluate(snap => {
    const j = document.querySelector('.iv-jam').__jam;
    const n = j.undoLog.length;
    const edit = j.editSong(s => { s.sections = snap.song.sections; });
    return [edit, IVJam.restore(snap), j.undoLog.length - n];
  }, invalid), [false,false,0]);
  assert.deepEqual(await state(p),before);
  await p.evaluate(snap => {
    const saved = IntervalStore.getJSON('interval.band.v1');
    saved.songs[snap.songId] = snap.song;
    IntervalStore.setJSON('interval.band.v1',saved);
    history.replaceState(null,'','#/jam');
  }, invalid);
  await reload(p);
  await p.click(key('jam-recover-loop'));
  assert.notEqual((await state(p)).snap.songId,invalid.songId);
  assert.deepEqual(await p.evaluate(id => IntervalStore.getJSON('interval.band.v1').songs[id], invalid.songId),invalid.song);
  await p.click(key('ivs-song'));
  const row = p.locator(key('ivj-pre-song-' + invalid.songId));
  await row.waitFor({ state: 'attached' });
  assert.equal(await row.isDisabled(),true);
  assert.match(await row.textContent(),/Section 2, bar 3/);
});
test('chord loops use the selected section, current band and exact changes through preview, Apply and Undo', async t => {
  const p = await fresh(t);
  await seed(p,true);
  const before = await state(p);
  await p.click(key('ivs-song'));
  await p.click(key('ivtb-more-filters'));
  await p.click(key('ivtb-mood-dreamy'));
  await p.waitForSelector('[data-k*="synthwave-dreamwave"]');
  await p.click(key('ivtb-job-swap'));
  await p.click(key('ivtb-swap-chords'));
  const loop = key('ivtb-swapitem-chords-lushpair');
  await p.waitForSelector(loop);
  assert.match(await p.innerText(loop), /Dreamy.*2 chords/);
  await p.click(key('ivtb-mood-two-chords'));
  const rows = await p.locator('[data-k^="ivtb-swapitem-chords-"]').allInnerTexts();
  assert.ok(rows.length > 2 && rows.every(row => row.includes('2 chords')));
  await p.fill(key('ivj-tl-q'),'dreamy two chords');
  const hear = key('ivtb-hear-chords-lushpair');
  await p.click(hear);
  await p.waitForFunction(()=>IntervalBand.previewing==='chords:lushpair');
  const preview = await p.evaluate(()=>IntervalBand.current().song);
  assert.equal(preview.sections.length,1);
  assert.equal(preview.sections[0].name,'Chorus');
  assert.equal(preview.sections[0].bars,4);
  assert.equal(preview.band.bass.vol,0.23);
  assert.equal(preview.room,0.14);
  assert.equal(preview.rigId,'british_crunch');
  assert.equal(preview.tempo,before.snap.tempo);
  assert.equal(await p.innerText(hear),'Stop');
  await p.click(hear);
  await p.waitForFunction(()=>!IntervalBand.playing);
  assert.deepEqual((await state(p)).snap.song,before.snap.song);
  await p.click(loop);
  await p.click(key('ivtb-diff-apply'));
  const after = await state(p);
  assert.deepEqual(after.snap.song.sections[0],before.snap.song.sections[0]);
  assert.deepEqual(after.snap.song.sections[1].chords,preview.sections[0].chords);
  await p.click(key('receipt-undo'));
  assert.deepEqual((await state(p)).snap.song,before.snap.song);
});
// Hold the band at its asynchronous loading boundary. A stop must invalidate
// the outstanding request before the player leaves the selection.
async function delayedPreviews(p) {
  await p.evaluate(() => {
    const B = IntervalBand;
    let active;
    window.loads = [];
    window.started = [];
    B.previewTrack = spec => new Promise(resolve => {
      const request = active = {};
      loads.push(() => {
        if (request === active) started.push(spec.id);
        resolve(request === active);
      });
    });
    B.stop = () => { active = null; };
  });
}
test('Cancel stops a chord preview even before the first bar loads', async t => {
  const p = await fresh(t);
  await seed(p,true);
  const original = await state(p);
  await delayedPreviews(p);
  await p.click(key('ivs-song'));
  await p.click(key('ivtb-job-swap'));
  await p.click(key('ivtb-swap-chords'));
  await p.fill(key('ivj-tl-q'),'minordescent3');
  await p.click(key('ivtb-swapitem-chords-minordescent3'));
  const hear = key('ivtb-hear-chords-minordescent3');
  await p.click(hear);
  await p.click(key('ivtb-diff-cancel'));
  assert.deepEqual(await p.evaluate(() => { loads[0](); return started; }),[]);
  assert.equal(await p.getAttribute(hear,'aria-pressed'),'false');
  assert.deepEqual(await state(p),original);
});
test('switching parts or closing the track sheet cancels loading beat, band and strum previews', async t => {
  const p = await fresh(t);
  await seed(p,true);
  const original = await state(p);
  await delayedPreviews(p);
  await p.click(key('ivs-song'));
  await p.click(key('ivtb-job-swap'));
  for (const kind of ['beat','band','strum']) {
    await p.click(key('ivtb-swap-'+kind));
    const hear = p.locator('.ivtb-cardwrap [data-k^="ivtb-hear-"]').first();
    await hear.click();
    assert.equal(await hear.getAttribute('aria-pressed'),'true',kind);
  }
  // Finish the loads inside the gap between dismissal and the queued close event.
  assert.deepEqual(await p.evaluate(() => {
    document.querySelector('[data-k="ivj-track-close"]').click();
    loads.forEach(f => f());
    return {count:loads.length, started};
  }),{count:3, started:[]});
  await p.waitForSelector(key('ivtb-job-swap'), {state:'hidden'});
  assert.deepEqual(await state(p),original);
});
test('restarting the same track ignores a late completion and restoring a version cancels its replacement', async t => {
  const p = await fresh(t);
  await seed(p,true);
  const original = await state(p);
  await delayedPreviews(p);
  await p.click(key('ivs-song'));
  await p.click(key('ivtb-save-ver'));
  await p.waitForSelector('[data-k^="ivtb-ver-ver-"]');
  const hear = p.locator('[data-k^="ivtb-hear-v2-"]').first();
  await hear.click();
  assert.equal(await hear.getAttribute('aria-pressed'),'true');
  await hear.click();
  await hear.click();
  await p.evaluate(() => loads[0]());
  assert.equal(await hear.getAttribute('aria-pressed'),'true');
  await p.click('[data-k^="ivtb-ver-ver-"]');
  assert.deepEqual(await p.evaluate(() => { loads[1](); return started; }),[]);
  assert.deepEqual(await state(p),original);
});
test('phone chord swaps show whole cycles and preserve split bars across the catalogue', async t => {
  const p = await fresh(t);
  await p.setViewportSize({width:390,height:844});
  await seed(p,true);
  await p.click(key('ivs-song'));
  await p.click(key('ivtb-job-swap'));
  await p.click(key('ivtb-swap-chords'));
  await p.fill(key('ivj-tl-q'),'minordescent3');
  const row = key('ivtb-swapitem-chords-minordescent3');
  await p.waitForSelector(row);
  const result = await p.evaluate(()=>{
    const j=document.querySelector('.iv-jam').__jam, B=IntervalBand;
    const song=structuredClone(j.song()), bad=[];
    for (const p of B.library) {
      const plan=j.sectionChanges(song,B.ivForm(p),true);
      if (!plan.bars || plan.bars>32 || plan.bars%p.bars.length ||
          plan.chords.some((bar,i)=>JSON.stringify(bar)!==JSON.stringify(p.bars[i%p.bars.length]))) bad.push(p.id);
    }
    const card=document.querySelector('.ivtb-cardwrap.is-loop');
    const hear=card.querySelector('.ivtb-act').getBoundingClientRect();
    return {bad,count:B.library.length,hit:Math.min(hear.height,hear.width),overflow:card.scrollWidth-card.clientWidth};
  });
  assert.ok(result.count>=169);
  assert.deepEqual(result.bad,[]);
  assert.ok(result.hit>=44 && result.overflow<=1,JSON.stringify(result));
  await p.click(row);
  assert.match(await p.innerText(key('ivtb-diff')),/4 → 3 bars/);
  await p.click(key('ivtb-diff-apply'));
  assert.equal((await state(p)).snap.song.sections[1].bars,3);
  await p.click(key('receipt-undo'));
  assert.equal((await state(p)).snap.song.sections[1].bars,4);
});
test('failed version retains exact draft, retry and backup restore', async t => {
  const p = await fresh(t);
  await seed(p,true);
  const original = await state(p);
  await p.click(key('ivs-song'));
  await p.evaluate(() => {
    const api = document.querySelector('.iv-jam').__jam.api;
    window.notices = [];
    const announce = api.announce.bind(api);
    api.announce = text => { notices.push(text); announce(text); };
  });
  await reject(p,'interval.trackBrowser.v1');
  await p.click(key('ivtb-save-ver'));
  await p.waitForSelector(key('ivtb-save-error'));
  assert.equal(await p.evaluate(() => notices.some(s => /^Saved/.test(s))),false);
  assert.equal(await p.locator(key('ivtb-save-ver-now')).count(),0);
  assert.equal(await p.evaluate(() => IntervalStore.getJSON('interval.trackBrowser.v1')?.versions?.length || 0),0);
  await p.evaluate(() => { allowWrites(); IntervalBand.setPlayer('bass',{vol:0.89}); });
  await p.click(key('ivtb-retry-save'));
  await p.waitForSelector('[data-k^="ivtb-ver-ver-"]');
  await reload(p);
  const backup = await p.evaluate(() => IntervalStore.exportText());
  await p.evaluate(() => localStorage.clear());
  await reload(p);
  assert.equal(await p.evaluate(b => IntervalStore.stage(IntervalStore.read(b).backup),backup),true);
  await reload(p);
  await p.click(key('ivs-song'));
  await p.click(key('ivtb-qtab-versions'));
  await p.click('[data-k^="ivtb-ver-ver-"]');
  await reload(p);
  assert.deepEqual(await state(p),original);
  const history = await p.evaluate(async () => {
    const jam = document.querySelector('.iv-jam').__jam;
    await jam.ensureTrackBrowser();
    const V = IntervalTrackBrowser;
    const first = V.readStore().versions[0];
    for (let i=2;i<=16;i++) V.saveVersionSnapshot(jam,'Version '+i);
    const last = V.saveVersionSnapshot(jam,'Version 17');
    return [last.evicted?.id === first.id, V.readStore().versions.length, V.readStore().versions.at(-1).name];
  });
  assert.deepEqual(history,[true,16,'Version 2']);
});
test('Library and deep links leave the song intact, B03 sounds leave review history intact', async t => {
  const p = await fresh(t);
  await seed(p,true);
  const original = await state(p);
  await p.evaluate(() => location.hash = '#/jam/vamp-dorian?key=D&scale=dorian&from=library');
  await p.waitForSelector(key('jam-preview'));
  await p.click(key('receipt-undo'));
  assert.deepEqual(await state(p),original);
  await p.evaluate(() => location.hash = '#/jam?key=G&tempo=124&meter=3/4&bars=I%20IV%20V%20I');
  await p.waitForSelector(key('jam-preview'));
  await p.evaluate(() => {
    const q = k => document.querySelector('[data-k="'+k+'"]').click();
    q('jam-audition');
    q('jam-discard');
  });
  await p.waitForFunction(() => !IntervalBand.isLoading() && !IntervalBand.playing);
  await reload(p);
  assert.deepEqual(await state(p),original);
  const history = await p.evaluate(() => {
    const value = JSON.stringify({items:{'reading:B03':{right:1,revealCount:2}}});
    localStorage.setItem('interval.srs.v1',value);
    location.hash = '#/library/B03';
    return value;
  });
  await p.waitForSelector(key('listen-am'));
  assert.equal(await p.locator('details.iv-check').count(),0);
  await p.locator('.iv-prose p').filter({hasText:'Em and Am share a single note name'}).waitFor();
  for (const id of ['am','em']) {
    await p.click(key('listen-'+id));
    await p.waitForFunction(() => interval.audio.current()?.owner === 'Example');
  }
  await p.evaluate(() => interval.audio.stopAll());
  assert.equal(await p.evaluate(() => localStorage.getItem('interval.srs.v1')),history);
  await p.evaluate(() => location.hash = '#/jam');
  await p.waitForSelector(key('jam-play'));
  assert.deepEqual(await state(p),original);
});
for (const control of ['receipt-undo','jam-undo']) {
  test('Circle → ' + control + ' → reload preserves selected song, section, bar and mix', async t => {
    const p = await fresh(t);
    await seed(p,control === 'jam-undo');
    const original = await state(p);
    await circle(p);
    const stored = await p.evaluate(() => IntervalStore.getJSON('interval.band.v1'));
    assert.deepEqual(stored.songs[original.snap.songId], original.snap.song, 'pending handoff wrote the original');
    await p.click(key(control));
    await reload(p);
    assert.deepEqual(await state(p),original);
  });
}
