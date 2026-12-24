// Mobile Neck regressions. Run against the generated site or an extracted phone site via INK_DIR.
'use strict';
const assert = require('node:assert/strict');
const {chromium} = require('playwright');
const {serve, root} = require('../render/truth/set-1121/jam/build.cjs');

async function run() {
  const server = await serve(process.env.INK_DIR || root);
  const browser = await chromium.launch({channel:'chrome',args:['--mute-audio','--disable-webgl']});
  const errors=[];
  try {
    const p = await browser.newPage({viewport:{width:412,height:807},isMobile:true,hasTouch:true,
      deviceScaleFactor:2,serviceWorkers:'block',reducedMotion:'reduce'});
    p.on('pageerror',e=>errors.push(e.message));
    p.setDefaultTimeout(10000);
    await p.addInitScript(()=>{
      localStorage.setItem('interval.tour.v1','done');
      localStorage.setItem('interval.prefs.v1',JSON.stringify({theme:'dark',labels:'notes'}));
    });
    const board=p.locator('.udf-board:visible').first();
    const click=k=>p.locator('[data-k="'+k+'"]').first().evaluate(e=>e.click());
    const open=async route=>{
      await p.goto(server.url+'index.html?visit='+Math.random()+'#/fretboard/'+route);
      await board.waitFor();
      await p.waitForFunction(()=>window.IntervalFretboardState && document.querySelector('.udf-board')?.__udf);
      await p.evaluate(()=>document.fonts.ready.then(()=>true));
      await p.waitForTimeout(300);
    };
    await open('shapes?key=E&box=all&sys=nps&seams=map');
    assert.equal(await p.evaluate(()=>IntervalFretboardState.get().boxSys),'3nps');
    await click('at-nb-labels:degrees');
    await p.waitForTimeout(100);
    assert.equal(await board.evaluate(b=>{
      const u=b.__udf;
      window.__fwTouch.visit(u.scroller,1,15,60);
      return b.querySelector('.fw-visit-t')?.textContent;
    }),'♭6');
    const tags=await board.evaluate(b=>b.__udf.scene.ribbons.map(r=>r.label));
    assert.deepEqual(tags,['1','4','7','3']);
    for(const fret of [12.5,13.5]){
      await board.evaluate((b,f)=>b.__udf.glide(f),fret);
      await p.waitForTimeout(270);
      const clearance=await board.evaluate(b=>{
        const {scroller:s,geometry:g,scene}=b.__udf;
        return Math.min(...scene.notes.flatMap(n=>{
          const x=g.center(n.f)-s.scrollLeft;
          return [Math.abs(x),Math.abs(s.clientWidth-x)];
        }))-g.r;
      });
      assert.ok(clearance>=0,'Mark clipped at '+fret+' by '+(-clearance));
    }
    const view=await p.locator('.iv-at-map .m-view').first().boundingBox();
    const position=()=>board.evaluate(b=>b.__udf.scroller.scrollLeft);
    const initial=await position();
    await p.mouse.move(view.x+6,view.y+10);
    await p.mouse.down();
    await p.waitForTimeout(170);
    assert.equal(await position(),initial);
    await p.mouse.move(view.x-56,view.y+10,{steps:5});
    await p.mouse.up();
    await p.waitForTimeout(320);
    assert.ok(await position()<initial-70);
    console.log('Local Degrees, map grab and drag, tags and both edges passed');
    await p.setViewportSize({width:320,height:715});
    await p.waitForTimeout(400);
    await click('at-tab-0');
    await click('at-nb-boxes:fb-chunks-3nps');
    for(let k=0;k<7;k++){
      await click('at-tab-'+k);
      await p.waitForTimeout(140);
      const report=await board.evaluate(b=>{
        const {scroller:s,geometry:g,scene}=b.__udf;
        const points=scene.notes.filter(n=>!n.dim).map(n=>g.center(n.f)-s.scrollLeft);
        const tab=document.querySelector('.iv-at-scroll .is-on'), a=tab.getBoundingClientRect(), z=tab.parentElement.getBoundingClientRect();
        const text=sel=>[...b.querySelectorAll(sel)].map(e=>e.textContent).join('');
        return [points.length,Math.min(Math.min(...points),s.clientWidth-Math.max(...points))-g.r,
          text('.fb-chunk-tag'),text('.fb-shift-tag'),a.left>=z.left-1&&a.right<=z.right+1,document.body.scrollWidth];
      });
      console.log(k, report);
      assert.equal(report[0],18);
      assert.ok(report[1]>=0);
      assert.equal(report[2].length,6);
      if(k===0)assert.equal(report[2],'XXYYZZ');
      if(k===1)assert.equal(report[2],'ZXXXYY');
      if(k===1)assert.equal(report[3],'+2');
      assert.equal(report[4],true);
      assert.equal(report[5],320);
    }
    await p.setViewportSize({width:390,height:820});
    await open('shapes?box=all&sys=caged&key=C&show=chord&chord=4');
    const chord=await board.evaluate(b=>{
      const notes=b.__udf.scene.notes;
      return [[...new Set(notes.map(n=>n.midi%12))].sort((a,b)=>a-b),
        document.querySelectorAll('.iv-at-map .m-r.diamond').length,document.querySelectorAll('.iv-at-map .m-r.square').length];
    });
    console.log('Chord',chord);
    assert.deepEqual(chord[0],[2,7,11]);
    assert.ok(chord[1]>0 && chord[2]===0);
    await p.evaluate(()=>IntervalFretboardState.set({boxSys:'rectStack',rectColour:true,warpShear:true}));
    await click('at-reset');
    assert.deepEqual(await p.evaluate(()=>{
      const s=IntervalFretboardState.get();
      return [s.boxSys,s.rectColour,s.warpShear,document.querySelectorAll('.fb-rs-stack').length];
    }),['caged',false,false,0]);
    await p.setViewportSize({width:320,height:715});
    for (const route of ['shapes?key=E&box=all&sys=nps','string?key=E']) {
      await open(route);
      const gap=await board.evaluate(b=>{
        const {scroller:s,geometry:g,scene}=b.__udf;
        return Math.min(...scene.notes.map(n=>Math.abs(g.center(n.f)-s.scrollLeft-s.clientWidth)))-g.r;
      });
      console.log('Opening edge',route,gap);
      assert.ok(gap>=0);
    }
    const row=board.locator('.udf-sname[data-string="3"]');
    await row.locator('rect').tap();
    await p.waitForTimeout(250);
    assert.equal(await row.getAttribute('aria-pressed'),'true');
    assert.equal(await p.locator('[data-k="lc-string:3"]').first().getAttribute('aria-checked'),'true');
    assert.ok(await board.evaluate(b=>b.__udf.scene.notes.every(n=>n.s===3)));
    assert.ok(await board.evaluate(b=>{
      const {geometry:g,scroller:s,scene}=b.__udf;
      const start=g.center(Math.min(...scene.notes.map(n=>n.f)))-s.scrollLeft;
      return start>=g.r && start<s.clientWidth-g.r;
    }),'First stop of G string run is visible');
    assert.equal(await p.locator('.fw-nm-stop').count(),8);
    await row.evaluate(e=>window.testRow=e);
    await row.press('Enter');
    assert.ok(await row.evaluate(e=>e===window.testRow));
    console.log('Reset and string choice passed');
    assert.deepEqual(errors,[]);
  } finally {
    await browser.close();
    server.close();
  }
}
run().catch(e=>{console.error(e);process.exitCode=1});

