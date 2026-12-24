'use strict';
const {chromium}=require('playwright');
const {profile,phoneSize}=require('../jam/preview.cjs');
const {serve,root}=require('../jam/build.cjs');
function observe() {
  const study = window.study = {frames:[], strikes:[]};
  let current;
  Object.defineProperty(window,'IntervalFolioLit',{configurable:true,get(){return current},set(fl) {
    current=fl; // Keep observing when a touch device loads the studio on demand.
    const {liveStep,cards} = fl;
    fl.liveStep = function(...args) {
      if (this.host.matches('.iv-jam-neck .udf-board') && this !== study.board) {
        study.board = this;
        const strike = this.strike;
        this.strike = function(ids, opts) {
          const result = strike.call(this,ids,opts);
          study.strikes.push(ids.map(id=>({id,midi:this.pitchOf(id),at:this.t0.get(id)})));
          return result;
        };
      }
      return liveStep.apply(this,args);
    };
    fl.cards = function(gl,P,s,canvas,sy,night,act) {
      const result = cards.apply(this,arguments);
      if (s === study.board) {
        study.frames.push({lamps:act.map(a=>a.k.id),faces:s.faces.map(a=>[a.k.id,a.I,a.lift,a.swell]),
          painted:result && s.faces.filter(a=>result.has(a.k)).map(a=>a.k.id)});
      }
      return result;
    };
  }});
}
async function settle(p) {
  await p.waitForFunction(() => {
    const s = study.board;
    return s?.ready && s.host.isConnected && s.cv?.width && document.fonts.status === 'loaded' &&
      !s.host.getAnimations({subtree:true}).some(a => a.playState === 'running' && a.effect.getTiming().iterations !== Infinity);
  });
  await p.evaluate(async () => {
    for (let i=0;i<5;i++) await new Promise(requestAnimationFrame);
  });
}

async function phrase() {
  const B = IntervalBand, jam = document.querySelector('.iv-jam').__jam;
  await B.ensureRigs();
  B.setPrefs({style:'rock',room:.35,moments:'off'});
  const id = B.newSong('loop',{bars:['I','IV','iv','I'],tempo:120,one:true});
  const song = structuredClone(B.songs[id]);
  song.seed = 21;
  song.reverb = 'room';
  Object.assign(song.band.gtr,{on:true,part:'strum',voice:'crunch',vol:.65});
  B.saveSong(id,song);
  jam.openSong(id,{quiet:true});
  jam.st.countIn = false;
  B.setRig('british_crunch');
}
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
module.exports={run,open,settle,root};
