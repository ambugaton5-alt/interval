// Use native wheel and fretboard keys without warming touch recognition.
const {test}=require('node:test');
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {root,serve}=require('../render/truth/set-1121/jam/build.cjs');
const {profile}=require('../render/truth/set-1121/jam/preview.cjs');

function inspect(el){
  const u=el.__udf,sc=u.scroller,r=sc.getBoundingClientRect();
  const active=[...el.querySelectorAll('.udf-l-notes .udf-n[data-s]')].filter(n=>!n.__n.dim);
  const visible=active.filter(n=>{
    const b=n.querySelector('.udf-n-shape').getBoundingClientRect();
    return b.top>=r.top-1 && b.bottom<=r.bottom+1 && b.left>=r.left-1 && b.right<=r.right+1;
  });
  return {x:r.left+r.width/2,y:r.top+r.height/2,vertical:u.geometry.vert,
    tab:document.querySelector('.iv-at-tab.is-on')?.dataset.k,focused:sc===document.activeElement,
    count:visible.length,total:active.length,pos:u.geometry.vert?sc.scrollTop:sc.scrollLeft};
}

test('Shapes follows manual scrolling and returns to the tapped box',async t=>{
  const server=await serve(process.env.INK_DIR||root);
  t.after(()=>server.close());
  const browser=await chromium.launch({channel:'chrome',args:['--disable-gpu','--disable-webgl','--mute-audio']});
  t.after(()=>browser.close());
  const p=await browser.newPage({viewport:{width:390,height:820},serviceWorkers:'block',hasTouch:true,reducedMotion:'reduce'});
  await p.addInitScript(profile,{phone:true,tier:'standard',theme:'light'});
  await p.goto(server.url+'index.html#/fretboard/shapes?box=1');
  const b=p.locator('.iv-at-neck .udf-board:visible').first();
  await b.scrollIntoViewIfNeeded();
  const read=()=>b.evaluate(inspect);
  for(const orient of ['horizontal','vertical']){
    await p.evaluate(orient=>IntervalFretboardState.set({orient}),orient);
    await p.waitForTimeout(1100);
    const a=await read();
    assert.equal(a.vertical,orient==='vertical');
    assert.equal(a.count,17);
    for(const input of ['wheel','End']){
      if(input==='wheel'){
        await p.mouse.move(a.x,a.y);
        await p.mouse.wheel(a.vertical?0:2000,a.vertical?2000:0);
      }else{
        await b.evaluate(el=>el.__udf.scroller.focus());
        await p.keyboard.press(input);
      }
      await p.waitForTimeout(650);
      const far=await read();
      assert(far.pos>a.pos+100);
      assert(far.count>0,orient+' '+input+' lost the highlighted shape');
      assert.notEqual(far.tab,a.tab);
      if(input==='End')assert(far.focused,'Focus left the neck');
      await p.locator('[data-k='+a.tab+']').first().tap();
      await p.waitForTimeout(1050);
      const back=await read();
      assert.equal(back.tab,a.tab);
      assert.equal(back.count,a.total);
      assert(Math.abs(back.pos-a.pos)<2);
    }
  }
});
