const {chromium}=require('playwright'), {spawn}=require('node:child_process'), assert=require('node:assert/strict');
const {once}=require('node:events');
const {mkdirSync}=require('node:fs');
process.chdir(__dirname);
(async()=>{
  const server=spawn(process.execPath,['preview.mjs'],{windowsHide:true});
  let browser;
  try{
    const [line]=await once(server.stdout,'data');
    const url=line.toString().trim();
    browser=await chromium.launch({channel:'chrome'});
    const p=await browser.newPage({deviceScaleFactor:1,permissions:[]});
    const errors=[];
    p.on('response',r=>{if(r.status()>=400)console.log(r.status(),r.url())});
    p.on('pageerror',e=>{console.error(e);errors.push(e)});
    p.on('console',m=>{if(m.type()==='error'){console.log(m.text());errors.push(m.text())}});
    p.setDefaultTimeout(12000);
    const el=k=>p.locator('[data-action="'+k+'"]');
    const shot=async name=>{
      await p.evaluate(()=>document.fonts.ready);
      await p.screenshot({path:'frames/'+name+'.jpg',quality:91});
    };
    for(const [w,h,options] of [[1366,768,''],[1440,900,'seat&night'],[390,844,''],[3440,1440,'seat&night']]){
      await p.setViewportSize({width:w,height:h});
      await p.goto(url+'?'+options);
      for(const k of ['jam','fretboard']){
        await el(k).click();
        await shot(k+'-'+w);
        for(const name of ['play','stop','bar-1','note-56-2','write','fretboard','jam']){
          const hit=await el(name).evaluate(e=>{
            const r=e.getBoundingClientRect();
            return [e.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)),r.width,r.height];
          });
          assert.ok(hit[0]&&hit[1]>=44&&hit[2]>=44,name+hit);
        }
        assert.equal(await p.evaluate(()=>document.querySelector('main').scrollWidth-document.querySelector('main').clientWidth),0);
      }
      if(w===390){
        await el('library').click(); await shot('B03-phone');
        await el('both').click();
        await p.getByText(/Heard it/).waitFor({timeout:10000});
        await el('reveal').click();await el('reveal').click();await el('answer-4').click();
        assert.equal(await p.locator('.caption').textContent(),'Heard it · Tried it · Supported answer');
      }
    }
    await p.setViewportSize({width:1440,height:900});
    await p.goto(url);
    for(const k of ['board','stand','practice','library']){await el(k).click();await shot(k)}
    await el('answer-4').click();
    assert.match(await p.locator('.caption').textContent(),/1 correct/);
    await el('jam').click();
    await el('write').focus(); await p.keyboard.press('Enter');
    await el('fail').click();await shot('failed');await el('keep').click();await el('switch').click();
    assert.match(await p.locator('h1').textContent(),/^Evening light$/);
    await el('listen').click();await el('play').click();await p.locator('.sounding').first().waitFor();
    await p.keyboard.press('Escape');
    assert.equal(await p.locator('.sounding').count(),0);
    assert.deepEqual(errors,[]);
    console.log('Passed · 4 viewports, 2 places, controls, keyboard, failure, lesson, audio');
  }finally{await browser?.close();server.kill()}
})();
