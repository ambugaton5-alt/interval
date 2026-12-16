'use strict';
const {run,open,modes,settle,build}=require('./session.cjs');
const {snapshot}=require('../jam/build.cjs');
const path=require('node:path'),fs=require('node:fs'),assert=require('node:assert/strict');
async function cadence(){
  const s=study.board,ids=[...s.clay.selected.keys()].filter(k=>k.glass).slice(0,16).map(k=>k.id);
  if(ids.length!==16)throw Error('Expected 16 faces, found '+ids.length);
  const lights=s.lights;
  s.strike(ids,{tap:true,gap:0,amp:.9,tau:.72});
  const now=s.t0.get(ids[0]);s.lights=function(){return lights.call(this,now+180)};
  for(const id of ids.slice(6))s.amp.set(id,.35);
  const draw=async()=>{
    study.frames=[];
    s.schedule(false);
    await new Promise(requestAnimationFrame);await new Promise(requestAnimationFrame);
    return study.frames.at(-1);
  };
  const full=await draw(),a=s.cv.toDataURL();
  s.t0.delete(ids[15]);
  const release=await draw(),changed=s.cv.toDataURL()!==a;
  s.t0.set(ids[15],now);
  const repeat=await draw(),restored=s.cv.toDataURL()===a;
  s.amp.set(ids[14],1.15);
  const rotated=await draw();
  s.t0.clear();s.tOff.clear();s.amp.clear();s.tapIds.clear();s.tau.clear();
  s.lights=lights;
  const silent=await draw();
  return {full,release,repeat,rotated,changed,restored,silent};
}
async function visible(p){
  return p.evaluate(()=>{
    const board=document.querySelector('.iv-jam-neck .udf-board');
    const marks=[...board.querySelectorAll('.udf-n:not(.m-was)')].filter(n=>n.dataset.label);
    const printed=board.querySelectorAll('[data-sheet-ink]').length;
    const labels=marks.filter(n=>{
      const e=n.querySelector('.udf-n-label'),cs=e&&getComputedStyle(e);
      return cs&&e.textContent&&cs.display!=='none'&&cs.visibility!=='hidden'&&cs.filter!=='opacity(0)';
    }).length;
    return {count:marks.length,labels,printed,lit:board.classList.contains('ivl-lit'),
      drawn:board.querySelectorAll('[data-glaze]').length,canvases:board.querySelectorAll('canvas').length};
  });
}
async function resources(p){
  return p.evaluate(()=>{
    const gl=window.testContext,s=study.board,lost=gl.isContextLost();
    const handles=['tPaper','tMask','tSdf','tInk','tSun','tField'];
    return {lost,retained:handles.filter(k=>s[k]),
      valid:lost?[]:handles.filter(k=>s[k] && gl.isTexture(s[k])),
      uploads:afterlightStats.uploads.length,failed:!!s.clayFailed,
      error:lost?null:gl.getError()};
  });
}
async function check(dir,out){
  fs.mkdirSync(out);
  const r={inputs:snapshot(dir,['index.html','folio-lit.js','gesture.js','fb.js','folio.css'])};
  const shot=async(p,key)=>{await p.screenshot({path:path.join(out,key+'.png')});r[key]=await visible(p)};
  const options={size:[412,749]};
  await run(dir,async(browser,url)=>{
    for(const theme of ['light','dark']){
      const p=await open(browser,url,theme,modes.candidate,options);
      await p.click('[data-k="jam-mode:write"]');
      await settle(p);
      const d=r['dense-'+theme]=await p.evaluate(cadence);
      assert.equal(d.full.lamps.length,6);assert.equal(d.full.painted.length,16);
      assert.equal(d.release.painted.length,15);assert.deepEqual(d.repeat,d.full);
      assert(d.changed && d.restored);assert.equal(d.silent.faces.length,0);
      assert.notDeepEqual(d.rotated.lamps,d.full.lamps);
      assert.deepEqual([...d.rotated.painted].sort(),[...d.full.painted].sort());
      const before=r['before-'+theme]=await resources(p);
      assert.equal(before.valid.length,6);
      assert.equal(before.error,0);
      await p.evaluate(()=>{
        const gl=window.testContext;
        window.loss=gl.getExtension('WEBGL_lose_context');
        if(!loss)throw Error('No WEBGL_lose_context support');
        loss.loseContext();
      });
      await p.waitForFunction(()=>!study.board.ready && !document.querySelector('.iv-jam-neck [data-porcelain]'));
      await shot(p,'loss-'+theme);
      const loss=r['loss-'+theme];assert(loss.labels>=10 && !loss.lit && !loss.drawn);
      loss.resources=await resources(p);
      assert(loss.resources.lost);
      assert.deepEqual(loss.resources.retained,[],'Stale WebGL textures after loss');
      await p.evaluate(()=>loss.restoreContext());
      await p.waitForSelector('.iv-jam-neck[data-porcelain] .fo-cards');
      await settle(p);
      await shot(p,'restored-'+theme);
      const restored=r['restored-'+theme];
      restored.resources=await resources(p);
      assert(restored.lit && restored.drawn>=16 && restored.printed>0);
      assert.deepEqual(restored.resources,{...before,uploads:before.uploads+1});
      assert.deepEqual(p.issues,[]);await p.close();
      const fail=theme==='dark'?'corrupt':'missing';
      const fallback=await open(browser,url,theme,modes.candidate,{...options,fail,motion:'reduce'});
      await fallback.waitForFunction(()=>afterlightStats.state==='fallback');
      await shot(fallback,fail);
      const f=r[fail];f.reason=await fallback.evaluate(()=>afterlightStats.reason);
      assert(f.lit && f.drawn===0 && f.printed>0);
      if(fail==='corrupt')assert.match(f.reason,/checksum/);
      assert.deepEqual(fallback.issues,[]);
      await fallback.close();
      console.log(theme,'six lamps, 16 faces, release, context restore,',fail);
    }
  });
  await run(dir,async(browser,url)=>{
    for(const theme of ['light','dark']){
      const p=await open(browser,url,theme,modes.candidate,{flat:true,...options});
      await p.click('[data-k="jam-mode:write"]');
      await p.waitForFunction(()=>document.fonts.status==='loaded');
      await shot(p,'fallback-'+theme);
      assert(r['fallback-'+theme].labels>=10 && !r['fallback-'+theme].lit);
      await p.close();
    }
  },{flat:true});
  fs.writeFileSync(path.join(out,'report.json'),JSON.stringify(r,null,2));
}
check(process.argv[2]||build().dir,path.resolve(__dirname,process.argv[3]||'recovery')).catch(e=>{console.error(e);process.exitCode=1});
