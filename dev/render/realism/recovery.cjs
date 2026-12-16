'use strict';
// Exercise the actual 84-piece Neck, where all three finishes are defined.
// The historical Jam fixture's count of glass-only faces belongs to its study.
const {run}=require('../truth/set-1121/afterlight/session.cjs');
const {open,site}=require('./capture.cjs');
const assert=require('node:assert/strict');
const {PNG}=require('pngjs');
async function test(browser,url,theme,finish){
  const c=await open(browser,url,theme,finish);
  const {page:p,b}=c;
  try{
    const pixels=async()=>PNG.sync.read(await b.screenshot()).data;
    const original=await pixels();
    const digest=c.meta.room.sha256;
    await p.evaluate(()=>{
      window.loss=roomGL.getExtension('WEBGL_lose_context');
      loss.loseContext();
    });
    await p.waitForFunction(()=>!neck.ready&&!neck.host.hasAttribute('data-porcelain'));
    const flat=await b.evaluate(el=>{
      const ids=[...el.querySelectorAll('.udf-n:not(.m-was)')].filter(n=>n.dataset.label);
      return [ids.length,ids.filter(n=>{
        const e=n.querySelector('.udf-n-label'),s=getComputedStyle(e);
        return e.textContent&&s.visibility!=='hidden'&&s.display!=='none'&&s.opacity!=='0';
      }).length,el.querySelectorAll('[data-glaze]').length];
    });
    assert.deepEqual(flat,[84,84,0]);
    await p.evaluate(()=>loss.restoreContext());
    await p.waitForFunction(()=>neck.ready&&neck.clayDrawn?.size===84&&boundLevels()[0]===512);
    await p.evaluate(async()=>{for(let i=0;i<6;i++)await new Promise(requestAnimationFrame)});
    assert.equal(await p.evaluate(()=>afterlightStats.sha256),digest);
    const restored=await pixels();
    assert.equal(restored.length,original.length);
    let count=0,peak=0;
    for(let i=0;i<original.length;i++)if(restored[i]!==original[i]){
      count++;peak=Math.max(peak,Math.abs(restored[i]-original[i]));
    }
    console.log(theme,finish,'84 flat labels, 84 glazed after restoration',{count,peak});
    assert(peak<=1);
  }finally{await c.close()}
}
run(site,async(browser,url)=>{
  for(const theme of ['light','dark'])for(const finish of ['control','satin','soft'])await test(browser,url,theme,finish);
}).catch(e=>{console.error(e);process.exitCode=1});
