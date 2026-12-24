const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const { spawn } = require('node:child_process');
const { once } = require('node:events');
const { join } = require('node:path');

let browser, server, base;
before(async () => {
  server = spawn(process.execPath, ['dev/tools/serve.mjs', '0'], { windowsHide: true });
  base = (await once(server.stdout,'data'))[0].toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0];
  browser = await chromium.launch({ channel:'chrome', args:['--mute-audio'] });
});
after(async () => { await browser?.close(); server?.kill(); });

for (const [width,height] of [[320,568],[390,844],[412,749],[808,325],[768,1024],[1366,768],[1440,900]]) {
  test('Jam positions '+width, async t => {
    const page = await browser.newPage({viewport:{width,height}, hasTouch:width<900, serviceWorkers:'block', permissions:[]});
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    t.after(async () => { await page.close(); assert.deepEqual(errors,[]); });
    const key = k => page.locator('[data-k="'+k+'"]:visible').first();
    const snap = async name => {
      await page.waitForTimeout(450);
      if (process.env.IV_SHOTS) await page.screenshot({path:join(process.env.IV_SHOTS,width+'-'+name+'.jpg'),quality:90});
    };
    await page.goto(base+'#/jam',{waitUntil:'domcontentloaded'});
    await key('jam-play').waitFor();
    await page.evaluate(()=>document.fonts.ready);
    const modes = ['play','write','studio'];
    const positions = [];
    for (const mode of modes) {
      if (mode !== 'play') await key('jam-mode:'+mode).click();
      await snap(mode);
      positions.push(await page.evaluate(() => {
        const rect = e => e.getBoundingClientRect();
        const boxes = ['jam-play','jam-mode:play','jam-mode:write','jam-mode:studio'].map(k=>{
          const el = [...document.querySelectorAll('[data-k="'+k+'"]')].find(e=>e.offsetWidth);
          const {x,y,width:w,height:h} = rect(el);
          return [x,y,w,h].map(Math.round).concat(el.contains(document.elementFromPoint(x+w/2,y+h/2)));
        });
        const main = rect(document.querySelector('.iv-main'));
        const count = sel => [...document.querySelectorAll('.iv-jam-neck '+sel)].map(rect).filter(r=>r.width && r.bottom<=main.bottom+1 && r.top>=main.top-1).length;
        return {boxes, strings:count('.udf-g-names text, .iv-jam-neck .udf-sname text'), frets:count('.udf-fretnum'), overflow:document.documentElement.scrollWidth-innerWidth};
      }));
    }
    await key('jam-mode:play').click();
    await key('ivs-song').click();
    await key('ivj-tl-q').waitFor();
    await snap('tracks');
    const previews = await page.locator('[data-k^="ivtb-hear-v2-"]').evaluateAll(btns => btns.filter(b=>{
      const r = b.getBoundingClientRect();
      return r.bottom<=innerHeight && r.width>=44 && r.height>=44 && b.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2));
    }).length);
    t.diagnostic(JSON.stringify({positions,previews}));
    for(const {boxes,overflow} of positions) {
      assert.ok(overflow<=1);
      boxes.forEach(([x,y,w,h,hit],i)=>{
        assert.ok(hit && x>=0 && y>=0 && x+w<=width+1 && y+h<=height+1);
        if (!i) assert.ok(w>=52 && h>=52);
        [x,y].forEach((p,j)=>assert.ok(Math.abs(p-positions[0].boxes[i][j])<=1,'control '+i+' moved'));
      });
    }
    if(width<=640) {
      assert.equal(positions[0].strings,6);
      assert.ok(positions[0].frets);
      assert.ok(previews>=2, 'two alternate previews in view');
    }
    if (![320,390,1440].includes(width)) return;
    const notes = page.locator('.ivtb-info').first();
    await notes.click();
    const panel = page.locator('.ivtb-notes:visible').first();
    await panel.waitFor();
    await snap('options');
    await notes.click();
    assert.equal(await panel.count(),0);
    await page.keyboard.press('Escape');
    const home = () => key('nav-stand').boundingBox();
    const initial = await home();
    await key('jam-play').click();
    await page.waitForFunction(()=>interval.audio.current()?.carryJam && interval.audio.isPlaying());
    for(const mode of modes) {
      if(mode !== 'play') await key('jam-mode:'+mode).click();
      await snap('live-'+mode);
      const stop = await key('jam-play').boundingBox();
      assert.ok(Math.abs(stop.y-positions[0].boxes[0][1])<=1 && Math.abs(stop.x-positions[0].boxes[0][0])<=1);
      assert.equal(await key('jam-play').getAttribute('aria-label'),'Stop band');
    }
    await key('nav-stand').click();
    await key('stand-practice').click();
    await key('study-loop').waitFor();
    await snap('away');
    assert.ok(Math.abs((await home()).x-initial.x)<=1, 'Practice moved the place bar');
    const stop = await key('dock-stop').boundingBox();
    assert.ok(stop.height>=52 && stop.width>=52, JSON.stringify(stop));
    await key('dock-stop').focus();
    await page.keyboard.press('Enter');
    await page.waitForFunction(()=>!interval.audio.isPlaying());
    assert.equal(await page.evaluate(()=>document.activeElement.id),'iv-main');
  });
}
