'use strict';
// Native captures of the local application in new profiles. For a second
// edition, INK_BASE supplies the original HTML, Folio CSS, Lit and optics.
const assert=require('node:assert/strict'), fs=require('node:fs'), path=require('node:path');
const {chromium}=require('playwright');
const {root,serve}=require('../../../../render/truth/set-1121/jam/build.cjs');
const base=process.env.INK_BASE, edition=base?'before':'after';
const out=process.env.INK_OUT||__dirname;
const routes={
  neck:'fretboard/shapes?box=all&tones=roles&chord=4&seams=none',
  study:'fretboard/explain?demo=D05&step=2',
  jam:'jam'
};
async function capture(browser,url,room,scene){
  const study=scene==='study';
  const p=await browser.newPage({viewport:study?{width:1366,height:768}:{width:1680,height:942},
    deviceScaleFactor:1,serviceWorkers:'block',reducedMotion:study?'reduce':'no-preference'});
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  p.on('console',m=>{if(/shader error|GL_INVALID|surface off:|not compiled/i.test(m.text()))errors.push(m.text())});
  const name=edition+'-'+room+'-'+scene, file=suffix=>path.join(out,name+suffix+'.png');
  try {
    await p.addInitScript(theme=>{
      localStorage.setItem('interval.tour.v1','done');
      localStorage.setItem('interval.prefs.v1',JSON.stringify({theme,labels:'notes'}));
      localStorage.setItem('interval.quality.visual','high');
    },room);
    if(base)for(const [key,type] of [['index.html','text/html'],['folio.css','text/css'],
      ['folio-lit.js','application/javascript'],['optics/folio.js','application/javascript']]){
      await p.route('**/'+key+'*',r=>r.fulfill({path:path.resolve(base,key),contentType:type}));
    }
    await p.goto(url+'index.html#/'+routes[scene],{waitUntil:'domcontentloaded'});
    const board=p.locator('.udf-board:visible').first();
    await board.scrollIntoViewIfNeeded();
    await p.evaluate(()=>document.fonts.ready.then(()=>true));
    const ready=()=>p.waitForFunction(()=>{
      const t=window.porcelain;
      if(t?.error||t?.traceError)throw Error(t.error||t.traceError);
      return t?.mode==='path-traced'&&t.spp===256&&!t.board.inkMotion;
    },null,{timeout:130000});
    await ready();
    if(scene==='neck'){
      // Pin only the illustration clock. The production press writes each
      // partial path and the real camera develops it, including its light.
      const tick=ms=>p.evaluate(async age=>{
        Object.defineProperty(document.timeline,'currentTime',{configurable:true,value:1000+age});
        for(let i=0;i<4;i++)await new Promise(requestAnimationFrame);
      },ms);
      await tick(0);
      await p.evaluate(()=>IntervalFretboardState.set({octaves:true}));
      await tick(0);
      const box=await board.boundingBox();
      const clip={x:Math.round(box.x)+434,y:Math.round(box.y)+53,width:364,height:204};
      if(room==='dark'){
        for(let i=0;i<=11;i++){
          await tick(20*i);
          const progress=await p.evaluate(()=>{
            const t=porcelain, a=t.board.inkMotion;
            return [t.mode,a?.fresh.size,a?.t];
          });
          assert(progress[0]==='path-traced'&&progress[1]>0&&progress[2]===1000+i*20,JSON.stringify(progress));
          await p.screenshot({clip,path:file('-'+i)});
        }
      }
      await tick(340);
      await ready();
      const arcs=await board.locator('.fb-octave-arc[data-sheet-ink]').count();
      const outlines=await board.locator('.udf-n.is-available.s-sq .udf-n-shape').evaluateAll(
        a=>a.filter(n=>getComputedStyle(n).stroke!=='none').length);
      console.log(name,{arcs,outlines});
      assert(arcs>0);
      if(!base)assert(outlines>0);
    }
    if(study)assert(await p.evaluate(()=>!!porcelain.board.study));
    await board.screenshot({path:file('')});
    assert.deepEqual(errors,[]);
    console.log(name,await p.evaluate(()=>[porcelain.mode,porcelain.spp,porcelain.count]));
  } finally {await p.close()}
}
(async()=>{
  fs.mkdirSync(out,{recursive:true});
  const server=await serve(root);
  const browser=await chromium.launch({channel:'chrome',args:['--mute-audio']});
  try{
    for(const scene of Object.keys(routes)){
      if(process.argv[2]&&process.argv[2]!==scene)continue;
      for(const room of ['dark','light'])await capture(browser,server.url,room,scene);
    }
  }finally{await browser.close();server.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
