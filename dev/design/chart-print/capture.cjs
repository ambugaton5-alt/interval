// Run on a frozen build with INK_DIR and CHART_SHOTS set. No saved player profile.
'use strict';
const {serve,root}=require('../../render/truth/set-1121/jam/build.cjs');
const assert=require('node:assert/strict');
const path=require('node:path'),fs=require('node:fs');
const {chromium}=require('playwright');
const out=process.env.CHART_SHOTS;
if(out)fs.mkdirSync(out,{recursive:true});
let browser,server;
async function check(width,theme,place){
  const mobile=width<600,quality=mobile?'standard':'high';
  const p=await browser.newPage({viewport:{width,height:mobile?844:940},hasTouch:mobile,isMobile:mobile,
    deviceScaleFactor:mobile?2:1,serviceWorkers:'block'});
  const errors=[],urls=new Set();
  p.on('pageerror',e=>errors.push(e.message));
  p.on('console',m=>{if(/surface off:|shader error|standard chart lighting|GL_INVALID/i.test(m.text()))errors.push(m.text())});
  p.on('request',r=>{const u=new URL(r.url());if(u.pathname.startsWith('/optics/'))urls.add(u.pathname)});
  try{
    await p.addInitScript(({quality,theme})=>{
      localStorage.setItem('interval.tour.v1','done');
      localStorage.setItem('interval.prefs.v1',JSON.stringify({theme}));
      localStorage.setItem('interval.quality.visual',quality);
      Object.defineProperty(window,'IntervalFolioLit',{configurable:true,set(fl){
        Object.defineProperty(window,'IntervalFolioLit',{value:fl,writable:true,configurable:true});
        const step=fl.sheetStep;
        fl.sheetStep=function(...args){
          if(this.grip)this.host.surface=this;
          return step.apply(this,args);
        };
      }});
    },{quality,theme});
    const jam=place==='jam',lesson=place==='library/practice';
    const group=jam?(mobile?'.ivj-pair':'.iv-jam-rail'):lesson?'button.is-chord':'.iv-cmp-grip';
    await p.goto(server.url+'index.html#/'+place,{waitUntil:'domcontentloaded'});
    const figure=p.locator(group+' .fw-chart.ivl-lit').first();
    await figure.waitFor({timeout:45000});
    await p.evaluate(()=>document.fonts.ready);
    if(!mobile&&jam)await p.waitForFunction(()=>window.porcelain?.board?.host.matches('.iv-jam-neck .udf-board')&&porcelain.ready);
    await p.waitForTimeout(900);
    const sizes=await p.locator(group+' .fw-chart').evaluateAll(fs=>fs.map(f=>{
      const e=f.querySelector('.fw-c-fg');
      return [f.dataset.sym,+(e?parseFloat(getComputedStyle(e).fontSize)*Math.abs(e.getScreenCTM().a):0).toFixed(1),f.surface?.pcTrace];
    }));
    console.log(place,width,theme,sizes);
    assert.equal(sizes[0][2],!mobile);
    assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1),false);
    if(mobile)assert.equal(urls.size,0);
    const filename=place.split('/').pop()+'-'+width+'-'+theme;
    if(out&&jam){
      const a=await p.locator(group).first().boundingBox(),b=await p.locator('.iv-jam-neck .udf-board').first().boundingBox();
      const top=Math.max(0,Math.min(a.y,b.y)-6),bottom=Math.min(p.viewportSize().height,Math.max(a.y+a.height,b.y+b.height)+6);
      await p.screenshot({clip:{x:0,y:top,width,height:bottom-top},path:path.join(out,filename+'.png')});
      if(process.argv[2]==='markers'){
        // Expose the live C and the printed C on the same presentation
        // clock. Keep this separate from the real transport checks below.
        await figure.evaluate(async fig=>{
          const board=window.porcelain.board;
          const root=board.marks.filter(k=>k.el?.matches('.s-dia'));
          if(!root.length)throw Error('Expected a fretboard root');
          let now=performance.now()+1000;
          performance.now=()=>now;
          board.strike(root.map(k=>k.id),{amp:.7,gap:0,dur:1.2});
          IntervalLight.strumChart(fig,false);
          now+=120;
          await new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done)));
        });
        await p.screenshot({clip:{x:0,y:top,width,height:bottom-top},path:path.join(out,filename+'-markers.png')});
        assert.deepEqual(errors,[]);
        return;
      }
    }
    await p.evaluate(()=>{
      const strum=IntervalLight.strumChart;
      window.strikes=[];
      IntervalLight.strumChart=(f,sound,...stroke)=>{
        strum(f,sound,...stroke);
        const t=window.IntervalBand?.position(), record={name:f.dataset.sym||f.closest('[data-chord]')?.dataset.chord,
          now:!!f.closest('.iv-jam-bar.is-now,.ivj-pair > :first-child'),counting:t?.counting,bar:t?.mark?.bar,stroke};
        window.strikes.push(record);
        const start=performance.now();
        function confirm(){
          if(/s\d+:/.test(f.surface?.litSig)&&f.classList.contains('ivl-lit'))record.lit=true;
          else if(performance.now()-start<1400)requestAnimationFrame(confirm);
        }
        requestAnimationFrame(confirm);
      };
    });
    const control=p.locator(jam?'[data-k=jam-play]:visible':lesson?'[data-k=study-hear]':'[data-k=cmp-both]').first();
    await control.click();
    await p.waitForFunction(()=>window.strikes.length>=2,null,{timeout:27000});
    await p.waitForTimeout(310);
    const evidence=await p.evaluate(()=>({strikes,owner:window.porcelain?.board?.host?.matches('.iv-jam-neck .udf-board'),
      mode:window.porcelain?.mode,gripError:window.porcelain?.gripError}));
    console.log(JSON.stringify(evidence));
    for (const {stroke:[velocity,duration,gap]} of evidence.strikes) {
      assert.ok(velocity>0&&velocity<=1&&duration>0,'expected the accompaniment attack and gate');
      if(!jam)assert.equal(gap,18,'strum follows the exact score roll');
    }
    if(jam){
      assert.ok(evidence.strikes.every(s=>s.now&&!s.counting));
      if(!mobile)assert.ok(evidence.owner);
      await control.click();
      if(out){
        const target=p.locator(group+' .fw-chart[data-sym=G].ivl-lit').first();
        await target.waitFor();
        await target.evaluate(async f=>{
          // Freeze one visual strum only after checking real transport.
          let now=performance.now()+8000;
          performance.now=()=>now;
          IntervalLight.strumChart(f,false);
          now+=120;
          await new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done)));
        });
        await p.locator(group).first().screenshot({path:path.join(out,filename+'-ink.png')});
      }
    }
    assert.ok(evidence.strikes.some(s=>s.lit));
    assert.deepEqual(errors,[]);
  }catch(e){
    console.error(place,width,theme,e.message,errors,await p.evaluate(()=>window.strikes));
    process.exitCode=1;
  }finally{await p.close()}
}
(async()=>{
  try{
    server=await serve(process.env.INK_DIR||root);
    browser=await chromium.launch({channel:'chrome',args:['--mute-audio','--enable-unsafe-swiftshader']});
    const list=[[1280,'dark','jam'],[390,'dark','jam'],[320,'light','jam'],[1280,'light','jam'],
      [390,'light','library/practice'],[1280,'dark','practice/compare']];
    for(const trial of list)if(!process.argv[2]||trial.join('-').includes(process.argv[2])||
      process.argv[2]==='markers'&&trial[0]===1280&&trial[2]==='jam')await check(...trial);
  }finally{await browser?.close();server?.close()}
})();
