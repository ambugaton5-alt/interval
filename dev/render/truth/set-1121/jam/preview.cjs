const {chromium} = require('playwright');
const {build,serve} = require('./build.cjs');
const assert = require('node:assert/strict');
const fs = require('node:fs');

async function chart(p) {
  await p.waitForFunction(() => window.IVJam?.snapshot()?.song);
  await p.evaluate(() => {
    const j = document.querySelector('.iv-jam').__jam, B = IntervalBand;
    const song = structuredClone(j.song());
    song.sections[0].chords = ['I','IV','V','I'].map(r => [B.chordOf(r)]);
    song.sections[0].bars = 4;
    B.saveSong(B.songId, song);
    j.selectSection(0);
  });
}
function profile({phone,theme,tier}) {
  if (sessionStorage.getItem('jamPreview')) return;
  sessionStorage.setItem('jamPreview','1');
  localStorage.setItem('interval.tour.v1','done');
  localStorage.setItem('interval.prefs.v1',JSON.stringify({theme}));
  localStorage.setItem('interval.quality.visual', tier || (phone ? 'standard' : 'high'));
}
const phoneSize = {viewport:{width:412,height:749}, deviceScaleFactor:2, hasTouch:true, isMobile:true};
const route = (on=true) => 'index.html' + (on ? '?markers=porcelain' : '') + '#/jam';
async function preview() {
  const arg = name => process.argv.includes('--' + name);
  const phone = arg('phone'), test = arg('check'), enabled = !arg('off');
  const studio = !arg('transfer');
  const finish = arg('black') ? 'black' : arg('ivory') ? 'ivory' : 'mixed';
  const {dir} = build(arg('family') ? 'v3' : studio ? 'v2' : 'v1');
  let server, browser;
  try {
    server = await serve(dir);
    browser = await chromium.launch({channel:'chrome', headless:test, args:test ? ['--mute-audio','--enable-unsafe-swiftshader'] : []});
    const p = await browser.newPage({serviceWorkers:'block', ...(phone ? phoneSize : {viewport:test ? {width:1366,height:768} : null})});
    const errors = [];
    p.on('pageerror',e=>errors.push(e.message));
    await p.addInitScript(profile,{phone,theme:arg('night') ? 'dark' : 'light'});
    await p.addInitScript(studio => window.addEventListener('keydown', e => {
      if (studio && e.altKey && e.code === 'KeyB' && !e.repeat) {
        e.preventDefault();
        const url = new URL(location.href);
        const last = url.searchParams.get('finish');
        url.searchParams.set('markers','porcelain');
        if (last === 'ivory') url.searchParams.delete('finish');
        else url.searchParams.set('finish',last === 'black' ? 'ivory' : 'black');
        location.replace(url.href);
      }
      if (e.altKey && e.code === 'KeyM' && !e.repeat) {
        e.preventDefault();
        const url = new URL(location.href);
        if (url.searchParams.has('markers')) url.searchParams.delete('markers');
        else url.searchParams.set('markers','porcelain');
        location.replace(url.href);
      }
    }), studio);
    const address = new URL(route(enabled),server.url);
    if (studio && finish !== 'mixed') address.searchParams.set('finish',finish);
    await p.goto(address.href);
    await chart(p);
    if (arg('write')) await p.click('[data-k="jam-mode:write"]');
    if (test) {
      const check = async on => {
        await p.waitForSelector('.iv-jam-neck .fo-cards');
        await p.waitForFunction(on => document.querySelector('.iv-jam-neck').hasAttribute('data-porcelain') === on, on);
        assert.deepEqual(errors,[]);
      };
      await check(enabled);
      await p.click('[data-k="jam-mode:write"]');
      await check(enabled);
      const selected = await p.evaluate(() => [IntervalQuality.pref('visual'),IntervalQuality.pref('audio'),IntervalBand.songId]);
      await Promise.all([p.waitForURL(url=>url.searchParams.has('markers')!==enabled),p.keyboard.press('Alt+m')]);
      await check(!enabled);
      if (studio) {
        let current = finish;
        for (let i = 0; i < 3; i++) {
          current = {mixed:'black',black:'ivory',ivory:'mixed'}[current];
          await Promise.all([p.waitForURL(url=>(url.searchParams.get('finish')||'mixed')===current),p.keyboard.press('Alt+b')]);
          await p.waitForSelector('.iv-jam-neck[data-porcelain="'+current+'"] .fo-cards');
        }
        assert.deepEqual(errors,[]);
      }
      assert.deepEqual(await p.evaluate(() => [IntervalQuality.pref('visual'),IntervalQuality.pref('audio'),IntervalBand.songId]),selected);
      console.log('Jam Play, Write and renderer switch passed',phone ? '412 × 749' : '1366 × 768');
    } else {
      console.log('Jam trial in a disposable profile. Alt+M reloads with the other renderer.');
      if(studio)console.log('Alt+B cycles mixed, all black and ivory.');
      await p.waitForEvent('close',{timeout:0});
    }
  } finally {
    await browser?.close();
    server?.close();
    fs.rmSync(dir,{recursive:true,force:true,maxRetries:3});
  }
}
module.exports = {chart,profile,phoneSize,route};
if (require.main === module) preview().catch(e=>{ console.error(e); process.exitCode=1; });
