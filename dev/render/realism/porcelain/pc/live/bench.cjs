// node bench.cjs [--live | --studio | --app] [output.json]
// One cold Windows package per process. No app requests before navigation,
// apart from serve()'s native server health checks. No screenshots or GPU reads.
'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const {setTimeout:delay}=require('node:timers/promises');
const {chromium}=require('playwright');
const {serve}=require('../check.cjs');
const {destination,hash}=require('../build.cjs');
const {routes}=require('../launcher.cjs');
const viewport={width:3440,height:1440},round=x=>Math.round(x*10)/10;
const app=process.argv.includes('--app');
const studio=app||process.argv.includes('--studio'),live=studio||process.argv.includes('--live');
const dir=studio?(process.env.INTERVAL_STUDIO_DIR||path.join(path.dirname(destination),'Interval Studio')):
  live?(process.env.INTERVAL_LIVE_DIR||path.join(path.dirname(destination),'Interval Live')):destination;
const exe=path.join(dir,'Interval Prototype.exe');
const output=process.argv.slice(2).find(arg=>!arg.startsWith('--'));

// Observe the renderer without changing its methods. A callback seeing the
// correct note is evidence of submitted state, not monitor presentation time.
function observe(live){
  const b=window.bench={frames:[],tasks:[],moves:[],switches:[],presses:[]};
  new PerformanceObserver(list=>{
    for(const t of list.getEntries())b.tasks.push([t.startTime,t.duration]);
  }).observe({type:'longtask',buffered:true});
  function receive(e){
    const now=performance.now();
    if(b.inJam){
      if(e.type==='pointerdown'&&e.target.closest('[data-k="jam-play"]'))b.play=e.timeStamp;
      return;
    }
    const z=window.IntervalScale?.z()||1;
    const target=b.targets?.find(k=>Math.hypot(e.clientX*z-k.x,e.clientY*z-k.y)<3);
    if(!target)return;
    const evt={id:target.id,input:e.timeStamp,received:now};
    if(e.type==='pointermove')b.moves.push(evt);
    else b.presses.push(evt);
  }
  addEventListener('pointermove',receive,true);
  addEventListener('pointerdown',receive,true);
  let last=0,shape;
  function frame(){
    const now=performance.now(),p=window.porcelain,s=p?.board;
    const ready=!!(p?.ready&&s?.cv?.isConnected);
    const lamps=ready?p.lamps.length:0;
    b.frames.push([now,now-last,ready,lamps,p?.spp||0]);
    last=now;
    if(!b.inJam){
      if(!b.board&&s?.cv?.isConnected)b.board=now;
      if(ready){
        b.first??=now;
        if(live||p.spp===256)b.final??=now;
        for(const m of b.moves)if(!m.updated&&p.active.some(a=>a.id===m.id&&a.z>0))m.updated=now;
        const press=b.presses.at(-1);
        if(press&&p.lamps.includes(press.id)){
          press.lit??=now;
          if(p.active.some(a=>a.id===press.id&&a.z<0))press.down??=now;
        }
      }
    }else{
      if(b.play&&!b.transport&&window.interval.audio.current()?.carryJam)b.transport=now;
      if(ready&&s.jam){
        b.jamFirst??=now;
        if(live||p.spp===256)b.jamFinal??=now;
        if(b.play&&lamps)b.lit??=now;
        const key=s.marks.map(k=>k.id).sort().join(' ');
        if(b.play&&shape&&key!==shape)b.switches.push({at:now,key});
        shape=key;
      }
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

function stats(values){
  const a=values.slice().sort((a,b)=>a-b);
  if(!a.length)return {n:0};
  const p=q=>round(a[Math.ceil(q*a.length)-1]);
  return {n:a.length,p50:p(.5),p95:p(.95),max:p(1)};
}
function summarize(b){
  // Retain a stall which straddles a boundary, including the first switch.
  function cadence(from,to){
    const frames=b.frames.filter(([t,gap])=>t>=from&&t-gap<to);
    const gaps=frames.map(f=>f[1]);
    return {...stats(gaps),over33:gaps.filter(x=>x>33.33).length,
      over50:gaps.filter(x=>x>50).length,missing:frames.filter(f=>!f[2]).length,
      lit:frames.filter(f=>f[3]).length,peak:Math.max(0,...frames.map(f=>f[3]))};
  }
  const switchAt=b.switches[0]?.at;
  const moves=b.targets.map(k=>{
    const move=b.moves.find(m=>m.id===k.id);
    return {id:k.id,dispatch:move?round(move.received-move.input):null,
      update:move?.updated?round(move.updated-move.input):null};
  });
  const sincePlay=t=>t?round(t-b.play):null;
  return {
    startup:{...b.nav,board:b.board,firstReady:b.first,final:b.final,link:b.link,
      tasks:b.tasks.filter(([t])=>t<b.final),cadence:cadence(0,b.final)},
    hover:{interval:b.interval,requested:moves.length,delivered:b.moves.length,
      update:stats(moves.flatMap(m=>m.update===null?[]:[m.update])),moves,
      cadence:cadence(b.sweep,b.presses[0].input)},
    press:b.presses.map(p=>({id:p.id,dispatch:p.received-p.input,
      lamp:p.lit-p.input,depressed:p.down-p.input})),
    jam:{routeToFirst:b.jamFirst-b.inJam,routeToFinal:b.jamFinal-b.inJam,
      playToTransport:sincePlay(b.transport),playToLight:sincePlay(b.lit),
      switches:b.switches.map(s=>({...s,at:sincePlay(s.at)})),
      start:cadence(b.play,b.play+500),
      firstSwitch:switchAt?cadence(switchAt-250,switchAt+250):null,
      sustained:switchAt?cadence(switchAt+250,b.end):null,all:cadence(b.play,b.end)},
    // Each stall is [end relative to phase start, gap, spp]. Include the
    // transition to Jam and its transport setup, even before any lit notes.
    stalls:['sweep','inJam','play'].map((phase,i)=>{
      const start=b[phase],end=[b.inJam,b.play,b.end][i];
      return {phase,frames:b.frames.filter(([t,d])=>t>=start&&t<end&&d>33.33)
        .map(([t,d,,,spp])=>[t-start,d,spp]),
      tasks:b.tasks.filter(([t])=>t>=start&&t<end).map(([t,d])=>[t-start,d])};
    })
  };
}

async function run(url,report){
  // Open an empty standalone window to attach the observer before the first
  // request. This profile has never visited the app or compiled its shaders.
  const start=performance.now();
  const context=await chromium.launchPersistentContext('',{channel:'chrome',headless:true,
    viewport,deviceScaleFactor:1,ignoreDefaultArgs:['about:blank'],
    args:['--app=data:text/html,benchmark','--mute-audio','--no-first-run','--no-default-browser-check']});
  try{
    report.chrome=context.browser()?.version();
    const page=context.pages()[0];
    page.on('pageerror',e=>report.errors.push(e.message));
    if(app)await page.addInitScript(()=>{
      localStorage.setItem('interval.tour.v1','done');
      localStorage.setItem('interval.prefs.v1',JSON.stringify({theme:'light'}));
      localStorage.setItem('interval.quality.visual','high');
      localStorage.setItem('interval.quality.audio','studio');
    });
    await page.addInitScript(observe,live);
    report.browserStartup=performance.now()-start;
    await page.goto(url+routes.neck,{timeout:60000});
    const wait=(fn,timeout=12000)=>page.waitForFunction(fn,null,{timeout});
    await wait(()=>bench.final||window.porcelain?.error,80000);
    const info=await page.evaluate(()=>{
      if(porcelain.error)throw Error(porcelain.error);
      const s=porcelain.board,r=s.under.getBoundingClientRect(),z=IntervalScale.z();
      const points=s.marks.map(k=>({id:k.id,x:Math.round((r.x+k.x)*z),y:Math.round((r.y+k.y)*z)}))
        .filter(k=>k.x>0&&k.x<innerWidth*z&&k.y>0&&k.y<innerHeight*z);
      const row=i=>points.filter(k=>k.id.startsWith(i+':')).sort((a,b)=>a.x-b.x);
      const back=row(3).reverse();
      bench.targets=[...row(2),...back.slice(0,back.findIndex(k=>k.id==='3:9')+1)];
      bench.link=porcelain.linkMs;
      const nav=performance.getEntriesByType('navigation')[0];
      bench.nav={responseEnd:nav.responseEnd,load:nav.loadEventEnd,
        fcp:performance.getEntriesByName('first-contentful-paint')[0]?.startTime};
      return {gpu:porcelain.gpu,visual:IntervalQuality.tier('visual'),audio:IntervalQuality.tier('audio'),
        standalone:matchMedia('(display-mode: standalone)').matches,count:s.marks.length,
        width:innerWidth*z,height:innerHeight*z,dpr:devicePixelRatio/z,appZoom:z,targets:bench.targets};
    });
    const {targets,...device}=info;
    report.device=device;
    assert(device.standalone&&device.count===84&&device.visual==='high'&&device.audio==='studio');
    assert.equal(device.width,viewport.width);assert.equal(device.height,viewport.height);
    assert(targets.length>=10);
    // A separate pass can isolate first-paint work from ordinary hovering.
    // The cold benchmark always starts on the first fully drawn frame.
    if(process.argv.includes('--settled')){
      report.waitBeforeSweep=2000;
      await delay(report.waitBeforeSweep);
    }
    // Do not await individual moves. Queuing each one behind a blocked renderer
    // would hide coalesced events. Every target is visited exactly once.
    const interval=32;
    await page.evaluate(ms=>{bench.interval=ms;bench.sweep=performance.now()},interval);
    await Promise.all(targets.map(async({x,y},i)=>{await delay(i*interval);await page.mouse.move(x,y)}));
    const target=targets.at(-1);
    assert.equal(target.id,'3:9');
    await page.waitForFunction(id=>porcelain.active.some(a=>a.id===id&&a.z>.5),target.id,{timeout:5000});
    await page.mouse.down();
    await wait(()=>bench.presses[0]?.down);
    await page.mouse.up();
    await page.mouse.move(10,10);
    await wait(()=>porcelain.ready&&!porcelain.active.length);
    await page.evaluate(()=>{bench.inJam=performance.now();location.hash='#/jam'});
    await wait(()=>bench.jamFinal&&porcelain.ready&&!porcelain.active.length,25000);
    if(report.waitBeforeSweep)await delay(report.waitBeforeSweep);
    await page.locator('[data-k="jam-play"]:visible').first().click({timeout:8000});
    await wait(()=>bench.play&&performance.now()-bench.play>14500,22000);
    const b=await page.evaluate(()=>{bench.end=performance.now();return bench});
    Object.assign(report,summarize(b));
    assert(b.transport&&b.lit&&b.switches.length>=3,'Incomplete Jam loop');
    assert.deepEqual(report.errors,[]);
  }finally{await context.close()}
}
async function main(){
  const report={package:path.basename(dir),errors:[],units:'ms',
    method:'Cold standalone headless Chrome. Deferred input counted from event.timeStamp to first rAF observing the requested state. No display or audio latency measurement.'};
  const begin=performance.now();
  if(app){
    const {root,serve:open}=require('../../../../truth/set-1121/jam/build.cjs');
    const server=await open(root);
    report.package='Interval';
    try{await run(server.url,report)}finally{server.close()}
    report.hashes=['index.html','optics/folio.js'].map(f=>hash(path.join(root,f)).slice(0,12));
  }else{
    await serve(exe,url=>{report.serverAndChecks=performance.now()-begin;return run(url,report)});
    report.hashes=[exe,...['index.html','porcelain-pc.js'].map(f=>path.join(dir,'app',f))].map(f=>hash(f).slice(0,12));
  }
  const json=JSON.stringify(report,(_,v)=>typeof v==='number'?round(v):v,2);
  if(output)fs.writeFileSync(output,json+'\n');
  const {startup:{tasks,...startup},hover,press,jam}=JSON.parse(json);
  console.log(report.package,{startup,hover:hover.update,
    targets:hover.requested,press,transport:jam.playToTransport,light:jam.playToLight,
    switch:jam.switches[0]?.at,start:jam.start,firstSwitch:jam.firstSwitch,sustained:jam.sustained});
}
main().catch(e=>{console.error(e);process.exitCode=1});
