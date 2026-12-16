// node spot-check.cjs [capture-directory]
// Read only the package's public state. All choices use the actual controls.
'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const {chromium}=require('playwright');
const {PNG}=require('pngjs');
const {serve}=require('../../check.cjs');
const dir=process.env.INTERVAL_STUDIO_DIR||path.resolve(__dirname,'../../../../../../prototypes/Interval Studio');
const out=process.argv[2];

// Estimate relative luminance from the displayed print. This is an image
// comparison, not a measurement of optical power. Exclude the window lip,
// dark ink and every note face. Compare the same positions on all captures.
function paper(on,off,again,geometry){
  const png=[on,off,again].map(b=>PNG.sync.read(b));
  const {width,height}=png[0];
  assert(png.every(p=>p.width===width&&p.height===height),'Grip changed size');
  const {study:{aperture:[x,y,rx,ry],aim:[a,b],unit},origin,stones}=geometry;
  const light=Array.from({length:256},(_,i)=>i<=10?i/3294.6:((i/255+.055)/1.055)**2.4);
  const values=[];
  for(let j=14;j<height-14;j+=3)for(let i=14;i<width-14;i+=3){
    const px=i+.5+origin[0],py=j+.5+origin[1];
    if(stones.some(([u,v,r])=>(u-px)**2+(v-py)**2<(r*1.4)**2))continue;
    const dx=px*unit-x,dy=py*unit-y;
    const radius=Math.hypot((a*dx+b*dy)/rx,(a*dy-b*dx)/ry);
    const k=4*(j*width+i);
    const [lit,even,restored]=png.map(({data:d})=>
      .2126*light[d[k]]+.7152*light[d[k+1]]+.0722*light[d[k+2]]);
    if(even>.45)values.push({radius,lit,even,restored});
  }
  // Select central and outer paper from the measured ellipse, so the test
  // also works on a fitted board with very little margin on one side.
  assert(values.length>=500,'Too little visible daylight paper');
  values.sort((l,r)=>l.radius-r.radius);
  const n=Math.floor(values.length/5);
  const mean=(list,key)=>list.reduce((a,v)=>a+v[key],0)/list.length;
  const group=list=>Object.fromEntries(['radius','lit','even','restored'].map(k=>[k,+mean(list,k).toFixed(4)]));
  const inner=group(values.slice(0,n)),outer=group(values.slice(-n));
  const reset=values.reduce((s,v)=>s+Math.abs(v.restored-v.lit),0)/values.length;
  const result={samples:values.length,inner,outer,resetMAE:+reset.toFixed(5)};
  console.log('Paper',result);
  assert(inner.lit-inner.even>outer.lit-outer.even+.04,'No local response to study light');
  assert(inner.lit>outer.lit+.04&&outer.lit>0,'Check aim and room fill');
  assert(reset<.015,'Auto did not restore the original paper');
  return result;
}

