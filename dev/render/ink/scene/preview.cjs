// Open the integrated app with a disposable profile. --check also walks the local plates.
const assert=require('node:assert/strict');
const path=require('node:path'),fs=require('node:fs');
const {pathToFileURL}=require('node:url');
const {chromium}=require('playwright');
const {serve,root}=require('../../truth/set-1121/jam/build.cjs');
const {profile,phoneSize}=require('../../truth/set-1121/jam/preview.cjs');
const arg=name=>process.argv.includes('--'+name);

async function gallery(browser){
  const p=await browser.newPage({viewport:{width:1366,height:770}});
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  await p.goto(pathToFileURL(path.join(__dirname,'index.html')).href);
  const visited=new Set();
  for(const width of [1366,375]){
    await p.setViewportSize({width,height:790});
    await p.reload();
    await p.evaluate(()=>document.fonts.ready.then(()=>true));
    const options=await p.locator('#subject option').evaluateAll(a=>a.map(o=>o.value));
    assert.equal(options.length,10);
    for(const [i,value] of options.entries()){
      await p.selectOption('#subject',value);
      await p.waitForFunction(num=>document.getElementById('count').textContent.startsWith(num),String(i+1).padStart(2,'0'));
      for(const paper of ['light','dark']){
        await p.locator('[data-value='+paper+']').click();
        const modes=await p.locator('#version button').evaluateAll(a=>a.filter(b=>!b.hidden).map(b=>b.dataset.value));
        for(const mode of modes){
          if(await p.locator('#version').isVisible())await p.locator('[data-value='+mode+']').click();
          const file=await p.evaluate(async()=>{
            const img=document.getElementById('proof');
            await img.decode();
            if(document.documentElement.scrollWidth>innerWidth || !img.naturalHeight)throw Error(img.src);
            return img.src.split('/').pop();
          });
          visited.add(file);
          if(process.env.REVIEW_SHOTS && mode==='now' && i===(width===375?1:0) && paper==='light')
            await p.screenshot({path:path.join(process.env.REVIEW_SHOTS,'study-'+width+'.png'),fullPage:true});
        }
      }
    }
    await p.locator('#next').click();
    await p.waitForURL('**/index.html#map');
    await p.locator('#focus').click();
    await p.waitForURL('**/index.html#grip');
  }
  assert.deepEqual(errors,[]);
  assert.deepEqual([...visited].sort(),fs.readdirSync(path.join(__dirname,'plates')).filter(x=>x.endsWith('.png')).sort());
  console.log('Gallery loaded',visited.size,'plates at two widths.');
  await p.close();
}
async function open(){
  const check=arg('check'),phone=arg('phone'),flat=arg('flat');
  const browser=await chromium.launch({channel:'chrome',headless:check,args:[
    ...(check?['--mute-audio']:[]),...(flat?['--disable-webgl']:check?['--enable-unsafe-swiftshader']:[])]});
  let server;
  try {
    if(check)await gallery(browser);
    server=await serve(root);
    const p=await browser.newPage({serviceWorkers:'block',...(phone?phoneSize:{viewport:check?{width:1366,height:768}:null})});
    const errors=[];
    p.on('pageerror',e=>errors.push(e.message));
    await p.addInitScript(profile,{phone,theme:arg('night')?'dark':'light',tier:'high'});
    await p.goto(server.url+'index.html#/fretboard/'+(arg('grip')?'explain?demo=D05&step=2':'shapes?box=all&seams=map'),{waitUntil:'domcontentloaded'});
    const board=p.locator('.udf-board:visible').first();
    await board.locator(arg('grip')?'.udf-hull-a':'.udf-n.t-ab').first().waitFor({state:'attached'});
    if(check){
      if(!flat)await board.locator('canvas.fo-cards').waitFor();
      assert.deepEqual(errors,[]);
      console.log('Live preview loaded.');
    }else{
      console.log('Close the preview tab to end this local session.');
      await p.waitForEvent('close',{timeout:0});
    }
  }finally{await browser.close();server?.close()}
}
open().catch(e=>{console.error(e);process.exitCode=1});

