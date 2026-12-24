// No other files in the preview. Test with scripts disabled and no network.
const { chromium } = require('playwright');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const assert = require('node:assert/strict');

(async()=>{
  const browser=await chromium.launch({channel:'chrome'});
  try {
    for(const file of ['spacing.html','pan-bend.html','compare.html']){
      const html=readFileSync(join(__dirname,file),'utf8');
      const embedded=[...html.matchAll(/data-frame="([^"]+)" src="data:image\/png;base64,([^"]+)"/g)];
      assert.equal(embedded.length,file==='compare.html'?48:file==='spacing.html'?8:10);
      for(const [,name,bytes] of embedded)
        assert(Buffer.from(bytes,'base64').equals(readFileSync(join(__dirname,name))),name);
      for(const width of [360,412,980]){
        const p=await browser.newPage({viewport:{width,height:749},offline:true,javaScriptEnabled:false,
          hasTouch:width<600,isMobile:width<600,deviceScaleFactor:width<600?2:1});
        const requests=[];
        p.on('request',r=>requests.push(r.url().slice(0,80)));
        await p.setContent(html);
        await p.evaluate(async()=>{await Promise.all([...document.images].map(img=>img.decode()));});
        if(file==='spacing.html'){
          for(const theme of ['light','dark','light']){
            const button=p.locator('label[for="'+theme+'"]');
            if(width<600)await button.tap();else await button.click();
            const frames=await p.locator('img:visible').evaluateAll(els=>els.map(e=>e.dataset.frame));
            assert.deepEqual(frames,['write','bend'].flatMap(scene=>['current','room'].map(choice=>
              'spacing/'+scene+'-'+theme+'-'+choice+'.png')));
            assert(await p.evaluate(()=>document.body.scrollWidth<=innerWidth));
          }
          if(width===412 && process.env.IV_SPACE_SHOT)
            await p.screenshot({path:process.env.IV_SPACE_SHOT,fullPage:true});
          assert.deepEqual(requests,[]);
          console.log(file,width,'offline pass');
          await p.close();
          continue;
        }
        for(const id of file==='compare.html'?['time','steps']:['steps']){
          const field=p.locator('#'+id);
          const options=field.locator('label');
          assert.equal(await options.count(),6);
          for(let i=0;i<6;i++){
            const label=options.nth(i);
            if(width<600)await label.tap();else await label.click();
            const choice=await field.locator('input:checked').inputValue();
            const shown=await field.locator('img:visible').evaluateAll(els=>els.map(e=>e.dataset.frame));
            assert.equal(shown.length,id==='time'?6:2);
            const expected=({'pan-4':'pan-0','6500':'rest'})[choice]||choice;
            assert(shown.every(f=>f.endsWith('-'+expected+'.png')));
            assert(await p.evaluate(()=>document.body.scrollWidth<=innerWidth));
          }
        }
        if(file==='compare.html'){
          for(const button of await p.locator('figure button').all()){
            await button.click();
            const open=p.locator('[popover]:visible');
            assert.equal(await open.count(),1);
            assert((await open.locator('img').getAttribute('data-frame')).endsWith('-full.png'));
            await open.locator('button').click();
          }
        }
        const bend=p.locator('.bend:visible').first();
        assert(await bend.evaluate(e=>{e.scrollLeft=120;return e.scrollLeft>0;}));
        if(file==='pan-bend.html'&&width===360&&process.env.IV_PHONE_SHOT){
          await p.locator('#steps label').first().tap();
          await p.screenshot({path:process.env.IV_PHONE_SHOT,fullPage:true});
        }
        assert.deepEqual(requests,[]);
        console.log(file,width,'offline pass');
        await p.close();
      }
    }
  } finally {await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
