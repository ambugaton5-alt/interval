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

test('PC chart-only route uses paper fields, with a readable fallback if the field is missing',async t=>{
  const p=await browser.newPage({viewport:{width:1280,height:920},serviceWorkers:'block'});
  t.after(()=>p.close());
  const fetched=new Set();
  p.on('request',r=>{
    const path=new URL(r.url()).pathname;
    if(path.startsWith('/optics/'))fetched.add(path);
  });
  await p.addInitScript(()=>{
    localStorage.setItem('interval.tour.v1','done');
    localStorage.setItem('interval.quality.visual','high');
    localStorage.setItem('interval.prefs.v1',JSON.stringify({theme:'dark'}));
  });
  await p.goto(server.url+'index.html#/library/chords/G',{waitUntil:'domcontentloaded'});
  const digit=p.locator('.ivc-fam .fw-chart.ivl-lit .fw-c-fg[data-sheet-ink]').first();
  await digit.waitFor({state:'attached'});
  assert.deepEqual([...fetched].sort(),['/optics/fibre.bin','/optics/folio.js','/optics/night-light.bin']);
  assert.ok(await p.evaluate(()=>!porcelain.gripError && !porcelain.board));
  await p.route('**/optics/fibre.bin*',r=>r.abort());
  await p.reload({waitUntil:'domcontentloaded'});
  await p.waitForFunction(()=>window.porcelain?.gripError);
  await digit.waitFor({state:'attached'});
  assert.equal(await p.locator('.ivc-fam .fw-chart .fo-lit').count(),0);
});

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
        const live=fl.sheetStep;
        fl.sheetStep=function(...args){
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
    assert.equal(data.high,tier==='high','desktop grips use the Studio paper and film');
    assert.equal(await fig.locator('.udf-n-shape:not([data-sheet-ink]),.fw-c-fg:not([data-sheet-ink]),[data-glaze]').count(),0);
    assert.equal(data.chart.length,6);
    assert.deepEqual(data.chart,data.neck);
    assert.deepEqual(data.fret,data.reference);
    assert.deepEqual(data.widths,data.neck.map(p=>p[1]));
    assert.deepEqual(data.lanes,[0,1,2,3,4,5]);
    assert.equal(data.left,hand==='left');
    assert.equal(data.nuts,2);
    assert.ok(data.dry && data.vert);
    const palette=await fig.evaluate(el=>{
      const swatches=node=>['--mark-root','--mark-home','--mark-letter','--mark-degree'].map(k=>getComputedStyle(node).getPropertyValue(k));
      return [swatches(el),swatches(document.querySelector('.iv-jam-neck .udf-board'))];
    });
    assert.deepEqual(palette[0],palette[1],'the lit chart and neck share their press colours');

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
          lit:/s\d+:/.test(s.litSig) && !s.faces.length});
      }
      return samples;
    });
    assert.ok(frames.every(f=>f.straight),JSON.stringify(frames));
    assert.ok(frames[1].lit,'the chord should still light');
    const envelope=await fig.evaluate(el=>{
      const s=el.inkSurface;
      let now=performance.now()+4000;
      performance.now=()=>now;
      const read=ms=>s.lights(now+ms).find(a=>a.k.id==='s0')?.I??0;
      const stroke=vel=>IntervalLight.strumChart(el,false,vel,.25,18,20);
      stroke(.4);
      const early=read(19),rise=read(26),soft=read(50),sustain=read(260),tail=read(350),dry=read(590);
      now+=1000;
      stroke(.8);
      const strong=read(50);
      now+=105;
      const before=read(20);
      stroke(.9);
      const join=read(20),again=read(50);
      return {early,rise,soft,sustain,tail,dry,strong,before,join,again};
    });
    const {early,rise,soft,sustain,tail,dry,strong,before,join,again}=envelope;
    assert.ok(!early && rise>0 && rise<soft && soft>sustain && sustain>tail && tail>0 && !dry,JSON.stringify(envelope));
    assert.ok(Math.abs(strong-2*soft)<.001,'attack follows velocity');
    assert.ok(Math.abs(before-join)<.001 && again>join && again<1.3,'repeated attack starts at the remaining light');
    assert.equal(await fig.evaluate(el=>el.inkSurface.uctx.getImageData(1,1,1,1).data[3]),0,
      'expose the desk through the margins of the print');
  });
}
