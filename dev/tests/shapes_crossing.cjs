// Shapes box 1. INK_DIR selects a frozen build. INK_SHOTS keeps paired
// samples. --before records the previous overlap. --quiet trials a wash.
'use strict';
const {chromium}=require('playwright');
const {serve,root}=require('../render/truth/set-1121/jam/build.cjs');
const {profile}=require('../render/truth/set-1121/jam/preview.cjs');
const assert=require('node:assert/strict'), path=require('node:path');
const arg=s=>process.argv.includes('--'+s);
const tier=arg('high')?'high':arg('standard')?'standard':'flat', lit=tier!=='flat';
const before=arg('before'), quiet=arg('quiet'), out=process.env.INK_SHOTS;

function inspect(board,[from,to]){
  const svg=board.querySelector('.udf-neck'), all=q=>[...svg.querySelectorAll(q)];
  const guides=all('.fb-octave-arc,.fb-triad-tie,.fb-inversion,.home-cue');
  const arcs=all('.fb-octave-arc'), midpoint=l=>l.getPointAtLength(l.getTotalLength()/2);
  const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
  const notes=all('.udf-l-notes .udf-n[data-s]:not(.m-was)');
  const near=p=>notes.find(n=>dist(n.__xy,p)<.5)?.dataset.id;
  const pairs=arcs.map(a=>[near(a.getPointAtLength(0)),near(a.getPointAtLength(a.getTotalLength()))]);
  const route=arcs[pairs.findIndex(p=>p.includes(from)&&p.includes(to))];
  const pins=all('.fb-calliper-pin-a,.fb-calliper-pin-b');
  const witness=pins.map(l=>{
    const p=midpoint(l), length=route.getTotalLength();
    let d=Infinity;
    for(let t=0;t<length;t+=.2)d=Math.min(d,dist(p,route.getPointAtLength(t)));
    const side=dist(p,route.getPointAtLength(0))<dist(p,route.getPointAtLength(length))?0:length;
    return {id:near(route.getPointAtLength(side)),d};
  });
  const half=l=>parseFloat(getComputedStyle(l).strokeWidth)/2;
  let clearance=Infinity;
  for(const cue of all('.home-cue,.fb-inversion,.fb-triad-tie')){
    const m=cue.getCTM();
    for(let i=0;i<=cue.getTotalLength();i+=.25){
      const p=cue.getPointAtLength(i).matrixTransform(m);
      for(const l of pins){
        const a=l.getPointAtLength(0),b=l.getPointAtLength(l.getTotalLength());
        const x=b.x-a.x,y=b.y-a.y;
        const t=Math.min(1,Math.max(0,((p.x-a.x)*x+(p.y-a.y)*y)/(x*x+y*y)));
        clearance=Math.min(clearance,dist(p,{x:a.x+t*x,y:a.y+t*y})-half(l)-half(cue));
      }
    }
  }
  return {pairs,witness,clearance,ties:all('.fb-triad-tie').length,
    lines:guides.map(g=>g.getAttribute('d')||g.getAttribute('points')),
    extra:all('.fb-calliper-arc,.fb-calliper-chord,.fb-calliper-txt').length,
    readout:board.nextElementSibling?.querySelector('.iv-fb-calliper-badge')?.textContent,
    ink:pins.filter(l=>l.hasAttribute('data-sheet-ink')).length};
}

