// Exercise the generated app with a fresh profile, real scores and real band clock.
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
const pathIn = '#/library/practice?step=transfer&ending=major';
const jam = '.iv-jam-rail .iv-jam-sym';

test('Clear Morning changes the sounding ending at a pass boundary, including before Keep', async t=>{
  const p=await open(t,390,844);
  const click=k=>p.click(key(k));
  const waitForPass=pass=>p.waitForFunction(i=>IntervalBand.position()?.mark?.response?.pass===i,pass,{timeout:30000});
  const heard=()=>p.evaluate(()=>IntervalBand.soundingMarks().map(m=>m.chord.q));
  const major=['maj','maj','min','maj'], minor=['maj','maj','min','min'];
  await p.goto(base+pathIn);
  await click('study-band');
  // A fresh profile creates the starter song asynchronously on entering Jam.
  await p.waitForFunction(()=>IntervalBand.songs[IntervalBand.songId]?.preset==='start');
  const original=await p.evaluate(()=>[IntervalBand.songId,JSON.stringify(IntervalBand.songs)]);
  await click('jam-play');
  await waitForPass(0);
  await click('jam-ending-min');
  assert.equal(await p.innerText('.ir-ending span'),'Next pass');
  assert.equal(await p.innerText('.is-band .is-track span:last-child'),'F');
  assert.deepEqual(await heard(),major);
  // The requested edit must not change a pickup or the held A mid-pass.
  await p.waitForFunction(()=>document.querySelector('.is-string [data-current="A"][data-next="A"] small')?.textContent==='Hold');
  await waitForPass(1);
  await p.waitForFunction(()=>document.querySelector('.is-band .is-track span:last-child').textContent==='Fm');
  assert.deepEqual(await heard(),minor);
  assert.equal(await p.innerText('.ir-ending span'),'A → A♭ → G');
  await p.waitForFunction(()=>document.querySelector('.is-string [data-next="A♭"]')?.dataset.fret==='1');
  await click('jam-play');
  assert.deepEqual(await p.evaluate(()=>[IntervalBand.songId,JSON.stringify(IntervalBand.songs)]),original);

  await click('jam-response');
  await click('response-trade');
  await click('response-turn-4');
  await click('response-done');
  await click('jam-keep');
  await p.waitForSelector(key('jam-keep'),{state:'detached'});
  assert.notEqual(await p.evaluate(()=>IntervalBand.songId),original[0]);
  await click('jam-play');
  await waitForPass(0);
  await click('jam-ending-maj');
  assert.equal(await p.innerText('.ir-ending span'),'Next pass');
  assert.deepEqual(await heard(),minor);
  assert.equal(await p.locator(jam).last().innerText(),'Fm');
  await p.evaluate(()=>document.querySelector('.iv-jam').__jam.api.context.set({tempo:96}));
  assert.deepEqual(await heard(),minor);
  const rings = '.iv-jam-neck .udf-n.r-next:not(.m-was)';
  await p.waitForFunction(sel=>document.querySelector(sel+'[data-id="3:1"]')?.dataset.label==='A♭',rings);
  assert.equal(await p.locator(rings).count(),1);
  await waitForPass(1);
  await p.waitForFunction(()=>document.querySelector('.iv-jam-rail li:last-child .iv-jam-sym').textContent==='F');
  assert.deepEqual(await heard(),major);
  assert.equal(await p.evaluate(()=>IntervalBand.position().mark.response.turn),'Player');
  await p.waitForFunction(sel=>document.querySelector(sel+'[data-id="3:2"]')?.getAttribute('aria-label')?.startsWith('Hold A'),rings);
  await click('jam-play');
  assert.equal(await p.locator(rings).count(),0);
  await p.reload();
  await p.waitForSelector(key('jam-ending-maj'));
  assert.equal(await p.getAttribute(key('jam-ending-maj'),'aria-pressed'),'true');
  assert.equal(await p.innerText(key('jam-response')),'Trade');
  assert.equal(await p.evaluate(()=>IntervalBand.playing),false);
});

