'use strict';
// Look at the real canvas before and after returning to a chord. Compare
// both the first paired eight samples and the entire 256-sample exposure.
const assert=require('node:assert/strict');
const {withBrowser,openNeck}=require('../performance/pc/studio/changes.cjs');
const {settledNeck}=require('../performance/pc/jam.cjs');
async function loop(){
  const r=porcelain,s=pc.board,j=pc.jam,canvas=s.under.nextElementSibling;
  const read=document.createElement('canvas');
  read.width=canvas.width;read.height=canvas.height;
  const ctx=read.getContext('2d',{willReadFrequently:true});
  const rows=[];
  async function capture(){
    ctx.drawImage(canvas,0,0);
    const bytes=ctx.getImageData(0,0,read.width,read.height).data;
    const digest=await crypto.subtle.digest('SHA-256',bytes);
    return Array.from(new Uint8Array(digest)).map(b=>b.toString(16).padStart(2,'0')).join('');
  }
  const tick=()=>new Promise(requestAnimationFrame);
  async function next(chord,side){
    const start=r.scenes,hits=r.historyHits,deadline=performance.now()+15000;
    r.side=side;
    j.pos.chord=chord;
    j.paintChord();
    const row={chord,side};
    do{
      await tick();
      if(performance.now()>deadline||r.traceError||r.board!==s||r.mode!=='path-traced'||r.traceWeight!==1)
        throw Error('Lost the live Jam trace '+JSON.stringify([r.traceError,r.spp,start,r.scenes,chord]));
      if(r.scenes===start)continue;
      row.first??=r.spp;
      if(r.spp===8&&!row.control)row.control=capture();
      if(r.spp===256)break;
    }while(true);
    row.hit=r.historyHits-hits;
    row.bytes=r.historyBytes;
    row.control=await row.control;
    row.full=await capture();
    rows.push(row);
  }
  await next(1,-1);
  await next(2,-1);
  await next(1,-1);
  await next(2,1);
  await next(1,1);
  return rows;
}
withBrowser(async(browser,url)=>{
  const {page,errors,gpu}=await openNeck(browser,url,{day:process.argv.includes('--day'),still:true,preview:false});
  try{
    await page.waitForFunction(settledNeck,true,{timeout:135000});
    const rows=await page.evaluate(loop);
    console.log(gpu,rows.map(({control,full,...row})=>({...row,eight:control?.slice(0,12),full:full.slice(0,12)})));
    assert.deepEqual(errors,[]);
    assert.deepEqual(rows.map(r=>r.hit),[0,0,1,0,0]);
    assert.deepEqual(rows.map(r=>r.first),[4,4,8,4,4]);
    assert(rows.every(row=>row.control&&row.bytes<=72*1024*1024));
    for(const key of ['control','full']){
      assert.equal(rows[0][key],rows[2][key],'Returning chord differs at '+key);
      assert.notEqual(rows[0][key],rows[1][key],'Failed to replace the old chord');
      assert.notEqual(rows[2][key],rows[4][key],'The new light did not reach the board');
    }
  }finally{await page.close()}
}).catch(e=>{console.error(e);process.exitCode=1});
