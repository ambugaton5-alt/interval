// Exercise the dense C major map without GPU rendering. --source serves the
// two authored fretboard scripts from memory while shared generation is busy.
'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const {run,root}=require('../render/truth/set-1121/afterlight/session.cjs');
const {profile}=require('../render/truth/set-1121/jam/preview.cjs');
const expected=['0:8-2:10','0:8-3:5','1:3-3:5','1:3-4:1','0:20-2:22','0:20-3:17',
  '1:15-3:17','1:15-4:13','2:10-4:13','2:10-5:8','3:5-5:8','2:22-5:20','3:17-5:20'];

function measure(board){
  const svg=board.querySelector('.udf-neck');
  const half=node=>parseFloat(getComputedStyle(node).strokeWidth)/2;
  const notes=[...svg.querySelectorAll('.udf-l-notes .udf-n[data-s]:not(.m-was)')].map(node=>{
    const shape=node.querySelector('.udf-n-shape'),{e:x,f:y}=shape.getCTM();
    return {x,y,id:node.dataset.id,midi:node.__n.midi,r:+shape.dataset.radius+half(shape)};
  });
  const cues=[...svg.querySelectorAll('.home-cue')].map(c=>{
    const p=c.getPointAtLength(0).matrixTransform(c.getCTM());
    const q=c.getPointAtLength(c.getTotalLength()).matrixTransform(c.getCTM());
    return {left:p.x,right:q.x,y:p.y,r:half(c)};
  });
  return [...svg.querySelectorAll('.fb-octave-arc')].map(arc=>{
    const L=arc.getTotalLength(),point=t=>arc.getPointAtLength(t);
    const near=p=>notes.find(n=>Math.hypot(p.x-n.x,p.y-n.y)<.5);
    const a=near(point(0)),b=near(point(L)),m=point(L/2),w=half(arc);
    const avoid=notes.filter(n=>n!==a&&n!==b);
    let gap=Infinity,obstacle;
    // Include both stroke edges. Check the gaps between dashes too.
    for(let t=0;t<=L;t+=.25){
      const {x,y}=point(t);
      for(const n of avoid){
        const d=Math.hypot(n.x-x,n.y-y)-n.r-w;
        if(d<gap){gap=d;obstacle=n.id}
      }
      for(const c of cues){
        const d=Math.hypot(Math.max(c.left-x,0,x-c.right),c.y-y)-c.r-w;
        if(d<gap){gap=d;obstacle='home'}
      }
    }
    const bow=Math.hypot(m.x-(a.x+b.x)/2,m.y-(a.y+b.y)/2);
    return {pair:a.id+'-'+b.id,step:b.midi-a.midi,bow,gap,obstacle,
      before:!!(arc.compareDocumentPosition(svg.querySelector('.udf-string'))&Node.DOCUMENT_POSITION_FOLLOWING)};
  });
}

run(process.env.INK_DIR||root,async(browser,url)=>{
  for(const width of [412,1366]){
    const p=await browser.newPage({viewport:{width,height:768},serviceWorkers:'block'});
    try{
      await p.addInitScript(profile,{phone:width<500,theme:'light',tier:'standard'});
      if(process.argv.includes('--source')){
        const body=['fb-state.js','fb-svg-layers.js'].map(f=>fs.readFileSync(path.join(root,'dev/src/fretboard',f),'utf8')).join('\n');
        await p.route('**/fb.js*',route=>route.fulfill({body,contentType:'application/javascript'}));
      }
      await p.goto(url+'index.html#/fretboard/shapes?box=all&seams=map');
      const b=p.locator('.iv-at-neck .udf-board:visible').first();
      await b.locator('.udf-n[data-s]').first().waitFor({state:'attached'});
      await p.waitForFunction(()=>window.IntervalFretboardState);
      await p.evaluate(async()=>{await document.fonts.ready;IntervalFretboardState.set({octaves:true})});
      await b.locator('.fb-octave-arc').first().waitFor({state:'attached'});
      for(const layout of [['h',false],['h',true],['v',false],['v',true]]){
        await b.evaluate((el,[orientation,leftHanded])=>{
          const u=el.__udf;
          u.update({...u.scene,orientation,leftHanded});
        },layout);
        await b.evaluate(async el=>{
          for(let i=0;i<3;i++)await new Promise(requestAnimationFrame);
        });
        assert.deepEqual(await b.evaluate(el=>[el.dataset.orient,el.dataset.lh==='1']),layout);
        const routes=await b.evaluate(measure);
        assert.deepEqual(routes.map(r=>r.pair),expected);
        const closest=routes.reduce((a,b)=>a.gap<b.gap?a:b);
        console.log(width,layout,closest.pair,'minimum clearance',closest.gap.toFixed(2));
        for(const r of routes)assert(r.step===12&&r.bow>5&&r.before&&r.gap>1,JSON.stringify(r));
      }
    }finally{await p.close()}
  }
},{flat:true}).catch(e=>{console.error(e);process.exitCode=1});
