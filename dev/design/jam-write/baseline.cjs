// Run from checkout root with Playwright and Chrome. Only fresh, muted contexts.
const { chromium } = require('playwright');
const { spawn } = require('node:child_process');
const { once } = require('node:events');
const assert = require('node:assert/strict');
async function run() {
  const server = spawn(process.execPath, ['dev/tools/serve.mjs', '0'], { windowsHide: true });
  let browser;
  try {
    const base = (await once(server.stdout, 'data'))[0].toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0];
    browser = await chromium.launch({ channel: 'chrome', args: ['--mute-audio'] });
    console.log('Chrome', browser.version());
    const sizes = [[390,844],[320,568],[412,749],[808,325],[1100,768],[1366,768]];
    for (const [width,height] of sizes.filter(([w])=> !process.argv[2] || w===Number(process.argv[2]))) {
      const page = await browser.newPage({viewport:{width,height}, hasTouch:width<900, serviceWorkers:'block', permissions:[]});
      page.setDefaultTimeout(18000);
      await page.route('**/*', r => r.request().url().startsWith(base) ? r.continue() : r.abort());
      const errors = [];
      page.on('pageerror', e=>errors.push(e.message));
      const key = k => page.locator('[data-k="'+k+'"]:visible').first();
      await page.goto(base+'#/jam',{waitUntil:'domcontentloaded'});
      await key('jam-play').waitFor();
      await page.evaluate(()=>document.fonts.ready);
      await key('jam-mode:write').click();
      await key('ivs-pal-0').waitFor();
      await page.waitForTimeout(700);
      const data = await page.evaluate(()=>{
        const hit = e => {
          const {x,y,width:w,height:h}=e.getBoundingClientRect();
          return e.contains(document.elementFromPoint(x+w/2,y+h/2));
        };
        const group = selector => {
          const all = [...document.querySelectorAll(selector)].filter(e=>e.offsetWidth);
          return [all.filter(hit).length, all.length];
        };
        return {pads:group('.ivs-pal'), qualities:group('[data-k^="ivs-qual-"]'), undo:group('[data-k="jam-undo"]'), play:group('[data-k="jam-play"]')};
      });
      console.log(width, height, data);
      if(width===390){
        console.log('Synthetic bar starts in seconds at 120 bpm',await page.evaluate(()=>{
          const B=window.IntervalBand;
          const rows=[];
          for(const meter of ['4/4','3/4','5/4','6/8','7/8']){
            for(const count of [2,3,4]){
              const song=B.mods.songs.blankSong();
              song.tempo=120;
              song.meter=meter;
              song.sections=[B.mods.songs.section('A',['I','ii','V','vi'].slice(0,count).join(','),1,3)];
              const arr=B.mods.arranger.arrange(B.buildSong(song,{}));
              rows.push([meter,count,arr.marks.map(m=>+m.t.toFixed(3)).join(' '),+arr.length.toFixed(3)]);
            }
          }
          return rows;
        }));
        const state = () => page.evaluate(()=>({
          bar: document.querySelector('.ivs-palette-h h3')?.innerText,
          chart: [...document.querySelectorAll('[data-k^="jam-bar-"]')].map(e=>[e.innerText.split('\n')[0],e.getAttribute('aria-label')]),
          focus: document.activeElement.dataset.k || document.activeElement.tagName,
          slots: window.IntervalBand.songs[window.IntervalBand.songId].sections[0].chords.map(row=>row.length)
        }));
        const tap = async k => {
          await key(k).click();
          await page.waitForTimeout(250);
          console.log(k,JSON.stringify(await state()));
        };
        await tap('jam-bar-1');
        await tap('ivs-pal-16');
        await tap('jam-undo');
        await tap('jam-bar-1');
        await tap('ivs-pal-3');
        await tap('ivs-qual-min');
        await tap('jam-undo');
        await tap('jam-undo');
        await tap('jam-bar-0');
        for(let n=2;n<=4;n++){
          await tap('ivs-split');
          await tap('ivs-qual-'+['','','min','m7','maj7'][n]);
          if(n===2) continue;
          await page.waitForTimeout(700);
          const before = await state();
          await page.reload({waitUntil:'domcontentloaded'});
          await key('jam-mode:write').click();
          await key('ivs-pal-0').waitFor();
          const after = await state();
          console.log('reload',JSON.stringify(after));
          assert.deepEqual(after.slots,before.slots);
          assert.deepEqual(after.chart,before.chart);
          await key('jam-bar-'+(n-1)).click();
        }
        for (const tab of ['arrangement','band','drums']) {
          await key('jam-tray:'+tab).click();
          await page.waitForTimeout(350);
          console.log(tab,await key('jam-insp').innerText());
          if(tab==='arrangement'){
            await page.locator('.ivst-chords-fold summary').first().click();
            console.log('Section, bar 1', await page.locator('.ivst-chords-fold [data-bar="0"] button').allInnerTexts());
          }
        }
      }
      await page.close();
      assert.deepEqual(errors,[]);
    }
  } finally { await browser?.close(); server.kill(); }
}
run().catch(e=>{console.error(e);process.exitCode=1;});
