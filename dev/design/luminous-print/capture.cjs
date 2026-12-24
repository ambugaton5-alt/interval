// Rebuild the self-contained proof with a disposable, muted profile.
// Sample the actual High chart canvas. Only its local strike clock is stepped.
'use strict';
const {chromium}=require('playwright');
const fs=require('node:fs'),path=require('node:path');
const {serve,root}=require('../../render/truth/set-1121/jam/build.cjs');
const {profile}=require('../../render/truth/set-1121/jam/preview.cjs');
const times=[...Array.from({length:28},(_,i)=>i*16),480,530,600,680,760,860,960,1060,1160,1260,1360,1460,1560,1720,2000];
async function capture(browser,url,theme,large=true){
  const page=await browser.newPage({viewport:{width:1280,height:900},deviceScaleFactor:2,serviceWorkers:'block'});
  await page.addInitScript(profile,{theme,tier:'high'});
  await page.addInitScript(()=>{
    Object.defineProperty(window,'IntervalFolioLit',{configurable:true,set(fl){
      Object.defineProperty(window,'IntervalFolioLit',{value:fl,writable:true,configurable:true});
      const step=fl.sheetStep;
      fl.sheetStep=function(){
        if(this.grip)this.host.chartSurface=this;
        return step.call(this);
      };
    }});
  });
  await page.goto(url+'index.html#/library/chords/E',{waitUntil:'domcontentloaded'});
  await page.locator('[data-k=ch-large]').first().setChecked(large);
  const card=page.locator('.ivc-fam .ivc-chart').first();
  await card.scrollIntoViewIfNeeded();
  await page.evaluate(()=>document.fonts.ready);
  await card.locator('.fw-c-fg[data-sheet-ink]').first().waitFor({state:'attached'});
  await page.waitForTimeout(1000);
  const frames=await card.evaluate(async (el,times)=>{
    const s=el.chartSurface,frames=[];
    if(!s.pcTrace||el.dataset.sym!=='E')throw Error('Expected the High E chart');
    const start=performance.now();
    let age=0;
    performance.now=()=>start+age;
    IntervalLight.strumChart(el,false,.76,1.2,22);
    const canvas=document.createElement('canvas');
    const src=s.under,top=Math.round(el.querySelector('.fw-chart-svg').getBoundingClientRect().top
      -s.area.getBoundingClientRect().top);
    // Preserve the paper that catches light above the open strings.
    const crop=Math.max(0,Math.floor((top-10)*s.dpr));
    canvas.width=src.width;canvas.height=src.height-crop;
    const x=canvas.getContext('2d');
    for(const at of times){
      age=at;
      await new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done)));
      x.drawImage(src,0,-crop);
      frames.push(canvas.toDataURL('image/webp',.94));
    }
    if(new Set(frames).size<25)throw Error('Missing strum motion');
    return frames;
  },times);
  await page.close();
  return frames;
}
module.exports={times,capture};
if(require.main===module)(async()=>{
  const server=await serve(process.env.INK_DIR||root);
  let browser;
  try{
    browser=await chromium.launch({channel:'chrome',args:['--mute-audio','--enable-unsafe-swiftshader']});
    const frames={};
    for(const room of ['dark','light'])frames[room]=await capture(browser,server.url,room);
    const html=fs.readFileSync(path.join(__dirname,'review.template'),'utf8')
      .replace('/*CAPTURE*/',()=>JSON.stringify({times,frames}));
    fs.writeFileSync(path.join(__dirname,'Wet-ink.html'),html);
    console.log('Wet ink',times.length,'frames per room',html.length,'bytes');
  }finally{await browser?.close();server.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
