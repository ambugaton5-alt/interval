// Standard guitar, F major. Observe the real score and neck in a fresh muted tab.
// --sources substitutes only the unminified lens bundle for an isolated source check.
// --trace waits for a settled High desktop, then samples the real moving lamps.
// --wide chooses the 3440 by 1440 PC viewport. --night selects the dark room.
// INK_SHOTS optionally retains the traced frames and their measured state.
// Add --audio to include the master of this scripted take in the capture.
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {chromium} = require('playwright');
const {root, serve} = require('../render/truth/set-1121/jam/build.cjs');
const trace = process.argv.includes('--trace'), out = process.env.INK_SHOTS;
const wide = trace && process.argv.includes('--wide');

// Capture only this disposable page. Preserve compositor timestamps in an
// ffconcat list, so the movie can be encoded independently of the check.
async function record(page) {
  const dir = fs.mkdtempSync(path.join(out,'passage-')), times = [];
  const sound = process.argv.includes('--audio') && await require('./common_capture.cjs')(page,dir);
  const session = await page.context().newCDPSession(page);
  session.on('Page.screencastFrame', f => {
    fs.writeFileSync(path.join(dir,times.length+'.jpg'),Buffer.from(f.data,'base64'));
    times.push(Math.round(f.metadata.timestamp*1000));
    session.send('Page.screencastFrameAck',{sessionId:f.sessionId}).catch(()=>{});
  });
  await session.send('Page.startScreencast',{format:'jpeg',quality:98,everyNthFrame:1});
  await page.waitForTimeout(300);
  await page.evaluate(()=>{
    const samples=[];
    let frame;
    const tick=()=>{
      // Opal shrinks the idle canvas to a pixel while the tracer owns the sheet.
      const t=porcelain, base=t.board.under, live=base.nextElementSibling;
      samples.push({time:performance.now(),mode:t.mode,spp:t.spp,motion:t.motionSpp,lamps:t.lamps,
        gain:Object.fromEntries(t.active.map(k=>[k.id,k.gain])),
        beat:window.steps?.at(-1)?.[0], take:window.score?.length,
        visible:base.width===1 && live?.matches('.pc-porcelain') &&
          live.checkVisibility({visibilityProperty:true,opacityProperty:true})});
      frame=requestAnimationFrame(tick);
    };
    tick();
    window.stopPassage=()=>{cancelAnimationFrame(frame); return samples};
  });
  return async () => {
    const samples=await page.evaluate(()=>stopPassage());
    await session.send('Page.stopScreencast');
    await session.detach();
    assert.ok(times.length>1);
    if(sound)await sound(times);
    const file=i=>"file '"+i+".jpg'\noption framerate 1000\n";
    fs.writeFileSync(path.join(dir,'capture.txt'),times.map((t,i)=>
      file(i)+'duration '+((times[i+1]??t+120)-t)/1000+'\n').join('')+file(times.length-1));
    fs.writeFileSync(path.join(dir,'samples.json'),JSON.stringify(samples,null,2)+'\n');
    console.log(dir,times.length,'frames',times.at(-1)-times[0],'ms',samples.length,'samples');
    assert.ok(samples.every(s=>s.visible && s.mode==='path-traced' && s.spp===256),'lost settled board');
    // Check every observed frame across the change. The six projector
    // slots can crossfade the two thirds, but the five ties keep priority.
    const start=samples.findIndex(s=>s.take===7 && s.lamps.length===6);
    const end=samples.findIndex(s=>s.take===7 && s.beat===4);
    assert.ok(start>=0 && end>start && samples.slice(start,end).some(s=>s.lamps.includes('3:1')));
    const change=samples.findIndex(s=>s.take===7 && s.beat===2);
    assert.ok(change>start && change<end);
    for(const id of ['0:1','1:3','2:3','4:1','5:1']){
      for(let i=start;i<end;i++){
        assert.ok(samples[i].lamps.includes(id),id+' lost its projected light');
        if(i>=change)assert.ok(samples[i].gain[id]<=samples[i-1].gain[id]+1e-5,id+' flashed on the tie');
      }
    }
    console.log('Continuous held lamps',end-start,'frames');
  };
}

