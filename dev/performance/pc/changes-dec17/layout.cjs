// Synchronous layout attribution only. Playback timings belong in jam_frames.cjs.
'use strict';
const {chromium}=require('playwright');
const {serve,root}=require('../../../render/truth/set-1121/jam/build.cjs');
const {init,setup}=require('../jam.cjs');
async function run(){
  const server=await serve(process.env.INK_DIR||root);
  let browser;
  try {
    browser=await chromium.launch({channel:'chrome',args:['--mute-audio']});
    const page=await browser.newPage({viewport:{width:3440,height:1440},serviceWorkers:'block'});
    await page.addInitScript(init,{visual:'standard',audio:'standard',theme:'dark'});
    await page.goto(server.url+'index.html#/jam');
    await page.waitForFunction(()=>window.IVJam?.snapshot()?.song);
    await page.evaluate(setup,['I','IV','V','I']);
    await page.evaluate(()=>document.fonts.ready.then(()=>true));
    await page.waitForTimeout(900);
    const result=await page.evaluate(async()=>{
      const jam=pc.jam;
      jam.view.classList.add('is-playing');
      const board=jam.board, neck=board.scroller, rail=jam.view.querySelector('.iv-jam-rail');
      const turn=()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
      await turn();
      const read=[];
      function count(el,name){
        const desc=Object.getOwnPropertyDescriptor(Element.prototype,name);
        Object.defineProperty(el,name,{...desc,get(){
          read.push(name);
          return desc.get.call(this);
        }});
      }
      count(neck,'scrollLeft');
      count(rail,'scrollWidth');
      const changes=[];
      for(let i=0;i<10;i++){
        jam.pos.chord=i%4;
        const before=neck.scrollLeft;
        read.length=0;
        jam.onChordChange();
        const reads=read.slice();
        if(i>=2)changes.push({reads,moved:before!==neck.scrollLeft,marks:neck.querySelectorAll('g.udf-n').length});
      }
      delete neck.scrollLeft;
      delete rail.scrollWidth;
      // Use the same projection as the printed fret numbers. Put a number
      // at the left edge, then a clear space between two numbers there.
      neck.style.setProperty('max-width','340px','important');
      await turn();
      const g=board.geometry;
      const x=f=>g.P(g.center(f),0).x;
      const fret=Array.from({length:g.to-g.from},(_,i)=>g.from+i)
        .find(f=>x(f)>15 && x(f+1)<neck.scrollWidth-neck.clientWidth && x(f+1)-x(f)>30);
      if(fret===undefined)throw Error('No scrollable pair');
      const clip=()=>neck.style.getPropertyValue('--number-clip');
      neck.scrollLeft=x(fret);
      await turn();
      const cut=clip();
      neck.scrollLeft=(x(fret)+x(fret+1))/2;
      await turn();
      const clear=clip();
      neck.style.removeProperty('max-width');
      await turn();
      return {changes,cut,clear,restored:clip(),width:neck.clientWidth};
    });
    const assert=require('node:assert/strict');
    console.log(result);
    for(const change of result.changes){
      assert.deepEqual(change.reads,['scrollWidth']);
      assert(!change.moved && change.marks>0);
    }
    assert(result.cut && result.cut!==result.clear && result.width>340);
  }finally{await browser?.close();server.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1});
