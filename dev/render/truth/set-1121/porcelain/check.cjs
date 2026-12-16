const {chromium}=require('playwright'),assert=require('node:assert/strict');
const path=require('node:path'),{pathToFileURL}=require('node:url');
const {shapes,finishes}=require('./model.cjs');
(async()=>{
  const browser=await chromium.launch({channel:'chrome'});
  try{
    const p=await browser.newPage({viewport:{width:1366,height:900}});
    const errors=[];
    p.on('request',r=>{if(/^http/.test(r.url()))errors.push(r.url())});
    p.on('pageerror',e=>errors.push(e.message));
    await p.goto(pathToFileURL(path.join(__dirname,'compare.html')).href);
    const choose=(name,val)=>p.locator('input[name='+name+'][value="'+val+'"]+span').click();
    const ready=async()=>{
      await p.waitForFunction(()=>window.traceError||window.lastBoard1121?.traceReport?.done);
      assert.equal(await p.evaluate(()=>window.traceError),undefined);
      assert.equal(await p.evaluate(()=>s.traceReport.spp),96);
    };
    for(const width of [1366,390]){
      await p.setViewportSize({width,height:840});
      for(const theme of ['dark','light'])for(const profile of shapes)for(const colour of finishes.slice(1)){
        await choose('theme',theme);await choose('shape',profile);await choose('colour',colour);
        await choose('time',profile==='rolled'?'-1':'180');
        await p.evaluate(()=>Promise.all([...document.images].map(img=>img.decode())));
        assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),width);
        assert(await p.evaluate(()=>get('saved').src===photos[[value('shape'),value('colour'),value('theme')].join('-')]));
      }
    }
    await choose('theme','dark');
    await p.click('#all');await ready();
    for(const colour of finishes.slice(1)){
      await choose('colour',colour);await ready();
      assert.equal(await p.evaluate(()=>s.faces.length),4);
      const data=await p.evaluate(()=>s.canvas.toDataURL().split(',')[1]);
      const img=require('pngjs').PNG.sync.read(Buffer.from(data,'base64'));
      const rgb=[180,540,900,1260].map(x=>Array.from(img.data.subarray((img.width*160+x)*4,(img.width*160+x)*4+3)));
      console.log(colour,rgb);
      if(colour==='jade')require('node:fs').writeFileSync(path.join(require('node:os').tmpdir(),'iv-clay-on.png'),Buffer.from(data,'base64'));
    }
    await p.click('#rest');await ready();
    for(const button of await p.locator('#keys button').all()){
      await button.click();await ready();
      assert.equal(await button.getAttribute('aria-pressed'),'true');
    }
    await choose('shape','rolled');await ready();await choose('theme','light');await ready();
    assert.deepEqual(errors,[]);
    console.log('Offline comparisons and live lighting passed');
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
