// Offline review of the comparison and its original frame hashes.
'use strict';
const fs=require('node:fs'),path=require('node:path'),{pathToFileURL}=require('node:url');
const {createHash}=require('node:crypto'),assert=require('node:assert/strict');
const {chromium}=require('playwright');
const file=name=>path.join(__dirname,name);
const sha=name=>createHash('sha256').update(fs.readFileSync(file(name))).digest('hex');
const builds=require('./builds.json');
const earlier=require('./before/plates.json'), current=require('./after/plates.json');
assert.equal(builds.passage.sha256,sha('playback.mp4'));
assert.equal(builds.integration['optics/folio.js'],current.app['optics/folio.js']);
assert.equal(earlier.app['optics/crown.bin'],current.app['optics/crown.bin']);
assert.deepEqual(earlier.settings,current.settings);
for(const theme of ['light','dark']){
  assert.deepEqual(earlier[theme].lamps,current[theme].lamps);
  assert(earlier[theme].restored && current[theme].restored);
}
for(const folder of ['before','after']){
  const {images}=require('./'+folder+'/plates.json');
  for(const [key,value] of Object.entries(images))assert.equal(sha(folder+'/'+key),value);
}
(async()=>{
  const browser=await chromium.launch({channel:'chrome',args:['--mute-audio']});
  let count=0;
  try{
    const errors=[];
    for(const width of [320,768,1540]){
      const page=await browser.newPage({viewport:{width,height:900},offline:true});
      page.on('pageerror',error=>errors.push(error.message));
      await page.goto(pathToFileURL(file('index.html')).href);
      for(const theme of ['dark','light'])for(const pose of ['held','rest'])for(const scale of ['fit','zoom']){
        await page.evaluate(async choices=>{
          for(const c of choices)document.querySelector('button[value="'+c+'"]').click();
          const images=Array.from(document.images);
          await Promise.all(images.map(i=>i.decode()));
          if(document.querySelectorAll('[aria-pressed=true]').length!==3||
             document.documentElement.scrollWidth>innerWidth||
             images.length!==2||images.some(i=>i.naturalWidth!==720||i.naturalHeight!==384||
               !i.src.includes(choices.slice(0,2).join('-'))))
            throw Error('Image or control failure '+choices);
        },[theme,pose,scale]);
        count++;
        if(process.env.INK_SHOTS&&theme==='dark'&&pose==='held'&&scale==='zoom'){
          fs.mkdirSync(process.env.INK_SHOTS,{recursive:true});
          await page.screenshot({path:path.join(process.env.INK_SHOTS,'page-'+width+'.png')});
        }
      }
      const movie=page.locator('video');
      await movie.evaluate(v=>{v.muted=true;return v.play()});
      await page.waitForFunction(()=>document.querySelector('video').currentTime>.2);
      const duration=await movie.evaluate(v=>{v.currentTime=8;return v.duration});
      assert(duration>13&&duration<15);
      await page.waitForFunction(()=>{const v=document.querySelector('video');return !v.seeking&&v.currentTime>8.1&&v.videoWidth===3440&&v.videoHeight===1440});
      for(const href of await page.locator('a').evaluateAll(list=>list.map(a=>a.getAttribute('href'))))
        assert(fs.existsSync(file(href)),href);
      await page.close();
    }
    assert.deepEqual(errors,[]);
    console.log(count,'comparisons, hashed frames, local links, playback and seek passed');
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
