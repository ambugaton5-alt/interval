// Exercise the real Jam figures beside the neck, using a fresh profile.
// INK_DIR can point at a frozen candidate instead of the shared build.
'use strict';
const {test,before,after}=require('node:test');
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {serve,root}=require('../render/truth/set-1121/jam/build.cjs');
let server,browser;
before(async()=>{
  server=await serve(process.env.INK_DIR||root);
  browser=await chromium.launch({channel:'chrome',args:['--mute-audio','--enable-unsafe-swiftshader']});
});
after(async()=>{await browser?.close();server?.close()});

for (const [tier,hand] of [['standard','left'],['high','right']]) {
  test(tier+' • '+hand+'-hand chart uses neck ink and stays straight through a strum',async t=>{
    const p=await browser.newPage({viewport:{width:1280,height:940},serviceWorkers:'block'});
    const errors=[];
    t.after(async()=>{await p.close();assert.deepEqual(errors,[])});
    p.on('pageerror',e=>errors.push(e.message));
    p.on('console',m=>{if (/surface off:|shader error|\[interval lit\] ink:/i.test(m.text())) errors.push(m.text())});
    await p.addInitScript(({tier,hand})=>{
      localStorage.setItem('interval.context.v1',JSON.stringify({hand}));
      localStorage.setItem('interval.prefs.v1',JSON.stringify({hand,theme:'dark'}));
      localStorage.setItem('interval.tour.v1','done');
      localStorage.setItem('interval.quality.visual',tier);
      Object.defineProperty(window,'IntervalFolioLit',{configurable:true,set(fl){
        Object.defineProperty(window,'IntervalFolioLit',{value:fl,writable:true,configurable:true});
        const live=fl.liveStep;
        fl.liveStep=function(...args){
          if (this.grip) this.host.inkSurface=this;
          return live.apply(this,args);
        };
      }});
    },{tier,hand});
    await p.goto(server.url+'index.html#/jam',{waitUntil:'domcontentloaded'});
    await p.locator('[data-k=jam-large]').click();
    const fig=p.locator('.iv-jam-rail .fw-chart[data-sym=G]');
    await fig.waitFor();
    await p.evaluate(()=>document.fonts.ready);
    await fig.scrollIntoViewIfNeeded();
    await p.waitForFunction(()=>document.querySelector('.iv-jam-rail .fw-chart[data-sym=G].ivl-lit')?.inkSurface?.sheetInk);
    const data=await fig.evaluate(el=>{
      const s=el.inkSurface,board=document.querySelector('.iv-jam-neck .udf-board');
      const pen=e=>{
        const c=getComputedStyle(e);
        return [c.stroke,parseFloat(c.strokeWidth)];
      };
      const strings=[...el.querySelectorAll('.fw-c-str')], records=s.sheetInk.entries.filter(r=>r.string);
      return {
        neck:[...board.querySelectorAll('.udf-l-strings line.udf-string')].map(pen),
        chart:strings.map(pen), fret:pen(el.querySelector('.fw-c-fret')), reference:pen(board.querySelector('.udf-fret')),
        nuts:el.querySelectorAll('.fw-c-nut.udf-nutp').length, vert:s.vibMeta.vert, high:s.pcTrace,
        lanes:records.map(r=>r.lane), widths:records.map(r=>+(r.width*(s.pcTrace?1:r.xf[0])).toFixed(2)),
        left:records[0].shape[0]>records.at(-1).shape[0], dry:!s.nibPoses?.size
      };
    });
    assert.equal(data.high,tier==='high');
    assert.equal(data.chart.length,6);
    assert.deepEqual(data.chart,data.neck);
    assert.deepEqual(data.fret,data.reference);
    assert.deepEqual(data.widths,data.neck.map(p=>p[1]));
    assert.deepEqual(data.lanes,[0,1,2,3,4,5]);
    assert.equal(data.left,hand==='left');
    assert.equal(data.nuts,2);
    assert.ok(data.dry && data.vert);

    // Stop only the presentation clock to inspect several exposures.
    // No chart contact should enter the fretboard vibration solver.
    const frames=await fig.evaluate(async el=>{
      const s=el.inkSurface, samples=[];
      const shape=()=>JSON.stringify(s.sheetInk.entries.filter(r=>r.string).map(r=>r.shape));
      const dry=shape(), start=performance.now();
      let now=start;
      performance.now=()=>now;
      IntervalLight.strumChart(el,false);
      for (const ms of [45,120,360,900]) {
        now=start+ms;
        await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
        samples.push({straight:shape()===dry && !s.nibPoses?.size && !el.querySelector('[data-blot=string]'),
          lit:s.faces.some(face=>face.I>0)});
      }
      return samples;
    });
    assert.ok(frames.every(f=>f.straight),JSON.stringify(frames));
    assert.ok(frames[1].lit,'the chord should still light');
  });
}
