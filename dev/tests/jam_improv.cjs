// Exercise the generated app with a fresh profile, real keyboard cues and the band clock.
const {test,before,after} = require('node:test');
const {once} = require('node:events');
const {spawn} = require('node:child_process');
const path = require('node:path');
const assert = require('node:assert/strict');
const {chromium} = require('playwright');

let server, base, browser;
before(async () => {
  server = spawn(process.execPath,['dev/tools/serve.mjs','0'],{cwd:process.env.IV_CANDIDATE||path.resolve(__dirname,'../..'),windowsHide:true});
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
  p.setDefaultTimeout(11000);
  await p.goto(base+'#/jam',{waitUntil:'domcontentloaded'});
  await p.waitForSelector(key('jam-response'));
  return p;
}



async function shot(p,name){
  if (!process.env.IV_IMPROV_SHOTS) return;
  await p.evaluate(()=>document.fonts.ready);
  await p.screenshot({path:path.resolve(process.env.IV_IMPROV_SHOTS,name+'.png')});
}
test('the improvisation sheet fits on phones, landscape and desktop, restores focus and leaves the original intact',async t=>{
  for(const [w,h,theme] of [[390,844,'light'],[320,568,'dark'],[844,390,'light'],[1366,800,'dark']]){
    const p=await open(t,w,h,theme);
    const tap=k=>p.click(key('response-'+k));
    await p.click(key('jam-response'));
    const sheet=p.locator('dialog.iv-response');
    await sheet.waitFor();
    await shot(p,'open-'+w);
    for(const preset of ['space','reply','fours','twos']) {
      await tap('preset-'+preset);
      assert.equal(await p.getAttribute(key('response-preset-'+preset),'aria-pressed'),'true');
      const sizes=await sheet.evaluate(d=>({
        spill:d.scrollWidth-d.clientWidth,
        small:[...d.querySelectorAll('button, select')].filter(b=>b.offsetHeight<44).map(b=>b.dataset.k),
        wraps:[...d.querySelectorAll('button')].filter(b=>b.scrollWidth>b.clientWidth+1).map(b=>b.dataset.k)
      }));
      assert.deepEqual(sizes,{spill:0,small:[],wraps:[]});
    }
    assert.equal(await sheet.locator('.ir-chart i').count(),4);
    await tap('turn-4');
    assert.equal(await sheet.locator('.ir-chart i').count(),8);
    await tap('voice-moonlight');
    await shot(p,'trade-'+w);
    await tap('original');
    await tap('voice-band');
    await p.keyboard.press('Escape');
    await sheet.waitFor({state:'detached'});
    await p.waitForFunction(()=>document.activeElement.dataset.k==='jam-response');
    assert.equal(await p.evaluate(()=>!!IntervalBand.playing),false);
    assert.equal(await p.evaluate(()=>IVJam.snapshot().response??null),null);
  }
});
test('new pianos are an explicit performance choice. Play, live cues, Stop, export and recall agree',async t=>{
  const p=await open(t,390,844);
  const tap=k=>p.click(key('response-'+k));
  const band=()=>p.evaluate(()=>JSON.stringify([IntervalBand.songs,IntervalBand.prefs.players]));
  const before=await band();
  const files=[];
  p.on('request',r=>{if(/inst\/(moonlight|meta)[.-]/.test(r.url())) files.push(r.url())});
  const voices=()=>files;
  assert.deepEqual(await voices(),[]);
  await p.click(key('jam-response'));
  await tap('preset-twos');
  await tap('voice-moonlight');
  assert.deepEqual(await voices(),[]);
  await tap('play');
  await p.waitForFunction(()=>IntervalBand.position()?.mark?.response?.turn==='Keys',null,{timeout:45000});
  assert.equal(await p.evaluate(()=>IntervalBand.current().song.band.keys.voice),'moonlight');
  assert.equal(await p.evaluate(()=>IntervalBand.instState.moonlight),'ready');
  assert.ok(files.some(n=>n.includes('moonlight-0.mp3')),files.join(' '));
  assert.ok(!files.some(n=>n.includes('/meta')));
  await p.click(key('jam-response'));
  await p.waitForSelector('.ir-chart i[data-now]');
  assert.equal(await p.isDisabled(key('response-voice-meta')),true);
  await shot(p,'playing-390');
  await tap('play');
  await p.waitForFunction(()=>!IntervalBand.playing);
  assert.equal(await band(),before);
  await p.click(key('jam-response'));
  await tap('voice-meta');
  await tap('preset-reply');
  await tap('done');
  const result=await p.evaluate(()=>{
    const snap=IVJam.snapshot(), B=IntervalBand;
    const song=B.buildSong(snap.song,{responseState:snap.response});
    const jam=document.querySelector('.iv-jam').__jam;
    jam.restoreResponse(null);
    jam.restoreResponse(snap.response);
    return [song.band.keys.voice, jam.responseState().voice, jam.responseState().choice.variation,
      jam.responseRecord({...snap.response,voice:'bad-id'}).voice??null];
  });
  assert.deepEqual(result,['meta','meta',2,null]);
  assert.equal(await band(),before);
});

test('Write holds the edited bar until Auto-advance is enabled',async t=>{
  const p=await open(t,412,749);
  await p.locator(key("jam-mode:write")).click();
  await p.locator(key("jam-bar-1")).click();
  const title=p.locator('.ivs-palette h3');
  const step=p.locator(key("ivs-auto-advance"));
  assert.equal(await step.isChecked(),false);
  await p.locator(key('ivs-pal-0')).click();
  assert.match(await title.innerText(),/Bar 2/i);
  await step.check();
  await p.locator(key('ivs-pal-1')).click();
  assert.match(await title.innerText(),/Bar 3/i);
  await p.reload();
  await p.locator(key("jam-mode:write")).click();
  assert.equal(await step.isChecked(),false);
});
test('Improvise link offers audio only and leaves listening off',async t=>{
  const p=await open(t,390,844);
  await p.goto(base+'#/jam?improvise=1');
  await p.locator(key('response-listen-mic')).waitFor();
  assert.equal(await p.locator(key('response-listen-midi')).count(),0);
  assert.equal(await p.evaluate(()=>!!window.IntervalListen?.getState().active),false);
});
