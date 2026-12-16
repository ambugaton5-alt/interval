// node walk.cjs [light|dark|both] [path-to-ffmpeg]
// Capture the compositor of the disposable PC page only. No system audio.
'use strict';
const fs=require('node:fs'),path=require('node:path'),os=require('node:os');
const assert=require('node:assert/strict');
const {spawnSync}=require('node:child_process');
const {createHash}=require('node:crypto');
const {chromium}=require('playwright');
const {serve,open}=require('./preview.cjs');

function encode(dir,log,ffmpeg){
  assert(['light','dark'].includes(log.theme));
  const file=path.join(dir,log.theme+'.mp4');
  // Use the compositor timestamps, with a 120 ms hold on the final frame.
  // An explicit time base avoids rounding individual durations to 1/25 s.
  const {times}=log;
  const frame=i=>"file '"+i+".jpg'\noption framerate 1000\n";
  const manifest=times.map((t,i)=>frame(i)+'duration '+((times[i+1]??(t+120))-t)/1000+'\n');
  fs.writeFileSync(path.join(dir,'capture.txt'),manifest.join('')+frame(times.length-1));
  function run(args){
    const proc=spawnSync(ffmpeg,['-hide_banner','-loglevel','error',...args],
      {cwd:dir,windowsHide:true,stdio:'inherit'});
    assert.equal(proc.status,0,proc.error?.message);
  }
  run(['-n','-f','concat','-safe','0','-i','capture.txt','-an','-vf','fps=30,format=yuv420p',
    '-c:v','libx264','-threads','4','-crf','15','-movflags','+faststart',file]);
  run(['-xerror','-i',file,'-f','null','-']);
  console.log(file);
}

// Sample what can be presented at each animation frame. A successful startup
// alone would miss a return to the normal renderer on the first played note.
function observe(){
  const events=[],samples=[],trace=window.porcelain;
  let last='',request,geometry=trace.board.geoSig,ink=trace.board.inkKey;
  function sample(){
    const {board,ready,active,count,lamps,spp,motionSpp,draws,scenes}=trace;
    const t=Math.round(performance.now());
    const voices=(board.faces||[]).map(a=>a.k.id).join(' ');
    if(last!==voices)events.push([t,last=voices]);
    const canvas=board.under?.nextElementSibling;
    const visible=!!(ready&&canvas?.matches('.pc-porcelain')&&canvas.checkVisibility({visibilityProperty:true})&&
      board.under.style.visibility==='hidden');
    const geoChanged=geometry!==board.geoSig,inkChanged=ink!==board.inkKey;
    geometry=board.geoSig;ink=board.inkKey;
    samples.push({t,ready,visible,count,spp,draws,scenes,geoChanged,inkChanged,wet:!!board.inkMotion,
      motionSpp,lamps,active:active.map(({id,z,gain})=>({id,z,gain}))});
    request=requestAnimationFrame(sample);
  }
  sample();
  window.endWalk=()=>{
    cancelAnimationFrame(request);
    return {events,samples,gpu:trace.gpu,error:trace.error,governor:window.IntervalLitMeter?.gave};
  };
}

async function capture(browser,url,dir,theme,hashes){
  const viewport={width:1440,height:810};
  const {page,context}=await open(browser,url,{theme,viewport});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  try{
    // Atlas uses (context tempo - 6) * 2 for the walk.
    await page.evaluate(()=>interval.context.set({tempo:94},{silent:true}));
    const button=page.locator('[data-k="at-hear"]:visible').first();
    await button.waitFor();
    await page.waitForFunction(()=>window.porcelain?.ready&&porcelain.spp===256&&porcelain.count===84&&
      interval.context.get().tempo===94,null,{timeout:60000});
    await page.evaluate(observe);
    const session=await context.newCDPSession(page),times=[];
    session.on('Page.screencastFrame',f=>{
      fs.writeFileSync(path.join(dir,times.length+'.jpg'),Buffer.from(f.data,'base64'));
      times.push(f.metadata.timestamp*1000);
      session.send('Page.screencastFrameAck',{sessionId:f.sessionId}).catch(()=>{});
    });
    await session.send('Page.startScreencast',{format:'jpeg',quality:96,everyNthFrame:1});
    await page.waitForTimeout(300);
    const start=await page.evaluate(()=>performance.now());
    await button.click();
    await page.mouse.move(0,0);
    await page.waitForTimeout(8200);
    await session.send('Page.stopScreencast');
    const audit=await page.evaluate(()=>window.endWalk());
    const {samples,events}=audit;
    const active=samples.filter(f=>f.visible&&f.active.some(v=>v.gain>.01));
    const lit=active.filter(f=>f.lamps.length);
    const summary={theme,frames:times.length,seconds:(times.at(-1)-times[0])/1000,events:events.length,
      sampled:samples.length,active:active.length,lit:lit.length,litNotes:new Set(lit.flatMap(f=>f.lamps)).size,
      fallback:samples.filter(f=>!f.visible||f.count!==84).length,minSpp:Math.min(...samples.map(f=>f.spp)),
      fallbackWet:samples.filter(f=>!f.visible&&f.wet).length,wet:samples.filter(f=>f.wet).length,
      geometryChanges:samples.filter(f=>f.geoChanged).length,printChanges:samples.filter(f=>f.inkChanged).length,
      motionSpp:[...new Set(active.map(f=>f.motionSpp))].sort((a,b)=>a-b),
      scenes:samples.at(-1).scenes-samples[0].scenes,draws:samples.at(-1).draws-samples[0].draws};
    const log={theme,viewport,chrome:browser.version(),hashes,start,bpm:176,errors,summary,
      times:times.map(t=>Math.round(t-times[0])),...audit};
    console.log(summary);
    fs.writeFileSync(path.join(dir,theme+'.json'),JSON.stringify(log,null,2)+'\n');
    return log;
  }finally{await context.close()}
}

async function run(mode='both',ffmpeg=process.env.FFMPEG||'ffmpeg'){
  assert(['light','dark','both'].includes(mode));
  const root=fs.mkdtempSync(path.join(os.tmpdir(),'iv-porcelain-walk-'));
  console.log(root);
  const server=await serve();
  const logs=[];
  let browser;
  try{
    const hashes={};
    for(const file of ['index.html','porcelain-pc.js','folio-studio.js','folio-lit.js','lenses.js']){
      hashes[file]=createHash('sha256').update(fs.readFileSync(path.join(server.dir,file))).digest('hex');
    }
    console.log('porcelain-pc.js',hashes['porcelain-pc.js']);
    browser=await chromium.launch({channel:'chrome',args:['--mute-audio']});
    for(const theme of mode==='both'?['light','dark']:[mode]){
      const dir=path.join(root,theme);
      fs.mkdirSync(dir);
      const log=await capture(browser,server.url,dir,theme,hashes);
      encode(dir,log,ffmpeg);
      logs.push(log);
    }
  }finally{
    try{await browser?.close()}finally{server.close()}
  }
  // Failed runs are still useful evidence. Check after both videos exist.
  for(const {theme,summary,events,errors,error} of logs){
    assert.deepEqual(errors,[]);
    assert(!error&&summary.frames>30&&events.length>=12&&summary.litNotes>=2&&summary.draws>0);
    assert.equal(summary.fallback,0,theme+' trace missing during playback');
    assert.equal(summary.minSpp,256,theme+' resting sheet lost samples during playback');
    assert.equal(summary.scenes,0,theme+' resting sheet reset during playback');
    assert.equal(summary.lit,summary.active,theme+' active voices without light');
  }
}
run(...process.argv.slice(2)).catch(error=>{console.error(error);process.exitCode=1});
