// Hold the renderer until well after the first DOM rescan. The Jam chart
// should remain usable, and its first measured surface must still get cards.
'use strict';
const assert=require('node:assert/strict');
const {root,run}=require('../../truth/set-1121/afterlight/session.cjs');
const {profile,phoneSize}=require('../../truth/set-1121/jam/preview.cjs');
const {observe}=require('../../truth/set-1121/jam/check.cjs');
run(process.argv[2]||root,async(browser,url)=>{
  for(const missing of [false,true]){
    const p=await browser.newPage({...phoneSize,serviceWorkers:'block'});
    const issues=[];
    p.on('pageerror',e=>issues.push(e.message));
    await p.addInitScript(profile,{phone:true,theme:'light',tier:'high'});
    await p.addInitScript(observe);
    let release;
    const hold=new Promise(resolve=>{release=resolve});
    try{
      await p.route('**/folio-studio.js*',async r=>{await hold;await r.continue()});
      if(missing)await p.route('**/linear*.webp',r=>r.abort());
      await p.goto(url+'index.html#/jam',{waitUntil:'domcontentloaded'});
      await p.waitForSelector('.iv-jam-neck .udf-n');
      await p.evaluate(async()=>{
        // A mutation after the board exists exercises the 100 ms rescan.
        document.body.appendChild(document.createComment('late room'));
        await new Promise(done=>setTimeout(done,700));
      });
      release();
      const expected=missing?'fallback':'ready';
      try{
        await p.waitForFunction(expect=>window.afterlightStats?.state===expect &&
          study.board?.cv?.width && study.board.host.isConnected &&
          document.querySelector('.iv-jam-neck .udf-board .fo-cards'),expected,{timeout:12000});
      }catch(e){
        console.error(await p.evaluate(()=>({state:window.afterlightStats?.state,
          canvases:document.querySelectorAll('.iv-jam-neck canvas').length,
          cards:document.querySelectorAll('.iv-jam-neck .fo-cards').length})));
        throw e;
      }
      assert.deepEqual(issues,[]);
      console.log('Delayed studio with '+expected+' texture passed');
    }finally{release();await p.close()}
  }
  // First input can beat the download on a slow link. Hold the same
  // sounding face across decode and check when the room is actually used.
  const p=await browser.newPage({...phoneSize,serviceWorkers:'block'});
  const issues=[],maps=[];
  p.on('pageerror',e=>issues.push(e.message));
  await p.addInitScript(profile,{phone:true,theme:'light',tier:'standard'});
  await p.addInitScript(observe);
  let release;
  const hold=new Promise(resolve=>{release=resolve});
  try{
    await p.route('**/linear*.webp',async r=>{maps.push(r.request().url());await hold;await r.continue()});
    await p.goto(url+'index.html#/jam',{waitUntil:'domcontentloaded'});
    await p.waitForFunction(()=>window.afterlightStats?.state==='loading' && study.board?.marks.some(k=>k.glass));
    await p.evaluate(()=>{
      const s=study.board;
      s.steady=()=>[{k:s.marks.find(k=>k.glass),I:.7,lift:0}];
      s.schedule(true);
    });
    await p.waitForFunction(()=>study.board.faces?.length && !study.board.clay);
    release();
    await p.waitForFunction(()=>afterlightStats.state==='ready');
    await p.evaluate(async()=>{for(let i=0;i<5;i++)await new Promise(requestAnimationFrame)});
    assert(await p.evaluate(()=>study.board.faces.length>0 && !study.board.clay),'Finish changed during a note');
    await p.evaluate(()=>{delete study.board.steady;study.board.schedule(true)});
    await p.waitForFunction(()=>!!study.board.clay && study.board.host.hasAttribute('data-porcelain'));
    for(const dark of [true,false]){
      await p.evaluate(dark=>{document.querySelector('.iv').dataset.theme=dark?'dark':'light'},dark);
      await p.waitForFunction(dark=>!!study.board.night===dark && !!study.board.clay && afterlightStats.state==='ready',dark);
    }
    assert.equal(maps.length,2);
    assert.equal(new Set(maps).size,2);
    assert.deepEqual(issues,[]);
    console.log('First sounding face stable across download, one map per room');
  }finally{release();await p.close()}
}).catch(e=>{console.error(e);process.exitCode=1});
