// Cross-view regressions on the generated app. Muted, disposable profiles.
'use strict';
const assert = require('node:assert/strict');
const {chromium} = require('playwright');
const {root,serve} = require('../render/truth/set-1121/jam/build.cjs');
const {profile} = require('../render/truth/set-1121/jam/preview.cjs');

async function audit(browser,url,flat) {
  const page = await browser.newPage({viewport:{width:390,height:760},serviceWorkers:'block'});
  await page.addInitScript(profile,{theme:'dark',tier:'high',phone:false});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.setDefaultTimeout(12000);
  const board=page.locator('.udf-board:visible').first();
  async function open(route) {
    await page.goto(url+'index.html#/fretboard'+route);
    await board.waitFor();
    await board.scrollIntoViewIfNeeded();
    if (!flat) await board.locator('canvas.fo-cards').waitFor();
    await page.waitForFunction(()=>window.__fwTouch);
    await page.waitForTimeout(650);
  }

  await open('');
  const shift=await board.evaluate(b=>{
    const u=b.__udf, cell=b.querySelector('.udf-cell[data-s="0"][data-f="2"]');
    const visit=__fwTouch.visit(u.scroller,0,2,u.instrument.midi[0]+2);
    const delta=()=>{
      const a=cell.getBBox(), m=visit.transform.baseVal.getItem(0).matrix;
      return Math.hypot(a.x+a.width/2-m.e,a.y+a.height/2-m.f);
    };
    u.zoomBy(1.45,40);
    const moves=[delta()];
    for (const orientation of ['v','h']) {
      u.update({...u.scene,orientation,leftHanded:true});
      moves.push(delta());
    }
    const live=visit.isConnected;
    u.setCursor({s:5,f:19});
    u.scroller.focus();
    u.update({...u.scene,neck:{from:0,to:5}});
    const box=b.querySelector('.udf-cursor').getBBox();
    u.update({...u.scene,question:true});
    return {moves,live,removed:!visit.isConnected,
      inRange:box.x>=0 && box.x+box.width<=b.querySelector('.udf-neck').width.baseVal.value};
  });
  assert(shift.moves.every(d=>d<.1) && shift.live && shift.removed && shift.inRange,JSON.stringify(shift));

  await open('/explain?demo=D06&step=1');
  await page.locator('.iv-ln-predict:visible').waitFor();
  assert.deepEqual(await board.evaluate(b=>{
    const u=b.__udf;
    __fwTouch.visit(u.scroller,0,2,u.instrument.midi[0]+2);
    return [__fwTouch.hiddenByGame(u.scroller),b.hasAttribute('data-study'),!!b.querySelector('.fw-visit')];
  }),[true,false,false]);
  await page.locator('.iv-ln-choices button').first().click();
  await page.waitForFunction(()=>!document.querySelector('.iv-ln-predict'));
  assert(!await board.evaluate(b=>__fwTouch.hiddenByGame(b.__udf.scroller)));

  await open('/chords?cv=tones');
  const key=page.locator('.iv-mk-legend:visible .is-root .mk-shape').first();
  const contrast=await key.evaluate(el=>{
    const luminance=rgb=>rgb.match(/[\d.]+/g).slice(0,3).reduce((sum,c,i)=>{
      const v=c/255;
      return sum+[.2126,.7152,.0722][i]*(v<=.04045?v/12.92:((v+.055)/1.055)**2.4);
    },0);
    let bg=el;
    while(bg.parentElement && getComputedStyle(bg).backgroundColor==='rgba(0, 0, 0, 0)') bg=bg.parentElement;
    return (luminance(getComputedStyle(el).fill)+.05)/(luminance(getComputedStyle(bg).backgroundColor)+.05);
  });
  assert(contrast>=3,'Night root key '+contrast);
  if (flat) {
    const sample=await board.evaluate(b=>{
      const face=b.querySelector('.udf-n.s-dia:not(.k-ghost,.is-dim)');
      return ['shape','label','sub'].map(role=>getComputedStyle(face.querySelector('.udf-n-'+role)).fill);
    });
    assert.equal(sample[0],await key.evaluate(el=>getComputedStyle(el).fill));
    assert.equal(sample[1],sample[2]);
    assert.notEqual(sample[0],sample[1]);
  }

  await open('/intervals');
  for (const [pitch,kind] of [[52,'selected'],[48,'unison'],[60,'octave']]) {
    // Choose a real second address on this instrument and activate it with Enter.
    await board.evaluate((b,pitch)=>{
      const u=b.__udf, ref=u.scene.notes.find(n=>n.id==='ref');
      const cell=[...b.querySelectorAll('.udf-cell')].find(({dataset:{s,f}})=>
        (+s!==ref.s || +f!==ref.f) && u.instrument.midi[s]+Number(f)===pitch);
      u.setCursor({s:+cell.dataset.s,f:+cell.dataset.f});
      u.scroller.focus();
    },pitch);
    await page.keyboard.press('Enter');
    const rings=board.locator('.udf-n.r-'+kind+':not(.m-was,[data-id="ref"]) .udf-n-ring > *');
    await rings.first().waitFor({state:'attached'});
    // Let the four print exposures finish before checking the final dash pattern.
    await page.waitForTimeout(450);
    assert.equal(await rings.count(),kind==='unison'?2:1);
    assert.equal(await rings.first().evaluate(r=>getComputedStyle(r).strokeDasharray!=='none'),kind==='octave');
  }
  assert.deepEqual(errors,[]);
  console.log(flat?'Flat':'Lit',shift,'night key',contrast.toFixed(2),'prediction and intervals passed');
  await page.close();
}

(async()=>{
  const server=await serve(root);
  try {
    for (const flat of [true,false]) {
      const browser=await chromium.launch({channel:'chrome',args:['--mute-audio',flat?'--disable-webgl':'--enable-unsafe-swiftshader']});
      try {await audit(browser,server.url,flat)}
      finally {await browser.close()}
    }
  } finally {server.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
