// Run with node --test dev/tests/chart_light.cjs. Set CHART_SHOTS to
// retain the app's actual frames, and INK_DIR to test a frozen build.
'use strict';
const {test,before,after}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'), path=require('node:path');
const {chromium}=require('playwright');
const {PNG}=require('pngjs');
const {serve,root}=require('../render/truth/set-1121/jam/build.cjs');
const folder=process.env.CHART_SHOTS;
let server,browser;
before(async()=>{
  if(folder)fs.mkdirSync(folder,{recursive:true});
  server=await serve(process.env.INK_DIR||root);
  browser=await chromium.launch({channel:'chrome',args:['--mute-audio','--enable-unsafe-swiftshader']});
});
after(async()=>{await browser?.close();server?.close()});

// Compare linear-light percentiles inside the numeral and its seat.
// Exclude the polished perimeter and the cast light outside the die.
function sample(png,{x,y,r},from,to,reference){
  const values=[];
  for(let j=Math.floor(y-r);j<=y+r;j++)for(let i=Math.floor(x-r);i<=x+r;i++){
    const d=Math.hypot(i+.5-x,j+.5-y)/r;
    if(d<from||d>to)continue;
    const at=4*(j*png.width+i);
    const lin=v=>v<=10?v/3294.6:((v/255+.055)/1.055)**2.4;
    const luminance=p=>.2126*lin(p.data[at])+.7152*lin(p.data[at+1])+.0722*lin(p.data[at+2]);
    values.push(luminance(png)-(reference?luminance(reference):0));
  }
  values.sort((a,b)=>a-b);
  return n=>values[Math.floor(values.length*n)];
}
for(const tier of ['standard','high'])for(const theme of ['dark','light']){
  test(tier+' '+theme+' • sounding G keeps open centres and distinct digits',async t=>{
    const p=await browser.newPage({viewport:{width:1280,height:900},deviceScaleFactor:2,serviceWorkers:'block'});
    const errors=[];
    t.after(async()=>{await p.close();assert.deepEqual(errors,[])});
    p.on('pageerror',e=>errors.push(e.message));
    p.on('console',m=>{if(/surface off:|shader error/i.test(m.text()))errors.push(m.text())});
    await p.addInitScript(({tier,theme})=>{
      localStorage.setItem('interval.tour.v1','done');
      localStorage.setItem('interval.quality.visual',tier);
      localStorage.setItem('interval.prefs.v1',JSON.stringify({theme}));
    },{tier,theme});
    await p.goto(server.url+'index.html#/library/chords/G',{waitUntil:'domcontentloaded'});
    await p.locator('[data-k=ch-large]').first().check();
    const fig=p.locator('.ivc-fam .ivc-chart').first();
    await fig.scrollIntoViewIfNeeded();
    await p.mouse.move(0,0);
    await p.evaluate(()=>document.fonts.ready);
    await fig.locator('.fo-lit').first().waitFor({state:'attached',timeout:14000});
    await p.waitForTimeout(tier==='high'?3600:900);
    const box=await fig.boundingBox();
    const marks=await fig.evaluate((f,box)=>[...f.querySelectorAll('.fw-c-dot,.fw-c-open')].map(el=>{
      const b=el.getBoundingClientRect(),scale=devicePixelRatio;
      return {x:(b.left+b.width/2-box.x)*scale,y:(b.top+b.height/2-box.y)*scale,
        r:b.width*scale/2,open:el.matches('.fw-c-open'),root:el.matches('.is-root')};
    }),box);
    assert.equal(marks.length,6);
    const capture=async phase=>{
      const bytes=await p.screenshot({clip:box});
      if(folder)fs.writeFileSync(path.join(folder,[tier,theme,phase].join('-')+'.png'),bytes);
      return PNG.sync.read(bytes);
    };
    const rest=await capture('rest');
    // Use the same strum as Jam. Hold only the local presentation clock
    // after the real 16 ms string offsets so readback time cannot mute it.
    await fig.evaluate(f=>{
      let now=performance.now();
      performance.now=()=>now;
      IntervalLight.strumChart(f,false);
      now+=120;
    });
    await p.waitForTimeout(520);
    const strike=await capture('strike');
    assert.equal(await p.locator('.ivc-card canvas.pc-porcelain').count()>0,tier==='high','renderer');
    const digits=[],resting=[],holes=[],rims=[];
    for(const m of marks){
      if(!m.open){
        const dry=sample(rest,m,0,.60);
        resting.push((dry(.92)+.05)/(dry(.10)+.05));
        const value=sample(strike,m,0,.60);
        digits.push((value(.92)+.05)/(value(.10)+.05));
        // The non-root in this grip is a 1. Contrast by itself would
        // also pass a black die with a white numeral on dark paper.
        if(theme==='dark'&&!m.root) for(const frame of [rest,strike]){
          const body=sample(frame,m,.45,.72)(.5);
          const stem=sample(frame,m,0,.30)(.15);
          assert.ok(body>.26 && (body+.05)/(stem+.05)>4.5,
            'dark 1 on ivory, body '+body+', stem '+stem);
        }
      }else{
        // Compare matching pixels. The inner bevel can brighten while
        // the outside of a near-white, lifted ring actually darkens.
        holes.push(Math.abs(sample(strike,m,0,.27,rest)(.5)));
        rims.push(sample(strike,m,.46,.90,rest)(.90));
      }
    }
    const fmt=v=>v.map(x=>+x.toFixed(3));
    console.log(tier,theme,{resting:fmt(resting),digits:fmt(digits),holes:fmt(holes),rims:fmt(rims)});
    assert.equal(digits.length,3);
    assert.ok(Math.min(...resting)>3,'digit lost against the resting face');
    assert.ok(Math.min(...digits)>3,'digit lost against the lit face');
    assert.ok(Math.max(...holes)<.18,'open string filled by glare');
    assert.ok(Math.min(...rims)>.10,'open-string bevel failed to light');
  });
}
