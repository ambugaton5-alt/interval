'use strict';
const {chromium}=require('playwright');
const {profile,phoneSize}=require('../jam/preview.cjs');
const {observe}=require('../jam/check.cjs');
const {settle}=require('../../controls-dec12/probe.cjs');
const {phrase}=require('./signals.cjs');
const {serve,root,build}=require('./build.cjs');
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const production='',control='markers=porcelain';
const finish=control+'&nightFinish=ivory&smoke=1&neutral=2&quiet=1&filter=1';
const candidate=finish+'&linear=1&directional=1';
const modes={production,control,finish,candidate};
function instrument(){
  localStorage.setItem('interval.quality.audio','studio');
  window.gpuLog={compile:[],longTasks:[]};
  new PerformanceObserver(r=>gpuLog.longTasks.push(...r.getEntries().map(e=>[e.startTime,e.duration]))).observe({type:'longtask'});
  const orig=WebGLRenderingContext.prototype.linkProgram;
  WebGLRenderingContext.prototype.linkProgram=function(...args){
    const start=performance.now();
    orig.apply(this,args);
    gpuLog.compile.push(performance.now()-start);
    if(!window.testContext || this.canvas.width===2) window.testContext=this;
  };
}
async function open(browser,base,theme,q,options={}){
  const [width,height]=options.size||[412,837];
  const mobile=width<=820;
  const p=await browser.newPage({...(mobile?phoneSize:{}),deviceScaleFactor:options.dpr||(mobile?2:1),viewport:{width,height},serviceWorkers:'block',
    reducedMotion:options.motion||'no-preference'});
  const issues=p.issues=[];
  p.on('pageerror',e=>{issues.push(e.message);console.error(e.message)});
  p.on('console',m=>{if(/GL_INVALID|\[interval lit\].*(?:off:|fail|unavailable)|shader error/i.test(m.text())){
    const expected=(options.flat && m.text()==='[interval lit] off: WebGL unavailable') ||
      (options.fail && m.text().startsWith('[interval lit] glaze texture unavailable'));
    if(!expected)issues.push(m.text());console.log(m.text().slice(0,480));
  }});
  await p.addInitScript(profile,{phone:mobile,theme,tier:options.tier||'high'});
  if(options.preview){
    // Keep just the current surface for readiness. A player can leave a
    // loop running without accumulating a test record of every strike.
    await p.addInitScript(()=>{
      localStorage.setItem('interval.quality.audio','studio');
      window.study={};
      Object.defineProperty(window,'IntervalFolioLit',{configurable:true,set(fl){
        Object.defineProperty(window,'IntervalFolioLit',{value:fl,configurable:true,writable:true});
        const step=fl.liveStep;
        fl.liveStep=function(...args){
          if(this.host.matches('.iv-jam-neck .udf-board'))study.board=this;
          return step.apply(this,args);
        };
      }});
    });
  }else{
    await p.addInitScript(observe);
    await p.addInitScript(instrument);
  }
  if(options.fail)await p.route('**/linear*.webp',options.fail==='corrupt'?
    r=>r.fulfill({status:200,body:'bad atlas'}):r=>r.abort());
  await p.goto(base+'index.html'+(q?'?'+q:'')+'#/jam');
  await p.waitForFunction(()=>window.IVJam?.snapshot()?.song);
  await p.evaluate(phrase);
  if(!options.flat){
    await settle(p);
    if(q && !options.fail)await p.waitForSelector('.iv-jam-neck[data-porcelain] .fo-cards',{timeout:6500});
  }else await p.waitForSelector('.iv-jam-neck .udf-n');
  await p.mouse.move(0,0);
  return p;
}
function metrics(){
  const s=study.board,jam=document.querySelector('.iv-jam').__jam;
  const rect=el=>{const {x,y,width,height}=el.getBoundingClientRect();return [x,y,width,height]};
  const painted=el=>{
    const c=getComputedStyle(el);
    return [rect(el),c.font,c.fill,c.stroke,c.strokeWidth,c.backgroundColor,c.boxShadow,c.filter,c.transform];
  };
  const gl=window.testContext,info=gl?.getExtension('WEBGL_debug_renderer_info');
  const g=info?gl.getParameter(info.UNMASKED_RENDERER_WEBGL):null;
  return {viewport:[innerWidth,innerHeight],devicePixelRatio,zoom:visualViewport.scale,cssZoom:getComputedStyle(document.documentElement).zoom,
    gpu:g,quality:['visual','audio'].map(k=>IntervalQuality.tier(k)),stats:window.afterlightStats,
    fonts:[...document.fonts].filter(f=>f.status==='loaded').map(f=>[f.family,f.weight,f.style]),
    sizes:s && {render:[s.cw,s.ch],paper:s.tFieldZ,sun:s.tSunZ,dpr:s.dpr,unit:s.unit,css:[s.W,s.H],vp:s.vp},
    camera:{fw:jam.board.fw,scroll:jam.board.scroller.scrollLeft,spacing:jam._ssDrawn},
    css:['.iv-jam-rail','.iv-jam-bar button','.iv-jam-neck .udf-board','.iv-jam-neck .udf-n-label','.iv-jam-neck .udf-string','.iv-jam-neck .udf-n-ring > *'].map(sel=>{
      const el=document.querySelector(sel);return el&&[sel,...painted(el)];
    }),buttons:[...document.querySelectorAll('.iv-jam-bar button')].map(e=>[e.dataset.k,e.innerText]),
    marks:s?.marks.map(k=>[k.id,k.lab?.textContent,s.pitchOf(k.id),k.x,k.y,k.M,k.chord,s.clay?.selected.get(k)?.id]),
    ink:s?.sheetInk?.nodes.length,rings:s?.sheetInk?.nodes.filter(n=>n.closest('.udf-n-ring')).length,
    stages:gpuLog,inkMs:s?.inkMs};
}
async function run(dir,fn,options={}){
  const server=await serve(dir);
  let browser;
  try{
    browser=await chromium.launch({channel:'chrome',headless:!options.visible,
      args:[...(!options.visible?['--mute-audio']:[]),options.flat?'--disable-webgl':'--enable-unsafe-swiftshader',
        ...(options.args||[])]});
    await fn(browser,server.url);
  }finally{await browser?.close();server.close()}
}
async function bar(p,i){
  await p.evaluate(()=>{study.strikes.length=0;study.frames.length=0});
  await p.locator('[data-k="jam-bar-'+i+'"]').first().evaluate(b=>b.click());
  await settle(p);
  return p.evaluate(()=>({attacks:study.strikes,spacing:document.querySelector('.iv-jam').__jam._ssDrawn,
    events:study.frames.filter(f=>f.painted?.length).length}));
}
module.exports={run,open,metrics,bar,modes,settle,root,build};
if(require.main===module)run(process.argv[2]||root,async(browser,base)=>{
  const p=await open(browser,base,'dark',process.argv[2]?candidate:'');
  for(const mode of ['play','write']){
    if(mode==='write')await p.click('[data-k="jam-mode:write"]');
    for(let i=0;i<4;i++) console.log(mode,i,JSON.stringify(await bar(p,i)).slice(0,390));
    console.log(JSON.stringify(await p.evaluate(metrics)).slice(0,2600));
    assert.deepEqual(p.issues,[]);
  }
}).catch(e=>{console.error(e);process.exitCode=1});