async function capture(page, name, stops = []) {
  const state = await page.waitForFunction(ids => {
    const t = window.porcelain;
    if (t?.traceError) throw Error(t.traceError);
    if (!t?.board?.under?.isConnected || t.mode !== 'path-traced') return;
    if (!ids.length && (t.active.length || t.spp !== 256 || t.board.inkMotion)) return;
    const lamps = [...t.lamps].sort();
    if (ids.length && (!t.motionSpp || lamps.join() !== ids.join())) return;
    if (ids.length && performance.now()-Math.max(...ids.map(id=>t.board.t0.get(id))) < 230) return;
    return {mode:t.mode, spp:t.spp, motion:t.motionSpp, lamps,
      starts:Object.fromEntries(ids.map(id => [id, t.board.t0.get(id)]))};
  }, stops, {timeout:stops.length ? 4500 : 120000}).catch(async error=>{
    console.error(name, await page.evaluate(()=>{
      const t=window.porcelain;
      return {mode:t?.mode,spp:t?.spp,lamps:t?.lamps,active:t?.active,steps:window.steps};
    }));
    throw error;
  });
  const sample = await state.jsonValue();
  console.log(name, sample);
  if (out) {
    fs.mkdirSync(out,{recursive:true});
    await page.screenshot({path:path.join(out, name+'.png')});
    fs.writeFileSync(path.join(out, name+'.json'), JSON.stringify(sample,null,2)+'\n');
  }
  return sample;
}

