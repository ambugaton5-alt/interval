// Optional IV_SHOTS directory for comparing the same grip at each width.
const {test, before, after} = require('node:test');
const assert = require('node:assert/strict');
const {chromium} = require('playwright');
const {spawn} = require('node:child_process');
const {once} = require('node:events');
const {join} = require('node:path');
let server, browser, base;
before(async()=>{
  server=spawn(process.execPath,['dev/tools/serve.mjs','0'],{windowsHide:true});
  base=(await once(server.stdout,'data'))[0].toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0];
  browser=await chromium.launch({channel:'chrome',args:['--mute-audio']});
});
after(async()=>{await browser?.close();server?.kill()});

for(const [width,height] of [[320,568],[390,844],[375,667],[808,325],[915,412],[768,1024],[900,750],[1440,900]]){
  test('Compare and directory '+width,async t=>{
    const p=await browser.newPage({viewport:{width,height},hasTouch:width<900,permissions:[],serviceWorkers:'block'});
    p.setDefaultTimeout(9000);
    const errors=[];
    p.on('pageerror',e=>errors.push(e.message));
    t.after(async()=>{await p.close();assert.deepEqual(errors,[])});
    if(width===375)await p.addInitScript(()=>localStorage.setItem('interval.prefs.v1',JSON.stringify({theme:'dark'})));
    const key=k=>p.locator('[data-k="'+k+'"]:visible').first();
    const snap=async name=>{
      if(!process.env.IV_SHOTS)return;
      await p.waitForTimeout(400);
      await p.screenshot({path:join(process.env.IV_SHOTS,width+'-'+name+'.jpg'),quality:92});
    };
    const fits=async k=>{
      const result=await key(k).evaluate(el=>{
        const r=el.getBoundingClientRect(), main=el.closest('.iv-main').getBoundingClientRect();
        return [r.top>=main.top-1,r.bottom<=main.bottom+1,r.width>=44,r.height>=44,
          el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))];
      });
      assert.ok(result.every(Boolean),k+' '+result.join(','));
    };
    await p.goto(base+'#/practice',{waitUntil:'domcontentloaded'});
    await key('cmp-both').waitFor();
    await p.evaluate(()=>document.fonts.ready);
    const url=p.url(), history=await p.evaluate(()=>window.history.length);
    await snap('compare');
    await fits('cmp-both');
    const narrow=width<=860 || height<=520;
    if(narrow){
      await fits('cmp-tools');
      await key('cmp-tools').click();
      assert.equal(await p.evaluate(()=>document.activeElement.dataset.k),'tool-pulse');
      await fits('cmp-return');
    }else assert.equal(await key('cmp-tools').count(),0);
    await snap('directory');
    for(const k of ['pulse','tuner','tune','neck'])await fits('tool-'+k);
    if([320,375,390].includes(width))await fits('tool-jam');
    const off=await p.locator('.iv-tool-list').evaluate(nav=>{
      const main=nav.closest('.iv-main');
      return [...nav.querySelectorAll('[data-k^="tool-"]')].filter(el=>el.scrollWidth>el.clientWidth+1 ||
        el.getBoundingClientRect().height<44 || main.scrollWidth>main.clientWidth+1).map(el=>el.dataset.k);
    });
    assert.deepEqual(off,[]);
    if(!narrow)return;
    assert.equal(p.url(),url);
    assert.equal(await p.evaluate(()=>window.history.length),history);
    await p.keyboard.press('Escape');
    assert.equal(await p.evaluate(()=>document.activeElement.dataset.k),'cmp-tools');
    await fits('cmp-both');
    if(![320,390,808].includes(width))return;
    await key('cmp-swap').click();
    const pair=p.url();
    await key('cmp-tools').click();
    await p.keyboard.press('Enter');
    await key('pulse-metre:6/8').waitFor();
    await snap('pulse');
    await p.keyboard.press('Escape');
    await p.waitForFunction(()=>!history.state?.ivSheet);
    await key('tool-tune').click();
    await p.getByRole('button',{name:'Close tuner'}).click();
    await p.waitForFunction(()=>!history.state?.ivSheet);
    await key('cmp-return').click();
    await fits('cmp-both');
    assert.equal(p.url(),pair);
    assert.equal(await key('cmp-a').innerText(),'Fm');
  });
}

for (const [width,height] of [[320,568],[390,844],[1440,900]]) {
  test('Neck tools and place navigation '+width,async t=>{
    const p=await browser.newPage({viewport:{width,height},hasTouch:width<900,serviceWorkers:'block',permissions:[]});
    t.after(()=>p.close());
    p.setDefaultTimeout(9000);
    await p.goto(base+'#/fretboard/shapes',{waitUntil:'domcontentloaded'});
    const menu=p.locator('.iv-neckbar summary:visible').filter({hasText:'Neck tools'}).first();
    await menu.waitFor();
    await p.evaluate(()=>document.fonts.ready);
    await menu.scrollIntoViewIfNeeded();
    const snap=async name=>{
      if(!process.env.IV_SHOTS)return;
      await p.waitForTimeout(400);
      await p.screenshot({path:join(process.env.IV_SHOTS,width+'-'+name+'.jpg'),quality:92});
    };
    await snap('neck');
    assert.equal(await p.locator('[data-k=nav-practice]').innerText(),'Tools');
    await menu.click();
    const list=p.getByRole('menu',{name:'Neck tools'});
    await list.waitFor();
    await snap('menu');
    const bounds=await menu.boundingBox();
    assert.ok(bounds.x>=0 && bounds.x+bounds.width<=width+1);
    assert.ok(await menu.evaluate(el=>{
      const box=el.getBoundingClientRect();
      return [...el.children].every(c=>{
        const r=c.getBoundingClientRect();
        return r.left>=box.left-1 && r.right<=box.right+1;
      });
    }),'Neck tools label and chevron fit the button');
    assert.equal((await list.textContent()).includes('Alt-drag'),width===1440);
    await p.keyboard.press('Escape');
    await list.waitFor({state:'hidden'});
    assert.ok(await menu.evaluate(el=>el===document.activeElement));
  });
}
