// Real Jam playback, no synthetic animation clock. Run from the checkout root.
'use strict';
const assert = require('node:assert/strict');
const {chromium} = require('playwright');
const {root, serve} = require('../../../render/truth/set-1121/jam/build.cjs');
const {init, setup, settledNeck} = require('../jam.cjs');

// In stress runs repeat just the moving path pass into its scratch tile.
// Each draw reads the same source, overwrites the same tile and runs before
// the one normal unpack. Never resubmit the display, advance the audio
// clock, change the resting work or pretend a GPU fence is complete.
function stress(copies) {
  const gl=WebGL2RenderingContext.prototype;
  const {getUniformLocation,uniform1i,useProgram,drawArrays}=gl;
  const passes=new WeakMap(),moving=new WeakSet(),current=new WeakMap();
  gl.getUniformLocation=function(program,name){
    const location=getUniformLocation.apply(this,arguments);
    if(location&&name==='pass')passes.set(location,program);
    return location;
  };
  gl.uniform1i=function(location,value){
    const program=passes.get(location);
    if(program)(value<0?moving.add(program):moving.delete(program));
    return uniform1i.apply(this,arguments);
  };
  gl.useProgram=function(program){
    current.set(this,program);
    return useProgram.apply(this,arguments);
  };
  gl.drawArrays=function(){
    if(pc.test&&moving.has(current.get(this))){
      for(let i=1;i<copies;i++)drawArrays.apply(this,arguments);
      pc.test.extraDraws=(pc.test.extraDraws||0)+copies-1;
    }
    return drawArrays.apply(this,arguments);
  };
}

