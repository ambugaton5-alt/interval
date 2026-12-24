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

// Compare linear-light percentiles inside the numeral and its printed field.
// Exclude the luminous edge and scattered light outside the mark.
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
// Compare the response at two depths within each printed shape. A diamond
// uses Manhattan distance. Stay off the antialiased contour, round tips
// and finger number. Measure all channels so a red shift is visible too.
function depositChange(rest,frame,{x,y,r,root,open},theme){
  const bands=[[],[]],lin=n=>n<=10?n/3294.6:((n/255+.055)/1.055)**2.4;
  for(let j=Math.floor(y-r*1.2);j<y+r*1.2;j++)for(let i=Math.floor(x-r*1.2);i<x+r*1.2;i++){
    const dx=Math.abs(i+.5-x)/r,dy=Math.abs(j+.5-y)/r;
    const d=root?dx+dy:Math.hypot(dx,dy);
    const zone=open?Math.abs(d-(root?1.06:1)):d;
    const band=open?(zone<.034?0:zone>.069&&zone<.109?1:-1)
      :zone<.54?0:zone>.73&&zone<.86?1:-1;
    if(band<0)continue;
    const at=4*(j*frame.width+i);
    const dry=[0,1,2].map(c=>lin(rest.data[at+c]));
    const Y=.2126*dry[0]+.7152*dry[1]+.0722*dry[2];
    if(theme==='light'?Y>.16:Y<.12)continue;
    bands[band].push(Math.hypot(...dry.map((v,c)=>lin(frame.data[at+c])-v)));
  }
  return bands.map(values=>{
    assert.ok(values.length>30,'insufficient pigment samples');
    values.sort((a,b)=>a-b);
    return values[values.length>>1];
  });
}
// Follow the string heading out of the fretted 1. Find the wire from
// its dry ink so subpixel registration and different gauges still work.
function paperReturn(rest,lit,{x,y,r},theme){
  const wire=[],cotton=[],far=[],day=theme==='light';
  for(let j=Math.floor(y-1.65*r);j<y-1.04*r;j++){
    for(let i=Math.floor(x-.34*r);i<=x+.34*r;i++){
      const dx=Math.abs(i+.5-x)/r,d=Math.hypot(dx,(j+.5-y)/r);
      const at=4*(j*lit.width+i),dry=rest.data[at],gain=lit.data[at]-dry;
      if(d<1.21 && dx<.08 && (day?dry<105:dry>115))wire.push(gain);
      if(dx>.19 && (day?dry>190:dry<45)){
        if(d<1.21)cotton.push(gain);
        if(d>1.51)far.push(gain);
      }
    }
  }
  const median=a=>a.sort((a,b)=>a-b)[a.length>>1];
  const near=median(cotton),away=median(far),rule=median(wire);
  console.log('reflected red channel',{rule,near,away});
  assert.ok(rule>2,'grid ink did not reflect light from the impression');
  assert.ok(near>away+4,'light should fall off in nearby paper');
}
// Inspect the photographed pigment. A chart can pass contrast and SVG
// palette checks while the light alone shifts the red root towards pink.
function checkRoot(print,{x,y,r,open},phase){
  const hue=[];
  for(let j=Math.floor(y-r);j<y+r;j++)for(let i=Math.floor(x-r);i<x+r;i++){
    const d=(Math.abs(i+.5-x)+Math.abs(j+.5-y))/r;
    if(open?Math.abs(d-1.06)>.07:d>.85)continue;
    const p=4*(j*print.width+i);
    const [red,green,blue]=print.data.subarray(p,p+3);
    if(red>Math.max(green,blue)+50)hue.push(60*(green-blue)/(red-Math.min(green,blue)));
  }
  assert.ok(hue.length>30,'too few coloured pixels in root');
  hue.sort((a,b)=>a-b);
  const h=hue[hue.length>>1];
  assert.ok(h>1&&h<24,'expected a vermilion root at '+phase+', got hue '+h);
  return h;
}

