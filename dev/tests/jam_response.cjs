// Exercise the generated app with a fresh profile, real keyboard cues and the band clock.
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

const snapshot = p=>p.evaluate(()=>JSON.stringify([IntervalBand.songs,IntervalBand.songId,
  IntervalBand.prefs.players,interval.api.context.get()]));
const at = (p,mode)=>p.waitForFunction(mode=>{
  const m=IntervalBand.position()?.mark?.response;
  return m && !m.reason && m.mode===mode;
},mode,{timeout:45000});
test('phone • live changes wait for the band clock and Original restores the chart',async t=>{
  const p=await open(t,390,844);
  await p.goto(base+'#/jam');
  const click = k=>p.click(key(k));
  await p.waitForSelector(key('jam-response'));
  const before=await snapshot(p);
  assert.equal(await p.evaluate(()=>!!window.IVBandResponse),false);
  const rect=await p.locator(key('jam-response')).boundingBox();
  assert.ok(rect.height>=44 && rect.y+rect.height<=844);
  await click('jam-response');
  // one card is the whole answer: it brings its own space and variation, and Reset brings them back
  await click('response-preset-twos');
  assert.equal(await p.locator('dialog.iv-response').getByText(/\[object/).count(),0);
  await click('response-space-0');
  await click('response-preset-reply');
  await click('response-variation-0');
  await click('response-reset');
  assert.equal(await p.getAttribute(key('response-variation-2'),'aria-pressed'),'true');
  await click('response-preset-twos');
  assert.equal(await p.getAttribute(key('response-space-2'),'aria-pressed'),'true');
  await click('response-done');
  assert.equal(await p.evaluate(()=>!!IntervalBand.playing),false);
  await click('jam-play');
  await at(p,'trade');
  await p.waitForFunction(()=>IntervalBand.position()?.mark?.response.turn==='Keys');
  assert.equal(await p.evaluate(()=>{
    const b=IntervalBand, director=b.transport.song.direct;
    if (!director) return b.momentNow();
    const old=director.at;
    try { director.at=()=>'drums'; return b.momentNow(); }
    finally { director.at=old; }
  }),null,'no automatic cue over a written exchange');
  await click('jam-response');
  await click('response-preset-reply');
  assert.match(await p.innerText('.iv-response [role=status]'),/Queued/);
  await click('response-done');
  assert.equal(await p.evaluate(()=>IntervalBand.position()?.mark?.response.mode),'trade');
  await at(p,'responsive');
  await click('jam-response');
  await click('response-preset-fours');
  await click('response-done');
  await at(p,'trade');
  assert.equal(await p.evaluate(()=>IntervalBand.position().mark.response.pass),0);
  assert.equal(await p.evaluate(()=>IntervalBand.position().mark.response.turn),'Keys');
  await click('jam-play');
  await click('jam-response');
  await click('response-original');
  await p.keyboard.press('Escape');
  await p.waitForSelector('dialog.iv-response',{state:'detached'});
  // Escape removes the dialog before trackClose finishes history.back().
  // Wait for the Jam entry so the pending navigation cannot abort reload.
  await p.waitForFunction(()=>!history.state?.ivSheet);
  assert.equal(await snapshot(p),before);
  assert.equal(await p.evaluate(()=>!!IntervalBand.playing),false);
  await p.reload({waitUntil:'domcontentloaded'});
  await click('jam-response');
  // The sheet now previews Short replies, leaving the original Jam intact.
  assert.equal(await p.getAttribute(key('response-duet'),'aria-pressed'),'true');
  assert.equal(await p.getAttribute(key('response-preset-reply'),'aria-pressed'),'true');
  assert.equal(await snapshot(p),before);
  await click('response-preset-twos');
  assert.equal(await p.getAttribute(key('response-space-2'),'aria-pressed'),'true');
});
test('Practice • guide, four bars each and Stop use the same preview clock',async t=>{
  const p=await open(t,390,844,'dark');
  await p.goto(base+'#/library/practice?step=repeat');
  const click=k=>p.click(key(k));
  await click('study-jam');
  await p.waitForSelector('.is-band');
  const before=await snapshot(p);
  await click('jam-response');
  assert.equal(await p.getAttribute(key('response-guide-on'),'aria-pressed'),'true');
  await click('response-guide-off');
  await click('response-preset-fours');
  await click('response-done');
  await click('jam-play');
  await at(p,'trade');
  await p.waitForFunction(()=>document.querySelector('[data-k="jam-response"]').textContent==='Player next',null,{timeout:45000});
  await p.waitForFunction(()=>document.querySelectorAll('.is-track [data-answer]').length===4);
  assert.equal(await p.evaluate(()=>IntervalBand.position().mark.response.turn),'Player');
  await click('jam-play');
  assert.equal(await p.evaluate(()=>!!IntervalBand.previewing),false);
  assert.equal(await snapshot(p),before);
});
test('desk • the lazy response panel closes on navigation, with no playback',async t=>{
  const p=await open(t,1366,768,'dark');
  await p.goto(base+'#/jam');
  await p.click(key('jam-response'));
  await p.click(key('response-preset-twos'));
  assert.ok(await p.locator('dialog.iv-response').evaluate(el=>el.scrollWidth<=el.clientWidth));
  await p.evaluate(()=>location.hash='/library');
  await p.waitForSelector('dialog.iv-response',{state:'detached'});
  assert.equal(await p.evaluate(()=>!!IntervalBand.playing),false);
});

test('phone • Play keeps all jumps and gives the sounding change two large grips',async t=>{
  const p=await open(t,390,844);
  await p.goto(base+'#/jam');
  const pair=p.locator('.ivj-pair');
  await pair.waitFor();
  const chart=()=>pair.locator('figure').evaluateAll(figs=>figs.map(f=>f.dataset.sym));
  assert.deepEqual(await chart(),['C','G']);
  assert.equal(await p.locator('.ivj-index button').count(),4);
  await pair.locator('button').last().click();
  assert.deepEqual(await chart(),['G','Am']);
  await p.click(key('jam-bar-3'));
  assert.deepEqual(await chart(),['F','C']);
  await p.click(key('jam-repeat'));
  assert.equal(await pair.locator('small').last().innerText(),'Hold');
  assert.deepEqual(await chart(),['F']);
  await p.evaluate(()=>document.querySelector('.iv-jam').__jam.setRepeat('off'));
  assert.equal(await pair.locator('small').last().innerText(),'End');
  assert.deepEqual(await chart(),['F']);
  await p.evaluate(()=>document.querySelector('.iv-jam').__jam.setRepeat('section'));
  await p.setViewportSize({width:320,height:600});
  await p.waitForFunction(()=>{
    const bottom=document.querySelector('.iv-main').getBoundingClientRect().bottom;
    const frets=[...document.querySelectorAll('.iv-jam-neck .udf-fretnum')];
    return frets.length && frets.every(e=>e.getBoundingClientRect().bottom<=bottom+1);
  });
  await p.click(key('jam-mode:write'));
  assert.equal(await pair.count(),0);
  await p.click(key('jam-mode:play'));
  assert.deepEqual(await chart(),['F','C']);
});