async function openNeck(browser, url, {day, preview, before, optics, stylesheet, still, copies=1, startup} = {}) {
  const page = await browser.newPage({viewport:{width:3440,height:1440}, deviceScaleFactor:1,
    serviceWorkers:'block', reducedMotion:still?'reduce':'no-preference'});
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.addInitScript(init,{visual:'high',audio:'standard',theme:day?'light':'dark'});
  if(copies>1)await page.addInitScript(stress,copies);
  if(startup)await page.addInitScript(startup);
  if (before) await page.route('**/index.html*', r=>r.fulfill({path:before,contentType:'text/html'}));
  if (stylesheet) await page.route('**/jam.css*', r=>r.fulfill({path:stylesheet,contentType:'text/css'}));
  if (optics) await page.route('**/optics/folio.js*', r=>r.fulfill({path:optics,contentType:'application/javascript'}));
  await page.goto(url+'index.html#/jam',{waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>window.IVJam?.snapshot()?.song && pc.board?.ready);
  await page.evaluate(setup,['I','IV','V','I']);
  await page.evaluate(async enabled=>{
    const B=IntervalBand, j=pc.jam;
    j.st.repeat='section';
    j.st.preview=enabled;
    j.render();
    await B.ensureSounds(B.buildSong(j.song(),{}).band,15000,'british_crunch');
    await document.fonts.ready;
  }, !!preview);
  const gpu=await page.evaluate(()=>pc.gpu);
  assert(gpu && !/SwiftShader|llvmpipe|Basic Render Driver/i.test(gpu), 'Hardware WebGL required');
  return {page,gpu,errors};
}

async function withBrowser(run) {
  const server=await serve(root);
  let browser;
  try {
    browser=await chromium.launch({channel:'chrome',headless:true,args:['--mute-audio']});
    await run(browser,server.url);
  } finally {
    await browser?.close();
    server.close();
  }
}

// Compare scheduled guitar attacks to what actually reached this neck's
// live lamp list. Some identical chords straddle the section boundary.
function track(seconds) {
  const t=IntervalBand.transport, j=pc.jam, send=t.send, queued=new Set(), projected=new Set();
  const stats=()=>t.ctx?.playbackStats || t.ctx?.playoutStats;
  const heap=()=>Math.round(performance.memory?.usedJSHeapSize/1048576)||null;
  const key=(f,s,n)=>f+' '+s+' '+n;
  const data=pc.test={gaps:[],changes:[],heap:[],fallback:0,wet:0,lit:0,maxLamps:0,pauses:[],
    previews:0,previewResets:0};
  let start, last, chord, measure, underrun, until, minute=0, upcoming=false, priorSpp;
  t.send=function(msg){
    if(t.playing && msg.type==='events'){
      if(until===undefined){
        until=t.startFrame+Math.round((seconds-.25)*t.sr);
        underrun=stats()?.underrunDuration;
      }
      for(const e of msg.list)if(e.inst==='gtr'&&e.k==='pluck'&&e.f<until)
        queued.add(key(e.f,e.s,e.n));
    }
    return send.apply(this,arguments);
  };
  pc.observe=(s,active,trace)=>{
    if(!t.playing||!s.nib||!trace)return;
    for(const a of s.nib.voices.values()){
      if(a.drive && trace.lamps.includes(a.drive.id) && active.some(x=>x.k.id===a.drive.id&&x.I>0))
        projected.add(key(Math.round(a.at*t.sr),a.s,a.pitch));
    }
  };
  function frame(now){
    const r=porcelain;
    if(r.error||r.traceError||r.lost||(!t.playing&&start!=null)){
      data.error=String(r.traceError||r.error||'Lost context or stopped playback');
      return;
    }
    // The scheduler advances startFrame before the previous pass has
    // finished sounding. Only wait for that clock on the very first bar.
    if(!t.playing||(start==null&&t.nowFrame()<t.startFrame))return requestAnimationFrame(frame);
    if(start==null)start=now;
    if(last!=null){
      data.gaps.push(now-last);
      if(now-last>=80 && data.pauses.length<12)
        data.pauses.push([Math.round(now-start),Math.round(now-last),j.pos.chord,r.spp]);
    }
    last=now;
    const ms=now-start;
    if(ms>=minute*60000){
      data.heap.push(heap());
      minute++;
    }
    if(r.board!==pc.board||r.mode!=='path-traced'||r.traceWeight!==1)data.fallback++;
    if(pc.board.inkMotion)data.wet++;
    if(r.lamps.length)data.lit++;
    data.maxLamps=Math.max(data.maxLamps,r.lamps.length);
    if(chord!==j.pos.chord){
      chord=j.pos.chord;
      measure=null;
    }else if(j.lookahead){
      if(!upcoming)data.previews++;
      if(r.spp<priorSpp)data.previewResets++;
    }
    upcoming=!!j.lookahead;
    priorSpp=r.spp;
    if(!measure&&(r.spp===4||r.spp===8&&r.historyHits>(data.resumed||0))){
      data.resumed=r.historyHits||0;
      data.historyBytes=r.historyBytes||0;
      measure={at:Math.round(ms),chord,first:r.spp};
      data.changes.push(measure);
    }
    if(measure)for(const n of [8,16,32]){
      if(r.spp>=n && measure[n]==null)measure[n]=Math.round(ms)-measure.at;
    }
    if(ms<seconds*1000)return requestAnimationFrame(frame);
    data.missing=[...queued].filter(k=>!projected.has(k));
    data.attacks=queued.size;
    data.underrunMs=underrun==null?null:Math.round(1000*(stats().underrunDuration-underrun));
    data.seconds=Math.round(ms/1000);
  }
  requestAnimationFrame(frame);
}

function timeStartup() {
  const times=window.startupTimes={};
  function sample(){
    const v=window.porcelain;
    if(v?.ready&&v.board===window.pc?.board&&v.board?.host.isConnected){
      const ms=Math.round(performance.now());
      if(v.mode==='precomputed')times.prepared??=ms;
      if(v.mode==='path-traced'){
        times.first??=ms;
        times.link=Math.round(v.traceLinkMs);
        if(v.traceWeight===1)times.full??=ms;
        if(v.spp===256){times.settled=ms;return}
      }
    }
    requestAnimationFrame(sample);
  }
  requestAnimationFrame(sample);
}

function stats(values) {
  const sorted=values.filter(Number.isFinite).sort((a,b)=>a-b);
  if(!sorted.length)return null;
  const at=q=>+sorted[Math.ceil(q*sorted.length)-1].toFixed(1);
  return {count:sorted.length,median:at(.5),p95:at(.95),max:at(1)};
}

async function changes(browser,url) {
  const args=process.argv.slice(2), day=args.includes('--day'), preview=!args.includes('--no-preview');
  const delayed=args.includes('--delayed');
  const copies=args.includes('--stress')?3:1;
  const seconds=args.includes('--soak')?1800:args.includes('--minute')?60:16;
  const base=args.includes('--baseline')&&process.env.STUDIO_BASE;
  if(args.includes('--baseline'))assert(base,'Set STUDIO_BASE to the frozen Studio build');
  const startup=args.includes('--startup');
  const {page,errors,gpu}=await openNeck(browser,url,{day,preview,copies,startup:startup&&timeStartup,
    before:base&&base+'/index.html',optics:base&&base+'/optics/folio.js',stylesheet:base&&base+'/jam.css'});
  await page.waitForFunction(settledNeck,true,{timeout:100000});
  if(startup){
    await page.waitForFunction(()=>startupTimes.settled);
    const ms=await page.evaluate(()=>startupTimes);
    console.log(JSON.stringify({gpu,day,baseline:!!base,ms}));
    assert.deepEqual(errors,[]);
    assert(ms.link>0&&ms.prepared<ms.first&&ms.first<=ms.full&&ms.full<=ms.settled);
    return;
  }
  const positions=await page.evaluate(()=>{
    const board=pc.board.host;
    const dots=[...board.querySelectorAll('.udf-n.is-small')];
    const rings=[...board.querySelectorAll('.udf-n.r-next')];
    return {dots:dots.length,rings:rings.length,
      invalid:dots.some(el=>!el.matches('.k-ghost')||el.__n?.label||el.__n?.ring)||
              rings.some(el=>el.matches('.is-small')||!el.__n?.label)};
  });
  assert(positions.dots&&!positions.invalid&&!!positions.rings===preview,
    'Context dots or upcoming note labels changed '+JSON.stringify(positions));
  // Deterministically delay the first poll of each new fence. This never
  // signals unfinished GPU work or changes the audio clock. Keep it out
  // of timing runs. A fresh fence per draw would starve every strip here.
  if(delayed)await page.evaluate(()=>{
    const gl=pc.board.under.nextElementSibling.getContext('webgl2');
    const poll=gl.clientWaitSync.bind(gl), seen=new WeakSet();
    gl.clientWaitSync=(f,flags,timeout)=>{
      if(timeout===0&&!seen.has(f)){seen.add(f);return gl.TIMEOUT_EXPIRED}
      return poll(f,flags,timeout);
    };
  });
  await page.evaluate(track,seconds);
  await page.locator('[data-k=jam-play]:visible').first().click();
  console.log(JSON.stringify({gpu,day,preview,seconds,positions,delayed,copies,baseline:!!base}));
  const progress=setInterval(async()=>{
    try{
      console.log(await page.evaluate(()=>({minutes:pc.test.heap.length-1,frames:pc.test.gaps.length,
        changes:pc.test.changes.length,fallback:pc.test.fallback,heap:pc.test.heap.at(-1)})));
    }catch{} // A progress read can race the final browser close.
  },300000);
  try{
    await page.waitForFunction(()=>pc.test.seconds||pc.test.error,null,{polling:1000,timeout:(seconds+20)*1000});
  }finally{clearInterval(progress)}
  const {gaps,changes,missing,...rest}=await page.evaluate(()=>pc.test);
  assert(!rest.error,rest.error);
  const complete=changes.filter(c=>c.at<seconds*1000-1600);
  const sample=n=>stats(complete.map(c=>c[n]));
  console.log(JSON.stringify({...rest,errors,missing:missing.length,frames:stats(gaps),
    changes:complete.length,eight:sample(8),sixteen:sample(16),thirtyTwo:sample(32),
    lateEight:complete.filter(c=>!(c[8]<=500)).length,lateSixteen:complete.filter(c=>!(c[16]<=1200)).length,
    slowest:complete.toSorted((a,b)=>(b[16]??Infinity)-(a[16]??Infinity)).slice(0,3)}));
  assert.deepEqual(errors,[]);
  assert.equal(rest.fallback,0);
  if(copies>1)assert(rest.extraDraws>0,'No additional GPU work was submitted');
  assert.equal(rest.previewResets,0,'Preview interrupted the resting trace');
  if(preview)assert(rest.previews,'Missing upcoming notes');
  assert(rest.wet&&rest.lit&&rest.attacks&&rest.maxLamps<=6);
  assert(complete.length>=seconds/4,'Missing chord changes');
  assert(complete.every(c=>c[8]!=null&&c[16]!=null),'Stalled convergence');
  assert(!(rest.historyBytes>72*1024*1024),'Unbounded Jam history');
  assert.equal(missing.length,0,'Unlit guitar attacks');
  assert(!rest.underrunMs,'Audio underrun');
}
module.exports={withBrowser,openNeck};
if(require.main===module)withBrowser(changes).catch(e=>{console.error(e);process.exitCode=1});