// Compare the same fibres before and during the strum. A dark mark can
// keep readable numbers but still light up brown if it uses the neck lamp.
function checkNeutral(rest,lit,{x,y,r,open},theme){
  const samples=[];
  for(let j=Math.floor(y-r);j<y+r;j++)for(let i=Math.floor(x-r);i<x+r;i++){
    const d=Math.hypot(i+.5-x,j+.5-y)/r;
    if(open?Math.abs(d-1)>.07:d>.89)continue;
    const at=4*(j*lit.width+i),dry=rest.data[at];
    if(theme==='light'?dry>65:dry<135)continue;
    const [red,green,blue]=lit.data.subarray(at,at+3);
    samples.push([red,Math.max(red,green,blue)-Math.min(red,green,blue)]);
  }
  assert.ok(samples.length>30);
  const percentile=(i,q)=>samples.map(rgb=>rgb[i]).sort((a,b)=>a-b)[Math.floor(samples.length*q)];
  assert.ok(percentile(1,.8)<15,'neutral chart ink picked up a coloured glow');
  if(theme==='light'){
    assert.ok(percentile(0,.5)<90,'graphite lost its dark body');
    if(!open)assert.ok(percentile(0,.97)>percentile(0,.5)+22,'missing silver catch');
  }
}
for(const tier of ['standard','high'])for(const theme of ['dark','light']){
  test(tier+' '+theme+' • sounding G keeps open centres and distinct digits',async t=>{
    const p=await browser.newPage({viewport:{width:1280,height:900},deviceScaleFactor:2,serviceWorkers:'block'});
    const errors=[];
    t.after(async()=>{await p.close();assert.deepEqual(errors,[])});
    p.on('pageerror',e=>errors.push(e.message));
    p.on('console',m=>{if(/surface off:|shader error|standard chart lighting|GL_INVALID/i.test(m.text()))errors.push(m.text())});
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
    await fig.locator('.fw-c-fg[data-sheet-ink]').first().waitFor({state:'attached',timeout:14000});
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
    const roots=marks.filter(m=>m.root);
    assert.equal(roots.length,3);
    const dryHue=roots.map(m=>checkRoot(rest,m,'rest'));
    // Use the same strum as Jam. Hold only the local presentation clock
    // after the real 16 ms string offsets so readback time cannot mute it.
    await fig.evaluate(f=>{
      const start=performance.now();
      window.chartAge=0;
      performance.now=()=>start+window.chartAge;
      IntervalLight.strumChart(f,false);
    });
    const levels=[],response=[];
    let strike;
    // Sample the downstroke, all six onsets at full level and the tail.
    for(const ms of (process.env.CHART_MOTION?[16,32,48,64,80,96,120,180,275,400,600,850,1100,1400,1700,2100,2550,3100]:[36,96,120,600,1700])){
      await p.evaluate(async ms=>{
        window.chartAge=ms;
        await new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done)));
      },ms);
      const frame=await capture(ms===120?'strike':ms);
      roots.forEach((m,i)=>{
        const hue=checkRoot(frame,m,ms+' ms');
        assert.ok(Math.abs(hue-dryHue[i])<6,'root hue drifted from '+dryHue[i]+' to '+hue+' at '+ms+' ms');
      });
      if(ms===120)strike=frame;
      if([120,600,1700].includes(ms))
        response.push(marks.map(m=>depositChange(rest,frame,m,theme)));
      if(ms===32||ms===36){
        // Check the pigmented centre, away from any luminous edge.
        // The bass has started. The top E is still waiting its turn.
        const byString=marks.slice().sort((a,b)=>a.x-b.x);
        assert.ok(sample(frame,byString[0],0,.5,rest)(.70)>.003,'bass ink stayed dry');
        assert.ok(Math.abs(sample(frame,byString.at(-1),0,.5,rest)(.70))<.002,'treble lit early');
      }
      for(const m of marks.filter(m=>!m.open)){
        const value=sample(frame,m,0,.60);
        levels.push((value(.92)+.05)/(value(.10)+.05));
      }
    }
    assert.equal(await p.locator('.ivc-card canvas.pc-porcelain,.ivc-card .fo-lit').count(),0,'chart has no porcelain');
    paperReturn(rest,strike,marks.find(m=>!m.open&&!m.root),theme);
    for(const m of marks.filter(m=>!m.root))checkNeutral(rest,strike,m,theme);
    const digits=[],resting=[],holes=[],rims=[];
    for(const m of marks){
      if(!m.open){
        const field=sample(strike,m,0,.50,rest);
        assert.ok(field(.70)>(theme==='dark'?.025:.003),'only the perimeter lit');
        assert.ok(Math.abs(field(.20))<.014,'number filled with light');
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
        // Compare the same pixels of the inner stroke and the hole.
        holes.push(Math.abs(sample(strike,m,0,.27,rest)(.5)));
        rims.push(sample(strike,m,.46,.90,rest)(.90));
      }
    }
    const fmt=v=>v.map(x=>+x.toFixed(3));
    const uniform=response[0].map(pair=>Math.min(...pair)/Math.max(...pair));
    console.log(tier,theme,{resting:fmt(resting),digits:fmt(digits),holes:fmt(holes),rims:fmt(rims),uniform:fmt(uniform),floor:Math.min(...levels)});
    assert.ok(Math.min(...uniform)>.80,'the contour and centre should emit evenly');
    response[0].forEach(([peak],i)=>{
      const mid=response[1][i][0],tail=response[2][i][0];
      assert.ok(peak>mid&&mid>tail,'the whole impression must fade');
    });
    assert.equal(digits.length,3);
    assert.ok(Math.min(...resting)>4.5,'digit lost against the resting ink');
    assert.ok(Math.min(...digits)>4.5,'digit lost against the lit ink');
    assert.ok(Math.min(...levels)>4.5,'digit lost during attack or release');
    assert.ok(Math.max(...holes)<.03,'open string filled by glare');
    // A daylight ring used to bypass the screen behind a solid mark.
    // Require visible emission and compare like pigments at the same
    // exposure. Allow for the 80 ms sweep and the desk lamp at Night.
    const paired=marks.map((m,i)=>{
      const same=marks.map((n,j)=>n.root===m.root&&n.open!==m.open?response[0][j][0]:0).filter(Boolean);
      const a=response[0][i][0],b=same.reduce((v,n)=>v+n,0)/same.length;
      return Math.min(a,b)/Math.max(a,b);
    });
    console.log('open and solid',fmt(paired));
    assert.ok(Math.min(...rims)>(theme==='dark'?.10:.014),'open-string ink failed to light');
    assert.ok(Math.min(...paired)>(theme==='dark'?.55:.72),'open and solid impressions diverged');
    await p.evaluate(async()=>{
      const end=performance.now()+8000;
      performance.now=()=>end;
      await new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done)));
    });
    const cool=await capture('release');
    for(const m of marks)
      assert.ok(Math.abs(sample(cool,m,.48,1.1,rest)(.95))<.025,'ink failed to cool');
  });
}
