// High-G ukulele, C major. Inspect the entire print including frets beyond
// the cutout. Set INK_DIR to a frozen app and INK_SHOTS for optional plates.
'use strict';
const assert=require('node:assert/strict'), fs=require('node:fs'), path=require('node:path');
const {chromium}=require('playwright');
const {serve,root}=require('../render/truth/set-1121/jam/build.cjs');
const {profile}=require('../render/truth/set-1121/jam/preview.cjs');
const stops=['1:2','2:0','1:5','0:0','3:0','0:4','3:3','0:7','3:7','0:10','3:10','0:14','3:14'];
const out=process.env.INK_SHOTS;

function inspect(board){
  const svg=board.querySelector('.udf-neck'),g=board.__udf.geometry;
  const nodes=[...svg.querySelectorAll('.udf-l-notes .udf-n[data-s]:not(.m-was)')];
  const notes=nodes.map(n=>({id:n.dataset.id,x:n.__xy.x,y:n.__xy.y,
    r:+n.querySelector('.udf-n-shape').dataset.radius || g.r}));
  const near=p=>notes.find(n=>Math.hypot(p.x-n.x,p.y-n.y)<.2);
  const arcs=[...svg.querySelectorAll('.fb-camp-arc')], tails=[...svg.querySelectorAll('.fb-camp-ring')];
  const pairs=arcs.map(arc=>{
    const len=arc.getTotalLength(),a=near(arc.getPointAtLength(0)),b=near(arc.getPointAtLength(len));
    // Check the complete path even where the dotted stroke has a gap.
    const other=notes.filter(n=>n!==a&&n!==b);
    let gap=Infinity;
    for(let i=0;i<len;i+=.5){
      const p=arc.getPointAtLength(i);
      for(const n of other)gap=Math.min(gap,Math.hypot(p.x-n.x,p.y-n.y)-n.r);
    }
    return {a:a?.id,b:b?.id,gap:gap-parseFloat(getComputedStyle(arc).strokeWidth)/2};
  });
  const along=p=>g.vert?p.y:g.lh?g.length-p.x:p.x, across=p=>g.vert?p.x:p.y;
  const strokes=tails.map(line=>{
    const p=line.getPointAtLength(0),q=line.getPointAtLength(line.getTotalLength());
    const n=notes.find(n=>Math.abs(across(p)-across(n))<.1 && Math.abs(along(p)-along(n)-10)<.1);
    const end=n&&Math.min(g.wire(g.to)-2,along(n)+(n.id.endsWith(':0')?110:72));
    return {id:n?.id,aligned:across(p)===across(q),forward:along(q)>along(p),lengthOK:Math.abs(along(q)-end)<.1};
  });
  const drawing=doc=>[...doc.querySelectorAll('.fb-camp-arc,.fb-camp-ring')].map(n=>
    n.getAttribute('d')||['x1','y1','x2','y2'].map(k=>n.getAttribute(k)).join(' '));
  const saved=new DOMParser().parseFromString(IVFbExport.buildStandaloneSvg(svg),'image/svg+xml');
  return {left:g.lh,vertical:g.vert,pairs,strokes,tier:IntervalQuality.tier('visual'),
    transferred:[...arcs,...tails].filter(el=>el.hasAttribute('data-sheet-ink')).length,
    ink:drawing(svg),exported:drawing(saved),
    clean:!saved.querySelector('parsererror,[data-sheet-ink],.fo-lit')&&
      [...saved.querySelectorAll('.fb-camp-arc,.fb-camp-ring')].every(el=>el.getAttribute('stroke')!=='none')};
}

async function check(browser,url,tier,hand){
  const flat=tier==='flat';
  const page=await browser.newPage({viewport:{width:412,height:749},hasTouch:true,isMobile:true,
    deviceScaleFactor:1,serviceWorkers:'block',reducedMotion:'reduce'});
  try{
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    await page.addInitScript(profile,{phone:true,tier:flat?'standard':tier,theme:tier==='high'?'dark':'light'});
    await page.addInitScript(hand=>localStorage.setItem('interval.context.v1',JSON.stringify({
      hand,instrument:'ukulele',tuning:'ukuleleHighG'})),hand);
    await page.goto(url+'index.html#/fretboard/shapes?box=all');
    const b=page.locator('.iv-at-neck .udf-board:visible').first();
    await b.locator('.udf-n[data-s]').first().waitFor({state:'attached'});
    if(!await page.evaluate(()=>!!window.IVFbExport))await page.addScriptTag({url:'fb-export.js'});
    for(const orient of ['horizontal','vertical']){
      await page.evaluate(orient=>IntervalFretboardState.set({orient,campanella:true}),orient);
      const card=b.locator('.fb-camp-arc'+(flat?'':'[data-sheet-ink]')).first();
      await card.waitFor({state:'attached',timeout:15000});
      await page.evaluate(async()=>{await document.fonts.ready;for(let i=0;i<5;i++)await new Promise(requestAnimationFrame)});
      const d=await b.evaluate(inspect);
      const label=[tier,hand,orient].join('-');
      if(out)await b.screenshot({path:path.join(out,label+'.png')});
      assert.equal(d.left,hand==='left');
      assert.equal(d.vertical,orient==='vertical');
      if(!flat)assert.equal(d.tier,tier);
      assert.equal(d.transferred,flat?0:25,label);
      assert.deepEqual(d.strokes.map(s=>s.id),stops,label);
      for(const v of d.strokes)assert(v.aligned&&v.forward&&v.lengthOK,label+' '+JSON.stringify(v));
      assert.deepEqual(d.pairs.map(v=>[v.a,v.b]),stops.slice(1).map((v,i)=>[stops[i],v]),label);
      for(const v of d.pairs)assert(v.gap>1,label+' '+JSON.stringify(v));
      assert(d.clean,label);
      assert.deepEqual(d.exported,d.ink,label);
      console.log(label,d.pairs.length,'arcs',d.strokes.length,'tails, minimum gap',
        Math.min(...d.pairs.map(v=>v.gap)).toFixed(2));
    }
    assert.deepEqual(errors,[]);
  }finally{await page.close()}
}

async function main(){
  const server=await serve(process.env.INK_DIR||root);
  try{
    if(out)fs.mkdirSync(out,{recursive:true});
    for(const tier of ['flat','standard','high']){
      const args=['--mute-audio',tier==='flat'?'--disable-webgl':'--enable-unsafe-swiftshader'];
      const browser=await chromium.launch({channel:'chrome',args});
      try{
        for(const hand of ['right','left'])await check(browser,server.url,tier,hand);
      }finally{await browser.close()}
    }
  }finally{server.close()}
}
main().catch(error=>{console.error(error);process.exitCode=1});
