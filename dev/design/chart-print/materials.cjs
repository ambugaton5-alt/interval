// Compare luminous inks in the actual PC chart renderer. The trial colours
// live only in disposable pages. Ruby comes directly from the candidate.
'use strict';
const {serve,root}=require('../../render/truth/set-1121/jam/build.cjs');
const {chromium}=require('playwright');
const path=require('node:path'),fs=require('node:fs'),assert=require('node:assert/strict');
const out=process.env.CHART_SHOTS;
fs.mkdirSync(out,{recursive:true});
const trials={
  sea:{
    light:['#006456','#363884','#223439',[.098,.068,.65],[.10,.16,.24],[.036,.18,.158]],
    dark:['#46d4bc','#acaeff','#dbe7f4',[.32,.24,1.3],[.8,1.,1.3],[.04,.95,.67]]
  },
  silver:{
    light:['#333941','#333941','#333941',[.22,.25,.29],[.118,.131,.143],[.22,.25,.29]],
    dark:['#b6b9be','#b6b9be','#d2d6d9',[.88,.92,.96],[.94,.98,1.],[.88,.92,.96]]
  }
};
async function capture(browser,base,theme,name){
  const p=await browser.newPage({viewport:{width:1280,height:900},deviceScaleFactor:2,serviceWorkers:'block'});
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  try{
    await p.addInitScript(({theme,colours})=>{
      localStorage.setItem('interval.tour.v1','done');
      localStorage.setItem('interval.quality.visual','high');
      localStorage.setItem('interval.prefs.v1',JSON.stringify({theme}));
      Object.defineProperty(window,'IntervalFolioLit',{configurable:true,set(fl){
        Object.defineProperty(window,'IntervalFolioLit',{value:fl,configurable:true,writable:true});
        const step=fl.sheetStep;
        fl.sheetStep=function(...args){
          if(this.grip)this.host.studySurface=this;
          return step.apply(this,args);
        };
        if(colours)fl.chartDye=k=>colours[3+k.type];
      }});
      if(colours)document.addEventListener('DOMContentLoaded',()=>{
        const el=document.createElement('style');
        el.textContent='.fw-chart{--mark-root:'+colours[0]+';--mark-degree:'+colours[0]+';--mark-home:'+colours[1]+';--press-ink:'+colours[2]+'}.fw-chart .fw-c-tone.is-root{fill:var(--mark-root)!important}';
        document.head.append(el);
      });
    },{theme,colours:trials[name]?.[theme]});
    await p.goto(base+'index.html#/library/chords/G',{waitUntil:'domcontentloaded'});
    await p.locator('[data-k=ch-large]').first().check();
    const f=p.locator('.ivc-fam .ivc-chart').first();
    await f.scrollIntoViewIfNeeded();
    await p.mouse.move(0,0);
    await p.evaluate(()=>document.fonts.ready);
    await p.waitForFunction(()=>document.querySelector('.ivc-fam .ivc-chart.ivl-lit')?.studySurface?.pcTrace);
    await p.waitForTimeout(850);
    await f.evaluate(async fig=>{
      const start=performance.now();
      let age=0;
      performance.now=()=>start+age;
      IntervalLight.strumChart(fig,false);
      age=120;
      await new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done)));
    });
    const file=name+'-'+theme+'.png';
    await p.screenshot({clip:await f.boundingBox(),path:path.join(out,file)});
    assert.deepEqual(errors,[]);
    assert.ok(await f.evaluate(fig=>fig.studySurface.pcTrace&&!window.porcelain.gripError));
    console.log(file);
  }finally{await p.close()}
}
(async()=>{
  const server=await serve(process.env.INK_DIR||root);
  const browser=await chromium.launch({channel:'chrome',args:['--mute-audio','--enable-unsafe-swiftshader']});
  try{
    for(const theme of ['dark','light'])for(const name of Object.keys(trials))
      await capture(browser,server.url,theme,name);
  }finally{await browser.close();server.close()}
})();