test('Ending, transport and fret numbers stay in reach across rotations and resize', async t=>{
  const p=await open(t,1366,768,'dark');
  await p.goto(base+pathIn);
  await p.click(key('study-band'));
  await p.click(key('jam-keep'));
  await p.waitForSelector(key('jam-keep'),{state:'detached'});
  for(const [width,height] of [[1366,768],[1280,720],[1024,768],[390,844],[320,600],[808,325]]) {
    await p.setViewportSize({width,height});
    await p.waitForFunction(()=>{
      const dock=document.querySelector('.iv-dock.is-jam').getBoundingClientRect();
      const frets=[...document.querySelectorAll('.iv-jam-neck .udf-fretnum')];
      const keys=[...document.querySelectorAll('.ir-ending button,[data-k=jam-response],[data-k=jam-play]')];
      return keys.length===4 && keys.every(e=>{
        const r=e.getBoundingClientRect();
        return r.left>=0 && r.right<=innerWidth+1 && r.width>=43 && r.bottom<=innerHeight;
      }) && frets.length && frets.every(e=>e.getBoundingClientRect().bottom<=dock.top+1);
    },null,{timeout:4500}).catch(e=>assert.fail(width+'×'+height+' '+e.message));
  }
  await p.setViewportSize({width:1366,height:768});
  await p.click(key('jam-ending-min'));
  await p.click(key('jam-undo'));
  assert.equal(await p.getAttribute(key('jam-ending-maj'),'aria-pressed'),'true');
  await p.evaluate(()=>{
    const j=document.querySelector('.iv-jam').__jam;
    j.editSong(s=>{s.sections[0].chords[3]=s.sections[0].chords[1]});
  });
  assert.equal(await p.locator('.ir-ending').count(),0);
  assert.equal(await p.locator(jam).last().innerText(),'G');
});

test('Kept Ending stays usable when the playing transport redraws in landscape', async t=>{
  const p=await open(t,808,325);
  const click=k=>p.click(key(k));
  await p.goto(base+pathIn);
  await click('study-band');
  await click('jam-keep');
  await p.waitForSelector(key('jam-keep'),{state:'detached'});
  await click('jam-play');
  await p.waitForFunction(()=>IntervalBand.position()?.mark?.response?.pass===0);
  const repaint=()=>p.evaluate(()=>document.querySelector('.iv-jam').__jam.api.paintTransport());
  await repaint();
  assert.equal(await p.locator('.iv-dock .ir-ending').count(),1);
  await click('jam-ending-min');
  await repaint();
  assert.equal(await p.innerText('.ir-ending span'),'Next pass');
  assert.equal(await p.getAttribute(key('jam-ending-min'),'aria-pressed'),'true');
  assert.equal(await p.evaluate(()=>IntervalBand.soundingMarks().find(m=>m.bi===3).chord.q),'maj');
  await click('jam-play');
  assert.equal(await p.evaluate(()=>IntervalBand.playing),false);
  assert.equal(await p.locator('.ir-ending').count(),1);
});

test('MIDI and WAV leave the route back to this Practice visit in the header', async t=>{
  const p=await open(t,390,844);
  const click=k=>p.click(key(k));
  await p.goto(base+pathIn);
  await click('study-band');
  await click('jam-keep');
  await p.waitForSelector(key('jam-keep'),{state:'detached'});
  for (const ext of ['mid','wav']) {
    await click('ivs-song');
    if(!await p.locator(key('ivs-midi')).isVisible()) await click('ivtb-track-actions');
    const download=s=>p.waitForEvent('download',{predicate:f=>f.suggestedFilename().endsWith('.'+s),timeout:90000});
    await Promise.all([download('mid'),ext==='wav' && download('wav'),click(ext==='wav'?'ivs-wav':'ivs-midi')]);
    await p.waitForFunction(()=>!history.state?.ivSheet);
    assert.equal(await p.getAttribute(key('jam-origin'),'href'),pathIn);
  }
  await click('jam-origin');
  await p.waitForSelector(key('study-band'));
  assert.equal(new URL(p.url()).hash,pathIn);
});