async function check(url){
  const lesson=(id,step)=>url+'index.html#/fretboard/explain?demo=D0'+id+'&step='+step;
  const start=lesson(5,2);
  const context=await chromium.launchPersistentContext('',{channel:'chrome',headless:true,
    viewport:{width:1440,height:810},deviceScaleFactor:1,ignoreDefaultArgs:['about:blank'],
    args:['--app='+start,'--mute-audio','--no-first-run','--no-default-browser-check']});
  const report={views:[],errors:[]};
  try{
    const p=context.pages()[0]||await context.waitForEvent('page');
    p.setDefaultTimeout(15000);
    p.on('pageerror',e=>report.errors.push(e.message));
    p.on('console',m=>{if(/GL_INVALID|shader error|surface off:|^Porcelain /.test(m.text()))
      report.errors.push(m.text().slice(0,240))});
    const board=p.locator('.udf-board:visible').first();
    const button=k=>p.locator('[data-k="'+k+'"]:visible').first();
    const save=async name=>{if(out)await p.screenshot({path:path.join(out,name+'.png')})};
    const settle=async()=>{
      await board.scrollIntoViewIfNeeded();
      await p.mouse.move(5,5);
      await p.evaluate(async()=>{await document.fonts.ready;for(let i=0;i<4;i++)await new Promise(requestAnimationFrame)});
    };
    async function visit(to){
      await p.goto(to);
      await p.waitForTimeout(400); // let the retiring route release its surface
      await settle();
    }
    async function setting(value){
      await p.locator('[data-k=settings]:visible,[data-k=settings-rail]:visible').first().click();
      await button('set-study-light:'+value).click();
      await p.keyboard.press('Escape');
      await p.locator('.iv-sheet[data-sheet=set]:visible').waitFor({state:'hidden'});
      await p.locator('.iv[data-study-light="'+value+'"]').first().waitFor({state:'attached'});
      await settle();
    }
    async function view(name,role,selector){
      await p.waitForFunction(on=>{
        const t=window.porcelain,s=t?.board;
        return t?.error||t?.ready&&s?.cv?.isConnected&&!s.inkMotion&&t.study&&
          (t.study.key!=='off')===on&&!t.lamps.length&&!t.active.length;
      },!!role,{timeout:30000});
      const data=await board.evaluate((b,q)=>{
        const p=window.porcelain,s=p.board;
        if(p.error)throw Error(p.error);
        if(s.host!==b)throw Error('Wrong surface on '+location.hash);
        const r=s.area.getBoundingClientRect(),box=s.box.getBoundingClientRect();
        return {route:location.hash,overhead:p.overhead,study:p.study,lit:b.hasAttribute('data-study'),
          cue:b.__udf.scene.study||null,ink:q?b.querySelectorAll(q).length:0,
          origin:[box.left-r.left,box.top-r.top],stones:s.marks.map(k=>[k.x,k.y,k.M])};
      },selector||null);
      const {study,lit,cue,ink,route}=data;
      console.log(name,route,cue,study.key==='off'?'off':study.aperture.map(Math.round));
      assert.equal(lit,!!role,name+' control');
      if(selector)assert(ink>0,name+' missing '+selector);
      if(role){
        assert.equal(cue,role,name+' subject');
        const [x,y,w,h]=study.aperture,[sx,sy,z]=study.source;
        assert(w>0&&h>0&&z>0&&(data.overhead?sx>x:sx<x)&&sy<y,name+' source');
        assert(study.window[2]>0&&study.window[3]>0);
        assert(Math.abs(Math.hypot(...study.aim)-1)<.001);
      }else assert.equal(study.key,'off');
      report.views.push({name,route,cue,ink,study});
      await save(name);
      return data;
    }
    await p.waitForURL(start,{timeout:60000});
    await settle();
    assert(await p.evaluate(()=>matchMedia('(display-mode: standalone)').matches&&
      IntervalScale.z()===1&&IntervalQuality.tier('visual')==='high'));
    const grip='.udf-hull-a[data-sheet-ink]';
    const pixels=()=>board.locator('.udf-scroller').first().screenshot({scale:'css'});
    const first=await view('grip','grip',grip),on=await pixels();
    await setting('off');
    const even=await view('even',null,grip),off=await pixels();
    await setting('auto');
    const restored=await view('restored','grip',grip);
    for(const v of [even,restored])assert.deepEqual(v.origin,first.origin,'Camera moved');
    report.paper=paper(on,off,await pixels(),first);
    await p.emulateMedia({contrast:'more'});await settle();
    await view('contrast',null,grip);
    await p.emulateMedia({contrast:'no-preference'});await settle();
    await view('contrast-restored','grip',grip);

    await visit(lesson(1,2));
    const pitch=await view('unison','pitch','.udf-n.r-unison .udf-n-ring > [data-sheet-ink]');
    assert(pitch.ink>=3&&pitch.study.aim.every(v=>Math.abs(v)>.01),'Unison beam should follow three positions diagonally');
    await visit(lesson(3,0));
    await view('lane','lane','.udf-lane.is-active[data-sheet-ink]');
    await visit(lesson(4,2));
    const route='.udf-link.k-route .udf-link-b[data-sheet-ink],.udf-n.r-held .udf-n-ring > [data-sheet-ink]';
    await view('horizontal','route',route);

    // The app withholds the G to A change until the answer is committed.
    await visit(lesson(6,0));
    await view('voicing','voicing');
    await button('demo-next').click();
    await button('dp-g').waitFor();await settle();
    await p.waitForFunction(()=>!window.porcelain?.ready);
    assert.equal(await p.locator('.pc-porcelain:visible').count(),0);
    assert.equal(await board.getAttribute('data-study'),null);
    assert.equal(await board.locator('.udf-n.r-held,.udf-link.k-route').count(),0);
    assert.deepEqual(await board.locator('.udf-n').evaluateAll(a=>a.map(n=>n.dataset.label).sort()),['C','E','G']);
    report.views.push({name:'question',visibleNotes:['C','E','G'],ready:false});
    await save('question');
    await button('dp-g').click();
    await p.locator('.iv-ln-verdict.is-ok').waitFor();await settle();
    await view('answer','route',route);

    // The same C3 to E3 across strings, then along one string. The Calliper
    // measures the interval without promoting the result to a study cue.
    await visit(url+'index.html#/fretboard/shapes?key=C&box=all');
    await view('whole',null);
    await p.locator('.iv-neckbar [title="More neck tools"]:visible').first().click();
    await p.locator('[data-k$=":fb-calliper"]:visible').first().click();
    await p.waitForFunction(()=>window.IVFbCalliper?.isActive());
    await settle();
    for(const [name,end] of [['across','1:7'],['along','0:12']]){
      for(const id of ['0:8',end]){
        const point=await p.evaluate(id=>{
          const s=porcelain.board,k=s.marks.find(m=>m.id===id),r=s.area.getBoundingClientRect();
          return {x:r.left+k.x,y:r.top+k.y};
        },id);
        await p.mouse.click(point.x,point.y);
      }
      await p.locator('.iv-fb-calliper-meta').filter({hasText:'+4 st'}).waitFor();
      const pair=await p.evaluate(()=>{
        const {anchor,target}=IVFbCalliper.getState();
        return [anchor,target].map(k=>[k.s+':'+k.f,k.midi]);
      });
      assert.deepEqual(pair,[['0:8',48],[end,52]]);
      await settle();
      await view(name,null,'.fb-calliper-arc[data-sheet-ink]');
      report.views.at(-1).pair=pair;
      assert.equal(await board.locator('.fb-calliper-chord').count(),name==='across'?1:0);
    }
    await button('cal-close').click();
    await visit(url+'index.html#/jam');
    await view('jam',null);
    await button('jam-play').click();
    await p.waitForFunction(()=>porcelain.ready&&porcelain.board?.jam&&porcelain.lamps.length&&
      porcelain.active.some(a=>a.gain>.1)&&window.interval.audio.current()?.carryJam);
    report.playing=await p.evaluate(()=>({lamps:porcelain.lamps,study:porcelain.study.key}));
    assert.equal(report.playing.study,'off');
    await save('jam-playing');
    await button('jam-play').click();
    assert.deepEqual(report.errors,[]);
    if(out)fs.writeFileSync(path.join(out,'spot.json'),JSON.stringify(report,null,2)+'\n');
    console.log('Study light passed');
  }catch(err){
    const p=context.pages()[0];
    console.error('Study light failed',report.errors,await p?.evaluate(()=>({
      path:location.hash,ready:window.porcelain?.ready,error:window.porcelain?.error,
      study:window.porcelain?.study,cue:window.porcelain?.board?.host.__udf?.scene?.study
    })).catch(()=>null));
    if(out&&p)await p.screenshot({path:path.join(out,'issue.png')}).catch(()=>{});
    throw err;
  }finally{await context.close()}
}
if(out)fs.mkdirSync(out,{recursive:true});
serve(path.join(dir,'Interval Prototype.exe'),check).catch(e=>{console.error(e);process.exitCode=1});