async function check(browser,url,theme){
  const size=width=>({width,height:749}), issues=[];
  const page=await browser.newPage({viewport:size(412),deviceScaleFactor:1,serviceWorkers:'block',reducedMotion:'reduce'});
  page.on('pageerror',e=>issues.push(e.message));
  await page.addInitScript(profile,{phone:true,theme,tier:lit?tier:'standard'});
  await page.goto(url+'index.html#/fretboard/shapes?box=1&calliper=1');
  const b=page.locator('.iv-at-neck .udf-board:visible').first();
  await b.locator('.udf-n').first().waitFor({state:'attached'});
  await page.waitForFunction(()=>window.IVFbCalliper&&window.IntervalFretboardState);
  await page.evaluate(()=>document.fonts.ready.then(()=>true));
  if(quiet)await page.addStyleTag({content:'.iv .iv-at-neck .udf-region[class*=" t-door-"]{fill-opacity:'+(theme==='light'?'.20':'.145')+'!important}'});
  const settle=()=>page.evaluate(async()=>{for(let i=0;i<5;i++)await new Promise(requestAnimationFrame)});
  const toggle=async state=>{await page.evaluate(s=>IntervalFretboardState.set(s),state);await settle()};
  const measure=async pair=>{
    await b.evaluate((board,ids)=>IVFbCalliper.measureCells(board.querySelector('.udf-scroller'),
      ...ids.map(id=>{const [s,f]=id.split(':').map(Number);return {s,f}}))?.short,pair);
    await settle();
  };
  const lower=['0:8','2:10'],upper=['2:10','5:8'];
  let gap=Infinity;
  async function verify(pair){
    const d=await b.evaluate(inspect,pair);
    assert.deepEqual(d.pairs,[lower,upper]);
    assert.equal(d.ties,6);
    assert.equal(d.readout,'P8 · Perfect octave');
    assert.deepEqual(d.witness.map(p=>p.id),[pair[0],pair[1],pair[1]]);
    gap=Math.min(gap,d.clearance);
    if(!before){
      assert.equal(d.extra,0);
      assert.equal(d.ink,lit?3:0);
      for(const pin of d.witness)assert(pin.d<.2);
      assert(d.clearance>1,JSON.stringify(d));
    }
    return d.lines;
  }
  await toggle({octaves:true});
  await toggle({triadsInBox:true});
  const original=(await b.evaluate(inspect,lower)).lines;
  for(const pair of [lower,upper]){
    await measure(pair);
    assert.deepEqual(await verify(pair),original);
    if(out)await b.screenshot({path:path.join(out,[tier,theme,before?'before':quiet?'quiet':'line',pair===lower?'lower':'upper'].join('-')+'.png')});
  }
  await measure([...upper].reverse());
  assert.deepEqual(await verify([...upper].reverse()),original);
  await toggle({octaves:false});
  assert.equal(await b.locator('.fb-calliper-arc').count(),1);
  await toggle({octaves:true});
  assert.deepEqual(await verify([...upper].reverse()),original);
  // The wide map refits the neck. Its zoom stays put when the viewport
  // narrows. Measure against the actual stops in each camera.
  await page.setViewportSize(size(1366));
  await page.waitForFunction(initial=>{
    const d=document.querySelector('.iv-at-neck .fb-octave-arc')?.getAttribute('d');
    return d&&d!==initial;
  },original[0]);
  await settle();
  await verify([...upper].reverse());
  await page.setViewportSize(size(412));await settle();
  const resized=await verify([...upper].reverse());
  await page.evaluate(()=>IVFbCalliper.clear());await settle();
  assert.equal(await b.locator('.fb-calliper-layer').count(),0);
  assert.deepEqual((await b.evaluate(inspect,lower)).lines,resized);
  await measure(['0:8','5:8']);
  assert.equal(await b.locator('.fb-calliper-arc').count(),1);
  assert.match(await page.locator('.iv-fb-calliper-badge').textContent(),/^P15/);
  assert.deepEqual(issues,[]);
  console.log(theme,tier,'minimum witness clearance',gap.toFixed(2));
  await page.close();
}

async function main(){
  const server=await serve(process.env.INK_DIR||root);
  let browser;
  try{
    browser=await chromium.launch({channel:'chrome',args:['--mute-audio',...(lit?['--enable-unsafe-swiftshader']:['--disable-gpu','--disable-webgl'])]});
    for(const theme of ['light','dark'])await check(browser,server.url,theme);
  }finally{await browser?.close();server.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1});
