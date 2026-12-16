// Inspect the local comparison without a network, including a real
// decode, playback and seek. Screenshot the first dark and light views.
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {pathToFileURL}=require('node:url');
const {chromium}=require('playwright');
const {PNG}=require('pngjs');
const file=name=>path.join(__dirname,name);
const read=name=>fs.readFileSync(file(name));
async function verify(){
  const browser=await chromium.launch({channel:'chrome',args:['--mute-audio','--disable-webgl']});
  try{
    const page=await browser.newPage({viewport:{width:1366,height:1040},offline:true});
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    page.on('requestfailed',r=>{if(!/\.(?:mp4|webm)$/.test(r.url()))errors.push(r.url())});
    await page.goto(pathToFileURL(file('index.html')).href);
    await page.evaluate(()=>document.fonts.ready);
    async function select(key,value){
      const button=page.locator('[data-key="'+key+'"] button[value="'+value+'"]');
      await button.click();
      assert.equal(await button.getAttribute('aria-pressed'),'true');
    }
    let count=0;
    for(const room of ['dark','light']){
      for(const dir of ['before','after'])
        assert(read(dir+'/'+room+'-rest.png').equals(read(dir+'/'+room+'-released.png')));
      await select('room',room);
      for(const stop of ['0','1','2'])for(const pose of ['held','rest'])for(const zoom of ['3','1']){
        await select('stop',stop);await select('pose',pose);await select('zoom',zoom);
        const info=await page.evaluate(async()=>Promise.all([...document.images].map(async img=>{
          await img.decode();
          const rect=img.getBoundingClientRect(),crop=img.parentElement.getBoundingClientRect();
          return [img.width>0,img.naturalWidth,img.naturalHeight,
            img.src===img.closest('figure').querySelector('a').href,
            rect.x<=crop.x&&rect.y<=crop.y&&rect.right>=crop.right&&rect.bottom>=crop.bottom];
        })));
        for(const row of info)assert.deepEqual(row,[true,3440,1440,true,true]);
        assert(info.length===2);
        count++;
        if(stop==='0'&&pose==='held'&&zoom==='3'){
          const bounds=await page.locator('#plates').boundingBox();
          await page.screenshot({path:file(room+'-comparison.png'),clip:{x:bounds.x-16,y:bounds.y-12,width:bounds.width+32,height:bounds.height+28}});
          if(process.env.INK_SHOTS)await page.screenshot({path:path.join(process.env.INK_SHOTS,room+'-view.png')});
        }
      }
    }
    const playback=await page.evaluate(async()=>{
      const v=document.querySelector('video');
      v.muted=true;await v.play();
      await new Promise(resolve=>v.requestVideoFrameCallback(resolve));
      v.pause();
      await new Promise(resolve=>{v.onseeked=resolve;v.currentTime=2.75});
      return [v.videoWidth,v.videoHeight,v.duration,v.currentTime];
    });
    assert(playback[0]===1280&&playback[1]===720&&playback[2]>6&&playback[3]>2.7);
    await page.setViewportSize({width:360,height:760});
    assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
    if(process.env.INK_SHOTS){
      await page.evaluate(()=>scrollTo(0,0));
      await page.screenshot({path:path.join(process.env.INK_SHOTS,'mobile-view.png'),fullPage:true});
    }
    // A stacked pair keeps the light legible in a narrow chat or on a phone.
    await page.setViewportSize({width:704,height:1350});
    await page.addStyleTag({content:'figcaption a,#caption{display:none}figcaption{font-size:25px;margin:6px 0 10px}'});
    await select('stop','0');await select('pose','held');await select('zoom','3');
    for(const room of ['dark','light']){
      await select('room',room);
      await page.evaluate(()=>Promise.all([...document.images].map(img=>img.decode())));
      const rect=await page.locator('#plates').boundingBox();
      await page.screenshot({path:file(room+'-portrait.png'),clip:{x:0,y:rect.y-12,width:704,height:rect.height+32}});
    }
    assert.deepEqual(errors,[]);
    const plate=new PNG({width:1304,height:328});
    for(let i=0;i<plate.data.length;i+=4)plate.data.set([24,23,20,255],i);
    for(const [i,dir] of ['before','after'].entries()){
      const shot=PNG.sync.read(read(dir+'/dark-held.png'));
      PNG.bitblt(shot,plate,447,522,640,328,664*i,0);
    }
    fs.writeFileSync(file('native.png'),PNG.sync.write(plate));
    console.log({count,playback,errors});
  }finally{await browser.close()}
}
verify().catch(e=>{console.error(e);process.exitCode=1});
