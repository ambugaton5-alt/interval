// Exercise the generated app with a fresh profile, real menus and exported files.
const {test,before,after} = require('node:test');
const {once} = require('node:events');
const {spawn} = require('node:child_process');
const path = require('node:path');
const assert = require('node:assert/strict');
const {chromium} = require('playwright');

let server, base, browser;
before(async () => {
  server = spawn(process.execPath,['dev/tools/serve.mjs','0'],{cwd:path.resolve(__dirname,'../..'),windowsHide:true});
  base = (await once(server.stdout,'data'))[0].toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0];
  browser = await chromium.launch({channel:'chrome',args:['--mute-audio','--disable-webgl']});
});
after(async () => {await browser?.close();server?.kill()});
const key = k => '[data-k="'+k+'"]';
async function open(t, width, height, theme='light') {
  const p = await browser.newPage({serviceWorkers:'block',viewport:{width,height},hasTouch:width<600});
  const errors = [];
  p.on('pageerror',e=>errors.push(e.message));
  t.after(async()=>{await p.close();assert.deepEqual(errors,[])});
  await p.addInitScript(theme=>{
    localStorage.setItem('interval.tour.v1','done');
    localStorage.setItem('interval.prefs.v1',JSON.stringify({theme}));
  },theme);
  return p;
}

const {readFileSync}=require('node:fs');
async function keepTrade(p) {
  const click=name=>p.click(key(name));
  await p.goto(base+'#/library/practice?step=repeat');
  await click('study-band');
  await click('jam-response');
  await click('response-trade');
  await click('response-turn-4');
  await click('response-done');
  await click('jam-keep');
  await p.waitForSelector(key('jam-keep'),{state:'detached'});
  await p.waitForFunction(()=>IVJam.snapshot()?.response?.choice?.mode==='trade');
}
async function actions(p) {
  await p.click(key('ivs-song'));
  if (!await p.locator(key('ivs-midi')).isVisible()) await p.click(key('ivtb-track-actions'));
  await p.waitForSelector(key('ivs-export-song'));
}

test('kept Trade offers a complete exchange and exports its WAV and MIDI',async t=>{
  const p=await open(t,390,844);
  await keepTrade(p);
  await p.click(key('jam-bar-2'));
  assert.deepEqual(await p.locator('.ivj-pair figure').evaluateAll(figs=>figs.map(f=>f.dataset.midis)),
    [',,53,57,60,65',',,53,56,60,65']);
  await p.click(key('jam-bar-0'));
  const saved=await p.evaluate(()=>IVJam.snapshot());
  await actions(p);
  const click=name=>p.click(key(name));
  const on=async name=>assert.equal(await p.getAttribute(key(name),'aria-pressed'),'true',name);
  await on('ivs-export-loop');
  await on('ivs-export-2');
  await click('ivs-export-1');
  assert.match(await p.innerText(key('ivs-export-info')),/No player turn/);
  await click('ivs-export-8');
  assert.match(await p.innerText(key('ivs-export-info')),/32 bars/);
  await click('ivs-export-song');
  assert.match(await p.innerText(key('ivs-export-info')),/With ending/);
  assert.equal(await p.isVisible(key('ivs-export-1')),false);
  await click('ivs-export-loop');
  await click('ivs-export-2');
  assert.match(await p.innerText(key('ivs-export-info')),/8 bars/);
  const download = ext=>p.waitForEvent('download',{predicate:file=>file.suggestedFilename().endsWith(ext),timeout:90000});
  const [wave,mid]=await Promise.all([download('.wav'),download('.mid'),click('ivs-wav')]);
  assert.match(wave.suggestedFilename(),/section-1-2x\.wav$/);
  const bytes=readFileSync(await wave.path());
  assert.equal(bytes.subarray(0,4).toString(),'RIFF');
  const rate=bytes.readUInt32LE(24);
  const duration=8*4*60/76;
  assert.ok(Math.abs((bytes.length-44)/(4*rate)-(duration+.5))<.01);
  // A player turn keeps a band underneath. Check both halves have signal.
  for (const part of [0,1]) {
    const at=Math.floor(part*duration*rate/2);
    assert.ok(bytes.subarray(44+4*at,44+4*(at+rate)).some(x=>x));
  }
  const sequence=readFileSync(await mid.path());
  assert.equal(sequence.subarray(0,4).toString(),'MThd');
  await actions(p);
  const [only]=await Promise.all([download('.mid'),click('ivs-midi')]);
  assert.deepEqual(readFileSync(await only.path()),sequence);
  assert.deepEqual(await p.evaluate(()=>IVJam.snapshot()),saved);
  assert.equal(await p.evaluate(()=>IntervalBand.playing),false);
});
test('a phone and a desk can choose every count in the same track menu',async t=>{
  const p=await open(t,1366,768,'dark');
  await p.goto(base+'#/jam');
  await actions(p);
  await p.click(key('ivs-export-loop'));
  for(const [width,height] of [[1366,768],[320,600],[808,325]]) {
    await p.setViewportSize({width,height});
    await p.waitForFunction(()=>document.querySelector('.ivtb-export')?.clientWidth>0);
    await p.click(key('ivs-export-4'));
    assert.ok(await p.locator('.ivtb-export').evaluate(el=>el.scrollWidth<=el.clientWidth+1));
    assert.equal(await p.getAttribute(key('ivs-export-4'),'aria-pressed'),'true');
  }
});

test('export summary follows muted keys and the saved tempo ramp',async t=>{
  const p=await open(t,390,844);
  await keepTrade(p);
  await p.evaluate(()=>{
    const jam=document.querySelector('.iv-jam').__jam, B=IntervalBand;
    B.setPlayer('keys',{on:false});
    jam.api.context.set({tempo:40});
    jam.editSong(s=>{
      s.sections[0].bars=7;
      s.practice={speed:true};
    });
  });
  await actions(p);
  await p.click(key('ivs-export-loop'));
  await p.click(key('ivs-export-8'));
  const summary=await p.innerText(key('ivs-export-info'));
  assert.match(summary,/Original arrangement/);
  assert.doesNotMatch(summary,/Trade/);
  assert.match(summary,/56 bars · 4:55/);
  assert.ok(await p.isEnabled(key('ivs-wav')));
});