async function check(browser, url, phone) {
  const width = phone ? 360 : wide ? 3440 : 1366;
  const viewport={width,height:phone ? 720 : wide ? 1440 : 768};
  const page = await browser.newPage({viewport,screen:viewport,
    hasTouch:phone, isMobile:phone, serviceWorkers:'block', reducedMotion:phone ? 'reduce' : 'no-preference'});
  page.setDefaultTimeout(12000);
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.addInitScript(dark => {
    localStorage.setItem('interval.tour.v1', 'done');
    localStorage.setItem('interval.prefs.v1', JSON.stringify({theme:dark ? 'dark' : 'light',labels:'notes',sound:true}));
  }, phone || process.argv.includes('--night'));
  if (trace) await page.addInitScript(()=>localStorage.setItem('interval.quality.visual','high'));
  if (process.argv.includes('--sources')) {
    const read = p => fs.readFileSync(path.join(root, 'dev/src/lenses', p), 'utf8');
    const body = ['_bundle-head.js', ...read('ORDER.txt').trim().split(/\r?\n/)].map(read).join('\n');
    await page.route(/\/lenses\.js(?:\?|$)/, r => r.fulfill({contentType:'application/javascript', body}));
  }
  const button = k => page.locator('[data-k="' + k + '"]:visible').first();
  const board = page.locator('.iv-ln .udf-board:visible').first();
  await page.goto(url + 'index.html#/fretboard/common?key=F&scale=major');
  await button('lc-to:minor').waitFor();
  assert.equal(await button('lc-to:minor').textContent(), 'Fm');
  assert.equal(await button('lc-to:5').getAttribute('aria-checked'), 'true');
  await button('lc-to:minor').click();
  await button('ln-hear-tie').waitFor();
  await page.waitForTimeout(550);
  const notes = await board.evaluate(b => b.__udf.scene.notes);
  const held = ['0:1','1:3','2:3','4:1','5:1'];
  const major = [...held,'3:2'].sort(), minor = [...held,'3:1'].sort();
  assert.deepEqual(notes.filter(n => n.ring === 'held').map(n => n.id).sort(), held);
  assert.deepEqual(notes.map(n=>n.midi), [41,48,53,57,60,65,56]);
  assert.equal(notes.at(-1).label, 'A♭');
  assert.ok(notes.at(-1).title.includes('A♭3'));
  assert.equal(await page.evaluate(()=>document.activeElement.dataset.k), 'ln-hear-tie');
  assert.equal(await board.locator('canvas.fo-cards').count(), phone ? 0 : 1);
  const neck = await board.boundingBox(), play = await button('ln-hear-strum').boundingBox();
  assert(neck.y >= 0 && neck.y+neck.height <= play.y && play.y+play.height <= page.viewportSize().height,
    'Both playback choices and the neck should fit in one view');
  // The app uses 2× CSS zoom on the 3440 desktop. Compare like units.
  assert.equal(await page.evaluate(()=>Math.round(document.body.scrollWidth*IntervalScale.z())), width);
  assert(await board.evaluate(b=>{
    const {geometry:g,scroller:s,scene} = b.__udf;
    return scene.notes.every(n=>{
      const x = g.center(n.f)-s.scrollLeft;
      return Math.min(x,s.clientWidth-x)>=g.r;
    });
  }), 'All seven stops fit');
  await board.evaluate(b=>{
    const audio=interval.audio, play=audio.playScore;
    addEventListener('ivl-notes', ({detail:d})=>{if(d.src==='score') window.attacks.push(...d.midis)});
    audio.playScore = (events, opts) => {
      window.attacks=[];
      window.steps=[];
      window.score=events.filter(e=>e.pos);
      window.finished=false;
      window.bpm=opts.tempo;
      return play.call(audio, events, {...opts, onStep(e){
        opts.onStep(e);
        steps.push([e.at,b.__udf.scene.notes.filter(n=>n.sounding).map(n=>n.id).sort()]);
      }, onDone(){ opts.onDone(); window.finished=true; }});
    };
  });
  if (trace) await capture(page,'before');
  const finishRecording = trace && out && await record(page);
  for (const mode of ['tie','strum']) {
    await button('ln-hear-'+mode).click();
    if (trace && mode === 'tie') {
      const a = await capture(page,'major',major);
      const b = await capture(page,'minor',minor);
      for (const id of held) {
        assert.ok(Number.isFinite(a.starts[id]));
        assert.equal(b.starts[id],a.starts[id],id+' restarted during the tie');
      }
      assert.ok(b.starts['3:1'] > a.starts['3:2']);
    }
    await page.waitForFunction(()=>window.finished);
    if (trace && mode === 'tie') await capture(page,'after');
    const {steps,score,attacks,bpm}=await page.evaluate(()=>({steps,score,attacks,bpm}));
    const tie=mode==='tie';
    const expected=[41,48,53,57,60,65,...(tie?[56]:[41,48,53,56,60,65])];
    assert.deepEqual(attacks,expected);
    assert.deepEqual(score.map(n=>n.midi),expected);
    assert.deepEqual(score.map(n=>n.str),[0,1,2,3,4,5,...(tie?[3]:[0,1,2,3,4,5])]);
    assert.equal(bpm,await page.evaluate(()=>Math.max(60, interval.context.get().tempo-6)));
    score.forEach((e,i)=>assert.ok(Math.abs(e.at+e.len-(i>=6 ? 4 : tie ? (i===3?2:4):1.8)) < 1e-6));
    assert.deepEqual(steps[5][1],major);
    if (tie) {
      assert.deepEqual(steps[6],[2,minor]);
      assert.deepEqual(steps.map(x=>x[0]).slice(6), [2,4]);
    } else assert.deepEqual(steps[6],[1.8,[]]);
    assert.deepEqual(steps.at(-2)[1],minor);
    assert.deepEqual(steps.at(-1),[4,[]]);
  }
  if (finishRecording) {
    await capture(page,'released');
    await finishRecording();
  }
  await button('ln-hear-tie').click();
  await page.waitForFunction(()=>window.steps?.length===6);
  await button('lc-to:5').click();
  await button('ln-hear-change').waitFor();
  assert(await page.evaluate(()=>finished&&!interval.audio.isPlaying()));
  await page.waitForTimeout(1600);
  assert.deepEqual(await page.evaluate(()=>attacks),[41,48,53,57,60,65]);
  assert.equal(await board.locator('.is-sounding').count(),0);
  await page.goto(url+'index.html#/fretboard/common?key=F&scale=minor');
  await button('lc-to:5').waitFor();
  assert.equal(await button('lc-to:minor').count(),0);
  // This pitch is E flat in C minor even when a C major neck would spell it D sharp.
  await page.goto(url+'index.html#/fretboard/common?key=C&scale=major');
  await button('lc-to:minor').click();
  await button('ln-hear-tie').waitFor();
  const scroller=board.locator('.udf-scroller');
  for (const key of ['Home','ArrowDown','ArrowDown','ArrowDown','ArrowDown','ArrowDown',
    'ArrowUp','ArrowUp','ArrowUp',...Array(8).fill('ArrowRight')]) await scroller.press(key);
  await board.locator('.udf-sr').filter({hasText:'E♭4'}).waitFor({state:'attached'});
  await scroller.press('Enter');
  await board.locator('.udf-sr').filter({hasText:'E♭4, selected'}).waitFor({state:'attached'});
  assert.deepEqual(errors,[]);
  await page.close();
  console.log(width+' px, F → Fm held and strummed, release, change cancellation and key guard passed');
}

(async()=>{
  const server=await serve(process.env.INK_DIR || root);
  try {
    for (const phone of trace ? [false] : [true,false]) {
      const browser=await chromium.launch({channel:'chrome',args:['--mute-audio',phone?'--disable-webgl':'--enable-unsafe-swiftshader']});
      try {await check(browser,server.url,phone)} finally {await browser.close()}
    }
  } finally {server.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
