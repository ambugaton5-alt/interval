// Compare the generated Neck and temporary finish trials on matched clocks.
// --save=<new folder> writes immutable PNGs and the build manifest for review.
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {PNG}=require('pngjs');
const {run,root}=require('../render/truth/set-1121/afterlight/session.cjs');
const {site,hash,read,route,viewport,open,strike}=require('../render/realism/capture.cjs');
const name=process.argv.find(a=>a.startsWith('--save='))?.slice(7);
if(name)assert(/^[a-z0-9-]+$/.test(name));
const dir=name&&path.join(root,'dev/design/one-print/realism',name);
if(dir)fs.mkdirSync(dir);
const files=['index.html','lenses.js','fb.js','folio-lit.js','folio-studio.js','folio.css','sw.js',
  'dev/src/page/module/03-neck-board.js','dev/src/lenses/src/atlas.js','dev/src/page/blocks/07-iv-quality.js',
  'dev/src/page/blocks/19-fw-script.js','dev/src/folio/folio-lit.js','dev/src/folio/folio-studio.js'];
function versions(){return Object.fromEntries(files.map(f=>[f,hash(read(f))]))}
function compare(a,b,bounds){
  const left=Math.round(bounds.left),right=Math.round(bounds.right),top=Math.round(bounds.top),bottom=Math.round(bounds.bottom);
  let count=0,peak=0;
  for(let y=top;y<bottom;y++)for(let x=left;x<right;x++){
    const i=(y*viewport.width+x)*4;
    const d=Math.max(Math.abs(a[i]-b[i]),Math.abs(a[i+1]-b[i+1]),Math.abs(a[i+2]-b[i+2]));
    if(d)count++;
    peak=Math.max(peak,d);
  }
  return {count,peak};
}
const save=(file,bytes)=>{if(dir)fs.writeFileSync(path.join(dir,file),bytes,{flag:'wx'});return hash(bytes)};
async function inspect(browser,url,theme,finish,options={}){
  const c=await open(browser,url,theme,finish,options);
  const {page,meta,layout}=c;
  const prefix=theme+'-'+finish,frames={},events=[];
  try{
    const capture=async label=>{
      const png=await page.screenshot();
      frames[label]=save(prefix+'-'+label+'.png',png);
      return PNG.sync.read(png).data;
    };
    const rest=await capture('rest');
    if(!finish.endsWith('reverse')){
      await page.evaluate(strike);
      for(const ms of [0,18,36,600,690,780,6500]){
        const event=await page.evaluate(t=>sample(t),ms);
        events.push(event);
        if(ms===36){
          assert.equal(event[5],1);assert(event[1]>0);
          const lit=await capture('lit');
          meta.strike=compare(rest,lit,meta.bounds);
          assert(meta.strike.count>100);
        }
        if(ms===6500){
          assert.equal(event[5],0);
          const released=PNG.sync.read(await page.screenshot()).data;
          meta.release=compare(rest,released,meta.bounds);
          assert(meta.release.peak<=1,'residual '+JSON.stringify(meta.release));
        }
      }
    }
    console.log(prefix,meta.studio.slice(0,12),meta.levels[0],meta.strike,meta.release);
    return {rest,meta,layout,frames,events};
  }finally{await c.close()}
}
async function battery(browser,url){
  const p=await browser.newPage({viewport,serviceWorkers:'block'});
  try{
    await p.addInitScript(()=>{
      localStorage.setItem('interval.tour.v1','done');
      localStorage.setItem('interval.prefs.v1',JSON.stringify({theme:'light'}));
      const battery=new EventTarget();
      battery.charging=false;
      const pending=new Promise(resolve=>window.unplug=()=>resolve(battery));
      for(const [key,value] of Object.entries({getBattery:()=>pending,deviceMemory:16,hardwareConcurrency:12}))
        Object.defineProperty(navigator,key,{value,configurable:true});
    });
    await p.goto(url+route);
    const info=()=>p.evaluate(async()=>{
      for(let n=0;n<5;n++)await new Promise(requestAnimationFrame);
      const b=document.querySelector('.iv-at-neck .udf-board');
      return [IntervalQuality.pref('visual'),IntervalQuality.tier('visual'),document.documentElement.dataset.qVisual,
        b.querySelector('.fo-cards').width,b.querySelectorAll('[data-glaze]').length];
    });
    await p.waitForFunction(()=>document.querySelectorAll('.iv-at-neck [data-glaze]').length===84);
    const high=await info();await p.evaluate(()=>unplug());
    const auto=await info();await p.evaluate(()=>IntervalQuality.set('visual','high'));
    const manual=await info();await p.evaluate(()=>IntervalQuality.set('visual','standard'));
    const low=await info();
    console.log('Delayed battery',high,auto,manual,low);
    assert.deepEqual(high,['auto','high','high',high[3],84]);
    assert.deepEqual(auto,['auto','standard','standard',high[3]/2,84]);
    assert.deepEqual(manual,['high',...high.slice(1)]);
    assert.deepEqual(low,['standard',...auto.slice(1)]);
    return {high,auto,manual,low};
  }finally{await p.close()}
}
run(site,async(browser,url)=>{
  if(process.argv.includes('--battery'))return battery(browser,url);
  const report={route,viewport,chrome:browser.version(),version:versions(),rooms:{}};
  for(const theme of ['light','dark']){
    const room=report.rooms[theme]={};
    let control;
    for(const finish of ['control','satin','soft','control-reverse','satin-reverse','soft-reverse']){
      const {rest,...row}=await inspect(browser,url,theme,finish);
      if(!control){control=rest;room.layout=row.layout}
      assert.deepEqual(row.layout,room.layout);
      delete row.layout;
      if(row.events.length&&room.control)assert.deepEqual(row.events,room.control.events);
      row.change=compare(control,rest,row.meta.bounds);
      if(finish!=='control')assert(row.change.count>400);
      room[finish]=row;
    }
    for(const degrade of [true,false]){
      const c=await open(browser,url,theme,'control',{degrade,clean:!degrade});
      try{
        const drift=compare(control,PNG.sync.read(await c.page.screenshot()).data,c.meta.bounds);
        console.log(theme,degrade?'missing highest mip':'clean page',drift);
        if(degrade){room.downgrade={...c.meta,drift};assert(drift.count>300)}
        else {room.clean={...c.meta,drift};assert.equal(drift.count,0)}
      }finally{await c.close()}
    }
  }
  report.battery=await battery(browser,url);
  assert.deepEqual(versions(),report.version);
  save('report.json',JSON.stringify(report,null,2)+'\n');
}).catch(e=>{console.error(e);process.exitCode=1});
