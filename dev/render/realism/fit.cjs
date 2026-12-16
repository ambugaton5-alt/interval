'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {profile}=require('../truth/set-1121/jam/preview.cjs');
const desk={width:1280,height:860}, wide={width:3440,height:1440};
const scene='index.html#/fretboard/shapes?box=all';
function geometry(b){
  const {geometry:g,scroller:s}=b.__udf, r=s.getBoundingClientRect(), z=devicePixelRatio;
  const points=[...b.querySelectorAll('.udf-n[data-id]:not(.m-was)')].map(n=>{
    const t=n.querySelector('.udf-n-shape').getBoundingClientRect();
    return [n.dataset.id,(t.x+t.width/2-r.x)*z,(t.y+t.height/2-r.y)*z,t.width*z,t.height*z];
  });
  const canvas=s.querySelector('.fo-cards');
  return {scale:IntervalScale.z(),dpr:z,span:s.clientWidth,scroll:s.scrollLeft,length:g.length,fw:g.fw,ss:g.ss,
    spare:[g.padStart,g.padEnd+s.clientWidth-g.length],canvas:canvas&&[canvas.width,canvas.height],
    glazed:b.querySelectorAll('[data-glaze]').length,points};
}
function drift(a,b){
  const p=new Map(a.points.map(([key,...xy])=>[key,xy]));
  assert.equal(p.size,84);
  assert.equal(b.points.length,84);
  return Math.max(...b.points.flatMap(([key,...xy])=>xy.map((x,j)=>Math.abs(x-p.get(key)[j]))));
}
async function compare(browser,url,{lit,save,baseline=false}){
  const log={},errors=[],failures=[];
  const dir=save&&fs.mkdtempSync(path.join(require('node:os').tmpdir(),'interval-neck-fit-'));
  if(dir)console.log(dir);
  const open=async(viewport,off=false,left=false)=>{
    const page=await browser.newPage({viewport,serviceWorkers:'block',reducedMotion:process.argv.includes('--motion')?'no-preference':'reduce'});
    page.on('pageerror',e=>errors.push(e.message));
    await page.addInitScript(profile,{theme:'light',tier:'high'});
    if(off)await page.addInitScript(()=>localStorage.setItem('interval.scale.v1','off'));
    if(left)await page.addInitScript(()=>localStorage.setItem('interval.context.v1',JSON.stringify({hand:'left'})));
    await page.goto(url+scene);
    const board=page.locator('.iv-at-neck .udf-board:visible').first();
    await board.locator('.udf-n[data-id]').first().waitFor({state:'attached'});
    if(lit)await page.waitForFunction(()=>document.querySelectorAll('.iv-at-neck [data-glaze]').length===84);
    const shot=async(name,size)=>{
      if(size)await page.setViewportSize(size);
      await page.evaluate(()=>document.fonts.ready);
      await page.waitForTimeout(350); // the global Size on screen preference settles after 120 ms
      await board.evaluate(async()=>{for(let i=0;i<5;i++)await new Promise(requestAnimationFrame)});
      const row=log[name]=await board.evaluate(geometry);
      if(lit)assert.equal(row.glazed,84);
      if(lit && save && ['maximized','fresh','restored'].includes(name))
        await page.screenshot({path:path.join(dir,(baseline?'before-':'after-')+name+'.png')});
      return row;
    };
    return {shot,board,close:()=>page.close()};
  };
  function match(key,a,b){
    const diff=drift(a,b);
    console.log(key,'max displacement',diff.toFixed(3),'device px',a.fw,b.fw,a.ss,b.ss,a.canvas,b.canvas);
    if(!Number.isFinite(diff)||diff>1 || String(a.canvas)!==String(b.canvas))failures.push(key);
  }
  const p=await open(desk);
  const start=await p.shot('start'),max=await p.shot('maximized',wide);
  match('restore',start,await p.shot('restored',desk));
  const again=await p.shot('again',wide);
  await p.close();
  const q=await open(wide);
  const fresh=await q.shot('fresh');
  match('maximize',max,fresh);
  match('repeat',again,fresh);
  await q.board.evaluate(b=>{b.__udf.zoomBy(1.5);b.__udf.scroller.scrollLeft=193});
  const zoom=await q.shot('manual');
  assert(zoom.fw>fresh.fw && zoom.scroll>0);
  const held=await q.shot('held',desk);
  assert.deepEqual([held.fw,held.scroll],[zoom.fw,zoom.scroll]);
  await q.close();
  if(!lit){
    // With app scaling off, a height-only change also crosses the wide string-spacing threshold.
    const r=await open({width:1900,height:760},true,true);
    await r.shot('short');
    const tall=await r.shot('tall',{width:1900,height:890});
    const extra=await r.shot('extra',{width:4080,height:1100});
    if(Math.abs(extra.spare[0]-extra.spare[1])>1)failures.push('centering');
    await r.close();
    const t=await open({width:1900,height:890},true,true);
    match('height',tall,await t.shot('freshTall'));
    await t.close();
  }
  if(save)fs.writeFileSync(path.join(dir,(baseline?'before':'after')+(lit?'-lit':'')+'.json'),JSON.stringify({log,failures,errors})+'\n');
  assert.deepEqual(errors,[]);
  if(baseline)assert(failures.includes('maximize'),'old fit was not detected');
  else assert.deepEqual(failures,[]);
}
module.exports={compare,geometry,drift};
