// Cold Shapes, real position controls and a preference turn, in an empty muted profile.
// Set INK_DIR to test a disposable build. Add --lit for the two first-proof plates.
// --landscape walks adjacent short widths, --landscape --lit captures both hands at 808.
'use strict';
const {run,root}=require('../render/truth/set-1121/afterlight/session.cjs');
const {profile,phoneSize}=require('../render/truth/set-1121/jam/preview.cjs');
const path=require('node:path'),fs=require('node:fs'),assert=require('node:assert/strict');
const dir=process.env.INK_DIR||root, out=path.join(root,'dev/design/one-print/polish/fit');
const lit=process.argv.includes('--lit'),save=process.argv.includes('--save'),land=process.argv.includes('--landscape');
const report=[],issues=[];
let proofNotes;

function inspect(b){
  const u=b.__udf,g=u.geometry,sc=u.scroller,v=g.vert;
  const start=v?'top':'left',end=v?'bottom':'right',r=sc.getBoundingClientRect();
  const marks=[],cuts=[],active=[];
  const all=q=>Array.from(b.querySelectorAll(q));
  function edge(el,label,required){
    const rect=el.getBoundingClientRect();
    const gap=Math.min(rect[start]-r[start],r[end]-rect[end]);
    if(required || (rect[end]>r[start] && rect[start]<r[end])){
      marks.push([label,+gap.toFixed(1)]);
      if(gap<0)cuts.push(label);
    }
  }
  for(const n of all('.udf-fretnum'))edge(n,n.textContent);
  for(const n of all('.udf-ribbon.is-chip')){
    const t=n.querySelector('.udf-ribbon-label');
    edge(n.querySelector('.udf-ribbon-bar'),t.textContent,n.classList.contains('is-active'));
    edge(t,t.textContent+' text',n.classList.contains('is-active'));
  }
  for(const n of all('.udf-l-notes .udf-n[data-s]')){
    if(n.__n.dim)continue;
    active.push(n.dataset.id+'@'+n.__n.midi);
    edge(n.querySelector('.udf-n-shape'),'note '+n.__n.f,true);
  }
  const name=b.querySelector('.udf-ribbon.is-chip.is-active .udf-ribbon-label')?.textContent;
  const limit=v?sc.scrollHeight-sc.clientHeight:sc.scrollWidth-sc.clientWidth;
  return {v,left:g.lh,name,scale:+g.fw.toFixed(4),span:v?sc.clientHeight:sc.clientWidth,
    scroll:v?sc.scrollTop:sc.scrollLeft,limit,nearest:marks.sort((a,b)=>a[1]-b[1])[0],
    d:marks.find(m=>m[0]==='D')?.[1],twelve:marks.find(m=>m[0]==='12')?.[1],
    active:active.sort().join(),cuts};
}
async function check(browser,url,width,height,left=false,theme='light'){
  const p=await browser.newPage({...phoneSize,viewport:{width,height},serviceWorkers:'block',reducedMotion:'reduce'});
  p.on('pageerror',e=>issues.push(e.message));
  await p.addInitScript(profile,{phone:true,tier:'high',theme});
  if(left)await p.addInitScript(()=>localStorage.setItem('interval.context.v1',JSON.stringify({hand:'left'})));
  const b=p.locator('.iv-at-neck .udf-board:visible').first();
  const settle=async()=>b.evaluate(async()=>{await document.fonts.ready;for(let n=0;n<5;n++)await new Promise(requestAnimationFrame)});
  const read=async(stage)=>{
    await settle();
    const item=await b.evaluate(inspect);
    const {active,cuts,...row}=item;
    console.log(width,stage,row.name,row.nearest,cuts.join(','));
    if(!active || cuts.length)issues.push({width,stage,cuts});
    report.push({width,height,theme,stage,...row});
    return item;
  };
  try{
    await p.goto(url+'index.html#/fretboard/shapes?box=1');
    await b.locator('.udf-n[data-s]').first().waitFor({state:'attached'});
    await p.waitForFunction(()=>window.IntervalFretboardState);
    await p.evaluate(()=>IntervalFretboardState.set({octaves:true,triadsInBox:true}));
    if(lit)await p.waitForFunction(()=>document.querySelectorAll('.iv-at-neck .fb-octave-arc[data-sheet-ink]').length===2);
    const first=await read(land?'landscape':'proof');
    proofNotes??=first.active;
    assert.equal(first.active,proofNotes,'proof pitches and positions');
    assert.equal(first.left,left);
    assert.equal(first.name,'E');
    if(land){
      assert.equal(first.scale,34);
      if(save&&lit)await require('sharp')(await b.screenshot()).webp({lossless:true}).toFile(path.join(out,left?'left.webp':'right.webp'));
      return;
    }
    if(width===412){
      assert(first.d>=3 && first.twelve>=8,'neighbour in full');
      assert.equal(first.scale,45.2884);
    }
    if(lit){
      if(save)await require('sharp')(await b.screenshot()).webp({lossless:true}).toFile(path.join(out,theme+'.webp'));
      return;
    }
    if(width===412&&!left){
      for(const dir of ['next','prev','next']){
        const button=p.locator('[data-k="at-box-'+dir+'"]:visible').first();
        let steps=0;
        for(let n=0;n<10&&!await button.isDisabled();n++){
          await button.evaluate(el=>el.click());
          await read(dir);
          steps++;
        }
        assert(steps>0&&await button.isDisabled(),'reached '+dir+' stop');
      }
    }
    if(width===320 || width===412 || width===390){
      await p.evaluate(()=>IntervalFretboardState.set({orient:'vertical'}));
      const upright=await read('upright');
      assert(upright.v);
      await p.evaluate(()=>IntervalFretboardState.set({orient:'horizontal'}));
      const back=await read('return');
      assert(!back.v);
      assert.equal(upright.active,back.active);
    }
    if(width===412&&!left){
      const start=await b.evaluate(inspect);
      await b.evaluate(b=>{const u=b.__udf;u.zoomBy(1.25);u.scroller.scrollLeft-=17});
      await settle();
      const manual=await b.evaluate(inspect);
      assert(manual.scale>start.scale && manual.scroll<manual.limit);
      await p.evaluate(()=>IntervalFretboardState.set({triadsInBox:false}));
      await settle();
      const kept=await b.evaluate(inspect);
      assert.deepEqual([kept.scroll,kept.scale,kept.active],[manual.scroll,manual.scale,manual.active]);
      console.log('held zoom and pan',kept.scale,kept.scroll);
    }
  }finally{await p.close()}
}
run(dir,async(browser,url)=>{
  // --desktop includes maximize, restore, the height breakpoint and a hand-set view.
  if(process.argv.includes('--desktop'))return require('../render/realism/fit.cjs').compare(browser,url,
    {lit,save,baseline:process.argv.includes('--baseline')});
  if(save)fs.mkdirSync(out,{recursive:true});
  const cases=land?(lit?[808]:[808,804,812,800,816]).flatMap(w=>[[w,325],[w,325,true]]):
    lit?[[412,749],[412,749,false,'dark']]:[[412,749],[320,568],[412,749,true],[360,740],[375,812],[390,844]];
  for(const args of cases)await check(browser,url,...args);
  assert.deepEqual(issues,[]);
  const name=land?(lit?'landscape-lit':'landscape'):lit?'lit':'flat';
  if(save)fs.writeFileSync(path.join(out,name+'.json'),JSON.stringify(report,null,2)+'\n');
},{flat:!lit,args:lit?[]:['--disable-gpu-rasterization','--disable-lcd-text']}).catch(e=>{console.error(e);process.exitCode=1});
