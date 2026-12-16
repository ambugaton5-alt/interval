// Check that the showcased recordings and stills are from one PC renderer.
'use strict';
const assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs');
const {pathToFileURL,fileURLToPath}=require('node:url');
const {createHash}=require('node:crypto');
const {chromium}=require('playwright');
async function verify(){
  const run=require('./evidence/report.json');
  assert.equal(createHash('sha256').update(require('./bundle.cjs')()).digest('hex'),run.build['porcelain-pc.js']);
  for(const theme of ['light','dark']){
    const walk=require('./evidence/'+theme+'.json');
    assert.deepEqual(walk.hashes,run.build);
    assert.equal(walk.summary.fallback,0);
    assert.equal(walk.summary.scenes,0);
    assert.equal(walk.summary.minSpp,256);
    assert(walk.summary.litNotes>10);
    // The recorder holds the empty transport for 300 ms before Play.
    const gaps=walk.times.slice(2).map((v,i)=>v-walk.times[i+1]).sort((a,b)=>a-b);
    console.log(theme,'frame gaps (ms) p95',gaps[Math.ceil(gaps.length*.95)-1],'max',gaps.at(-1));
  }
  const browser=await chromium.launch({channel:'chrome',args:['--mute-audio']});
  try{
    const page=await browser.newPage({offline:true,serviceWorkers:'block'});
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    await page.goto(pathToFileURL(path.join(__dirname,'index.html')).href);
    for(const width of [1440,360]){
      await page.setViewportSize({width,height:900});
      for(const theme of ['light','dark']){
        await page.click('[data-id="'+theme+'"]');
        for(const btn of await page.locator('#scene button').all()){
          await btn.click();
          const links=await page.evaluate(async()=>{
            const v=document.querySelector('video'),still=document.querySelector('img');
            if(v.hidden)await still.decode();
            else {
              await v.play();
              if(v.videoWidth!==1440||v.duration<8)throw Error('Walk missing');
              v.pause();
            }
            if(document.documentElement.scrollWidth>innerWidth)throw Error('Overflow');
            return Array.from(document.links,a=>a.href);
          });
          for(const href of links)assert(fs.existsSync(fileURLToPath(href)),href);
        }
      }
      console.log(width,'px PC review passed');
    }
    assert.deepEqual(errors,[]);
  }finally{await browser.close()}
}
verify().catch(e=>{console.error(e);process.exitCode=1});
