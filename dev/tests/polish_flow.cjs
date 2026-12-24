// Check the generated app in disposable Chrome profiles with no audio device access.
'use strict';
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const { spawn } = require('node:child_process');
const { once } = require('node:events');
const path = require('node:path');
let server, browser, base;
before(async () => {
  server = spawn(process.execPath, ['dev/tools/serve.mjs', '0'],
    {cwd:path.resolve(__dirname,'../..'),windowsHide:true});
  base = (await once(server.stdout,'data'))[0].toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0];
  browser = await chromium.launch({channel:'chrome',args:['--mute-audio','--disable-webgl']});
});
after(async () => { await browser?.close(); server?.kill(); });

async function open(t, route, storage={}) {
  const p = await browser.newPage({viewport:{width:412,height:749},hasTouch:true,isMobile:true,
    reducedMotion:'reduce', permissions:[],serviceWorkers:'block'});
  const errors = [];
  p.on('pageerror',e=>errors.push(e.message));
  t.after(async () => { await p.context().close(); assert.deepEqual(errors,[]); });
  p.setDefaultTimeout(9000);
  await p.route('**/*', r => r.request().url().startsWith(base) ? r.continue() : r.abort());
  await p.addInitScript(storage => {
    localStorage.setItem('interval.tour.v1','done');
    for (const [key,val] of Object.entries(storage)) localStorage.setItem(key,JSON.stringify(val));
  },storage);
  await p.goto(base+'#/'+route,{waitUntil:'domcontentloaded'});
  await p.waitForFunction(()=>window.interval?.api);
  await p.evaluate(()=>document.fonts.ready);
  return {p,key:k=>p.locator('[data-k="'+k+'"]:visible').first()};
}
const shot = async (p,name) => {
  if (process.env.IV_SHOTS) await p.screenshot({path:path.join(process.env.IV_SHOTS,name+'.png')});
};
async function reachable(button, min=1) {
  await button.waitFor();
  const hit = await button.evaluate(b=>{
    const {x,y,width,height}=b.getBoundingClientRect();
    return {width,height,center:b.contains(document.elementFromPoint(x+width/2,y+height/2))};
  });
  assert.ok(hit.center && hit.width>=min && hit.height>=min,JSON.stringify(hit));
}

test('Jam gives Stop space and keeps chord choices clear during and after a change',async t=>{
  const {p,key}=await open(t,'jam');
  await key('jam-play').tap();
  await p.waitForFunction(()=>window.IntervalBand?.playing);
  for(const [width,height] of [[412,749],[360,640],[320,600],[808,325],[1366,768]]){
    await p.setViewportSize({width,height});
    await p.waitForTimeout(400);
    await shot(p,'stop-'+width);
    await reachable(key('jam-play'),52);
    assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1),false);
  }
  await p.setViewportSize({width:412,height:749});
  await key('jam-play').tap();
  await p.waitForFunction(()=>!window.IntervalBand.playing);
  await key('jam-mode:write').tap();
  await key('jam-bar-3').tap();
  await key('ivs-qual-min').tap();
  await p.waitForFunction(()=>document.querySelector('.ivj-dock .ivj-cue')?.textContent.includes('F → Fm'));
  await shot(p,'edit');
  for(const choice of await p.locator('.ivs-chords .ivs-pal:visible').all()){
    // The phone palette scrolls horizontally. Check its entire row.
    await choice.scrollIntoViewIfNeeded();
    await reachable(choice);
  }
  await key('jam-undo').tap();
  assert.doesNotMatch(await p.locator('body').innerText(),/F → Fm/);
  assert.equal(await p.evaluate(()=>IVJam.snapshot().song.sections[0].chords[3][0].q),'maj');
  await reachable(key('ivs-pal-0'));
  await key('jam-tray:drums').tap();
  const customize=p.getByText('Edit beat',{exact:true}).filter({visible:true}).first();
  await reachable(customize);
  await customize.tap();
});

test('A saved guide on Home precedes shortcuts and still opens from its pin',async t=>{
  const pin={id:'guide',place:'library',href:'#/library/B04',title:'Change chords on the beat'};
  const {p,key}=await open(t,'stand',{'interval.stand.v1':{pins:[pin],checkpoint:{...pin,href:'#/library/B03',title:'Em and Am'}}});
  const button=p.locator('.iv-sth [data-pin=guide]').first();
  await button.waitFor();
  await shot(p,'home');
  await reachable(button);
  assert.ok((await button.boundingBox()).y<(await key('stand-guide').boundingBox()).y);
  await reachable(key('stand-practice'));
  await button.tap();
  await p.waitForURL(/library\/B04/);
});

test('By ear shows the fixed pitch next to a separately calibrated listener',async t=>{
  const {p,key}=await open(t,'practice');
  await key('tuner').tap();
  await p.getByText('Options',{exact:true}).filter({visible:true}).first().tap();
  await key('tuner-a4-next').tap();
  await p.waitForFunction(()=>document.querySelector('.ivtn-over')?.textContent.includes('441 Hz'));
  await p.getByText('By ear',{exact:true}).filter({visible:true}).first().tap();
  await p.waitForFunction(()=>document.querySelector('.ivtn-over')?.textContent.includes('440 Hz'));
  assert.match(await p.locator('.ivtn-cap:visible').innerText(),/82\.4 Hz/);
  await shot(p,'ear');
});

test('Pulse preserves the metre and plays the beats it names', async t=>{
  const {p,key}=await open(t,'practice');
  await key('tool-pulse').tap();
  await key('pulse-metre:6/8').tap();
  const preset=key('pulse-backbeat');
  assert.equal(await preset.innerText(),'Beat 2 only');
  await preset.tap();
  assert.match(await p.locator('.ivp-bbnote').innerText(),/Two beats per bar, three eighth notes per beat/);
  await shot(p,'six-eight');
  const plan=async()=>p.evaluate(()=>{
    const r=IntervalRhythm.pulse;
    return [r.meter,r.thin.kind,document.querySelectorAll('.ivp-beat').length];
  });
  assert.deepEqual(await plan(),['6/8','two-four',2]);
  await p.evaluate(()=>{
    window.kept=[];
    const orig=IntervalGroove.metronomePlan;
    IntervalGroove.metronomePlan=function(d,o){
      const v=orig(d,o);
      if(!v.counting)kept.push(v.events.map(e=>Math.round(e.t/v.secPerBeat)+1));
      return v;
    };
  });
  await key('pulse-go').tap();
  await p.waitForFunction(()=>kept.length);
  await key('pulse-go').tap();
  assert.deepEqual(await p.evaluate(()=>kept[0]),[2]);
  await key('pulse-metre:4/4').tap();
  assert.match(await preset.innerText(),/2 & 4/);
  assert.deepEqual(await plan(),['4/4','two-four',4]);
  await key('pulse-metre:7/8').tap();
  await key('pulse-groups:3+2+2').tap();
  assert.match(await p.locator('.ivp-bbnote').innerText(),/2, 3, 5, 7/);
});
